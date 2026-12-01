/**
 * grid-toolbar.js
 * ----------------------------------------------------------------------------
 * Barra de acoes de uma listagem: titulo/subtitulo a esquerda, campo de
 * pesquisa e cluster de botoes-iconSvg a direita, com menu "Acoes" suspenso.
 *
 *   const toolbar = new GridToolbar({
 *       title: 'Árvore de Ativos',
 *       subtitle: 'Gestão de ativos e hierarquia',
 *       search: {value: '', onChange: (term) => filtrar(term)},
 *       add: () => novo(),
 *       refresh: () => recarregar(),
 *       save: () => salvar(),
 *       extraButtons: [{icon: 'clipboard-list', title: 'Plano', onClick: abrirPlano}]
 *       // delete, duplicate, config, print, toggleMenu...
 *   });
 *   toolbar.mount(document.getElementById('toolbar'));
 *
 * CADA BOTAO SO RENDERIZA SE A CALLBACK FOR PASSADA. E o padrao de API que
 * evita um parametro `mostrarBotaoX` por botao: a tela declara o que sabe
 * fazer, e a barra se monta em volta disso.
 *
 * Portado de components/SkGridToolbar/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - GATING UNIFORME. Na origem so `imprimir`, `duplicate` e
 *     `planoManutencao` eram condicionais; `add`, `delete`, `refresh`,
 *     `config`, `actions` e `save` renderizavam SEMPRE e, sem callback,
 *     caiam num `console.log('[GridToolbar] acao sem callback')` a cada
 *     clique - um botao visivel que nao faz nada. O cabecalho do arquivo de
 *     origem ja descrevia o gating como a regra; agora o codigo confere;
 *   - `<i data-lucide>` + `lucide.createIcons()` viraram icones inline
 *     (amarra #4), e o metodo `_refreshIcons` sumiu junto;
 *   - as classes `.mms-toolbar-*` viraram `.dk-grid-toolbar-*`, e o
 *     botao-iconSvg e o menu foram para internal/menu.css, compartilhados com o
 *     FormToolbar (onda 3 do plano). Na origem, o menu do FormToolbar so
 *     ficava estilizado se a tela tambem carregasse o CSS DESTE componente;
 *   - o "Salvar" nao depende mais de `.sc-btn.sc-btn-dark`, que vinha do CSS
 *     do ScreenConfigModal - outra dependencia nao declarada entre
 *     componentes;
 *   - `titulo`, `subtitulo`, placeholder e os itens de menu sao ESCAPADOS;
 *     antes iam crus no innerHTML;
 *   - eventos por DELEGACAO no container, ligados uma vez: `mount()` repetido
 *     nao acumula listener (na origem era um addEventListener por botao, a
 *     cada mount);
 *   - o debounce de 200 ms da pesquisa virou `search.debounceMs`, e o timer
 *     e limpo no `destroy()` - antes ficava pendurado;
 *   - API em ingles (docs/CONVENCOES.md): titulo/subtitulo -> title/subtitle,
 *     pesquisa {valor, onLimpar} -> search {value, onClear}, imprimir -> print,
 *     actions -> toggleMenu, menuAberto/menuItens -> menuOpen/menuItems
 *     (item {id, label}), destruir() -> destroy(), data-acao -> data-action;
 *   - o botao `planoManutencao` (regra de produto da tela de origem) virou a
 *     opcao generica `extraButtons`; textos dos botoes sobrescreviveis por
 *     `labels`.
 */
import './grid-toolbar.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {renderMenu, renderMenuButton, menuItemFromEvent, renderToolbarButton} from '../../internal/menu.js';
import {sincronizarCliqueFora} from '../form-toolbar/form-toolbar.js';

/**
 * Ordem e aparencia do cluster de botoes-iconSvg. A ordem veio da tela de
 * referencia (imprimir antes de excluir, no mesmo cluster a direita). Os
 * `extraButtons` entram depois de `config`.
 */
const BOTOES = [
    {action: 'add', icon: 'plus', variant: 'primary'},
    {action: 'print', icon: 'printer'},
    {action: 'delete', icon: 'trash-2', variant: 'danger'},
    {action: 'duplicate', icon: 'copy'},
    {action: 'refresh', icon: 'refresh-cw'},
    {action: 'config', icon: 'settings'}
];

/** Textos padrao (pt-BR), sobrescreviveis por `options.labels`. */
const LABELS_PADRAO = {
    add: 'Adicionar',
    print: 'Imprimir',
    delete: 'Excluir',
    duplicate: 'Duplicar',
    refresh: 'Atualizar',
    config: 'Configuração da Tela',
    menu: 'Ações',
    menuEmpty: 'Nenhuma ação cadastrada',
    buttons: 'Botões adicionais',
    buttonsEmpty: 'Nenhum botão cadastrado para esta tabela',
    save: 'Salvar',
    clearSearch: 'Limpar pesquisa',
    searchPlaceholder: 'Pesquisar...'
};

