import {h, p, nota, secao, badge, cabecalho, codigo, tabelaMetodos} from '../ui.js';

/** Monta `<code>a</code>, <code>b</code>…` a partir de uma lista de nomes. */
const cods = (...nomes) => nomes.map((n) => '<code>' + n + '</code>').join(', ');

/** [componente React, props (HTML), id da página do core, nome do core] */
const COMPONENTES = [
    ['Pagination', cods('page', 'pageSize', 'total', 'pageSizes', 'onPageChange'), 'pagination', 'Pagination'],
    ['InfoCard', cods('icon', 'title', 'bodyHtml', 'actionsHtml', 'emptyText', 'children'), 'info-card', 'InfoCard'],
    ['Select', cods('value', 'onChange') + ', <code>options</code> (<code>{value, label}</code>), ' + cods('disabled', 'id'),
        'custom-select', 'CustomSelect'],
    ['MultiSelect', cods('options', 'value', 'onChange', 'searchable', 'showSelectAll', 'maxTagCount', 'disabled')
        + '…; ref → ' + cods('open()', 'close()', 'getValues()'), 'multi-select', 'MultiSelect'],
    ['DateInput', cods('value', 'onChange') + ', <code>type</code> (<code>"date"</code> | <code>"datetime"</code> | <code>"time"</code>), '
        + cods('disabled', 'placeholder', 'texts'), 'date-picker', 'DatePicker'],
    ['ColorInput', cods('value', 'onChange', 'onClose', 'alpha', 'palette', 'storageKey', 'showValue', 'disabled'),
        'color-picker', 'ColorPicker'],
    ['DataGrid', 'todas as <code>DataGridOptions</code> (' + cods('columns', 'rows', 'getRowKey', 'onRowSelect', 'onRowOpen', 'onSort')
        + '…); ref → <code>instance</code>', 'data-grid', 'DataGrid'],
    ['LazySections', cods('sections', 'loadSection', 'gridOptions', 'onToggle', 'onRowSelect', 'onRowOpen')
        + '; ref → ' + cods('reload()', 'expand()', 'collapse()'), 'lazy-sections', 'LazySections'],
    ['FileGallery', cods('items', 'selectedItemKey', 'getItemKey', 'iconByType', 'onSelect', 'onDownload'), 'file-gallery', 'FileGallery'],
    ['FilterPanel', cods('sections', 'footerButtons', 'searchModal', 'texts', 'onApply')
        + '; ref → ' + cods('getValues()', 'clear()', 'openSection()'), 'filter-panel', 'FilterPanel'],
    ['GridToolbar', cods('title', 'subtitle', 'search') + ', <code>add</code>/<code>save</code>/<code>delete</code>/'
        + '<code>refresh</code>/<code>print</code>/… (botão só aparece com callback), ' + cods('extraButtons', 'onMenuItemClick'),
        'grid-toolbar', 'GridToolbar'],
    ['FormToolbar', 'estado (' + cods('total', 'currentIndex', 'formMode', 'hasRecord', 'readOnly') + '…) + '
        + cods('actions', 'onMenuItemClick'), 'form-toolbar', 'FormToolbar'],
    ['DynamicFields', cods('groups', 'data', 'lookupFields', 'onFieldChange', 'onLookupOpen') + '; ref → <code>getValues()</code>',
        'dynamic-fields', 'DynamicFields'],
    ['DynamicPanel', cods('layout', 'load', 'mode', 'activeTab', 'data', 'onTabChange', 'onFieldChange', 'onLookupOpen')
        + '; ref → ' + cods('getValues()', 'setActiveTab()', 'reload()'), 'dynamic-panel', 'DynamicPanel'],
    ['Tree', cods('nodes', 'context', 'getIcon', 'onNodeSelect', 'onNodeToggle', 'dragDrop') + '; ref → <code>findNode()</code>',
        'tree', 'Tree'],
    ['PlanningTimeline', cods('rows', 'columns', 'bars', 'context', 'onBarSelect', 'onCellClick', 'dragDrop'),
        'planning-timeline', 'PlanningTimeline'],
    ['ResourceSchedule', cods('rows', 'columns', 'cards', 'context', 'onCardSelect', 'onCellClick', 'dragDrop'),
        'resource-schedule', 'ResourceSchedule']
];

