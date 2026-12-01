import {describe, test, expect, vi} from 'vitest';
import * as A from '../src/index.js';

/** Contrato publico: se mudar, mude tambem docs/api/sankhya-adapters.md. */
const API = [
    'mapDateType', 'fromDateType', 'FIELD_TYPES', 'mapFieldType', 'toDynamicField', 'toFieldGroups', 'fromTelaLayout',
    'descriptionFieldFor',
    'toSearchItems', 'toSearchFields', 'createLookupSource', 'fromSearchItem', 'fromSearchItems', 'toSearchModalOptions', 'toListOptions', 'fromListOptions',
    'mapToListOptions', 'toMenuItems', 'TOOLBAR_ACTIONS', 'toFormToolbarActions', 'toFormToolbarState', 'toPaginationOptions',
    'rowKey', 'toGridColumns', 'fromGridColumns', 'toGridOptions', 'toColumnConfig', 'fromColumnConfig',
    'mapFilterType', 'toFilterSections', 'fromFilterValues', 'toFilterValues', 'toFilterPanelOptions',
    'ION_TO_DK', 'TAB_ICONS', 'ICON_GLYPHS', 'registerIcons', 'mapIonIcon', 'toIonIcon', 'LEVEL_ICONS', 'mapLevelIcon',
    'isFixedTab', 'toLayoutTabs', 'fromLayoutTabs', 'toFieldLayoutEditorOptions', 'toSourceItem', 'toSourceField',
    'fromCreateTabData', 'toLazySection', 'toLazySections', 'toLazyColumns',
    'schemaFromRenderizarTela', 'schemaFromConfiguracao', 'linkedTabsFromConfiguracao',
    'createServiceCaller', 'toServiceError', 'unwrapResponse', 'createServerStore',
    'GRID_WIDTHS_PREFIX', 'migrateStorageKey', 'migrateGridWidths', 'migrateLegacyStorage', 'createLocalStoreWithLegacy',
    'VERSION'
];

describe('entrypoints', () => {
    test('index exporta exatamente a API documentada', () => {
        expect(Object.keys(A).sort()).toEqual([...API].sort());
        expect(A.VERSION).toBe('dev');
    });

    test('global.js publica window.DevKitUISankhya (e nada de MmsDevKitAdapters) e registra icones se a lib existir', async () => {
        const registrados = [];
        vi.stubGlobal('DevKitUI', {icons: {iconSvg: () => '', registerIcon: (n) => registrados.push(n)}});
        await import('../src/global.js');
        expect(Object.keys(window.DevKitUISankhya).sort()).toEqual([...API].sort());
        expect(window.MmsDevKitAdapters).toBeUndefined();
        expect(Object.isFrozen(window.DevKitUISankhya)).toBe(true);
        expect(registrados).toContain('box');
    });
});
