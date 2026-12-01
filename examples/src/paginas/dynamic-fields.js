import {DynamicFields, SearchModal} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista, codigo
} from '../ui.js';

const EQUIPAMENTOS = [
    {code: 101, description: 'Prensa hidráulica 200t'},
    {code: 102, description: 'Esteira transportadora'},
    {code: 103, description: 'Envasadora rotativa'}
];

/** Configuração já no formato do componente: grupos × campos. */
const GRUPOS = [
    {
        title: 'Identificação',
        fields: [
            {field: 'number', label: 'Número', type: 'integer', readOnly: true},
            {field: 'title', label: 'Título', required: true},
            {field: 'priority', label: 'Prioridade', type: 'list', options: [
                {value: 'A', label: 'Alta'},
                {value: 'M', label: 'Média'},
                {value: 'B', label: 'Baixa'}
            ]}
        ]
    },
    {
        title: 'Prazos e custo',
        fields: [
            {field: 'openedAt', label: 'Abertura', type: 'date'},
            {field: 'dueAt', label: 'Prevista para', type: 'datetime'},
            {field: 'startTime', label: 'Hora de início', type: 'time'},
            {field: 'cost', label: 'Custo estimado', type: 'decimal'},
            {field: 'urgent', label: 'Urgente', type: 'boolean', trueValue: 'S', falseValue: 'N'}
        ]
    },
    {
        title: 'Vínculos',
        fields: [
            {field: 'equipment', label: 'Equipamento', type: 'lookup'},
            {field: 'plan', label: 'Plano', type: 'lookup'}
        ]
    },
    {
        fields: [
            {field: 'notes', label: 'Observação', type: 'textarea'}
        ]
    }
];

