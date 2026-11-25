import {useEffect, useId, useRef} from 'react';
import {SkDatePicker, icone} from '@sk-ui/core';

/**
 * Campo de data/hora com o calendário do core, controlado.
 *
 * `value` é a string já no formato do `tipo` (dd/mm/aaaa, dd/mm/aaaa hh:mm ou
 * hh:mm) — o core trabalha com texto mascarado, não com `Date`, para não
 * impor fuso nem formato de serialização a quem consome.
 *
 * @param {Object} props
 * @param {string} props.value
 * @param {(valor: string) => void} props.onChange disparado no commit do
 *   calendário e em cada edição manual válida
 * @param {'DATA'|'DATA_HORA'|'HORA'=} props.tipo default 'DATA'
 * @param {boolean=} props.disabled
 * @param {string=} props.placeholder
 * @param {string=} props.className
 */
export function SkDateInput({value, onChange, tipo = 'DATA', disabled, placeholder, className}) {
    const inputRef = useRef(null);
    const pickerRef = useRef(null);
    const onChangeRef = useRef(onChange);
    const id = useId().replace(/:/g, '');
    onChangeRef.current = onChange;

    useEffect(() => {
        const input = inputRef.current;
        if (!input) {
            return undefined;
        }
        const picker = new SkDatePicker();
        pickerRef.current = picker;
        picker.attachTo(input, tipo);

        const aoMudar = (e) => onChangeRef.current?.(e.target.value);
        input.addEventListener('change', aoMudar);

        return () => {
            input.removeEventListener('change', aoMudar);
            picker.destruir();
            pickerRef.current = null;
        };
    }, [tipo]);

    // Valor vem de fora (componente controlado): o core escreve direto no
    // input, então sincronizamos só quando realmente divergir, para não
    // atropelar o que o usuário está digitando.
    useEffect(() => {
        const input = inputRef.current;
        if (input && input.value !== (value || '')) {
            input.value = value || '';
        }
    }, [value]);

    const placeholderPadrao = tipo === 'HORA'
        ? 'hh:mm'
        : (tipo === 'DATA_HORA' ? 'dd/mm/aaaa hh:mm' : 'dd/mm/aaaa');

    return (
        <div className={'sk-input-cal-wrap' + (disabled ? ' sk-input-cal-wrap--bloqueado' : '') + (className ? ' ' + className : '')}>
            <input
                ref={inputRef}
                type="text"
                id={'sk-date-' + id}
                defaultValue={value || ''}
                disabled={disabled}
                placeholder={placeholder || placeholderPadrao}
            />
            <button
                type="button"
                className="sk-btn-cal"
                disabled={disabled}
                aria-label="Abrir calendário"
                dangerouslySetInnerHTML={{__html: icone(tipo === 'HORA' ? 'clock' : 'calendar')}}
            />
        </div>
    );
}

export default SkDateInput;
