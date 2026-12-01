import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {createRef} from 'react';
import {FileGallery} from '../src/FileGallery.jsx';

const ITENS = [
    {id: 1, name: 'Manual.pdf', type: 'PDF', url: 'http://x/1'},
    {id: 2, name: 'Foto.png', type: 'PNG', url: 'http://x/2'}
];
const cartoes = () => [...document.querySelectorAll('.dk-file-gallery-card')];

describe('FileGallery', () => {
    test('desenha um cartão por item', () => {
        render(<FileGallery items={ITENS} />);
        expect(cartoes().length).toBe(2);
    });

    test('estado vazio', () => {
        render(<FileGallery items={[]} emptyText="Sem anexos" />);
        expect(document.body.textContent).toContain('Sem anexos');
    });

    test('clicar seleciona e avisa', () => {
        const onSelect = vi.fn();
        render(<FileGallery items={ITENS} onSelect={onSelect} />);

        fireEvent.click(cartoes()[1]);

        expect(onSelect).toHaveBeenCalledWith(ITENS[1]);
        expect(cartoes()[1].classList.contains('dk-file-gallery-card--active')).toBe(true);
    });

    test('selectedItemKey controla o destaque', () => {
        const {rerender} = render(<FileGallery items={ITENS} selectedItemKey={1} />);
        expect(cartoes()[0].classList.contains('dk-file-gallery-card--active')).toBe(true);

        rerender(<FileGallery items={ITENS} selectedItemKey={2} />);

        expect(cartoes()[0].classList.contains('dk-file-gallery-card--active')).toBe(false);
        expect(cartoes()[1].classList.contains('dk-file-gallery-card--active')).toBe(true);
    });

    test('botão de baixar usa onDownload', () => {
        const onDownload = vi.fn();
        render(<FileGallery items={ITENS} onDownload={onDownload} />);

        fireEvent.click(document.querySelector('[data-action="download"]'));

        expect(onDownload).toHaveBeenCalledWith(ITENS[0]);
    });

    test('ref e unmount', () => {
        const ref = createRef();
        const {unmount} = render(<FileGallery ref={ref} items={ITENS} />);
        expect(ref.current.instance).toBeTruthy();

        unmount();

        expect(cartoes().length).toBe(0);
    });
});
