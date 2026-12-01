/**
 * cobertura.js
 * ----------------------------------------------------------------------------
 * Mapa "componente do core -> contrapartida React". E a fonte da regra "o
 * React tem tudo que o core tem": o teste test/cobertura.test.jsx cruza este
 * mapa com os exports do core e falha se um componente novo for portado
 * para o core sem ganhar entrada aqui.
 *
 * Tipos de contrapartida:
 *   - componente: desenha dentro de um container - vira componente React;
 *   - hook: e global, e modal/popover pendurado no body, ou e controller sem
 *     UI - vira hook;
 *   - utilitario: logica pura, sem DOM nem ciclo de vida - o React usa a
 *     propria classe do core, reexportada pelo pacote.
 */
export const COBERTURA_DO_CORE = Object.freeze({
    Toast: {tipo: 'hook', react: 'useToast'},
    Tooltip: {tipo: 'hook', react: 'useTooltip'},
    ConfirmDialog: {tipo: 'hook', react: 'useConfirm'},
    Pagination: {tipo: 'componente', react: 'Pagination'},
    InfoCard: {tipo: 'componente', react: 'InfoCard'},
    CustomSelect: {tipo: 'componente', react: 'Select'},
    DatePicker: {tipo: 'componente', react: 'DateInput'},
    SearchModal: {tipo: 'hook', react: 'useSearchModal'},
    LookupSuggest: {tipo: 'hook', react: 'useLookupSuggest'},
    ColumnFilter: {tipo: 'hook', react: 'useColumnFilter'},
    FileGallery: {tipo: 'componente', react: 'FileGallery'},
    FilterPanel: {tipo: 'componente', react: 'FilterPanel'},
    DataGrid: {tipo: 'componente', react: 'DataGrid'},
    GridColumnConfig: {tipo: 'hook', react: 'useGridColumnConfig'},
    GridToolbar: {tipo: 'componente', react: 'GridToolbar'},
    FormToolbar: {tipo: 'componente', react: 'FormToolbar'},
    DynamicFields: {tipo: 'componente', react: 'DynamicFields'},
    Tree: {tipo: 'componente', react: 'Tree'},
    TreeDragDrop: {tipo: 'hook', react: 'useTreeDragDrop'},
    TreeStructure: {tipo: 'utilitario', react: 'TreeStructure'},
    TreeResizer: {tipo: 'hook', react: 'useTreeResizer'},
    PlanningTimeline: {tipo: 'componente', react: 'PlanningTimeline'},
    PlanningTimelineDragDrop: {tipo: 'hook', react: 'usePlanningTimelineDragDrop'},
    ResourceSchedule: {tipo: 'componente', react: 'ResourceSchedule'},
    ResourceScheduleDragDrop: {tipo: 'hook', react: 'useResourceScheduleDragDrop'},
    DayBoard: {tipo: 'componente', react: 'DayBoard'},
    DayBoardDragDrop: {tipo: 'hook', react: 'useDayBoardDragDrop'},
    MultiSelect: {tipo: 'componente', react: 'MultiSelect'},
    ColorPicker: {tipo: 'hook', react: 'useColorPicker'},
    FieldLayoutEditor: {tipo: 'hook', react: 'useFieldLayoutEditor'},
    LazySections: {tipo: 'componente', react: 'LazySections'},
    DynamicPanel: {tipo: 'componente', react: 'DynamicPanel'},
    LinkedTabs: {tipo: 'componente', react: 'LinkedTabs'},
    CrudScreen: {tipo: 'componente', react: 'CrudScreen'}
});
