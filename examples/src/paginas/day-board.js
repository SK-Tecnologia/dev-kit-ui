import {DayBoard, DayBoardDragDrop} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const COLUNAS = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'programadas', backlog: true},
    {key: '2026-11-30', topLabel: 'SEG', dayLabel: '30/11', today: true},
    {key: '2026-12-01', topLabel: 'TER', dayLabel: '01/12'},
    {key: '2026-12-02', topLabel: 'QUA', dayLabel: '02/12'},
    {key: '2026-12-03', topLabel: 'QUI', dayLabel: '03/12'},
    {key: '2026-12-05', topLabel: 'SÁB', dayLabel: '05/12', weekend: true}
];

const RECURSOS = [
    {id: 'ana', nome: 'Ana Lima', area: 'Mecânica', skills: ['Solda'], horas: 8},
    {id: 'bruno', nome: 'Bruno Sá', area: 'Elétrica', skills: ['NR-10'], horas: 8},
    {id: 'carla', nome: 'Carla Reis', area: 'Instrumentação', skills: ['NR-10', 'Calibração'], horas: 6}
];

/** Dados "do host": tarefas com dia, duração e pessoas alocadas. */
const TAREFAS = () => [
    {id: 't1', dia: null, horas: 4, titulo: 'Prensa hidráulica', tag: 'A', cor: '#ef4444', pessoas: [], lider: null},
    {id: 't2', dia: null, horas: 2, titulo: 'Esteira 3', tag: 'M', cor: '#f97316', pessoas: [], lider: null},
    {id: 't3', dia: '2026-11-30', horas: 6, titulo: 'Envasadora', tag: 'A', cor: '#ef4444',
        pessoas: ['ana', 'bruno'], lider: 'ana'},
    {id: 't4', dia: '2026-11-30', horas: 4, titulo: 'Compressor', tag: 'B', cor: '#22c55e', pessoas: ['ana'], lider: 'ana'},
    {id: 't5', dia: '2026-12-01', horas: 3, titulo: 'Painel elétrico', tag: 'M', cor: '#f97316', pessoas: [], lider: null}
];

