import {SkPlanningTimeline, SkPlanningTimelineDragDrop} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const LINHAS = [
    {id: 'a', alturaPx: 48},
    {id: 'b', alturaPx: 48},
    {id: 'c', alturaPx: 48}
];

const DIAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

/** Sete dias a partir de uma segunda, para a demo não depender de hoje. */
function colunas() {
    const base = new Date('2026-11-23T00:00:00');
    return Array.from({length: 7}, (_, i) => {
        const d = new Date(base);
        d.setDate(d.getDate() + i);
        return {
            data: d.toISOString().slice(0, 10),
            rotuloTopo: DIAS[i],
            rotuloDia: String(d.getDate()),
            fimDeSemana: i >= 5,
            hoje: i === 2
        };
    });
}

const BARRAS = () => [
    {id: 1, linhaId: 'a', dtInicio: '2026-11-23', dtFim: '2026-11-25',
        cor: '#22c55e', rotulo: 'Preventiva', temOs: true},
    {id: 2, linhaId: 'a', dtInicio: '2026-11-27', dtFim: '2026-11-27',
        cor: '#f97316', rotulo: 'Inspeção', contagem: 2, aviso: true},
    {id: 3, linhaId: 'b', dtInicio: '2026-11-24', dtFim: '2026-11-24',
        cor: '#3b82f6', rotulo: 'Lubrificação', semOs: true},
    {id: 4, linhaId: 'b', dtInicio: '2026-11-24', dtFim: '2026-11-24',
        cor: '#8b5cf6', rotulo: 'Calibração', semOs: true},
    {id: 5, linhaId: 'c', dtInicio: '2026-11-20', dtFim: '2026-11-26',
        cor: '#64748b', rotulo: 'Parada programada'}
];

