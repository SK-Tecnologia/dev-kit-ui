import {describe, it, expect, vi, beforeEach} from 'vitest';
import {LazySections} from '../src/components/lazy-sections/lazy-sections.js';

let host;

const COLUNAS = [{field: 'NOME', label: 'Nome', order: 1}];
const SECOES = [
    {id: 'a', title: 'Peças', columns: COLUNAS},
    {id: 'b', title: 'Horas', subtitle: 'apontadas', columns: COLUNAS}
];
const LINHAS = {
    a: [{id: 1, NOME: 'Rolamento'}, {id: 2, NOME: 'Correia'}],
    b: [{id: 1, NOME: 'Ana'}]
};

/** Promessa controlável de fora. */
function adiada() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return {promise, resolve, reject};
}

const flush = () => new Promise((r) => setTimeout(r, 0));
const item = (id) => host.querySelector('[data-section="' + id + '"]');
const header = (id) => item(id).querySelector('.dk-lazy-sections-header');
const corpo = (id) => item(id).querySelector('.dk-lazy-sections-body');
const trs = (id) => [...item(id).querySelectorAll('.dk-data-grid-tr')];

function montar(options) {
    const ls = new LazySections({
        sections: SECOES,
        loadSection: (s) => Promise.resolve({rows: LINHAS[s.id]}),
        ...options
    });
    ls.mount(host);
    return ls;
}

