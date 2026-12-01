import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import {ColorInput} from '../src/ColorInput.jsx';

const popover = () => document.querySelector('.dk-color-picker');
const botao = () => document.querySelector('.dk-color-input');

function trocarHex(valor) {
    const campo = popover().querySelector('[data-field="hex"]');
    campo.value = valor;
    fireEvent.change(campo);
}

describe('ColorInput', () => {
    test('mostra a amostra e o hex; sem cor mostra emptyText', () => {
        const {rerender} = render(<ColorInput value="#3b82f6" />);
        expect(botao().querySelector('.dk-color-input-swatch span').style.backgroundColor).toBe('rgb(59, 130, 246)');
        expect(screen.getByText('#3b82f6')).toBeTruthy();

        rerender(<ColorInput value="" emptyText="Nenhuma" className="x" />);
        expect(screen.getByText('Nenhuma')).toBeTruthy();
        expect(botao().className).toBe('dk-color-input x');

        rerender(<ColorInput value="#fff" showValue={false} />);
        expect(botao().querySelector('.dk-color-input-value')).toBe(null);
        expect(botao().title).toBe('#fff');
    });

    test('clique abre o popover ancorado; clicar de novo fecha', () => {
        render(<ColorInput value="#ff0000" alpha={false} />);
        fireEvent.click(botao());
        expect(popover()).not.toBe(null);
        expect(popover().querySelector('[data-field="hex"]').value).toBe('#ff0000');
        expect(popover().querySelector('[data-action="alpha"]')).toBe(null);

        fireEvent.click(botao());
        expect(popover()).toBe(null);
    });

    test('controlado: onChange atualiza o pai e onClose recebe a cor final', () => {
        const onClose = vi.fn();
        function Host() {
            const [cor, setCor] = useState('#000000');
            return <ColorInput value={cor} onChange={setCor} onClose={onClose} storageKey="t.cores" />;
        }
        render(<Host />);
        fireEvent.click(botao());
        act(() => trocarHex('#00ff00'));
        expect(screen.getByText('#00ff00')).toBeTruthy();

        act(() => {
            fireEvent.keyDown(document, {key: 'Escape'});
        });
        expect(popover()).toBe(null);
        expect(onClose).toHaveBeenCalledWith('#00ff00');
        expect(JSON.parse(localStorage.getItem('t.cores'))[0]).toBe('#00ff00');
    });

    test('disabled não abre', () => {
        render(<ColorInput value="#000" disabled />);
        fireEvent.click(botao());
        expect(popover()).toBe(null);
    });

    test('unmount fecha o popover', () => {
        const {unmount} = render(<ColorInput value="#000" />);
        fireEvent.click(botao());
        expect(popover()).not.toBe(null);
        unmount();
        expect(popover()).toBe(null);
    });

    test('regressão: unmount com o popover aberto não chama props.onClose', () => {
        const onClose = vi.fn();
        const {unmount} = render(<ColorInput value="#000" onClose={onClose} />);
        fireEvent.click(botao());
        unmount();
        expect(onClose).not.toHaveBeenCalled();
    });
});
