/**
 * setup.js - roda antes de cada arquivo de teste (vitest.config.js#setupFiles).
 * Só higiene de ambiente; os utilitários ficam em test/helpers.js.
 */
import {afterEach, beforeEach} from 'vitest';

/**
 * `localStorage` não chega aos testes: o Node 26 reserva o nome globalmente e
 * só o ativa com `--localstorage-file`, e o ambiente jsdom do Vitest não
 * sobrescreve o global já existente pelo do jsdom. SkTreeResizer persiste a
 * largura nele, então instalamos um Storage em memória — determinístico e
 * limpo a cada teste, o que é melhor que o real de qualquer forma.
 *
 * O caminho "localStorage indisponível" (modo privado, cookies bloqueados)
 * é coberto à parte, em SkTreeResizer.test.js.
 */
if (typeof globalThis.localStorage === 'undefined') {
    const mapa = new Map();
    const storage = {
        getItem: (k) => (mapa.has(String(k)) ? mapa.get(String(k)) : null),
        setItem: (k, v) => mapa.set(String(k), String(v)),
        removeItem: (k) => mapa.delete(String(k)),
        clear: () => mapa.clear(),
        key: (i) => Array.from(mapa.keys())[i] ?? null,
        get length() {
            return mapa.size;
        }
    };
    globalThis.localStorage = storage;
    if (typeof globalThis.window !== 'undefined') {
        globalThis.window.localStorage = storage;
    }
}

/**
 * jsdom não faz layout, então `documentElement.clientWidth/clientHeight` são
 * 0 — e os componentes usam esses dois como "borda da viewport" quando nenhum
 * ancestral recorta. Com 0, todo popup se acha fora da tela. Fixamos nos
 * mesmos 1024x768 que o jsdom já reporta em `window.innerWidth/innerHeight`,
 * para as duas medidas contarem a mesma história.
 */
Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    get: () => window.innerWidth
});
Object.defineProperty(document.documentElement, 'clientHeight', {
    configurable: true,
    get: () => window.innerHeight
});

beforeEach(() => {
    document.body.innerHTML = '';
    document.body.className = '';
    localStorage.clear();
});

afterEach(() => {
    document.body.innerHTML = '';
});
