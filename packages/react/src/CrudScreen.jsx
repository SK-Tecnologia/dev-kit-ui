import {forwardRef} from 'react';
import {CrudScreen as CrudScreenCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

// Objetos com funções dentro (`linkedTabs`, `lookups`, `filters`) entram como
// dados: memoize-os (useMemo) para não redesenhar a cada render.
const DADOS = [
    'title', 'subtitle', 'storageKey', 'store', 'getRowKey', 'keyFields', 'columns', 'rows', 'pageSize',
    'pageSizes', 'filters', 'filterTexts', 'initialFilters', 'filtersOpen', 'multiSelect', 'gridOptions',
    'emptyText', 'schema', 'layout', 'formMode', 'collapsible', 'formTexts', 'formEditor', 'lookups', 'autocomplete', 'searchStore',
    'linkedTabs', 'configureGrid', 'configureForm', 'allowGridSharing', 'allowAdd', 'menuItems',
    'extraButtons', 'toolbarIcons', 'toolbarLabels', 'showSavedMessage', 'searchModal', 'confirmDialog', 'texts'
];
const CALLBACKS = [
    'loadList', 'loadSchema', 'loadRecord', 'newRecord', 'saveRecord', 'deleteRecords', 'validate',
    'renderHeader', 'recordTitle', 'onFieldChange', 'onFiltersApply', 'onRowSelect', 'onRecordOpen',
    'onModeChange', 'onMenuItemClick', 'onError', 'onSuccess'
];

/**
 * Tela de listagem + cadastro com as configurações de grade, formulário e
 * abas de vínculo prontas.
 *
 *   const tela = useRef(null);
 *   <CrudScreen ref={tela} title="Pedidos" storageKey="pedidos" columns={COLUNAS}
 *               loadList={({page, pageSize, filters}) => api.listar(...)}
 *               loadSchema={() => api.campos()}
 *               saveRecord={(data) => api.salvar(data)} />
 *   tela.current.reload();
 *
 * O `ref` expõe `{instance, reload(), openRecord(row), newRecord(), backToList(),
 * save(), getRecord(), getMode(), getValues()}`.
 */
export const CrudScreen = forwardRef(function CrudScreen(props, ref) {
    const containerRef = useWrapper({
        criar: () => new CrudScreenCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        metodos: {
            reload: (inst) => inst.reload(),
            openRecord: (inst, row) => inst.openRecord(row),
            newRecord: (inst) => inst.newRecord(),
            backToList: (inst) => inst.backToList(),
            save: (inst) => inst.save(),
            getRecord: (inst) => inst.getRecord(),
            getMode: (inst) => inst.getMode(),
            getValues: (inst) => inst.getValues()
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default CrudScreen;
