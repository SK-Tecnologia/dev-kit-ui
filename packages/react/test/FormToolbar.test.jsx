import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {useState} from 'react';
import {FormToolbar} from '../src/FormToolbar.jsx';

const botao = (acao) => document.querySelector('[data-action="' + acao + '"]');

describe('FormToolbar', () => {
    test('desenha os dois lados', () => {
        render(<FormToolbar hasForm total={3} currentIndex={0} />);
        expect(document.querySelector('.dk-form-toolbar-left')).not.toBe(null);
        expect(document.querySelector('.dk-form-toolbar-right')).not.toBe(null);
    });

    test('navegação integrada ao estado do React', () => {
        const visto = vi.fn();
        function Host() {
            const [i, setI] = useState(0);
            visto(i);
            return (
                <FormToolbar hasForm formMode hasRecord total={3} currentIndex={i}
                             actions={{next: () => setI(i + 1), previous: () => setI(i - 1)}} />
            );
        }
        render(<Host />);

        fireEvent.click(botao('next'));
        fireEvent.click(botao('next'));

        expect(visto).toHaveBeenLastCalledWith(2);
    });

    test('estado muda a habilitação dos botões', () => {
        const {rerender} = render(
            <FormToolbar hasForm formMode hasRecord total={3} currentIndex={0} />
        );
        expect(botao('previous').disabled).toBe(true);

        rerender(<FormToolbar hasForm formMode hasRecord total={3} currentIndex={1} />);

        expect(botao('previous').disabled).toBe(false);
    });

    test('onMenuItemClick inline recebe o item', () => {
        const onMenuItemClick = vi.fn();
        render(<FormToolbar hasForm menuOpen menuItems={[{id: 'x', label: 'Encerrar'}]}
                            onMenuItemClick={(item) => onMenuItemClick(item)} />);

        fireEvent.click(document.querySelector('.dk-toolbar-menu-item'));

        expect(onMenuItemClick).toHaveBeenCalledWith({id: 'x', label: 'Encerrar'});
    });

    test('extraButtons com badge e icons por estado', () => {
        const onClick = vi.fn();
        const extras = [{icon: 'filter', title: 'Filtros', onClick, badge: 2}];
        const icons = {toGrid: 'grid', toForm: 'file-text'};
        const {rerender} = render(<FormToolbar hasForm formMode extraButtons={extras} icons={icons} />);
        const emForm = botao('toggleMode').innerHTML;

        expect(document.querySelector('[data-action="extra"] .dk-toolbar-btn-badge').textContent).toBe('2');
        fireEvent.click(document.querySelector('[data-action="extra"]'));
        expect(onClick).toHaveBeenCalledTimes(1);

        rerender(<FormToolbar hasForm formMode={false} extraButtons={extras} icons={icons} />);
        expect(botao('toggleMode').innerHTML).not.toBe(emForm);
    });

    test('unmount limpa', () => {
        const {unmount} = render(<FormToolbar hasForm />);
        unmount();
        expect(document.querySelector('.dk-form-toolbar')).toBe(null);
    });
});
