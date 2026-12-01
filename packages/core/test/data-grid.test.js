import {describe, it, expect, vi, beforeEach} from 'vitest';
import {DataGrid} from '../src/components/data-grid/data-grid.js';
import {medir} from './helpers.js';
import {renderBadge} from '../src/components/badge/badge.js';

let host;

const COLUNAS = [
    {field: 'NUMERO', label: 'Número', order: 1},
    {field: 'TITULO', label: 'Título', order: 2},
    {field: 'CUSTO', label: 'Custo', order: 3}
];

const LINHAS = [
    {id: 1, NUMERO: 1001, TITULO: 'Troca de rolamento', CUSTO: 150.5},
    {id: 2, NUMERO: 1002, TITULO: 'Lubrificação', CUSTO: 40},
    {id: 3, NUMERO: 1003, TITULO: 'Alinhamento', CUSTO: 300}
];

function montar(options) {
    const g = new DataGrid({columns: COLUNAS, rows: LINHAS, ...options});
    g.mount(host);
    return g;
}

const ths = () => [...host.querySelectorAll('.dk-data-grid-th')];
const trs = () => [...host.querySelectorAll('.dk-data-grid-tr')];
const celulas = (i) => [...trs()[i].querySelectorAll('.dk-data-grid-td')].map((td) => td.textContent.trim());
const colunaTextos = (cod) => trs().map(
    (tr) => tr.querySelector('[data-column="' + cod + '"]').textContent.trim()
);

function dragEvent(tipo, dados, extras) {
    const ev = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
    const store = {'text/plain': dados == null ? '' : String(dados)};
    Object.defineProperty(ev, 'dataTransfer', {
        value: {
            setData: (k, v) => { store[k] = v; },
            getData: (k) => store[k] || '',
            effectAllowed: '',
            dropEffect: ''
        }
    });
    return ev;
}

