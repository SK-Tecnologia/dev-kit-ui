import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {useState} from 'react';
import {GridToolbar} from '../src/GridToolbar.jsx';

const botao = (acao) => document.querySelector('[data-action="' + acao + '"]');
const pesquisa = () => document.querySelector('[data-role="search"]');

describe('GridToolbar', () => {
    test('título e subtítulo', () => {
        render(<GridToolbar title="Ordens" subtitle="Abertas" />);
        expect(document.querySelector('.dk-grid-toolbar-title').textContent).toBe('Ordens');
        expect(document.querySelector('.dk-grid-toolbar-subtitle').textContent).toBe('Abertas');
    });

    test('só desenha o botão cuja callback foi passada', () => {
        const {rerender} = render(<GridToolbar title="x" add={() => {}} />);
        expect(botao('add')).not.toBe(null);
        expect(botao('refresh')).toBe(null);

        rerender(<GridToolbar title="x" refresh={() => {}} />);

        expect(botao('add')).toBe(null);
        expect(botao('refresh')).not.toBe(null);
    });

    test('clique chama a callback mais nova', () => {
        const a = vi.fn();
        const b = vi.fn();
        const {rerender} = render(<GridToolbar add={a} />);
        rerender(<GridToolbar add={b} />);

        fireEvent.click(botao('add'));

        expect(a).not.toHaveBeenCalled();
        expect(b).toHaveBeenCalledTimes(1);
    });

    test('pesquisa com debounce chega ao estado e mantém o foco', () => {
        vi.useFakeTimers();
        const onChange = vi.fn();
        function Host() {
            const [termo, setTermo] = useState('');
            return (
                <GridToolbar title="x" search={{value: termo, debounceMs: 50, onChange: (t) => {
                    onChange(t);
                    setTermo(t);
                }}} />
            );
        }
        render(<Host />);

        pesquisa().focus();
        pesquisa().value = 'bom';
        fireEvent.input(pesquisa());
        act(() => {
            vi.advanceTimersByTime(60);
        });

        expect(onChange).toHaveBeenCalledWith('bom');
        expect(pesquisa().value).toBe('bom');
        expect(document.activeElement).toBe(pesquisa());
        vi.useRealTimers();
    });

    test('menu de ações', () => {
        const onMenuItemClick = vi.fn();
        render(<GridToolbar toggleMenu={() => {}} menuOpen menuItems={[{id: 1, label: 'Exportar'}]}
                            onMenuItemClick={onMenuItemClick} />);

        fireEvent.click(document.querySelector('.dk-toolbar-menu-item'));

        expect(onMenuItemClick).toHaveBeenCalledWith(expect.objectContaining({id: 1}));
    });

    test('extraButtons chama o onClick mais novo', () => {
        const a = vi.fn();
        const b = vi.fn();
        const {rerender} = render(<GridToolbar extraButtons={[{icon: 'copy', title: 'Plano', onClick: a}]} />);
        rerender(<GridToolbar extraButtons={[{icon: 'copy', title: 'Plano', onClick: b}]} />);

        fireEvent.click(botao('extra'));

        expect(a).not.toHaveBeenCalled();
        expect(b).toHaveBeenCalledTimes(1);
        expect(botao('extra').getAttribute('aria-label')).toBe('Plano');
    });

    test('unmount limpa', () => {
        const {unmount} = render(<GridToolbar title="x" />);
        unmount();
        expect(document.querySelector('.dk-grid-toolbar-title')).toBe(null);
    });
});
