import {ResourceSchedule, ResourceScheduleDragDrop} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const LINHAS = [
    {id: 'sem', title: 'Sem responsável', subtitle: 'Aguardando alocação', dropDisabled: true},
    {id: 't1', title: 'Ana Lima', subtitle: 'Mecânica', badges: ['NR-10', 'Solda']},
    {id: 't2', title: 'Bruno Sá', subtitle: 'Elétrica', badges: ['NR-10']},
    {id: 't3', title: 'Carla Reis', subtitle: 'Instrumentação'}
];

const COLUNAS = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'alocadas', backlog: true},
    {key: '2026-11-23', topLabel: 'SEG', dayLabel: '23'},
    {key: '2026-11-24', topLabel: 'TER', dayLabel: '24', today: true},
    {key: '2026-11-25', topLabel: 'QUA', dayLabel: '25'},
    {key: '2026-11-26', topLabel: 'QUI', dayLabel: '26'},
    {key: '2026-11-28', topLabel: 'SÁB', dayLabel: '28', weekend: true}
];

const CARTOES = () => [
    {id: 1, rowId: 'sem', columnKey: 'backlog', title: 'OS 1001', tag: 'PRV', tagColor: '#22c55e',
        subtitle: 'Prensa hidráulica'},
    {id: 2, rowId: 'sem', columnKey: 'backlog', title: 'OS 1002', tag: 'COR', tagColor: '#ef4444',
        subtitle: 'Esteira', overdue: true},
    {id: 3, rowId: 't1', columnKey: '2026-11-23', title: 'OS 1003', tag: 'PRV', tagColor: '#22c55e',
        subtitle: 'Envasadora', statusText: 'Em execução', statusColor: '#3b82f6',
        badges: [{text: 'Rolamento'}, {text: 'Correia', variant: 'danger'}]},
    {id: 4, rowId: 't1', columnKey: '2026-11-23', title: 'OS 1004', subtitle: 'Compressor',
        statusText: 'Planejada', statusColor: '#94a3b8'},
    {id: 5, rowId: 't2', columnKey: '2026-11-24', title: 'OS 1005', tag: 'INS', tagColor: '#f97316',
        subtitle: 'Painel elétrico'},
    {id: 6, rowId: 't3', columnKey: '2026-11-26', title: 'OS 1006', subtitle: 'Sensor de vazão'}
];