describe('LazySections', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        localStorage.clear();
    });

    describe('render', () => {
        it('desenha um card recolhido por seção, sem carregar nada', () => {
            const loadSection = vi.fn();
            montar({loadSection});

            expect(host.querySelectorAll('.dk-lazy-sections-item')).toHaveLength(2);
            expect(header('a').textContent).toContain('Peças');
            expect(header('b').textContent).toContain('apontadas');
            expect(header('a').getAttribute('aria-expanded')).toBe('false');
            expect(corpo('a').hasAttribute('hidden')).toBe(true);
            expect(header('a').querySelector('svg')).toBeTruthy();
            expect(loadSection).not.toHaveBeenCalled();
        });

        it('escapa título e subtítulo', () => {
            montar({sections: [{id: 'x', title: '<img src=x onerror=1>', subtitle: '<b>s</b>'}]});
            expect(host.querySelector('img')).toBeNull();
            expect(host.querySelector('b')).toBeNull();
            expect(header('x').textContent).toContain('<img');
        });

        it('mount idempotente: remontar no mesmo container não duplica o listener', () => {
            const onToggle = vi.fn();
            const ls = montar({onToggle});
            ls.mount(host);
            ls.mount(host);

            header('a').click();

            expect(onToggle).toHaveBeenCalledTimes(1);
        });
    });

    describe('carga sob demanda', () => {
        it('carrega no primeiro expandir e mostra a grade', async () => {
            const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
            const ls = montar({loadSection});

            header('a').click();
            expect(item('a').getAttribute('data-status')).toBe('loading');
            expect(corpo('a').querySelector('.dk-lazy-sections-spinner')).toBeTruthy();
            expect(corpo('a').hasAttribute('hidden')).toBe(false);

            await flush();

            expect(loadSection).toHaveBeenCalledTimes(1);
            expect(loadSection.mock.calls[0][0]).toBe(SECOES[0]);
            expect(ls.getStatus('a')).toBe('loaded');
            expect(trs('a')).toHaveLength(2);
            expect(trs('a')[0].textContent).toContain('Rolamento');
            expect(ls.getStatus('b')).toBe('idle');
        });

        it('seção com expanded: true carrega já no mount', async () => {
            const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
            montar({loadSection, sections: [SECOES[0], {...SECOES[1], expanded: true}]});

            await flush();

            expect(loadSection).toHaveBeenCalledTimes(1);
            expect(loadSection.mock.calls[0][0].id).toBe('b');
            expect(trs('b')).toHaveLength(1);
        });

        it('colunas devolvidas pelo loadSection têm precedência; array puro vira rows', async () => {
            montar({
                sections: [{id: 'a', title: 'A', columns: COLUNAS}, {id: 'b', title: 'B', columns: COLUNAS}],
                loadSection: (s) => Promise.resolve(s.id === 'a'
                    ? {columns: [{field: 'X', label: 'Coluna X', order: 1}], rows: [{id: 1, X: 'xis'}]}
                    : LINHAS.b)
            });
            header('a').click();
            header('b').click();
            await flush();

            expect(item('a').querySelector('.dk-data-grid-th').textContent).toContain('Coluna X');
            expect(trs('a')[0].textContent).toContain('xis');
            expect(trs('b')[0].textContent).toContain('Ana');
        });

        it('aceita retorno síncrono', () => {
            const ls = montar({loadSection: () => ({rows: LINHAS.a})});
            ls.expand('a');
            return flush().then(() => expect(trs('a')).toHaveLength(2));
        });

        it('emptyText e gridOptions vão para o DataGrid', async () => {
            montar({
                loadSection: () => Promise.resolve({rows: []}),
                emptyText: 'Nada aqui',
                gridOptions: {plain: true, storageKey: 'docs'}
            });
            header('a').click();
            await flush();

            expect(corpo('a').textContent).toContain('Nada aqui');
            expect(corpo('a').querySelector('.dk-data-grid--plain')).toBeTruthy();
        });

        it('passa um AbortSignal ao loadSection', () => {
            const loadSection = vi.fn(() => new Promise(() => {}));
            montar({loadSection});
            header('a').click();

            expect(loadSection.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
        });
    });

    describe('cache', () => {
        it('recolher e expandir de novo não recarrega', async () => {
            const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
            montar({loadSection});

            header('a').click();
            await flush();
            header('a').click();
            expect(corpo('a').hasAttribute('hidden')).toBe(true);
            header('a').click();
            await flush();

            expect(loadSection).toHaveBeenCalledTimes(1);
            expect(trs('a')).toHaveLength(2);
        });

        it('cliques repetidos durante a carga disparam uma só', async () => {
            const loadSection = vi.fn(() => new Promise(() => {}));
            const ls = montar({loadSection});
            ls.expand('a');
            ls.collapse('a');
            ls.expand('a');

            expect(loadSection).toHaveBeenCalledTimes(1);
        });

        it('remount preserva estado e dados por id', async () => {
            const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
            const ls = montar({loadSection});
            header('a').click();
            await flush();

            ls.options.sections = [...SECOES, {id: 'c', title: 'Novo'}];
            ls.mount(host);

            expect(ls.isExpanded('a')).toBe(true);
            expect(trs('a')).toHaveLength(2);
            expect(item('c')).toBeTruthy();
            expect(loadSection).toHaveBeenCalledTimes(1);
        });

        it('seção removida de sections é descartada', async () => {
            const ls = montar();
            header('a').click();
            await flush();

            ls.options.sections = [SECOES[1]];
            ls.mount(host);

            expect(item('a')).toBeNull();
            expect(ls.getStatus('a')).toBeNull();
        });
    });

    describe('reload', () => {
        it('reload() recarrega as expandidas e invalida as recolhidas', async () => {
            let versao = 1;
            const loadSection = vi.fn((s) => Promise.resolve({rows: [{id: 1, NOME: s.id + versao}]}));
            const ls = montar({loadSection});
            ls.expand('a');
            ls.expand('b');
            await flush();
            ls.collapse('b');

            versao = 2;
            ls.reload();
            expect(ls.getStatus('a')).toBe('loading');
            expect(ls.getStatus('b')).toBe('idle');
            await flush();

            expect(trs('a')[0].textContent).toContain('a2');
            expect(loadSection).toHaveBeenCalledTimes(3);

            ls.expand('b');
            await flush();
            expect(trs('b')[0].textContent).toContain('b2');
            expect(loadSection).toHaveBeenCalledTimes(4);
        });

        it('reload(id) mexe só na seção pedida', async () => {
            const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
            const ls = montar({loadSection});
            ls.expand('a');
            ls.expand('b');
            await flush();

            ls.reload('b');
            await flush();

            expect(loadSection.mock.calls.map((c) => c[0].id)).toEqual(['a', 'b', 'b']);
            expect(ls.getStatus('a')).toBe('loaded');
        });
    });

    describe('erro', () => {
        it('mostra errorText e "Tentar novamente" recarrega', async () => {
            const loadSection = vi.fn()
                .mockRejectedValueOnce(new Error('caiu'))
                .mockResolvedValueOnce({rows: LINHAS.a});
            const ls = montar({loadSection, errorText: 'Deu ruim'});

            header('a').click();
            await flush();

            expect(ls.getStatus('a')).toBe('error');
            expect(corpo('a').textContent).toContain('Deu ruim');

            corpo('a').querySelector('.dk-lazy-sections-retry').click();
            await flush();

            expect(loadSection).toHaveBeenCalledTimes(2);
            expect(trs('a')).toHaveLength(2);
        });

        it('errorText como função recebe o erro e a seção; erro síncrono também conta', async () => {
            const errorText = vi.fn((erro, secao) => secao.title + ': ' + erro.message);
            const ls = montar({
                loadSection: () => {
                    throw new Error('sem tabela');
                },
                errorText
            });
            ls.expand('a');
            await flush();

            expect(corpo('a').textContent).toContain('Peças: sem tabela');
            expect(errorText.mock.calls[0][1]).toBe(SECOES[0]);
        });

        it('erro não fica em cache: recolher e expandir tenta de novo', async () => {
            const loadSection = vi.fn().mockRejectedValue(new Error('x'));
            const ls = montar({loadSection});
            ls.expand('a');
            await flush();
            ls.collapse('a');
            ls.expand('a');
            await flush();

            expect(loadSection).toHaveBeenCalledTimes(2);
        });
    });

    describe('corrida de promessas', () => {
        it('resultado de carga descartada por reload não sobrescreve a mais nova', async () => {
            const lenta = adiada();
            const rapida = adiada();
            const loadSection = vi.fn()
                .mockReturnValueOnce(lenta.promise)
                .mockReturnValueOnce(rapida.promise);
            const ls = montar({loadSection});

            ls.expand('a');
            const sinal1 = loadSection.mock.calls[0][1].signal;
            ls.reload('a');
            expect(sinal1.aborted).toBe(true);

            rapida.resolve({rows: [{id: 1, NOME: 'nova'}]});
            await flush();
            lenta.resolve({rows: [{id: 1, NOME: 'velha'}]});
            await flush();

            expect(trs('a')).toHaveLength(1);
            expect(trs('a')[0].textContent).toContain('nova');
        });

        it('seção recolhida + reload: resposta tardia é descartada e a seção fica idle', async () => {
            const d = adiada();
            const ls = montar({loadSection: () => d.promise});
            ls.expand('a');
            ls.collapse('a');
            ls.reload();

            d.resolve({rows: LINHAS.a});
            await flush();

            expect(ls.getStatus('a')).toBe('idle');
            expect(trs('a')).toHaveLength(0);
        });

        it('rejeição tardia de carga descartada não vira erro', async () => {
            const d = adiada();
            const loadSection = vi.fn()
                .mockReturnValueOnce(d.promise)
                .mockResolvedValueOnce({rows: LINHAS.a});
            const ls = montar({loadSection});
            ls.expand('a');
            ls.reload('a');
            await flush();
            d.reject(new Error('abortado'));
            await flush();

            expect(ls.getStatus('a')).toBe('loaded');
        });
    });

    describe('expand / collapse / onToggle', () => {
        it('onToggle só dispara quando o estado muda', () => {
            const onToggle = vi.fn();
            const ls = montar({onToggle, loadSection: () => new Promise(() => {})});

            ls.expand('a');
            ls.expand('a');
            header('a').click();
            ls.collapse('a');

            expect(onToggle.mock.calls).toEqual([['a', true], ['a', false]]);
            expect(header('a').getAttribute('aria-expanded')).toBe('false');
        });

        it('id desconhecido é ignorado; id numérico casa com o atributo', async () => {
            const ls = montar({sections: [{id: 7, title: 'Sete'}]});
            ls.expand('nao-existe');
            ls.expand('7');
            await flush();

            expect(ls.isExpanded(7)).toBe(true);
            expect(ls.getStatus(7)).toBe('loaded');
        });

        it('onStatusChange acompanha o ciclo', async () => {
            const onStatusChange = vi.fn();
            const ls = montar({onStatusChange});
            ls.expand('a');
            await flush();

            expect(onStatusChange.mock.calls).toEqual([['a', 'loading'], ['a', 'loaded']]);
        });
    });

    describe('linhas', () => {
        it('onRowSelect e onRowOpen recebem a linha e a seção', async () => {
            const onRowSelect = vi.fn();
            const onRowOpen = vi.fn();
            montar({onRowSelect, onRowOpen});
            header('b').click();
            await flush();

            trs('b')[0].click();
            trs('b')[0].dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));

            expect(onRowSelect).toHaveBeenCalledWith(LINHAS.b[0], SECOES[1]);
            expect(onRowOpen).toHaveBeenCalledWith(LINHAS.b[0], SECOES[1]);
        });

        it('clique na grade não recolhe a seção', async () => {
            const ls = montar();
            header('a').click();
            await flush();

            trs('a')[0].click();

            expect(ls.isExpanded('a')).toBe(true);
        });
    });

    describe('destroy', () => {
        it('descarta carga pendente e solta o listener', async () => {
            const d = adiada();
            const onToggle = vi.fn();
            const ls = montar({loadSection: () => d.promise, onToggle});
            ls.expand('a');
            const corpoAntes = corpo('a');

            ls.destroy();
            d.resolve({rows: LINHAS.a});
            await flush();

            expect(corpoAntes.querySelector('.dk-data-grid-tr')).toBeNull();
            header('b').click();
            expect(onToggle).toHaveBeenCalledTimes(1);
            expect(ls.getStatus('a')).toBeNull();
        });

        it('destroy das grades e remontagem do zero depois', async () => {
            const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
            const ls = montar({loadSection});
            ls.expand('a');
            await flush();

            ls.destroy();
            ls.mount(host);

            expect(ls.isExpanded('a')).toBe(false);
            ls.expand('a');
            await flush();
            expect(loadSection).toHaveBeenCalledTimes(2);
        });
    });
});

