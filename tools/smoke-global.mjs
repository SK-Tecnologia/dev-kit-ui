/**
 * smoke-global.mjs
 * ----------------------------------------------------------------------------
 * Verifica o caminho de consumo do ADDON (dist/dev-kit-ui.global.js) sem precisar
 * de browser: carrega o bundle IIFE num contexto de vm com um document minimo
 * e confere que os globais window.* saem publicados.
 *
 * Existe porque esse caminho nao e exercitado por nenhum import de teste - um
 * erro nele so apareceria dentro do Sankhya, na tela do piloto. Ja pegou uma
 * colisao real: o Rollup atribuia os exports do bundle a `DevKitUI` e sobrescrevia
 * o namespace montado em src/global.js.
 *
 *   node tools/smoke-global.mjs
 */
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundle = resolve(raiz, 'packages/core/dist/dev-kit-ui.global.js');

if (!fs.existsSync(bundle)) {
    console.error('dist nao construido - rode `npm run build` antes');
    process.exit(1);
}

const noFake = () => ({
    style: {},
    setAttribute() {},
    appendChild() {},
    classList: {add() {}, remove() {}, toggle() {}},
    querySelectorAll: () => [],
    querySelector: () => null
});

const ctx = {};
ctx.window = ctx;
ctx.self = ctx;
// Stubs do minimo que os componentes tocam no momento do load (CustomSelect
// e Tooltip registram listeners globais ao serem importados).
ctx.addEventListener = () => {};
ctx.removeEventListener = () => {};
ctx.innerWidth = 1280;
ctx.innerHeight = 800;
ctx.requestAnimationFrame = (fn) => fn();
ctx.getComputedStyle = () => ({overflow: 'visible', overflowX: 'visible', overflowY: 'visible'});
ctx.document = {
    createElement: noFake,
    body: {appendChild() {}, contains: () => false, classList: {add() {}, remove() {}}},
    documentElement: {clientWidth: 1280, clientHeight: 800},
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {}
};

vm.createContext(ctx);
vm.runInContext(fs.readFileSync(bundle, 'utf8'), ctx);

const falhas = [];
const checar = (nome, ok) => {
    console.log((ok ? '  ok   ' : '  FALHA') + ' ' + nome);
    if (!ok) {
        falhas.push(nome);
    }
};

console.log('globais publicados');
[
    'Toast', 'Tooltip', 'ConfirmDialog', 'Pagination', 'InfoCard',
    'CustomSelect', 'DatePicker', 'SearchModal', 'ColumnFilter',
    'FileGallery', 'FilterPanel', 'DataGrid', 'GridColumnConfig',
    'GridToolbar', 'FormToolbar',
    'DynamicFields', 'Tree', 'TreeDragDrop',
    'PlanningTimeline', 'PlanningTimelineDragDrop',
    'ResourceSchedule', 'ResourceScheduleDragDrop', 'DayBoard', 'DayBoardDragDrop',
    'TreeStructure', 'TreeResizer', 'MultiSelect', 'ColorPicker', 'FieldLayoutEditor',
    'LazySections', 'DynamicPanel', 'DevKitUI'
].forEach((n) => checar('window.' + n, Boolean(ctx[n])));

console.log('namespace DevKitUI');
checar('DevKitUI.VERSION', Boolean(ctx.DevKitUI?.VERSION));
checar('DevKitUI.icons', Boolean(ctx.DevKitUI?.icons?.iconSvg));

console.log('registry de icones');
const {iconSvg} = ctx.DevKitUI.icons;
checar('iconSvg("check") devolve svg', iconSvg('check').startsWith('<svg'));
checar('alias ionicons "chevron-back"', iconSvg('chevron-back').startsWith('<svg'));
checar('iconSvg desconhecido devolve ""', iconSvg('nao-existe') === '');

console.log('comportamento basico');
const p = new ctx.Pagination({page: 2, pageSize: 10, total: 137});
checar('Pagination calcula 14 paginas', p._totalPaginas() === 14);