export default {
    id: 'day-board',
    nome: 'DayBoard',
    grupo: 'Planejamento',
    status: 'portado',
    resumo: 'Quadro "uma coluna por dia" com cartões arrastáveis e uma paleta de recursos que viram chips no cartão.',
    tambemDocumenta: ['DayBoardDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'height:420px;border:1px solid var(--dk-border);border-radius:10px;overflow:hidden'});

        let tarefas = TAREFAS();
        let selecionado = null;

        // Regra de demonstração: carga do recurso no dia = soma das horas das
        // tarefas em que ele está. Passou da jornada, o chip fica vermelho.
        const carga = (pessoa, dia) => tarefas
            .filter((t) => t.dia === dia && t.pessoas.includes(pessoa))
            .reduce((s, t) => s + t.horas, 0);

        const cards = () => tarefas.map((t) => ({
            id: t.id,
            columnKey: t.dia || 'backlog',
            tag: t.tag,
            tagColor: t.cor,
            title: t.id.toUpperCase() + ' · ' + t.titulo,
            subtitle: t.horas + 'h',
            badges: t.dia && t.pessoas.length ? [{text: 'Pronta', variant: 'success'}] : [],
            chips: t.pessoas.map((id) => {
                const r = RECURSOS.find((x) => x.id === id);
                const usado = t.dia ? carga(id, t.dia) : 0;
                return {
                    id,
                    text: r.nome,
                    highlighted: t.lider === id,
                    warning: usado > r.horas ? 'Sobrecarga no dia: ' + usado + 'h de ' + r.horas + 'h' : null
                };
            }),
            chipsEmptyText: t.dia ? 'Arraste pessoas para cá' : 'Defina o dia e arraste pessoas',
            statusText: t.dia ? 'Programada' : 'Aberta',
            statusColor: t.dia ? '#0ea5e9' : '#94a3b8'
        }));

        const resources = () => RECURSOS.map((r) => ({
            id: r.id,
            title: r.nome,
            subtitle: r.area,
            info: carga(r.id, '2026-11-30') + ' / ' + r.horas + 'h',
            badges: r.skills
        }));

        const columns = () => COLUNAS.map((c) => {
            const horas = tarefas.filter((t) => t.dia === c.key).reduce((s, t) => s + t.horas, 0);
            return horas ? {...c, footer: horas + 'h previstas'} : c;
        });

        const quadro = new DayBoard({
            texts: {highlight: 'Tornar líder', highlighted: 'Líder'},
            onCardSelect: (id) => {
                selecionado = selecionado === id ? null : id;
                log.log('onCardSelect("' + id + '")');
                desenhar();
            },
            onChipRemove: ({cardId, chipId}) => {
                const t = tarefas.find((x) => x.id === cardId);
                t.pessoas = t.pessoas.filter((p) => p !== chipId);
                if (t.lider === chipId) {
                    t.lider = t.pessoas[0] || null;
                }
                log.log('onChipRemove → ' + chipId + ' sai de ' + cardId);
                desenhar();
            },
            onChipHighlight: ({cardId, chipId, highlighted}) => {
                tarefas.find((x) => x.id === cardId).lider = highlighted ? null : chipId;
                log.log('onChipHighlight → ' + chipId + ' em ' + cardId + ' (era ' + highlighted + ')');
                desenhar();
            }
        });
        this._quadro = quadro;

        new DayBoardDragDrop({
            getCards: () => quadro.options.cards,
            onCardMove: ({cardId, columnKey, fromColumnKey}) => {
                tarefas.find((x) => x.id === cardId).dia = columnKey === 'backlog' ? null : columnKey;
                log.log('onCardMove → ' + cardId + ': ' + fromColumnKey + ' → ' + columnKey);
                desenhar();
            },
            onResourceDrop: ({resourceId, cardId}) => {
                const t = tarefas.find((x) => x.id === cardId);
                t.pessoas.push(resourceId);
                t.lider = t.lider || resourceId;
                log.log('onResourceDrop → ' + resourceId + ' em ' + cardId);
                desenhar();
            }
        }).connect(quadro);

        function desenhar() {
            Object.assign(quadro.options, {
                columns: columns(),
                cards: cards(),
                resources: knobs.valores.paleta ? resources() : undefined,
                selectedId: selecionado
            });
            quadro.mount(alvo);
        }

        const knobs = controles([
            {chave: 'paleta', rotulo: 'resources (paleta embutida)', tipo: 'bool', valor: true}
        ], () => desenhar());

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});
        btnReset.addEventListener('click', () => {
            tarefas = TAREFAS();
            selecionado = null;
            log.log('dados restaurados');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Planejamento',
                titulo: 'DayBoard',
                lead: 'Kanban com <strong>uma coluna por dia</strong>. Os cartões andam entre colunas; os '
                    + '<strong>recursos</strong> da paleta são soltos <em>dentro</em> do cartão e viram chips — '
                    + 'N recursos por cartão, um deles destacado. Compare com o '
                    + '<a href="#/resource-schedule">ResourceSchedule</a>, que é linhas × colunas com um dono por cartão.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('+ DayBoardDragDrop', 'info'),
                    badge('283 JS + 189 CSS na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste um cartão de "Não programadas" para um dia; depois arraste pessoas da paleta para dentro '
                    + 'dele. A estrela troca o líder, o X tira a pessoa. Ponha a Ana em tarefas demais no mesmo dia '
                    + 'para ver o chip de alerta.'),
                demo({
                    titulo: 'DayBoard + DragDrop',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {DayBoard, DayBoardDragDrop} from '@sk-tecnologia/dev-kit-ui';

const quadro = new DayBoard({
    columns,              // [{key, topLabel, dayLabel, footer?, backlog?, today?, weekend?}]
    cards,                // [{id, columnKey, title, subtitle?, badges?, chips?, ...}]
    resources,            // [{id, title, subtitle?, info?, badges?}] -> paleta
    texts: {highlight: 'Tornar responsável', highlighted: 'Responsável'},
    onCardSelect: (id) => selecionar(id),
    onChipRemove: ({cardId, chipId}) => api.remover(cardId, chipId).then(recarregar),
    onChipHighlight: ({cardId, chipId}) => api.destacar(cardId, chipId).then(recarregar)
});

new DayBoardDragDrop({
    getCards: () => quadro.options.cards,
    onCardMove: ({cardId, columnKey}) => api.mover(cardId, columnKey).then(recarregar),
    onResourceDrop: ({resourceId, cardId}) => api.alocar(resourceId, cardId).then(recarregar)
}).connect(quadro);

quadro.mount(document.getElementById('quadro'));
quadro.mountPalette(document.getElementById('paleta'));   // opcional

function recarregar(dados) {
    Object.assign(quadro.options, {cards: dados.cards, resources: dados.resources});
    quadro.mount(document.getElementById('quadro'));
}
`},
                        {rotulo: 'React', codigo: `
import {DayBoard, useDayBoardDragDrop} from '@sk-tecnologia/dev-kit-ui-react';

const dd = useDayBoardDragDrop({
    getCards: () => cards,
    onCardMove: ({cardId, columnKey}) => mover(cardId, columnKey),
    onResourceDrop: ({resourceId, cardId}) => alocar(resourceId, cardId)
});

<DayBoard columns={dias} cards={cards} resources={recursos} selectedId={sel}
          dragDrop={dd} onCardSelect={setSel}
          onChipRemove={remover} onChipHighlight={destacar} />
`}
                    ]
                })
            ),

            secao('Dois arrastes, dois alvos',
                lista([
                    '<strong>Cartão</strong> → solto em qualquer ponto de uma <strong>coluna</strong> '
                        + '(inclusive sobre outro cartão): <code>onCardMove({cardId, columnKey, fromColumnKey})</code>.',
                    '<strong>Recurso</strong> → solto dentro de um <strong>cartão</strong> com '
                        + '<code>acceptsResources</code> (padrão): <code>onResourceDrop({resourceId, cardId})</code>. '
                        + 'Coluna não é alvo de recurso.',
                    'O tipo do arraste fica guardado na instância (o <code>dataTransfer</code> não é legível no '
                        + '<code>dragover</code>), então cada alvo só realça o que aceita.',
                    'A paleta pode estar embutida (à esquerda) ou em outro container via <code>mountPalette(el)</code> '
                        + '— o arraste funciona igual.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new DayBoard(options?)', retorno: 'DayBoard', desc: '—'},
                    {nome: 'quadro.mount(containerEl)', desc: 'Liga a delegação (uma vez por container) e desenha com as options atuais.'},
                    {nome: 'quadro.mountPalette(el)', desc: 'Desenha a paleta em <code>el</code> em vez de dentro do quadro.'},
                    {nome: 'quadro.clearDragOver()', desc: 'Remove o realce de coluna/cartão-alvo.'},
                    {nome: 'quadro.destroy()', desc: 'Solta os listeners.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'columns', tipo: 'DayBoardColumn[]', padrao: '[]', desc: '<code>{key, topLabel, dayLabel, footer, backlog, weekend, today, emptyText}</code>'},
                    {nome: 'cards', tipo: 'DayBoardCard[]', padrao: '[]', desc: '<code>{id, columnKey, tag, tagColor, title, subtitle, badges, chips, chipsEmptyText, statusText, statusColor, draggable, acceptsResources}</code>'},
                    {nome: 'resources', tipo: 'DayBoardResource[]', padrao: '—', desc: 'Paleta. <code>{id, title, subtitle, info, badges, draggable}</code>. Sem array, não há paleta.'},
                    {nome: 'selectedId', tipo: 'string|number', padrao: '—', desc: 'Cartão destacado.'},
                    {nome: 'texts', tipo: 'DayBoardTexts', padrao: 'português', desc: '<code>emptyColumn, emptyBacklog, emptyChips, emptyResources, highlight, highlighted, removeChip</code>'},
                    {nome: 'onCardSelect', tipo: '(cardId) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onCardMove', tipo: '({cardId, columnKey, fromColumnKey}) =&gt; void', padrao: '—', desc: 'Normalmente ligado pelo <code>DayBoardDragDrop.connect()</code>.'},
                    {nome: 'onResourceDrop', tipo: '({resourceId, cardId}) =&gt; void', padrao: '—', desc: 'Idem.'},
                    {nome: 'onChipRemove', tipo: '({cardId, chipId}) =&gt; void', padrao: '—', desc: 'Sem ela, o X do chip não aparece.'},
                    {nome: 'onChipHighlight', tipo: '({cardId, chipId, highlighted}) =&gt; void', padrao: '—', desc: 'Sem ela, a estrela não é botão. <code>highlighted</code> é o estado atual.'}
                ]),
                sub('chip'),
                tabelaApi([
                    {nome: 'id / text', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'O id costuma ser o do recurso alocado.'},
                    {nome: 'highlighted', tipo: 'boolean', padrao: 'false', desc: 'Estrela cheia, fundo da marca.'},
                    {nome: 'warning', tipo: 'string', padrao: '—', desc: 'Pinta o chip de vermelho e vira tooltip (<code>data-dk-tooltip</code>).'},
                    {nome: 'removable', tipo: 'boolean', padrao: 'true', desc: '—'}
                ])
            ),

            secao('DayBoardDragDrop',
                tabelaApi([
                    {nome: 'getCards', tipo: '() =&gt; Object[]', padrao: '—', desc: 'Opcional. Com ela: mesma coluna é <code>no-change</code>, recurso que já é chip é <code>duplicate</code>.'},
                    {nome: 'onCardMove', tipo: '({cardId, columnKey, fromColumnKey, card}) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onResourceDrop', tipo: '({resourceId, cardId, card}) =&gt; void', padrao: '—', desc: '—'}
                ]),
                tabelaMetodos([
                    {nome: 'dd.moveCard(cardId, columnKey)', retorno: "{ok, reason?: 'no-card'|'no-change'}", desc: '—'},
                    {nome: 'dd.dropResource(resourceId, cardId)', retorno: "{ok, reason?: 'no-resource'|'no-card'|'not-accepted'|'duplicate'}", desc: '—'},
                    {nome: 'dd.connect(quadro)', retorno: 'DayBoardDragDrop', desc: 'Assume <code>onCardMove</code> e <code>onResourceDrop</code>.'}
                ]),
                nota('A origem gravava e recarregava a tela ao soltar o cartão na própria coluna ou ao soltar um '
                    + 'técnico que já estava na OS; com <code>getCards</code> esses dois casos não chegam ao host.')
            ),

            secao('Notas de porte',
                p('Portado de <code>SkQuadroDiario</code> + <code>SkQuadroDiarioDragDrop</code>. Os '
                    + '<code>ondragstart</code>/<code>ondrop</code>/<code>onclick</code> inline que chamavam '
                    + '<code>window.SkQuadroDiarioCtrl</code> viraram delegação no container; os textos fixos '
                    + '("Nenhuma OS pendente", "Arraste técnicos para cá", "Responsável") viraram <code>texts</code>.'),
                p('<code>tagColor</code> e <code>statusColor</code> continuam inline (cor de <strong>dado</strong>), '
                    + 'mas passam por <code>escapeAttr</code>.')
            )
        );
    },

    destruir() {
        if (this._quadro) {
            this._quadro.destroy();
            this._quadro = null;
        }
    }
};
