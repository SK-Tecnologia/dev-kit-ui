import {describe, expect, test} from 'vitest';
import {render} from '@testing-library/react';
import {renderBadge} from '@sk-tecnologia/dev-kit-ui';
import {Badge} from '../src/Badge.jsx';

describe('<Badge>', () => {
    test('mesmas classes do renderBadge do core', () => {
        const {container} = render(<Badge variant="info">Aberta</Badge>);
        const d = document.createElement('div');
        d.innerHTML = renderBadge({text: 'Aberta', variant: 'info'});

        expect(container.firstChild.className).toBe(d.firstChild.className);
        expect(container.textContent).toBe('Aberta');
    });

    test('text sem children; variante desconhecida vira neutral', () => {
        const {container} = render(<Badge text="X" variant="roxo" />);
        expect(container.firstChild.className).toBe('dk-badge dk-badge--neutral');
    });

    test('color/background viram variáveis CSS', () => {
        const {container} = render(<Badge text="L" color="#7c3aed" background="#f5f3ff" />);
        expect(container.firstChild.style.getPropertyValue('--dk-badge-color')).toBe('#7c3aed');
        expect(container.firstChild.style.getPropertyValue('--dk-badge-bg')).toBe('#f5f3ff');
    });

    test('sem conteúdo não desenha nada', () => {
        const {container} = render(<Badge />);
        expect(container.firstChild).toBeNull();
    });
});
