/**
 * Painel lateral de "Filtros rápidos" dirigido por configuração (seções x
 * campos), com accordion, "Aplicar" no topo e botões de rodapé.
 *
 * Não controlado, como um `<form>`: o que o usuário digita vive no DOM, e o
 * React só fica sabendo no `onApply(values)`. `initialValues` e
 * `defaultOpenSection` valem só na montagem (como `defaultValue`); para ler ou
 * limpar depois, use o ref:
 *
 *   const filtros = useRef(null);
 *   <FilterPanel ref={filtros} sections={sections} onApply={recarregar} />
 *   filtros.current.getValues(); filtros.current.clear(); filtros.current.openSection(1);
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').FilterPanelOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, getValues: () => Object, clear: () => void, openSection: (i: number) => void}>>}
 */
export const FilterPanel: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").FilterPanelOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
    getValues: () => any;
    clear: () => void;
    openSection: (i: number) => void;
}>>;
export default FilterPanel;
