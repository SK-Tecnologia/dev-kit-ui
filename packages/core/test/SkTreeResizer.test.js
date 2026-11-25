import {describe, expect, test, vi} from 'vitest';
import {SkTreeResizer} from '../src/components/SkTree/SkTreeResizer.js';
import {medir, montar, mouse} from './helpers.js';

const CHAVE = 'teste.largura';

/**
 * Monta painel + trilho e devolve o resizer já configurado (não iniciado).
 * @param {Object=} opts sobrescreve as opções do resizer
 * @param {number=} larguraInicial largura "real" do painel medida pelo layout
 */
function montarResizer(opts = {}, larguraInicial = 300) {
    const split = montar('<div><aside id="painel"></aside><div id="trilho"></div></div>');
    const painel = split.querySelector('#painel');
    medir(painel, {width: larguraInicial, height: 400});

    const resizer = new SkTreeResizer({
        painel: '#painel',
        trilho: '#trilho',
        storageKey: CHAVE,
        ...opts
    });
    return {resizer, painel, trilho: split.querySelector('#trilho')};
}

/** Arrasta o trilho `delta` px para a direita. */
function arrastar(trilho, delta, {soltar = true} = {}) {
    mouse(trilho, 'mousedown', {clientX: 0});
    mouse(document, 'mousemove', {clientX: delta});
    if (soltar) {
        mouse(document, 'mouseup');
    }
}

describe('início', () => {
    test('aplica a largura padrão quando não há nada salvo', () => {
        const {resizer, painel} = montarResizer();

        const largura = resizer.iniciar();

        expect(largura).toBe(420);
        expect(painel.style.width).toBe('420px');
        expect(painel.style.minWidth).toBe('420px');
        expect(painel.style.maxWidth).toBe('420px');
    });

    test('aplica a largura salva no localStorage', () => {
        localStorage.setItem(CHAVE, '333');
        const {resizer, painel} = montarResizer();

        expect(resizer.iniciar()).toBe(333);
        expect(painel.style.width).toBe('333px');
    });

    test('valor salvo fora dos limites é aparado', () => {
        localStorage.setItem(CHAVE, '5000');
        const {resizer} = montarResizer();
        // jsdom: innerWidth 1024 -> teto da janela = 665
        expect(resizer.iniciar()).toBe(665);

        localStorage.setItem(CHAVE, '10');
        const {resizer: r2} = montarResizer();
        expect(r2.iniciar()).toBe(260);
    });

    test('valor salvo corrompido cai no padrão', () => {
        localStorage.setItem(CHAVE, 'abc');
        const {resizer} = montarResizer();
        expect(resizer.iniciar()).toBe(420);
    });

    test('limites customizados valem', () => {
        const {resizer} = montarResizer({larguraPadrao: 200, larguraMin: 100, larguraMax: 300});
        expect(resizer.iniciar()).toBe(200);

        localStorage.setItem(CHAVE, '999');
        const {resizer: r2} = montarResizer({larguraMin: 100, larguraMax: 300});
        expect(r2.iniciar()).toBe(300);
    });

    test('onChange é chamado com a largura aplicada', () => {
        const onChange = vi.fn();
        const {resizer} = montarResizer({onChange});

        resizer.iniciar();

        expect(onChange).toHaveBeenCalledWith(420);
    });

    test('elementos inexistentes: devolve a largura salva sem quebrar', () => {
        localStorage.setItem(CHAVE, '350');
        const resizer = new SkTreeResizer({painel: '#nada', trilho: '#tambem-nada', storageKey: CHAVE});

        expect(resizer.iniciar()).toBe(350);
    });
});

describe('formas de apontar os elementos', () => {
    test.each([
        ['seletor', (el) => '#' + el.id],
        ['id nu', (el) => el.id],
        ['elemento', (el) => el]
    ])('aceita %s', (_nome, comoApontar) => {
        const split = montar('<div><aside id="painel"></aside><div id="trilho"></div></div>');
        const painel = split.querySelector('#painel');
        medir(painel, {width: 300, height: 400});

        const resizer = new SkTreeResizer({
            painel: comoApontar(painel),
            trilho: comoApontar(split.querySelector('#trilho')),
            storageKey: CHAVE
        });

        expect(resizer.iniciar()).toBe(420);
        expect(painel.style.width).toBe('420px');
    });

    test('aceita os nomes legados asideId/handleId', () => {
        const split = montar('<div><aside id="painel"></aside><div id="trilho"></div></div>');
        medir(split.querySelector('#painel'), {width: 300, height: 400});

        const resizer = new SkTreeResizer({asideId: 'painel', handleId: 'trilho', storageKey: CHAVE});

        expect(resizer.iniciar()).toBe(420);
    });
});

