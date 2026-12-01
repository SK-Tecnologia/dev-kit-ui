/**
 * @typedef {Object} MenuItem
 * @property {string|number} id
 * @property {string} label
 * @property {string=} icon nome no registro de icones, desenhado antes do texto
 * @property {boolean=} disabled item visivel mas sem acao (ex.: acao bloqueada pelo status)
 * @property {string=} title tooltip (ex.: motivo do bloqueio)
 */
/**
 * HTML da lista do menu (sem o botao que a abre).
 *
 * @param {MenuItem[]=} items
 * @param {string=} emptyText
 * @returns {string}
 */
export function renderMenuItems(items?: MenuItem[] | undefined, emptyText?: string | undefined, attr: any): string;
/**
 * HTML do menu inteiro, ja envolvido no wrapper posicionado.
 *
 * @param {{items?: MenuItem[], open?: boolean, emptyText?: string, attr?: string}} opts
 *   `attr`: atributo do item (padrao `data-menu-item`) - dois menus na mesma
 *   faixa usam atributos diferentes para o clique achar o item certo.
 * @returns {string}
 */
export function renderMenu(opts: {
    items?: MenuItem[];
    open?: boolean;
    emptyText?: string;
    attr?: string;
}): string;
/**
 * Botao que abre o menu de "Ações" (o mesmo nas duas toolbars): icone + seta
 * para baixo, indicando que abre uma lista.
 *
 * @param {{open?: boolean, label?: string, icon?: string, action?: string, caret?: boolean}} opts
 * @returns {string}
 */
export function renderMenuButton(opts: {
    open?: boolean;
    label?: string;
    icon?: string;
    action?: string;
    caret?: boolean;
}): string;
/**
 * Resolve o item clicado a partir do alvo do evento.
 *
 * @param {Event} ev
 * @param {MenuItem[]=} items
 * @returns {MenuItem|null}
 */
export function menuItemFromEvent(ev: Event, items?: MenuItem[] | undefined, attr: any): MenuItem | null;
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
    /**
     * nome no registro de icones, desenhado antes do texto
     */
    icon?: string | undefined;
    /**
     * item visivel mas sem acao (ex.: acao bloqueada pelo status)
     */
    disabled?: boolean | undefined;
    /**
     * tooltip (ex.: motivo do bloqueio)
     */
    title?: string | undefined;
};
