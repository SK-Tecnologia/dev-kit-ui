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
export const COBERTURA_DO_CORE: Readonly<{
    Toast: {
        tipo: string;
        react: string;
    };
    Tooltip: {
        tipo: string;
        react: string;
    };
    ConfirmDialog: {
        tipo: string;
        react: string;
    };
    Pagination: {
        tipo: string;
        react: string;
    };
    InfoCard: {
        tipo: string;
        react: string;
    };
    CustomSelect: {
        tipo: string;
        react: string;
    };
    DatePicker: {
        tipo: string;
        react: string;
    };
    SearchModal: {
        tipo: string;
        react: string;
    };
    LookupSuggest: {
        tipo: string;
        react: string;
    };
    ColumnFilter: {
        tipo: string;
        react: string;
    };
    FileGallery: {
        tipo: string;
        react: string;
    };
    FilterPanel: {
        tipo: string;
        react: string;
    };
    DataGrid: {
        tipo: string;
        react: string;
    };
    GridColumnConfig: {
        tipo: string;
        react: string;
    };
    GridToolbar: {
        tipo: string;
        react: string;
    };
    FormToolbar: {
        tipo: string;
        react: string;
    };
    DynamicFields: {
        tipo: string;
        react: string;
    };
    Tree: {
        tipo: string;
        react: string;
    };
    TreeDragDrop: {
        tipo: string;
        react: string;
    };
    TreeStructure: {
        tipo: string;
        react: string;
    };
    TreeResizer: {
        tipo: string;
        react: string;
    };
    PlanningTimeline: {
        tipo: string;
        react: string;
    };
    PlanningTimelineDragDrop: {
        tipo: string;
        react: string;
    };
    ResourceSchedule: {
        tipo: string;
        react: string;
    };
    ResourceScheduleDragDrop: {
        tipo: string;
        react: string;
    };
    DayBoard: {
        tipo: string;
        react: string;
    };
    DayBoardDragDrop: {
        tipo: string;
        react: string;
    };
    MultiSelect: {
        tipo: string;
        react: string;
    };
    ColorPicker: {
        tipo: string;
        react: string;
    };
    FieldLayoutEditor: {
        tipo: string;
        react: string;
    };
    LazySections: {
        tipo: string;
        react: string;
    };
    DynamicPanel: {
        tipo: string;
        react: string;
    };
    LinkedTabs: {
        tipo: string;
        react: string;
    };
    CrudScreen: {
        tipo: string;
        react: string;
    };
}>;
