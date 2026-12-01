import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {createRef, useState} from 'react';
import {MultiSelect} from '../src/MultiSelect.jsx';

const OPCOES = [
    {value: 'A', label: 'Ativo'},
    {value: 'I', label: 'Inativo'},
    {value: 'R', label: 'Em reforma'}
];

const trigger = () => document.querySelector('.dk-multi-select-trigger');
const resumo = () => document.querySelector('.dk-multi-select-value').textContent;
const itens = () => [...document.querySelectorAll('.dk-multi-select-option[data-action="toggle"]')];

function Controlado({inicial = [], onChange}) {
    const [valor, setValor] = useState(inicial);
    return (
        <MultiSelect
            options={OPCOES}
            value={valor}
            onChange={(v) => {
                setValor(v);
                onChange?.(v);
            }}
        />
    );
}

describe('render', () => {
    test('desenha o gatilho do core com o resumo do value', () => {
        render(<MultiSelect options={OPCOES} value={['A', 'I']} />);
        expect(trigger()).not.toBeNull();
        expect(resumo()).toBe('2 selecionados');
    });

    test('className e style vão para o container', () => {
        const {container} = render(<MultiSelect options={OPCOES} value={[]} className="m" style={{width: 10}} />);
        expect(container.firstChild.className).toBe('m');
        expect(container.firstChild.style.width).toBe('10px');
    });

    test('placeholder e disabled vêm das props', () => {
        render(<MultiSelect options={OPCOES} value={[]} placeholder="Situação" disabled />);
        expect(resumo()).toBe('Situação');
        expect(trigger().disabled).toBe(true);
    });
});

describe('controlado', () => {
    test('marcar chama onChange e o pai atualiza o resumo; a lista continua aberta', () => {
        const onChange = vi.fn();
        render(<Controlado onChange={onChange} />);
        fireEvent.click(trigger());
        fireEvent.click(itens()[0]);
        expect(onChange).toHaveBeenLastCalledWith(['A']);
        expect(resumo()).toBe('Ativo');
        fireEvent.click(itens()[2]);
        expect(onChange).toHaveBeenLastCalledWith(['A', 'R']);
        expect(resumo()).toBe('2 selecionados');
        expect(document.querySelector('.dk-multi-select-dropdown')).not.toBeNull();
    });

    test('se o pai ignora onChange, volta para o value da prop', () => {
        const onChange = vi.fn();
        render(<MultiSelect options={OPCOES} value={['I']} onChange={onChange} />);
        fireEvent.click(trigger());
        fireEvent.click(itens()[0]);
        expect(onChange).toHaveBeenCalledWith(['A', 'I']);
        expect(resumo()).toBe('Inativo');
        expect(itens()[0].getAttribute('aria-selected')).toBe('false');
    });

    test('trocar value pela prop redesenha', () => {
        const {rerender} = render(<MultiSelect options={OPCOES} value={['A']} />);
        rerender(<MultiSelect options={OPCOES} value={['A', 'I', 'R']} allLabel="Todas" />);
        expect(resumo()).toBe('Todas');
    });

    test('chama sempre a versão mais nova da callback', () => {
        const a = vi.fn();
        const b = vi.fn();
        const {rerender} = render(<MultiSelect options={OPCOES} value={[]} onChange={a} />);
        rerender(<MultiSelect options={OPCOES} value={[]} onChange={b} />);
        fireEvent.click(trigger());
        fireEvent.click(itens()[1]);
        expect(a).not.toHaveBeenCalled();
        expect(b).toHaveBeenCalledWith(['I']);
    });
});

describe('ref e ciclo de vida', () => {
    test('ref expõe instance, open, close e getValues', () => {
        const ref = createRef();
        render(<MultiSelect ref={ref} options={OPCOES} value={['R']} />);
        expect(ref.current.instance).toBeTruthy();
        expect(ref.current.getValues()).toEqual(['R']);
        ref.current.open();
        expect(document.querySelector('.dk-multi-select-dropdown')).not.toBeNull();
        ref.current.close();
        expect(document.querySelector('.dk-multi-select-dropdown')).toBeNull();
    });

    test('unmount com a lista aberta remove a lista do body', () => {
        const {unmount} = render(<MultiSelect options={OPCOES} value={[]} searchable />);
        fireEvent.click(trigger());
        expect(document.querySelector('.dk-multi-select-search')).not.toBeNull();
        unmount();
        expect(document.querySelector('.dk-multi-select-dropdown')).toBeNull();
    });
});