describe('DataGrid', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        localStorage.clear();
    });

    describe('render', () => {
        it('monta cabeçalho e uma linha por registro', () => {
            montar();

            expect(host.querySelector('table')).toBeTruthy();
            expect(trs()).toHaveLength(3);
            expect(celulas(0)).toContain('1001');
            expect(celulas(0)).toContain('Troca de rolamento');
        });

        it('respeita ordem e visibilidade das colunas', () => {
            montar({columns: [
                {field: 'C', label: 'Terceira', order: 3},
                {field: 'A', label: 'Primeira', order: 1},
                {field: 'X', label: 'Oculta', order: 2, visible: false}
            ]});

            const labels = ths().map((th) => th.textContent.trim());
            expect(labels[0]).toContain('Primeira');
            expect(labels[1]).toContain('Terceira');
            expect(host.textContent).not.toContain('Oculta');
        });

        it('renderiza o estado vazio com colspan', () => {
            montar({rows: []});

            const vazio = host.querySelector('.dk-data-grid-empty');
            expect(vazio.textContent).toBe('Nenhum registro');
            expect(Number(vazio.getAttribute('colspan'))).toBeGreaterThanOrEqual(3);
        });

        it('aceita texto de vazio próprio e o escapa', () => {
            montar({rows: [], emptyText: 'Nada <b>aqui</b>'});
            expect(host.querySelector('.dk-data-grid-empty b')).toBeNull();
            expect(host.textContent).toContain('Nada <b>aqui</b>');
        });

        it('usa format() no texto da célula', () => {
            montar({columns: [{field: 'CUSTO', label: 'Custo',
                format: (l) => 'R$ ' + l.CUSTO.toFixed(2)}]});

            expect(colunaTextos('CUSTO')).toEqual(['R$ 150.50', 'R$ 40.00', 'R$ 300.00']);
        });

        it('escapa label e valor por padrão', () => {
            montar({
                columns: [{field: 'X', label: '<img src=a>'}],
                rows: [{id: 1, X: '<script>alert(1)</script>'}]
            });

            expect(host.querySelector('img')).toBeNull();
            expect(host.querySelector('script')).toBeNull();
            expect(host.textContent).toContain('<img src=a>');
        });

        it('html:true deixa format() devolver markup', () => {
            montar({columns: [{field: 'X', label: 'X', html: true,
                format: () => '<b class="tag">ok</b>'}],
                rows: [{id: 1, X: 1}]});

            expect(host.querySelector('b.tag')).toBeTruthy();
        });

        it('valor nulo vira célula vazia', () => {
            montar({rows: [{id: 1, NUMERO: null, TITULO: undefined, CUSTO: 0}]});
            expect(colunaTextos('NUMERO')).toEqual(['']);
            expect(colunaTextos('CUSTO')).toEqual(['0']);
        });

        it('getRowKey troca a chave usada', () => {
            montar({getRowKey: (l) => l.NUMERO});
            expect(trs()[0].getAttribute('data-row')).toBe('1001');
        });
    });

    describe('seleção simples', () => {
        it('clique seleciona e devolve a linha', () => {
            const onRowSelect = vi.fn();
            const g = montar({onRowSelect});

            trs()[1].click();

            expect(onRowSelect).toHaveBeenCalledWith(LINHAS[1]);
            expect(g.options.selectedRowKey).toBe('2');
            expect(trs()[1].classList.contains('dk-data-grid-tr--selected')).toBe(true);
        });

        it('clicar de novo desseleciona e devolve null', () => {
            const onRowSelect = vi.fn();
            const g = montar({onRowSelect});

            trs()[1].click();
            trs()[1].click();

            expect(onRowSelect).toHaveBeenLastCalledWith(null);
            expect(g.options.selectedRowKey).toBeNull();
        });

        it('duplo clique dispara onRowOpen', () => {
            const onRowOpen = vi.fn();
            montar({onRowOpen});

            trs()[2].dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));

            expect(onRowOpen).toHaveBeenCalledWith(LINHAS[2]);
        });

        it('sem onRowOpen, duplo clique não faz nada a mais', () => {
            const onRowSelect = vi.fn();
            montar({onRowSelect});

            expect(() => trs()[0].dispatchEvent(new MouseEvent('dblclick', {bubbles: true})))
                .not.toThrow();
        });
    });

    describe('seleção múltipla', () => {
        it('não renderiza a coluna de checkbox por padrão', () => {
            montar();
            expect(host.querySelector('[data-select]')).toBeNull();
        });

        it('marca uma linha e notifica', () => {
            const onSelectionChange = vi.fn();
            montar({multiSelect: true, onSelectionChange});

            const cb = host.querySelector('[data-select="row"]');
            cb.checked = true;
            cb.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onSelectionChange).toHaveBeenCalledWith(['1']);
        });

        it('desmarca removendo só aquela chave', () => {
            const onSelectionChange = vi.fn();
            montar({multiSelect: true, selectedRowKeys: ['1', '2'], onSelectionChange});

            const cb = host.querySelector('[data-select="row"]');
            cb.checked = false;
            cb.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onSelectionChange).toHaveBeenCalledWith(['2']);
        });

        it('"todas" marca só as linhas exibidas e preserva as de fora', () => {
            const onSelectionChange = vi.fn();
            const g = montar({
                multiSelect: true,
                selectedRowKeys: ['99'],
                onSelectionChange
            });
            g.filters.TITULO = {condition: 'contains', conditionValue: 'lubri'};
            g.mount(host);

            const todas = host.querySelector('[data-select="all"]');
            todas.checked = true;
            todas.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onSelectionChange).toHaveBeenCalledWith(['99', '2']);
        });

        it('"todas" desmarcando remove só as exibidas', () => {
            const onSelectionChange = vi.fn();
            montar({
                multiSelect: true,
                selectedRowKeys: ['1', '2', '3', '99'],
                onSelectionChange
            });

            const todas = host.querySelector('[data-select="all"]');
            todas.checked = false;
            todas.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onSelectionChange).toHaveBeenCalledWith(['99']);
        });

        it('marca a linha com dk-data-grid-tr--checked quando o checkbox está marcado', () => {
            montar({multiSelect: true, selectedRowKeys: [2]});

            const marcadas = [...host.querySelectorAll('.dk-data-grid-tr--checked')]
                .map((tr) => tr.getAttribute('data-row'));
            expect(marcadas).toEqual(['2']);
        });

        it('o checkbox do cabeçalho fica indeterminado em seleção parcial', () => {
            montar({multiSelect: true, selectedRowKeys: ['1']});

            const todas = host.querySelector('[data-select="all"]');
            expect(todas.indeterminate).toBe(true);
            expect(todas.checked).toBe(false);
        });

        it('o checkbox do cabeçalho fica marcado com tudo selecionado', () => {
            montar({multiSelect: true, selectedRowKeys: ['1', '2', '3']});

            const todas = host.querySelector('[data-select="all"]');
            expect(todas.checked).toBe(true);
            expect(todas.indeterminate).toBe(false);
        });

        it('clicar no checkbox não seleciona nem abre a linha', () => {
            const onRowSelect = vi.fn();
            const onRowOpen = vi.fn();
            montar({multiSelect: true, onRowSelect, onRowOpen});

            host.querySelector('[data-select="row"]').click();

            expect(onRowSelect).not.toHaveBeenCalled();
            expect(onRowOpen).not.toHaveBeenCalled();
        });
    });

    describe('ordenação', () => {
        it('clique no cabeçalho alterna ASC, DESC e nenhuma', () => {
            const onSort = vi.fn();
            montar({onSort});

            const btn = () => host.querySelector('[data-sort="CUSTO"]');

            btn().click();
            expect(onSort).toHaveBeenLastCalledWith({field: 'CUSTO', direction: 'asc'});
            expect(colunaTextos('CUSTO')).toEqual(['40', '150.5', '300']);

            btn().click();
            expect(onSort).toHaveBeenLastCalledWith({field: 'CUSTO', direction: 'desc'});
            expect(colunaTextos('CUSTO')).toEqual(['300', '150.5', '40']);

            btn().click();
            expect(onSort).toHaveBeenLastCalledWith(null);
            expect(colunaTextos('CUSTO')).toEqual(['150.5', '40', '300']);
        });

        it('trocar de coluna recomeça em ASC', () => {
            montar();

            host.querySelector('[data-sort="CUSTO"]').click();
            host.querySelector('[data-sort="CUSTO"]').click();
            host.querySelector('[data-sort="TITULO"]').click();

            expect(colunaTextos('TITULO')).toEqual(
                ['Alinhamento', 'Lubrificação', 'Troca de rolamento']
            );
        });

        it('ordena texto com acento pela regra do pt-BR', () => {
            montar({rows: [
                {id: 1, TITULO: 'Óleo'},
                {id: 2, TITULO: 'Água'},
                {id: 3, TITULO: 'Bomba'}
            ]});

            host.querySelector('[data-sort="TITULO"]').click();
            expect(colunaTextos('TITULO')).toEqual(['Água', 'Bomba', 'Óleo']);
        });

        it('ordena pelo valor BRUTO, não pelo format', () => {
            montar({columns: [{field: 'CUSTO', label: 'Custo',
                format: (l) => 'R$ ' + l.CUSTO}]});

            host.querySelector('[data-sort="CUSTO"]').click();
            // Por texto formatado seria 'R$ 150.5' < 'R$ 300' < 'R$ 40'.
            expect(colunaTextos('CUSTO')).toEqual(['R$ 40', 'R$ 150.5', 'R$ 300']);
        });

        it('nulo vai para o início no crescente', () => {
            montar({rows: [
                {id: 1, CUSTO: 10},
                {id: 2, CUSTO: null},
                {id: 3, CUSTO: 5}
            ]});

            host.querySelector('[data-sort="CUSTO"]').click();
            expect(colunaTextos('CUSTO')).toEqual(['', '5', '10']);
        });

        it('sortable:false desliga em todas; coluna.sortable:false só nela', () => {
            montar({sortable: false});
            expect(host.querySelector('[data-sort]')).toBeNull();

            host.innerHTML = '';
            montar({columns: [
                {field: 'A', label: 'A'},
                {field: 'B', label: 'B', sortable: false}
            ]});
            expect(host.querySelector('[data-sort="A"]')).toBeTruthy();
            expect(host.querySelector('[data-sort="B"]')).toBeNull();
        });
    });

    describe('filtro por coluna', () => {
        it('o funil aparece por padrão e some com filterable:false', () => {
            montar();
            expect(host.querySelector('[data-filter="NUMERO"]')).toBeTruthy();

            host.innerHTML = '';
            montar({filterable: false});
            expect(host.querySelector('[data-filter]')).toBeNull();
        });

        it('abre o popover com os valores distintos e a contagem', () => {
            montar({rows: [
                {id: 1, TITULO: 'A'},
                {id: 2, TITULO: 'A'},
                {id: 3, TITULO: 'B'}
            ]});

            const btn = host.querySelector('[data-filter="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            const popover = document.querySelector('.dk-column-filter');
            expect(popover).toBeTruthy();
            expect(popover.textContent).toContain('2');
            expect(popover.querySelectorAll('[data-value]')).toHaveLength(2);
        });

        it('a contagem por valor do funil é real (não fica em 0)', () => {
            montar({rows: [
                {id: 1, TITULO: 'A'},
                {id: 2, TITULO: 'A'},
                {id: 3, TITULO: 'B'}
            ]});

            const btn = host.querySelector('[data-filter="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            const contagens = [...document.querySelectorAll('.dk-column-filter-item-count')]
                .map((el) => el.textContent);
            expect(contagens).toEqual(['2', '1']);
        });

        describe('coluna com badge (format + html:true)', () => {
            const STATUS = {A: ['Aberta', 'info'], F: ['Fechada', 'success']};
            const colunas = [{field: 'STATUS', label: 'Status', html: true,
                format: (r) => renderBadge({text: STATUS[r.STATUS][0], variant: STATUS[r.STATUS][1]})}];
            const linhas = [{id: 1, STATUS: 'A'}, {id: 2, STATUS: 'F'}, {id: 3, STATUS: 'A'}];

            it('desenha a badge na célula', () => {
                montar({columns: colunas, rows: linhas});
                const badge = host.querySelector('.dk-data-grid-tr .dk-badge');
                expect(badge.className).toBe('dk-badge dk-badge--info');
                expect(badge.textContent).toBe('Aberta');
            });

            it('filtro por condição compara o texto visível, não o markup', () => {
                const g = montar({columns: colunas, rows: linhas});
                g.filters.STATUS = {condition: 'contains', conditionValue: 'span'};
                g.mount(host);
                expect(host.querySelectorAll('.dk-data-grid-tr .dk-badge')).toHaveLength(0);

                g.filters.STATUS = {condition: 'equals', conditionValue: 'fechada'};
                g.mount(host);
                expect([...host.querySelectorAll('.dk-data-grid-tr .dk-badge')].map((b) => b.textContent))
                    .toEqual(['Fechada']);
            });

            it('o funil lista o texto da badge, sem tags', () => {
                montar({columns: colunas, rows: linhas});
                const btn = host.querySelector('[data-filter="STATUS"]');
                medir(btn, {top: 10, left: 100, width: 20, height: 20});
                btn.click();
                const popover = document.querySelector('.dk-column-filter');
                expect(popover.textContent).toContain('Aberta');
                expect(popover.textContent).not.toContain('<span');
                expect(popover.innerHTML).not.toContain('dk-badge--info');
            });
        });

        it('o funil acende quando a coluna está filtrada', () => {
            const g = montar();
            g.filters.TITULO = {condition: 'contains', conditionValue: 'lubri'};
            g.mount(host);

            expect(host.querySelector('[data-filter="TITULO"]').className)
                .toContain('dk-data-grid-filter-btn--active');
            expect(host.querySelector('[data-filter="NUMERO"]').className)
                .not.toContain('--active');
        });

        it.each([
            ['contains', 'lubri', ['Lubrificação']],
            ['equals', 'Alinhamento', ['Alinhamento']],
            ['notEquals', 'Alinhamento', ['Troca de rolamento', 'Lubrificação']]
        ])('condição %s filtra por texto', (condicao, conditionValue, esperado) => {
            const g = montar();
            g.filters.TITULO = {condition: condicao, conditionValue};
            g.mount(host);

            expect(colunaTextos('TITULO')).toEqual(esperado);
        });

        it.each([
            ['greaterThan', '100', ['150.5', '300']],
            ['greaterThanOrEqual', '150.5', ['150.5', '300']],
            ['lessThan', '100', ['40']],
            ['lessThanOrEqual', '40', ['40']],
            ['equals', '40', ['40']]
        ])('condição %s compara numericamente', (condicao, conditionValue, esperado) => {
            const g = montar();
            g.filters.CUSTO = {condition: condicao, conditionValue};
            g.mount(host);

            expect(colunaTextos('CUSTO')).toEqual(esperado);
        });

        it('aceita vírgula como separador decimal', () => {
            const g = montar();
            g.filters.CUSTO = {condition: 'greaterThan', conditionValue: '150,4'};
            g.mount(host);

            expect(colunaTextos('CUSTO')).toEqual(['150.5', '300']);
        });

        it('comparação de grandeza sobre texto não numérico não passa nada', () => {
            const g = montar();
            g.filters.TITULO = {condition: 'greaterThan', conditionValue: 'abc'};
            g.mount(host);

            expect(trs()).toHaveLength(0);
        });

        it('empty e notEmpty ignoram conditionValue', () => {
            const g = montar({rows: [
                {id: 1, TITULO: 'A'},
                {id: 2, TITULO: ''},
                {id: 3, TITULO: null},
                {id: 4, TITULO: '   '}
            ]});

            g.filters.TITULO = {condition: 'empty'};
            g.mount(host);
            expect(trs()).toHaveLength(3);

            g.filters.TITULO = {condition: 'notEmpty'};
            g.mount(host);
            expect(trs()).toHaveLength(1);
        });

        it('condição sem conditionValue não filtra nada', () => {
            const g = montar();
            g.filters.TITULO = {condition: 'equals', conditionValue: ''};
            g.mount(host);

            expect(trs()).toHaveLength(3);
        });

        it('selectedValues filtra pelo valor BRUTO', () => {
            const g = montar();
            g.filters.NUMERO = {condition: 'contains', conditionValue: '', selectedValues: ['1001', '1003']};
            g.mount(host);

            expect(colunaTextos('NUMERO')).toEqual(['1001', '1003']);
        });

        it('condição e lista se combinam por E', () => {
            const g = montar();
            g.filters.CUSTO = {
                condition: 'greaterThan', conditionValue: '100',
                selectedValues: ['150.5', '40']
            };
            g.mount(host);

            expect(colunaTextos('CUSTO')).toEqual(['150.5']);
        });

        it('filtros de colunas diferentes se combinam por E', () => {
            const g = montar();
            g.filters.CUSTO = {condition: 'greaterThan', conditionValue: '50'};
            g.filters.TITULO = {condition: 'contains', conditionValue: 'a'};
            g.mount(host);

            expect(colunaTextos('TITULO')).toEqual(['Troca de rolamento', 'Alinhamento']);
        });

        it('a contagem do funil ignora o filtro da própria coluna (igual Excel)', () => {
            const g = montar();
            g.filters.TITULO = {condition: 'contains', conditionValue: 'lubri'};
            g.mount(host);

            const btn = host.querySelector('[data-filter="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            // As 3 opcoes continuam na lista, mesmo a grade exibindo 1 linha.
            expect(document.querySelectorAll('.dk-column-filter [data-value]')).toHaveLength(3);
        });

        it('a contagem do funil respeita os filtros das OUTRAS colunas', () => {
            const g = montar();
            g.filters.CUSTO = {condition: 'greaterThan', conditionValue: '100'};
            g.mount(host);

            const btn = host.querySelector('[data-filter="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            expect(document.querySelectorAll('.dk-column-filter [data-value]')).toHaveLength(2);
        });

        it('aplicar no popover guarda o filtro e avisa onFilter', () => {
            const onFilter = vi.fn();
            const g = montar({onFilter});

            const btn = host.querySelector('[data-filter="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            const campo = document.querySelector('.dk-column-filter [data-action="condition-value"]');
            campo.value = 'lubri';
            campo.dispatchEvent(new Event('input', {bubbles: true}));
            document.querySelector('.dk-column-filter [data-action="apply"]').click();

            expect(onFilter).toHaveBeenCalledWith('TITULO', expect.objectContaining({
                conditionValue: 'lubri'
            }));
            expect(g.filters.TITULO).toBeTruthy();
            expect(colunaTextos('TITULO')).toEqual(['Lubrificação']);
        });

        it('limpar no popover remove o filtro e avisa com null', () => {
            const onFilter = vi.fn();
            const g = montar({onFilter});
            g.filters.TITULO = {condition: 'contains', conditionValue: 'lubri'};
            g.mount(host);

            const btn = host.querySelector('[data-filter="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();
            document.querySelector('.dk-column-filter [data-action="clear"]').click();

            expect(onFilter).toHaveBeenCalledWith('TITULO', null);
            expect(g.filters.TITULO).toBeUndefined();
            expect(trs()).toHaveLength(3);
        });

        it('clicar no funil não seleciona a linha', () => {
            const onRowSelect = vi.fn();
            montar({onRowSelect});

            const btn = host.querySelector('[data-filter="NUMERO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            expect(onRowSelect).not.toHaveBeenCalled();
        });
    });

    describe('redimensionar coluna', () => {
        it('aplica largura inline por padrão e não com plain:true', () => {
            montar();
            expect(ths()[0].style.width).toBe('160px');

            host.innerHTML = '';
            montar({plain: true});
            expect(ths()[0].style.width).toBe('');
        });

        it('defaultWidth da coluna vence o default', () => {
            montar({columns: [{field: 'A', label: 'A', defaultWidth: 240}]});
            expect(ths()[0].style.width).toBe('240px');
        });

        it('não aplica max-width (a coluna precisa poder crescer)', () => {
            montar();
            expect(ths()[0].style.maxWidth).toBe('');
        });

        it('arrastar o handle muda a largura sem re-render', () => {
            montar();
            const th = ths()[0];
            const handle = th.querySelector('[data-resize="NUMERO"]');

            handle.dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            expect(document.body.classList.contains('dk-data-grid-resizing')).toBe(true);

            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            expect(th.style.width).toBe('210px');
            // O MESMO <th> continua no DOM: nao houve re-render.
            expect(ths()[0]).toBe(th);

            document.dispatchEvent(new MouseEvent('mouseup'));
            expect(document.body.classList.contains('dk-data-grid-resizing')).toBe(false);
        });

        it('respeita a largura mínima', () => {
            montar();
            const th = ths()[0];

            th.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 500}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 0}));

            expect(th.style.width).toBe('64px');
        });

        it('persiste no localStorage com storageKey', () => {
            montar({storageKey: 'teste-os'});

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            document.dispatchEvent(new MouseEvent('mouseup'));

            const salvo = JSON.parse(localStorage.getItem('dk-data-grid-col-widths-teste-os'));
            expect(salvo.NUMERO).toBe(210);
        });

        it('relê a largura salva ao montar', () => {
            localStorage.setItem('dk-data-grid-col-widths-teste-os', JSON.stringify({NUMERO: 300}));
            montar({storageKey: 'teste-os'});

            expect(ths()[0].style.width).toBe('300px');
        });

        it('storagePrefix troca o prefixo da chave (lê e grava)', () => {
            localStorage.setItem('sk-data-grid-col-widths-teste-os', JSON.stringify({NUMERO: 280}));
            montar({storageKey: 'teste-os', storagePrefix: 'sk-data-grid-col-widths-'});
            expect(ths()[0].style.width).toBe('280px');

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            document.dispatchEvent(new MouseEvent('mouseup'));

            expect(JSON.parse(localStorage.getItem('sk-data-grid-col-widths-teste-os')).NUMERO).toBe(330);
            expect(localStorage.getItem('dk-data-grid-col-widths-teste-os')).toBeNull();
        });

        it('sem storageKey, a largura não é persistida', () => {
            montar();

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            document.dispatchEvent(new MouseEvent('mouseup'));

            expect(localStorage.length).toBe(0);
        });

        it('largura salva abaixo do mínimo é ignorada', () => {
            localStorage.setItem('dk-data-grid-col-widths-x', JSON.stringify({NUMERO: 10}));
            montar({storageKey: 'x'});

            expect(ths()[0].style.width).toBe('160px');
        });

        it('os listeners de document só existem durante o arrasto', () => {
            const spyAdd = vi.spyOn(document, 'addEventListener');
            const g = montar();

            // Nada de mousemove/mouseup em document so por montar.
            const tiposNoMount = spyAdd.mock.calls.map((c) => c[0]);
            expect(tiposNoMount).not.toContain('mousemove');

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            expect(spyAdd.mock.calls.map((c) => c[0])).toContain('mousemove');

            document.dispatchEvent(new MouseEvent('mouseup'));
            // Apos soltar, mover o mouse nao mexe em mais nada.
            const larguraAntes = ths()[0].style.width;
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 900}));
            expect(ths()[0].style.width).toBe(larguraAntes);

            g.destroy();
            spyAdd.mockRestore();
        });
    });

    describe('reordenar colunas', () => {
        it('os <th> só ficam arrastáveis com reorderableColumns', () => {
            montar();
            expect(host.querySelector('[draggable="true"]')).toBeNull();

            host.innerHTML = '';
            montar({reorderableColumns: true, onColumnReorder: () => {}});
            expect(ths()[0].getAttribute('draggable')).toBe('true');
        });

        it('soltar antes do alvo devolve a nova ordem', () => {
            const onColumnReorder = vi.fn();
            montar({reorderableColumns: true, onColumnReorder});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'CUSTO', {clientX: 20}));

            expect(onColumnReorder).toHaveBeenCalledWith(['CUSTO', 'NUMERO', 'TITULO']);
        });

        it('soltar depois do alvo devolve a nova ordem', () => {
            const onColumnReorder = vi.fn();
            montar({reorderableColumns: true, onColumnReorder});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'CUSTO', {clientX: 80}));

            expect(onColumnReorder).toHaveBeenCalledWith(['NUMERO', 'CUSTO', 'TITULO']);
        });

        it('soltar sobre si mesmo não notifica', () => {
            const onColumnReorder = vi.fn();
            montar({reorderableColumns: true, onColumnReorder});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'NUMERO', {clientX: 20}));

            expect(onColumnReorder).not.toHaveBeenCalled();
        });

        it('a grade não reordena sozinha — só avisa', () => {
            const onColumnReorder = vi.fn();
            montar({reorderableColumns: true, onColumnReorder});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'CUSTO', {clientX: 20}));

            expect(ths()[0].textContent).toContain('Número');
        });

        it('arrastar começando no ordenar/filtro/resize é cancelado', () => {
            montar({reorderableColumns: true, onColumnReorder: () => {}});

            const btnOrdenar = host.querySelector('[data-sort="NUMERO"]');
            const ev = dragEvent('dragstart', null);
            btnOrdenar.dispatchEvent(ev);

            expect(ev.defaultPrevented).toBe(true);
            expect(ths()[0].classList.contains('dk-data-grid-th--dragging')).toBe(false);
        });
    });

    describe('edição inline', () => {
        it('coluna editavel vira input numérico', () => {
            montar({columns: [{field: 'CUSTO', label: 'Custo', editable: true}]});

            const input = host.querySelector('[data-edit="CUSTO"]');
            expect(input.getAttribute('type')).toBe('number');
            expect(input.value).toBe('150.5');
        });

        it('change dispara onCellEdit com o valor numérico', () => {
            const onCellEdit = vi.fn();
            montar({columns: [{field: 'CUSTO', label: 'Custo', editable: true}], onCellEdit});

            const input = host.querySelector('[data-edit="CUSTO"]');
            input.value = '99.9';
            input.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onCellEdit).toHaveBeenCalledWith(LINHAS[0], 'CUSTO', 99.9);
        });

        it('campo esvaziado vira null', () => {
            const onCellEdit = vi.fn();
            montar({columns: [{field: 'CUSTO', label: 'Custo', editable: true}], onCellEdit});

            const input = host.querySelector('[data-edit="CUSTO"]');
            input.value = '';
            input.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onCellEdit).toHaveBeenCalledWith(LINHAS[0], 'CUSTO', null);
        });

        it('clicar no input não seleciona a linha', () => {
            const onRowSelect = vi.fn();
            montar({columns: [{field: 'CUSTO', label: 'Custo', editable: true}], onRowSelect});

            host.querySelector('[data-edit="CUSTO"]').click();

            expect(onRowSelect).not.toHaveBeenCalled();
        });
    });

    describe('ações da linha', () => {
        it('cada linha ganha os botões de rowActions', () => {
            montar({rowActions: () => [
                {icon: 'copy', title: 'Duplicar'},
                {icon: 'trash-2', title: 'Excluir', variant: 'danger'}
            ]});

            const botoes = trs()[0].querySelectorAll('[data-row-action]');
            expect(botoes).toHaveLength(2);
            expect(botoes[1].className).toContain('dk-data-grid-action-btn--danger');
            expect(botoes[0].getAttribute('data-dk-tooltip')).toBe('Duplicar');
        });

        it('clicar dispara o onClick da ação com a linha, sem selecionar', () => {
            const onClick = vi.fn();
            const onRowSelect = vi.fn();
            montar({rowActions: () => [{icon: 'copy', onClick}], onRowSelect});

            trs()[1].querySelector('[data-row-action]').click();

            expect(onClick).toHaveBeenCalledWith(LINHAS[1]);
            expect(onRowSelect).not.toHaveBeenCalled();
        });

        it('rowActions devolvendo lista vazia rende uma célula vazia', () => {
            montar({rowActions: () => []});

            expect(trs()[0].querySelector('.dk-data-grid-td--actions')).toBeTruthy();
            expect(trs()[0].querySelector('[data-row-action]')).toBeNull();
        });

        it('escapa o titulo da ação dentro do atributo', () => {
            montar({rowActions: () => [{icon: 'copy', title: '" onmouseover="alert(1)'}]});

            const btn = trs()[0].querySelector('[data-row-action]');
            expect(btn.getAttribute('onmouseover')).toBeNull();
            expect(btn.getAttribute('data-dk-tooltip')).toBe('" onmouseover="alert(1)');
        });
    });

    describe('totais', () => {
        it('sem a option, não há tfoot', () => {
            montar();
            expect(host.querySelector('tfoot')).toBeNull();
        });

        it('objeto de totais vira a linha de rodapé', () => {
            montar({totals: {CUSTO: 'R$ 490,50'}});

            const tfoot = host.querySelector('tfoot');
            expect(tfoot).toBeTruthy();
            expect(tfoot.textContent).toContain('R$ 490,50');
        });

        it('função de totais recebe as linhas JÁ FILTRADAS', () => {
            const totais = vi.fn(() => ({CUSTO: 'x'}));
            const g = montar({totals: totais});
            g.filters.CUSTO = {condition: 'greaterThan', conditionValue: '100'};
            g.mount(host);

            const linhasRecebidas = totais.mock.calls[totais.mock.calls.length - 1][0];
            expect(linhasRecebidas).toHaveLength(2);
        });

        it('o rodapé repete a largura das colunas, para alinhar', () => {
            montar({totals: {CUSTO: '1'}});

            const td = host.querySelector('tfoot [data-column="NUMERO"]');
            expect(td.style.width).toBe('160px');
        });

        it('escapa o valor do total', () => {
            montar({totals: {CUSTO: '<b>x</b>'}});
            expect(host.querySelector('tfoot b')).toBeNull();
        });
    });

    describe('modo plain', () => {
        it('aplica a classe e liga a linha filler', () => {
            montar({plain: true});

            expect(host.querySelector('table').className).toContain('dk-data-grid--plain');
            expect(host.querySelector('.dk-data-grid-tr-filler')).toBeTruthy();
        });

        it('desliga resize e filtro por padrão, mas ordenação continua', () => {
            montar({plain: true});

            expect(host.querySelector('[data-resize]')).toBeNull();
            expect(host.querySelector('[data-filter]')).toBeNull();
            expect(host.querySelector('[data-sort]')).toBeTruthy();
        });

        it('resizable e filterable podem ser religados', () => {
            montar({plain: true, resizable: true, filterable: true});

            expect(host.querySelector('[data-resize]')).toBeTruthy();
            expect(host.querySelector('[data-filter]')).toBeTruthy();
        });

        it('o filler também aparece no estado vazio', () => {
            montar({plain: true, rows: []});
            expect(host.querySelector('.dk-data-grid-tr-filler')).toBeTruthy();
        });
    });

    describe('configurar colunas', () => {
        it('a engrenagem só aparece com onConfigure e sem plain', () => {
            montar();
            expect(host.querySelector('[data-action="configure"]')).toBeNull();

            host.innerHTML = '';
            montar({onConfigure: () => {}});
            expect(host.querySelector('[data-action="configure"]')).toBeTruthy();

            host.innerHTML = '';
            montar({onConfigure: () => {}, plain: true});
            expect(host.querySelector('[data-action="configure"]')).toBeNull();
        });

        it('clicar na engrenagem dispara onConfigure, sem selecionar linha', () => {
            const onConfigure = vi.fn();
            const onRowSelect = vi.fn();
            montar({onConfigure, onRowSelect});

            host.querySelector('[data-action="configure"]').click();

            expect(onConfigure).toHaveBeenCalledTimes(1);
            expect(onRowSelect).not.toHaveBeenCalled();
        });
    });

    describe('ciclo de vida', () => {
        it('mount() repetido não acumula listener', () => {
            const onRowSelect = vi.fn();
            const g = montar({onRowSelect});
            g.mount(host);
            g.mount(host);

            trs()[0].click();

            expect(onRowSelect).toHaveBeenCalledTimes(1);
        });

        it('mount sem container não quebra', () => {
            const g = new DataGrid({columns: COLUNAS, rows: LINHAS});
            expect(() => g.mount(null)).not.toThrow();
        });

        it('destroy solta os listeners e fecha o popover de filtro', () => {
            const onRowSelect = vi.fn();
            const g = montar({onRowSelect});

            const btn = host.querySelector('[data-filter="NUMERO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();
            expect(document.querySelector('.dk-column-filter')).toBeTruthy();

            const tr = trs()[0];
            g.destroy();
            tr.click();

            expect(document.querySelector('.dk-column-filter')).toBeNull();
            expect(onRowSelect).not.toHaveBeenCalled();
            expect(() => g.destroy()).not.toThrow();
        });

        it('aguenta options vazias', () => {
            const g = new DataGrid();
            expect(() => g.mount(host)).not.toThrow();
            expect(host.querySelector('.dk-data-grid-empty')).toBeTruthy();
        });
    });
});

