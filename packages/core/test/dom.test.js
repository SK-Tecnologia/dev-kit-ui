import {describe, expect, test} from 'vitest';
import {escapeHtml, temDom} from '../src/internal/dom.js';

describe('escapeHtml', () => {
    test.each([
        ['<b>x</b>', '&lt;b&gt;x&lt;/b&gt;'],
        ['<img src=x onerror=alert(1)>', '&lt;img src=x onerror=alert(1)&gt;'],
        ['a & b', 'a &amp; b'],
        ['texto simples', 'texto simples'],
        ['', '']
    ])('escapa %s', (entrada, esperado) => {
        expect(escapeHtml(entrada)).toBe(esperado);
    });

    test.each([
        [null, ''],
        [undefined, ''],
        [0, '0'],
        [42, '42'],
        [false, 'false']
    ])('converte %s em %s', (entrada, esperado) => {
        expect(escapeHtml(entrada)).toBe(esperado);
    });

    test('o resultado é inerte ao voltar para o DOM', () => {
        const div = document.createElement('div');
        div.innerHTML = escapeHtml('<img src=x onerror=alert(1)>');

        expect(div.querySelector('img')).toBe(null);
        expect(div.textContent).toBe('<img src=x onerror=alert(1)>');
    });
});

describe('temDom', () => {
    test('é true no ambiente de teste (jsdom)', () => {
        expect(temDom()).toBe(true);
    });
});
