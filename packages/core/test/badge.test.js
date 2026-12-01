import {describe, expect, test} from 'vitest';
import {renderBadge, BADGE_VARIANTS} from '../src/components/badge/badge.js';

const el = (html) => {
    const d = document.createElement('div');
    d.innerHTML = html;
    return d.firstElementChild;
};

describe('renderBadge()', () => {
    test('devolve span com classe base e variante', () => {
        expect(renderBadge({text: 'Aberta', variant: 'info'}))
            .toBe('<span class="dk-badge dk-badge--info">Aberta</span>');
    });

    test('variante padrão (e desconhecida) é neutral', () => {
        expect(el(renderBadge({text: 'X'})).className).toBe('dk-badge dk-badge--neutral');
        expect(el(renderBadge({text: 'X', variant: 'roxo'})).className).toBe('dk-badge dk-badge--neutral');
    });

    test.each(BADGE_VARIANTS)('variante %s', (v) => {
        expect(el(renderBadge({text: 'X', variant: v})).classList.contains('dk-badge--' + v)).toBe(true);
    });

    test('aceita só o texto', () => {
        expect(el(renderBadge('Fechada')).textContent).toBe('Fechada');
        expect(el(renderBadge(3)).textContent).toBe('3');
    });

    test('sem texto devolve string vazia', () => {
        expect(renderBadge({text: ''})).toBe('');
        expect(renderBadge({})).toBe('');
        expect(renderBadge()).toBe('');
        expect(renderBadge(null)).toBe('');
    });

    test('0 é texto válido', () => {
        expect(el(renderBadge({text: 0})).textContent).toBe('0');
    });

    test('escapa texto, title e className', () => {
        const b = el(renderBadge({text: '<b>x</b>', title: '" onclick="x', className: '" onmouseover="y'}));
        expect(b.textContent).toBe('<b>x</b>');
        expect(b.querySelector('b')).toBeNull();
        expect(b.getAttribute('onclick')).toBeNull();
        expect(b.getAttribute('onmouseover')).toBeNull();
        expect(b.getAttribute('title')).toBe('" onclick="x');
    });

    test('color/background viram variáveis CSS inline', () => {
        const b = el(renderBadge({text: 'L', color: '#7c3aed', background: 'rgb(245 243 255)'}));
        expect(b.getAttribute('style')).toBe('--dk-badge-color:#7c3aed;--dk-badge-bg:rgb(245 243 255)');
    });

    test('cor que sairia da declaração é ignorada', () => {
        expect(renderBadge({text: 'L', color: 'red;background:url(x)'})).not.toContain('style=');
        expect(renderBadge({text: 'L', background: '"><script>'})).not.toContain('style=');
    });

    test('className extra é somada', () => {
        expect(el(renderBadge({text: 'X', variant: 'danger', className: 'minha'})).className)
            .toBe('dk-badge dk-badge--danger minha');
    });
});