describe('seleção sem redesenhar (regressão do duplo clique)', () => {
    it('o clique mantém o mesmo <tr> e só troca a classe', () => {
        montar({onRowSelect: () => {}});
        const antes = trs()[1];

        antes.click();

        expect(trs()[1]).toBe(antes);
        expect(antes.classList.contains('dk-data-grid-tr--selected')).toBe(true);
        expect(antes.getAttribute('aria-selected')).toBe('true');
        expect(trs()[0].getAttribute('aria-selected')).toBe('false');
    });

    it('clique + clique + dblclick no MESMO elemento chama onRowOpen', () => {
        const onRowOpen = vi.fn();
        const onRowSelect = vi.fn();
        montar({onRowOpen, onRowSelect});
        const tr = trs()[2];

        tr.click();
        tr.click();
        tr.dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));

        expect(onRowSelect).toHaveBeenNthCalledWith(1, LINHAS[2]);
        expect(onRowSelect).toHaveBeenNthCalledWith(2, null);
        expect(onRowOpen).toHaveBeenCalledWith(LINHAS[2]);
        expect(trs()[2]).toBe(tr);
    });

    it('com totais, a linha de preenchimento mantém o rodapé na base', () => {
        const g = new DataGrid({columns: [{field: 'v', label: 'V'}], rows: [{id: 1, v: 2}], totals: {v: 'T'}});
        g.mount(host);
        expect(host.querySelector('table').classList.contains('dk-data-grid--totals')).toBe(true);
        expect(host.querySelector('tbody tr:last-child').classList.contains('dk-data-grid-tr-filler')).toBe(true);
        expect(host.querySelector('tfoot').textContent).toContain('T');
    });
});
