/**
 * Grupos de campos montados a partir de configuração: texto, lookup com
 * lupa, data/hora, lista, número, caixa de texto.
 *
 * Atenção ao contrato do core: o objeto `data` é MUTADO no lugar a cada
 * alteração, e `onFieldChange(field, value)` avisa. Trocar a REFERÊNCIA de
 * `data` (ou de `groups`) redesenha os campos; mutar o mesmo objeto não.
 *
 *   const campos = useRef(null);
 *   <DynamicFields ref={campos} groups={groups} data={registro}
 *                  onFieldChange={() => setSujo(true)} />
 *   campos.current.getValues();
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').DynamicFieldsOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, getValues: () => Object}>>}
 */
export const DynamicFields: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").DynamicFieldsOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
    getValues: () => any;
}>>;
export default DynamicFields;
