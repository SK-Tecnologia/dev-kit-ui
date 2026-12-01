import {FieldLayoutEditor} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

/** Modo 'shared': um formulario so, campos distribuidos entre as abas. */
const ABAS_SHARED = [
    {
        id: 'ident', title: 'Identificação', removable: false, fields: [
            {field: 'CODE', label: 'Código', order: 1, visible: true, required: true, readOnly: true},
            {field: 'NAME', label: 'Descrição', order: 2, visible: true, required: true},
            {field: 'TAG', label: 'Tag', order: 3, visible: true, group: 'Classificação'},
            {field: 'CATEGORY', label: 'Categoria', order: 4, visible: true, group: 'Classificação'},
            {field: 'NOTE', label: 'Observação', visible: false}
        ]
    },
    {
        id: 'tech', title: 'Dados técnicos', fields: [
            {field: 'POWER', label: 'Potência', order: 1, visible: true, group: 'Motor'},
            {field: 'VOLTAGE', label: 'Tensão', order: 2, visible: true, group: 'Motor'},
            {field: 'WEIGHT', label: 'Peso', visible: false},
            {field: 'SERIAL', label: 'Número de série', visible: false, readOnly: true}
        ]
    },
    {id: 'custom', title: 'Personalizada', fields: [{field: 'LINK', label: 'Link externo', visible: false}]}
];

/** Modo 'perTab': cada aba le de uma origem diferente. */
const ABAS_PER_TAB = [
    {
        id: 'parts', title: 'Peças', icon: 'settings', removable: false, fields: [
            {field: 'PART', label: 'Peça', order: 1, visible: true},
            {field: 'QTY', label: 'Quantidade', order: 2, visible: true},
            {field: 'COST', label: 'Custo', visible: false}
        ]
    },
    {
        id: 'checks', title: 'Checklists', icon: 'clipboard-list', fields: [
            {field: 'ITEM', label: 'Item', order: 1, visible: true},
            {field: 'DONE', label: 'Concluído', visible: false}
        ]
    },
    {id: 'schedule', title: 'Programação', icon: 'calendar', hasFields: false, removable: false}
];

const ORIGENS = [
    {id: 'measurements', label: 'Medições', description: 'Leituras de instrumentos'},
    {id: 'documents', label: 'Documentos', description: 'Anexos do registro'},
    {id: 'history', label: 'Histórico', description: 'Eventos do registro (somente leitura)'}
];

const CAMPOS_ORIGEM = {
    measurements: [{field: 'ID', label: 'Identificador'}, {field: 'PARENT_ID', label: 'Registro pai'}, {field: 'VALUE', label: 'Valor'}],
    documents: [{field: 'ID'}, {field: 'PARENT_ID', label: 'Registro pai'}, {field: 'FILE', label: 'Arquivo'}],
    history: [{field: 'ID'}, {field: 'PARENT_ID', label: 'Registro pai'}, {field: 'WHEN', label: 'Data'}]
};

const clonar = (abas) => JSON.parse(JSON.stringify(abas));

