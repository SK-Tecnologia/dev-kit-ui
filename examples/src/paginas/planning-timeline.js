import {PlanningTimeline, PlanningTimelineDragDrop} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const LINHAS = [
    {id: 'a', heightPx: 48},
    {id: 'b', heightPx: 48},
    {id: 'c', heightPx: 48}
];

const DIAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

/** Sete dias a partir de uma segunda, para a demo não depender de hoje. */
function colunas() {
    const base = new Date('2026-11-23T00:00:00');
    return Array.from({length: 7}, (_, i) => {
        const d = new Date(base);
        d.setDate(d.getDate() + i);
        return {
            date: d.toISOString().slice(0, 10),
            topLabel: DIAS[i],
            dayLabel: String(d.getDate()),
            weekend: i >= 5,
            today: i === 2
        };
    });
}

const BARRAS = () => [
    {id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-25',
        color: '#22c55e', label: 'Preventiva', variant: 'outline'},
    {id: 2, rowId: 'a', start: '2026-11-27', end: '2026-11-27',
        color: '#f97316', label: 'Inspeção', count: 2, warning: true},
    {id: 3, rowId: 'b', start: '2026-11-24', end: '2026-11-24',
        color: '#3b82f6', label: 'Lubrificação', variant: 'muted'},
    {id: 4, rowId: 'b', start: '2026-11-24', end: '2026-11-24',
        color: '#8b5cf6', label: 'Calibração', variant: 'muted'},
    {id: 5, rowId: 'c', start: '2026-11-20', end: '2026-11-26',
        color: '#64748b', label: 'Parada programada'}
];

