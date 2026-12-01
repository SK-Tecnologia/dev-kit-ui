import {describe, it, expect, vi, beforeEach} from 'vitest';
import {ResourceSchedule} from '../src/components/resource-schedule/resource-schedule.js';
import {ResourceScheduleDragDrop} from '../src/components/resource-schedule/resource-schedule-drag-drop.js';

let host;

const LINHAS = [
    {id: 'sem', title: 'Sem responsável', dropDisabled: true},
    {id: 't1', title: 'Ana Lima', subtitle: 'Mecânica', badges: ['NR-10', 'Solda']},
    {id: 't2', title: 'Bruno Sá'}
];

const COLUNAS = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'alocadas', backlog: true},
    {key: '2026-11-23', topLabel: 'SEG', dayLabel: '23'},
    {key: '2026-11-24', topLabel: 'TER', dayLabel: '24', today: true},
    {key: '2026-11-25', topLabel: 'SÁB', dayLabel: '25', weekend: true}
];

const CARTOES = [
    {id: 1, rowId: 'sem', columnKey: 'backlog', title: 'OS 1001', tag: 'PRV', tagColor: '#22c55e'},
    {id: 2, rowId: 't1', columnKey: '2026-11-23', title: 'OS 1002', subtitle: 'Prensa'},
    {id: 3, rowId: 't1', columnKey: '2026-11-23', title: 'OS 1003'},
    {id: 4, rowId: 't2', columnKey: '2026-11-24', title: 'OS 1004',
        overdue: true, statusText: 'Em execução', statusColor: '#3b82f6',
        badges: [{text: 'Rolamento'}, {text: 'Correia', variant: 'danger'}]}
];

function montar(options) {
    const a = new ResourceSchedule(options);
    a.mount(host);
    return a;
}

const cartoes = () => [...host.querySelectorAll('[data-card-id]')];
const cartao = (id) => host.querySelector('[data-card-id="' + id + '"]');
const celula = (linhaId, colunaKey) =>
    host.querySelector('[data-cell-row="' + linhaId + '"][data-cell-column="' + colunaKey + '"]');
const linhaEl = (id) => host.querySelector('[data-row-id="' + id + '"]');

function dragEvent(tipo, dados, extras) {
    const ev = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
    const store = {'text/plain': dados == null ? '' : String(dados)};
    Object.defineProperty(ev, 'dataTransfer', {
        value: {
            setData: (k, v) => { store[k] = v; },
            getData: (k) => store[k] || '',
            effectAllowed: '', dropEffect: ''
        }
    });
    return ev;
}

