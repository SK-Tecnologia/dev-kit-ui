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
ctx.document = {
    createElement: noFake,
    body: {appendChild() {}, contains: () => false},
    getElementById: () => null,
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
['SkToast', 'SkTooltip', 'SkConfirmDialog', 'SkPaginador', 'SkInfoCard', 'SkUI']
    .forEach((n) => checar('window.' + n, Boolean(ctx[n])));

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

if (falhas.length) {
    console.error('\n' + falhas.length + ' verificacao(oes) falharam');
    process.exit(1);
}
console.log('\ntodas as verificacoes passaram');
