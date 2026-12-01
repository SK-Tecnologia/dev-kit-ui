import {FilterPanel, SearchModal} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const TECNICOS = [
    {code: 7, description: 'Ana Lima'},
    {code: 8, description: 'Bruno Sá'},
    {code: 9, description: 'Carla Reis'}
];

const SECOES = [
    {
        title: 'Identificação',
        fields: [
            {field: 'numero', label: 'Número da OS', type: 'number'},
            {field: 'titulo', label: 'Título contém'},
            {field: 'situacao', label: 'Situação', type: 'list', required: true,
                options: [
                    {value: 'A', label: 'Aberta'},
                    {value: 'F', label: 'Fechada'},
                    {value: 'C', label: 'Cancelada'}
                ]}
        ]
    },
    {
        title: 'Período',
        fields: [
            {field: 'dtAbertura', label: 'Abertura', type: 'period'},
            {field: 'dtPrevista', label: 'Prevista para', type: 'date'}
        ]
    },
    {
        title: 'Responsável',
        fields: [
            {field: 'tecnico', label: 'Técnico', type: 'lookup',
                search: (term) => Promise.resolve(TECNICOS.filter(
                    (t) => !term || t.description.toLowerCase().includes(String(term).toLowerCase())
                ))}
        ]
    }
];

