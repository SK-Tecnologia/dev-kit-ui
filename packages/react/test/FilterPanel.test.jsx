import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {createRef} from 'react';
import {FilterPanel} from '../src/FilterPanel.jsx';

const SECOES = [
    {title: 'Geral', fields: [{field: 'titulo', label: 'Título'}]},
    {title: 'Outros', fields: [{field: 'obs', label: 'Obs'}]}
];
const campo = (cod) => document.querySelector('[data-field="' + cod + '"]');
const aplicar = () => fireEvent.click(document.querySelector('[data-action="apply"]'));

describe('FilterPanel', () => {
    test('desenha os campos da seção aberta', () => {
        render(<FilterPanel sections={SECOES} />);
        expect(campo('titulo')).not.toBe(null);
    });

    test('initialValues preenchem os campos', () => {
        render(<FilterPanel sections={SECOES} initialValues={{titulo: 'bomba'}} />);
        expect(campo('titulo').value).toBe('bomba');
    });

    test('Aplicar entrega os valores digitados', () => {
        const onApply = vi.fn();
        render(<FilterPanel sections={SECOES} onApply={onApply} />);

        campo('titulo').value = 'prensa';
        aplicar();

        expect(onApply).toHaveBeenCalledWith(expect.objectContaining({titulo: 'prensa'}));
    });

    test('re-render do pai não apaga o que foi digitado', () => {
        const {rerender} = render(<FilterPanel sections={SECOES} onApply={() => {}} />);
        campo('titulo').value = 'prensa';

        rerender(<FilterPanel sections={[...SECOES]} onApply={() => {}} />);

        expect(campo('titulo').value).toBe('prensa');
    });

    test('ref: getValues, clear e openSection', () => {
        const ref = createRef();
        render(<FilterPanel ref={ref} sections={SECOES} initialValues={{titulo: 'x'}} />);

        expect(ref.current.getValues()).toEqual(expect.objectContaining({titulo: 'x'}));

        ref.current.clear();
        expect(campo('titulo').value).toBe('');

        ref.current.openSection(1);
        expect(campo('obs')).not.toBe(null);
        expect(ref.current.instance).toBeTruthy();
    });

    test('ref devolve undefined depois do unmount', () => {
        const ref = createRef();
        const {unmount} = render(<FilterPanel ref={ref} sections={SECOES} />);
        const handle = ref.current;

        unmount();

        expect(handle.getValues()).toBe(undefined);
        expect(campo('titulo')).toBe(null);
    });
});
