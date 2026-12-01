/**
 * service.js
 * ----------------------------------------------------------------------------
 * Chamadas ao backend do addon pelo ServiceProxy do Sankhya (HTML5/Add-on
 * Studio), resolvendo as tres armadilhas que toda tela repetia:
 *
 *   1. Concorrencia: o ServiceProxy rejeita uma segunda `callService` na
 *      mesma tela enquanto a primeira nao voltou. Aqui as chamadas entram
 *      numa FILA por ServiceProxy (compartilhada por todos os callers do
 *      mesmo proxy) e saem uma de cada vez, falhando ou nao.
 *   2. Envelope: a resposta vem como `{responseBody: {body}}`; o caller
 *      devolve so o `body` (ou `{}` quando vazio).
 *   3. Erro: o proxy rejeita com a resposta CRUA
 *      (`responseBody.error.{code,message,status}`), sem `.message` - o
 *      `.catch(e => e.message)` da tela sempre caia no texto generico. Aqui o
 *      erro vira `Error(message)` (com `code` e `response`). Resposta resolvida
 *      que carrega erro (`responseBody.error` ou `status: '0'`) tambem rejeita.
 *      Rejeita (nao lanca) de proposito: `throw` dentro de callback de `$q`
 *      abre o popup nativo de erro do Sankhya alem do toast da tela.
 *
 *   const api = createServiceCaller(serviceProxy, 'meu-addon@PedidoControllerSP');
 *   api('listar', {request: {pagina: 1}}).then((body) => ...);
 *   api.request('salvar', linha, {ignorePopUpErrorMsgs: true});  // = api('salvar', {request: linha}, ...)
 */

const ERRO_PADRAO = 'Falha na comunicação com o servidor.';

/** Fila (ultima promise) por ServiceProxy. */
const filas = new WeakMap();
let filaSemChave = Promise.resolve();

function cauda(proxy) {
    if (proxy && (typeof proxy === 'object' || typeof proxy === 'function')) {
        return filas.get(proxy) || Promise.resolve();
    }
    return filaSemChave;
}

function definirCauda(proxy, p) {
    if (proxy && (typeof proxy === 'object' || typeof proxy === 'function')) {
        filas.set(proxy, p);
    } else {
        filaSemChave = p;
    }
}

/**
 * Mensagem e codigo de um erro/resposta do ServiceProxy (ou null se nao for erro).
 * @param {*} r
 * @returns {{message: string|null, code: *}|null}
 */
function erroDaResposta(r) {
    if (!r || typeof r !== 'object') {
        return null;
    }
    const err = r.responseBody && r.responseBody.error;
    if (err) {
        return {message: err.message || null, code: err.code != null ? err.code : err.status};
    }
    if (r.status === '0' || r.status === 0) {
        return {message: r.statusMessage || null, code: r.status};
    }
    return null;
}

/**
 * Converte qualquer rejeicao/resposta de erro do ServiceProxy em `Error`.
 * @param {*} e
 * @param {string=} fallback
 * @returns {Error}
 */
export function toServiceError(e, fallback) {
    if (e instanceof Error) {
        return e;
    }
    const info = erroDaResposta(e);
    let mensagem = info && info.message;
    if (!mensagem && typeof e === 'string') {
        mensagem = e;
    }
    if (!mensagem && e && typeof e === 'object' && typeof e.message === 'string') {
        mensagem = e.message;
    }
    const erro = new Error(mensagem || fallback || ERRO_PADRAO);
    if (info && info.code != null) {
        erro.code = info.code;
    }
    erro.response = e;
    return erro;
}

/**
 * Corpo util de uma resposta do ServiceProxy: `responseBody.body` (ou `{}`
 * quando vazio). Resposta sem `responseBody` passa igual.
 * @param {*} r
 */
export function unwrapResponse(r) {
    const rb = r && r.responseBody;
    if (rb && typeof rb === 'object' && 'body' in rb) {
        return rb.body == null ? {} : rb.body;
    }
    if (rb != null) {
        return rb;
    }
    return r == null ? {} : r;
}

/**
 * @typedef {Object} ServiceCallerOptions
 * @property {Object=} callOptions terceiro argumento padrao do `callService`
 *   (ex.: `{ignorePopUpErrorMsgs: true}`); o da chamada mescla por cima
 * @property {string=} errorMessage mensagem quando o servidor nao manda nenhuma
 * @property {(response: *) => *=} unwrap troca o unwrapResponse
 */

/**
 * @param {{callService: (name: string, body: Object, opts?: Object) => PromiseLike<*>}} serviceProxy
 *   o `ServiceProxy` da tela (Add-on Studio)
 * @param {string=} serviceName prefixo `addon@ControllerSP`; o metodo vai depois de um ponto
 * @param {ServiceCallerOptions=} opts
 * @returns {((method: string, body?: Object, callOptions?: Object) => Promise<*>) & {request: (method: string, request?: *, callOptions?: Object) => Promise<*>}}
 */
export function createServiceCaller(serviceProxy, serviceName, opts) {
    const o = opts || {};
    const unwrap = typeof o.unwrap === 'function' ? o.unwrap : unwrapResponse;

    function call(method, body, callOptions) {
        const nome = serviceName ? serviceName + '.' + method : method;
        const opcoes = o.callOptions || callOptions ? {...(o.callOptions || {}), ...(callOptions || {})} : undefined;
        const executar = () => new Promise((resolve, reject) => {
            if (!serviceProxy || typeof serviceProxy.callService !== 'function') {
                reject(new Error('ServiceProxy indisponível.'));
                return;
            }
            let p;
            try {
                p = opcoes ? serviceProxy.callService(nome, body || {}, opcoes) : serviceProxy.callService(nome, body || {});
            } catch (e) {
                reject(toServiceError(e, o.errorMessage));
                return;
            }
            Promise.resolve(p).then((r) => {
                if (erroDaResposta(r)) {
                    reject(toServiceError(r, o.errorMessage));
                    return;
                }
                resolve(unwrap(r));
            }, (e) => reject(toServiceError(e, o.errorMessage)));
        });
        const resultado = cauda(serviceProxy).then(executar, executar);
        // a fila segue mesmo quando esta chamada falha
        definirCauda(serviceProxy, resultado.then(() => undefined, () => undefined));
        return resultado;
    }

    /** `call(method, {request}, callOptions)` - o envelope padrao dos controllers dos addons. */
    call.request = (method, request, callOptions) => call(method, {request: request === undefined ? {} : request}, callOptions);

    return call;
}
