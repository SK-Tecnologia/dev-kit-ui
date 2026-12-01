/**
 * @sk-tecnologia/dev-kit-ui-react
 * ----------------------------------------------------------------------------
 * Wrappers React finos sobre @sk-tecnologia/dev-kit-ui. Nenhuma logica de UI mora aqui: o
 * comportamento e exatamente o do core, so embrulhado no ciclo de vida do
 * React (montagem por ref, re-mount quando as props mudam, limpeza no unmount).
 *
 * Todo componente do core tem contrapartida aqui - componente React para o
 * que desenha num container, hook para o que e global, modal/popover ou
 * controller sem UI. O mapa completo esta em ./cobertura.js e e cobrado por
 * teste.
 *
 * O CSS nao e importado automaticamente - importe uma vez no seu app:
 *   import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
 */
export {Pagination} from './Pagination.jsx';
export {InfoCard} from './InfoCard.jsx';
export {Badge} from './Badge.jsx';
export {Select} from './Select.jsx';
export {MultiSelect} from './MultiSelect.jsx';
export {DateInput} from './DateInput.jsx';
export {DataGrid} from './DataGrid.jsx';
export {LazySections} from './LazySections.jsx';
export {FileGallery} from './FileGallery.jsx';
export {FilterPanel} from './FilterPanel.jsx';
export {GridToolbar} from './GridToolbar.jsx';
export {FormToolbar} from './FormToolbar.jsx';
export {DynamicFields} from './DynamicFields.jsx';
export {DynamicPanel} from './DynamicPanel.jsx';
export {LinkedTabs} from './LinkedTabs.jsx';
export {CrudScreen} from './CrudScreen.jsx';
export {Tree} from './Tree.jsx';
export {PlanningTimeline} from './PlanningTimeline.jsx';
export {ResourceSchedule} from './ResourceSchedule.jsx';
export {DayBoard} from './DayBoard.jsx';
export {ColorInput} from './ColorInput.jsx';
export {
    useToast,
    useTooltip,
    useConfirm,
    useTreeResizer,
    useSearchModal,
    useLookupSuggest,
    useColumnFilter,
    useGridColumnConfig,
    useFieldLayoutEditor,
    useTreeDragDrop,
    usePlanningTimelineDragDrop,
    useResourceScheduleDragDrop,
    useDayBoardDragDrop,
    useColorPicker
} from './hooks.js';
export {useComponent} from './internal/useComponent.js';

// Reexporta o core para quem precisar da API imperativa direto.
export {
    Toast,
    Tooltip,
    ConfirmDialog,
    CustomSelect,
    DatePicker,
    TreeStructure,
    TreeResizer,
    SearchModal,
    LookupSuggest,
    ColumnFilter,
    GridColumnConfig,
    FieldLayoutEditor,
    TreeDragDrop,
    PlanningTimelineDragDrop,
    ResourceScheduleDragDrop,
    DayBoardDragDrop,
    ColorPicker,
    iconSvg,
    registerIcon,
    renderBadge,
    mergeSchemaLayout,
    toLayoutOverrides,
    validateRequired,
    createLocalStore
} from '@sk-tecnologia/dev-kit-ui';
