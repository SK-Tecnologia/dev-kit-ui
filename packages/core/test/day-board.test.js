import {describe, it, expect, vi, beforeEach} from 'vitest';
import {DayBoard} from '../src/components/day-board/day-board.js';
import {DayBoardDragDrop} from '../src/components/day-board/day-board-drag-drop.js';

let host;

const COLUNAS = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'programadas', backlog: true},
    {key: '2026-11-30', topLabel: 'SEG', dayLabel: '30/11', today: true, footer: '6h previstas'},
    {key: '2026-12-05', topLabel: 'SÁB', dayLabel: '05/12', weekend: true}
];

const CARTOES = () => [
    {id: 'c1', columnKey: 'backlog', title: 'Tarefa 1', tag: 'A', tagColor: '#ef4444',
        badges: [{text: 'Atrasada', variant: 'danger'}, {text: 'Livre', variant: 'inexistente'}]},
    {id: 'c2', columnKey: '2026-11-30', title: 'Tarefa 2', subtitle: '2h · Prensa',
        statusText: 'Programada', statusColor: '#0ea5e9',
        chips: [
            {id: 'r1', text: 'Ana', highlighted: true},
            {id: 'r2', text: 'Bruno', warning: 'Sobrecarga no dia', removable: false}
        ]},
    {id: 'c3', columnKey: '2026-11-30', title: 'Tarefa 3', draggable: false, acceptsResources: false}
];

const RECURSOS = [
    {id: 'r1', title: 'Ana', subtitle: 'Elétrica', info: '2 / 8h', badges: ['NR-10', {text: 'Solda', variant: 'info'}]},
    {id: 'r3', title: 'Carla', draggable: false}
];

function montar(options) {
    const q = new DayBoard({columns: COLUNAS, cards: CARTOES(), ...options});
    q.mount(host);
    return q;
}

const cartao = (id) => host.querySelector('[data-card-id="' + id + '"]');
const coluna = (key) => host.querySelector('[data-column-key="' + key + '"]');
const recurso = (id, raiz) => (raiz || host).querySelector('[data-resource-id="' + id + '"]');

function dragEvent(tipo, extras) {
    const ev = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
    const store = {};
    Object.defineProperty(ev, 'dataTransfer', {
        value: {
            setData: (k, v) => { store[k] = v; },
            getData: (k) => store[k] || '',
            effectAllowed: '', dropEffect: ''
        }
    });
    return ev;
}

/** Arrasta `origem` e solta em `destino`; devolve o evento de drop. */
function arrastar(origem, destino) {
    origem.dispatchEvent(dragEvent('dragstart'));
    const over = dragEvent('dragover');
    destino.dispatchEvent(over);
    const drop = dragEvent('drop');
    destino.dispatchEvent(drop);
    origem.dispatchEvent(dragEvent('dragend'));
    return {over, drop};
}

