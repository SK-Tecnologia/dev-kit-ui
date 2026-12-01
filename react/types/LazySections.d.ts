/**
 * Cards recolhíveis, cada um com uma grade somente leitura carregada sob
 * demanda no primeiro expandir.
 *
 *   const ref = useRef();
 *   <LazySections ref={ref}
 *                 sections={[{id: 'pecas', title: 'Peças'}]}
 *                 loadSection={(s, {signal}) => api.listar(s.id, {signal})}
 *                 onRowOpen={(row, section) => abrir(section.id, row)} />
 *   ref.current.reload();
 *
 * Trocar `sections` (mesmo com um array novo a cada render) preserva o estado
 * e o cache de cada seção pelo `id`. O `ref` expõe `{instance, reload,
 * expand, collapse}`.
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').LazySectionsOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, reload: (id?: string|number) => void, expand: (id: string|number) => void, collapse: (id: string|number) => void}>>}
 */
export const LazySections: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").LazySectionsOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
    reload: (id?: string | number) => void;
    expand: (id: string | number) => void;
    collapse: (id: string | number) => void;
}>>;
export default LazySections;
