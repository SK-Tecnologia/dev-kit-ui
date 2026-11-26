/**
 * smoke-global.mjs
 * ----------------------------------------------------------------------------
 * Verifica o caminho de consumo do ADDON (dist/sk-ui.global.js) sem precisar
 * de browser: carrega o bundle IIFE num contexto de vm com um document minimo
 * e confere que os globais window.Sk* saem publicados.
 *
 * Existe porque esse caminho nao e exercitado por nenhum import de teste - um
 * erro nele so apareceria dentro do Sankhya, na tela do piloto. Ja pegou uma
 * colisao real: o Rollup atribuia os exports do bundle a `SkUI` e sobrescrevia
 * o namespace montado em src/global.js.
 *
 *   node tools/smoke-global.mjs
 */
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundle = resolve(raiz, 'packages/core/dist/sk-ui.global.js');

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
// Stubs do minimo que os componentes tocam no momento do load (SkCustomSelect
// e SkTooltip registram listeners globais ao serem importados).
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
    'SkToast', 'SkTooltip', 'SkConfirmDialog', 'SkPaginador', 'SkInfoCard',
    'SkCustomSelect', 'SkDatePicker', 'SkSearchModal', 'SkFiltroColuna',
    'SkFileGallery', 'SkFiltroLateral', 'SkDataGrid', 'SkGridColumnConfig',
    'SkGridToolbar', 'SkFormToolbar',
    'SkCamposDinamicos', 'SkTree', 'SkTreeDragDrop',
    'SkPlanningTimeline', 'SkPlanningTimelineDragDrop',
    'SkAgendaTecnicos', 'SkAgendaTecnicosDragDrop',
    'SkTreeEstrutura', 'SkTreeResizer', 'SkUI'
].forEach((n) => checar('window.' + n, Boolean(ctx[n])));

console.log('namespace SkUI');
checar('SkUI.VERSION', Boolean(ctx.SkUI?.VERSION));
checar('SkUI.icones', Boolean(ctx.SkUI?.icones?.icone));

console.log('registry de icones');
const {icone} = ctx.SkUI.icones;
checar('icone("check") devolve svg', icone('check').startsWith('<svg'));
checar('alias ionicons "chevron-back"', icone('chevron-back').startsWith('<svg'));
checar('icone desconhecido devolve ""', icone('nao-existe') === '');

console.log('comportamento basico');
const p = new ctx.SkPaginador({pagina: 2, tamanhoPagina: 10, total: 137});
checar('SkPaginador calcula 14 paginas', p._totalPaginas() === 14);

const dp = new ctx.SkDatePicker();
checar('SkDatePicker mascara data', dp.maskInput('01022026', 'DATA') === '01/02/2026');
checar('SkDatePicker valida data real', dp.parseValue('31/02/2026', 'DATA') === null);
// Aceita . - / ou espaco como separador, mas exige os 8 digitos (01.02.2026,
// nao 1.2.2026) - comportamento da origem, preservado no porte.
checar('SkDatePicker normaliza DATA_HORA', dp.parseValue('01.02.2026 0930', 'DATA_HORA') === '01/02/2026 09:30');
checar('SkDatePicker recusa data com digitos faltando', dp.parseValue('1.2.2026', 'DATA') === null);

const te = new ctx.SkTreeEstrutura();
const raizes = te.construirArvore([
    {codMap: 1, codMapPai: null, sequencia: 2},
    {codMap: 2, codMapPai: null, sequencia: 1},
    {codMap: 3, codMapPai: 2, sequencia: 1}
]);
checar('SkTreeEstrutura ordena e aninha', raizes.length === 2 && raizes[0].codMap === 2 && raizes[0].filhos.length === 1);

if (falhas.length) {
    console.error('\n' + falhas.length + ' verificacao(oes) falharam');
    process.exit(1);
}
console.log('\ntodas as verificacoes passaram');
