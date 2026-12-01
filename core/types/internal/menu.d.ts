/**
 * @typedef {Object} MenuItem
 * @property {string|number} id
 * @property {string} label
 */
/**
 * HTML da lista do menu (sem o botao que a abre).
 *
 * @param {MenuItem[]=} items
 * @param {string=} emptyText
 * @returns {string}
 */
export function renderMenuItems(items?: MenuItem[] | undefined, emptyText?: string | undefined): string;
/**
 * HTML do menu inteiro, ja envolvido no wrapper posicionado.
 *
 * @param {{items?: MenuItem[], open?: boolean, emptyText?: string}} opts
 * @returns {string}
 */
export function renderMenu(opts: {
    items?: MenuItem[];
    open?: boolean;
    emptyText?: string;
}): string;
/**
 * Resolve o item clicado a partir do alvo do evento.
 *
 * @param {Event} ev
 * @param {MenuItem[]=} items
 * @returns {MenuItem|null}
 */
export function menuItemFromEvent(ev: Event, items?: MenuItem[] | undefined): MenuItem | null;
/**
 * Contador exibido no canto do botao-icone (`badge` dos `extraButtons` das
 * toolbars). `null`/`undefined`/`''`/`0`/`false` nao desenham nada; numero acima de
 * 99 vira "99+".
 *
 * @param {number|string=} badge
 * @returns {string}
 */
export function renderButtonBadge(badge?: (number | string) | undefined): string;
/**
 * Botao-icone das toolbars (`.dk-toolbar-btn`), com tooltip, variante,
 * disabled, atributos extras e contador opcional.
 *
 * @param {{action: string, icon: string, title?: string, variant?: string,
 *   disabled?: boolean, badge?: number|string, attrs?: string}} b
 * @returns {string}
 */
export function renderToolbarButton(b: {
    action: string;
    icon: string;
    title?: string;
    variant?: string;
    disabled?: boolean;
    badge?: number | string;
    attrs?: string;
}): string;
/** Texto padrao do menu sem itens. */
export const MENU_EMPTY_TEXT: "Nenhuma a\u00E7\u00E3o cadastrada";
export type MenuItem = {
    id: string | number;
    label: string;
};