const HOOKS = [
    {nome: 'useToast()', retorno: '{success, error, warning, info, show, dismiss}',
        desc: 'O objeto <a href="#/toast">Toast</a> do core, global — não precisa de provider.'},
    {nome: 'useTooltip(opts?)',
        desc: 'Liga o <a href="#/tooltip">Tooltip</a> com <code>Tooltip.init({delayMs})</code> na montagem e chama '
            + '<code>Tooltip.destroy()</code> no unmount. Opções: <code>delayMs</code>, <code>enabled</code>.'},
    {nome: 'useConfirm()', retorno: '(options) =&gt; Promise&lt;boolean&gt;',
        desc: 'Uma instância de <a href="#/confirm-dialog">ConfirmDialog</a> por componente (<code>open()</code> por baixo), pronta '
            + 'para <code>await</code>; um diálogo ainda aberto no unmount resolve <code>false</code>.'},
    {nome: 'useTreeResizer(opts)',
        desc: 'Recebe <code>panelRef</code>/<code>handleRef</code> + ' + cods('storageKey', 'defaultWidth', 'minWidth', 'maxWidth', 'onChange')
            + '; <code>init()</code> na montagem, <code>destroy()</code> no unmount. Ver <a href="#/tree-resizer">TreeResizer</a>.'},
    {nome: 'useSearchModal()', retorno: '{open, close, isOpen, renderData, getDisplayFields, setDisplayFields, openFieldConfig, instance}',
        desc: 'O <a href="#/search-modal">SearchModal</a> (tabela ou cartões); o DOM do modal só nasce no primeiro <code>open()</code> e sai no unmount.'},
    {nome: 'useLookupSuggest(inputRef, opts)', retorno: 'LookupSuggest',
        desc: 'Autocomplete ligado ao <code>&lt;input&gt;</code> do ref (<a href="#/lookup-suggest">LookupSuggest</a>); <code>search</code>/<code>onSelect</code>/<code>onError</code> podem ser inline; solto no unmount.'},
    {nome: 'useColumnFilter()', retorno: '{open, close, isOpen, instance}',
        desc: 'O popover de <a href="#/column-filter">ColumnFilter</a>, fechado automaticamente no unmount.'},
    {nome: 'useGridColumnConfig()', retorno: '{open, close, isOpen, instance}',
        desc: 'O modal de <a href="#/grid-column-config">GridColumnConfig</a>, fechado automaticamente no unmount.'},
    {nome: 'useFieldLayoutEditor()', retorno: '{open, close, isOpen, getLayout, instance}',
        desc: 'O editor em tela cheia do <a href="#/field-layout-editor">FieldLayoutEditor</a> (' + cods('fieldScope', 'load', 'save')
            + '), fechado automaticamente no unmount.'},
    {nome: 'useColorPicker()', retorno: '{open, close, isOpen, instance}',
        desc: 'O popover de <a href="#/color-picker">ColorPicker</a>, criado no primeiro <code>open()</code> e destruído no unmount. '
            + 'Para o caso comum (botão com a amostra), use <code>&lt;ColorInput/&gt;</code>.'},
    {nome: 'useTreeDragDrop(opts)', retorno: 'TreeDragDrop',
        desc: 'Controller estável para <code>&lt;Tree dragDrop={dd}/&gt;</code> (' + cods('getNodes', 'onNodeMove', 'validateTarget', 'onError')
            + '…); as callbacks podem ser inline.'},
    {nome: 'usePlanningTimelineDragDrop(opts)', retorno: 'PlanningTimelineDragDrop',
        desc: 'Idem, para <code>&lt;PlanningTimeline dragDrop={dd}/&gt;</code> (' + cods('getBars', 'onBarMove') + ').'},
    {nome: 'useResourceScheduleDragDrop(opts)', retorno: 'ResourceScheduleDragDrop',
        desc: 'Idem, para <code>&lt;ResourceSchedule dragDrop={dd}/&gt;</code> (' + cods('getCards', 'onCardMove') + ').'},
    {nome: 'useComponent(criar, montar, deps)',
        desc: 'O primitivo interno que os wrappers usam: re-monta o componente vanilla quando as deps mudam. Exportado para quem '
            + 'precisar embrulhar um componente do core ainda sem wrapper.'}
];