describe('LazySections — visual configurável (lacuna L16)', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    it('className, sectionClassName (texto ou função) e headerClassName somam às classes da lib', () => {
        montar({
            loadSection: vi.fn(),
            className: 'meu-painel',
            sectionClassName: (s) => 'card card--' + s.id,
            headerClassName: 'card-cabecalho'
        });
        expect(host.firstChild.className).toBe('dk-lazy-sections meu-painel');
        expect(item('a').className).toBe('dk-lazy-sections-item dk-lazy-sections-item--collapsed card card--a');
        expect(header('b').className).toBe('dk-lazy-sections-header card-cabecalho');

        header('a').click();
        expect(item('a').className).toBe('dk-lazy-sections-item card card--a');
    });

    it('sectionClassName em texto vale para todas; classe é escapada', () => {
        montar({loadSection: vi.fn(), sectionClassName: 'x" onclick="y'});
        expect(item('a').getAttribute('onclick')).toBeNull();
        expect(item('a').classList.contains('x"')).toBe(true);
    });

    it('renderTitle troca o bloco de título e mantém ícone, chevron e o toggle', async () => {
        const loadSection = vi.fn((s) => Promise.resolve({rows: LINHAS[s.id]}));
        montar({
            loadSection,
            renderTitle: (s) => '<strong class="titulo-host">' + s.title.toUpperCase() + '</strong>'
        });
        expect(header('a').querySelector('.titulo-host').textContent).toBe('PEÇAS');
        expect(header('a').querySelector('.dk-lazy-sections-title')).toBeNull();
        expect(header('a').querySelector('.dk-lazy-sections-chevron')).not.toBeNull();

        header('a').click();
        await flush();
        expect(loadSection).toHaveBeenCalledTimes(1);
        expect(trs('a')).toHaveLength(2);
    });
});
