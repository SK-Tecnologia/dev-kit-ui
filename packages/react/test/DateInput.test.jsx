import {afterEach, describe, expect, test, vi} from 'vitest';
import {fireEvent, render} from '@testing-library/react';
import {useState} from 'react';
import {DateInput} from '../src/DateInput.jsx';

const input = () => document.querySelector('.dk-input-cal-wrap input');
const botao = () => document.querySelector('.dk-btn-cal');
const popup = () => document.querySelector('.dk-date-picker');

/** jsdom não faz layout; o picker mede o wrapper para se posicionar. */
function medirWrapper() {
    const wrap = document.querySelector('.dk-input-cal-wrap');
    wrap.getBoundingClientRect = () => ({
        top: 10, left: 0, width: 240, height: 40, right: 240, bottom: 50, x: 0, y: 10, toJSON() {}
    });
}

afterEach(() => {
    vi.useRealTimers();
});

describe('render', () => {
    test('monta o markup que o core espera', () => {
        render(<DateInput value="" onChange={() => {}} />);

        expect(document.querySelector('.dk-input-cal-wrap')).not.toBe(null);
        expect(input()).not.toBe(null);
        expect(botao()).not.toBe(null);
        expect(popup()).not.toBe(null);
    });

    test('ícone é SVG inline — calendário em date, relógio em time', () => {
        const {unmount} = render(<DateInput value="" onChange={() => {}} type="date" />);
        expect(botao().querySelector('svg')).not.toBe(null);
        const calendario = botao().innerHTML;
        unmount();

        render(<DateInput value="" onChange={() => {}} type="time" />);
        expect(botao().innerHTML).not.toBe(calendario);
    });

    test.each([
        ['date', 'dd/mm/aaaa'],
        ['datetime', 'dd/mm/aaaa hh:mm'],
        ['time', 'hh:mm']
    ])('placeholder padrão de %s', (tipo, esperado) => {
        render(<DateInput value="" onChange={() => {}} type={tipo} />);
        expect(input().placeholder).toBe(esperado);
    });

    test('placeholder customizado vence o padrão', () => {
        render(<DateInput value="" onChange={() => {}} placeholder="quando?" />);
        expect(input().placeholder).toBe('quando?');
    });

    test('disabled marca input, botão e wrapper', () => {
        render(<DateInput value="" onChange={() => {}} disabled />);

        expect(input().disabled).toBe(true);
        expect(botao().disabled).toBe(true);
        expect(document.querySelector('.dk-input-cal-wrap').className)
            .toContain('dk-input-cal-wrap--disabled');
    });

    test('className é acrescentado ao wrapper', () => {
        render(<DateInput value="" onChange={() => {}} className="minha" />);
        expect(document.querySelector('.dk-input-cal-wrap').className).toContain('minha');
    });

    test('dois campos na mesma tela têm ids distintos', () => {
        render(
            <>
                <DateInput value="" onChange={() => {}} />
                <DateInput value="" onChange={() => {}} />
            </>
        );
        const inputs = document.querySelectorAll('input');

        expect(inputs[0].id).not.toBe(inputs[1].id);
        expect(document.querySelectorAll('.dk-date-picker').length).toBe(2);
    });
});

describe('valor', () => {
    test('exibe o value inicial', () => {
        render(<DateInput value="10/02/2026" onChange={() => {}} />);
        expect(input().value).toBe('10/02/2026');
    });

    test('mudar a prop atualiza o campo', () => {
        const {rerender} = render(<DateInput value="10/02/2026" onChange={() => {}} />);

        rerender(<DateInput value="25/12/2026" onChange={() => {}} />);

        expect(input().value).toBe('25/12/2026');
    });

    test('não atropela o que o usuário está digitando', () => {
        const {rerender} = render(<DateInput value="" onChange={() => {}} />);

        fireEvent.input(input(), {target: {value: '1002'}});
        const digitado = input().value;
        rerender(<DateInput value="" onChange={() => {}} />);

        expect(input().value).toBe(digitado);
    });

    test('escolher um dia no calendário avisa o onChange', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15));
        const onChange = vi.fn();
        render(<DateInput value="" onChange={onChange} type="date" />);
        medirWrapper();

        fireEvent.click(botao());
        const dias = popup().querySelectorAll('.dk-date-picker-day:not(.dk-date-picker-day--empty)');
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
                    <DateInput value={v} onChange={setV} type="date" />
                </>
            );
        }
        const {getByTestId} = render(<Host />);
        medirWrapper();

        fireEvent.click(botao());
        fireEvent.click(popup().querySelectorAll('.dk-date-picker-day:not(.dk-date-picker-day--empty)')[4]);

        expect(getByTestId('eco').textContent).toBe('05/02/2026');
        expect(input().value).toBe('05/02/2026');
    });

    test('máscara do core funciona no campo', () => {
        render(<DateInput value="" onChange={() => {}} />);

        fireEvent.input(input(), {target: {value: '01022026'}});

        expect(input().value).toBe('01/02/2026');
    });
});

