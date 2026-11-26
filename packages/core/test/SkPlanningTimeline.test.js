import {describe, it, expect, vi, beforeEach} from 'vitest';
import {
    SkPlanningTimeline, diffDias, somarDias
} from '../src/components/SkPlanningTimeline/SkPlanningTimeline.js';
import {
    SkPlanningTimelineDragDrop
} from '../src/components/SkPlanningTimeline/SkPlanningTimelineDragDrop.js';

let host;

const LINHAS = [
    {id: 'a', alturaPx: 50},
    {id: 'b', alturaPx: 60},
    {id: 'c'}
];

const COLUNAS = [
    {data: '2026-11-23', rotuloTopo: 'SEG', rotuloDia: '23'},
    {data: '2026-11-24', rotuloTopo: 'TER', rotuloDia: '24', hoje: true},
    {data: '2026-11-25', rotuloTopo: 'QUA', rotuloDia: '25'},
    {data: '2026-11-26', rotuloTopo: 'QUI', rotuloDia: '26'},
    {data: '2026-11-27', rotuloTopo: 'SEX', rotuloDia: '27', fimDeSemana: true}
];

function montar(options) {
    const t = new SkPlanningTimeline(options);
    t.mount(host);
    return t;
}

const grid = () => host.querySelector('.sk-timeline-grid');
const barras = () => [...host.querySelectorAll('[data-barra]')];
const barra = (id) => host.querySelector('[data-barra="' + id + '"]');
const celula = (linhaId, data) =>
    host.querySelector('[data-celula-linha="' + linhaId + '"][data-celula-data="' + data + '"]');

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
    it('diffDias conta dias inteiros', () => {
        expect(diffDias('2026-11-23', '2026-11-26')).toBe(3);
        expect(diffDias('2026-11-26', '2026-11-23')).toBe(-3);
        expect(diffDias('2026-11-23', '2026-11-23')).toBe(0);
    });

    it('diffDias atravessa mês e ano', () => {
        expect(diffDias('2026-11-30', '2026-12-01')).toBe(1);
        expect(diffDias('2026-12-31', '2027-01-01')).toBe(1);
    });

    it('somarDias devolve YYYY-MM-DD', () => {
        expect(somarDias('2026-11-23', 3)).toBe('2026-11-26');
        expect(somarDias('2026-11-30', 1)).toBe('2026-12-01');
        expect(somarDias('2026-11-23', 0)).toBe('2026-11-23');
        expect(somarDias('2026-11-23', -1)).toBe('2026-11-22');
    });

    it('somarDias atravessa fevereiro de ano bissexto', () => {
        expect(somarDias('2028-02-28', 1)).toBe('2028-02-29');
        expect(somarDias('2028-02-29', 1)).toBe('2028-03-01');
    });
});

