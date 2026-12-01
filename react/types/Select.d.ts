/**
 * Select estilizado, controlado.
 *
 * O core trabalha sobre um `<select>` nativo existente (esconde-o e insere um
 * widget ao lado). Aqui o `<select>` e suas `<option>` são criados
 * imperativamente dentro de um container que o React trata como folha — o
 * React nunca reconcilia esses filhos, então não há disputa pelo mesmo DOM.
 *
 * @param {Object} props
 * @param {string|number} props.value
 * @param {(value: string) => void} props.onChange
 * @param {Array<{value: string|number, label: string}>} props.options
 * @param {boolean=} props.disabled
 * @param {string=} props.id
 * @param {string=} props.className
 * @param {string=} props['aria-label']
 */
export function Select({ value, onChange, options, disabled, id, className, ...resto }: {
    value: string | number;
    onChange: (value: string) => void;
    options: Array<{
        value: string | number;
        label: string;
    }>;
    disabled?: boolean | undefined;
    id?: string | undefined;
    className?: string | undefined;
}): import("react").JSX.Element;
export default Select;