describe('regressão: onChange só com valor válido', () => {
    test('edição incompleta/inválida não dispara; válida dispara normalizada', () => {
        const onChange = vi.fn();
        render(<DateInput value="" onChange={onChange} />);

        fireEvent.input(input(), {target: {value: '0102'}});
        fireEvent.change(input());
        fireEvent.blur(input());
        expect(onChange).not.toHaveBeenCalled();
        expect(document.querySelector('.dk-input-cal-wrap').className).toContain('dk-invalid');

        fireEvent.input(input(), {target: {value: '31022026'}});
        fireEvent.change(input());
        fireEvent.blur(input());
        expect(onChange).not.toHaveBeenCalled();

        fireEvent.input(input(), {target: {value: '01022026'}});
        fireEvent.change(input());
        fireEvent.blur(input());
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith('01/02/2026');
    });

    test('dispara depois da normalização do blur (sem change)', () => {
        const onChange = vi.fn();
        render(<DateInput value="" onChange={onChange} type="datetime" />);

        input().value = '01/02/2026';
        fireEvent.blur(input());

        expect(input().value).toBe('01/02/2026 00:00');
        expect(onChange).toHaveBeenCalledWith('01/02/2026 00:00');
    });

    test('esvaziar o campo dispara com string vazia', () => {
        const onChange = vi.fn();
        render(<DateInput value="10/02/2026" onChange={onChange} />);

        input().value = '';
        fireEvent.change(input());
        fireEvent.blur(input());

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith('');
    });

    test('não repete o valor que já veio pela prop', () => {
        const onChange = vi.fn();
        render(<DateInput value="10/02/2026" onChange={onChange} />);

        fireEvent.change(input());
        fireEvent.blur(input());

        expect(onChange).not.toHaveBeenCalled();
    });
});

describe('tipo', () => {
    test('datetime abre com linha de hora', () => {
        render(<DateInput value="" onChange={() => {}} type="datetime" />);
        medirWrapper();

        fireEvent.click(botao());

        expect(popup().querySelector('.dk-date-picker-hour')).not.toBe(null);
        expect(popup().querySelector('.dk-date-picker-grid')).not.toBe(null);
    });

    test('time abre sem calendário', () => {
        render(<DateInput value="" onChange={() => {}} type="time" />);
        medirWrapper();

        fireEvent.click(botao());

        expect(popup().querySelector('.dk-date-picker-grid')).toBe(null);
        expect(popup().querySelector('.dk-date-picker-hour')).not.toBe(null);
    });

    test('trocar o tipo religa o picker no novo modo', () => {
        const {rerender} = render(<DateInput value="" onChange={() => {}} type="date" />);

        rerender(<DateInput value="" onChange={() => {}} type="time" />);
        medirWrapper();
        fireEvent.click(botao());

        expect(popup().querySelector('.dk-date-picker-grid')).toBe(null);
        expect(document.querySelectorAll('.dk-date-picker').length).toBe(1);
    });
});

describe('desmontagem', () => {
    test('remove o popup e solta o picker', () => {
        const {unmount} = render(<DateInput value="" onChange={() => {}} />);
        expect(popup()).not.toBe(null);

        unmount();

        expect(document.querySelector('.dk-date-picker')).toBe(null);
        expect(document.querySelector('.dk-input-cal-wrap')).toBe(null);
    });

    test('onChange trocado em re-render é o chamado', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15));
        const primeiro = vi.fn();
        const segundo = vi.fn();
        const {rerender} = render(<DateInput value="" onChange={primeiro} />);

        rerender(<DateInput value="" onChange={segundo} />);
        medirWrapper();
        fireEvent.click(botao());
        fireEvent.click(popup().querySelectorAll('.dk-date-picker-day:not(.dk-date-picker-day--empty)')[0]);

        expect(primeiro).not.toHaveBeenCalled();
        expect(segundo).toHaveBeenCalledWith('01/02/2026');
    });
});