export default {
    id: 'planning-timeline',
    nome: 'PlanningTimeline',
    grupo: 'Planejamento',
    status: 'portado',
    resumo: 'Grid "linhas × colunas de data" com barras arrastáveis — metade direita de um Gantt.',
    tambemDocumenta: ['PlanningTimelineDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'overflow:auto;border:1px solid var(--dk-border);border-radius:10px'});

        let barras = BARRAS();
        let selecionado = null;

        const timeline = new PlanningTimeline({
            onBarSelect: (id) => {
                selecionado = id;
                log.log('onBarSelect(' + id + ')');
                desenhar();
            },
            onCellClick: (rowId, date) =>
                log.log('onCellClick("' + rowId + '", "' + date + '")')
        });
        this._timeline = timeline;

        new PlanningTimelineDragDrop({
            getBars: () => barras,
            onBarMove: ({barId, rowId, start, end}) => {
                const b = barras.find((x) => String(x.id) === String(barId));
                b.rowId = rowId;
                b.start = start;
                b.end = end;
                log.log('onBarMove → #' + barId + ' para ' + rowId + ' em ' + start + '…' + end);
                desenhar();
            }
        }).connect(timeline);

        function desenhar() {
            timeline.mount(alvo);
            timeline.render(
                LINHAS.map((l) => ({...l, heightPx: knobs.valores.altura})),
                colunas(),
                barras,
                {selectedId: selecionado}
            );
        }

        const knobs = controles([
            {chave: 'altura', rotulo: 'row.heightPx', tipo: 'faixa', valor: 48, min: 32, max: 90, passo: 2}
        ], () => desenhar());

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});
        btnReset.addEventListener('click', () => {
            barras = BARRAS();
            selecionado = null;
            log.log('barras restauradas');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Planejamento',
                titulo: 'PlanningTimeline',
                lead: 'Recebe linhas, colunas e barras prontas e desenha. Não conhece agendamento, ordem nem ativo — '
                    + 'a regra de negócio fica toda fora.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #1 resolvida', 'ok'),
                    badge('um único CSS Grid', 'info'),
                    badge('249 + 206 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste uma barra para outro dia ou outra linha — a <strong>duração é preservada</strong>. '
                    + 'Repare na linha <code>b</code>: duas barras no mesmo dia, e o dia expandiu lateralmente '
                    + 'em vez de uma cobrir a outra.'),
                demo({
                    titulo: 'PlanningTimeline + DragDrop',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {PlanningTimeline, PlanningTimelineDragDrop} from '@sk-tecnologia/dev-kit-ui';

const timeline = new PlanningTimeline({
    onBarSelect: (id) => abrir(id),
    onCellClick: (rowId, date) => agendarNovo(rowId, date)
});

// O controller calcula a nova data mantendo a duração; a timeline só avisa.
new PlanningTimelineDragDrop({
    getBars: () => bars,
    onBarMove: ({barId, rowId, start, end}) => {
        api.reagendar(barId, rowId, start, end).then(recarregar);
    }
}).connect(timeline);

timeline.mount(el);
timeline.render(rows, columns, bars, {selectedId: 7});
`},
                        {rotulo: 'alinhado à árvore', codigo: `
// Cada linha recebe a altura MEDIDA do DOM da árvore ao lado. O componente
// não adivinha altura nenhuma — é isso que faz as duas metades casarem.
const rows = [...arvoreEl.querySelectorAll('.dk-tree-row')].map((el) => ({
    id: el.getAttribute('data-node-id'),
    heightPx: el.getBoundingClientRect().height
}));

timeline.render(rows, columns, bars);
`}
                    ]
                })
            ),

            secao('Um único CSS Grid',
                p('Cabeçalho e <strong>todas</strong> as linhas são filhos do mesmo grid, com '
                    + '<code>grid-template-columns</code> e <code>grid-template-rows</code> explícitos.'),
                nota('A versão anterior desenhava cada linha como um <code>&lt;div display:grid&gt;</code> separado, '
                    + 'cada um com o próprio template — e nada garantia que a coluna N de uma linha ficasse do mesmo '
                    + 'tamanho da coluna N de outra, porque cada grid resolve <code>minmax(84px, 1fr)</code> de forma '
                    + 'independente. Um rótulo como "Parada" dentro de uma barra de um dia empurrava a coluna daquela '
                    + 'linha, desalinhando a grade inteira na vertical. Agora as colunas são resolvidas uma vez: o '
                    + 'alinhamento vem da estrutura, não de coincidência.')
            ),

            secao('Expansão lateral do dia',
                p('Quando duas ou mais barras da <strong>mesma linha</strong> caem no mesmo dia exato, aquele dia vira '
                    + 'duas trilhas de grid lado a lado e cada barra ocupa uma.'),
                lista([
                    'Vale só para barras de <strong>um dia</strong> (<code>start === end</code>).',
                    'Empacotar intervalos que se cruzam parcialmente é um problema de layout de calendário, bem maior, e não foi pedido.',
                    'A <strong>célula</strong> continua ocupando a largura cheia do dia: o alvo de clique e de drop representa o dia inteiro.',
                    'A ordem das trilhas é estável por <code>id</code> — sem isso, dois renders seguidos trocariam as barras de lugar.'
                ]),
                nota('No porte, o slot deixou de ser gravado <strong>no objeto da barra</strong> que o host passou. '
                    + 'Era mutação de dado alheio, e o <code>__slot</code> sobrevivia entre renders.')
            ),

            secao('Barras fora da janela',
                p('Uma barra que começa antes ou termina depois do período visível é <strong>recortada na borda</strong>, '
                    + 'não escondida — na demo, a "Parada programada" começa em 20/11 e encosta na borda esquerda. '
                    + 'Sumir com ela faria o usuário achar que não há nada ali.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new PlanningTimeline(options?)', retorno: 'PlanningTimeline', desc: '—'},
                    {nome: 'timeline.mount(containerEl)', desc: '—'},
                    {nome: 'timeline.render(rows, columns, bars, context?)', desc: '<code>context.selectedId</code> marca a barra selecionada.'},
                    {nome: 'timeline.clearDragOver()', desc: 'Remove o realce de célula-alvo.'},
                    {nome: 'timeline.destroy()', desc: '—'},
                    {nome: 'diffDays(a, b)', retorno: 'number', desc: 'Dias inteiros entre duas datas <code>YYYY-MM-DD</code>. Exportado do core.'},
                    {nome: 'addDays(date, n)', retorno: 'string', desc: 'Idem.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'onBarSelect', tipo: '(barId) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onCellClick', tipo: '(rowId, date) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onBarMove', tipo: '({barId, rowId, date}) =&gt; void', padrao: '—', desc: 'Normalmente ligado pelo <code>PlanningTimelineDragDrop.connect()</code>.'},
                    {nome: 'warningTooltip', tipo: 'string', padrao: "'Pendência'", desc: 'Tooltip do ícone de alerta.'}
                ]),
                sub('row'),
                tabelaApi([
                    {nome: 'id', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: 'Mesmo id da linha correspondente na árvore.'},
                    {nome: 'heightPx', tipo: 'number', padrao: '44', desc: 'Medida do DOM da árvore pelo host.'},
                    {nome: 'highlighted', tipo: 'boolean', padrao: 'false', desc: '—'}
                ]),
                sub('column'),
                tabelaApi([
                    {nome: 'date', tipo: "string 'YYYY-MM-DD'", padrao: '—', obrigatorio: true, desc: 'A chave do dia.'},
                    {nome: 'topLabel', tipo: 'string', padrao: '—', desc: "Ex. 'SEG'."},
                    {nome: 'dayLabel', tipo: 'string', padrao: '—', desc: "Ex. '23'."},
                    {nome: 'weekend', tipo: 'boolean', padrao: 'false', desc: '—'},
                    {nome: 'today', tipo: 'boolean', padrao: 'false', desc: 'Marca a coluna inteira, não só o número.'}
                ]),
                sub('bar'),
                tabelaApi([
                    {nome: 'id / rowId', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'start / end', tipo: "string 'YYYY-MM-DD'", padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'color', tipo: 'string', padrao: "'#64748b'", desc: 'Publicada em <code>--dk-planning-timeline-bar-color</code>; todas as variantes a leem.'},
                    {nome: 'label', tipo: 'string', padrao: "''", desc: '—'},
                    {nome: 'count', tipo: 'number', padrao: '—', desc: 'Círculo à direita. <strong>0 não renderiza</strong>.'},
                    {nome: 'variant', tipo: "'solid' | 'outline' | 'muted'", padrao: "'solid'", desc: '<code>solid</code>: fundo na cor. <code>outline</code>: "tíquete" — fundo branco, faixa e texto na cor. <code>muted</code>: tíquete de texto neutro.'},
                    {nome: 'warning', tipo: 'boolean', padrao: 'false', desc: 'Ícone de alerta sobre a barra.'},
                    {nome: 'draggable', tipo: 'boolean', padrao: 'true', desc: '—'}
                ])
            ),

            secao('PlanningTimelineDragDrop',
                p('Calcula para onde a barra vai <strong>preservando a duração</strong>: o usuário arrasta o início, e '
                    + 'o fim acompanha. Arrastar uma barra de cinco dias não pode transformá-la numa de um dia.'),
                tabelaApi([
                    {nome: 'getBars', tipo: '() =&gt; Object[]', padrao: '—', obrigatorio: true, desc: 'Lista atual.'},
                    {nome: 'onBarMove', tipo: '({barId, rowId, start, end, bar}) =&gt; void', padrao: '—', desc: 'Objeto, e não quatro strings posicionais — trocar duas de lugar passava despercebido.'}
                ]),
                tabelaMetodos([
                    {nome: 'dd.moveBar(barId, rowId, start)', retorno: "{ok, reason?: 'no-bar'|'no-change', start?, end?}", desc: 'Calcula o novo <code>end</code> e avisa.'},
                    {nome: 'dd.connect(timeline)', retorno: 'PlanningTimelineDragDrop', desc: 'Assume o <code>onBarMove</code> da timeline.'}
                ]),
                nota('Soltar a barra onde ela já estava <strong>não é movimento</strong>: devolve '
                    + '<code>{ok: false, reason: "no-change"}</code> e não grava nem redesenha.')
            )
        );
    },

    destruir() {
        if (this._timeline) {
            this._timeline.destroy();
            this._timeline = null;
        }
    }
};