export default {
    id: 'sk-planning-timeline',
    nome: 'SkPlanningTimeline',
    grupo: 'Planejamento',
    status: 'portado',
    resumo: 'Grid "linhas × colunas de data" com barras arrastáveis — metade direita de um Gantt.',
    tambemDocumenta: ['SkPlanningTimelineDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'overflow:auto;border:1px solid var(--sk-border);border-radius:10px'});

        let barras = BARRAS();
        let selecionado = null;

        const timeline = new SkPlanningTimeline({
            onSelecionarBarra: (id) => {
                selecionado = id;
                log.log('onSelecionarBarra(' + id + ')');
                desenhar();
            },
            onClicarCelula: (linhaId, data) =>
                log.log('onClicarCelula("' + linhaId + '", "' + data + '")')
        });
        this._timeline = timeline;

        new SkPlanningTimelineDragDrop({
            obterBarras: () => barras,
            aposMover: ({barraId, linhaId, dtInicio, dtFim}) => {
                const b = barras.find((x) => String(x.id) === String(barraId));
                b.linhaId = linhaId;
                b.dtInicio = dtInicio;
                b.dtFim = dtFim;
                log.log('aposMover → #' + barraId + ' para ' + linhaId + ' em ' + dtInicio + '…' + dtFim);
                desenhar();
            }
        }).ligarEm(timeline);

        function desenhar() {
            timeline.mount(alvo);
            timeline.render(
                LINHAS.map((l) => ({...l, alturaPx: knobs.valores.altura})),
                colunas(),
                barras,
                {selecionadoId: selecionado}
            );
        }

        const knobs = controles([
            {chave: 'altura', rotulo: 'linha.alturaPx', tipo: 'faixa', valor: 48, min: 32, max: 90, passo: 2}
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
                titulo: 'SkPlanningTimeline',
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
                    titulo: 'SkPlanningTimeline + DragDrop',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkPlanningTimeline, SkPlanningTimelineDragDrop} from '@sk-ui/core';

const timeline = new SkPlanningTimeline({
    onSelecionarBarra: (id) => abrir(id),
    onClicarCelula: (linhaId, data) => agendarNovo(linhaId, data)
});

// O controller calcula a nova data mantendo a duração; a timeline só avisa.
new SkPlanningTimelineDragDrop({
    obterBarras: () => barras,
    aposMover: ({barraId, linhaId, dtInicio, dtFim}) => {
        api.reagendar(barraId, linhaId, dtInicio, dtFim).then(recarregar);
    }
}).ligarEm(timeline);

timeline.mount(el);
timeline.render(linhas, colunas, barras, {selecionadoId: 7});
`},
                        {rotulo: 'alinhado à árvore', codigo: `
// Cada linha recebe a altura MEDIDA do DOM da árvore ao lado. O componente
// não adivinha altura nenhuma — é isso que faz as duas metades casarem.
const linhas = [...arvoreEl.querySelectorAll('.sk-tree-linha')].map((el) => ({
    id: el.getAttribute('data-cod-map'),
    alturaPx: el.getBoundingClientRect().height
}));

timeline.render(linhas, colunas, barras);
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
                    'Vale só para barras de <strong>um dia</strong> (<code>dtInicio === dtFim</code>).',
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
                    {nome: 'new SkPlanningTimeline(options?)', retorno: 'SkPlanningTimeline', desc: '—'},
                    {nome: 'timeline.mount(containerEl)', desc: '—'},
                    {nome: 'timeline.render(linhas, colunas, barras, contexto?)', desc: '—'},
                    {nome: 'timeline.destruir()', desc: '—'},
                    {nome: 'diffDias(a, b)', retorno: 'number', desc: 'Dias inteiros entre duas datas <code>YYYY-MM-DD</code>. Exportado do core.'},
                    {nome: 'somarDias(data, n)', retorno: 'string', desc: 'Idem.'}
                ]),
                sub('linha'),
                tabelaApi([
                    {nome: 'id', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: 'Mesmo id da linha correspondente na árvore.'},
                    {nome: 'alturaPx', tipo: 'number', padrao: '44', desc: 'Medida do DOM da árvore pelo host.'},
                    {nome: 'destacada', tipo: 'boolean', padrao: 'false', desc: '—'}
                ]),
                sub('coluna'),
                tabelaApi([
                    {nome: 'data', tipo: "string 'YYYY-MM-DD'", padrao: '—', obrigatorio: true, desc: 'A chave do dia.'},
                    {nome: 'rotuloTopo', tipo: 'string', padrao: '—', desc: "Ex. 'SEG'."},
                    {nome: 'rotuloDia', tipo: 'string', padrao: '—', desc: "Ex. '23'."},
                    {nome: 'fimDeSemana', tipo: 'boolean', padrao: 'false', desc: '—'},
                    {nome: 'hoje', tipo: 'boolean', padrao: 'false', desc: 'Marca a coluna inteira, não só o número.'}
                ]),
                sub('barra'),
                tabelaApi([
                    {nome: 'id / linhaId', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'dtInicio / dtFim', tipo: "string 'YYYY-MM-DD'", padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'cor', tipo: 'string', padrao: "'#64748b'", desc: 'Publicada em <code>--sk-barra-cor</code>; as duas variantes a leem.'},
                    {nome: 'rotulo', tipo: 'string', padrao: "''", desc: '—'},
                    {nome: 'contagem', tipo: 'number', padrao: '—', desc: 'Círculo à direita. <strong>0 não renderiza</strong>.'},
                    {nome: 'temOs', tipo: 'boolean', padrao: 'false', desc: 'Vira "tíquete": fundo branco, faixa e texto na cor do status.'},
                    {nome: 'semOs', tipo: 'boolean', padrao: 'false', desc: 'Tíquete de texto neutro.'},
                    {nome: 'aviso', tipo: 'boolean', padrao: 'false', desc: 'Ícone de alerta sobre a barra.'},
                    {nome: 'arrastavel', tipo: 'boolean', padrao: 'true', desc: '—'}
                ])
            ),

            secao('SkPlanningTimelineDragDrop',
                p('Calcula para onde a barra vai <strong>preservando a duração</strong>: o usuário arrasta o início, e '
                    + 'o fim acompanha. Arrastar uma barra de cinco dias não pode transformá-la numa de um dia.'),
                tabelaApi([
                    {nome: 'obterBarras', tipo: '() =&gt; Object[]', padrao: '—', obrigatorio: true, desc: 'Lista atual.'},
                    {nome: 'aposMover', tipo: '({barraId, linhaId, dtInicio, dtFim, barra}) =&gt; void', padrao: '—', desc: 'Objeto, e não quatro strings posicionais — trocar duas de lugar passava despercebido.'}
                ]),
                nota('Soltar a barra onde ela já estava <strong>não é movimento</strong>: devolve '
                    + '<code>{ok: false, motivo: "sem-mudanca"}</code> e não grava nem redesenha.')
            )
        );
    },

    destruir() {
        if (this._timeline) {
            this._timeline.destruir();
            this._timeline = null;
        }
    }
};