export default {
    id: 'dynamic-fields',
    nome: 'DynamicFields',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Monta grupos de campos a partir de configuração — um widget por tipo.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        const modal = new SearchModal();
        this._modal = modal;

        // MUTADO no lugar: é o contrato do componente.
        const data = {
            number: '',
            title: 'Troca de rolamento',
            priority: 'A',
            openedAt: '2026-11-24T08:08:42',
            cost: '150.5',
            urgent: 'S',
            equipment: '101',
            equipmentDescription: 'Prensa hidráulica 200t'
        };

        const campos = new DynamicFields({
            groups: GRUPOS,
            data,
            lookupFields: ['equipment'],
            // autocomplete na descrição: a mesma busca que a lupa usaria
            lookupSearch: {equipment: (term) => {
                log.log('lookupSearch.equipment("' + term + '")');
                const t = term.toLowerCase();
                return EQUIPAMENTOS.filter((e) => String(e.code) === t || e.description.toLowerCase().includes(t));
            }},
            placeholders: {number: 'Gerado automaticamente ao salvar'},
            onFieldChange: (field, value) =>
                log.log('onFieldChange("' + field + '", ' + JSON.stringify(value) + ')'),
            onLookupOpen: (field, extra) => {
                log.log('onLookupOpen("' + field + '", ' + JSON.stringify(extra) + ')');
                modal.open({
                    title: 'Pesquisa: Equipamento',
                    items: EQUIPAMENTOS,
                    term: extra && extra.term,
                    onSelect: ({code, description}) => {
                        data[field] = String(code);
                        data[field + 'Description'] = description;
                        log.log('→ escolheu ' + code + ' — ' + description);
                        campos.mount(alvo);
                    }
                });
            }
        });
        this._campos = campos;

        const knobs = controles([
            {chave: 'comHora', rotulo: "openedAt como 'datetime'", tipo: 'bool', valor: false},
            {chave: 'lupaPlano', rotulo: 'lupa também em plan', tipo: 'bool', valor: false}
        ], (v) => {
            campos.options.groups = GRUPOS.map((g) => Object.assign({}, g, {
                fields: g.fields.map((f) => (f.field === 'openedAt'
                    ? Object.assign({}, f, {type: v.comHora ? 'datetime' : 'date'})
                    : f))
            }));
            campos.options.lookupFields = v.lupaPlano ? ['equipment', 'plan'] : ['equipment'];
            campos.mount(alvo);
        });

        const btnValores = h('button.doc-chip', {type: 'button', texto: 'getValues()'});
        btnValores.addEventListener('click', () => log.log('getValues() → ' + JSON.stringify(campos.getValues())));

        const btnDados = h('button.doc-chip', {type: 'button', texto: 'data (objeto mutado)'});
        btnDados.addEventListener('click', () => log.log('data → ' + JSON.stringify(data)));

        campos.mount(alvo);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'DynamicFields',
                lead: 'Recebe uma configuração de grupos × campos — normalmente vinda do dicionário de dados — e monta '
                    + 'o widget certo para cada tipo, já ligado ao calendário e ao select estilizado.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #3 resolvida', 'ok'),
                    badge('8 tipos de campo'),
                    badge('219 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Altere um campo e veja o console: o objeto <code>data</code> é mutado no lugar. '
                    + 'Clique na lupa de <strong>Equipamento</strong> — a de <strong>Plano</strong> está desabilitada '
                    + 'de propósito, com o tooltip explicando.'),
                demo({
                    titulo: 'DynamicFields',
                    xadrez: true,
                    conteudo: alvo,
                    acoes: [btnValores, btnDados],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {DynamicFields} from '@sk-tecnologia/dev-kit-ui';

const data = await api.carregarCabecalho(id);

const campos = new DynamicFields({
    groups,                                // já no formato do componente
    data,                                  // mutado no lugar
    lookupFields: ['equipment'],           // quem tem busca de verdade
    placeholders: {number: 'Gerado ao salvar'},
    onFieldChange: (field, value) => marcarSujo(),
    onLookupOpen: (field) => abrirPesquisa(field)
});

campos.mount(document.getElementById('cabecalho'));

campos.getValues();  // lê o DOM agora, inclusive o não commitado
`},
                        {rotulo: 'dicionário do ERP', codigo: `
// O core não conhece o dicionário de dados. O adaptador do host traduz:
const TIPOS = {PESQUISA: 'lookup', LISTA: 'list', INTEIRO: 'integer', FLOAT: 'decimal',
    DECIMAL: 'decimal', CLOB: 'textarea', CAIXA_TEXTO: 'textarea', CHECKBOX: 'boolean',
    DATA: 'date', DATA_HORA: 'datetime', HORA: 'time'};

const groups = tela.grupos.map((g) => ({
    title: g.titulo,
    fields: g.campos.map((c) => ({
        field: c.nomeCampo, label: c.rotulo, type: TIPOS[c.tipo] || 'text',
        readOnly: c.somenteLeitura, required: c.obrigatorio,
        options: (c.opcoesCombo || []).map((o) => ({value: o.valor, label: o.descricao}))
    }))
}));

new DynamicFields({
    groups,
    // convenção COD<X> -> DESCR<X> do dicionário:
    descriptionField: (f) => (/^COD./.test(f) ? 'DESCR' + f.slice(3) : null)
});
`},
                        {rotulo: 'funções puras', codigo: `
// Quem já monta o HTML por fora continua podendo:
import {renderDynamicFields, wireDynamicFields} from '@sk-tecnologia/dev-kit-ui';

container.innerHTML =
    '<form class="meu-form">' + renderDynamicFields(groups, data, opts) + '</form>';

wireDynamicFields(container, data, {onFieldChange, onLookupOpen});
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
                            h('th', {texto: 'observação'})
                        )),
                        h('tbody', ...[
                            ["'text' (default)", 'input de texto', 'tipo desconhecido também cai aqui'],
                            ["'integer'", 'input[type=number]', 'sem <code>step</code>'],
                            ["'decimal'", 'input[type=number]', '<code>step="0.01"</code>'],
                            ["'list'", 'select, via <a href="#/custom-select">CustomSelect</a>', '"Selecione..." na frente'],
                            ["'date'", 'campo + calendário', '<a href="#/date-picker">DatePicker</a> ligado pelo próprio componente'],
                            ["'datetime'", 'idem, com hora', '—'],
                            ["'time'", 'idem, só hora', 'não passa pela formatação de data'],
                            ["'textarea'", 'textarea', 'altura própria, redimensionável'],
                            ["'boolean'", 'checkbox', 'grava <code>trueValue</code>/<code>falseValue</code> (padrão true/false; <code>\'S\'</code>/<code>\'N\'</code> por opção), preservando o tipo'],
                            ["'lookup'", 'lupa + código + descrição', 'descrição em <code>descriptionField</code>']
                        ].map(([t, w, o]) => h('tr',
                            h('td.doc-tabela-nome', {texto: t}),
                            h('td', {html: w}),
                            h('td', {html: o})
                        )))
                    )
                ),
                nota('O calendário é ligado pelo <strong>próprio componente</strong>. Na origem o HTML saía com '
                    + '<code>.input-cal-wrap</code> e <code>.btn-cal</code>, mas quem precisava lembrar de instanciar '
                    + 'o <code>DatePicker</code> era a tela.')
            ),

            secao('Campo de pesquisa',
                p('A lupa só fica <strong>funcional</strong> para os campos que o consumidor declarou em '
                    + '<code>lookupFields</code>. O componente não sabe de endpoint nenhum: ele decide se desenha o '
                    + 'botão habilitado e dispara o callback.'),
                lista([
                    'Campo fora da lista mantém o botão <strong>visível mas desabilitado</strong>, com tooltip — em vez de sumir e deixar o usuário sem saber que ali havia uma busca.',
                    'O campo continua aceitando digitar o código direto.',
                    '<code>readOnly</code> desabilita a lupa mesmo estando na lista.'
                ]),
                sub('De onde vem a descrição'),
                p('Por padrão, a descrição de um lookup <code>&lt;field&gt;</code> mora em <code>&lt;field&gt;Description</code>. '
                    + 'Outra regra entra por <code>descriptionField</code>.'),
                codigo(`
import {defaultDescriptionField} from '@sk-tecnologia/dev-kit-ui';

defaultDescriptionField('equipment');   // 'equipmentDescription'

// Fora do padrão, declare (objeto ou função; null = sem descrição):
new DynamicFields({
    descriptionField: {xpto: 'nomeDoXpto'}
    // ou: descriptionField: (field) => meuMapa[field] || null
});
`),
                nota('Na origem isso era um mapa FIXO no JS — <code>CODMAP→DESCRMAP</code>, <code>CODCHECK→DESCRCHECK</code>… — '
                    + 'vocabulário da tela de Ordem de Serviço dentro de um componente genérico. A convenção '
                    + '<code>COD&lt;X&gt;</code> → <code>DESCR&lt;X&gt;</code> do dicionário agora é uma função que o adaptador '
                    + 'do host passa em <code>descriptionField</code> (aba "dicionário do ERP" acima).')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new DynamicFields(options?)', retorno: 'DynamicFields', desc: '—'},
                    {nome: 'campos.mount(containerEl)', desc: 'Renderiza e aplica CustomSelect e DatePicker.'},
                    {nome: 'campos.getValues()', retorno: 'Object', desc: 'Lê o DOM agora — inclusive digitação ainda não commitada por <code>change</code>.'},
                    {nome: 'campos.destroy()', desc: 'Solta listeners e o date picker.'},
                    {nome: 'renderDynamicFields(groups, data, opts?)', retorno: 'string', desc: 'Função pura, exportada do core (<code>renderFields</code> no módulo).'},
                    {nome: 'renderDynamicField(field, data, opts?)', retorno: 'string', desc: 'Um campo só (<code>renderField</code> no módulo).'},
                    {nome: 'wireDynamicFields(container, data, opts?)', retorno: 'DynamicFields', desc: 'Liga eventos em HTML montado por fora (<code>wire</code> no módulo).'},
                    {nome: 'defaultDescriptionField(field)', retorno: 'string | null', desc: '<code>&lt;field&gt;Description</code>.'},
                    {nome: 'formatDisplayDate(value, withTime?)', retorno: 'string', desc: 'Aceita qualquer coisa que <code>new Date()</code> entenda.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'groups', tipo: 'Array&lt;{title?, fields}&gt;', padrao: '[]', desc: 'Grupo sem título não renderiza o cabeçalho.'},
                    {nome: 'data', tipo: 'Object', padrao: '—', desc: '<strong>Mutado no lugar</strong> a cada alteração.'},
                    {nome: 'lookupFields', tipo: 'string[]', padrao: '[]', desc: "Campos <code>'lookup'</code> com busca de verdade."},
                    {nome: 'descriptionField', tipo: 'Object | (field) =&gt; string|null', padrao: '&lt;field&gt;Description', desc: 'Onde fica a descrição de cada lookup.'},
                    {nome: 'placeholders', tipo: 'Record&lt;string, string&gt;', padrao: '{}', desc: 'Por campo.'},
                    {nome: 'idPrefix', tipo: 'string', padrao: "'dk-field-'", desc: 'Prefixo do id dos campos de data.'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhum campo configurado nesta aba.'", desc: '—'},
                    {nome: 'texts', tipo: 'Object', padrao: '—', desc: 'Textos exibidos: <code>empty</code>, <code>search</code>, <code>searchUnavailable</code>, <code>codePlaceholder</code>, <code>descriptionPlaceholder</code>, <code>selectPlaceholder</code>, <code>openCalendar</code>, <code>datePlaceholder</code>, <code>datetimePlaceholder</code>, <code>timePlaceholder</code>.'},
                    {nome: 'booleanValues', tipo: '{trueValue?, falseValue?}', padrao: '{true, false}', desc: "Padrão dos campos <code>'boolean'</code> sem valores próprios — ex.: <code>{trueValue: 'S', falseValue: 'N'}</code>."},
                    {nome: 'onFieldChange', tipo: '(field, value) =&gt; void', padrao: '—', desc: 'No <code>change</code>. Campo somente-leitura não dispara.'},
                    {nome: 'lookupSearch', tipo: '{[field]: fn} | (field) =&gt; fn', padrao: '—', desc: 'Busca do <strong>autocomplete</strong>: descrição editável com sugestões, botão limpar e código digitado resolvido (ver <a href="#/lookup-suggest">LookupSuggest</a>).'},
                    {nome: 'autocomplete / resolveCode', tipo: 'boolean', padrao: 'true', desc: 'Desligam o autocomplete / a resolução do código digitado.'},
                    {nome: 'onLookupOpen', tipo: '(field, {term?}) =&gt; void', padrao: '—', desc: 'Lupa habilitada, ou código digitado sem registro único (<code>term</code>).'}
                ]),
                sub('campo'),
                tabelaApi([
                    {nome: 'field', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Chave no objeto de dados.'},
                    {nome: 'label', tipo: 'string', padrao: 'field', desc: '—'},
                    {nome: 'type', tipo: 'string', padrao: "'text'", desc: "<code>'text' | 'lookup' | 'list' | 'date' | 'datetime' | 'time' | 'integer' | 'decimal' | 'textarea' | 'boolean'</code>."},
                    {nome: 'required', tipo: 'boolean', padrao: 'false', desc: 'Só marca o rótulo com <code>*</code> — <strong>não valida</strong>.'},
                    {nome: 'readOnly', tipo: 'boolean', padrao: 'false', desc: '<code>readonly</code> ou <code>disabled</code>, conforme o widget.'},
                    {nome: 'options', tipo: 'Array&lt;{value, label?}&gt;', padrao: '[]', desc: "Para <code>'list'</code>."},
                    {nome: 'trueValue / falseValue', tipo: 'any', padrao: 'true / false', desc: "Para <code>'boolean'</code>: valor gravado marcado/desmarcado (vence <code>booleanValues</code>)."}
                ])
            ),

            secao('Notas de porte',
                p('<strong>Amarra #3, a última.</strong> Este componente não tinha CSS nenhum: as sete classes que o JS '
                    + 'usava (<code>.campo-grupo</code>, <code>.campo-widget</code>, <code>.mms-lookup-cod-lupa</code>…) '
                    + 'eram definidas no CSS de cada <em>tela</em>. Agora vêm no pacote.'),
                nota('<strong>Segurança:</strong> o conteúdo do <code>&lt;textarea&gt;</code> passava pela função de '
                    + '<em>atributo</em>, que não escapava <code>&lt;</code> — um <code>&lt;/textarea&gt;</code> no '
                    + 'valor fechava a tag e derramava o resto como markup.', {tipo: 'aviso'}),
                p('O id do campo de data era <code>\'os_data_\' + nome</code> — "os" de Ordem de Serviço, fixo dentro de '
                    + 'um componente genérico. Virou <code>options.idPrefix</code>.'),
                p('API em inglês e tipos genéricos: os tipos do dicionário (<code>PESQUISA</code>, <code>LISTA</code>, '
                    + '<code>INTEIRO</code>, <code>CLOB</code>…), o alias <code>pesquisa: true</code>, o <code>dataType</code> e o '
                    + '<code>camposComHora</code> saíram do core — o adaptador do host traduz para o enum em inglês.'),
                p('E de objeto de funções soltas (<code>montar()</code> + <code>wire()</code>) para classe com '
                    + '<code>options</code> + <code>mount(el)</code>, igual aos demais — mas as funções puras seguem '
                    + 'exportadas para quem já monta o HTML por fora.')
            )
        );
    },

    destruir() {
        if (this._campos) {
            this._campos.destroy();
            this._campos = null;
        }
        if (this._modal) {
            this._modal.destroy();
            this._modal = null;
        }
    }
};