export default {
    id: 'resource-schedule',
    nome: 'ResourceSchedule',
    grupo: 'Planejamento',
    status: 'portado',
    resumo: 'Grid "linhas × colunas" com N cartões empilháveis por célula.',
    tambemDocumenta: ['ResourceScheduleDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'overflow:auto;border:1px solid var(--dk-border);border-radius:10px'});

        let cartoes = CARTOES();
        let selecionado = null;

        const agenda = new ResourceSchedule({
            onCardSelect: (id) => {
                selecionado = id;
                log.log('onCardSelect(' + id + ')');
                desenhar();
            },
            onCellClick: (rowId, columnKey) =>
                log.log('onCellClick("' + rowId + '", "' + columnKey + '")')
        });
        this._agenda = agenda;

        new ResourceScheduleDragDrop({
            getCards: () => cartoes,
            onCardMove: ({cardId, rowId, columnKey}) => {
                const c = cartoes.find((x) => String(x.id) === String(cardId));
                c.rowId = rowId;
                c.columnKey = columnKey;
                log.log('onCardMove → #' + cardId + ' para ' + rowId + ' / ' + columnKey);
                desenhar();
            }
        }).connect(agenda);

        /** Capacidade de brinquedo: 2h por cartão sobre uma jornada de 8h. */
        function capacidade() {
            if (!knobs.valores.capacidade) {
                return null;
            }
            const mapa = {};
            cartoes.forEach((c) => {
                if (c.columnKey === 'backlog') {
                    return;
                }
                const chave = c.rowId + '::' + c.columnKey;
                mapa[chave] = (mapa[chave] || 0) + 2;
            });
            Object.keys(mapa).forEach((k) => { mapa[k] = mapa[k] + 'h / 8h'; });
            return mapa;
        }

        function desenhar() {
            agenda.mount(alvo);
            agenda.render(LINHAS, COLUNAS, cartoes, {
                selectedId: selecionado,
                capacityByCell: capacidade()
            });
        }

        const knobs = controles([
            {chave: 'capacidade', rotulo: 'capacityByCell', tipo: 'bool', valor: true}
        ], () => desenhar());

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});
        btnReset.addEventListener('click', () => {
            cartoes = CARTOES();
            selecionado = null;
            log.log('cartões restaurados');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Planejamento',
                titulo: 'ResourceSchedule',
                lead: 'A diferença para o <a href="#/planning-timeline">PlanningTimeline</a> é o modelo de '
                    + 'ocupação: lá, <strong>uma barra por intervalo</strong> de datas; aqui, '
                    + '<strong>vários cartões soltos</strong> na mesma célula.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #1 resolvida', 'ok'),
                    badge('+ ResourceScheduleDragDrop', 'info'),
                    badge('152 + 244 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste um cartão do balde "Não alocadas" para um dia de alguém. '
                    + 'Tente soltar de volta na linha <strong>Sem responsável</strong>: ela é só origem, nunca destino.'),
                demo({
                    titulo: 'ResourceSchedule + DragDrop',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {ResourceSchedule, ResourceScheduleDragDrop} from '@sk-tecnologia/dev-kit-ui';

const agenda = new ResourceSchedule({
    onCardSelect: (id) => abrirItem(id),
    onCellClick: (rowId, columnKey) => novoItem(rowId, columnKey)
});

new ResourceScheduleDragDrop({
    getCards: () => cards,
    onCardMove: ({cardId, rowId, columnKey}) =>
        api.alocar(cardId, rowId, columnKey).then(recarregar)
}).connect(agenda);

agenda.mount(el);
agenda.render(rows, columns, cards, {
    capacityByCell: {'t1::2026-11-23': '6h / 8h'}
});
`},
                        {rotulo: 'balde e capacidade', codigo: `
// A 1ª coluna costuma ser o balde de pendentes: mais larga, e sem
// capacidade (é um balde, não um dia de agenda).
const columns = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'alocadas', backlog: true},
    {key: '2026-11-23', topLabel: 'SEG', dayLabel: '23'}
];

// A pseudo-linha "sem responsável" é só ORIGEM de arrasto:
const rows = [
    {id: 'sem', title: 'Sem responsável', dropDisabled: true},
    {id: 't1', title: 'Ana Lima', subtitle: 'Mecânica', badges: ['NR-10']}
];

// A chave da capacidade é "rowId::columnKey" — a mesma do agrupamento
// interno, para o host montar o mapa sem adivinhar.
`}
                    ]
                })
            ),

            secao('Linha que só é origem',
                p('<code>dropDisabled: true</code> faz a linha inteira não receber os atributos '
                    + '<code>data-cell-*</code>. Sem eles, ela simplesmente <strong>nunca casa</strong> no '
                    + '<code>dragover</code> nem no <code>drop</code> — não há um <code>if</code> espalhado pelos '
                    + 'handlers decidindo isso.'),
                lista([
                    'Os cartões dela continuam arrastáveis: é daí que eles saem.',
                    'O fundo âmbar avisa visualmente que ali não se solta nada.',
                    'É assim que o balde "sem responsável" funciona.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new ResourceSchedule(options?)', retorno: 'ResourceSchedule', desc: '—'},
                    {nome: 'agenda.mount(containerEl)', desc: '—'},
                    {nome: 'agenda.render(rows, columns, cards, context?)', desc: '—'},
                    {nome: 'agenda.clearDragOver()', desc: 'Remove o realce de célula-alvo.'},
                    {nome: 'agenda.destroy()', desc: '—'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'onCardSelect', tipo: '(cardId) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onCellClick', tipo: '(rowId, columnKey) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onCardMove', tipo: '({cardId, rowId, columnKey}) =&gt; void', padrao: '—', desc: 'Normalmente ligado pelo <code>ResourceScheduleDragDrop.connect()</code>.'}
                ]),
                sub('row'),
                tabelaApi([
                    {nome: 'id', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'title / subtitle', tipo: 'string', padrao: '—', desc: 'Sem subtítulo, o bloco não é renderizado.'},
                    {nome: 'badges', tipo: 'string[]', padrao: '[]', desc: 'Habilidades, certificações…'},
                    {nome: 'dropDisabled', tipo: 'boolean', padrao: 'false', desc: 'Só origem de arrasto, nunca destino.'}
                ]),
                sub('column'),
                tabelaApi([
                    {nome: 'key', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Entra na chave <code>rowId::key</code>.'},
                    {nome: 'topLabel / dayLabel', tipo: 'string', padrao: '—', desc: '—'},
                    {nome: 'backlog', tipo: 'boolean', padrao: 'false', desc: 'Coluna-balde: mais larga, sem borda e sem capacidade.'},
                    {nome: 'weekend / today', tipo: 'boolean', padrao: 'false', desc: '—'}
                ]),
                sub('card'),
                tabelaApi([
                    {nome: 'id / rowId / columnKey', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: 'Onde ele está agora.'},
                    {nome: 'title', tipo: 'string', padrao: "''", desc: '—'},
                    {nome: 'tag / tagColor', tipo: 'string', padrao: '—', desc: 'Etiqueta curta. A cor vem do <strong>dado</strong>, não do tema.'},
                    {nome: 'subtitle', tipo: 'string', padrao: '—', desc: 'Segunda linha de texto.'},
                    {nome: 'badges', tipo: "Array&lt;{text, variant?: 'danger'|'warning'|'neutral'}&gt;", padrao: '[]', desc: '<code>danger</code> pinta de vermelho.'},
                    {nome: 'overdue / overdueText', tipo: 'boolean / string', padrao: "false / 'Atrasada'", desc: 'Alerta de atraso.'},
                    {nome: 'statusText / statusColor', tipo: 'string', padrao: '—', desc: 'Ponto colorido + rótulo no rodapé do cartão.'},
                    {nome: 'draggable', tipo: 'boolean', padrao: 'true', desc: '—'}
                ]),
                sub('context'),
                tabelaApi([
                    {nome: 'capacityByCell', tipo: 'Record&lt;"rowId::columnKey", string&gt;', padrao: '—', desc: 'Texto livre no canto da célula. Backlog nunca mostra.'},
                    {nome: 'selectedId', tipo: 'string|number', padrao: '—', desc: '—'}
                ])
            ),

            secao('ResourceScheduleDragDrop',
                p('O mais simples do catálogo: não há duração a preservar nem ciclo a validar — só identidade de destino.'),
                tabelaApi([
                    {nome: 'getCards', tipo: '() =&gt; Object[]', padrao: '—', desc: 'Opcional. Com ela, soltar o cartão onde já estava deixa de ser movimento.'},
                    {nome: 'onCardMove', tipo: '({cardId, rowId, columnKey, card}) =&gt; void', padrao: '—', desc: '—'}
                ]),
                tabelaMetodos([
                    {nome: 'dd.moveCard(cardId, rowId, columnKey)', retorno: "{ok, reason?: 'no-card'|'no-change'}", desc: '—'},
                    {nome: 'dd.connect(agenda)', retorno: 'ResourceScheduleDragDrop', desc: 'Assume o <code>onCardMove</code> da agenda.'}
                ]),
                nota('<code>getCards</code> é <strong>novo</strong> no porte. O '
                    + '<a href="#/planning-timeline">PlanningTimelineDragDrop</a> já tinha esse cuidado de não '
                    + 'tratar "soltar no mesmo lugar" como movimento; este não tinha, e gravava à toa.')
            ),

            secao('Notas de porte',
                p('Os handlers inline que chamavam <code>window.ResourceScheduleCtrl</code> viraram delegação no '
                    + 'container — e, com eles, sumiu o <code>window.ResourceScheduleCtrl &&</code> repetido em cada '
                    + 'atributo do markup, que existia só para a tela não quebrar enquanto o controller não existisse.'),
                p('<code>tagColor</code> e <code>statusColor</code> continuam inline porque são cor de <strong>dado</strong>, '
                    + 'vinda do registro, e não do tema — mas agora passam por <code>escapeAttr</code>: iam escapadas '
                    + 'como HTML dentro de <code>style="background:…"</code>, o que não protegia aspas.')
            )
        );
    },

    destruir() {
        if (this._agenda) {
            this._agenda.destroy();
            this._agenda = null;
        }
    }
};
