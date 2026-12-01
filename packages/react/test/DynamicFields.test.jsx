import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {createRef} from 'react';
import {DynamicFields} from '../src/DynamicFields.jsx';

const GRUPOS = [{title: 'Identificação', fields: [
    {field: 'TITULO', label: 'Título'},
    {field: 'CODMAP', label: 'Equipamento', type: 'lookup'}
]}];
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

        expect(onLookupOpen).toHaveBeenCalledWith('CODMAP');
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
});
