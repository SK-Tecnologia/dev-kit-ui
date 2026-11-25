import {afterEach, describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {useState} from 'react';
import {SkDateInput} from '../src/SkDateInput.jsx';

const input = () => document.querySelector('.sk-input-cal-wrap input');
const botao = () => document.querySelector('.sk-btn-cal');
const popup = () => document.querySelector('.sk-picker');

/** jsdom não faz layout; o picker mede o wrapper para se posicionar. */
function medirWrapper() {
    const wrap = document.querySelector('.sk-input-cal-wrap');
    wrap.getBoundingClientRect = () => ({
        top: 10, left: 0, width: 240, height: 40, right: 240, bottom: 50, x: 0, y: 10, toJSON() {}
    });
}

afterEach(() => {
    vi.useRealTimers();
});

describe('render', () => {
    test('monta o markup que o core espera', () => {
        render(<SkDateInput value="" onChange={() => {}} />);

        expect(document.querySelector('.sk-input-cal-wrap')).not.toBe(null);
        expect(input()).not.toBe(null);
        expect(botao()).not.toBe(null);
        expect(popup()).not.toBe(null);
    });

    test('ícone é SVG inline — calendário em DATA, relógio em HORA', () => {
        const {unmount} = render(<SkDateInput value="" onChange={() => {}} tipo="DATA" />);
        expect(botao().querySelector('svg')).not.toBe(null);
        const calendario = botao().innerHTML;
        unmount();

        render(<SkDateInput value="" onChange={() => {}} tipo="HORA" />);
        expect(botao().innerHTML).not.toBe(calendario);
    });

    test.each([
        ['DATA', 'dd/mm/aaaa'],
        ['DATA_HORA', 'dd/mm/aaaa hh:mm'],
        ['HORA', 'hh:mm']
    ])('placeholder padrão de %s', (tipo, esperado) => {
        render(<SkDateInput value="" onChange={() => {}} tipo={tipo} />);
        expect(input().placeholder).toBe(esperado);
    });

    test('placeholder customizado vence o padrão', () => {
        render(<SkDateInput value="" onChange={() => {}} placeholder="quando?" />);
        expect(input().placeholder).toBe('quando?');
    });

    test('disabled marca input, botão e wrapper', () => {
        render(<SkDateInput value="" onChange={() => {}} disabled />);

        expect(input().disabled).toBe(true);
        expect(botao().disabled).toBe(true);
        expect(document.querySelector('.sk-input-cal-wrap').className)
            .toContain('sk-input-cal-wrap--bloqueado');
    });

    test('className é acrescentado ao wrapper', () => {
        render(<SkDateInput value="" onChange={() => {}} className="minha" />);
        expect(document.querySelector('.sk-input-cal-wrap').className).toContain('minha');
    });

    test('dois campos na mesma tela têm ids distintos', () => {
        render(
            <>
                <SkDateInput value="" onChange={() => {}} />
                <SkDateInput value="" onChange={() => {}} />
            </>
        );
        const inputs = document.querySelectorAll('input');

        expect(inputs[0].id).not.toBe(inputs[1].id);
        expect(document.querySelectorAll('.sk-picker').length).toBe(2);
    });
});

describe('valor', () => {
    test('exibe o value inicial', () => {
        render(<SkDateInput value="10/02/2026" onChange={() => {}} />);
        expect(input().value).toBe('10/02/2026');
    });

    test('mudar a prop atualiza o campo', () => {
        const {rerender} = render(<SkDateInput value="10/02/2026" onChange={() => {}} />);

        rerender(<SkDateInput value="25/12/2026" onChange={() => {}} />);

        expect(input().value).toBe('25/12/2026');
    });

    test('não atropela o que o usuário está digitando', () => {
        const {rerender} = render(<SkDateInput value="" onChange={() => {}} />);

        fireEvent.input(input(), {target: {value: '1002'}});
        const digitado = input().value;
        rerender(<SkDateInput value="" onChange={() => {}} />);

        expect(input().value).toBe(digitado);
    });

    test('escolher um dia no calendário avisa o onChange', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15));
        const onChange = vi.fn();
        render(<SkDateInput value="" onChange={onChange} tipo="DATA" />);
        medirWrapper();

        fireEvent.click(botao());
        const dias = popup().querySelectorAll('.sk-picker-dia:not(.sk-picker-dia--vazio)');
        fireEvent.click(dias[9]);

        expect(onChange).toHaveBeenCalledWith('10/02/2026');
    });

    test('integrado ao estado do React', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15));

        function Host() {
            const [v, setV] = useState('');
            return (
                <>
                    <span data-testid="eco">{v || 'vazio'}</span>
                    <SkDateInput value={v} onChange={setV} tipo="DATA" />
                </>
            );
        }
        const {getByTestId} = render(<Host />);
        medirWrapper();

        fireEvent.click(botao());
        fireEvent.click(popup().querySelectorAll('.sk-picker-dia:not(.sk-picker-dia--vazio)')[4]);

        expect(getByTestId('eco').textContent).toBe('05/02/2026');
        expect(input().value).toBe('05/02/2026');
    });

    test('máscara do core funciona no campo', () => {
        render(<SkDateInput value="" onChange={() => {}} />);

        fireEvent.input(input(), {target: {value: '01022026'}});

        expect(input().value).toBe('01/02/2026');
    });
});

describe('tipo', () => {
    test('DATA_HORA abre com linha de hora', () => {
        render(<SkDateInput value="" onChange={() => {}} tipo="DATA_HORA" />);
        medirWrapper();

        fireEvent.click(botao());

        expect(popup().querySelector('.sk-picker-hora')).not.toBe(null);
        expect(popup().querySelector('.sk-picker-grid')).not.toBe(null);
    });

    test('HORA abre sem calendário', () => {
        render(<SkDateInput value="" onChange={() => {}} tipo="HORA" />);
        medirWrapper();

        fireEvent.click(botao());

        expect(popup().querySelector('.sk-picker-grid')).toBe(null);
        expect(popup().querySelector('.sk-picker-hora')).not.toBe(null);
    });

    test('trocar o tipo religa o picker no novo modo', () => {
        const {rerender} = render(<SkDateInput value="" onChange={() => {}} tipo="DATA" />);

        rerender(<SkDateInput value="" onChange={() => {}} tipo="HORA" />);
        medirWrapper();
        fireEvent.click(botao());

        expect(popup().querySelector('.sk-picker-grid')).toBe(null);
        expect(document.querySelectorAll('.sk-picker').length).toBe(1);
    });
});

describe('desmontagem', () => {
    test('remove o popup e solta o picker', () => {
        const {unmount} = render(<SkDateInput value="" onChange={() => {}} />);
        expect(popup()).not.toBe(null);

        unmount();

        expect(document.querySelector('.sk-picker')).toBe(null);
        expect(document.querySelector('.sk-input-cal-wrap')).toBe(null);
    });

    test('onChange trocado em re-render é o chamado', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15));
        const primeiro = vi.fn();
        const segundo = vi.fn();
        const {rerender} = render(<SkDateInput value="" onChange={primeiro} />);

        rerender(<SkDateInput value="" onChange={segundo} />);
        medirWrapper();
        fireEvent.click(botao());
        fireEvent.click(popup().querySelectorAll('.sk-picker-dia:not(.sk-picker-dia--vazio)')[0]);

        expect(primeiro).not.toHaveBeenCalled();
        expect(segundo).toHaveBeenCalledWith('01/02/2026');
    });
});
