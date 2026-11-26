/**
 * internal/menu.js
 * ----------------------------------------------------------------------------
 * Menu suspenso de "Ações", compartilhado pelo SkGridToolbar e pelo
 * SkFormToolbar.
 *
 * Existe porque o plano de migracao (docs/MIGRACAO.md, onda 3) pede: "As duas
 * toolbars compartilham as classes `.mms-toolbar-menu*` - unificar em um unico
 * arquivo de menu no core". Na origem, o SkFormToolbar dependia do CSS do
 * SkGridToolbar para o menu dele nao sair sem estilo, e isso so funcionava
 * porque as telas carregavam os dois arquivos. Numa biblioteca, um componente
 * que so fica certo se OUTRO componente foi importado e uma armadilha.
 *
 * Nao e exportado no index publico: e peca interna das toolbars.
 */
import './menu.css';
import {escapeHtml, escapeAttr} from './dom.js';

/**
 * @typedef {Object} SkMenuItem
 * @property {string|number} id
 * @property {string} descricao
 */

/**
 * HTML da lista do menu (sem o botao que a abre).
 *
 * @param {SkMenuItem[]=} itens
 * @param {string=} textoVazio
 * @returns {string}
 */
export function renderItensMenu(itens, textoVazio) {
    const lista = itens || [];
    if (!lista.length) {
        return '<div class="sk-toolbar-menu-vazio">'
            + escapeHtml(textoVazio || 'Nenhuma ação cadastrada') + '</div>';
    }
    return lista.map((item) =>
        '<button type="button" class="sk-toolbar-menu-item" data-menu-item="'
        + escapeAttr(item.id) + '">' + escapeHtml(item.descricao) + '</button>'
    ).join('');
}

/**
 * HTML do menu inteiro, ja envolvido no wrapper posicionado.
 *
 * @param {{itens?: SkMenuItem[], aberto?: boolean, textoVazio?: string}} opts
 * @returns {string}
 */
export function renderMenu(opts) {
    const o = opts || {};
    if (!o.aberto) {
        return '';
    }
    return '<div class="sk-toolbar-menu" role="menu">'
        + renderItensMenu(o.itens, o.textoVazio)
        + '</div>';
}

/**
 * Resolve o item clicado a partir do alvo do evento.
 *
 * @param {Event} ev
 * @param {SkMenuItem[]=} itens
 * @returns {SkMenuItem|null}
 */
export function itemDoEvento(ev, itens) {
    const btn = ev.target.closest('[data-menu-item]');
    if (!btn) {
        return null;
    }
    const id = btn.getAttribute('data-menu-item');
    return (itens || []).find((i) => String(i.id) === id) || null;
}
