import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {useState} from 'react';
import {Select} from '../src/Select.jsx';

const OPCOES = [
    {value: 'A', label: 'Ativo'},
    {value: 'I', label: 'Inativo'},
    {value: 'R', label: 'Em reforma'}
];

const select = () => document.querySelector('select');
const trigger = () => document.querySelector('.dk-custom-select-trigger');
const valorExibido = () => document.querySelector('.dk-custom-select-value').textContent;
const opcoes = () => Array.from(document.querySelectorAll('.dk-custom-select-option'));

describe('render', () => {
    test('cria o select nativo e o widget do core', () => {
        render(<Select value="A" onChange={() => {}} options={OPCOES} />);

        expect(select()).not.toBe(null);
        expect(select().classList.contains('dk-hidden')).toBe(true);
        expect(trigger()).not.toBe(null);
        expect(opcoes().length).toBe(3);
    });

    test('mostra o texto da opção do value atual', () => {
        render(<Select value="R" onChange={() => {}} options={OPCOES} />);
        expect(valorExibido()).toBe('Em reforma');
    });

    test('id e aria-label chegam ao select nativo', () => {
        render(<Select value="A" onChange={() => {}} options={OPCOES} id="sit" aria-label="Situação" />);

        expect(select().id).toBe('sit');
        expect(select().getAttribute('aria-label')).toBe('Situação');
    });

    test('className vai para o container', () => {
        const {container} = render(<Select value="A" onChange={() => {}} options={OPCOES} className="minha" />);
        expect(container.firstChild.className).toBe('minha');
    });

    test('lista de opções vazia não quebra', () => {
        expect(() => render(<Select value="" onChange={() => {}} options={[]} />)).not.toThrow();
    });

    test('options undefined não quebra', () => {
        expect(() => render(<Select value="" onChange={() => {}} />)).not.toThrow();
    });

    test('valor sem opção correspondente deixa o select vazio', () => {
        render(<Select value="ZZZ" onChange={() => {}} options={OPCOES} />);
        expect(select().value).toBe('');
    });
});

describe('controle', () => {
    test('mudar a prop value atualiza o widget', () => {
        const {rerender} = render(<Select value="A" onChange={() => {}} options={OPCOES} />);
        expect(valorExibido()).toBe('Ativo');

        rerender(<Select value="I" onChange={() => {}} options={OPCOES} />);

        expect(select().value).toBe('I');
        expect(valorExibido()).toBe('Inativo');
    });

    test('mudar as opções remonta a lista', () => {
        const {rerender} = render(<Select value="A" onChange={() => {}} options={OPCOES} />);

        rerender(<Select value="X" onChange={() => {}} options={[{value: 'X', label: 'Novo'}]} />);

        expect(opcoes().length).toBe(1);
        expect(valorExibido()).toBe('Novo');
    });

    test('escolher uma opção avisa o onChange com o valor', () => {
        const onChange = vi.fn();
        render(<Select value="A" onChange={onChange} options={OPCOES} />);

        fireEvent.click(opcoes()[1]);

        expect(onChange).toHaveBeenCalledWith('I');
    });

    test('é controlado: sem mudar a prop, o valor exibido volta ao da prop', () => {
        const onChange = vi.fn();
        const {rerender} = render(<Select value="A" onChange={onChange} options={OPCOES} />);

        fireEvent.click(opcoes()[1]);
        rerender(<Select value="A" onChange={onChange} options={OPCOES} />);

        expect(select().value).toBe('A');
    });

    test('integrado ao estado do React', () => {
        function Host() {
            const [v, setV] = useState('A');
            return (
                <>
                    <span data-testid="eco">{v}</span>
                    <Select value={v} onChange={setV} options={OPCOES} />
                </>
            );
        }
        const {getByTestId} = render(<Host />);

        fireEvent.click(opcoes()[2]);

        expect(getByTestId('eco').textContent).toBe('R');
        expect(valorExibido()).toBe('Em reforma');
    });

    test('disabled bloqueia o widget', () => {
        render(<Select value="A" onChange={() => {}} options={OPCOES} disabled />);

        expect(select().disabled).toBe(true);
        expect(trigger().disabled).toBe(true);
        expect(trigger().classList.contains('dk-custom-select-trigger--disabled')).toBe(true);
    });

    test('onChange trocado em re-render é o chamado (sem listener preso ao antigo)', () => {
        const primeiro = vi.fn();
        const segundo = vi.fn();
        const {rerender} = render(<Select value="A" onChange={primeiro} options={OPCOES} />);

        rerender(<Select value="A" onChange={segundo} options={OPCOES} />);
        fireEvent.click(opcoes()[1]);

        expect(primeiro).not.toHaveBeenCalled();
        expect(segundo).toHaveBeenCalledWith('I');
    });
});

describe('remontagem', () => {
    test('re-render não duplica select nem wrapper', () => {
        const {rerender} = render(<Select value="A" onChange={() => {}} options={OPCOES} />);

        rerender(<Select value="I" onChange={() => {}} options={OPCOES} />);
        rerender(<Select value="R" onChange={() => {}} options={OPCOES} />);

        expect(document.querySelectorAll('select').length).toBe(1);
        expect(document.querySelectorAll('.dk-custom-select-wrapper').length).toBe(1);
    });

    test('desmontar limpa tudo', () => {
        const {unmount} = render(<Select value="A" onChange={() => {}} options={OPCOES} />);

        unmount();

        expect(document.querySelector('select')).toBe(null);
        expect(document.querySelector('.dk-custom-select-wrapper')).toBe(null);
    });
});