export default {
    id: 'filter-panel',
    nome: 'FilterPanel',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Painel lateral colapsável "Filtros rápidos", dirigido por configuração.',

    render() {
        const log = consoleEventos();
        const modal = new SearchModal();
        this._modal = modal;

        const painel = h('div', {
            style: 'width:320px;height:420px;border:1px solid var(--dk-border);'
                + 'border-radius:12px;overflow:hidden'
        });

        const filtros = new FilterPanel({
            sections: SECOES,
            searchModal: modal,
            initialValues: {situacao: 'A'},
            onApply: (values) => log.log('onApply(' + JSON.stringify(values) + ')'),
            footerButtons: [
                {label: 'Nova OS', icon: 'plus', onClick: () => log.log('footerButtons[0].onClick()')}
            ]
        });
        this._filtros = filtros;
        filtros.mount(painel);

        const btnValores = h('button.doc-chip', {type: 'button', texto: 'getValues()'});
        btnValores.addEventListener('click', () => log.log('getValues() → ' + JSON.stringify(filtros.getValues())));

        const btnLimpar = h('button.doc-chip', {type: 'button', texto: 'clear()'});
        btnLimpar.addEventListener('click', () => {
            filtros.clear();
            log.log('clear()');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'FilterPanel',
                lead: 'Painel dirigido por configuração: seções × campos, com accordion de seção única, "Aplicar" fixo no '
                    + 'topo e botões de rodapé fixos embaixo.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('6 tipos de campo'),
                    badge('amarras #1 e #3 resolvidas', 'ok'),
                    badge('341 + 193 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Abra outra seção: a anterior fecha. O que você digitou sobrevive. '
                    + 'Clique na lupa de <strong>Técnico</strong> para ver o lookup integrado ao '
                    + '<a href="#/search-modal">SearchModal</a>.'),
                demo({
                    titulo: 'FilterPanel',
                    xadrez: true,
                    conteudo: painel,
                    acoes: [btnValores, btnLimpar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {FilterPanel, SearchModal} from '@sk-tecnologia/dev-kit-ui';

// Uma instância de lookup compartilhada com o resto da tela.
const lookup = new SearchModal();

const filtros = new FilterPanel({
    sections: [{
        title: 'Identificação',
        fields: [
            {field: 'numero', label: 'Número', type: 'number'},
            {field: 'situacao', label: 'Situação', type: 'list',
             options: [{value: 'A', label: 'Aberta'}]}
        ]
    }, {
        title: 'Período',
        fields: [{field: 'dtAbertura', label: 'Abertura', type: 'period'}]
    }],
    searchModal: lookup,
    initialValues: {situacao: 'A'},
    onApply: (values) => recarregar(values),
    footerButtons: [{label: 'Nova OS', icon: 'plus', onClick: () => novo()}],
    texts: {apply: 'Aplicar'}          // textos exibidos são sobrescrevíveis
});

filtros.mount(document.getElementById('aside'));

filtros.getValues();   // lê o DOM agora, inclusive o que ainda não foi aplicado
filtros.clear();
`},
                        {rotulo: 'campo lookup', codigo: `
// O contrato do lookup: uma função que recebe o termo e devolve
// {code, description}[] (ou {items: [...]}), direto ou por Promise.
// Traduzir o formato do backend é trabalho do host.
{
    field: 'tecnico',
    label: 'Técnico',
    type: 'lookup',
    search: async (term) => {
        const resposta = await api.buscarTecnicos(term);
        return resposta.map((t) => ({code: t.cod, description: t.nome}));
    }
}

// getValues() devolve os DOIS lados:
// {tecnico: '7', tecnicoDescription: 'Ana Lima'}
`}
                    ]
                })
            ),

            secao('Tipos de campo',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'tipo'}),
                            h('th', {texto: 'widget'}),
                            h('th', {texto: 'chave(s) em getValues()'})
                        )),
                        h('tbody', ...[
                            ['text', 'input de texto (default)', '<code>field</code>'],
                            ['number', 'input[type=number]', '<code>field</code>'],
                            ['list', 'select com "Todos" na frente, via <a href="#/custom-select">CustomSelect</a>', '<code>field</code>'],
                            ['date', 'campo com calendário, via <a href="#/date-picker">DatePicker</a>', '<code>field</code>'],
                            ['period', '<strong>dois</strong> campos de data lado a lado', '<code>&lt;field&gt;Start</code> e <code>&lt;field&gt;End</code>'],
                            ['lookup', 'lupa + código + descrição, via <a href="#/search-modal">SearchModal</a>', '<code>field</code> e <code>&lt;field&gt;Description</code>']
                        ].map(([t, w, k]) => h('tr',
                            h('td.doc-tabela-nome', {texto: t}),
                            h('td', {html: w}),
                            h('td', {html: k})
                        )))
                    )
                ),
                nota('<code>required: true</code> apenas marca o rótulo com asterisco — o componente <strong>não valida</strong>. '
                    + 'Quem decide o que fazer com campo vazio é quem recebe o <code>onApply</code>.')
            ),

            secao('Como o estado funciona',
                p('O componente <strong>não</strong> guarda o que está sendo digitado a cada tecla: '
                    + '<code>getValues()</code> sempre lê o DOM atual, via <code>[data-field]</code>. O cache interno existe '
                    + 'só para <em>sobreviver</em> a um re-render próprio — toggle de seção, <code>clear()</code>, '
                    + 'escolha no lookup —, capturando o DOM antes de redesenhar.'),
                lista([
                    '<strong>Accordion de seção única:</strong> abrir uma fecha as demais. Clicar na aberta fecha todas.',
                    '<strong>"Aplicar" é fixo no topo</strong>, fora da área com scroll — por flexbox, não por <code>position: sticky</code>.',
                    '<strong>Só o botão dispara.</strong> Digitar não chama <code>onApply</code>.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new FilterPanel(options?)', retorno: 'FilterPanel', desc: '—'},
                    {nome: 'filtros.mount(containerEl)', desc: 'Renderiza e aplica CustomSelect e DatePicker nos campos.'},
                    {nome: 'filtros.getValues()', retorno: 'Object', desc: 'Lê o DOM agora — reflete digitação em andamento, aplicada ou não.'},
                    {nome: 'filtros.clear()', desc: 'Zera todos os campos, inclusive os dois lados de um período.'},
                    {nome: 'filtros.openSection(index)', desc: '<code>-1</code> fecha todas.'},
                    {nome: 'filtros.destroy()', desc: 'Solta listeners, date picker e debounce pendente.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'sections', tipo: 'Array&lt;{title, fields}&gt;', padrao: '[]', desc: 'A configuração que dirige todo o painel. Cada campo: <code>{field, label, type, options, required, search}</code>.'},
                    {nome: 'initialValues', tipo: 'Object', padrao: '{}', desc: 'Seed por <code>field</code>.'},
                    {nome: 'onApply', tipo: '(values) =&gt; void', padrao: '—', desc: 'Só no clique em "Aplicar".'},
                    {nome: 'footerButtons', tipo: 'Array&lt;{label, icon, onClick}&gt;', padrao: '[]', desc: 'Fixos embaixo. Sem nenhum, o rodapé não é renderizado.'},
                    {nome: 'searchModal', tipo: 'SearchModal', padrao: '—', desc: 'Instância compartilhada com o resto da tela. Obrigatória se houver campo <code>lookup</code>.'},
                    {nome: 'defaultOpenSection', tipo: 'number', padrao: '0', desc: 'Índice da seção que começa aberta.'},
                    {nome: 'texts', tipo: 'Object', padrao: '—', desc: 'Textos exibidos: <code>apply</code>, <code>all</code>, <code>periodStart</code>, <code>periodEnd</code>, <code>search</code>, <code>searchTitle</code>, <code>codePlaceholder</code>, <code>descriptionPlaceholder</code>, <code>datePlaceholder</code>, <code>openCalendar</code>.'}
                ])
            ),

            secao('Notas de porte',
                nota('<strong>Bug corrigido.</strong> A descrição de um campo de pesquisa era perdida a cada '
                    + 're-render interno: <code>_capturarValores()</code> só lê <code>[data-field]</code>, e o input de '
                    + 'descrição não tinha esse atributo. Abrir a lupa de um campo — o que re-renderiza — apagava a '
                    + 'descrição já escolhida nos <em>outros</em> campos de pesquisa, deixando o código sem o rótulo ao '
                    + 'lado. Agora o input carrega <code>data-field="&lt;field&gt;Description"</code> e sobrevive ao ciclo.',
                    {tipo: 'aviso', rotulo: 'Bug da origem'}),
                p('<strong>Amarra #1:</strong> <code>window.CustomSelect</code>, <code>window.DatePicker</code> e '
                    + '<code>window.SearchModal</code> viraram imports. Com isso sumiu o <code>if (window.DatePicker)</code> '
                    + 'que silenciosamente deixava o campo de data sem calendário quando a tela esquecia de carregar o script.'),
                p('<strong>Amarra #3:</strong> <code>.form-input</code>, <code>.form-label</code>, <code>.input-cal-wrap</code>, '
                    + '<code>.btn-cal</code> e a família <code>.mms-lookup-*</code> moravam no CSS da <em>tela</em>. '
                    + 'Agora vêm do pacote ou do próprio componente.'),
                p('<strong>API em inglês e lookup genérico:</strong> <code>pesquisaLookup</code> virou <code>searchModal</code> e '
                    + '<code>pesquisarFn</code> virou <code>search</code>, que devolve <code>{code, description}[]</code> — o formato '
                    + '<code>{itens: [{codigo, descricao}]}</code> do backend agora é traduzido pelo host.'),
                p('Os eventos passaram a ser delegados no container — antes era um <code>addEventListener</code> por botão, '
                    + 'religado a cada <code>_render()</code>, e <code>_render()</code> roda a cada toggle de seção.')
            )
        );
    },

    destruir() {
        if (this._filtros) {
            this._filtros.destroy();
            this._filtros = null;
        }
        if (this._modal) {
            this._modal.destroy();
            this._modal = null;
        }
    }
};
