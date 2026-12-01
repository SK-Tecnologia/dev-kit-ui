import {DynamicPanel} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista, codigo
} from '../ui.js';

/** Layout no formato do FieldLayoutEditor: abas × campos, com order/visible/group. */
const LAYOUT = {
    tabs: [
        {id: 'main', title: 'Principal', order: 1, icon: 'file-text', fields: [
            {field: 'number', label: 'Número', type: 'integer', group: 'Identificação', order: 1, readOnly: true},
            {field: 'title', label: 'Título', group: 'Identificação', order: 2, required: true},
            {field: 'priority', label: 'Prioridade', type: 'list', group: 'Classificação', order: 3, options: [
                {value: 'A', label: 'Alta'}, {value: 'M', label: 'Média'}, {value: 'B', label: 'Baixa'}
            ]},
            {field: 'equipment', label: 'Equipamento', type: 'lookup', group: 'Classificação', order: 4},
            {field: 'internalCode', label: 'Código interno', order: 5, visible: false}
        ]},
        {id: 'schedule', title: 'Programação', order: 2, icon: 'calendar', fields: [
            {field: 'plannedAt', label: 'Prevista para', type: 'datetime', order: 1},
            {field: 'owner', label: 'Responsável', order: 2, defaultValue: 'Equipe A'}
        ]},
        {id: 'execution', title: 'Execução', order: 3, icon: 'check-circle', fields: [
            {field: 'startedAt', label: 'Início', type: 'date', order: 1},
            {field: 'cost', label: 'Custo', type: 'decimal', order: 2},
            {field: 'notes', label: 'Observação', type: 'textarea', order: 3}
        ]}
    ]
};

const atraso = (ms) => new Promise((r) => setTimeout(r, ms));