const dp = new ctx.DatePicker();
checar('DatePicker mascara data', dp.maskInput('01022026', 'date') === '01/02/2026');
checar('DatePicker valida data real', dp.parseValue('31/02/2026', 'date') === null);
// Aceita . - / ou espaco como separador, mas exige os 8 digitos (01.02.2026,
// nao 1.2.2026) - comportamento da origem, preservado no porte.
checar('DatePicker normaliza datetime', dp.parseValue('01.02.2026 0930', 'datetime') === '01/02/2026 09:30');
checar('DatePicker recusa data com digitos faltando', dp.parseValue('1.2.2026', 'date') === null);

const te = new ctx.TreeStructure();
const raizes = te.buildTree([
    {id: 1, parentId: null, order: 2},
    {id: 2, parentId: null, order: 1},
    {id: 3, parentId: 2, order: 1}
]);
checar('TreeStructure ordena e aninha', raizes.length === 2 && raizes[0].id === 2 && raizes[0].children.length === 1);

console.log('utilitarios novos');
checar('colorUtils.hexToRgba', ctx.DevKitUI.colorUtils?.hexToRgba('#ff0000').r === 255);
checar('colorUtils.DEFAULT_COLOR_PALETTE', Array.isArray(ctx.DevKitUI.colorUtils?.DEFAULT_COLOR_PALETTE));
checar('colorUtils.DEFAULT_RECENT_STORAGE_KEY', typeof ctx.DevKitUI.colorUtils?.DEFAULT_RECENT_STORAGE_KEY === 'string');
checar('select.closeAllSelects', typeof ctx.DevKitUI.select?.closeAllSelects === 'function');
['renderDynamicFields', 'renderDynamicField', 'wireDynamicFields', 'defaultDescriptionField', 'formatDisplayDate']
    .forEach((n) => checar('dynamicFields.' + n, typeof ctx.DevKitUI.dynamicFields?.[n] === 'function'));
checar('dynamicFields.formatDisplayDate le ISO como data local',
    ctx.DevKitUI.dynamicFields?.formatDisplayDate('2026-01-05') === '05/01/2026');
checar('layout.normalizeLayout', typeof ctx.DevKitUI.layout?.normalizeLayout === 'function');
checar('layout.groupFields', typeof ctx.DevKitUI.layout?.groupFields === 'function');
checar('layout.FIELD_LAYOUT_PROPERTIES', Array.isArray(ctx.DevKitUI.layout?.FIELD_LAYOUT_PROPERTIES));
checar('filters.FILTER_CONDITIONS', Array.isArray(ctx.DevKitUI.filters?.FILTER_CONDITIONS));
checar('files.FILE_TYPE_ICONS', Boolean(ctx.DevKitUI.files?.FILE_TYPE_ICONS?.PDF));
checar('files.IMAGE_TYPES', ctx.DevKitUI.files?.IMAGE_TYPES?.PNG === true);
checar('dates.addDays', ctx.DevKitUI.dates?.addDays('2026-01-10', 1) === '2026-01-11');
checar('dates.diffDays', ctx.DevKitUI.dates?.diffDays('2026-01-10', '2026-01-13') === 3);
checar('dom.escapeAttr', ctx.DevKitUI.dom?.escapeAttr('"') === '&quot;');
checar('dom.escapeHtml', typeof ctx.DevKitUI.dom?.escapeHtml === 'function');
['renderFormToolbarLeft', 'renderFormToolbarRight', 'renderFormToolbarMenu']
    .forEach((n) => checar('formToolbar.' + n, typeof ctx.DevKitUI.formToolbar?.[n] === 'function'));
checar('badge.renderBadge',
    ctx.DevKitUI.badge?.renderBadge({text: 'Aberta', variant: 'info'}) === '<span class="dk-badge dk-badge--info">Aberta</span>');
checar('icone novo "people-outline"', iconSvg('people-outline').startsWith('<svg'));
checar('utilitarios nao vazam em window',
    ['closeAllSelects', 'formatDisplayDate', 'normalizeLayout', 'FIELD_LAYOUT_PROPERTIES',
        'FILTER_CONDITIONS', 'FILE_TYPE_ICONS', 'IMAGE_TYPES', 'diffDays', 'addDays', 'escapeHtml', 'escapeAttr',
        'renderFormToolbarLeft', 'renderBadge']
        .every((n) => ctx[n] === undefined));

if (falhas.length) {
    console.error('\n' + falhas.length + ' verificacao(oes) falharam');
    process.exit(1);
}
console.log('\ntodas as verificacoes passaram');
