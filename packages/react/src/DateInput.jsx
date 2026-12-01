import {useEffect, useId, useRef} from 'react';
import {DatePicker, iconSvg} from '@sk-tecnologia/dev-kit-ui';

/**
 * Campo de data/hora com o calendário do core, controlado.
 *
 * `value` é a string já no formato do `type` (dd/mm/aaaa, dd/mm/aaaa hh:mm ou
 * hh:mm) — o core trabalha com texto mascarado, não com `Date`, para não
 * impor fuso nem formato de serialização a quem consome.
 *
 * @param {Object} props
 * @param {string} props.value
 * @param {(valor: string) => void} props.onChange disparado só com valor
 *   VÁLIDO e já normalizado (ou `''` quando o campo é esvaziado): no commit do
 *   calendário, na tecla "h", no `change` de uma edição manual e depois da
 *   normalização do blur (ex.: `01.02.2026` -> `01/02/2026`). Texto inválido
 *   ou incompleto não dispara (o wrapper ganha `.dk-invalid` no blur). Não
 *   repete o mesmo valor.
 * @param {'date'|'datetime'|'time'=} props.type default 'date'
 * @param {boolean=} props.disabled
 * @param {string=} props.placeholder
 * @param {string=} props.className
 * @param {import('@sk-tecnologia/dev-kit-ui').DatePickerTexts=} props.texts textos do
 *   calendário (meses, "Agora", "OK"...); lido só na montagem
 * @param {string=} props['aria-label'] do botão do calendário (default 'Abrir calendário')
 */
export function DateInput({value, onChange, type = 'date', disabled, placeholder, className, texts, ...resto}) {
    const inputRef = useRef(null);
    const pickerRef = useRef(null);
    const onChangeRef = useRef(onChange);
    /** Último valor conhecido (emitido ou vindo da prop) - evita repetir. */
    const ultimoRef = useRef(value || '');
    const id = useId().replace(/:/g, '');
    onChangeRef.current = onChange;

    useEffect(() => {
        const input = inputRef.current;
        if (!input) {
            return undefined;
        }
        const picker = new DatePicker({texts});
        pickerRef.current = picker;
        picker.attachTo(input, type);

        // Emite so valor valido (normalizado) ou vazio. Ligado DEPOIS do
        // attachTo: no blur, o listener do core normaliza primeiro.
        const aoMudar = () => {
            const bruto = input.value.trim();
            const valor = bruto === '' ? '' : picker.parseValue(bruto, type);
            if (valor == null || valor === ultimoRef.current) {
                return;
            }
            ultimoRef.current = valor;
            onChangeRef.current?.(valor);
        };
        input.addEventListener('change', aoMudar);
        input.addEventListener('blur', aoMudar);

        return () => {
            input.removeEventListener('change', aoMudar);
            input.removeEventListener('blur', aoMudar);
            picker.destroy();
            pickerRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);

    // Valor vem de fora (componente controlado): o core escreve direto no
    // input, então sincronizamos só quando realmente divergir, para não
    // atropelar o que o usuário está digitando.
    useEffect(() => {
        const input = inputRef.current;
        ultimoRef.current = value || '';
        if (input && input.value !== (value || '')) {
            input.value = value || '';
        }
    }, [value]);

    const placeholderPadrao = type === 'time'
        ? 'hh:mm'
        : (type === 'datetime' ? 'dd/mm/aaaa hh:mm' : 'dd/mm/aaaa');

    return (
        <div className={'dk-input-cal-wrap' + (disabled ? ' dk-input-cal-wrap--disabled' : '') + (className ? ' ' + className : '')}>
            <input
                ref={inputRef}
                type="text"
                id={'dk-date-' + id}
                defaultValue={value || ''}
                disabled={disabled}
                placeholder={placeholder || placeholderPadrao}
            />
            <button
                type="button"
                className="dk-btn-cal"
                disabled={disabled}
                aria-label={resto['aria-label'] || 'Abrir calendário'}
                dangerouslySetInnerHTML={{__html: iconSvg(type === 'time' ? 'clock' : 'calendar')}}
            />
        </div>
    );
}

export default DateInput;
