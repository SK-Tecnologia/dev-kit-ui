import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {createRef, useState} from 'react';
import {DataGrid} from '../src/DataGrid.jsx';

const COLUNAS = [
    {field: 'NUMERO', label: 'Número', order: 1},
    {field: 'TITULO', label: 'Título', order: 2}
];
const LINHAS = [
    {id: 1, NUMERO: 1001, TITULO: 'Bomba'},
    {id: 2, NUMERO: 1002, TITULO: 'Prensa'}
];
const trs = () => [...document.querySelectorAll('.dk-data-grid-tr')];

describe('render', () => {
    test('desenha a grade do core com as linhas', () => {
        render(<DataGrid columns={COLUNAS} rows={LINHAS} />);
        expect(trs().length).toBe(2);
        expect(trs()[0].textContent).toContain('Bomba');
    });

    test('className e style vão para o container', () => {
        const {container} = render(<DataGrid columns={COLUNAS} rows={[]} className="g" style={{height: 10}} />);
        expect(container.firstChild.className).toBe('g');
        expect(container.firstChild.style.height).toBe('10px');
    });

    test('estado vazio usa o texto da prop', () => {
        render(<DataGrid columns={COLUNAS} rows={[]} emptyText="Nada aqui" />);
        expect(document.body.textContent).toContain('Nada aqui');
    });
});

describe('props', () => {
    test('trocar as linhas redesenha', () => {
        const {rerender} = render(<DataGrid columns={COLUNAS} rows={LINHAS} />);
        rerender(<DataGrid columns={COLUNAS} rows={[LINHAS[0]]} />);
        expect(trs().length).toBe(1);
    });

    test('callback inline nova a cada render não redesenha a grade', () => {
        const {rerender} = render(<DataGrid columns={COLUNAS} rows={LINHAS} onRowSelect={() => {}} />);
        const antes = trs()[0];
        rerender(<DataGrid columns={COLUNAS} rows={LINHAS} onRowSelect={() => {}} />);
        expect(trs()[0]).toBe(antes);
    });

    test('chama sempre a versão mais nova da callback', () => {
        const a = vi.fn();
        const b = vi.fn();
        const {rerender} = render(<DataGrid columns={COLUNAS} rows={LINHAS} onRowSelect={a} />);
        rerender(<DataGrid columns={COLUNAS} rows={LINHAS} onRowSelect={b} />);

        fireEvent.click(trs()[1]);

        expect(a).not.toHaveBeenCalled();
        expect(b).toHaveBeenCalledWith(LINHAS[1]);
    });
});

describe('eventos', () => {
    test('seleção integrada ao estado do React', () => {
        const visto = vi.fn();
        function Host() {
            const [sel, setSel] = useState(null);
            visto(sel);
            return (
                <DataGrid columns={COLUNAS} rows={LINHAS} selectedRowKey={sel}
                          onRowSelect={(l) => setSel(l ? l.id : null)} />
            );
        }
        render(<Host />);

        fireEvent.click(trs()[0]);

        expect(visto).toHaveBeenLastCalledWith(1);
        expect(trs()[0].classList.contains('dk-data-grid-tr--selected')).toBe(true);
    });

    test('duplo clique dispara onRowOpen', () => {
        const onRowOpen = vi.fn();
        render(<DataGrid columns={COLUNAS} rows={LINHAS} onRowOpen={onRowOpen} />);

        fireEvent.doubleClick(trs()[0]);

        expect(onRowOpen).toHaveBeenCalledWith(LINHAS[0]);
    });
});

describe('ref e desmontagem', () => {
    test('ref expõe a instância do core', () => {
        const ref = createRef();
        render(<DataGrid ref={ref} columns={COLUNAS} rows={LINHAS} />);
        expect(ref.current.instance.options.rows).toBe(LINHAS);
    });

    test('unmount limpa o DOM e chama destroy', () => {
        const ref = createRef();
        const {unmount} = render(<DataGrid ref={ref} columns={COLUNAS} rows={LINHAS} />);
        const destroy = vi.spyOn(ref.current.instance, 'destroy');

        unmount();

        expect(destroy).toHaveBeenCalled();
        expect(trs().length).toBe(0);
    });
});
