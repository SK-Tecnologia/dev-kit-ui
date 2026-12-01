import {describe, it, expect, vi, beforeEach} from 'vitest';
import {
    PlanningTimeline, diffDays, addDays
} from '../src/components/planning-timeline/planning-timeline.js';
import {
    PlanningTimelineDragDrop
} from '../src/components/planning-timeline/planning-timeline-drag-drop.js';

let host;

const LINHAS = [
    {id: 'a', heightPx: 50},
    {id: 'b', heightPx: 60},
    {id: 'c'}
];

const COLUNAS = [
    {date: '2026-11-23', topLabel: 'SEG', dayLabel: '23'},
    {date: '2026-11-24', topLabel: 'TER', dayLabel: '24', today: true},
    {date: '2026-11-25', topLabel: 'QUA', dayLabel: '25'},
    {date: '2026-11-26', topLabel: 'QUI', dayLabel: '26'},
    {date: '2026-11-27', topLabel: 'SEX', dayLabel: '27', weekend: true}
];

function montar(options) {
    const t = new PlanningTimeline(options);
    t.mount(host);
    return t;
}

const grid = () => host.querySelector('.dk-planning-timeline-grid');
const barras = () => [...host.querySelectorAll('[data-bar-id]')];
const barra = (id) => host.querySelector('[data-bar-id="' + id + '"]');
const celula = (linhaId, data) =>
    host.querySelector('[data-row-id="' + linhaId + '"][data-date="' + data + '"]');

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

describe('helpers de data', () => {
    it('diffDays conta dias inteiros', () => {
        expect(diffDays('2026-11-23', '2026-11-26')).toBe(3);
        expect(diffDays('2026-11-26', '2026-11-23')).toBe(-3);
        expect(diffDays('2026-11-23', '2026-11-23')).toBe(0);
    });

    it('diffDays atravessa mês e ano', () => {
        expect(diffDays('2026-11-30', '2026-12-01')).toBe(1);
        expect(diffDays('2026-12-31', '2027-01-01')).toBe(1);
    });

    it('addDays devolve YYYY-MM-DD', () => {
        expect(addDays('2026-11-23', 3)).toBe('2026-11-26');
        expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
        expect(addDays('2026-11-23', 0)).toBe('2026-11-23');
        expect(addDays('2026-11-23', -1)).toBe('2026-11-22');
    });

    it('não depende do fuso horário (UTC-3, UTC, UTC+9, UTC+14)', () => {
        // O Node relê process.env.TZ em runtime; se algum ambiente não
        // relesse, o teste ainda valida a aritmética no fuso da máquina.
        const original = process.env.TZ;
        try {
            ['America/Sao_Paulo', 'UTC', 'Asia/Tokyo', 'Pacific/Kiritimati', 'Europe/Berlin'].forEach((tz) => {
                process.env.TZ = tz;
                expect(addDays('2026-01-10', 0)).toBe('2026-01-10');
                expect(addDays('2026-01-10', 1)).toBe('2026-01-11');
                expect(addDays('2026-03-28', 2)).toBe('2026-03-30');   // DST na Europa
                expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
                expect(diffDays('2026-03-28', '2026-03-30')).toBe(2);
                expect(diffDays('2026-01-01', '2027-01-01')).toBe(365);
            });
        } finally {
            if (original === undefined) {
                delete process.env.TZ;
            } else {
                process.env.TZ = original;
            }
        }
    });

    it('addDays atravessa fevereiro de ano bissexto', () => {
        expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
        expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    });
});