const DEBOUNCE_PADRAO_MS = 200;

/**
 * @typedef {Object} GridToolbarSearch
 * @property {string=} value
 * @property {string=} placeholder
 * @property {number=} debounceMs default 200
 * @property {(term: string) => void=} onChange
 * @property {() => void=} onClear sem isto, limpar chama onChange('')
 */

/**
 * @typedef {Object} GridToolbarExtraButton
 * @property {string} icon nome do iconSvg no registry
 * @property {string} title tooltip e aria-label
 * @property {() => void} onClick
 * @property {'primary'|'primary-dark'|'danger'=} variant
 * @property {boolean=} disabled
 * @property {number|string=} badge contador no canto do botao (ex.: filtros
 *   ativos); 0/vazio esconde, acima de 99 vira "99+"
 */

/**
 * @typedef {Object} GridToolbarTableButtons
 * @property {(ctx: {rows: Object[]}) => (Object[]|Promise<Object[]>)} load itens do menu
 *   ({id, label, icon?, disabled?, title?}); chamado na primeira abertura (de novo so
 *   depois de `reloadTableButtons()`)
 * @property {(item: Object, ctx: {rows: Object[]}) => void} onClick clique num item habilitado
 * @property {() => Object[]=} getRows registros que o botao recebe (ex.: o item
 *   selecionado). Sem isto, `ctx.rows` e vazio.
 * @property {(message: string) => void=} onError falha do `load`
 */

/**
 * @typedef {Object} GridToolbarLabels
 * @property {string=} add
 * @property {string=} print
 * @property {string=} delete
 * @property {string=} duplicate
 * @property {string=} refresh
 * @property {string=} config
 * @property {string=} menu
 * @property {string=} menuEmpty
 * @property {string=} save
 * @property {string=} clearSearch
 * @property {string=} searchPlaceholder
 */

/**
 * @typedef {Object} GridToolbarOptions
 * @property {string=} title
 * @property {string=} subtitle
 * @property {GridToolbarSearch=} search
 * @property {boolean=} menuOpen
 * @property {Array<{id: string|number, label: string}>=} menuItems
 * @property {(item: {id: string|number, label: string}) => void=} onMenuItemClick
 * @property {Array<{id: string|number, label: string}>=} buttonsItems menu
 *   "Botões adicionais" (raio), depois do menu de acoes: botoes adicionais da
 *   tabela. Com o array (mesmo vazio) o botao aparece.
 * @property {boolean=} buttonsMenuOpen
 * @property {() => void=} toggleButtonsMenu abre/fecha o menu "Botões adicionais"
 * @property {(item: {id: string|number, label: string}) => void=} onButtonsItemClick
 * @property {GridToolbarTableButtons=} tableButtons menu "Botões adicionais"
 *   gerido pela barra (mesmo contrato do CrudScreen/LinkedTabs): carrega os
 *   itens na primeira abertura, guarda aberto/fechado e fecha ao clicar fora.
 *   Ignorado quando `buttonsItems` e passado.
 * @property {() => void=} add
 * @property {() => void=} save
 * @property {() => void=} delete
 * @property {() => void=} duplicate
 * @property {() => void=} refresh
 * @property {() => void=} config
 * @property {() => void=} print
 * @property {() => void=} toggleMenu abre/fecha o menu (o host alterna menuOpen)
 * @property {GridToolbarExtraButton[]=} extraButtons botoes-iconSvg extras,
 *   depois de `config`
 * @property {GridToolbarLabels=} labels
 */

export class GridToolbar {
    /** @param {GridToolbarOptions=} options */
    constructor(options) {
        /** @type {GridToolbarOptions} */
        this.options = options || {};
        this._container = null;
        this._debounce = null;
        this._onClick = null;
        this._onInput = null;
        this._onKeydown = null;
        /** Menu "Botões adicionais" gerido pela barra (`tableButtons`). */
        this._tbOpen = false;
        this._tbItems = null;
    }

    /** `tableButtons` em uso (sem `buttonsItems` do host). */
    _tbGerido() {
        const tb = this.options.tableButtons;
        return !!(tb && !Array.isArray(this.options.buttonsItems));
    }

    _tbCtx() {
        const tb = this.options.tableButtons || {};
        const linhas = typeof tb.getRows === 'function' ? tb.getRows() : [];
        return {rows: Array.isArray(linhas) ? linhas.filter(Boolean) : []};
    }

    /** Itens e estado do menu "Botões adicionais" (do host ou da propria barra). */
    _menuBotoes() {
        if (this._tbGerido()) {
            return {items: this._tbItems || [], open: this._tbOpen};
        }
        return Array.isArray(this.options.buttonsItems)
            ? {items: this.options.buttonsItems, open: !!this.options.buttonsMenuOpen}
            : null;
    }

