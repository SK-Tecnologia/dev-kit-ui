import {describe, expect, test, it} from 'vitest';
import {escapeHtml, escapeAttr, temDom} from '../src/internal/dom.js';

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

describe('escapeAttr', () => {
    it('escapa aspas, que é o que o escapeHtml NÃO faz', () => {
        // Esta e a diferenca que importa: escapeHtml usa textContent ->
        // innerHTML, e o navegador nao escapa aspas num nó de texto. Num
        // atributo, a aspa fecha o valor e abre espaço para outro atributo.
        expect(escapeHtml('" onerror="x')).toBe('" onerror="x');
        expect(escapeAttr('" onerror="x')).toBe('&quot; onerror=&quot;x');
    });

    it('escapa & < > " e \'', () => {
        expect(escapeAttr('a & b')).toBe('a &amp; b');
        expect(escapeAttr('<b>')).toBe('&lt;b&gt;');
        expect(escapeAttr("it's")).toBe('it&#39;s');
    });

    it('escapa o & antes dos demais, sem duplicar entidade', () => {
        expect(escapeAttr('&lt;')).toBe('&amp;lt;');
    });

    it('converte null, undefined e número', () => {
        expect(escapeAttr(null)).toBe('');
        expect(escapeAttr(undefined)).toBe('');
        expect(escapeAttr(42)).toBe('42');
    });

    it('o valor escapado não quebra o atributo ao voltar pelo DOM', () => {
        const el = document.createElement('div');
        el.innerHTML = '<span data-x="' + escapeAttr('" onerror="alert(1)') + '"></span>';
        const span = el.querySelector('span');

        expect(span.getAttribute('onerror')).toBeNull();
        expect(span.getAttribute('data-x')).toBe('" onerror="alert(1)');
    });
});
