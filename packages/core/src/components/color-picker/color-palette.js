/**
 * color-palette.js
 * ----------------------------------------------------------------------------
 * Paleta padrao e "ultimas cores" do ColorPicker, persistidas em localStorage
 * sob uma chave configuravel.
 *
 * Portado de docs/components/SkColorPalette (DRE). Mudou:
 *   - as cores legadas "1".."6" (CORTITULO/CORCELULA do DRE) e o
 *     `resolverCor` ficaram de fora: eram formato de dado do produto, nao do
 *     seletor. Quem ainda le esse formato traduz no host;
 *   - a chave fixa 'dre_cores_recentes' virou `storageKey` (padrao
 *     DEFAULT_RECENT_STORAGE_KEY) e o limite fixo 16 virou `maxRecent`;
 *   - a semente das recentes deixou de ser fixa: e a `palette` passada.
 */
import {isValidHex, normalizeHex} from './color-utils.js';

/** Semente das "ultimas cores" quando ainda nao ha nada salvo. */
export const DEFAULT_COLOR_PALETTE = Object.freeze([
    '#0174c7', '#ff9d00', '#8b5cf6', '#a855f7', '#db0f2e', '#02aa10', '#fbbf24', '#ec4899',
    '#f97316', '#3b82f6', '#14b8a6', '#84cc16', '#06b6d4', '#10b981', '#ef4444', '#c026d3'
]);

export const DEFAULT_RECENT_STORAGE_KEY = 'dk-color-picker-recent';
export const DEFAULT_MAX_RECENT = 16;

function storage() {
    try {
        return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (e) {
        return null;
    }
}

/**
 * Ultimas cores salvas; sem nada salvo (ou storage indisponivel), a paleta.
 *
 * @param {{storageKey?: string, palette?: string[], maxRecent?: number}=} opts
 * @returns {string[]}
 */
export function getRecentColors(opts) {
    const o = opts || {};
    const palette = (o.palette || DEFAULT_COLOR_PALETTE).filter(isValidHex);
    const max = o.maxRecent || DEFAULT_MAX_RECENT;
    const ls = storage();
    try {
        const raw = ls ? ls.getItem(o.storageKey || DEFAULT_RECENT_STORAGE_KEY) : null;
        const list = raw ? JSON.parse(raw) : null;
        if (Array.isArray(list)) {
            const valid = list.filter(isValidHex);
            if (valid.length > 0) {
                return valid.slice(0, max);
            }
        }
    } catch (e) {
        // JSON corrompido ou storage bloqueado: cai na paleta.
    }
    return palette.slice(0, max);
}

/**
 * Poe `hex` no topo das ultimas cores (sem duplicar) e persiste.
 * Hex invalido e ignorado. Falha de storage (modo privado, quota) tambem.
 *
 * @param {string} hex
 * @param {{storageKey?: string, palette?: string[], maxRecent?: number}=} opts
 * @returns {string[]} a lista resultante
 */
export function addRecentColor(hex, opts) {
    const o = opts || {};
    const current = getRecentColors(o);
    if (!isValidHex(hex)) {
        return current;
    }
    const alvo = normalizeHex(hex);
    const list = [hex.trim()]
        .concat(current.filter((c) => normalizeHex(c) !== alvo))
        .slice(0, o.maxRecent || DEFAULT_MAX_RECENT);
    const ls = storage();
    try {
        if (ls) {
            ls.setItem(o.storageKey || DEFAULT_RECENT_STORAGE_KEY, JSON.stringify(list));
        }
    } catch (e) {
        // nao e critico
    }
    return list;
}

/**
 * Apaga as ultimas cores da chave (volta a mostrar a paleta).
 * @param {{storageKey?: string}=} opts
 */
export function clearRecentColors(opts) {
    const ls = storage();
    try {
        if (ls) {
            ls.removeItem((opts && opts.storageKey) || DEFAULT_RECENT_STORAGE_KEY);
        }
    } catch (e) {
        // nao e critico
    }
}