export default {
    id: 'react',
    nome: 'Wrappers React',
    grupo: 'Fundação',
    status: 'doc',
    resumo: COMPONENTES.length + ' componentes e ' + (HOOKS.length - 1) + ' hooks que embrulham o core no ciclo de vida do React.',

    render() {
        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Fundação',
                titulo: '@sk-tecnologia/dev-kit-ui-react',
                lead: 'Wrappers <strong>finos</strong>: nenhuma lógica de UI mora aqui. O comportamento é exatamente o do core, '
                    + 'só embrulhado no ciclo de vida do React — montagem por ref, re-mount quando as props mudam, limpeza no unmount.',
                badges: [
                    badge(COMPONENTES.length + ' componentes', 'ok'),
                    badge((HOOKS.length - 1) + ' hooks', 'ok'),
                    badge('248 testes', 'ok'),
                    badge('React 18', 'info')
                ]
            }),

            nota('Esta página é referência escrita. As demos ao vivo deste site rodam a <strong>API vanilla</strong>, '
                + 'que é a mesma por baixo. Para ver os wrappers React rodando, use <code>npm run dev:react</code> '
                + '(playground em <code>playground/react</code>).'),

            secao('Setup',
                codigo(`
npm install @sk-tecnologia/dev-kit-ui @sk-tecnologia/dev-kit-ui-react
`),
                p('O CSS <strong>não</strong> é importado automaticamente pelo pacote React — importe uma vez, no root do app:'),
                codigo(`
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
`)
            ),

            secao('Exemplo completo',
                codigo(`
import {useState} from 'react';
import {
    Pagination, InfoCard, Select, DateInput,
    useToast, useConfirm, useTooltip
} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Listagem() {
    const toast = useToast();
    const confirmar = useConfirm();
    useTooltip();                 // habilita data-dk-tooltip="..."

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [situacao, setSituacao] = useState('A');
    const [data, setData] = useState('');

    async function excluir() {
        if (await confirmar({type: 'danger', title: 'Excluir registro?'})) {
            toast.success('Excluído', 'Registro removido.');
        }
    }

    return (
        <InfoCard icon="info" title="Resultados">
            <Select
                value={situacao}
                onChange={setSituacao}
                options={[
                    {value: 'A', label: 'Ativo'},
                    {value: 'I', label: 'Inativo'}
                ]}
            />
            <DateInput value={data} onChange={setData} type="date" />
            <Pagination
                page={page}
                pageSize={pageSize}
                total={137}
                onPageChange={(e) => { setPage(e.page); setPageSize(e.pageSize); }}
            />
            <button data-dk-tooltip="Remove o registro" onClick={excluir}>Excluir</button>
        </InfoCard>
    );
}
`)
            ),

            secao('Componentes',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'componente'}),
                            h('th', {texto: 'props'}),
                            h('th', {texto: 'envolve'})
                        )),
                        h('tbody', ...COMPONENTES.map(([nome, props, id, nomeCore]) => h('tr',
                            h('td.doc-tabela-nome', {texto: '<' + nome + '/>'}),
                            h('td', {html: props}),
                            h('td', {html: '<a href="#/' + id + '">' + nomeCore + '</a>'})
                        )))
                    )
                ),
                nota('Props têm os mesmos nomes das opções do core (regras em <code>docs/CONVENCOES.md</code>). Nos wrappers com '
                    + '<code>ref</code>, ele expõe <code>instance</code> (a instância do core) e os métodos listados acima.'),
                nota('Todo componente do core tem contrapartida aqui: componente React para o que desenha num container, hook para '
                    + 'o que é global, modal/popover ou controller sem UI. O mapa vive em <code>packages/react/src/cobertura.js</code> e um '
                    + 'teste falha se um componente novo do core ficar sem par no React. Callbacks <code>on*</code> podem ser arrow inline: '
                    + 'o wrapper as estabiliza e só redesenha quando uma prop de dados muda.'),
                nota('<code>&lt;InfoCard/&gt;</code> com <code>children</code> usa <code>createPortal</code> para o React renderizar o corpo '
                    + '<em>de verdade</em> dentro do chassi desenhado pelo core — sem <code>innerHTML</code>, preservando estado e eventos. '
                    + 'Esse é o padrão a seguir quando um componente portado tiver slot de conteúdo.')
            ),

            secao('Hooks', tabelaMetodos(HOOKS)),

            secao('Por que re-mount e não binding',
                p('O core não observa nada: <code>mount()</code> reconstrói via <code>innerHTML</code>. O wrapper traduz isso para '
                    + '"re-mount quando as props mudarem", que é o contrato que um componente React precisa oferecer.'),
                p('A API imperativa do core é <strong>reexportada</strong> pelo pacote React, para quem precisar dela direto:'),
                codigo(`
import {
    Toast, Tooltip, ConfirmDialog, CustomSelect, DatePicker, TreeStructure,
    TreeResizer, SearchModal, ColumnFilter, GridColumnConfig, FieldLayoutEditor,
    TreeDragDrop, PlanningTimelineDragDrop, ResourceScheduleDragDrop,
    ColorPicker, iconSvg, registerIcon
} from '@sk-tecnologia/dev-kit-ui-react';
`)
            )
        );
    }
};
