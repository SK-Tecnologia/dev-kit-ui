import {describe, expect, test, vi} from 'vitest';
import {render, waitFor} from '@testing-library/react';
import {createRef} from 'react';
import {CrudScreen} from '../src/CrudScreen.jsx';

const COLUNAS = [{field: 'id', label: 'Número'}, {field: 'cliente', label: 'Cliente'}];
const memStore = () => {
    const d = {};
    return {get: (k) => Promise.resolve(d[k] || null), set: (k, v) => {
        d[k] = v;
        return Promise.resolve();
    }};
};

describe('CrudScreen', () => {
    test('lista e abre o registro pelo ref', async () => {
        const ref = createRef();
        const loadList = vi.fn(() => ({rows: [{id: 1, cliente: 'Ana'}], total: 1}));
        render(<CrudScreen ref={ref} title="Pedidos" columns={COLUNAS} loadList={loadList} store={memStore()}
            schema={{fields: [{field: 'cliente', label: 'Cliente'}]}} saveRecord={(d) => d} />);
        await waitFor(() => expect(document.querySelector('.dk-data-grid-tr')).not.toBeNull());
        expect(document.querySelector('.dk-crud-screen-title').textContent).toBe('Pedidos');
        await ref.current.openRecord({id: 1, cliente: 'Ana'});
        expect(ref.current.getMode()).toBe('form');
        expect(document.querySelector('[data-slot="panel"] [data-field="cliente"]').value).toBe('Ana');
        await ref.current.backToList();
        expect(ref.current.getMode()).toBe('list');
    });

    test('callback inline novo não recarrega a lista', async () => {
        const chamadas = vi.fn();
        const store = memStore();
        const Host = ({n}) => (
            <CrudScreen title={'T'} columns={COLUNAS} store={store} loadList={() => {
                chamadas(n);
                return [];
            }} />
        );
        const {rerender} = render(<Host n={1} />);
        await waitFor(() => expect(chamadas).toHaveBeenCalledTimes(1));
        rerender(<Host n={2} />);
        await new Promise((r) => setTimeout(r, 10));
        expect(chamadas).toHaveBeenCalledTimes(1);
    });
});