describe('SkPlanningTimeline', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('grid', () => {
        it('monta UM grid com cabeçalho e linhas', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, []);

            expect(host.querySelectorAll('.sk-timeline-grid')).toHaveLength(1);
            expect(host.querySelectorAll('.sk-timeline-cabecalho-col')).toHaveLength(5);
            expect(host.querySelectorAll('.sk-timeline-celula')).toHaveLength(15);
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

            const cabs = host.querySelectorAll('.sk-timeline-cabecalho-col');
            expect(cabs[1].className).toContain('sk-timeline-hoje');
            expect(cabs[4].className).toContain('sk-timeline-fimdesemana');
            expect(celula('a', '2026-11-24').className).toContain('sk-timeline-hoje');
        });

        it('escapa os rótulos do cabeçalho', () => {
            const t = montar();
            t.render(LINHAS, [{data: '2026-11-23', rotuloTopo: '<b>x</b>', rotuloDia: '1'}], []);

            expect(host.querySelector('.sk-timeline-cabecalho-col b')).toBeNull();
        });

        it('linha destacada recebe a classe', () => {
            const t = montar();
            t.render([{id: 'a', destacada: true}], COLUNAS, []);

            expect(celula('a', '2026-11-23').className).toContain('sk-timeline-celula--destacada');
        });
    });

    describe('barras', () => {
        it('uma barra de um dia ocupa uma coluna', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24', rotulo: 'Parada'}
            ]);

            expect(barra('1').style.gridColumn).toBe('2 / 3');
            expect(barra('1').style.gridRow).toBe('2');
            expect(barra('1').textContent).toContain('Parada');
        });

        it('barra de vários dias cobre o intervalo', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'b', dtInicio: '2026-11-24', dtFim: '2026-11-26'}
            ]);

            expect(barra('1').style.gridColumn).toBe('2 / 5');
            expect(barra('1').style.gridRow).toBe('3');
        });

        it('barra que começa antes da janela é recortada na borda esquerda', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-10', dtFim: '2026-11-24'}
            ]);

            expect(barra('1').style.gridColumn).toBe('1 / 3');
        });

        it('barra que termina depois da janela é recortada na direita', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-26', dtFim: '2026-12-10'}
            ]);

            expect(barra('1').style.gridColumn).toBe('4 / 6');
        });

        it('barra inteiramente fora não some — encosta na borda', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-01', dtFim: '2026-11-05'}
            ]);

            expect(barras()).toHaveLength(1);
            expect(barra('1').style.gridColumn).toBe('1 / 2');
        });

        it('intervalo invertido não renderiza', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-26', dtFim: '2026-11-24'}
            ]);

            expect(barras()).toHaveLength(0);
        });

        it('publica a cor em --sk-barra-cor', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24', cor: '#22c55e'}
            ]);

            expect(barra('1').style.getPropertyValue('--sk-barra-cor')).toBe('#22c55e');
        });

        it('temOs não pinta o fundo; sem OS pinta', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23', cor: '#22c55e', temOs: true},
                {id: 2, linhaId: 'b', dtInicio: '2026-11-23', dtFim: '2026-11-23', cor: '#22c55e'}
            ]);

            expect(barra('1').style.background).toBe('');
            expect(barra('1').className).toContain('sk-timeline-barra--com-os');
            expect(barra('2').style.background).not.toBe('');
        });

        it('rótulo, contagem e aviso', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23',
                    rotulo: 'OS 1234', contagem: 3, aviso: true}
            ]);

            expect(barra('1').querySelector('.sk-timeline-barra-rotulo').textContent).toBe('OS 1234');
            expect(barra('1').querySelector('.sk-timeline-barra-contagem').textContent).toBe('3');
            expect(barra('1').querySelector('.sk-timeline-barra-aviso')).toBeTruthy();
        });

        it('contagem 0 não renderiza o círculo', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23', contagem: 0}
            ]);

            expect(barra('1').querySelector('.sk-timeline-barra-contagem')).toBeNull();
        });

        it('marca a barra selecionada', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23'}
            ], {selecionadoId: 1});

            expect(barra('1').className).toContain('sk-timeline-barra--selecionada');
        });

        it('escapa rótulo e id', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: '" onload="x', linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23',
                    rotulo: '<img src=a>'}
            ]);

            expect(host.querySelector('img')).toBeNull();
            expect(barras()[0].getAttribute('onload')).toBeNull();
        });
    });

    describe('expansão lateral do dia', () => {
        it('duas barras no mesmo dia e linha expandem o dia em duas trilhas', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'p2', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
            ]);

            // O dia 24 virou 2 trilhas: o template tem 6 tokens, nao 5.
            expect(grid().style.gridTemplateColumns.split(') ').length).toBe(6);
            expect(barra('p1').style.gridColumn).toBe('2 / 3');
            expect(barra('p2').style.gridColumn).toBe('3 / 4');
        });

        it('a célula continua ocupando a largura CHEIA do dia expandido', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'p2', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
            ]);

            expect(celula('a', '2026-11-24').style.gridColumn).toBe('2 / 4');
            // E o cabecalho tambem, senao a data desalinharia da coluna.
            expect(host.querySelectorAll('.sk-timeline-cabecalho-col')[1].style.gridColumn).toBe('2 / 4');
        });

        it('as colunas seguintes deslocam junto', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'p2', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
            ]);

            expect(celula('a', '2026-11-25').style.gridColumn).toBe('4 / 5');
        });

        it('barra de vários dias nunca entra na expansão', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'p2', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-26'}
            ]);

            // So a de 1 dia esta no grupo, entao nao ha expansao.
            expect(barra('p1').style.gridColumn).toBe('2 / 3');
            expect(barra('p2').style.gridColumn).toBe('2 / 5');
        });

        it('barras no mesmo dia mas em LINHAS diferentes não expandem', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 'p1', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'p2', linhaId: 'b', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
            ]);

            expect(barra('p1').style.gridColumn).toBe('2 / 3');
            expect(barra('p2').style.gridColumn).toBe('2 / 3');
        });

        it('a ordem das trilhas é estável entre renders', () => {
            const t = montar();
            const barrasDados = [
                {id: 'z', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'a', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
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
                {id: 'p1', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'},
                {id: 'p2', linhaId: 'a', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
            ];
            t.render(LINHAS, COLUNAS, dados);

            expect(Object.keys(dados[0])).toEqual(['id', 'linhaId', 'dtInicio', 'dtFim']);
        });
    });

    describe('eventos', () => {
        it('clicar na barra dispara onSelecionarBarra', () => {
            const onSelecionarBarra = vi.fn();
            const onClicarCelula = vi.fn();
            const t = montar({onSelecionarBarra, onClicarCelula});
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23'}
            ]);

            barra('1').click();

            expect(onSelecionarBarra).toHaveBeenCalledWith('1');
            expect(onClicarCelula).not.toHaveBeenCalled();
        });

        it('clicar na célula dispara onClicarCelula com linha e data', () => {
            const onClicarCelula = vi.fn();
            const t = montar({onClicarCelula});
            t.render(LINHAS, COLUNAS, []);

            celula('b', '2026-11-25').click();

            expect(onClicarCelula).toHaveBeenCalledWith('b', '2026-11-25');
        });

        it('drop dispara onMoverBarra com destino', () => {
            const onMoverBarra = vi.fn();
            const t = montar({onMoverBarra});
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23'}
            ]);

            celula('c', '2026-11-26').dispatchEvent(dragEvent('drop', '1'));

            expect(onMoverBarra).toHaveBeenCalledWith({
                barraId: '1', linhaId: 'c', data: '2026-11-26'
            });
        });

        it('dragover realça a célula e dragend limpa', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, []);

            const alvo = celula('a', '2026-11-24');
            alvo.dispatchEvent(dragEvent('dragover', '1'));
            expect(alvo.classList.contains('sk-timeline-celula--alvo')).toBe(true);

            alvo.dispatchEvent(dragEvent('dragleave', null));
            expect(alvo.classList.contains('sk-timeline-celula--alvo')).toBe(false);
        });

        it('barra arrastavel:false não recebe draggable', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23', arrastavel: false}
            ]);

            expect(barra('1').getAttribute('draggable')).toBeNull();
        });

        it('não publica nada em window (amarra #1 desatada)', () => {
            const t = montar();
            t.render(LINHAS, COLUNAS, [
                {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-23'}
            ]);

            expect(window.SkPlanningTimelineCtrl).toBeUndefined();
            expect(host.innerHTML).not.toContain('ondragover=');
            expect(host.innerHTML).not.toContain('window.');
        });
    });

    it('mount repetido não acumula listener', () => {
        const onClicarCelula = vi.fn();
        const t = montar({onClicarCelula});
        t.render(LINHAS, COLUNAS, []);
        t.mount(host);

        celula('a', '2026-11-23').click();

        expect(onClicarCelula).toHaveBeenCalledTimes(1);
    });

    it('destruir solta os listeners', () => {
        const onClicarCelula = vi.fn();
        const t = montar({onClicarCelula});
        t.render(LINHAS, COLUNAS, []);
        const alvo = celula('a', '2026-11-23');

        t.destruir();
        alvo.click();

        expect(onClicarCelula).not.toHaveBeenCalled();
    });

    it('mount sem container não quebra', () => {
        const t = new SkPlanningTimeline();
        expect(() => t.mount(null)).not.toThrow();
        expect(() => t.render(LINHAS, COLUNAS, [])).not.toThrow();
    });
});