describe('arrasto', () => {
    test('arrastar para a direita aumenta a largura', () => {
        const {resizer, painel, trilho} = montarResizer({}, 300);
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});   // layout após iniciar()

        arrastar(trilho, 80, {soltar: false});

        expect(painel.style.width).toBe('500px');
    });

    test('arrastar para a esquerda diminui', () => {
        const {resizer, painel, trilho} = montarResizer();
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});

        arrastar(trilho, -100, {soltar: false});

        expect(painel.style.width).toBe('320px');
    });

    test('respeita o mínimo durante o arrasto', () => {
        const {resizer, painel, trilho} = montarResizer();
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});

        arrastar(trilho, -1000, {soltar: false});

        expect(painel.style.width).toBe('260px');
    });

    test('persiste só no mouseup, não a cada mousemove', () => {
        const {resizer, painel, trilho} = montarResizer();
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});

        mouse(trilho, 'mousedown', {clientX: 0});
        mouse(document, 'mousemove', {clientX: 50});
        expect(localStorage.getItem(CHAVE)).toBe(null);

        medir(painel, {width: 470, height: 400});
        mouse(document, 'mouseup');
        expect(localStorage.getItem(CHAVE)).toBe('470');
    });

    test('marca e desmarca o body durante o arrasto', () => {
        const {resizer, trilho} = montarResizer();
        resizer.iniciar();

        mouse(trilho, 'mousedown', {clientX: 0});
        expect(document.body.classList.contains('sk-resizing')).toBe(true);
        // a classe legada vai junto, para CSS de tela antiga continuar valendo
        expect(document.body.classList.contains('arvore-resizing')).toBe(true);

        mouse(document, 'mouseup');
        expect(document.body.classList.contains('sk-resizing')).toBe(false);
    });

    test('ignora botão que não seja o esquerdo', () => {
        const {resizer, painel, trilho} = montarResizer();
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});

        mouse(trilho, 'mousedown', {clientX: 0, button: 2});
        mouse(document, 'mousemove', {clientX: 100});

        expect(painel.style.width).toBe('420px');
    });

    test('mousemove sem mousedown não faz nada', () => {
        const {resizer, painel} = montarResizer();
        resizer.iniciar();

        mouse(document, 'mousemove', {clientX: 500});

        expect(painel.style.width).toBe('420px');
    });

    test('onChange acompanha o arrasto', () => {
        const onChange = vi.fn();
        const {resizer, painel, trilho} = montarResizer({onChange});
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});
        onChange.mockClear();

        arrastar(trilho, 30, {soltar: false});

        expect(onChange).toHaveBeenCalledWith(450);
    });
});

describe('duplo clique', () => {
    test('restaura o padrão e persiste', () => {
        localStorage.setItem(CHAVE, '600');
        const {resizer, painel, trilho} = montarResizer();
        resizer.iniciar();
        expect(painel.style.width).toBe('600px');

        trilho.dispatchEvent(new MouseEvent('dblclick', {bubbles: true, cancelable: true}));

        expect(painel.style.width).toBe('420px');
        expect(localStorage.getItem(CHAVE)).toBe('420');
    });

    test('restaura o padrão customizado', () => {
        const {resizer, painel, trilho} = montarResizer({larguraPadrao: 280});
        resizer.iniciar();

        trilho.dispatchEvent(new MouseEvent('dblclick', {bubbles: true, cancelable: true}));

        expect(painel.style.width).toBe('280px');
    });
});

describe('destruir', () => {
    test('solta os listeners do trilho', () => {
        const {resizer, painel, trilho} = montarResizer();
        resizer.iniciar();
        medir(painel, {width: 420, height: 400});

        resizer.destruir();
        arrastar(trilho, 100);

        expect(painel.style.width).toBe('420px');
    });

    test('limpa a classe do body se destruído no meio do arrasto', () => {
        const {resizer, trilho} = montarResizer();
        resizer.iniciar();
        mouse(trilho, 'mousedown', {clientX: 0});

        resizer.destruir();

        expect(document.body.classList.contains('sk-resizing')).toBe(false);
    });

    test('destruir sem iniciar é inofensivo', () => {
        const {resizer} = montarResizer();
        expect(() => resizer.destruir()).not.toThrow();
    });
});

describe('localStorage indisponível', () => {
    test('modo privado: lê o padrão e não quebra ao gravar', () => {
        const erro = () => {
            throw new DOMException('bloqueado', 'SecurityError');
        };
        vi.spyOn(globalThis.localStorage, 'getItem').mockImplementation(erro);
        vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(erro);

        const {resizer, painel, trilho} = montarResizer();
        expect(resizer.iniciar()).toBe(420);

        medir(painel, {width: 420, height: 400});
        expect(() => arrastar(trilho, 50)).not.toThrow();
        expect(painel.style.width).toBe('470px');
    });
});

describe('API estática', () => {
    test('expõe a largura padrão', () => {
        expect(SkTreeResizer.LARGURA_PADRAO).toBe(420);
    });
});