describe('ResourceSchedule', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('estrutura', () => {
        it('monta cabeçalho e uma linha por item', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(host.querySelectorAll('.dk-resource-schedule-header-col')).toHaveLength(5); // 1 rótulo + 4
            expect(host.querySelectorAll('.dk-resource-schedule-row')).toHaveLength(3);
        });

        it('sem colunas, não desenha nada', () => {
            const a = montar();
            a.render(LINHAS, [], CARTOES);

            expect(host.innerHTML).toBe('');
        });

        it('a coluna de backlog é mais larga que a de dia', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const template = linhaEl('t1').style.gridTemplateColumns;
            expect(template).toContain('minmax(200px, 240px)');   // rótulo
            expect(template).toContain('minmax(190px, 230px)');   // backlog
            expect(template).toContain('minmax(120px, 1fr)');     // dia
        });

        it('marca hoje, fim de semana e backlog no cabeçalho', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const cabs = host.querySelectorAll('.dk-resource-schedule-header .dk-resource-schedule-header-col');
            expect(cabs[1].className).toContain('dk-resource-schedule-backlog');
            expect(cabs[3].className).toContain('dk-resource-schedule-today');
            expect(cabs[4].className).toContain('dk-resource-schedule-weekend');
        });

        it('rótulo da linha com título, subtítulo e badges', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const rotulo = linhaEl('t1').querySelector('.dk-resource-schedule-label-col');
            expect(rotulo.querySelector('.dk-resource-schedule-label-title').textContent).toBe('Ana Lima');
            expect(rotulo.querySelector('.dk-resource-schedule-label-subtitle').textContent).toBe('Mecânica');
            expect(rotulo.querySelectorAll('.dk-resource-schedule-badge')).toHaveLength(2);
        });

        it('linha sem subtítulo nem badges não renderiza os blocos', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const rotulo = linhaEl('t2').querySelector('.dk-resource-schedule-label-col');
            expect(rotulo.querySelector('.dk-resource-schedule-label-subtitle')).toBeNull();
            expect(rotulo.querySelector('.dk-resource-schedule-label-badges')).toBeNull();
        });

        it('escapa título e subtítulo', () => {
            const a = montar();
            a.render([{id: 'x', title: '<img src=a>', subtitle: 'A & B'}], COLUNAS, []);

            expect(host.querySelector('img')).toBeNull();
            expect(host.textContent).toContain('<img src=a>');
        });
    });

    describe('cartões', () => {
        it('empilha N cartões na mesma célula', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(celula('t1', '2026-11-23').querySelectorAll('[data-card-id]')).toHaveLength(2);
        });

        it('monta tag, título, subtitle, badges, overdue e status', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            const c = cartao(4);
            expect(c.querySelector('.dk-resource-schedule-card-title').textContent).toBe('OS 1004');
            expect(c.querySelectorAll('.dk-resource-schedule-badge')).toHaveLength(2);
            expect(c.querySelector('.dk-resource-schedule-badge--danger').textContent).toBe('Correia');
            expect(c.querySelector('.dk-resource-schedule-card-overdue').textContent).toContain('Atrasada');
            expect(c.querySelector('.dk-resource-schedule-card-status').textContent).toContain('Em execução');

            expect(cartao(2).querySelector('.dk-resource-schedule-card-subtitle').textContent).toBe('Prensa');
            expect(cartao(1).querySelector('.dk-resource-schedule-card-tag').textContent).toBe('PRV');
        });

        it('badge do cartão: variante warning e desconhecida cai em neutra', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, rowId: 't1', columnKey: 'backlog', title: 'x',
                    badges: [{text: 'W', variant: 'warning'}, {text: 'N', variant: 'xpto'}]}
            ]);

            const bs = cartao(9).querySelectorAll('.dk-resource-schedule-badge');
            expect(bs[0].className).toContain('dk-resource-schedule-badge--warning');
            expect(bs[1].className).toBe('dk-resource-schedule-badge');
        });

        it('overdueText pode ser trocado', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, rowId: 't1', columnKey: 'backlog', title: 'x',
                    overdue: true, overdueText: '3 dias em atraso'}
            ]);

            expect(cartao(9).textContent).toContain('3 dias em atraso');
        });

        it('cor da tag e do status vêm do dado, escapadas', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, rowId: 't1', columnKey: 'backlog', title: 'x',
                    tag: 'T', tagColor: '" onload="alert(1)', statusText: 's', statusColor: '#000'}
            ]);

            const tag = cartao(9).querySelector('.dk-resource-schedule-card-tag');
            expect(tag.getAttribute('onload')).toBeNull();
            expect(cartao(9).querySelector('.dk-resource-schedule-status-dot').style.background).toBe('rgb(0, 0, 0)');
        });

        it('marca o cartão selecionado', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES, {selectedId: 2});

            expect(cartao(2).className).toContain('dk-resource-schedule-card--selected');
            expect(cartao(3).className).not.toContain('--selected');
        });

        it('escapa o título do cartão', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, rowId: 't1', columnKey: 'backlog', title: '<script>x</script>'}
            ]);

            expect(host.querySelector('script')).toBeNull();
        });
    });

    describe('capacidade', () => {
        it('mostra a capacidade da célula pela chave rowId::columnKey', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES, {
                capacityByCell: {'t1::2026-11-23': '6h / 8h'}
            });

            expect(celula('t1', '2026-11-23').querySelector('.dk-resource-schedule-capacity').textContent)
                .toBe('6h / 8h');
        });

        it('backlog nunca mostra capacidade', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES, {
                capacityByCell: {'t1::backlog': '99h'}
            });

            expect(celula('t1', 'backlog').querySelector('.dk-resource-schedule-capacity')).toBeNull();
        });
    });

    describe('linha que só é origem de arrasto', () => {
        it('dropDisabled recebe a classe e não vira alvo', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(linhaEl('sem').className).toContain('dk-resource-schedule-row--drop-disabled');
            // Sem os data-cell-*, ela nunca casa no dragover/drop.
            expect(celula('sem', 'backlog')).toBeNull();
            expect(celula('t1', 'backlog')).toBeTruthy();
        });

        it('mas os cartões dela continuam arrastáveis', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(cartao(1).getAttribute('draggable')).toBe('true');
        });

        it('drop sobre ela não dispara onCardMove', () => {
            const onCardMove = vi.fn();
            const a = montar({onCardMove});
            a.render(LINHAS, COLUNAS, CARTOES);

            const celulaSem = linhaEl('sem').querySelector('.dk-resource-schedule-cell');
            celulaSem.dispatchEvent(dragEvent('drop', '2'));

            expect(onCardMove).not.toHaveBeenCalled();
        });
    });

    describe('eventos', () => {
        it('clicar no cartão dispara onCardSelect', () => {
            const onCardSelect = vi.fn();
            const onCellClick = vi.fn();
            const a = montar({onCardSelect, onCellClick});
            a.render(LINHAS, COLUNAS, CARTOES);

            cartao(2).click();

            expect(onCardSelect).toHaveBeenCalledWith('2');
            expect(onCellClick).not.toHaveBeenCalled();
        });

        it('clicar na célula vazia dispara onCellClick', () => {
            const onCellClick = vi.fn();
            const a = montar({onCellClick});
            a.render(LINHAS, COLUNAS, CARTOES);

            celula('t2', '2026-11-25').click();

            expect(onCellClick).toHaveBeenCalledWith('t2', '2026-11-25');
        });

        it('drop dispara onCardMove com destino', () => {
            const onCardMove = vi.fn();
            const a = montar({onCardMove});
            a.render(LINHAS, COLUNAS, CARTOES);

            celula('t2', '2026-11-24').dispatchEvent(dragEvent('drop', '2'));

            expect(onCardMove).toHaveBeenCalledWith({
                cardId: '2', rowId: 't2', columnKey: '2026-11-24'
            });
        });

        it('dragstart marca o cartão, dragend desmarca', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            cartao(2).dispatchEvent(dragEvent('dragstart', null));
            expect(cartao(2).classList.contains('dk-resource-schedule-card--dragging')).toBe(true);

            cartao(2).dispatchEvent(dragEvent('dragend', null));
            expect(cartao(2).classList.contains('dk-resource-schedule-card--dragging')).toBe(false);
        });

        it('dragover realça a célula; dragleave limpa', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            const alvo = celula('t1', '2026-11-24');
            alvo.dispatchEvent(dragEvent('dragover', '2'));
            expect(alvo.classList.contains('dk-resource-schedule-cell--drop-target')).toBe(true);

            alvo.dispatchEvent(dragEvent('dragleave', null));
            expect(alvo.classList.contains('dk-resource-schedule-cell--drop-target')).toBe(false);
        });

        it('cartão draggable:false não recebe draggable', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, rowId: 't1', columnKey: 'backlog', title: 'x', draggable: false}
            ]);

            expect(cartao(9).getAttribute('draggable')).toBeNull();
        });

        it('não publica nada em window (amarra #1 desatada)', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(window.ResourceScheduleCtrl).toBeUndefined();
            expect(host.innerHTML).not.toContain('ondragover=');
            expect(host.innerHTML).not.toContain('window.');
        });
    });

    it('mount repetido não acumula listener', () => {
        const onCardSelect = vi.fn();
        const a = montar({onCardSelect});
        a.render(LINHAS, COLUNAS, CARTOES);
        a.mount(host);

        cartao(2).click();

        expect(onCardSelect).toHaveBeenCalledTimes(1);
    });

    it('destroy solta os listeners', () => {
        const onCardSelect = vi.fn();
        const a = montar({onCardSelect});
        a.render(LINHAS, COLUNAS, CARTOES);
        const alvo = cartao(2);

        a.destroy();
        alvo.click();

        expect(onCardSelect).not.toHaveBeenCalled();
    });

    it('mount sem container não quebra', () => {
        const a = new ResourceSchedule();
        expect(() => a.mount(null)).not.toThrow();
        expect(() => a.render(LINHAS, COLUNAS, CARTOES)).not.toThrow();
    });
});