describe('PlanningTimeline', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('grid', () => {
        it('monta UM grid com cabeçalho e linhas', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, []);

            expect(host.querySelectorAll('.dk-planning-timeline-grid')).toHaveLength(1);
            expect(host.querySelectorAll('.dk-planning-timeline-header-col')).toHaveLength(5);
            expect(host.querySelectorAll('.dk-planning-timeline-cell')).toHaveLength(15);
        });

        it('a altura de cada linha vem do host', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, []);

            // 45px de cabecalho + a altura de cada linha; a terceira nao
            // informou altura e cai no default de 44px.
            expect(grid().style.gridTemplateRows).toBe('45px 50px 60px 44px');
        });

        it('sem colunas, não desenha nada', () => {
            const t = montar();
            t.render(LINHAS, [], []);

            expect(host.innerHTML).toBe('');
        });

        it('marca fim de semana e hoje', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, []);

            const cabs = host.querySelectorAll('.dk-planning-timeline-header-col');
            expect(cabs[1].className).toContain('dk-planning-timeline-today');
            expect(cabs[4].className).toContain('dk-planning-timeline-weekend');
            expect(celula('a', '2026-11-24').className).toContain('dk-planning-timeline-today');
        });

        it('escapa os rótulos do cabeçalho', () => {
            const t = montar();
            t.render(LINHAS, [{date: '2026-11-23', topLabel: '<b>x</b>', dayLabel: '1'}], []);

            expect(host.querySelector('.dk-planning-timeline-header-col b')).toBeNull();
        });

        it('linha destacada recebe a classe', () => {
            const t = montar();
            t.render([{id: 'a', highlighted: true}], COLUNAS, []);

            expect(celula('a', '2026-11-23').className).toContain('dk-planning-timeline-cell--highlighted');
        });
    });

    describe('barras', () => {
        it('uma barra de um dia ocupa uma coluna', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-24', end: '2026-11-24', label: 'Parada'}
            ]);

            expect(barra('1').style.gridColumn).toBe('2 / 3');
            expect(barra('1').style.gridRow).toBe('2');
            expect(barra('1').textContent).toContain('Parada');
        });

        it('barra de vários dias cobre o intervalo', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'b', start: '2026-11-24', end: '2026-11-26'}
            ]);

            expect(barra('1').style.gridColumn).toBe('2 / 5');
            expect(barra('1').style.gridRow).toBe('3');
        });

        it('barra que começa antes da janela é recortada na borda esquerda', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-10', end: '2026-11-24'}
            ]);

            expect(barra('1').style.gridColumn).toBe('1 / 3');
        });

        it('barra que termina depois da janela é recortada na direita', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-26', end: '2026-12-10'}
            ]);

            expect(barra('1').style.gridColumn).toBe('4 / 6');
        });

        it('barra inteiramente fora da janela é omitida (antes e depois)', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-01', end: '2026-11-05'},
                {id: 2, rowId: 'a', start: '2026-12-01', end: '2026-12-05'},
                {id: 3, rowId: 'a', start: '2026-11-01', end: '2026-12-05'}
            ]);

            expect(barras().map((b) => b.getAttribute('data-bar-id'))).toEqual(['3']);
            expect(barra('3').style.gridColumn).toBe('1 / 6');
        });

        it('colunas que pulam datas: ancora na próxima coluna existente ≥ início', () => {
            // Sem 25 e 26: a semana "útil" de um planejamento com folgas.
            const pulando = [
                {date: '2026-11-23'}, {date: '2026-11-24'}, {date: '2026-11-27'}, {date: '2026-11-30'}
            ];
            const t = montar();
            t.render(LINHAS, pulando, [
                {id: 1, rowId: 'a', start: '2026-11-25', end: '2026-11-27'},
                {id: 2, rowId: 'a', start: '2026-11-24', end: '2026-11-26'},
                {id: 3, rowId: 'a', start: '2026-11-25', end: '2026-11-26'},
                {id: 4, rowId: 'a', start: '2026-11-28', end: '2026-12-02'}
            ]);

            expect(barra('1').style.gridColumn).toBe('3 / 4');
            expect(barra('2').style.gridColumn).toBe('2 / 3');
            // Cai inteira no buraco entre 24 e 27: nenhuma interseção.
            expect(barra('3')).toBeNull();
            expect(barra('4').style.gridColumn).toBe('4 / 5');
        });

        it('intervalo invertido não renderiza', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-26', end: '2026-11-24'}
            ]);

            expect(barras()).toHaveLength(0);
        });

        it('publica a cor em --dk-planning-timeline-bar-color', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-24', end: '2026-11-24', color: '#22c55e'}
            ]);

            expect(barra('1').style.getPropertyValue('--dk-planning-timeline-bar-color')).toBe('#22c55e');
        });

        it('variant outline não pinta o fundo; solid e muted pintam', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23', color: '#22c55e', variant: 'outline'},
                {id: 2, rowId: 'b', start: '2026-11-23', end: '2026-11-23', color: '#22c55e'},
                {id: 3, rowId: 'c', start: '2026-11-23', end: '2026-11-23', color: '#22c55e', variant: 'muted'}
            ]);

            expect(barra('1').style.background).toBe('');
            expect(barra('1').className).toContain('dk-planning-timeline-bar--outline');
            expect(barra('2').style.background).not.toBe('');
            expect(barra('2').className).not.toMatch(/--(outline|muted)/);
            expect(barra('3').className).toContain('dk-planning-timeline-bar--muted');
        });

        it('variant desconhecida cai em solid', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23', color: '#22c55e', variant: 'xpto'}
            ]);

            expect(barra('1').className).not.toContain('xpto');
            expect(barra('1').style.background).not.toBe('');
        });

        it('rótulo, contagem e aviso', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23',
                    label: 'OS 1234', count: 3, warning: true}
            ]);

            expect(barra('1').querySelector('.dk-planning-timeline-bar-label').textContent).toBe('OS 1234');
            expect(barra('1').querySelector('.dk-planning-timeline-bar-count').textContent).toBe('3');
            expect(barra('1').querySelector('.dk-planning-timeline-bar-warning')).toBeTruthy();
        });

        it('contagem 0 não renderiza o círculo', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23', count: 0}
            ]);

            expect(barra('1').querySelector('.dk-planning-timeline-bar-count')).toBeNull();
        });

        it('marca a barra selecionada', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23'}
            ], {selectedId: 1});

            expect(barra('1').className).toContain('dk-planning-timeline-bar--selected');
        });

        it('escapa rótulo e id', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: '" onload="x', rowId: 'a', start: '2026-11-23', end: '2026-11-23',
                    label: '<img src=a>'}
            ]);

            expect(host.querySelector('img')).toBeNull();
            expect(barras()[0].getAttribute('onload')).toBeNull();
        });
    });

    describe('expansão lateral do dia', () => {
        it('duas barras no mesmo dia e linha expandem o dia em duas trilhas', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'p2', rowId: 'a', start: '2026-11-24', end: '2026-11-24'}
            ]);

            // O dia 24 virou 2 trilhas: o template tem 6 tokens, nao 5.
            expect(grid().style.gridTemplateColumns.split(') ').length).toBe(6);
            expect(barra('p1').style.gridColumn).toBe('2 / 3');
            expect(barra('p2').style.gridColumn).toBe('3 / 4');
        });

        it('a célula continua ocupando a largura CHEIA do dia expandido', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'p2', rowId: 'a', start: '2026-11-24', end: '2026-11-24'}
            ]);

            expect(celula('a', '2026-11-24').style.gridColumn).toBe('2 / 4');
            // E o cabecalho tambem, senao a data desalinharia da coluna.
            expect(host.querySelectorAll('.dk-planning-timeline-header-col')[1].style.gridColumn).toBe('2 / 4');
        });

        it('as colunas seguintes deslocam junto', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'p2', rowId: 'a', start: '2026-11-24', end: '2026-11-24'}
            ]);

            expect(celula('a', '2026-11-25').style.gridColumn).toBe('4 / 5');
        });

        it('barra de vários dias nunca entra na expansão', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'p2', rowId: 'a', start: '2026-11-24', end: '2026-11-26'}
            ]);

            // So a de 1 dia esta no grupo, entao nao ha expansao.
            expect(barra('p1').style.gridColumn).toBe('2 / 3');
            expect(barra('p2').style.gridColumn).toBe('2 / 5');
        });

        it('barras no mesmo dia mas em LINHAS diferentes não expandem', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'p2', rowId: 'b', start: '2026-11-24', end: '2026-11-24'}
            ]);

            expect(barra('p1').style.gridColumn).toBe('2 / 3');
            expect(barra('p2').style.gridColumn).toBe('2 / 3');
        });

        it('a ordem das trilhas é estável entre renders', () => {
            const t = montar();
            const barrasDados = [
                {id: 'z', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'a', rowId: 'a', start: '2026-11-24', end: '2026-11-24'}
            ];

            t.render(LINHAS, COLUNAS, barrasDados);
            const primeira = barra('a').style.gridColumn;

            t.render(LINHAS, COLUNAS, barrasDados);
            expect(barra('a').style.gridColumn).toBe(primeira);
            expect(barra('a').style.gridColumn).toBe('2 / 3');   // ordenado por id
        });

        it('não suja o objeto de barra do host', () => {
            // Na origem, __slot/__slotTotal eram gravados NO OBJETO que o host
            // passou, e sobreviviam entre renders.
            const t = montar();
            const dados = [
                {id: 'p1', rowId: 'a', start: '2026-11-24', end: '2026-11-24'},
                {id: 'p2', rowId: 'a', start: '2026-11-24', end: '2026-11-24'}
            ];
            t.render(LINHAS, COLUNAS, dados);

            expect(Object.keys(dados[0])).toEqual(['id', 'rowId', 'start', 'end']);
        });
    });

    describe('eventos', () => {
        it('clicar na barra dispara onBarSelect', () => {
            const onBarSelect = vi.fn();
            const onCellClick = vi.fn();
            const t = montar({onBarSelect, onCellClick});
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23'}
            ]);

            barra('1').click();

            expect(onBarSelect).toHaveBeenCalledWith('1');
            expect(onCellClick).not.toHaveBeenCalled();
        });

        it('clicar na célula dispara onCellClick com linha e data', () => {
            const onCellClick = vi.fn();
            const t = montar({onCellClick});
            t.render(LINHAS, COLUNAS, []);

            celula('b', '2026-11-25').click();

            expect(onCellClick).toHaveBeenCalledWith('b', '2026-11-25');
        });

        it('drop dispara onBarMove com destino', () => {
            const onBarMove = vi.fn();
            const t = montar({onBarMove});
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23'}
            ]);

            celula('c', '2026-11-26').dispatchEvent(dragEvent('drop', '1'));

            expect(onBarMove).toHaveBeenCalledWith({
                barId: '1', rowId: 'c', date: '2026-11-26'
            });
        });

        it('dragover realça a célula e dragend limpa', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, []);

            const alvo = celula('a', '2026-11-24');
            alvo.dispatchEvent(dragEvent('dragover', '1'));
            expect(alvo.classList.contains('dk-planning-timeline-cell--drop-target')).toBe(true);

            alvo.dispatchEvent(dragEvent('dragleave', null));
            expect(alvo.classList.contains('dk-planning-timeline-cell--drop-target')).toBe(false);
        });

        it('barra draggable:false não recebe draggable', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23', draggable: false}
            ]);

            expect(barra('1').getAttribute('draggable')).toBeNull();
        });

        it('não publica nada em window (amarra #1 desatada)', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-23'}
            ]);

            expect(window.PlanningTimelineCtrl).toBeUndefined();
            expect(host.innerHTML).not.toContain('ondragover=');
            expect(host.innerHTML).not.toContain('window.');
        });
    });

    it('mount repetido não acumula listener', () => {
        const onCellClick = vi.fn();
        const t = montar({onCellClick});
        t.render(LINHAS, COLUNAS, []);
        t.mount(host);

        celula('a', '2026-11-23').click();

        expect(onCellClick).toHaveBeenCalledTimes(1);
    });

    it('destroy solta os listeners', () => {
        const onCellClick = vi.fn();
        const t = montar({onCellClick});
        t.render(LINHAS, COLUNAS, []);
        const alvo = celula('a', '2026-11-23');

        t.destroy();
        alvo.click();

        expect(onCellClick).not.toHaveBeenCalled();
    });

    it('mount sem container não quebra', () => {
        const t = new PlanningTimeline();
        expect(() => t.mount(null)).not.toThrow();
        expect(() => t.render(LINHAS, COLUNAS, [])).not.toThrow();
    });
});

