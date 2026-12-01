import {describe, expect, test, vi} from 'vitest';
import {render, waitFor} from '@testing-library/react';
import {createRef} from 'react';
import {LinkedTabs} from '../src/LinkedTabs.jsx';

const abas = () => [{id: 'a', title: 'Itens', fields: [{field: 'NOME', label: 'Nome'}], load: ({context}) => [{id: 1, NOME: 'de ' + context.id}]}];

describe('LinkedTabs', () => {
    test('desenha as abas e carrega com o contexto', async () => {
        render(<LinkedTabs context={{id: 7}} tabs={abas()} />);
        await waitFor(() => expect(document.querySelector('.dk-data-grid-tr')).not.toBeNull());
        expect(document.querySelector('.dk-data-grid-tr').textContent).toContain('de 7');
        expect(document.querySelector('.dk-linked-tabs-count').textContent).toBe('1');
    });

    test('trocar o context recarrega; re-render com tabs novas não', async () => {
        const load = vi.fn(({context}) => [{id: 1, NOME: 'de ' + context.id}]);
        const tabs = [{id: 'a', title: 'Itens', fields: [{field: 'NOME'}], load}];
        const ctx = {id: 1};
        const {rerender} = render(<LinkedTabs context={ctx} tabs={tabs} />);
        await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
        rerender(<LinkedTabs context={ctx} tabs={[...tabs]} />);
        await new Promise((r) => setTimeout(r, 10));
        expect(load).toHaveBeenCalledTimes(1);
        rerender(<LinkedTabs context={{id: 2}} tabs={tabs} />);
        await waitFor(() => expect(document.querySelector('.dk-data-grid-tr').textContent).toContain('de 2'));
    });

    test('ref expõe reload e getRows', async () => {
        const ref = createRef();
        render(<LinkedTabs ref={ref} context={{id: 3}} tabs={abas()} />);
        await waitFor(() => expect(ref.current.getRows('a')).toHaveLength(1));
        expect(ref.current.instance).toBeTruthy();
        await ref.current.reload('a');
        expect(ref.current.getActiveTab()).toBe('a');
    });
});
