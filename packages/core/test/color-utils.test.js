import {describe, it, expect, beforeEach} from 'vitest';
import {
    isValidHex, normalizeHex, hexToRgba, rgbaToHex, rgbToHsv, hsvToRgb, hexToHsv, hsvToHex
} from '../src/components/color-picker/color-utils.js';
import {
    DEFAULT_COLOR_PALETTE, DEFAULT_RECENT_STORAGE_KEY, getRecentColors, addRecentColor, clearRecentColors
} from '../src/components/color-picker/color-palette.js';

describe('isValidHex / normalizeHex', () => {
    it('aceita #rgb, #rrggbb e #rrggbbaa em qualquer caixa', () => {
        ['#abc', '#AABBCC', '#aabbcc80', ' #fff '].forEach((v) => expect(isValidHex(v)).toBe(true));
    });

    it('recusa o resto', () => {
        ['abc', '#ab', '#abcd', '#gggggg', '', null, undefined, 123, '1'].forEach((v) => {
            expect(isValidHex(v)).toBe(false);
        });
    });

    it('normaliza para minúsculo expandido', () => {
        expect(normalizeHex('#ABC')).toBe('#aabbcc');
        expect(normalizeHex('#AABBCC80')).toBe('#aabbcc80');
        expect(normalizeHex('xyz')).toBe(null);
    });
});

describe('hexToRgba / rgbaToHex', () => {
    it('converte hex curto, longo e com alfa', () => {
        expect(hexToRgba('#f00')).toEqual({r: 255, g: 0, b: 0, a: 1});
        expect(hexToRgba('#3b82f6')).toEqual({r: 59, g: 130, b: 246, a: 1});
        const c = hexToRgba('#00000080');
        expect(c.a).toBeCloseTo(128 / 255);
    });

    it('entrada inválida vira preto opaco', () => {
        expect(hexToRgba('lixo')).toEqual({r: 0, g: 0, b: 0, a: 1});
        expect(hexToRgba(null)).toEqual({r: 0, g: 0, b: 0, a: 1});
    });

    it('omite o alfa quando opaco e limita os canais', () => {
        expect(rgbaToHex({r: 59, g: 130, b: 246})).toBe('#3b82f6');
        expect(rgbaToHex({r: 59, g: 130, b: 246, a: 1})).toBe('#3b82f6');
        expect(rgbaToHex({r: 0, g: 0, b: 0, a: 0.5})).toBe('#00000080');
        expect(rgbaToHex({r: 300, g: -5, b: 127.6, a: 0})).toBe('#ff008000');
    });

    it('ida e volta preserva', () => {
        ['#3b82f6', '#db0f2e', '#00000080', '#ffffff'].forEach((hex) => {
            expect(rgbaToHex(hexToRgba(hex))).toBe(hex);
        });
    });
});

describe('rgbToHsv / hsvToRgb', () => {
    it('cores primárias', () => {
        expect(rgbToHsv({r: 255, g: 0, b: 0})).toEqual({h: 0, s: 100, v: 100});
        expect(rgbToHsv({r: 0, g: 255, b: 0})).toEqual({h: 120, s: 100, v: 100});
        expect(rgbToHsv({r: 0, g: 0, b: 255})).toEqual({h: 240, s: 100, v: 100});
        expect(rgbToHsv({r: 0, g: 0, b: 0})).toEqual({h: 0, s: 0, v: 0});
        expect(rgbToHsv({r: 255, g: 0, b: 128}).h).toBeCloseTo(329.9, 0);
    });

    it('volta para rgb em todos os sextantes', () => {
        [0, 30, 90, 150, 210, 270, 330, 360].forEach((h) => {
            const rgb = hsvToRgb({h, s: 100, v: 100});
            const back = rgbToHsv(rgb);
            expect(back.h % 360).toBeCloseTo(h % 360, 5);
        });
    });

    it('limita s/v e normaliza h negativo', () => {
        expect(hsvToRgb({h: -120, s: 200, v: 100})).toEqual(hsvToRgb({h: 240, s: 100, v: 100}));
    });

    it('atalhos hexToHsv / hsvToHex', () => {
        expect(hexToHsv('#ff000080')).toEqual({h: 0, s: 100, v: 100, a: 128 / 255});
        expect(hsvToHex({h: 240, s: 100, v: 100})).toBe('#0000ff');
        expect(hsvToHex({h: 0, s: 0, v: 0, a: 0.5})).toBe('#00000080');
    });
});

describe('últimas cores', () => {
    beforeEach(() => localStorage.clear());

    it('sem nada salvo devolve a paleta', () => {
        expect(getRecentColors()).toEqual([...DEFAULT_COLOR_PALETTE]);
        expect(getRecentColors({palette: ['#111', 'ruim', '#222']})).toEqual(['#111', '#222']);
    });

    it('addRecentColor põe no topo, sem duplicar (ignora caixa/forma curta)', () => {
        addRecentColor('#ABC', {storageKey: 'k', palette: ['#aabbcc', '#123456']});
        expect(getRecentColors({storageKey: 'k'})).toEqual(['#ABC', '#123456']);
        expect(JSON.parse(localStorage.getItem('k'))).toEqual(['#ABC', '#123456']);
        expect(localStorage.getItem(DEFAULT_RECENT_STORAGE_KEY)).toBe(null);
    });

    it('respeita maxRecent e ignora hex inválido', () => {
        const opts = {storageKey: 'k', palette: ['#111', '#222', '#333'], maxRecent: 2};
        expect(addRecentColor('#444', opts)).toEqual(['#444', '#111']);
        expect(addRecentColor('nope', opts)).toEqual(['#444', '#111']);
    });

    it('JSON corrompido ou lista vazia cai na paleta', () => {
        localStorage.setItem('k', '{quebrado');
        expect(getRecentColors({storageKey: 'k', palette: ['#111']})).toEqual(['#111']);
        localStorage.setItem('k', '[]');
        expect(getRecentColors({storageKey: 'k', palette: ['#111']})).toEqual(['#111']);
    });

    it('clearRecentColors apaga a chave', () => {
        addRecentColor('#444', {storageKey: 'k'});
        clearRecentColors({storageKey: 'k'});
        expect(localStorage.getItem('k')).toBe(null);
        clearRecentColors();
    });

    it('storage que lança não quebra', () => {
        const orig = localStorage.setItem;
        localStorage.setItem = () => {
            throw new Error('quota');
        };
        try {
            expect(addRecentColor('#444', {storageKey: 'k', palette: ['#111']})).toEqual(['#444', '#111']);
        } finally {
            localStorage.setItem = orig;
        }
    });
});