export default {
    id: 'field-layout-editor',
    nome: 'FieldLayoutEditor',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Editor de layout de campos em tela cheia: abas, campos visíveis/ocultos e propriedades.',

    render() {
        const log = consoleEventos();
        const editor = new FieldLayoutEditor();
        this._editor = editor;

        // Persistem entre aberturas, como numa tela de verdade.
        let shared = clonar(ABAS_SHARED);
        let perTab = clonar(ABAS_PER_TAB);

        const resumo = (layout) => layout.tabs.map((t) => t.title + ': '
            + t.fields.filter((f) => f.visible).map((f) => f.field).join(',')).join(' | ');

        const abrirShared = (extra) => editor.open({
            subtitle: 'Cadastro de equipamento',
            fieldScope: 'shared',
            load: (done) => {
                log.log('load()');
                done(clonar(shared));
            },
            save: (layout, ok) => {
                log.log('save(' + resumo(layout) + ')');
                shared = layout.tabs;
                ok();
            },
            onError: (msg) => log.log('onError("' + msg + '")'),
            onClose: () => log.log('onClose()'),
            ...extra
        });

        const abrirPerTab = (extra) => editor.open({
            title: 'Configuração das abas',
            subtitle: 'Vínculos do equipamento',
            fieldScope: 'perTab',
            tabIcons: ['settings', 'clipboard-list', 'calendar', 'file-text', 'table', 'image', 'filter', 'clock'],
            defaultKeyField: 'PARENT_ID',
            load: (done) => {
                log.log('load()');
                done(clonar(perTab));
            },
            save: (layout, ok) => {
                log.log('save(' + resumo(layout) + ')');
                perTab = layout.tabs;
                ok();
            },
            searchSources: (term, done) => {
                log.log('searchSources("' + term + '")');
                const t = term.toLowerCase();
                setTimeout(() => done(ORIGENS.filter((o) => !t || o.label.toLowerCase().includes(t))), 150);
            },
            listSourceFields: (source, done) => {
                log.log('listSourceFields(' + source.id + ')');
                done(CAMPOS_ORIGEM[source.id] || []);
            },
            onCreateTab: (data, ok) => {
                log.log('onCreateTab(' + JSON.stringify({title: data.title, icon: data.icon, source: data.source && data.source.id, keyField: data.keyField}) + ')');
                const campos = (CAMPOS_ORIGEM[data.source && data.source.id] || [])
                    .map((f) => ({field: f.field, label: f.label || f.field, visible: false}));
                ok({id: 'tab-' + Date.now(), title: data.title, icon: data.icon, source: data.source && data.source.id,
                    keyField: data.keyField, fields: campos});
            },
            allowCreateWithoutSource: true,
            onClose: () => log.log('onClose()'),
            ...extra
        });

        const btnShared = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: "fieldScope: 'shared'"});
        btnShared.addEventListener('click', () => abrirShared());
        const btnPerTab = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: "fieldScope: 'perTab'"});
        btnPerTab.addEventListener('click', () => abrirPerTab());

        const btnProps = h('button.doc-chip', {type: 'button', texto: 'properties customizadas'});
        btnProps.addEventListener('click', () => abrirShared({
            properties: ['label', 'group', 'tab', {
                key: 'width', label: 'Largura', type: 'select',
                options: [{value: '', label: 'Automática'}, {value: '50', label: 'Metade'}, {value: '100', label: 'Inteira'}]
            }, {key: 'hint', label: 'Dica'}, {key: 'maxLength', label: 'Tamanho máximo', type: 'number'},
            {key: 'help', label: 'Ajuda', type: 'textarea', placeholder: 'Texto exibido no campo'}],
            tabProperties: ['visible', {key: 'readOnly', label: 'Aba somente leitura', type: 'checkbox'},
                {key: 'maxRows', label: 'Linhas na grade', type: 'number'}]
        }));
        const btnErro = h('button.doc-chip', {type: 'button', texto: 'salvar que falha'});
        btnErro.addEventListener('click', () => abrirShared({
            save: (layout, ok, fail) => setTimeout(() => fail('Timeout no servidor'), 400)
        }));
        const btnErroCarga = h('button.doc-chip', {type: 'button', texto: 'erro ao carregar'});
        btnErroCarga.addEventListener('click', () => abrirShared({
            load: (done) => setTimeout(() => done(null, 'Sem permissão para configurar esta tela.'), 600)
        }));
        const btnReset = h('button.doc-chip', {type: 'button', texto: 'restaurar dados da demo'});
        btnReset.addEventListener('click', () => {
            shared = clonar(ABAS_SHARED);
            perTab = clonar(ABAS_PER_TAB);
            log.log('dados restaurados');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'FieldLayoutEditor',
                lead: 'Tela cheia para o usuário decidir <strong>quais campos aparecem, em que aba, em que ordem</strong> '
                    + 'e com que propriedades. Um componente, dois modos: campos compartilhados entre as abas '
                    + '(um formulário só) ou um conjunto de campos por aba (cada aba com a sua origem).',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('57 testes unitários', 'ok'),
                    badge('drag and drop'),
                    badge('2 telas na origem → 1 componente')
                ]
            }),

            secao('Demonstração',
                p('Arraste cartões do painel "Campos disponíveis" para a área ou para uma aba; arraste um chip sobre outro '
                    + 'para reordenar, de volta ao painel para ocultar. Clique num chip para abrir as propriedades. '
                    + 'Duplo clique numa aba renomeia. Salve e reabra: o estado persiste nesta página.'),
                demo({
                    titulo: 'FieldLayoutEditor',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnShared, btnPerTab),
                    acoes: [btnProps, btnErro, btnErroCarga, btnReset],
                    log: log.el,
                    codigo: [
                        {rotulo: "shared", codigo: `
import {FieldLayoutEditor} from '@sk-tecnologia/dev-kit-ui';

const editor = new FieldLayoutEditor();

editor.open({
    subtitle: 'Cadastro de equipamento',
    fieldScope: 'shared',            // o campo pode mudar de aba
    load: (done) => {
        done([
            {id: 'ident', title: 'Identificação', removable: false, fields: [
                {field: 'CODE', label: 'Código', order: 1, visible: true, required: true},
                {field: 'NOTE', label: 'Observação', visible: false}
            ]},
            {id: 'tech', title: 'Dados técnicos', fields: [...]}
        ]);
        // ou: done(null, 'Sem permissão')
    },
    save: (layout, ok, fail) => {
        // layout = {tabs: [{id, title, order, visible, fields: [{field, label, order,
        //           visible, group, required, readOnly, defaultValue}]}]}
        api.saveLayout(layout).then(ok, () => fail('Falha ao salvar.'));
    }
});
`},
                        {rotulo: "perTab + assistente", codigo: `
editor.open({
    fieldScope: 'perTab',             // cada aba tem os PRÓPRIOS campos
    tabIcons: ['settings', 'calendar', 'file-text'],
    load, save,
    // "+" só aparece com onCreateTab; os passos de origem/ligação
    // só aparecem se o host fornecer as funções correspondentes.
    searchSources: (term, done) => api.sources(term).then(done),
    listSourceFields: (source, done) => api.sourceFields(source.id).then(done),
    defaultKeyField: 'PARENT_ID',
    onCreateTab: ({title, icon, source, keyField}, ok, fail) => {
        api.createTab({title, icon, source: source && source.id, keyField})
            .then((tab) => ok(tab))      // ok() sem aba recarrega tudo via load
            .catch(() => fail('Não foi possível criar a aba.'));
    }
});
`},
                        {rotulo: 'React', codigo: `
import {useFieldLayoutEditor} from '@sk-tecnologia/dev-kit-ui-react';

function Tela() {
    const editor = useFieldLayoutEditor();
    return <button onClick={() => editor.open({load, save})}>Configurar</button>;
}
`}
                    ]
                })
            ),

            secao('Os dois modos',
                sub("fieldScope: 'shared' (padrão)"),
                lista([
                    'Todas as abas dividem <strong>um</strong> conjunto de campos (um registro, um formulário); cada campo está em uma aba.',
                    '"Campos disponíveis" reúne os ocultos de <strong>todas</strong> as abas, cada um com o nome da aba atual.',
                    'Soltar um campo sobre <strong>outra aba</strong> (sem precisar abri-la) muda o campo de aba; o seletor "Aba" das propriedades faz o mesmo.',
                    'Excluir uma aba devolve os campos dela para "Campos disponíveis".',
                    'Sem <code>onCreateTab</code>, o "+" cria uma aba vazia localmente (sai com <code>isNew: true</code>).'
                ]),
                sub("fieldScope: 'perTab'"),
                lista([
                    'Cada aba tem o <strong>próprio</strong> conjunto de campos — não existe mover campo entre abas.',
                    '"Campos disponíveis" mostra só os ocultos da aba ativa; as propriedades não têm "Aba".',
                    'Barra da aba ativa com mostrar/ocultar a aba inteira e galeria de ícones (<code>tabIcons</code>).',
                    'Aba com <code>hasFields: false</code> aparece só para renomear, reordenar, ocultar e trocar o ícone.',
                    'O "+" só existe com <code>onCreateTab</code>: título (+ ícone) → origem → campo de ligação → o host cria.'
                ])
            ),

            secao('Como editar',
                lista([
                    '<strong>Clique</strong> num cartão do painel marca; <strong>»</strong> envia os marcados para a aba ativa. <strong>Duplo clique</strong> envia só aquele.',
                    'No chip, ao passar o mouse: <strong>‹ ›</strong> movem antes/depois entre os visíveis; <strong>×</strong> oculta.',
                    'Arrastar o chip sobre outro reordena (antes/depois conforme o lado); arrastar uma aba sobre outra reordena as abas.',
                    'Campos com o mesmo <code>group</code> são desenhados juntos, sob o título do agrupamento.',
                    'Cor do chip: protegido (<code>readOnly</code>) laranja, obrigatório vinho, comum cinza — variáveis CSS <code>--dk-field-layout-editor-chip-*</code>.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new FieldLayoutEditor()', retorno: 'FieldLayoutEditor', desc: 'Uma instância pode ser reaberta quantas vezes for preciso.'},
                    {nome: 'editor.open(options)', desc: 'Cria a página no body, mostra "Carregando..." e chama <code>load</code>.'},
                    {nome: 'editor.close()', desc: 'Remove a página (descarta o que não foi salvo) e dispara <code>onClose</code>.'},
                    {nome: 'editor.isOpen()', retorno: 'boolean', desc: '—'},
                    {nome: 'editor.getLayout()', retorno: '{tabs}', desc: 'Retrato do layout atual, no formato de <code>save</code>.'},
                    {nome: 'editor.destroy()', desc: 'Fecha e solta as referências.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'load', tipo: '(done) =&gt; void', padrao: '—', obrigatorio: true, desc: '<code>done(tabs)</code> ou <code>done({tabs})</code>; <code>done(null, "erro")</code> mostra o erro.'},
                    {nome: 'save', tipo: '(layout, ok, fail) =&gt; void', padrao: '—', obrigatorio: true, desc: 'Fecha no <code>ok</code>; no <code>fail(msg)</code> mostra o erro e reabilita o botão.'},
                    {nome: 'fieldScope', tipo: "'shared' | 'perTab'", padrao: "'shared'", desc: 'Ver "Os dois modos".'},
                    {nome: 'title / subtitle', tipo: 'string', padrao: "'Configuração da Tela'", desc: 'Cabeçalho.'},
                    {nome: 'properties', tipo: 'Array&lt;string | {key, label, type, options}&gt;', padrao: 'todas', desc: "Propriedades do painel: <code>'label'</code>, <code>'group'</code>, <code>'tab'</code> (só shared), <code>'required'</code>, <code>'readOnly'</code>, <code>'defaultValue'</code> e propriedades do host (<code>type: 'text' | 'number' | 'textarea' | 'checkbox' | 'select'</code>). Chaves que o editor não conhece passam intactas do <code>load</code> ao <code>save</code>."},
                    {nome: 'tabProperties', tipo: "Array&lt;'visible' | 'icon' | {key, label, type, options}&gt;", padrao: "perTab: ambas; shared: []", desc: 'Barra de propriedades da aba ativa. <code>icon</code> exige <code>tabIcons</code>. Objetos viram controles gravados na aba (<code>tab[key]</code>), com os mesmos <code>type</code> das propriedades de campo.'},
                    {nome: 'tabIcons', tipo: 'string[]', padrao: '[]', desc: 'Nomes do <a href="#/icones">registry</a> oferecidos na galeria.'},
                    {nome: 'allowAddTab / allowRemoveTab / allowRenameTab / allowReorderTabs', tipo: 'boolean', padrao: 'true', desc: 'Liga/desliga as ações de aba.'},
                    {nome: 'onCreateTab', tipo: '(data, ok, fail) =&gt; void', padrao: '—', desc: '<code>data = {title, icon, source, keyField}</code>. <code>ok(tab)</code> insere a aba; <code>ok()</code> recarrega por <code>load</code>.'},
                    {nome: 'searchSources', tipo: '(term, done) =&gt; void | Promise', padrao: '—', desc: 'Passo "origem" do assistente: <code>[{id, label, description}]</code>.'},
                    {nome: 'listSourceFields', tipo: '(source, done) =&gt; void | Promise', padrao: '—', desc: 'Passo "campo de ligação": <code>[{field, label}]</code>.'},
                    {nome: 'defaultKeyField', tipo: 'string', padrao: '—', desc: 'Pré-seleciona o campo de ligação.'},
                    {nome: 'allowCreateWithoutSource', tipo: 'boolean', padrao: 'false', desc: 'Atalho para criar a aba sem origem.'},
                    {nome: 'onError', tipo: '(msg) =&gt; void', padrao: '—', desc: 'Falha de salvar ou de criar aba.'},
                    {nome: 'onClose', tipo: '() =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'texts', tipo: 'Object', padrao: '—', desc: 'Sobrescreve qualquer texto exibido.'}
                ]),
                sub('Aba'),
                tabelaApi([
                    {nome: 'id', tipo: 'string', padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'title', tipo: 'string', padrao: 'id', desc: '—'},
                    {nome: 'fields', tipo: 'Field[]', padrao: '[]', desc: '—'},
                    {nome: 'removable', tipo: 'boolean', padrao: 'true', desc: '<code>false</code>: só renomear, nunca excluir.'},
                    {nome: 'visible', tipo: 'boolean', padrao: 'true', desc: 'Aba exibida na tela final.'},
                    {nome: 'hasFields', tipo: 'boolean', padrao: 'true', desc: '<code>false</code>: aba sem editor de campos.'},
                    {nome: 'icon', tipo: 'string', padrao: '—', desc: 'Nome do registry.'}
                ]),
                sub('Campo'),
                tabelaApi([
                    {nome: 'field', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Identidade (única no layout em shared, na aba em perTab).'},
                    {nome: 'label', tipo: 'string', padrao: 'field', desc: '—'},
                    {nome: 'order', tipo: 'number', padrao: '0', desc: 'Base 1, só entre os visíveis da aba.'},
                    {nome: 'visible', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> põe o campo em "Campos disponíveis".'},
                    {nome: 'group', tipo: 'string | null', padrao: 'null', desc: 'Agrupamento.'},
                    {nome: 'required / readOnly', tipo: 'boolean', padrao: 'false', desc: '—'},
                    {nome: 'defaultValue', tipo: 'string | null', padrao: 'null', desc: '<code>null</code> = sem valor padrão.'}
                ]),
                nota('Propriedades extras do host (em aba ou campo) voltam intactas no <code>save</code>.')
            ),

            secao('Notas de porte',
                p('Nasceu de duas telas do addon — "Configuração da Tela" e "Configuração das Abas de Vínculo" — que '
                    + 'eram ~90% o mesmo código e o mesmo CSS duplicados. Viraram um componente com <code>fieldScope</code>.'),
                p('O assistente "+" escolhia tabela/view do dicionário e coluna-chave do ERP. Aqui é genérico: o host '
                    + 'fornece <code>searchSources</code>/<code>listSourceFields</code>/<code>onCreateTab</code> e decide o que é "origem".'),
                nota('"Aba nativa" era deduzida por regex sobre o código e o título da aba. Virou <code>removable: false</code> '
                    + 'na própria aba: o host diz, o componente não adivinha.')
            )
        );
    },

    destruir() {
        if (this._editor) {
            this._editor.destroy();
            this._editor = null;
        }
    }
};
