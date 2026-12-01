import {describe, test, expect} from 'vitest';
import {createServiceCaller, toServiceError, unwrapResponse} from '../src/index.js';

/** ServiceProxy falso que, como o do Sankhya, rejeita chamada concorrente. */
function fakeProxy(responder) {
    const log = [];
    let emAndamento = false;
    const pendentes = [];
    return {
        log,
        pendentes,
        callService(nome, body, opts) {
            log.push({nome, body, opts, argc: arguments.length});
            if (emAndamento) {
                return Promise.reject({responseBody: {error: {message: 'Chamada concorrente'}}});
            }
            emAndamento = true;
            return new Promise((resolve, reject) => {
                pendentes.push(() => {
                    emAndamento = false;
                    try {
                        resolve(responder(nome, body));
                    } catch (e) {
                        reject(e);
                    }
                });
            });
        }
    };
}

const tick = () => new Promise((r) => setTimeout(r, 0));

async function drenar(proxy) {
    for (let i = 0; i < 20; i++) {
        await tick();
        const f = proxy.pendentes.shift();
        if (f) {
            f();
        }
    }
}

describe('createServiceCaller', () => {
    test('monta o nome addon@Controller.metodo, desembrulha responseBody.body e repassa callOptions', async () => {
        const proxy = fakeProxy((nome, body) => ({responseBody: {body: {nome, eco: body}}}));
        const api = createServiceCaller(proxy, 'meu-addon@PedidoSP', {callOptions: {ignorePopUpErrorMsgs: true}});
        const p = api('listar', {request: {pagina: 1}}, {extra: 1});
        await drenar(proxy);
        expect(await p).toEqual({nome: 'meu-addon@PedidoSP.listar', eco: {request: {pagina: 1}}});
        expect(proxy.log[0].opts).toEqual({ignorePopUpErrorMsgs: true, extra: 1});
    });

    test('request() envelopa em {request}; sem callOptions chama com 2 argumentos', async () => {
        const proxy = fakeProxy((nome, body) => ({responseBody: {body}}));
        const api = createServiceCaller(proxy, 'a@B');
        const p1 = api.request('salvar', {X: 1});
        const p2 = api.request('vazio');
        const p3 = api('semCorpo');
        await drenar(proxy);
        expect(await p1).toEqual({request: {X: 1}});
        expect(await p2).toEqual({request: {}});
        expect(await p3).toEqual({});
        expect(proxy.log.map((l) => l.argc)).toEqual([2, 2, 2]);
    });

    test('serializa: a segunda chamada so sai quando a primeira volta (mesmo entre callers do mesmo proxy)', async () => {
        const proxy = fakeProxy((nome) => ({responseBody: {body: nome}}));
        const a = createServiceCaller(proxy, 'x@A');
        const b = createServiceCaller(proxy, 'x@B');
        const ps = [a('um'), b('dois'), a('tres')];
        await tick();
        expect(proxy.log).toHaveLength(1);
        await drenar(proxy);
        expect(await Promise.all(ps)).toEqual(['x@A.um', 'x@B.dois', 'x@A.tres']);
        expect(proxy.log.map((l) => l.nome)).toEqual(['x@A.um', 'x@B.dois', 'x@A.tres']);
    });

    test('falha nao trava a fila e vira Error(message) com code e response', async () => {
        const erroCru = {responseBody: {error: {code: 'E1', message: 'Usuário sem técnico', status: 3}}};
        let n = 0;
        const proxy = {
            callService: () => {
                n += 1;
                return n === 1 ? Promise.reject(erroCru) : Promise.resolve({responseBody: {body: [1, 2]}});
            }
        };
        const api = createServiceCaller(proxy, 's');
        const p1 = api('falha');
        const p2 = api('ok');
        const e = await p1.catch((x) => x);
        expect(e).toBeInstanceOf(Error);
        expect(e.message).toBe('Usuário sem técnico');
        expect(e.code).toBe('E1');
        expect(e.response).toBe(erroCru);
        expect(await p2).toEqual([1, 2]);
    });

    test('resposta resolvida com erro (responseBody.error ou status 0) rejeita', async () => {
        const respostas = [
            {responseBody: {error: {message: 'Regra violada'}}},
            {status: '0', statusMessage: 'Sessão expirada'},
            {status: '1', responseBody: {body: null}}
        ];
        const proxy = {callService: () => Promise.resolve(respostas.shift())};
        const api = createServiceCaller(proxy, 's');
        await expect(api('a')).rejects.toThrow('Regra violada');
        await expect(api('b')).rejects.toThrow('Sessão expirada');
        await expect(api('c')).resolves.toEqual({});
    });

    test('mensagem padrao, errorMessage, throw sincrono e proxy ausente', async () => {
        const vazio = createServiceCaller({callService: () => Promise.reject({})}, 's');
        await expect(vazio('x')).rejects.toThrow('Falha na comunicação com o servidor.');
        const custom = createServiceCaller({callService: () => Promise.reject(null)}, 's', {errorMessage: 'Ops'});
        await expect(custom('x')).rejects.toThrow('Ops');
        const sinc = createServiceCaller({callService: () => { throw new Error('quebrou'); }}, 's');
        await expect(sinc('x')).rejects.toThrow('quebrou');
        await expect(createServiceCaller(null, 's')('x')).rejects.toThrow('ServiceProxy indisponível.');
    });

    test('unwrap customizado e sem serviceName', async () => {
        const proxy = {callService: (nome) => Promise.resolve({nome})};
        const api = createServiceCaller(proxy, '', {unwrap: (r) => r.nome});
        expect(await api('a@B.metodo')).toBe('a@B.metodo');
    });

    test('aceita thenable do $q (nao e Promise nativa)', async () => {
        const proxy = {callService: () => ({then: (ok) => ok({responseBody: {body: {q: true}}})})};
        expect(await createServiceCaller(proxy, 's')('x')).toEqual({q: true});
    });
});

describe('toServiceError / unwrapResponse', () => {
    test('toServiceError', () => {
        const e = new Error('ja era');
        expect(toServiceError(e)).toBe(e);
        expect(toServiceError('texto').message).toBe('texto');
        expect(toServiceError({message: 'obj'}).message).toBe('obj');
        expect(toServiceError(undefined, 'padrao').message).toBe('padrao');
    });

    test('unwrapResponse', () => {
        expect(unwrapResponse({responseBody: {body: {a: 1}}})).toEqual({a: 1});
        expect(unwrapResponse({responseBody: {body: null}})).toEqual({});
        expect(unwrapResponse({responseBody: {x: 1}})).toEqual({x: 1});
        expect(unwrapResponse({a: 1})).toEqual({a: 1});
        expect(unwrapResponse(null)).toEqual({});
    });
});
