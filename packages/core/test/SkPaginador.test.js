import {describe, expect, test, vi} from 'vitest';
import {SkPaginador} from '../src/components/SkPaginador/SkPaginador.js';

function montarPaginador(options) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const paginador = new SkPaginador(options);
    paginador.mount(container);
    return {paginador, container};
}

const info = (c) => c.querySelector('.sk-paginador-info')?.textContent;
const btn = (c, acao) => c.querySelector(`[data-acao="${acao}"]`);

describe('visibilidade', () => {
    test.each([
        ['total menor que a página', {pagina: 1, tamanhoPagina: 20, total: 7}],
        ['total igual ao tamanho da página', {pagina: 1, tamanhoPagina: 20, total: 20}],
        ['lista vazia', {pagina: 1, tamanhoPagina: 20, total: 0}]
    ])('não renderiza nada quando %s', (_nome, options) => {
        const {container} = montarPaginador(options);
        expect(container.innerHTML).toBe('');
    });

    test('renderiza a partir de duas páginas', () => {
        const {container} = montarPaginador({pagina: 1, tamanhoPagina: 20, total: 21});
        expect(container.querySelector('.sk-paginador')).not.toBe(null);
    });

    test('remontar com total pequeno limpa o que estava desenhado', () => {
        const {paginador, container} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 50});
        expect(container.innerHTML).not.toBe('');

        paginador.options.total = 3;
        paginador.mount(container);
        expect(container.innerHTML).toBe('');
    });

    test('mount sem container é inofensivo', () => {
        expect(() => new SkPaginador({total: 100}).mount(null)).not.toThrow();
    });
});

describe('texto e estado dos botões', () => {
    test('intervalo exibido na primeira página', () => {
        const {container} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 137});
        expect(info(container)).toBe('1–10 de 137');
    });

    test('intervalo no meio', () => {
        const {container} = montarPaginador({pagina: 5, tamanhoPagina: 10, total: 137});
        expect(info(container)).toBe('41–50 de 137');
    });

    test('última página mostra só o que sobrou', () => {
        const {container} = montarPaginador({pagina: 14, tamanhoPagina: 10, total: 137});
        expect(info(container)).toBe('131–137 de 137');
    });

    test('"anterior" desabilitado na primeira página', () => {
        const {container} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 137});
        expect(btn(container, 'anterior').disabled).toBe(true);
        expect(btn(container, 'proximo').disabled).toBe(false);
    });

    test('"próximo" desabilitado na última página', () => {
        const {container} = montarPaginador({pagina: 14, tamanhoPagina: 10, total: 137});
        expect(btn(container, 'anterior').disabled).toBe(false);
        expect(btn(container, 'proximo').disabled).toBe(true);
    });

    test('seletor de tamanho marca o valor atual e usa as opções padrão', () => {
        const {container} = montarPaginador({pagina: 1, tamanhoPagina: 50, total: 500});
        const select = btn(container, 'tamanho');

        expect(Array.from(select.options).map((o) => o.value)).toEqual(['10', '20', '50', '100']);
        expect(select.value).toBe('50');
    });

    test('tamanhosPagina customizado', () => {
        const {container} = montarPaginador({
            pagina: 1, tamanhoPagina: 25, total: 500, tamanhosPagina: [25, 75]
        });
        expect(Array.from(btn(container, 'tamanho').options).map((o) => o.value)).toEqual(['25', '75']);
    });

    test('tamanhoPagina ausente assume 20', () => {
        const {container} = montarPaginador({total: 137});
        expect(info(container)).toBe('1–20 de 137');
    });

    test('ícones são SVG inline, sem ion-icon', () => {
        const {container} = montarPaginador({pagina: 2, tamanhoPagina: 10, total: 137});

        expect(container.querySelectorAll('.sk-paginador-btn svg').length).toBe(2);
        expect(container.querySelector('ion-icon')).toBe(null);
    });
});

describe('navegação', () => {
    test('avança uma página', () => {
        const onMudarPagina = vi.fn();
        const {container} = montarPaginador({pagina: 3, tamanhoPagina: 10, total: 137, onMudarPagina});

        btn(container, 'proximo').click();

        expect(onMudarPagina).toHaveBeenCalledWith({pagina: 4, tamanhoPagina: 10});
    });

    test('volta uma página', () => {
        const onMudarPagina = vi.fn();
        const {container} = montarPaginador({pagina: 3, tamanhoPagina: 10, total: 137, onMudarPagina});

        btn(container, 'anterior').click();

        expect(onMudarPagina).toHaveBeenCalledWith({pagina: 2, tamanhoPagina: 10});
    });

    test('não passa da última página nem antes da primeira', () => {
        const onMudarPagina = vi.fn();
        const {container: c1} = montarPaginador({pagina: 14, tamanhoPagina: 10, total: 137, onMudarPagina});
        btn(c1, 'proximo').click();

        const {container: c2} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 137, onMudarPagina});
        btn(c2, 'anterior').click();

        expect(onMudarPagina).not.toHaveBeenCalled();
    });

    test('mudar o tamanho volta para a página 1', () => {
        const onMudarPagina = vi.fn();
        const {container} = montarPaginador({pagina: 7, tamanhoPagina: 10, total: 137, onMudarPagina});

        const select = btn(container, 'tamanho');
        select.value = '50';
        select.dispatchEvent(new Event('change', {bubbles: true}));

        expect(onMudarPagina).toHaveBeenCalledWith({pagina: 1, tamanhoPagina: 50});
    });

    test('o estado interno acompanha a navegação', () => {
        const {paginador, container} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 137});

        btn(container, 'proximo').click();

        expect(paginador.options.pagina).toBe(2);
    });

    test('funciona sem onMudarPagina', () => {
        const {container} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 137});
        expect(() => btn(container, 'proximo').click()).not.toThrow();
    });

    test('remontar no mesmo container não duplica listeners', () => {
        const onMudarPagina = vi.fn();
        const {paginador, container} = montarPaginador({pagina: 1, tamanhoPagina: 10, total: 137, onMudarPagina});

        // O caso real: o host remonta a cada mudança de página.
        paginador.mount(container);
        paginador.mount(container);
        btn(container, 'proximo').click();

        // Com listener por elemento (em vez de delegação no container), este
        // clique dispararia 3 vezes.
        expect(onMudarPagina).toHaveBeenCalledTimes(1);
    });
});
