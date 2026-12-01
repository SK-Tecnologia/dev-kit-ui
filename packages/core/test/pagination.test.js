import {describe, expect, test, vi} from 'vitest';
import {Pagination} from '../src/components/pagination/pagination.js';

function montarPagination(options) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const paginador = new Pagination(options);
    paginador.mount(container);
    return {paginador, container};
}

const info = (c) => c.querySelector('.dk-pagination-info')?.textContent;
const btn = (c, acao) => c.querySelector(`[data-action="${acao}"]`);

describe('visibilidade', () => {
    test.each([
        ['total menor que o menor tamanho', {page: 1, pageSize: 20, total: 7}],
        ['total igual ao menor tamanho', {page: 1, pageSize: 10, total: 10}],
        ['lista vazia', {page: 1, pageSize: 20, total: 0}],
        ['pageSizes customizado e total pequeno', {page: 1, pageSize: 50, total: 20, pageSizes: [25, 50]}]
    ])('não renderiza nada quando %s', (_nome, options) => {
        const {container} = montarPagination(options);
        expect(container.innerHTML).toBe('');
    });

    test.each([
        ['total igual ao tamanho da página', {page: 1, pageSize: 20, total: 20}],
        ['100/página com 80 registros', {page: 1, pageSize: 100, total: 80}]
    ])('regressão: uma página só mantém o seletor de tamanho (%s)', (_nome, options) => {
        const {container} = montarPagination(options);
        expect(container.querySelector('[data-action="size"]')).not.toBe(null);
        expect(btn(container, 'prev')).toBe(null);
        expect(btn(container, 'next')).toBe(null);
        expect(container.querySelector('.dk-pagination--single-page')).not.toBe(null);
    });

    test('regressão: com uma página só, dá para voltar a um tamanho menor', () => {
        const onPageChange = vi.fn();
        const {container} = montarPagination({page: 1, pageSize: 100, total: 80, onPageChange});
        expect(info(container)).toBe('1–80 de 80');

        const sel = container.querySelector('[data-action="size"]');
        sel.value = '20';
        sel.dispatchEvent(new Event('change', {bubbles: true}));

        expect(onPageChange).toHaveBeenCalledWith({page: 1, pageSize: 20});
    });

    test('renderiza a partir de duas páginas', () => {
        const {container} = montarPagination({page: 1, pageSize: 20, total: 21});
        expect(container.querySelector('.dk-pagination')).not.toBe(null);
    });

    test('remontar com total pequeno limpa o que estava desenhado', () => {
        const {paginador, container} = montarPagination({page: 1, pageSize: 10, total: 50});
        expect(container.innerHTML).not.toBe('');

        paginador.options.total = 3;
        paginador.mount(container);
        expect(container.innerHTML).toBe('');
    });

    test('mount sem container é inofensivo', () => {
        expect(() => new Pagination({total: 100}).mount(null)).not.toThrow();
    });
});

describe('texto e estado dos botões', () => {
    test('intervalo exibido na primeira página', () => {
        const {container} = montarPagination({page: 1, pageSize: 10, total: 137});
        expect(info(container)).toBe('1–10 de 137');
    });

    test('intervalo no meio', () => {
        const {container} = montarPagination({page: 5, pageSize: 10, total: 137});
        expect(info(container)).toBe('41–50 de 137');
    });

    test('última página mostra só o que sobrou', () => {
        const {container} = montarPagination({page: 14, pageSize: 10, total: 137});
        expect(info(container)).toBe('131–137 de 137');
    });

    test('"anterior" desabilitado na primeira página', () => {
        const {container} = montarPagination({page: 1, pageSize: 10, total: 137});
        expect(btn(container, 'prev').disabled).toBe(true);
        expect(btn(container, 'next').disabled).toBe(false);
    });

    test('"próximo" desabilitado na última página', () => {
        const {container} = montarPagination({page: 14, pageSize: 10, total: 137});
        expect(btn(container, 'prev').disabled).toBe(false);
        expect(btn(container, 'next').disabled).toBe(true);
    });

    test('seletor de tamanho marca o valor atual e usa as opções padrão', () => {
        const {container} = montarPagination({page: 1, pageSize: 50, total: 500});
        const select = btn(container, 'size');

        expect(Array.from(select.options).map((o) => o.value)).toEqual(['10', '20', '50', '100']);
        expect(select.value).toBe('50');
    });

    test('pageSizes customizado', () => {
        const {container} = montarPagination({
            page: 1, pageSize: 25, total: 500, pageSizes: [25, 75]
        });
        expect(Array.from(btn(container, 'size').options).map((o) => o.value)).toEqual(['25', '75']);
    });

    test('pageSize ausente assume 20', () => {
        const {container} = montarPagination({total: 137});
        expect(info(container)).toBe('1–20 de 137');
    });

    test('ícones são SVG inline, sem ion-icon', () => {
        const {container} = montarPagination({page: 2, pageSize: 10, total: 137});

        expect(container.querySelectorAll('.dk-pagination-btn svg').length).toBe(2);
        expect(container.querySelector('ion-icon')).toBe(null);
    });
});

