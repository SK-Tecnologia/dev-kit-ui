/**
 * @sk-tecnologia/dev-kit-ui
 * ----------------------------------------------------------------------------
 * Entrypoint ESM - consumo por bundler (React, Vite, Next, Webpack):
 *
 *   import {Toast, ConfirmDialog} from '@sk-tecnologia/dev-kit-ui';
 *   import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
 *
 * Para addon Sankhya (script classico, sem bundler) use dist/dev-kit-ui.global.js,
 * que publica cada componente em window SEM prefixo (window.DataGrid,
 * window.Toast...) e tudo agregado em window.DevKitUI, com os utilitarios em
 * namespaces (DevKitUI.icons, DevKitUI.formToolbar...). Os nomes antigos
 * window.Sk* NAO sao publicados - ver src/global.js.
 */
import './styles/index.css';

export {Toast, show as toastShow, dismiss as toastDismiss} from './components/toast/toast.js';
export {Tooltip} from './components/tooltip/tooltip.js';
export {ConfirmDialog} from './components/confirm-dialog/confirm-dialog.js';
export {Pagination} from './components/pagination/pagination.js';
export {InfoCard} from './components/info-card/info-card.js';
export {renderBadge, BADGE_VARIANTS} from './components/badge/badge.js';
export {CustomSelect, closeAll as closeAllSelects} from './components/custom-select/custom-select.js';
export {MultiSelect} from './components/multi-select/multi-select.js';
export {DatePicker} from './components/date-picker/date-picker.js';
export {SearchModal} from './components/search-modal/search-modal.js';
export {LookupSuggest, highlightTerm} from './components/lookup-suggest/lookup-suggest.js';
export {ColumnFilter, FILTER_CONDITIONS} from './components/column-filter/column-filter.js';
export {FileGallery, FILE_TYPE_ICONS, IMAGE_TYPES} from './components/file-gallery/file-gallery.js';
export {FilterPanel} from './components/filter-panel/filter-panel.js';
export {DataGrid} from './components/data-grid/data-grid.js';
export {LazySections} from './components/lazy-sections/lazy-sections.js';
export {GridColumnConfig} from './components/grid-column-config/grid-column-config.js';
export {FieldLayoutEditor, FIELD_LAYOUT_PROPERTIES} from './components/field-layout-editor/field-layout-editor.js';
export {GridToolbar} from './components/grid-toolbar/grid-toolbar.js';
export {
    FormToolbar,
    renderLeft as renderFormToolbarLeft,
    renderRight as renderFormToolbarRight,
    renderActionsMenu as renderFormToolbarMenu
} from './components/form-toolbar/form-toolbar.js';
export {
    DynamicFields,
    renderFields as renderDynamicFields,
    renderField as renderDynamicField,
    wire as wireDynamicFields,
    defaultDescriptionField,
    formatDisplayDate
} from './components/dynamic-fields/dynamic-fields.js';
export {DynamicPanel, normalizeLayout, groupFields} from './components/dynamic-panel/dynamic-panel.js';
export {
    mergeSchemaLayout,
    normalizeSchema,
    toLayoutOverrides,
    validateRequired,
    createLocalStore,
    isTruthyFlag,
    LAYOUT_FIELD_PROPERTIES,
    mergeLinkedTabs,
    toLinkedTabsEditorTabs
} from './components/field-schema/field-schema.js';
export {LinkedTabs} from './components/linked-tabs/linked-tabs.js';
export {CrudScreen} from './components/crud-screen/crud-screen.js';
export {Tree} from './components/tree/tree.js';
export {TreeDragDrop} from './components/tree/tree-drag-drop.js';
export {PlanningTimeline, diffDays, addDays} from './components/planning-timeline/planning-timeline.js';
export {PlanningTimelineDragDrop} from './components/planning-timeline/planning-timeline-drag-drop.js';
export {ResourceSchedule} from './components/resource-schedule/resource-schedule.js';
export {ResourceScheduleDragDrop} from './components/resource-schedule/resource-schedule-drag-drop.js';
export {DayBoard} from './components/day-board/day-board.js';
export {DayBoardDragDrop} from './components/day-board/day-board-drag-drop.js';
export {TreeStructure} from './components/tree/tree-structure.js';
export {TreeResizer} from './components/tree/tree-resizer.js';
export {ColorPicker} from './components/color-picker/color-picker.js';
export {
    isValidHex,
    normalizeHex,
    hexToRgba,
    rgbaToHex,
    rgbToHsv,
    hsvToRgb,
    hexToHsv,
    hsvToHex
} from './components/color-picker/color-utils.js';
export {
    DEFAULT_COLOR_PALETTE,
    DEFAULT_RECENT_STORAGE_KEY,
    getRecentColors,
    addRecentColor,
    clearRecentColors
} from './components/color-picker/color-palette.js';

export {iconSvg, ICONS, registerIcon, renderIcons} from './icons/index.js';
export {escapeHtml, escapeAttr} from './internal/dom.js';

/** Versao da biblioteca, util para log/diagnostico no console do addon. */
export const VERSION = '0.3.1';
