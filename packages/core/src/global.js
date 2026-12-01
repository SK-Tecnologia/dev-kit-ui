/**
 * global.js
 * ----------------------------------------------------------------------------
 * Entrypoint IIFE para o addon Sankhya (Add-on Studio HTML5, script classico
 * sem bundler). Publica cada componente em window sem prefixo (window.Toast,
 * window.ConfirmDialog, window.DatePicker, ...) e agregado em window.DevKitUI.
 * Os nomes antigos do addon (window.SkToast, ...) NAO sao mais publicados: ao
 * migrar, a tela troca os <script src="components/SkX/SkX.js"> do launcher
 * .body por um unico <script src="components/dev-kit-ui/dev-kit-ui.global.js">
 * e os controllers passam a chamar os nomes novos.
 *
 * Reexporta de ./index.js (e nao dos componentes direto) de proposito: assim
 * o CSS emitido por este build e o mesmo do build ESM, e nao existe risco de
 * o arquivo global sair sem os tokens/base que os componentes precisam.
 *
 * Este arquivo NAO exporta nada de proposito: num build IIFE, o Rollup
 * atribui os exports do modulo ao global nomeado em build.lib.name, o que
 * sobrescreveria o window.DevKitUI montado aqui embaixo por um objeto sem o
 * namespace `icons`. Entry de efeito colateral, so.
 */
import {
    Toast,
    Tooltip,
    ConfirmDialog,
    Pagination,
    InfoCard,
    CustomSelect,
    MultiSelect,
    DatePicker,
    SearchModal,
    LookupSuggest,
    highlightTerm,
    ColumnFilter,
    FileGallery,
    FilterPanel,
    DataGrid,
    LazySections,
    GridColumnConfig,
    FieldLayoutEditor,
    GridToolbar,
    FormToolbar,
    DynamicFields,
    DynamicPanel,
    LinkedTabs,
    CrudScreen,
    mergeSchemaLayout,
    normalizeSchema,
    toLayoutOverrides,
    validateRequired,
    createLocalStore,
    isTruthyFlag,
    LAYOUT_FIELD_PROPERTIES,
    mergeLinkedTabs,
    toLinkedTabsEditorTabs,
    Tree,
    TreeDragDrop,
    PlanningTimeline,
    PlanningTimelineDragDrop,
    ResourceSchedule,
    ResourceScheduleDragDrop,
    DayBoard,
    DayBoardDragDrop,
    TreeStructure,
    TreeResizer,
    ColorPicker,
    isValidHex,
    normalizeHex,
    hexToRgba,
    rgbaToHex,
    rgbToHsv,
    hsvToRgb,
    hexToHsv,
    hsvToHex,
    getRecentColors,
    addRecentColor,
    clearRecentColors,
    DEFAULT_COLOR_PALETTE,
    DEFAULT_RECENT_STORAGE_KEY,
    closeAllSelects,
    renderFormToolbarLeft,
    renderFormToolbarRight,
    renderFormToolbarMenu,
    renderBadge,
    BADGE_VARIANTS,
    renderDynamicFields,
    renderDynamicField,
    wireDynamicFields,
    defaultDescriptionField,
    formatDisplayDate,
    normalizeLayout,
    groupFields,
    FIELD_LAYOUT_PROPERTIES,
    FILTER_CONDITIONS,
    FILE_TYPE_ICONS,
    IMAGE_TYPES,
    diffDays,
    addDays,
    escapeHtml,
    escapeAttr,
    iconSvg,
    ICONS,
    registerIcon,
    renderIcons,
    VERSION
} from './index.js';