describe('PlanningTimelineDragDrop', () => {
    const BARRAS = () => [
        {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-27'},
        {id: 2, rowId: 'b', start: '2026-11-24', end: '2026-11-24'}
    ];

    it('PRESERVA a duração ao mover', () => {
        const onBarMove = vi.fn();
        const dd = new PlanningTimelineDragDrop({getBars: BARRAS, onBarMove});

        const r = dd.moveBar(1, 'c', '2026-12-01');

        expect(r).toMatchObject({ok: true, start: '2026-12-01', end: '2026-12-05'});
        expect(onBarMove).toHaveBeenCalledWith(expect.objectContaining({
            barId: 1, rowId: 'c', start: '2026-12-01', end: '2026-12-05'
        }));
    });

    it('barra de um dia continua de um dia', () => {
        const dd = new PlanningTimelineDragDrop({getBars: BARRAS});
        expect(dd.moveBar(2, 'a', '2026-12-01').end).toBe('2026-12-01');
    });

    it('mover só de linha mantém as datas', () => {
        const onBarMove = vi.fn();
        const dd = new PlanningTimelineDragDrop({getBars: BARRAS, onBarMove});

        dd.moveBar(1, 'c', '2026-11-23');

        expect(onBarMove).toHaveBeenCalledWith(expect.objectContaining({
            start: '2026-11-23', end: '2026-11-27'
        }));
    });

    it('soltar no mesmo lugar não é movimento', () => {
        const onBarMove = vi.fn();
        const dd = new PlanningTimelineDragDrop({getBars: BARRAS, onBarMove});

        const r = dd.moveBar(1, 'a', '2026-11-23');

        expect(r).toEqual({ok: false, reason: 'no-change'});
        expect(onBarMove).not.toHaveBeenCalled();
    });

    it('barra inexistente ou id vazio não movem', () => {
        const onBarMove = vi.fn();
        const dd = new PlanningTimelineDragDrop({getBars: BARRAS, onBarMove});

        expect(dd.moveBar(99, 'a', '2026-11-23').reason).toBe('no-bar');
        expect(dd.moveBar(null, 'a', '2026-11-23').reason).toBe('no-bar');
        expect(dd.moveBar(1, 'a', null).reason).toBe('no-bar');
        expect(onBarMove).not.toHaveBeenCalled();
    });

    it('compara o id como string', () => {
        const dd = new PlanningTimelineDragDrop({getBars: BARRAS});
        expect(dd.moveBar('1', 'c', '2026-12-01').ok).toBe(true);
    });

    it('connect conecta a uma timeline', () => {
        const onBarMove = vi.fn();
        const timeline = new PlanningTimeline();
        new PlanningTimelineDragDrop({getBars: BARRAS, onBarMove}).connect(timeline);

        timeline.options.onBarMove({barId: 1, rowId: 'c', date: '2026-12-01'});

        expect(onBarMove).toHaveBeenCalled();
    });

    it('não quebra sem callbacks', () => {
        const dd = new PlanningTimelineDragDrop({});
        expect(() => dd.moveBar(1, 'a', '2026-11-23')).not.toThrow();
    });
});
