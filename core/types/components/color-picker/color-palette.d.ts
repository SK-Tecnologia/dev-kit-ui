/**
 * Ultimas cores salvas; sem nada salvo (ou storage indisponivel), a paleta.
 *
 * @param {{storageKey?: string, palette?: string[], maxRecent?: number}=} opts
 * @returns {string[]}
 */
export function getRecentColors(opts?: {
    storageKey?: string;
    palette?: string[];
    maxRecent?: number;
} | undefined): string[];
/**
 * Poe `hex` no topo das ultimas cores (sem duplicar) e persiste.
 * Hex invalido e ignorado. Falha de storage (modo privado, quota) tambem.
 *
 * @param {string} hex
 * @param {{storageKey?: string, palette?: string[], maxRecent?: number}=} opts
 * @returns {string[]} a lista resultante
 */
export function addRecentColor(hex: string, opts?: {
    storageKey?: string;
    palette?: string[];
    maxRecent?: number;
} | undefined): string[];
/**
 * Apaga as ultimas cores da chave (volta a mostrar a paleta).
 * @param {{storageKey?: string}=} opts
 */
export function clearRecentColors(opts?: {
    storageKey?: string;
} | undefined): void;
/** Semente das "ultimas cores" quando ainda nao ha nada salvo. */
export const DEFAULT_COLOR_PALETTE: readonly string[];
export const DEFAULT_RECENT_STORAGE_KEY: "dk-color-picker-recent";
export const DEFAULT_MAX_RECENT: 16;