describe('DayBoard', () => {
    beforeEach(() => {
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('estrutura', () => {
        it('uma coluna por dia, cartões na coluna certa', () => {
            montar();
            expect(host.querySelectorAll('.dk-day-board-column')).toHaveLength(3);
            expect(coluna('backlog').contains(cartao('c1'))).toBe(true);
            expect(coluna('2026-11-30').querySelectorAll('[data-card-id]')).toHaveLength(2);
        });

        it('marca backlog, hoje e fim de semana, e mostra o rodapé', () => {
            montar();
            expect(coluna('backlog').classList.contains('dk-day-board-column--backlog')).toBe(true);
            expect(coluna('2026-11-30').classList.contains('dk-day-board-column--today')).toBe(true);
            expect(coluna('2026-12-05').classList.contains('dk-day-board-column--weekend')).toBe(true);
            expect(coluna('2026-11-30').textContent).toContain('6h previstas');
        });

        it('coluna vazia usa o texto de vazio (backlog tem o seu)', () => {
            montar({cards: []});
            expect(coluna('backlog').textContent).toContain('Nenhum cartão pendente');
            expect(coluna('2026-12-05').textContent).toContain('Arraste um cartão para cá');
        });

        it('texts e emptyText por coluna sobrescrevem os padrões', () => {
            montar({
                cards: [],
                columns: [COLUNAS[0], {key: 'x', emptyText: 'Folga'}, {key: 'y'}],
                texts: {emptyBacklog: 'Nada pendente', emptyColumn: 'Solte aqui'}
            });
            expect(coluna('backlog').textContent).toContain('Nada pendente');
            expect(coluna('x').textContent).toContain('Folga');
            expect(coluna('y').textContent).toContain('Solte aqui');
        });

        it('desenha tag, subtítulo, badges, chips e status', () => {
            montar();
            const c1 = cartao('c1');
            expect(c1.querySelector('.dk-day-board-card-tag').getAttribute('style')).toContain('#ef4444');
            expect(c1.querySelector('.dk-day-board-badge--danger').textContent).toBe('Atrasada');
            // variante desconhecida vira neutral
            expect(c1.querySelector('.dk-day-board-badge--neutral').textContent).toBe('Livre');
            expect(c1.textContent).toContain('Arraste recursos para cá');

            const c2 = cartao('c2');
            expect(c2.querySelector('.dk-day-board-card-subtitle').textContent).toBe('2h · Prensa');
            expect(c2.querySelectorAll('.dk-day-board-chip')).toHaveLength(2);
            expect(c2.querySelector('[data-chip-id="r1"]').classList.contains('dk-day-board-chip--highlighted')).toBe(true);
            const alerta = c2.querySelector('.dk-day-board-chip--warning');
            expect(alerta.getAttribute('data-dk-tooltip')).toBe('Sobrecarga no dia');
            expect(c2.querySelector('.dk-day-board-card-status').textContent).toBe('Programada');
        });

        it('chipsEmptyText sobrescreve o texto sem chips', () => {
            montar({cards: [{id: 'z', columnKey: 'backlog', chipsEmptyText: 'Defina o dia primeiro'}]});
            expect(cartao('z').textContent).toContain('Defina o dia primeiro');
        });

        it('selectedId destaca o cartão (comparado como texto)', () => {
            montar({cards: [{id: 7, columnKey: 'backlog'}], selectedId: '7'});
            expect(cartao('7').classList.contains('dk-day-board-card--selected')).toBe(true);
        });

        it('draggable:false e acceptsResources:false saem do markup', () => {
            montar();
            expect(cartao('c3').hasAttribute('draggable')).toBe(false);
            expect(cartao('c3').hasAttribute('data-accepts-resources')).toBe(false);
            expect(cartao('c2').getAttribute('draggable')).toBe('true');
        });

        it('escapa texto e atributo', () => {
            montar({
                cards: [{id: '"><img src=x onerror=alert(1)>', columnKey: 'backlog',
                    title: '<b>x</b>', tagColor: 'red" onclick="x', tag: 'T',
                    chips: [{id: 'a"b', text: '<i>c</i>', warning: '"><script>'}]}]
            });
            expect(host.querySelector('img')).toBe(null);
            expect(host.querySelector('b')).toBe(null);
            expect(host.querySelector('script')).toBe(null);
            expect(host.querySelector('.dk-day-board-card-title').textContent).toBe('<b>x</b>');
            expect(host.querySelector('.dk-day-board-card-tag').hasAttribute('onclick')).toBe(false);
            expect(host.querySelector('[data-card-id]').getAttribute('data-card-id')).toBe('"><img src=x onerror=alert(1)>');
        });

        it('re-mount reflete options novas', () => {
            const q = montar();
            q.options.cards = [];
            q.mount(host);
            expect(host.querySelectorAll('[data-card-id]')).toHaveLength(0);
        });
    });

    describe('botões do chip', () => {
        it('sem callbacks, não há botões; o destacado mostra só a estrela', () => {
            montar();
            expect(host.querySelectorAll('[data-action]')).toHaveLength(0);
            expect(cartao('c2').querySelector('[data-chip-id="r1"] .dk-day-board-chip-icon svg')).toBeTruthy();
        });

        it('onChipRemove desenha o X (exceto removable:false) e avisa sem selecionar o cartão', () => {
            const onChipRemove = vi.fn();
            const onCardSelect = vi.fn();
            montar({onChipRemove, onCardSelect});

            expect(host.querySelectorAll('[data-action="chip-remove"]')).toHaveLength(1);
            host.querySelector('[data-action="chip-remove"]').click();

            expect(onChipRemove).toHaveBeenCalledWith({cardId: 'c2', chipId: 'r1'});
            expect(onCardSelect).not.toHaveBeenCalled();
        });

        it('onChipHighlight desenha a estrela e informa o estado atual', () => {
            const onChipHighlight = vi.fn();
            montar({onChipHighlight});

            const estrelas = host.querySelectorAll('[data-action="chip-highlight"]');
            expect(estrelas).toHaveLength(2);
            expect(estrelas[0].getAttribute('data-dk-tooltip')).toBe('Destacado');
            expect(estrelas[1].getAttribute('data-dk-tooltip')).toBe('Destacar');

            estrelas[1].click();
            expect(onChipHighlight).toHaveBeenCalledWith({cardId: 'c2', chipId: 'r2', highlighted: false});
            estrelas[0].click();
            expect(onChipHighlight).toHaveBeenLastCalledWith({cardId: 'c2', chipId: 'r1', highlighted: true});
        });

        it('texts troca os tooltips dos botões', () => {
            montar({onChipHighlight() {}, onChipRemove() {}, texts: {highlight: 'Tornar responsável', removeChip: 'Tirar'}});
            expect(host.querySelector('[data-chip-id="r2"][data-action="chip-highlight"]').getAttribute('data-dk-tooltip'))
                .toBe('Tornar responsável');
            expect(host.querySelector('[data-action="chip-remove"]').getAttribute('aria-label')).toBe('Tirar');
        });
    });

    describe('seleção', () => {
        it('clique no cartão chama onCardSelect com o id em texto', () => {
            const onCardSelect = vi.fn();
            montar({onCardSelect});
            cartao('c2').querySelector('.dk-day-board-card-title').click();
            expect(onCardSelect).toHaveBeenCalledWith('c2');
        });

        it('mount repetido no mesmo container não duplica listener', () => {
            const onCardSelect = vi.fn();
            const q = montar({onCardSelect});
            q.mount(host);
            q.mount(host);
            cartao('c1').click();
            expect(onCardSelect).toHaveBeenCalledTimes(1);
        });

        it('destroy solta os listeners', () => {
            const onCardSelect = vi.fn();
            const q = montar({onCardSelect});
            q.destroy();
            cartao('c1').click();
            expect(onCardSelect).not.toHaveBeenCalled();
        });
    });

    describe('paleta', () => {
        it('sem resources não há paleta', () => {
            montar();
            expect(host.querySelector('.dk-day-board-palette')).toBe(null);
        });

        it('resources desenha a paleta dentro do quadro', () => {
            montar({resources: RECURSOS});
            const r1 = recurso('r1');
            expect(host.querySelector('.dk-day-board-sidebar').contains(r1)).toBe(true);
            expect(r1.getAttribute('draggable')).toBe('true');
            expect(r1.textContent).toContain('2 / 8h');
            expect(r1.querySelectorAll('.dk-day-board-badge')).toHaveLength(2);
            expect(r1.querySelector('.dk-day-board-badge--info').textContent).toBe('Solda');
            expect(recurso('r3').hasAttribute('draggable')).toBe(false);
        });

        it('lista vazia mostra o texto de vazio', () => {
            montar({resources: [], texts: {emptyResources: 'Ninguém ativo.'}});
            expect(host.querySelector('.dk-day-board-palette').textContent).toBe('Ninguém ativo.');
        });

        it('mountPalette leva a paleta para outro container', () => {
            const q = montar({resources: RECURSOS});
            const lateral = document.createElement('div');
            document.body.appendChild(lateral);
            q.mountPalette(lateral);

            expect(recurso('r1', lateral)).toBeTruthy();
            expect(host.querySelector('.dk-day-board-sidebar')).toBe(null);
        });
    });

    describe('arrastar cartão', () => {
        it('solto em outra coluna chama onCardMove com origem e destino', () => {
            const onCardMove = vi.fn();
            montar({onCardMove});

            const {over} = arrastar(cartao('c1'), coluna('2026-12-05'));

            expect(over.defaultPrevented).toBe(true);
            expect(onCardMove).toHaveBeenCalledWith({cardId: 'c1', columnKey: '2026-12-05', fromColumnKey: 'backlog'});
        });

        it('solto sobre um cartão de outra coluna vale a coluna dele', () => {
            const onCardMove = vi.fn();
            const onResourceDrop = vi.fn();
            montar({onCardMove, onResourceDrop});

            arrastar(cartao('c1'), cartao('c2'));

            expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({cardId: 'c1', columnKey: '2026-11-30'}));
            expect(onResourceDrop).not.toHaveBeenCalled();
        });

        it('realça a coluna-alvo durante o arraste e limpa no fim', () => {
            montar();
            cartao('c1').dispatchEvent(dragEvent('dragstart'));
            expect(cartao('c1').classList.contains('dk-day-board-card--dragging')).toBe(true);

            coluna('2026-11-30').dispatchEvent(dragEvent('dragover'));
            expect(coluna('2026-11-30').classList.contains('dk-day-board-column--drop-target')).toBe(true);

            coluna('backlog').dispatchEvent(dragEvent('dragover'));
            expect(coluna('2026-11-30').classList.contains('dk-day-board-column--drop-target')).toBe(false);

            cartao('c1').dispatchEvent(dragEvent('dragend'));
            expect(host.querySelector('.dk-day-board-column--drop-target')).toBe(null);
            expect(cartao('c1').classList.contains('dk-day-board-card--dragging')).toBe(false);
        });

        it('cartão draggable:false não inicia arraste', () => {
            const onCardMove = vi.fn();
            montar({onCardMove});
            const {over} = arrastar(cartao('c3'), coluna('backlog'));
            expect(over.defaultPrevented).toBe(false);
            expect(onCardMove).not.toHaveBeenCalled();
        });

        it('arraste vindo de fora do componente é ignorado', () => {
            const onCardMove = vi.fn();
            montar({onCardMove});
            const over = dragEvent('dragover');
            coluna('backlog').dispatchEvent(over);
            coluna('backlog').dispatchEvent(dragEvent('drop'));
            expect(over.defaultPrevented).toBe(false);
            expect(onCardMove).not.toHaveBeenCalled();
        });
    });

    describe('arrastar recurso', () => {
        it('solto num cartão chama onResourceDrop', () => {
            const onResourceDrop = vi.fn();
            montar({resources: RECURSOS, onResourceDrop});

            const {over} = arrastar(recurso('r1'), cartao('c1'));

            expect(over.defaultPrevented).toBe(true);
            expect(onResourceDrop).toHaveBeenCalledWith({resourceId: 'r1', cardId: 'c1'});
        });

        it('funciona com a paleta em container separado', () => {
            const onResourceDrop = vi.fn();
            const q = montar({resources: RECURSOS, onResourceDrop});
            const lateral = document.createElement('div');
            document.body.appendChild(lateral);
            q.mountPalette(lateral);

            arrastar(recurso('r1', lateral), cartao('c2'));

            expect(onResourceDrop).toHaveBeenCalledWith({resourceId: 'r1', cardId: 'c2'});
        });

        it('coluna não aceita recurso, nem cartão com acceptsResources:false', () => {
            const onResourceDrop = vi.fn();
            const onCardMove = vi.fn();
            montar({resources: RECURSOS, onResourceDrop, onCardMove});

            const a = arrastar(recurso('r1'), coluna('backlog'));
            const b = arrastar(recurso('r1'), cartao('c3'));

            expect(a.over.defaultPrevented).toBe(false);
            expect(b.over.defaultPrevented).toBe(false);
            expect(onResourceDrop).not.toHaveBeenCalled();
            expect(onCardMove).not.toHaveBeenCalled();
        });

        it('realça o cartão-alvo', () => {
            montar({resources: RECURSOS});
            recurso('r1').dispatchEvent(dragEvent('dragstart'));
            cartao('c1').dispatchEvent(dragEvent('dragover'));
            expect(cartao('c1').classList.contains('dk-day-board-card--drop-target')).toBe(true);
            recurso('r1').dispatchEvent(dragEvent('dragend'));
            expect(cartao('c1').classList.contains('dk-day-board-card--drop-target')).toBe(false);
        });
    });
});

describe('DayBoardDragDrop', () => {
    it('moveCard repassa com a coluna de origem', () => {
        const onCardMove = vi.fn();
        const cards = CARTOES();
        const dd = new DayBoardDragDrop({getCards: () => cards, onCardMove});

        expect(dd.moveCard('c1', '2026-11-30')).toEqual({ok: true});
        expect(onCardMove).toHaveBeenCalledWith({cardId: 'c1', columnKey: '2026-11-30', fromColumnKey: 'backlog', card: cards[0]});
    });

    it('moveCard: mesma coluna é no-change; cartão desconhecido é no-card', () => {
        const onCardMove = vi.fn();
        const dd = new DayBoardDragDrop({getCards: CARTOES, onCardMove});

        expect(dd.moveCard('c1', 'backlog')).toEqual({ok: false, reason: 'no-change'});
        expect(dd.moveCard('zz', 'backlog')).toEqual({ok: false, reason: 'no-card'});
        expect(dd.moveCard('', 'backlog')).toEqual({ok: false, reason: 'no-card'});
        expect(onCardMove).not.toHaveBeenCalled();
    });

    it('sem getCards, todo movimento passa (card null)', () => {
        const onCardMove = vi.fn();
        new DayBoardDragDrop({onCardMove}).moveCard(0, 'x');
        expect(onCardMove).toHaveBeenCalledWith({cardId: '0', columnKey: 'x', fromColumnKey: null, card: null});
    });

    it('dropResource: duplicado, não aceito e desconhecido são recusados', () => {
        const onResourceDrop = vi.fn();
        const dd = new DayBoardDragDrop({getCards: CARTOES, onResourceDrop});

        expect(dd.dropResource('r1', 'c2')).toEqual({ok: false, reason: 'duplicate'});
        expect(dd.dropResource('r1', 'c3')).toEqual({ok: false, reason: 'not-accepted'});
        expect(dd.dropResource('r1', 'zz')).toEqual({ok: false, reason: 'no-card'});
        expect(dd.dropResource(null, 'c1')).toEqual({ok: false, reason: 'no-resource'});
        expect(onResourceDrop).not.toHaveBeenCalled();

        expect(dd.dropResource('r9', 'c2')).toEqual({ok: true});
        expect(onResourceDrop).toHaveBeenCalledWith(expect.objectContaining({resourceId: 'r9', cardId: 'c2'}));
    });

    it('connect assume os dois arrastes do quadro', () => {
        const onCardMove = vi.fn();
        const onResourceDrop = vi.fn();
        const quadro = new DayBoard({columns: COLUNAS, cards: CARTOES(), resources: RECURSOS});
        new DayBoardDragDrop({getCards: () => quadro.options.cards, onCardMove, onResourceDrop}).connect(quadro);
        quadro.mount(host = document.body.appendChild(document.createElement('div')));

        arrastar(cartao('c1'), coluna('backlog'));   // mesma coluna: ignorado
        arrastar(cartao('c1'), coluna('2026-12-05'));
        arrastar(recurso('r1'), cartao('c2'));       // já é chip: ignorado
        arrastar(recurso('r1'), cartao('c1'));

        expect(onCardMove).toHaveBeenCalledTimes(1);
        expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({cardId: 'c1', columnKey: '2026-12-05'}));
        expect(onResourceDrop).toHaveBeenCalledTimes(1);
        expect(onResourceDrop).toHaveBeenCalledWith(expect.objectContaining({resourceId: 'r1', cardId: 'c1'}));
    });
});
