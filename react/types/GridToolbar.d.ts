/**
 * Barra de ações de listagem: título/subtítulo, pesquisa e botões-ícone.
 * CADA BOTÃO SÓ APARECE SE A CALLBACK FOR PASSADA (`add`, `save`, `delete`,
 * `duplicate`, `refresh`, `config`, `toggleMenu`, `print`). Botões próprios da
 * tela vão em `extraButtons: [{icon, title, onClick}]`.
 *
 *   <GridToolbar title="Ordens" add={novo} refresh={recarregar}
 *                search={{value: termo, onChange: setTermo}} />
 *
 * `search.onChange`/`onClear` podem ser inline; só `value`, `placeholder`
 * e `debounceMs` redesenham a barra - e o foco/cursor do campo de pesquisa
 * sobrevive ao redesenho. `extraButtons` e `labels` são comparados por
 * referência: memoize-os se a tela re-renderiza com frequência.
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').GridToolbarOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const GridToolbar: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").GridToolbarOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
}>>;
export default GridToolbar;