if (typeof window !== 'undefined') {
    window.Toast = Toast;
    window.Tooltip = Tooltip;
    window.ConfirmDialog = ConfirmDialog;
    window.Pagination = Pagination;
    window.InfoCard = InfoCard;
    window.CustomSelect = CustomSelect;
    window.MultiSelect = MultiSelect;
    window.DatePicker = DatePicker;
    window.SearchModal = SearchModal;
    window.LookupSuggest = LookupSuggest;
    window.ColumnFilter = ColumnFilter;
    window.FileGallery = FileGallery;
    window.FilterPanel = FilterPanel;
    window.DataGrid = DataGrid;
    window.LazySections = LazySections;
    window.GridColumnConfig = GridColumnConfig;
    window.FieldLayoutEditor = FieldLayoutEditor;
    window.GridToolbar = GridToolbar;
    window.FormToolbar = FormToolbar;
    window.DynamicFields = DynamicFields;
    window.DynamicPanel = DynamicPanel;
    window.LinkedTabs = LinkedTabs;
    window.CrudScreen = CrudScreen;
    window.Tree = Tree;
    window.TreeDragDrop = TreeDragDrop;
    window.PlanningTimeline = PlanningTimeline;
    window.PlanningTimelineDragDrop = PlanningTimelineDragDrop;
    window.ResourceSchedule = ResourceSchedule;
    window.ResourceScheduleDragDrop = ResourceScheduleDragDrop;
    window.DayBoard = DayBoard;
    window.DayBoardDragDrop = DayBoardDragDrop;
    window.TreeStructure = TreeStructure;
    window.TreeResizer = TreeResizer;
    window.ColorPicker = ColorPicker;

    // Namespace agregado - preferir este em codigo novo; os globais soltos
    // acima existem so para compatibilidade com as telas atuais do addon.
    window.DevKitUI = {
        VERSION,
        Toast,
        Tooltip,
        ConfirmDialog,
        Pagination,
        InfoCard,
        CustomSelect,
        MultiSelect,
        DatePicker,
        SearchModal,
        LookupSuggest,
        ColumnFilter,
        FileGallery,
        FilterPanel,
        DataGrid,
        LazySections,
        GridColumnConfig,
        FieldLayoutEditor,
        GridToolbar,
        FormToolbar,
        DynamicFields,
        DynamicPanel,
        LinkedTabs,
        CrudScreen,
        Tree,
        TreeDragDrop,
        PlanningTimeline,
        PlanningTimelineDragDrop,
        ResourceSchedule,
        ResourceScheduleDragDrop,
        DayBoard,
        DayBoardDragDrop,
        TreeStructure,
        TreeResizer,
        ColorPicker,
        colorUtils: {
            isValidHex, normalizeHex, hexToRgba, rgbaToHex, rgbToHsv, hsvToRgb, hexToHsv, hsvToHex,
            getRecentColors, addRecentColor, clearRecentColors,
            DEFAULT_COLOR_PALETTE, DEFAULT_RECENT_STORAGE_KEY
        },
        // Utilitarios ESM agrupados por assunto (nada solto em window):
        // mesmos nomes do import ESM, so que dentro do namespace.
        select: {closeAllSelects},
        formToolbar: {renderFormToolbarLeft, renderFormToolbarRight, renderFormToolbarMenu},
        badge: {renderBadge, BADGE_VARIANTS},
        dynamicFields: {
            renderDynamicFields, renderDynamicField, wireDynamicFields,
            defaultDescriptionField, formatDisplayDate
        },
        layout: {normalizeLayout, groupFields, FIELD_LAYOUT_PROPERTIES},
        schema: {
            mergeSchemaLayout, normalizeSchema, toLayoutOverrides, validateRequired,
            createLocalStore, isTruthyFlag, LAYOUT_FIELD_PROPERTIES, mergeLinkedTabs, toLinkedTabsEditorTabs
        },
        filters: {FILTER_CONDITIONS},
        lookup: {highlightTerm},
        files: {FILE_TYPE_ICONS, IMAGE_TYPES},
        dates: {diffDays, addDays},
        dom: {escapeHtml, escapeAttr},
        icons: {iconSvg, ICONS, registerIcon, renderIcons}
    };
}
