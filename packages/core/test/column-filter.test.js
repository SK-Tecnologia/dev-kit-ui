import {describe, it, expect, vi, beforeEach} from 'vitest';
import {ColumnFilter, FILTER_CONDITIONS} from '../src/components/column-filter/column-filter.js';
import {medir} from './helpers.js';

const VALORES = [
    {value: 'S', label: 'Sim', count: 12},
    {value: 'N', label: 'Não', count: 5},
    {value: '', label: '', count: 3}
];

/** A ancora precisa de retangulo: o jsdom nao faz layout. */
function criarAncora({top = 100, left = 400, width = 20, height = 20} = {}) {
    const btn = document.createElement('button');
    document.body.appendChild(btn);
    medir(btn, {top, left, width, height});
    return btn;
}

function popover() {
    return document.querySelector('.dk-column-filter');
}

function itens() {
    return [...popover().querySelectorAll('[data-value]')];
}

function clicar(seletor) {
    popover().querySelector(seletor).click();
}

describe('ColumnFilter', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('não abre nada antes de open()', () => {
        const filtro = new ColumnFilter();
        expect(popover()).toBeNull();
        expect(filtro.isOpen()).toBe(false);
    });

    it('abre em document.body com o título da coluna', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), label: 'Reservado', values: VALORES});

        expect(popover()).toBeTruthy();
        expect(popover().parentElement).toBe(document.body);
        expect(popover().textContent).toContain('Filtrar:');
        expect(popover().textContent).toContain('Reservado');
        expect(filtro.isOpen()).toBe(true);
    });

    it('lista os valores com rótulo e contagem; vazio vira "(Em branco)"', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        expect(itens()).toHaveLength(3);
        expect(popover().textContent).toContain('Sim');
        expect(popover().textContent).toContain('12');
        expect(popover().textContent).toContain('(Em branco)');
    });

    it('sem currentState começa com todos marcados', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        expect(itens().every((c) => c.checked)).toBe(true);
        expect(popover().querySelector('[data-action="all"]').checked).toBe(true);
        expect(popover().textContent).toContain('3 valor(es) selecionado(s)');
    });

    it('currentState restaura condição, valor e seleção', () => {
        const filtro = new ColumnFilter();
        filtro.open({
            anchorEl: criarAncora(),
            values: VALORES,
            currentState: {condition: 'equals', conditionValue: 'abc', selectedValues: ['S']}
        });

        expect(popover().querySelector('[data-action="condition"]').value).toBe('equals');
        expect(popover().querySelector('[data-action="condition-value"]').value).toBe('abc');
        expect(itens().filter((c) => c.checked).map((c) => c.getAttribute('data-value'))).toEqual(['S']);
    });

    it('oferece as 9 condições e esconde o campo de valor nas que não precisam', () => {
        const filtro = new ColumnFilter();
        const ancora = criarAncora();
        filtro.open({anchorEl: ancora, values: VALORES});

        const select = popover().querySelector('[data-action="condition"]');
        expect(select.querySelectorAll('option')).toHaveLength(FILTER_CONDITIONS.length);
        expect(popover().querySelector('[data-action="condition-value"]')).toBeTruthy();

        select.value = 'empty';
        select.dispatchEvent(new Event('change', {bubbles: true}));

        expect(popover().querySelector('[data-action="condition-value"]')).toBeNull();
    });

    it('"Selecionar todos" marca e desmarca a lista inteira', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        const todos = popover().querySelector('[data-action="all"]');
        todos.checked = false;
        todos.dispatchEvent(new Event('change', {bubbles: true}));
        expect(itens().every((c) => !c.checked)).toBe(true);
        expect(popover().textContent).toContain('0 valor(es)');

        const todos2 = popover().querySelector('[data-action="all"]');
        todos2.checked = true;
        todos2.dispatchEvent(new Event('change', {bubbles: true}));
        expect(itens().every((c) => c.checked)).toBe(true);
    });

    it('desmarcar um item atualiza a contagem sem refazer a lista', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        const primeiro = itens()[0];
        primeiro.checked = false;
        primeiro.dispatchEvent(new Event('change', {bubbles: true}));

        expect(popover().textContent).toContain('2 valor(es) selecionado(s)');
        expect(popover().querySelector('[data-action="all"]').checked).toBe(false);
        // O MESMO elemento continua no DOM: a lista nao foi reconstruida.
        expect(itens()[0]).toBe(primeiro);
    });

    it('a busca filtra a lista e mantém o campo no DOM (sem perder foco)', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        const busca = popover().querySelector('[data-action="search"]');
        busca.focus();
        busca.value = 'si';
        busca.dispatchEvent(new Event('input', {bubbles: true}));

        expect(itens()).toHaveLength(1);
        expect(popover().querySelector('[data-action="search"]')).toBe(busca);
        expect(document.activeElement).toBe(busca);
    });

    it('busca sem resultado mostra o aviso', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        const busca = popover().querySelector('[data-action="search"]');
        busca.value = 'zzz';
        busca.dispatchEvent(new Event('input', {bubbles: true}));

        expect(itens()).toHaveLength(0);
        expect(popover().textContent).toContain('Nenhum valor encontrado');
    });

    it('a busca não altera a seleção', () => {
        const onApply = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES, onApply});

        const primeiro = itens()[0];
        primeiro.checked = false;
        primeiro.dispatchEvent(new Event('change', {bubbles: true}));

        const busca = popover().querySelector('[data-action="search"]');
        busca.value = 'nao';
        busca.dispatchEvent(new Event('input', {bubbles: true}));

        clicar('[data-action="apply"]');
        expect(onApply.mock.calls[0][0].selectedValues).toEqual(['N', '']);
    });

    it('aplicar devolve o estado e fecha', () => {
        const onApply = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES, onApply});

        const campo = popover().querySelector('[data-action="condition-value"]');
        campo.value = 'rolamento';
        campo.dispatchEvent(new Event('input', {bubbles: true}));
        clicar('[data-action="apply"]');

        expect(onApply).toHaveBeenCalledWith({
            condition: 'contains',
            conditionValue: 'rolamento',
            selectedValues: null
        });
        expect(popover()).toBeNull();
    });

    it('selectedValues é null quando todos estão marcados', () => {
        const onApply = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES, onApply});

        const select = popover().querySelector('[data-action="condition"]');
        select.value = 'notEmpty';
        select.dispatchEvent(new Event('change', {bubbles: true}));
        clicar('[data-action="apply"]');

        expect(onApply.mock.calls[0][0].selectedValues).toBeNull();
    });

    it('aplicar sem ter mexido em nada vira onClear', () => {
        const onApply = vi.fn();
        const onClear = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES, onApply, onClear});

        clicar('[data-action="apply"]');

        expect(onApply).not.toHaveBeenCalled();
        expect(onClear).toHaveBeenCalledTimes(1);
        expect(popover()).toBeNull();
    });

    it('"Limpar filtro" começa desabilitado e habilita ao mexer', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        expect(popover().querySelector('[data-action="clear"]').disabled).toBe(true);

        const campo = popover().querySelector('[data-action="condition-value"]');
        campo.value = 'x';
        campo.dispatchEvent(new Event('input', {bubbles: true}));

        expect(popover().querySelector('[data-action="clear"]').disabled).toBe(false);
    });

    it('limpar dispara onClear e fecha', () => {
        const onClear = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({
            anchorEl: criarAncora(),
            values: VALORES,
            currentState: {condition: 'equals', conditionValue: 'x', selectedValues: ['S']},
            onClear
        });

        clicar('[data-action="clear"]');

        expect(onClear).toHaveBeenCalledTimes(1);
        expect(popover()).toBeNull();
    });

    it('Enter no campo de valor aplica', () => {
        const onApply = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES, onApply});

        const campo = popover().querySelector('[data-action="condition-value"]');
        campo.value = 'abc';
        campo.dispatchEvent(new Event('input', {bubbles: true}));
        campo.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));

        expect(onApply).toHaveBeenCalledTimes(1);
    });

    it('o X fecha', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        clicar('[data-action="close"]');

        expect(popover()).toBeNull();
    });

    it('Escape fecha', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));

        expect(popover()).toBeNull();
    });

    it('mousedown fora fecha; dentro do popover e na âncora, não', () => {
        const filtro = new ColumnFilter();
        const ancora = criarAncora();
        filtro.open({anchorEl: ancora, values: VALORES});

        popover().dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
        expect(popover()).toBeTruthy();

        ancora.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
        expect(popover()).toBeTruthy();

        document.body.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
        expect(popover()).toBeNull();
    });

    it('open() duas vezes não acumula popover nem listeners', () => {
        const filtro = new ColumnFilter();
        const ancora = criarAncora();
        filtro.open({anchorEl: ancora, values: VALORES});
        filtro.open({anchorEl: ancora, values: VALORES});

        expect(document.querySelectorAll('.dk-column-filter')).toHaveLength(1);

        filtro.close();
        expect(document.querySelectorAll('.dk-column-filter')).toHaveLength(0);
    });

    it('posiciona abaixo da âncora, alinhado pela direita', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora({top: 100, left: 400, width: 20, height: 20}), values: VALORES});

        expect(popover().style.top).toBe('126px');
        expect(popover().style.right).toBe((window.innerWidth - 420) + 'px');
        expect(popover().style.width).toBe('280px');
    });

    it('abre para cima quando falta espaço embaixo', () => {
        const filtro = new ColumnFilter();
        const alto = window.innerHeight - 40;
        filtro.open({anchorEl: criarAncora({top: alto, left: 400, width: 20, height: 20}), values: VALORES});

        expect(popover().style.top).toBe('');
        expect(popover().style.bottom).toBe((window.innerHeight - alto + 6) + 'px');
    });

    it('reposiciona no scroll e no resize em vez de fechar', () => {
        const filtro = new ColumnFilter();
        const ancora = criarAncora({top: 100, left: 400, width: 20, height: 20});
        filtro.open({anchorEl: ancora, values: VALORES});

        medir(ancora, {top: 260, left: 400, width: 20, height: 20});
        window.dispatchEvent(new Event('scroll'));

        expect(popover()).toBeTruthy();
        expect(popover().style.top).toBe('286px');

        medir(ancora, {top: 300, left: 400, width: 20, height: 20});
        window.dispatchEvent(new Event('resize'));
        expect(popover().style.top).toBe('326px');
    });

    it('escapa rótulo e chave vindos do banco', () => {
        const filtro = new ColumnFilter();
        filtro.open({
            anchorEl: criarAncora(),
            label: '<img src=x>',
            values: [{value: '"><b>x</b>', label: 'A & B <script>', count: 1}]
        });

        expect(popover().querySelector('img')).toBeNull();
        expect(popover().querySelector('script')).toBeNull();
        expect(popover().querySelector('b')).toBeNull();
        expect(popover().textContent).toContain('A & B <script>');
    });

    it('aguenta lista de valores vazia', () => {
        const onApply = vi.fn();
        const onClear = vi.fn();
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: [], onApply, onClear});

        expect(itens()).toHaveLength(0);
        // Sem values, _todasMarcadas() e false, entao nao e o atalho de limpar.
        clicar('[data-action="apply"]');
        expect(onApply).toHaveBeenCalledWith({
            condition: 'contains',
            conditionValue: '',
            selectedValues: []
        });
    });

    it('não quebra sem callbacks', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        const campo = popover().querySelector('[data-action="condition-value"]');
        campo.value = 'x';
        campo.dispatchEvent(new Event('input', {bubbles: true}));

        expect(() => clicar('[data-action="apply"]')).not.toThrow();
    });

    it('close e destroy são idempotentes', () => {
        const filtro = new ColumnFilter();
        filtro.open({anchorEl: criarAncora(), values: VALORES});

        filtro.close();
        expect(() => filtro.close()).not.toThrow();
        expect(() => filtro.destroy()).not.toThrow();
        expect(filtro.isOpen()).toBe(false);
    });

    it('sem âncora não quebra ao posicionar', () => {
        const filtro = new ColumnFilter();
        expect(() => filtro.open({values: VALORES})).not.toThrow();
        expect(popover()).toBeTruthy();
    });

    describe('regressões', () => {
        it('trocar a condição não duplica onApply/onClear', () => {
            const onApply = vi.fn();
            const onClear = vi.fn();
            const filtro = new ColumnFilter();
            filtro.open({anchorEl: criarAncora(), values: VALORES, onApply, onClear});

            const sel = popover().querySelector('[data-action="condition"]');
            sel.value = 'empty';
            sel.dispatchEvent(new Event('change', {bubbles: true}));
            const sel2 = popover().querySelector('[data-action="condition"]');
            sel2.value = 'notEmpty';
            sel2.dispatchEvent(new Event('change', {bubbles: true}));

            clicar('[data-action="apply"]');
            expect(onApply).toHaveBeenCalledTimes(1);
            expect(onClear).not.toHaveBeenCalled();

            filtro.open({anchorEl: criarAncora(), values: VALORES, onApply, onClear,
                currentState: {condition: 'empty', conditionValue: '', selectedValues: null}});
            const sel3 = popover().querySelector('[data-action="condition"]');
            sel3.value = 'equals';
            sel3.dispatchEvent(new Event('change', {bubbles: true}));
            clicar('[data-action="clear"]');
            expect(onClear).toHaveBeenCalledTimes(1);
        });

        it('value numérico: compara como texto e "todos marcados" funciona', () => {
            const onApply = vi.fn();
            const onClear = vi.fn();
            const filtro = new ColumnFilter();
            const nums = [{value: 1, label: 'Um'}, {value: 2, label: 'Dois'}];
            filtro.open({anchorEl: criarAncora(), values: nums, onApply, onClear});

            const caixa = itens()[0];
            caixa.checked = false;
            caixa.dispatchEvent(new Event('change', {bubbles: true}));
            caixa.checked = true;
            caixa.dispatchEvent(new Event('change', {bubbles: true}));

            expect(popover().querySelector('[data-action="all"]').checked).toBe(true);
            clicar('[data-action="apply"]');
            // Tudo marcado de novo = sem filtro: vira onClear.
            expect(onClear).toHaveBeenCalledTimes(1);
            expect(onApply).not.toHaveBeenCalled();
        });

        it('selectedValues numéricos no currentState saem como texto', () => {
            const onApply = vi.fn();
            const filtro = new ColumnFilter();
            filtro.open({
                anchorEl: criarAncora(),
                values: [{value: 1, label: 'Um'}, {value: 2, label: 'Dois'}, {value: 3, label: 'Três'}],
                currentState: {condition: 'contains', conditionValue: '', selectedValues: [1, 2]},
                onApply
            });
            expect(itens().map((i) => i.checked)).toEqual([true, true, false]);
            clicar('[data-action="apply"]');
            expect(onApply.mock.calls[0][0].selectedValues).toEqual(['1', '2']);
        });
    });
});
