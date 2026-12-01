/**
 * @sk-tecnologia/dev-kit-ui-sankhya
 * ----------------------------------------------------------------------------
 * Adaptadores entre o formato da plataforma Sankhya (dicionario de dados,
 * esquema de abas/campos de tela, ServiceProxy e respostas dos controllers dos
 * addons) e o formato generico do @sk-tecnologia/dev-kit-ui (API em ingles).
 *
 * Funcoes puras e sem dependencia de runtime (nem do core): o pacote funciona
 * em ESM e no bundle IIFE (window.DevKitUISankhya) sem carregar nada alem
 * dele. Excecoes documentadas: createServiceCaller (chama o ServiceProxy),
 * migrate* / createLocalStoreWithLegacy (localStorage) e registerIcons
 * (registro de icones da lib).
 *
 * Referencia: docs/api/sankhya-adapters.md.
 */
export {
    mapDateType, fromDateType, FIELD_TYPES, mapFieldType, toDynamicField, toFieldGroups,
    fromTelaLayout, descriptionFieldFor
} from './fields.js';
export {
    toSearchItems, fromSearchItem, fromSearchItems, toSearchModalOptions,
    toListOptions, fromListOptions, mapToListOptions, toMenuItems,
    TOOLBAR_ACTIONS, toFormToolbarActions, toFormToolbarState, toPaginationOptions
} from './lists.js';
export {rowKey, toGridColumns, fromGridColumns, toGridOptions, toColumnConfig, fromColumnConfig} from './grid.js';
export {mapFilterType, toFilterSections, fromFilterValues, toFilterValues, toFilterPanelOptions} from './filters.js';
export {
    ION_TO_DK, TAB_ICONS, ICON_GLYPHS, registerIcons, mapIonIcon, toIonIcon, LEVEL_ICONS, mapLevelIcon
} from './icons.js';
export {
    isFixedTab, toLayoutTabs, fromLayoutTabs, toFieldLayoutEditorOptions,
    toSourceItem, toSourceField, fromCreateTabData, toLazySection, toLazySections, toLazyColumns
} from './layout.js';
export {schemaFromRenderizarTela, schemaFromConfiguracao, linkedTabsFromConfiguracao} from './schema.js';
export {createServiceCaller, toServiceError, unwrapResponse} from './service.js';
export {createServerStore} from './preferences.js';
export {toSearchFields, createLookupSource} from './lookups.js';
export {
    GRID_WIDTHS_PREFIX, migrateStorageKey, migrateGridWidths, migrateLegacyStorage, createLocalStoreWithLegacy
} from './storage.js';

/** Versao do pacote (injetada no build; 'dev' nos testes). */
export const VERSION = typeof __DK_SANKHYA_VERSION__ !== 'undefined' ? __DK_SANKHYA_VERSION__ : 'dev';