describe('ResourceScheduleDragDrop', () => {
    const lista = () => [
        {id: 1, rowId: 't1', columnKey: '2026-11-23'},
        {id: 2, rowId: 't2', columnKey: 'backlog'}
    ];

    it('avisa onCardMove com o destino', () => {
        const onCardMove = vi.fn();
        const dd = new ResourceScheduleDragDrop({getCards: lista, onCardMove});

        const r = dd.moveCard(1, 't2', '2026-11-24');

        expect(r.ok).toBe(true);
        expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({
            cardId: 1, rowId: 't2', columnKey: '2026-11-24'
        }));
    });

    it('soltar no mesmo lugar não é movimento', () => {
        const onCardMove = vi.fn();
        const dd = new ResourceScheduleDragDrop({getCards: lista, onCardMove});

        const r = dd.moveCard(1, 't1', '2026-11-23');

        expect(r).toEqual({ok: false, reason: 'no-change'});
        expect(onCardMove).not.toHaveBeenCalled();
    });

    it('mudar só de coluna, ou só de linha, é movimento', () => {
        const onCardMove = vi.fn();
        const dd = new ResourceScheduleDragDrop({getCards: lista, onCardMove});

        expect(dd.moveCard(1, 't1', '2026-11-24').ok).toBe(true);
        expect(dd.moveCard(1, 't2', '2026-11-23').ok).toBe(true);
    });

    it('cartão inexistente não move', () => {
        const onCardMove = vi.fn();
        const dd = new ResourceScheduleDragDrop({getCards: lista, onCardMove});

        expect(dd.moveCard(99, 't1', 'x').reason).toBe('no-card');
        expect(onCardMove).not.toHaveBeenCalled();
    });

    it('argumento faltando não move', () => {
        const dd = new ResourceScheduleDragDrop({getCards: lista});

        expect(dd.moveCard(null, 't1', 'x').ok).toBe(false);
        expect(dd.moveCard(1, null, 'x').ok).toBe(false);
        expect(dd.moveCard(1, 't1', null).ok).toBe(false);
    });

    it('sem getCards, qualquer drop é movimento', () => {
        const onCardMove = vi.fn();
        const dd = new ResourceScheduleDragDrop({onCardMove});

        expect(dd.moveCard(1, 't1', 'x').ok).toBe(true);
        expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({card: null}));
    });

    it('connect conecta a uma agenda', () => {
        const onCardMove = vi.fn();
        const agenda = new ResourceSchedule();
        new ResourceScheduleDragDrop({getCards: lista, onCardMove}).connect(agenda);

        agenda.options.onCardMove({cardId: 1, rowId: 't2', columnKey: 'x'});

        expect(onCardMove).toHaveBeenCalled();
    });

    it('não quebra sem callbacks', () => {
        const dd = new ResourceScheduleDragDrop();
        expect(() => dd.moveCard(1, 'a', 'b')).not.toThrow();
    });
});