export default {
    id: 'dynamic-panel',
    nome: 'DynamicPanel',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Abas × grupos × campos a partir de um layout — uma aba por vez ou várias juntas.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        const data = {number: '', title: 'Troca de rolamento', priority: 'A', equipment: '101',
            equipmentDescription: 'Prensa hidráulica 200t'};
        let falhar = false;

        const painel = new DynamicPanel({
            layout: LAYOUT,
            mode: 'tabs',
            data,
            lookupFields: ['equipment'],
            placeholders: {number: 'Gerado automaticamente ao salvar'},
            onTabChange: (id) => log.log('onTabChange("' + id + '")'),
            onFieldChange: (field, value) => log.log('onFieldChange("' + field + '", ' + JSON.stringify(value) + ')'),
            onLookupOpen: (field) => log.log('onLookupOpen("' + field + '")'),
            onLoad: (l) => log.log('onLoad → ' + l.tabs.length + ' abas'),
            onLoadError: (e) => log.log('onLoadError → ' + e.message)
        });
        this._painel = painel;

        const knobs = controles([
            {chave: 'mode', rotulo: 'mode', tipo: 'lista', valor: 'tabs', opcoes: ['tabs', 'sections']},
            {chave: 'collapsible', rotulo: 'collapsible', tipo: 'bool', valor: true},
            {chave: 'soDuas', rotulo: "visibleTabs: ['schedule', 'execution']", tipo: 'bool', valor: false},
            {chave: 'remoto', rotulo: 'via load() (800 ms)', tipo: 'bool', valor: false},
            {chave: 'falhar', rotulo: 'load() falha', tipo: 'bool', valor: false}
        ], (v) => {
            falhar = v.falhar;
            painel.options.mode = v.mode;
            painel.options.collapsible = v.collapsible;
            painel.options.visibleTabs = v.soDuas ? ['schedule', 'execution'] : undefined;
            if (v.remoto) {
                painel.options.layout = undefined;
                painel.options.load = () => atraso(800).then(() => {
                    if (falhar) {
                        throw new Error('servidor indisponível');
                    }
                    return LAYOUT;
                });
                painel.reload();
            } else {
                painel.options.layout = LAYOUT;
                painel.options.load = undefined;
                painel.mount(alvo);
            }
        });

        const btnValores = h('button.doc-chip', {type: 'button', texto: 'getValues()'});
        btnValores.addEventListener('click', () => log.log('getValues() → ' + JSON.stringify(painel.getValues())));
        const btnAba = h('button.doc-chip', {type: 'button', texto: "setActiveTab('execution')"});
        btnAba.addEventListener('click', () => log.log('setActiveTab → ' + painel.setActiveTab('execution')));
        const btnReload = h('button.doc-chip', {type: 'button', texto: 'reload()'});
        btnReload.addEventListener('click', () => painel.reload());

        painel.mount(alvo);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'DynamicPanel',
                lead: 'Recebe um layout de abas × campos — o mesmo formato que o FieldLayoutEditor edita — e monta o '
                    + 'painel: barra de abas e seções recolhíveis, ou várias abas lado a lado. Os campos são do '
                    + '<a href="#/dynamic-fields">DynamicFields</a>.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('2 modos'),
                    badge('287 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Troque de aba, recolha seções e altere campos. Ligue <strong>via load()</strong> para ver o estado '
                    + 'de carregamento e, com <strong>load() falha</strong>, o erro com "Tentar novamente".'),
                demo({
                    titulo: 'DynamicPanel',
                    xadrez: true,
                    conteudo: alvo,
                    acoes: [btnValores, btnAba, btnReload],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {DynamicPanel} from '@sk-tecnologia/dev-kit-ui';

const painel = new DynamicPanel({
    layout,                    // {tabs: [{id, title, order, visible, icon, fields: [...]}]}
    mode: 'tabs',              // ou 'sections'
    data,                      // mutado no lugar
    lookupFields: ['equipment'],
    onTabChange: (id) => {},
    onFieldChange: (field, value) => marcarSujo()
});
painel.mount(document.getElementById('painel'));

painel.setActiveTab('execution');
painel.getValues();            // todas as abas exibidas
`},
                        {rotulo: 'load()', codigo: `
// Sem layout pronto: o host entrega uma função que devolve Promise.
const painel = new DynamicPanel({
    load: () => api.lerLayout(telaId),
    mode: 'sections',
    visibleTabs: ['main', 'schedule', 'execution'],
    onLoadError: (e) => toast.error(e.message)
});
painel.mount(el);
painel.reload();               // chama load() de novo
`},
                        {rotulo: 'React', codigo: `
import {DynamicPanel} from '@sk-tecnologia/dev-kit-ui-react';

const painel = useRef(null);
<DynamicPanel ref={painel} layout={layout} data={registro}
              onTabChange={setAba} onFieldChange={() => setSujo(true)} />
painel.current.setActiveTab('execution');
`},
                        {rotulo: 'funções puras', codigo: `
import {normalizeLayout, groupFields} from '@sk-tecnologia/dev-kit-ui';

const {tabs, fields} = normalizeLayout(layout); // ordena, tira ocultos, normaliza flags
groupFields(tabs[0].fields);                    // [{title, fields}] — o groups do DynamicFields
`}
                    ]
                })
            ),

            secao('Modos',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'mode'}), h('th', {texto: 'o que desenha'}), h('th', {texto: 'na origem'})
                        )),
                        h('tbody', ...[
                            ["'tabs' (default)", 'Barra de abas, uma aba por vez; cada <code>group</code> vira uma seção recolhível.',
                                "<code>modoExibicao: 'cartoes'</code> — estado no controller Angular, HTML no ng-repeat da tela."],
                            ["'sections'", 'Sem barra; as abas de <code>visibleTabs</code> aparecem juntas, cada uma num bloco; os grupos viram subtítulos.',
                                "<code>modoExibicao: 'abas-fixas'</code> — <code>aba(codigo)</code>/<code>grupos(codigo)</code> e a tela montava o HTML."]
                        ].map(([m, d, o]) => h('tr',
                            h('td.doc-tabela-nome', {texto: m}), h('td', {html: d}), h('td', {html: o})
                        )))
                    )
                ),
                nota('<code>collapsible: false</code> desliga o recolher nos dois modos — no modo <code>\'sections\'</code> '
                    + 'é o equivalente exato dos blocos fixos da origem.')
            ),

            secao('Layout',
                p('O formato é o do <a href="#/field-layout-editor">FieldLayoutEditor</a>: o que ele salva, o painel exibe.'),
                lista([
                    'Abas e campos com <code>visible: false</code> não aparecem.',
                    'Ordenação por <code>order</code>; quem não tem vai para o fim, na ordem original.',
                    '<code>required</code>/<code>readOnly</code> aceitam boolean, <code>\'true\'</code>, <code>\'S\'</code>/<code>\'Y\'</code> e 1.',
                    '<code>defaultValue</code> entra em <code>data</code> só onde o campo ainda é <code>undefined</code>.',
                    '<code>type</code> e <code>options</code> passam direto ao DynamicFields (default <code>\'text\'</code>).'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new DynamicPanel(options?)', retorno: 'DynamicPanel', desc: '—'},
                    {nome: 'painel.mount(containerEl)', desc: 'Renderiza (chama <code>load()</code> na primeira vez, se não houver <code>layout</code>). Idempotente.'},
                    {nome: 'painel.setActiveTab(id)', retorno: 'boolean', desc: 'Troca a aba e avisa <code>onTabChange</code>. Id inexistente é ignorado.'},
                    {nome: 'painel.getActiveTab()', retorno: 'string | null', desc: '—'},
                    {nome: 'painel.getTabs()', retorno: 'Tab[]', desc: 'Abas exibidas, normalizadas.'},
                    {nome: 'painel.getTab(id) / getGroups(id)', retorno: 'Tab | null / Group[]', desc: 'Consulta ao layout (eram <code>aba()</code>/<code>grupos()</code>).'},
                    {nome: 'painel.toggleSection(key, collapsed?)', desc: "Chave: id da aba em <code>'sections'</code>; <code>&lt;aba&gt;::&lt;grupo&gt;</code> em <code>'tabs'</code>."},
                    {nome: 'painel.getValues()', retorno: 'Object', desc: 'Campos de todas as abas exibidas: <code>data</code> + DOM dos blocos desenhados.'},
                    {nome: 'painel.reload()', retorno: 'Promise', desc: 'Chama <code>load()</code> de novo (ou redesenha o <code>layout</code>).'},
                    {nome: 'painel.destroy()', desc: 'Solta listeners e os DynamicFields; ignora carga pendente.'},
                    {nome: 'normalizeLayout(layout)', retorno: '{tabs, fields}', desc: 'Função pura (era <code>processarAbas</code>).'},
                    {nome: 'groupFields(fields)', retorno: 'Array&lt;{title, fields}&gt;', desc: 'Função pura (era <code>agruparCampos</code>).'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'layout', tipo: '{tabs} | Tab[]', padrao: '—', desc: 'Tem precedência sobre <code>load</code>.'},
                    {nome: 'load', tipo: '() =&gt; Promise&lt;layout&gt;', padrao: '—', desc: 'Carregamento assíncrono.'},
                    {nome: 'mode', tipo: "'tabs' | 'sections'", padrao: "'tabs'", desc: '—'},
                    {nome: 'activeTab', tipo: 'string', padrao: 'primeira', desc: 'Aba inicial; mudar a opção e chamar <code>mount()</code> troca.'},
                    {nome: 'visibleTabs', tipo: 'string[]', padrao: 'todas', desc: 'Quais abas exibir, nesta ordem.'},
                    {nome: 'collapsible', tipo: 'boolean', padrao: 'true', desc: 'Seções recolhíveis.'},
                    {nome: 'data', tipo: 'Object', padrao: '{}', desc: '<strong>Mutado no lugar</strong>, compartilhado entre as abas.'},
                    {nome: 'lookupFields, descriptionField, placeholders, idPrefix', tipo: '—', padrao: '—', desc: 'Repasse ao DynamicFields.'},
                    {nome: 'emptyText', tipo: 'string', padrao: '—', desc: 'Aba sem campos.'},
                    {nome: 'texts', tipo: 'Object', padrao: '—', desc: '<code>loading</code>, <code>loadError</code>, <code>retry</code>, <code>noTabs</code>, <code>untitledTab</code> + os do DynamicFields.'},
                    {nome: 'onTabChange', tipo: '(id, tab) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onFieldChange / onLookupOpen', tipo: '—', padrao: '—', desc: 'Do DynamicFields.'},
                    {nome: 'onLoad / onLoadError', tipo: '(layout) / (error)', padrao: '—', desc: 'Só com <code>load</code>.'}
                ])
            ),

            secao('Notas de porte',
                p('Na origem o componente <strong>carregava</strong> de <code>XxxControllerSP.renderizarTela</code> '
                    + '(tabelas de layout de tela do ERP) e não desenhava nada: no modo <code>cartoes</code> preenchia o '
                    + 'estado de um controller Angular, no <code>abas-fixas</code> devolvia dados para a tela montar o HTML.'),
                p('Agora o host entrega o layout pronto (ou um <code>load()</code>), e o componente desenha nos dois modos. '
                    + '<code>DomWidgetSync</code>, <code>seletorPainel</code> e o resolvedor de ícones por título saíram — '
                    + 'o ícone vem em <code>tab.icon</code>.'),
                nota('<code>processarAbas</code> reescrevia <code>campo.somenteLeitura</code> no objeto recebido. '
                    + '<code>normalizeLayout</code> não muta a entrada.'),
                codigo(`
// Adaptador do host (fora do core) para o formato antigo:
const layout = {tabs: tela.abas.map((a) => ({
    id: a.codigo, title: a.titulo,
    fields: a.campos.map((c) => ({field: c.nomeCampo, label: c.rotulo, order: c.ordem,
        group: c.grupo, readOnly: c.somenteLeitura || c.protegido}))
}))};
`)
            )
        );
    },

    destruir() {
        if (this._painel) {
            this._painel.destroy();
            this._painel = null;
        }
    }
};
