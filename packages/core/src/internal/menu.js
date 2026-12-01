/**
 * internal/menu.js
 * ----------------------------------------------------------------------------
 * Menu suspenso de "Ações", compartilhado pelo GridToolbar e pelo
 * FormToolbar.
 *
 * Existe porque o plano de migracao (docs/MIGRACAO.md, onda 3) pede: "As duas
 * toolbars compartilham as classes `.mms-toolbar-menu*` - unificar em um unico
 * arquivo de menu no core". Na origem, o FormToolbar dependia do CSS do
 * GridToolbar para o menu dele nao sair sem estilo, e isso so funcionava
 * porque as telas carregavam os dois arquivos. Numa biblioteca, um componente
 * que so fica certo se OUTRO componente foi importado e uma armadilha.
 *
 * Nao e exportado no index publico: e peca interna das toolbars.
 */
import './menu.css';
import {escapeHtml, escapeAttr} from './dom.js';
import {iconSvg} from '../icons/index.js';

/** Texto padrao do menu sem itens. */
export const MENU_EMPTY_TEXT = 'Nenhuma ação cadastrada';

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
export function renderMenuItems(items, emptyText, attr) {
    const atributo = attr || 'data-menu-item';
    const lista = items || [];
    if (!lista.length) {
        return '<div class="dk-toolbar-menu-empty">'
            + escapeHtml(emptyText || MENU_EMPTY_TEXT) + '</div>';
    }
    // Com icone em algum item, todos reservam o espaco dele (textos alinhados).
    const comIcones = lista.some((i) => !!i.icon);
    return lista.map((item) => {
        const icone = comIcones ? ((item.icon && iconSvg(item.icon)) || '<span class="dk-toolbar-menu-item-icon"></span>') : '';
        return '<button type="button" class="dk-toolbar-menu-item' + (comIcones ? ' dk-toolbar-menu-item--icon' : '')
            + '" role="menuitem" ' + atributo + '="' + escapeAttr(item.id) + '"'
            + (item.title ? ' data-dk-tooltip="' + escapeAttr(item.title) + '"' : '')
            + (item.disabled ? ' disabled aria-disabled="true"' : '') + '>'
            + icone + '<span>' + escapeHtml(item.label) + '</span></button>';
    }).join('');
}

/**
 * HTML do menu inteiro, ja envolvido no wrapper posicionado.
 *
 * @param {{items?: MenuItem[], open?: boolean, emptyText?: string, attr?: string}} opts
 *   `attr`: atributo do item (padrao `data-menu-item`) - dois menus na mesma
 *   faixa usam atributos diferentes para o clique achar o item certo.
 * @returns {string}
 */
export function renderMenu(opts) {
    const o = opts || {};
    if (!o.open) {
        return '';
    }
    return '<div class="dk-toolbar-menu" role="menu">'
        + renderMenuItems(o.items, o.emptyText, o.attr)
        + '</div>';
}

/**
 * Botao que abre o menu de "Ações" (o mesmo nas duas toolbars): icone + seta
 * para baixo, indicando que abre uma lista.
 *
 * @param {{open?: boolean, label?: string, icon?: string, action?: string, caret?: boolean}} opts
 * @returns {string}
 */
export function renderMenuButton(opts) {
    const o = opts || {};
    const label = o.label || '';
    const comSeta = o.caret !== false;
    return '<button type="button" class="dk-toolbar-btn' + (comSeta ? ' dk-toolbar-btn--menu' : '') + '" data-action="' + escapeAttr(o.action || 'toggleMenu') + '" '
        + 'data-dk-tooltip="' + escapeAttr(label) + '" aria-label="' + escapeAttr(label) + '" '
        + 'aria-haspopup="menu" '
        + 'aria-expanded="' + (o.open ? 'true' : 'false') + '">'
        + iconSvg(o.icon || 'more-vertical')
        + (comSeta ? '<span class="dk-toolbar-menu-caret">' + iconSvg('chevron-down') + '</span>' : '') + '</button>';
}

/**
 * Resolve o item clicado a partir do alvo do evento.
 *
 * @param {Event} ev
 * @param {MenuItem[]=} items
 * @returns {MenuItem|null}
 */
export function menuItemFromEvent(ev, items, attr) {
    const atributo = attr || 'data-menu-item';
    const btn = ev.target.closest('[' + atributo + ']');
    if (!btn) {
        return null;
    }
    const id = btn.getAttribute(atributo);
    const item = (items || []).find((i) => String(i.id) === id) || null;
    return item && item.disabled ? null : item;
}

/**
 * Contador exibido no canto do botao-icone (`badge` dos `extraButtons` das
 * toolbars). `null`/`undefined`/`''`/`0`/`false` nao desenham nada; numero acima de
 * 99 vira "99+".
 *
 * @param {number|string=} badge
 * @returns {string}
 */
export function renderButtonBadge(badge) {
    if (badge == null || badge === '' || badge === false || badge === 0) {
        return '';
    }
    const texto = typeof badge === 'number' && badge > 99 ? '99+' : String(badge);
    return '<span class="dk-toolbar-btn-badge">' + escapeHtml(texto) + '</span>';
}

/**
 * Botao-icone das toolbars (`.dk-toolbar-btn`), com tooltip, variante,
 * disabled, atributos extras e contador opcional.
 *
 * @param {{action: string, icon: string, title?: string, variant?: string,
 *   disabled?: boolean, badge?: number|string, attrs?: string}} b
 * @returns {string}
 */
export function renderToolbarButton(b) {
    const mod = b.variant ? ' dk-toolbar-btn--' + escapeAttr(b.variant) : '';
    const title = b.title || '';
    const badge = renderButtonBadge(b.badge);
    const ativo = b.active === true;
    return '<button type="button" class="dk-toolbar-btn' + mod + (badge ? ' dk-toolbar-btn--has-badge' : '')
        + (ativo ? ' dk-toolbar-btn--active' : '') + '" '
        + 'data-action="' + escapeAttr(b.action) + '" '
        + (b.active != null ? 'aria-pressed="' + (ativo ? 'true' : 'false') + '" ' : '')
        + (b.attrs || '')
        + 'data-dk-tooltip="' + escapeAttr(title) + '" aria-label="' + escapeAttr(title) + '"'
        + (b.disabled ? ' disabled' : '') + '>'
        + iconSvg(b.icon) + badge + '</button>';
}
