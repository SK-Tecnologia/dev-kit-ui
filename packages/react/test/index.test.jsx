/**
 * Guarda de contrato do pacote: wrapper novo precisa estar exportado no
 * índice, senão ele existe no repositório e não existe para quem instala.
 */
import {describe, expect, test} from 'vitest';
import * as pacote from '../src/index.js';

const COMPONENTES = [
    'Pagination', 'InfoCard', 'Select', 'DateInput', 'DataGrid', 'FileGallery', 'FilterPanel',
    'GridToolbar', 'FormToolbar', 'DynamicFields', 'Tree', 'PlanningTimeline', 'ResourceSchedule',
    'MultiSelect', 'LazySections', 'ColorInput', 'DynamicPanel', 'Badge', 'DayBoard', 'LinkedTabs', 'CrudScreen'
];
const HOOKS = [
    'useToast', 'useTooltip', 'useConfirm', 'useTreeResizer', 'useSearchModal', 'useLookupSuggest', 'useColumnFilter',
    'useGridColumnConfig', 'useTreeDragDrop', 'usePlanningTimelineDragDrop', 'useResourceScheduleDragDrop',
    'useFieldLayoutEditor', 'useColorPicker', 'useComponent', 'useDayBoardDragDrop'
];
const REEXPORTS_DO_CORE = [
    'Toast', 'Tooltip', 'ConfirmDialog', 'CustomSelect',
    'DatePicker', 'TreeStructure', 'TreeResizer', 'SearchModal', 'LookupSuggest', 'ColumnFilter', 'GridColumnConfig',
    'TreeDragDrop', 'PlanningTimelineDragDrop', 'ResourceScheduleDragDrop', 'DayBoardDragDrop',
    'FieldLayoutEditor', 'ColorPicker',
    'iconSvg', 'registerIcon', 'renderBadge',
    'mergeSchemaLayout', 'toLayoutOverrides', 'validateRequired', 'createLocalStore'
];

describe('índice', () => {
    test.each(COMPONENTES)('exporta o componente %s', (nome) => {
        // forwardRef devolve objeto; os demais são função.
        expect(['function', 'object']).toContain(typeof pacote[nome]);
        expect(pacote[nome]).toBeTruthy();
    });

    test.each(HOOKS)('exporta o hook %s', (nome) => {
        expect(typeof pacote[nome]).toBe('function');
    });

    test.each(REEXPORTS_DO_CORE)('reexporta %s do core', (nome) => {
        expect(pacote[nome]).toBeDefined();
    });

    test('não exporta nada inesperado', () => {
        const esperados = new Set([...COMPONENTES, ...HOOKS, ...REEXPORTS_DO_CORE]);
        const extras = Object.keys(pacote).filter((k) => !esperados.has(k));

        expect(extras).toEqual([]);
    });
});
