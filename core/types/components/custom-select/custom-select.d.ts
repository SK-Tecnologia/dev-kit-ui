/** Fecha todo dropdown aberto e devolve cada um ao wrapper de origem. */
export function closeAll(): void;
/**
 * @typedef {Object} CustomSelectOptions
 * @property {string=} disabledTitle tooltip do trigger quando o `<select>` esta
 *   desabilitado (default 'Campo protegido')
 */
/**
 * Aplica o dropdown customizado a todo `<select>` elegivel dentro do
 * container.
 *
 * @param {ParentNode=} container default: document
 * @param {CustomSelectOptions=} options
 */
export function CustomSelect(container?: ParentNode | undefined, options?: CustomSelectOptions | undefined): void;
export namespace CustomSelect {
    export { closeAll };
}
export default CustomSelect;
export type CustomSelectOptions = {
    /**
     * tooltip do trigger quando o `<select>` esta
     * desabilitado (default 'Campo protegido')
     */
    disabledTitle?: string | undefined;
};
