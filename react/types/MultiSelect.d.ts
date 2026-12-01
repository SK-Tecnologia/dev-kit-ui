/**
 * Dropdown de seleção múltipla, controlado: `value` vem do estado do pai e
 * `onChange(values)` avisa a intenção de mudar. Se o pai ignorar o
 * `onChange`, a marcação volta para o `value` da prop (como um `<input value>`
 * do React) - a lista continua aberta durante esse vai-e-volta.
 *
 *   const [sit, setSit] = useState(['A']);
 *   <MultiSelect options={[{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}]}
 *                value={sit} onChange={setSit} searchable />
 *
 * Todas as opções de `MultiSelectOptions` do core são aceitas como props com
 * o mesmo nome. O `ref` expõe `{instance, open(), close(), getValues()}`.
 *
 * @type {import('react').ForwardRefExoticComponent<Object & import('react').RefAttributes<Object>>}
 */
export const MultiSelect: import("react").ForwardRefExoticComponent<any & import("react").RefAttributes<any>>;
export default MultiSelect;
