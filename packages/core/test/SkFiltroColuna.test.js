import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SkFiltroColuna, CONDICOES} from '../src/components/SkFiltroColuna/SkFiltroColuna.js';
import {medir} from './helpers.js';

const VALORES = [
    {chave: 'S', rotulo: 'Sim', contagem: 12},
    {chave: 'N', rotulo: 'Não', contagem: 5},
    {chave: '', rotulo: '', contagem: 3}
];

/** A ancora precisa de retangulo: o jsdom nao faz layout. */
function criarAncora({top = 100, left = 400, width = 20, height = 20} = {}) {
    const btn = document.createElement('button');
    document.body.appendChild(btn);
    medir(btn, {top, left, width, height});
    return btn;
}

function popover() {
    return document.querySelector('.sk-filtro-coluna');
}

function itens() {
    return [...popover().querySelectorAll('[data-valor]')];
}

function clicar(seletor) {
    popover().querySelector(seletor).click();
}

describe('SkFiltroColuna', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('não abre nada antes de abrir()', () => {
        const filtro = new SkFiltroColuna();
        expect(popover()).toBeNull();
        expect(filtro.estaAberto()).toBe(false);
    });

    it('abre em document.body com o título da coluna', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), label: 'Reservado', valores: VALORES});

        expect(popover()).toBeTruthy();
        expect(popover().parentElement).toBe(document.body);
        expect(popover().textContent).toContain('Filtrar:');
        expect(popover().textContent).toContain('Reservado');
        expect(filtro.estaAberto()).toBe(true);
    });

    it('lista os valores com rótulo e contagem; vazio vira "(Em branco)"', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        expect(itens()).toHaveLength(3);
        expect(popover().textContent).toContain('Sim');
        expect(popover().textContent).toContain('12');
        expect(popover().textContent).toContain('(Em branco)');
    });

    it('sem estadoAtual começa com todos marcados', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        expect(itens().every((c) => c.checked)).toBe(true);
        expect(popover().querySelector('[data-acao="todos"]').checked).toBe(true);
        expect(popover().textContent).toContain('3 valor(es) selecionado(s)');
    });

    it('estadoAtual restaura condição, valor e seleção', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({
            anchorEl: criarAncora(),
            valores: VALORES,
            estadoAtual: {condicao: 'igual', valorCondicao: 'abc', valoresSelecionados: ['S']}
        });

        expect(popover().querySelector('[data-acao="condicao"]').value).toBe('igual');
        expect(popover().querySelector('[data-acao="valor-condicao"]').value).toBe('abc');
        expect(itens().filter((c) => c.checked).map((c) => c.getAttribute('data-valor'))).toEqual(['S']);
    });

    it('oferece as 9 condições e esconde o campo de valor nas que não precisam', () => {
        const filtro = new SkFiltroColuna();
        const ancora = criarAncora();
        filtro.abrir({anchorEl: ancora, valores: VALORES});

        const select = popover().querySelector('[data-acao="condicao"]');
        expect(select.querySelectorAll('option')).toHaveLength(CONDICOES.length);
        expect(popover().querySelector('[data-acao="valor-condicao"]')).toBeTruthy();

        select.value = 'vazio';
        select.dispatchEvent(new Event('change', {bubbles: true}));

        expect(popover().querySelector('[data-acao="valor-condicao"]')).toBeNull();
    });

    it('"Selecionar todos" marca e desmarca a lista inteira', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        const todos = popover().querySelector('[data-acao="todos"]');
        todos.checked = false;
        todos.dispatchEvent(new Event('change', {bubbles: true}));
        expect(itens().every((c) => !c.checked)).toBe(true);
        expect(popover().textContent).toContain('0 valor(es)');

        const todos2 = popover().querySelector('[data-acao="todos"]');
        todos2.checked = true;
        todos2.dispatchEvent(new Event('change', {bubbles: true}));
        expect(itens().every((c) => c.checked)).toBe(true);
    });

    it('desmarcar um item atualiza a contagem sem refazer a lista', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        const primeiro = itens()[0];
        primeiro.checked = false;
        primeiro.dispatchEvent(new Event('change', {bubbles: true}));

        expect(popover().textContent).toContain('2 valor(es) selecionado(s)');
        expect(popover().querySelector('[data-acao="todos"]').checked).toBe(false);
        // O MESMO elemento continua no DOM: a lista nao foi reconstruida.
        expect(itens()[0]).toBe(primeiro);
    });

    it('a busca filtra a lista e mantém o campo no DOM (sem perder foco)', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        const busca = popover().querySelector('[data-acao="busca"]');
        busca.focus();
        busca.value = 'si';
        busca.dispatchEvent(new Event('input', {bubbles: true}));

        expect(itens()).toHaveLength(1);
        expect(popover().querySelector('[data-acao="busca"]')).toBe(busca);
        expect(document.activeElement).toBe(busca);
    });

    it('busca sem resultado mostra o aviso', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        const busca = popover().querySelector('[data-acao="busca"]');
        busca.value = 'zzz';
        busca.dispatchEvent(new Event('input', {bubbles: true}));

        expect(itens()).toHaveLength(0);
        expect(popover().textContent).toContain('Nenhum valor encontrado');
    });

    it('a busca não altera a seleção', () => {
        const onAplicar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES, onAplicar});

        const primeiro = itens()[0];
        primeiro.checked = false;
        primeiro.dispatchEvent(new Event('change', {bubbles: true}));

        const busca = popover().querySelector('[data-acao="busca"]');
        busca.value = 'nao';
        busca.dispatchEvent(new Event('input', {bubbles: true}));

        clicar('[data-acao="aplicar"]');
        expect(onAplicar.mock.calls[0][0].valoresSelecionados).toEqual(['N', '']);
    });

    it('aplicar devolve o estado e fecha', () => {
        const onAplicar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES, onAplicar});

        const campo = popover().querySelector('[data-acao="valor-condicao"]');
        campo.value = 'rolamento';
        campo.dispatchEvent(new Event('input', {bubbles: true}));
        clicar('[data-acao="aplicar"]');

        expect(onAplicar).toHaveBeenCalledWith({
            condicao: 'contem',
            valorCondicao: 'rolamento',
            valoresSelecionados: null
        });
        expect(popover()).toBeNull();
    });

    it('valoresSelecionados é null quando todos estão marcados', () => {
        const onAplicar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES, onAplicar});

        const select = popover().querySelector('[data-acao="condicao"]');
        select.value = 'nao_vazio';
        select.dispatchEvent(new Event('change', {bubbles: true}));
        clicar('[data-acao="aplicar"]');

        expect(onAplicar.mock.calls[0][0].valoresSelecionados).toBeNull();
    });

    it('aplicar sem ter mexido em nada vira onLimpar', () => {
        const onAplicar = vi.fn();
        const onLimpar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES, onAplicar, onLimpar});

        clicar('[data-acao="aplicar"]');

        expect(onAplicar).not.toHaveBeenCalled();
        expect(onLimpar).toHaveBeenCalledTimes(1);
        expect(popover()).toBeNull();
    });

    it('"Limpar filtro" começa desabilitado e habilita ao mexer', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        expect(popover().querySelector('[data-acao="limpar"]').disabled).toBe(true);

        const campo = popover().querySelector('[data-acao="valor-condicao"]');
        campo.value = 'x';
        campo.dispatchEvent(new Event('input', {bubbles: true}));

        expect(popover().querySelector('[data-acao="limpar"]').disabled).toBe(false);
    });

    it('limpar dispara onLimpar e fecha', () => {
        const onLimpar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({
            anchorEl: criarAncora(),
            valores: VALORES,
            estadoAtual: {condicao: 'igual', valorCondicao: 'x', valoresSelecionados: ['S']},
            onLimpar
        });

        clicar('[data-acao="limpar"]');

        expect(onLimpar).toHaveBeenCalledTimes(1);
        expect(popover()).toBeNull();
    });

    it('Enter no campo de valor aplica', () => {
        const onAplicar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES, onAplicar});

        const campo = popover().querySelector('[data-acao="valor-condicao"]');
        campo.value = 'abc';
        campo.dispatchEvent(new Event('input', {bubbles: true}));
        campo.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));

        expect(onAplicar).toHaveBeenCalledTimes(1);
    });

    it('o X fecha', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        clicar('[data-acao="fechar"]');

        expect(popover()).toBeNull();
    });

    it('Escape fecha', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));

        expect(popover()).toBeNull();
    });

    it('mousedown fora fecha; dentro do popover e na âncora, não', () => {
        const filtro = new SkFiltroColuna();
        const ancora = criarAncora();
        filtro.abrir({anchorEl: ancora, valores: VALORES});

        popover().dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
        expect(popover()).toBeTruthy();

        ancora.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
        expect(popover()).toBeTruthy();

        document.body.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
        expect(popover()).toBeNull();
    });

    it('abrir duas vezes não acumula popover nem listeners', () => {
        const filtro = new SkFiltroColuna();
        const ancora = criarAncora();
        filtro.abrir({anchorEl: ancora, valores: VALORES});
        filtro.abrir({anchorEl: ancora, valores: VALORES});

        expect(document.querySelectorAll('.sk-filtro-coluna')).toHaveLength(1);

        filtro.fechar();
        expect(document.querySelectorAll('.sk-filtro-coluna')).toHaveLength(0);
    });

    it('posiciona abaixo da âncora, alinhado pela direita', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora({top: 100, left: 400, width: 20, height: 20}), valores: VALORES});

        expect(popover().style.top).toBe('126px');
        expect(popover().style.right).toBe((window.innerWidth - 420) + 'px');
        expect(popover().style.width).toBe('280px');
    });

    it('abre para cima quando falta espaço embaixo', () => {
        const filtro = new SkFiltroColuna();
        const alto = window.innerHeight - 40;
        filtro.abrir({anchorEl: criarAncora({top: alto, left: 400, width: 20, height: 20}), valores: VALORES});

        expect(popover().style.top).toBe('');
        expect(popover().style.bottom).toBe((window.innerHeight - alto + 6) + 'px');
    });

    it('reposiciona no scroll e no resize em vez de fechar', () => {
        const filtro = new SkFiltroColuna();
        const ancora = criarAncora({top: 100, left: 400, width: 20, height: 20});
        filtro.abrir({anchorEl: ancora, valores: VALORES});

        medir(ancora, {top: 260, left: 400, width: 20, height: 20});
        window.dispatchEvent(new Event('scroll'));

        expect(popover()).toBeTruthy();
        expect(popover().style.top).toBe('286px');

        medir(ancora, {top: 300, left: 400, width: 20, height: 20});
        window.dispatchEvent(new Event('resize'));
        expect(popover().style.top).toBe('326px');
    });

    it('escapa rótulo e chave vindos do banco', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({
            anchorEl: criarAncora(),
            label: '<img src=x>',
            valores: [{chave: '"><b>x</b>', rotulo: 'A & B <script>', contagem: 1}]
        });

        expect(popover().querySelector('img')).toBeNull();
        expect(popover().querySelector('script')).toBeNull();
        expect(popover().querySelector('b')).toBeNull();
        expect(popover().textContent).toContain('A & B <script>');
    });

    it('aguenta lista de valores vazia', () => {
        const onAplicar = vi.fn();
        const onLimpar = vi.fn();
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: [], onAplicar, onLimpar});

        expect(itens()).toHaveLength(0);
        // Sem valores, _todasMarcadas() e false, entao nao e o atalho de limpar.
        clicar('[data-acao="aplicar"]');
        expect(onAplicar).toHaveBeenCalledWith({
            condicao: 'contem',
            valorCondicao: '',
            valoresSelecionados: []
        });
    });

    it('não quebra sem callbacks', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        const campo = popover().querySelector('[data-acao="valor-condicao"]');
        campo.value = 'x';
        campo.dispatchEvent(new Event('input', {bubbles: true}));

        expect(() => clicar('[data-acao="aplicar"]')).not.toThrow();
    });

    it('fechar e destruir são idempotentes', () => {
        const filtro = new SkFiltroColuna();
        filtro.abrir({anchorEl: criarAncora(), valores: VALORES});

        filtro.fechar();
        expect(() => filtro.fechar()).not.toThrow();
        expect(() => filtro.destruir()).not.toThrow();
        expect(filtro.estaAberto()).toBe(false);
    });

    it('sem âncora não quebra ao posicionar', () => {
        const filtro = new SkFiltroColuna();
        expect(() => filtro.abrir({valores: VALORES})).not.toThrow();
        expect(popover()).toBeTruthy();
    });
});
