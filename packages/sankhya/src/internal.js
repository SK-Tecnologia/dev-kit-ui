/**
 * internal.js
 * ----------------------------------------------------------------------------
 * Utilitarios privados do pacote (nao sao exportados pelo index).
 */

const PREFIXO_AVISO = '[dev-kit-ui-sankhya]';

/** console.warn com prefixo; silencioso quando nao ha console. */
export function warn(...args) {
    const c = typeof console !== 'undefined' ? console : null;
    if (c && typeof c.warn === 'function') {
        c.warn(PREFIXO_AVISO, ...args);
    }
}

/** Primeira chave nao nula de `o` entre as informadas. */
export function pick(o, ...chaves) {
    if (!o) {
        return undefined;
    }
    for (const k of chaves) {
        if (o[k] != null) {
            return o[k];
        }
    }
    return undefined;
}

/** 'S' | true | 'true' | 1 | 'Y' -> true. */
export function flag(v) {
    return v === true || v === 'S' || v === 's' || v === 'true' || v === 1 || v === '1' || v === 'Y';
}

/** false | 'N' | 'false' | 0 -> false; o resto (inclusive ausente) -> true. */
export function notFalse(v) {
    return !(v === false || v === 'N' || v === 'n' || v === 'false' || v === 0 || v === '0');
}

/** Ordenacao estavel por `ordem` (ausente = 0, como no addon). */
export function byOrdem(a, b) {
    return (a.ordem || 0) - (b.ordem || 0);
}

/** Copia ordenada por `ordem` (nao muta a origem). */
export function sortedByOrdem(lista) {
    return (lista || []).slice().sort(byOrdem);
}

/** window.DevKitUI quando a lib foi carregada por <script>; senao null. */
export function globalDevKit() {
    const g = typeof globalThis !== 'undefined' ? globalThis : {};
    return g.DevKitUI || null;
}

/** localStorage acessivel ou null (modo privado/bloqueado nao lanca). */
export function defaultStorage() {
    try {
        return (typeof globalThis !== 'undefined' && globalThis.localStorage) || null;
    } catch (e) {
        return null;
    }
}