describe('SkPlanningTimelineDragDrop', () => {
    const BARRAS = () => [
        {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-27'},
        {id: 2, linhaId: 'b', dtInicio: '2026-11-24', dtFim: '2026-11-24'}
    ];

    it('PRESERVA a duração ao mover', () => {
        const aposMover = vi.fn();
        const dd = new SkPlanningTimelineDragDrop({obterBarras: BARRAS, aposMover});

        const r = dd.moverBarra(1, 'c', '2026-12-01');

        expect(r).toMatchObject({ok: true, dtInicio: '2026-12-01', dtFim: '2026-12-05'});
        expect(aposMover).toHaveBeenCalledWith(expect.objectContaining({
            barraId: 1, linhaId: 'c', dtInicio: '2026-12-01', dtFim: '2026-12-05'
        }));
    });

    it('barra de um dia continua de um dia', () => {
        const dd = new SkPlanningTimelineDragDrop({obterBarras: BARRAS});
        expect(dd.moverBarra(2, 'a', '2026-12-01').dtFim).toBe('2026-12-01');
    });

    it('mover só de linha mantém as datas', () => {
        const aposMover = vi.fn();
        const dd = new SkPlanningTimelineDragDrop({obterBarras: BARRAS, aposMover});

        dd.moverBarra(1, 'c', '2026-11-23');

        expect(aposMover).toHaveBeenCalledWith(expect.objectContaining({
            dtInicio: '2026-11-23', dtFim: '2026-11-27'
        }));
    });

    it('soltar no mesmo lugar não é movimento', () => {
        const aposMover = vi.fn();
        const dd = new SkPlanningTimelineDragDrop({obterBarras: BARRAS, aposMover});

        const r = dd.moverBarra(1, 'a', '2026-11-23');

        expect(r).toEqual({ok: false, motivo: 'sem-mudanca'});
        expect(aposMover).not.toHaveBeenCalled();
    });

    it('barra inexistente ou id vazio não movem', () => {
        const aposMover = vi.fn();
        const dd = new SkPlanningTimelineDragDrop({obterBarras: BARRAS, aposMover});

        expect(dd.moverBarra(99, 'a', '2026-11-23').motivo).toBe('sem-barra');
        expect(dd.moverBarra(null, 'a', '2026-11-23').motivo).toBe('sem-barra');
        expect(dd.moverBarra(1, 'a', null).motivo).toBe('sem-barra');
        expect(aposMover).not.toHaveBeenCalled();
    });

    it('compara o id como string', () => {
        const dd = new SkPlanningTimelineDragDrop({obterBarras: BARRAS});
        expect(dd.moverBarra('1', 'c', '2026-12-01').ok).toBe(true);
    });

    it('ligarEm conecta a uma timeline', () => {
        const aposMover = vi.fn();
        const timeline = new SkPlanningTimeline();
        new SkPlanningTimelineDragDrop({obterBarras: BARRAS, aposMover}).ligarEm(timeline);

        timeline.options.onMoverBarra({barraId: 1, linhaId: 'c', data: '2026-12-01'});

        expect(aposMover).toHaveBeenCalled();
    });

    it('não quebra sem callbacks', () => {
        const dd = new SkPlanningTimelineDragDrop({});
        expect(() => dd.moverBarra(1, 'a', '2026-11-23')).not.toThrow();
    });
});
