import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {createRef} from 'react';
import {DynamicFields} from '../src/DynamicFields.jsx';

const GRUPOS = [{title: 'Identificação', fields: [
    {field: 'TITULO', label: 'Título'},
    {field: 'CODMAP', label: 'Equipamento', type: 'lookup'}
]}];
const SUGESTAO = {debounceMs: 0};
const LUPAS = ['CODMAP'];
const campo = (nome) => document.querySelector('[data-field="' + nome + '"]');

describe('DynamicFields', () => {
    test('desenha grupos e campos com os dados', () => {
        render(<DynamicFields groups={GRUPOS} data={{TITULO: 'Bomba'}} />);
        expect(document.querySelector('.dk-dynamic-fields-group-title').textContent).toContain('Identificação');
        expect(campo('TITULO').value).toBe('Bomba');
    });

    test('alteração muta data e avisa', () => {
        const data = {TITULO: ''};
        const onFieldChange = vi.fn();
        render(<DynamicFields groups={GRUPOS} data={data} onFieldChange={onFieldChange} />);

        campo('TITULO').value = 'Prensa';
        fireEvent.change(campo('TITULO'));

        expect(data.TITULO).toBe('Prensa');
        expect(onFieldChange).toHaveBeenCalledWith('TITULO', 'Prensa');
    });

    test('lupa dispara onLookupOpen', () => {
        const onLookupOpen = vi.fn();
        render(<DynamicFields groups={GRUPOS} data={{}} lookupFields={['CODMAP']} onLookupOpen={onLookupOpen} />);

        fireEvent.click(document.querySelector('[data-lookup="CODMAP"]'));

        expect(onLookupOpen).toHaveBeenCalledWith('CODMAP', {});
    });

    test('trocar a referência de data redesenha', () => {
        const {rerender} = render(<DynamicFields groups={GRUPOS} data={{TITULO: 'A'}} />);
        rerender(<DynamicFields groups={GRUPOS} data={{TITULO: 'B'}} />);
        expect(campo('TITULO').value).toBe('B');
    });

    test("tipo boolean com booleanValues 'S'/'N'", () => {
        const data = {ATIVO: 'S'};
        const onFieldChange = vi.fn();
        render(<DynamicFields groups={[{fields: [{field: 'ATIVO', type: 'boolean'}]}]} data={data}
                              booleanValues={{trueValue: 'S', falseValue: 'N'}} onFieldChange={onFieldChange} />);

        expect(campo('ATIVO').checked).toBe(true);
        fireEvent.click(campo('ATIVO'));

        expect(data.ATIVO).toBe('N');
        expect(onFieldChange).toHaveBeenCalledWith('ATIVO', 'N');
    });

    test('ref.getValues e unmount', () => {
        const ref = createRef();
        const {unmount} = render(<DynamicFields ref={ref} groups={GRUPOS} data={{TITULO: 'A'}} />);

        expect(ref.current.getValues()).toEqual(expect.objectContaining({TITULO: 'A'}));

        unmount();
        expect(campo('TITULO')).toBe(null);
    });

    test('lookupSearch inline (objeto ou função) liga o autocomplete sem redesenhar a cada render', async () => {
        const data = {};
        const busca = vi.fn(() => [{code: 7, description: 'Prensa'}]);
        const {rerender} = render(<DynamicFields groups={GRUPOS} data={data} lookupFields={LUPAS}
            lookupSearch={{CODMAP: (t) => busca(t)}} suggestOptions={SUGESTAO} />);
        const desc = document.querySelector('[data-lookup-suggest="CODMAP"]');
        rerender(<DynamicFields groups={GRUPOS} data={data} lookupFields={LUPAS}
            lookupSearch={{CODMAP: (t) => busca(t)}} suggestOptions={SUGESTAO} />);
        // o input é o mesmo: o objeto inline não forçou re-mount
        expect(document.querySelector('[data-lookup-suggest="CODMAP"]')).toBe(desc);

        fireEvent.input(desc, {target: {value: 'pre'}});
        await act(async () => {
            await new Promise((r) => setTimeout(r, 5));
        });
        fireEvent.keyDown(desc, {key: 'Enter'});

        expect(busca).toHaveBeenCalledWith('pre');
        expect(data.CODMAP).toBe(7);
        expect(campo('CODMAPDescription').value).toBe('Prensa');
    });
});