    /** Abre/fecha o menu gerido; carrega os itens (`tableButtons.load`) na primeira abertura. */
    _alternarBotoes() {
        const tb = this.options.tableButtons;
        this._tbOpen = !this._tbOpen;
        if (this._tbOpen && this._tbItems == null && tb && typeof tb.load === 'function') {
            this._tbItems = [];
            Promise.resolve()
                .then(() => tb.load(this._tbCtx()))
                .then((itens) => { this._tbItems = Array.isArray(itens) ? itens : []; }, (e) => {
                    this._tbItems = null;
                    if (typeof tb.onError === 'function') {
                        tb.onError((e && e.message) || String(e));
                    }
                })
                .then(() => this._redesenhar());
        }
        this._redesenhar();
    }

    _redesenhar() {
        if (this._container) {
            this.mount(this._container);
        }
    }

    /** Descarta os itens carregados do `tableButtons`: a proxima abertura chama `load` de novo. */
    reloadTableButtons() {
        this._tbItems = null;
        if (this._tbOpen) {
            this._tbOpen = false;
            this._alternarBotoes();
        }
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this.destroy();
            this._container = containerEl;
            this._wireEvents(containerEl);
        }
        containerEl.innerHTML = this._renderHTML();
        if (this._tbGerido()) {
            sincronizarCliqueFora(this, containerEl, {menuOpen: this.options.menuOpen, buttonsMenuOpen: this._tbOpen},
                {toggleMenu: this.options.toggleMenu, toggleButtonsMenu: () => this._alternarBotoes()});
        } else {
            sincronizarCliqueFora(this, containerEl, this.options, this.options);
        }
    }

    _temAcao(nome) {
        return typeof this.options[nome] === 'function';
    }

    _labels() {
        return Object.assign({}, LABELS_PADRAO, this.options.labels);
    }

    _renderHTML() {
        const o = this.options;
        const labels = this._labels();
        const title = o.title || '';
        const subtitle = o.subtitle || '';

        return '' +
            '<div class="dk-grid-toolbar">' +
                '<div class="dk-grid-toolbar-left">' +
                    '<div class="dk-grid-toolbar-titles">' +
                        (title ? '<h1 class="dk-grid-toolbar-title">' + escapeHtml(title) + '</h1>' : '') +
                        (subtitle ? '<p class="dk-grid-toolbar-subtitle">' + escapeHtml(subtitle) + '</p>' : '') +
                    '</div>' +
                '</div>' +
                '<div class="dk-grid-toolbar-right">' +
                    this._renderSearch(labels) +
                    BOTOES.filter((b) => this._temAcao(b.action))
                        .map((b) => this._renderBotao(b.action, b.icon, labels[b.action], b.variant))
                        .join('') +
                    this._renderExtras() +
                    this._renderMenu(labels) +
                    this._renderButtonsMenu(labels) +
                    (this._temAcao('save')
                        ? '<button type="button" class="dk-toolbar-btn-text" data-action="save">'
                            + escapeHtml(labels.save) + '</button>'
                        : '') +
                '</div>' +
            '</div>';
    }

    _renderBotao(action, icon, title, variant, extraAttrs) {
        const mod = variant ? ' dk-toolbar-btn--' + variant : '';
        return '<button type="button" class="dk-toolbar-btn' + mod + '" data-action="' + action + '" '
            + (extraAttrs || '')
            + 'data-dk-tooltip="' + escapeAttr(title) + '" aria-label="' + escapeAttr(title) + '">'
            + iconSvg(icon) + '</button>';
    }

    _renderExtras() {
        const extras = this.options.extraButtons || [];
        return extras.map((b, i) => renderToolbarButton({
            action: 'extra',
            icon: b.icon,
            title: b.title || '',
            variant: b.variant,
            disabled: b.disabled,
            badge: b.badge,
            attrs: 'data-index="' + i + '" '
        })).join('');
    }

    _renderSearch(labels) {
        const s = this.options.search;
        if (!s) {
            return '';
        }
        const value = s.value != null ? String(s.value) : '';
        const placeholder = s.placeholder || labels.searchPlaceholder;
        return '' +
            '<div class="dk-grid-toolbar-search">' +
                '<span class="dk-grid-toolbar-search-icon" aria-hidden="true">' + iconSvg('search') + '</span>' +
                '<input type="search" class="dk-grid-toolbar-search-input" data-role="search" '
                    + 'placeholder="' + escapeAttr(placeholder) + '" '
                    + 'value="' + escapeAttr(value) + '" autocomplete="off">' +
                '<button type="button" class="dk-grid-toolbar-search-clear" data-action="clearSearch" '
                    + 'data-dk-tooltip="' + escapeAttr(labels.clearSearch) + '" '
                    + 'aria-label="' + escapeAttr(labels.clearSearch) + '">' + iconSvg('x') + '</button>' +
            '</div>';
    }

    _renderButtonsMenu(labels) {
        const menu = this._menuBotoes();
        if (!menu) {
            return '';
        }
        return '' +
            '<div class="dk-toolbar-menu-wrap">' +
                renderMenuButton({open: menu.open, label: labels.buttons, icon: 'zap',
                    action: 'toggleButtonsMenu', caret: false}) +
                renderMenu({items: menu.items, open: menu.open,
                    emptyText: labels.buttonsEmpty, attr: 'data-buttons-item'}) +
            '</div>';
    }

    _renderMenu(labels) {
        if (!this._temAcao('toggleMenu')) {
            return '';
        }
        return '' +
            '<div class="dk-toolbar-menu-wrap">' +
                renderMenuButton({open: !!this.options.menuOpen, label: labels.menu}) +
                renderMenu({items: this.options.menuItems, open: this.options.menuOpen, emptyText: labels.menuEmpty}) +
            '</div>';
    }

    /**
     * Delegacao no container, que sobrevive ao innerHTML dos filhos ser
     * refeito a cada mount(). Ligado uma vez por container.
     */
    _wireEvents(containerEl) {
        this._onClick = (ev) => {
            const menuBotoes = this._menuBotoes();
            const botao = menuItemFromEvent(ev, menuBotoes ? menuBotoes.items : null, 'data-buttons-item');
            if (botao) {
                ev.stopPropagation();
                if (this._tbGerido()) {
                    this._tbOpen = false;
                    this._redesenhar();
                    const tb = this.options.tableButtons;
                    if (typeof tb.onClick === 'function') {
                        tb.onClick(botao, this._tbCtx());
                    }
                    return;
                }
                if (typeof this.options.onButtonsItemClick === 'function') {
                    this.options.onButtonsItemClick(botao);
                }
                return;
            }
            const itemMenu = menuItemFromEvent(ev, this.options.menuItems);
            if (itemMenu) {
                ev.stopPropagation();
                if (typeof this.options.onMenuItemClick === 'function') {
                    this.options.onMenuItemClick(itemMenu);
                }
                return;
            }

            const btn = ev.target.closest('button[data-action]');
            if (!btn || btn.disabled) {
                return;
            }
            ev.stopPropagation();

            const action = btn.getAttribute('data-action');
            if (action === 'clearSearch') {
                this._clearSearch();
                return;
            }
            if (action === 'toggleButtonsMenu' && this._tbGerido()) {
                this._alternarBotoes();
                return;
            }
            if (action === 'extra') {
                const extra = (this.options.extraButtons || [])[Number(btn.getAttribute('data-index'))];
                if (extra && typeof extra.onClick === 'function') {
                    extra.onClick();
                }
                return;
            }
            if (typeof this.options[action] === 'function') {
                this.options[action]();
            }
        };

        this._onInput = (ev) => {
            const input = ev.target.closest('[data-role="search"]');
            const s = this.options.search;
            if (!input || !s || typeof s.onChange !== 'function') {
                return;
            }
            const value = input.value;
            clearTimeout(this._debounce);
            this._debounce = setTimeout(
                () => s.onChange(value),
                s.debounceMs != null ? s.debounceMs : DEBOUNCE_PADRAO_MS
            );
        };

        this._onKeydown = (ev) => {
            if (ev.key === 'Escape' && ev.target.closest('[data-role="search"]')) {
                this._clearSearch();
            }
        };

        containerEl.addEventListener('click', this._onClick);
        containerEl.addEventListener('input', this._onInput);
        containerEl.addEventListener('keydown', this._onKeydown);
    }

    _clearSearch() {
        const s = this.options.search;
        if (!s) {
            return;
        }
        clearTimeout(this._debounce);
        this._debounce = null;

        const input = this._container && this._container.querySelector('[data-role="search"]');
        if (input) {
            input.value = '';
            input.focus();
        }
        if (typeof s.onClear === 'function') {
            s.onClear();
        } else if (typeof s.onChange === 'function') {
            s.onChange('');
        }
    }

    /** Solta os listeners e cancela o debounce pendente. */
    destroy() {
        sincronizarCliqueFora(this, this._container, {}, {});
        clearTimeout(this._debounce);
        this._debounce = null;
        if (this._container) {
            this._container.removeEventListener('click', this._onClick);
            this._container.removeEventListener('input', this._onInput);
            this._container.removeEventListener('keydown', this._onKeydown);
        }
        this._container = null;
        this._onClick = null;
        this._onInput = null;
        this._onKeydown = null;
    }
}

export default GridToolbar;
