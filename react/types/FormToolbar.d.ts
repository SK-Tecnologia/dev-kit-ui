/**
 * Faixa de botões de formulário: alternar grade/formulário, CRUD, navegação
 * entre registros, engrenagem e menu de ações.
 *
 * Só desenha e dispara: o estado (índice, modo, total) vem das props.
 * `actions` é o mapa ação → callback do core (`toggleMode`, `add`, `first`,
 * `previous`, `next`, `last`, `duplicate`, `save`, `delete`, `refresh`,
 * `config`, `toggleMenu`); pode ser um objeto novo a cada render, assim como
 * `onMenuItemClick(item)`.
 *
 * Botões próprios da tela vão em `extraButtons: [{icon, title, onClick,
 * variant, disabled, badge}]` (mesmo formato do GridToolbar; `badge` é um
 * contador no canto). `icons` troca ícones por ação e o do toggleMode por
 * estado (`{toGrid, toForm}`). Os dois são comparados por referência:
 * memoize-os se a tela re-renderiza com frequência.
 *
 *   <FormToolbar hasForm formMode={modo === 'form'} total={12}
 *                currentIndex={i} hasRecord actions={{next: () => setI(i + 1)}} />
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').FormToolbarOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const FormToolbar: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").FormToolbarOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
}>>;
export default FormToolbar;
