import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render, waitFor} from '@testing-library/react';
import {createRef} from 'react';
import {DynamicPanel} from '../src/DynamicPanel.jsx';

const LAYOUT = {tabs: [
    {id: 'main', title: 'Principal', order: 1, fields: [
        {field: 'title', label: 'Título', group: 'Identificação'},
        {field: 'equip', label: 'Equipamento', type: 'lookup'}
    ]},
    {id: 'exec', title: 'Execução', order: 2, fields: [{field: 'notes', label: 'Observação'}]}
]};
const campo = (nome) => document.querySelector('[data-field="' + nome + '"]');
const aba = (id) => document.querySelector('[data-tab="' + id + '"]');

describe('DynamicPanel', () => {
    test('desenha abas e campos da aba ativa', () => {
        render(<DynamicPanel layout={LAYOUT} data={{title: 'Bomba'}} />);
        expect(aba('main').getAttribute('aria-selected')).toBe('true');
        expect(campo('title').value).toBe('Bomba');
        expect(campo('notes')).toBe(null);
    });

    test('clique na aba avisa onTabChange; alteração muta data', () => {
        const data = {};
        const onTabChange = vi.fn();
        const onFieldChange = vi.fn();
        render(<DynamicPanel layout={LAYOUT} data={data} onTabChange={onTabChange} onFieldChange={onFieldChange} />);

        campo('title').value = 'Prensa';
        fireEvent.change(campo('title'));
        expect(data.title).toBe('Prensa');
        expect(onFieldChange).toHaveBeenCalledWith('title', 'Prensa');

        fireEvent.click(aba('exec'));
        expect(onTabChange).toHaveBeenCalledWith('exec', expect.objectContaining({id: 'exec'}));
        expect(campo('notes')).not.toBe(null);
    });

    test('lupa dispara onLookupOpen', () => {
        const onLookupOpen = vi.fn();
        render(<DynamicPanel layout={LAYOUT} lookupFields={['equip']} onLookupOpen={onLookupOpen} />);
        fireEvent.click(document.querySelector('[data-lookup="equip"]'));
        expect(onLookupOpen).toHaveBeenCalledWith('equip', {});
    });

    test("mode 'sections' mostra as abas juntas", () => {
        render(<DynamicPanel layout={LAYOUT} mode="sections" visibleTabs={['exec', 'main']} />);
        expect(aba('main')).toBe(null);
        expect(Array.from(document.querySelectorAll('.dk-dynamic-panel-section'))
            .map((s) => s.getAttribute('data-section'))).toEqual(['exec', 'main']);
    });

    test('prop activeTab troca a aba no rerender', () => {
        const {rerender} = render(<DynamicPanel layout={LAYOUT} activeTab="main" />);
        rerender(<DynamicPanel layout={LAYOUT} activeTab="exec" />);
        expect(aba('exec').getAttribute('aria-selected')).toBe('true');
    });

    test('load assíncrono com callback inline não recarrega a cada render', async () => {
        const load = vi.fn(() => Promise.resolve(LAYOUT));
        const onLoad = vi.fn();
        const {rerender} = render(<DynamicPanel load={() => load()} onLoad={onLoad} />);
        await waitFor(() => expect(campo('title')).not.toBe(null));
        rerender(<DynamicPanel load={() => load()} onLoad={onLoad} />);
        expect(load).toHaveBeenCalledTimes(1);
        expect(onLoad).toHaveBeenCalledTimes(1);
    });

    test('ref: setActiveTab, getActiveTab, getValues, reload; unmount limpa', async () => {
        const ref = createRef();
        const {unmount} = render(<DynamicPanel ref={ref} layout={LAYOUT} data={{title: 'A'}} />);

        expect(ref.current.getValues()).toEqual(expect.objectContaining({title: 'A', notes: ''}));
        expect(ref.current.setActiveTab('exec')).toBe(true);
        expect(ref.current.getActiveTab()).toBe('exec');
        await ref.current.reload();
        expect(campo('notes')).not.toBe(null);
        expect(ref.current.instance).toBeTruthy();

        unmount();
        expect(campo('notes')).toBe(null);
    });
});