describe('navegação', () => {
    test('avança uma página', () => {
        const onPageChange = vi.fn();
        const {container} = montarPagination({page: 3, pageSize: 10, total: 137, onPageChange});

        btn(container, 'next').click();

        expect(onPageChange).toHaveBeenCalledWith({page: 4, pageSize: 10});
    });

    test('volta uma página', () => {
        const onPageChange = vi.fn();
        const {container} = montarPagination({page: 3, pageSize: 10, total: 137, onPageChange});

        btn(container, 'prev').click();

        expect(onPageChange).toHaveBeenCalledWith({page: 2, pageSize: 10});
    });

    test('não passa da última página nem antes da primeira', () => {
        const onPageChange = vi.fn();
        const {container: c1} = montarPagination({page: 14, pageSize: 10, total: 137, onPageChange});
        btn(c1, 'next').click();

        const {container: c2} = montarPagination({page: 1, pageSize: 10, total: 137, onPageChange});
        btn(c2, 'prev').click();

        expect(onPageChange).not.toHaveBeenCalled();
    });

    test('mudar o tamanho volta para a página 1', () => {
        const onPageChange = vi.fn();
        const {container} = montarPagination({page: 7, pageSize: 10, total: 137, onPageChange});

        const select = btn(container, 'size');
        select.value = '50';
        select.dispatchEvent(new Event('change', {bubbles: true}));

        expect(onPageChange).toHaveBeenCalledWith({page: 1, pageSize: 50});
    });

    test('o estado interno acompanha a navegação', () => {
        const {paginador, container} = montarPagination({page: 1, pageSize: 10, total: 137});

        btn(container, 'next').click();

        expect(paginador.options.page).toBe(2);
    });

    test('funciona sem onPageChange', () => {
        const {container} = montarPagination({page: 1, pageSize: 10, total: 137});
        expect(() => btn(container, 'next').click()).not.toThrow();
    });

    test('remontar no mesmo container não duplica listeners', () => {
        const onPageChange = vi.fn();
        const {paginador, container} = montarPagination({page: 1, pageSize: 10, total: 137, onPageChange});

        // O caso real: o host remonta a cada mudança de página.
        paginador.mount(container);
        paginador.mount(container);
        btn(container, 'next').click();

        // Com listener por elemento (em vez de delegação no container), este
        // clique dispararia 3 vezes.
        expect(onPageChange).toHaveBeenCalledTimes(1);
    });
});

describe('destroy', () => {
    test('solta os listeners do container e é idempotente', () => {
        const onPageChange = vi.fn();
        const {paginador, container} = montarPagination({page: 1, pageSize: 10, total: 137, onPageChange});

        paginador.destroy();
        expect(() => paginador.destroy()).not.toThrow();
        btn(container, 'next').click();

        expect(onPageChange).not.toHaveBeenCalled();
    });

    test('mount depois de destroy volta a ligar os eventos', () => {
        const onPageChange = vi.fn();
        const {paginador, container} = montarPagination({page: 1, pageSize: 10, total: 137, onPageChange});

        paginador.destroy();
        paginador.mount(container);
        btn(container, 'next').click();

        expect(onPageChange).toHaveBeenCalledTimes(1);
    });
});
