/**
 * Guarda de contrato: todo componente precisa estar exportado nos DOIS
 * caminhos de consumo — o ESM (React/bundler) e os globais do IIFE (addon
 * Sankhya). Esquecer um dos dois é o erro mais fácil de cometer ao portar o
 * próximo componente, e não aparece em nenhum outro teste.
 */
import {describe, expect, test} from 'vitest';
import * as core from '../src/index.js';

const COMPONENTES = [
    'Toast',
    'Tooltip',
    'ConfirmDialog',
    'Pagination',
    'InfoCard',
    'CustomSelect',
    'DatePicker',
    'SearchModal',
    'LookupSuggest',
    'ColumnFilter',
    'FileGallery',
    'FilterPanel',
    'DataGrid',
    'GridColumnConfig',
    'GridToolbar',
    'FormToolbar',
    'DynamicFields',
    'Tree',
    'TreeDragDrop',
    'PlanningTimeline',
    'PlanningTimelineDragDrop',
    'ResourceSchedule',
    'ResourceScheduleDragDrop',
    'DayBoard',
    'DayBoardDragDrop',
    'TreeStructure',
    'TreeResizer',
    'MultiSelect',
    'ColorPicker',
    'FieldLayoutEditor',
    'LazySections',
    'DynamicPanel',
    'LinkedTabs',
    'CrudScreen'
];

describe('índice ESM', () => {
    test.each(COMPONENTES)('exporta %s', (nome) => {
        expect(core[nome]).toBeDefined();
    });

    test('exporta os utilitários públicos', () => {
        ['iconSvg', 'ICONS', 'registerIcon', 'renderIcons', 'escapeHtml', 'escapeAttr', 'closeAllSelects',
            'renderDynamicFields', 'renderDynamicField', 'wireDynamicFields', 'defaultDescriptionField',
            'formatDisplayDate', 'normalizeLayout', 'groupFields', 'FIELD_LAYOUT_PROPERTIES',
            'DEFAULT_COLOR_PALETTE', 'DEFAULT_RECENT_STORAGE_KEY', 'diffDays', 'addDays',
            'FILTER_CONDITIONS', 'FILE_TYPE_ICONS', 'IMAGE_TYPES',
            'renderFormToolbarLeft', 'renderFormToolbarRight', 'renderFormToolbarMenu',
            'renderBadge', 'BADGE_VARIANTS', 'highlightTerm', 'mergeSchemaLayout', 'normalizeSchema', 'toLayoutOverrides',
            'validateRequired', 'createLocalStore', 'isTruthyFlag', 'LAYOUT_FIELD_PROPERTIES']
            .forEach((nome) => expect(core[nome], nome).toBeDefined());
    });

    test('VERSION bate com o package.json', async () => {
        const pkg = await import('../package.json', {with: {type: 'json'}});
        expect(core.VERSION).toBe(pkg.default.version);
    });
});

describe('globais do IIFE', () => {
    test('publica cada componente em window e no namespace DevKitUI', async () => {
        await import('../src/global.js');

        COMPONENTES.forEach((nome) => {
            expect(window[nome], 'window.' + nome).toBeDefined();
            expect(window.DevKitUI[nome], 'DevKitUI.' + nome).toBeDefined();
            expect(window[nome]).toBe(core[nome]);
        });

        expect(window.DevKitUI.VERSION).toBe(core.VERSION);
        expect(window.DevKitUI.icons.iconSvg).toBe(core.iconSvg);
    });

    test('publica os utilitários ESM em namespaces do DevKitUI, sem poluir window', async () => {
        await import('../src/global.js');
        const ns = window.DevKitUI;
        const esperado = {
            select: ['closeAllSelects'],
            formToolbar: ['renderFormToolbarLeft', 'renderFormToolbarRight', 'renderFormToolbarMenu'],
            badge: ['renderBadge', 'BADGE_VARIANTS'],
            dynamicFields: ['renderDynamicFields', 'renderDynamicField', 'wireDynamicFields',
                'defaultDescriptionField', 'formatDisplayDate'],
            layout: ['normalizeLayout', 'groupFields', 'FIELD_LAYOUT_PROPERTIES'],
            colorUtils: ['DEFAULT_COLOR_PALETTE', 'DEFAULT_RECENT_STORAGE_KEY', 'getRecentColors'],
            filters: ['FILTER_CONDITIONS'],
            lookup: ['highlightTerm'],
            files: ['FILE_TYPE_ICONS', 'IMAGE_TYPES'],
            dates: ['diffDays', 'addDays'],
            schema: ['mergeSchemaLayout', 'normalizeSchema', 'toLayoutOverrides', 'validateRequired',
                'createLocalStore', 'isTruthyFlag', 'LAYOUT_FIELD_PROPERTIES'],
            dom: ['escapeHtml', 'escapeAttr']
        };
        Object.keys(esperado).forEach((grupo) => {
            esperado[grupo].forEach((nome) => {
                expect(ns[grupo][nome], 'DevKitUI.' + grupo + '.' + nome).toBe(core[nome]);
                expect(window[nome], 'window.' + nome).toBeUndefined();
            });
        });
    });
});
