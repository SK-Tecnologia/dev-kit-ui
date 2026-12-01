/**
 * color-utils.js
 * ----------------------------------------------------------------------------
 * Conversoes de cor puras (sem DOM): hex <-> rgba <-> hsv, e validacao de hex.
 * Usadas pelo ColorPicker para traduzir entre o que o usuario manipula
 * (quadrado de saturacao/brilho, slider de matiz, slider de opacidade) e o
 * valor final (hex, opcionalmente com canal alfa: #rrggbb ou #rrggbbaa).
 *
 * Portado de docs/components/SkColorUtils (DRE). Mudou:
 *   - nomes em ingles (hexParaRgba -> hexToRgba, ...);
 *   - `isValidHex` veio do SkColorPalette, que misturava validacao com as
 *     cores legadas "1".."6" do DRE (estas ficaram de fora - regra de produto);
 *   - `normalizeHex` novo: expande #abc e baixa a caixa, para comparar cores.
 */

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * true para "#abc", "#aabbcc" e "#aabbccdd" (com o "#", qualquer caixa).
 * @param {*} value
 * @returns {boolean}
 */
export function isValidHex(value) {
    return typeof value === 'string' && HEX_RE.test(value.trim());
}

/**
 * "#ABC" -> "#aabbcc"; hex invalido -> null. Mantem o alfa quando houver.
 * @param {string} hex
 * @returns {string|null}
 */
export function normalizeHex(hex) {
    if (!isValidHex(hex)) {
        return null;
    }
    let h = hex.trim().slice(1).toLowerCase();
    if (h.length === 3) {
        h = h.split('').map((c) => c + c).join('');
    }
    return '#' + h;
}

/**
 * "#abc" | "#aabbcc" | "#aabbccdd" -> {r, g, b, a} (0-255, 0-255, 0-255, 0-1).
 * Entrada invalida vira preto opaco - quem precisa distinguir valida antes
 * com isValidHex().
 *
 * @param {string} hex
 * @returns {{r: number, g: number, b: number, a: number}}
 */
export function hexToRgba(hex) {
    let h = String(hex || '').trim().replace('#', '');
    if (h.length === 3) {
        h = h.split('').map((c) => c + c).join('');
    }
    const r = parseInt(h.substring(0, 2), 16) || 0;
    const g = parseInt(h.substring(2, 4), 16) || 0;
    const b = parseInt(h.substring(4, 6), 16) || 0;
    const a = h.length >= 8 ? (parseInt(h.substring(6, 8), 16) || 0) / 255 : 1;
    return {r, g, b, a};
}

/**
 * {r, g, b, a} -> hex minusculo. Omite o canal alfa quando a >= 1 (#rrggbb).
 * @param {{r: number, g: number, b: number, a?: number}} rgba
 * @returns {string}
 */
export function rgbaToHex({r, g, b, a = 1}) {
    const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    let hex = '#' + toHex(r) + toHex(g) + toHex(b);
    if (a < 0.999) {
        hex += toHex(clamp(a, 0, 1) * 255);
    }
    return hex;
}

/**
 * {r, g, b} (0-255) -> {h, s, v} (h: 0-360, s/v: 0-100).
 * @param {{r: number, g: number, b: number}} rgb
 * @returns {{h: number, s: number, v: number}}
 */
export function rgbToHsv({r, g, b}) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === r) {
            h = ((g - b) / d) % 6;
        } else if (max === g) {
            h = (b - r) / d + 2;
        } else {
            h = (r - g) / d + 4;
        }
        h *= 60;
        if (h < 0) {
            h += 360;
        }
    }
    const s = max === 0 ? 0 : d / max;
    return {h, s: s * 100, v: max * 100};
}

/**
 * {h, s, v} (h: 0-360, s/v: 0-100) -> {r, g, b} (0-255, nao arredondado).
 * @param {{h: number, s: number, v: number}} hsv
 * @returns {{r: number, g: number, b: number}}
 */
export function hsvToRgb({h, s, v}) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    v = clamp(v, 0, 100) / 100;
    const c = v * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = v - c;
    let r;
    let g;
    let b;
    if (h < 60) {
        [r, g, b] = [c, x, 0];
    } else if (h < 120) {
        [r, g, b] = [x, c, 0];
    } else if (h < 180) {
        [r, g, b] = [0, c, x];
    } else if (h < 240) {
        [r, g, b] = [0, x, c];
    } else if (h < 300) {
        [r, g, b] = [x, 0, c];
    } else {
        [r, g, b] = [c, 0, x];
    }
    return {r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255};
}

/**
 * Atalho: hex -> {h, s, v, a}.
 * @param {string} hex
 * @returns {{h: number, s: number, v: number, a: number}}
 */
export function hexToHsv(hex) {
    const rgba = hexToRgba(hex);
    return {...rgbToHsv(rgba), a: rgba.a};
}

/**
 * Atalho: {h, s, v, a?} -> hex.
 * @param {{h: number, s: number, v: number, a?: number}} hsva
 * @returns {string}
 */
export function hsvToHex({h, s, v, a = 1}) {
    return rgbaToHex({...hsvToRgb({h, s, v}), a});
}
