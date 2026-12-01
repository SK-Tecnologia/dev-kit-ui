/**
 * true para "#abc", "#aabbcc" e "#aabbccdd" (com o "#", qualquer caixa).
 * @param {*} value
 * @returns {boolean}
 */
export function isValidHex(value: any): boolean;
/**
 * "#ABC" -> "#aabbcc"; hex invalido -> null. Mantem o alfa quando houver.
 * @param {string} hex
 * @returns {string|null}
 */
export function normalizeHex(hex: string): string | null;
/**
 * "#abc" | "#aabbcc" | "#aabbccdd" -> {r, g, b, a} (0-255, 0-255, 0-255, 0-1).
 * Entrada invalida vira preto opaco - quem precisa distinguir valida antes
 * com isValidHex().
 *
 * @param {string} hex
 * @returns {{r: number, g: number, b: number, a: number}}
 */
export function hexToRgba(hex: string): {
    r: number;
    g: number;
    b: number;
    a: number;
};
/**
 * {r, g, b, a} -> hex minusculo. Omite o canal alfa quando a >= 1 (#rrggbb).
 * @param {{r: number, g: number, b: number, a?: number}} rgba
 * @returns {string}
 */
export function rgbaToHex({ r, g, b, a }: {
    r: number;
    g: number;
    b: number;
    a?: number;
}): string;
/**
 * {r, g, b} (0-255) -> {h, s, v} (h: 0-360, s/v: 0-100).
 * @param {{r: number, g: number, b: number}} rgb
 * @returns {{h: number, s: number, v: number}}
 */
export function rgbToHsv({ r, g, b }: {
    r: number;
    g: number;
    b: number;
}): {
    h: number;
    s: number;
    v: number;
};
/**
 * {h, s, v} (h: 0-360, s/v: 0-100) -> {r, g, b} (0-255, nao arredondado).
 * @param {{h: number, s: number, v: number}} hsv
 * @returns {{r: number, g: number, b: number}}
 */
export function hsvToRgb({ h, s, v }: {
    h: number;
    s: number;
    v: number;
}): {
    r: number;
    g: number;
    b: number;
};
/**
 * Atalho: hex -> {h, s, v, a}.
 * @param {string} hex
 * @returns {{h: number, s: number, v: number, a: number}}
 */
export function hexToHsv(hex: string): {
    h: number;
    s: number;
    v: number;
    a: number;
};
/**
 * Atalho: {h, s, v, a?} -> hex.
 * @param {{h: number, s: number, v: number, a?: number}} hsva
 * @returns {string}
 */
export function hsvToHex({ h, s, v, a }: {
    h: number;
    s: number;
    v: number;
    a?: number;
}): string;
