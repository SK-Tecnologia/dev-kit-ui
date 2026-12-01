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
export function DateInput({ value, onChange, type, disabled, placeholder, className, texts, ...resto }: {
    value: string;
    onChange: (valor: string) => void;
    type?: ("date" | "datetime" | "time") | undefined;
    disabled?: boolean | undefined;
    placeholder?: string | undefined;
    className?: string | undefined;
    texts?: import("@sk-tecnologia/dev-kit-ui").DatePickerTexts | undefined;
}): import("react").JSX.Element;
export default DateInput;
