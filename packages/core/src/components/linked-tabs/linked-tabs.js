/**
 * linked-tabs.js
 * ----------------------------------------------------------------------------
 * Abas de vinculo de um registro (pecas, apontamentos, documentos...): cada
 * aba tem a propria carga sob demanda, contador no titulo e, quando o host da
 * `save`, um CRUD completo (grade <-> formulario, incluir, excluir, salvar,
 * navegar). Aba com `render` desenha o que quiser (ex.: FileGallery).
 *
 *   const abas = new LinkedTabs({
 *       context: {numOs: 10},                        // repassado a toda chamada
 *       tabs: [
 *           {id: 'horas', title: 'Apontamentos', icon: 'clock',
 *            fields: [{field: 'DATA', label: 'Data', type: 'date', required: true}, ...],
 *            load: ({context, signal}) => api.listar(context.numOs),          // rows | {rows, count?, columns?}
 *            save: (row, {isNew, context}) => api.salvar(context.numOs, row),
 *            remove: (rows, {context}) => api.excluir(rows),
 *            newRow: ({context}) => ({DATA: hoje()})},
 *           {id: 'docs', title: 'Documentos', icon: 'file-text',
 *            render: (el, ctx) => montarGaleria(el, ctx)}             // ctx.setCount(n), ctx.reload()
 *       ],
 *       lookups: {CODDEFEITO: {search: (term) => api.defeitos(term), descriptionField: 'DESCRDEFEITO'}},
 *       display: 'tabs',                             // ou 'cards' (recolhiveis, varios abertos)
 *       onConfigure: () => abrirEditorDeAbas()
 *   });
 *   abas.mount(el);
 *   abas.setContext({numOs: 11});                    // outro registro: zera e recarrega
 *
 * Sem binding reativo: altere `.options` e chame `mount()` de novo. O estado
 * de cada aba (dados, modo, selecao) e preservado por `id` entre mounts.
 */
import './linked-tabs.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {DataGrid} from '../data-grid/data-grid.js';
import {FileGallery} from '../file-gallery/file-gallery.js';
import {DynamicFields} from '../dynamic-fields/dynamic-fields.js';
import {FormToolbar} from '../form-toolbar/form-toolbar.js';
import {SearchModal} from '../search-modal/search-modal.js';
import {ConfirmDialog} from '../confirm-dialog/confirm-dialog.js';
import {Toast} from '../toast/toast.js';
import {groupFields} from '../dynamic-panel/dynamic-panel.js';
import {validateRequired} from '../field-schema/field-schema.js';
import {
    visibleFields, columnsFromFields, descriptionFieldOf, errorMessage, openLookup, attempt, lookupSearchOf
} from '../../internal/record.js';

const DEFAULT_TEXTS = Object.freeze({
    loading: 'Carregando…',
    loadError: 'Falha ao carregar os dados.',
    retry: 'Tentar novamente',
    empty: 'Nenhum registro',
    noTabs: 'Nenhuma aba configurada.',
    saved: 'Registro salvo com sucesso.',
    deleted: 'Registro excluído.',
    saveError: 'Não foi possível salvar.',
    deleteError: 'Não foi possível excluir.',
    requiredFields: 'Preencha os campos obrigatórios: {fields}.',
    deleteTitle: 'Excluir registro',
    deleteMessage: 'Deseja excluir o registro selecionado?',
    deleteManyMessage: 'Deseja excluir os {count} registros selecionados?',
    deleteConfirm: 'Excluir',
    configure: 'Configurar abas',
    yes: 'Sim',
    no: 'Não'
});

/**
 * @typedef {Object} LinkedTab
 * @property {string|number} id
 * @property {string} title
 * @property {string=} subtitle
 * @property {string=} icon nome do registro de icones
 * @property {boolean=} visible `false` esconde a aba
 * @property {number=} order
 * @property {Object[]=} fields campos (formato do layout: DynamicField + order/visible/group)
 * @property {Object[]=} columns colunas da grade (senao, derivadas de `fields`)
 * @property {(ctx: {context, tab, signal}) => (Object[]|{rows: Object[], count?: number, columns?: Object[]}|Promise)=} load
 * @property {(row: Object, ctx: {isNew: boolean, context, tab}) => (Object|void|Promise)=} save
 * @property {(rows: Object[], ctx: {context, tab}) => (void|Promise)=} remove
 * @property {(ctx: {context, tab}) => Object=} newRow valores iniciais de um registro novo
 * @property {(row: Object, ctx: {isNew: boolean, context, tab}) => (string|null|void)=} validate mensagem = invalido
 * @property {boolean=} readOnly forca somente leitura mesmo com `save`
 * @property {(el: HTMLElement, ctx: LinkedTabRenderContext) => ({destroy?: Function, reload?: Function}|void)=} render corpo proprio
 * @property {(row: Object) => (string|number)=} getRowKey default `row.id`
 * @property {Object=} gridOptions repassadas ao DataGrid desta aba
 * @property {boolean=} expanded modo cards: aberto no primeiro mount
 * @property {number=} count contador inicial (antes da carga)
 * @property {LinkedTabGallery=} gallery modo grade desenhado como FileGallery
 *   (mosaico de arquivos) em vez de DataGrid; faixa de acoes e formulario iguais
 */

/**
 * @typedef {Object} LinkedTabGallery
 * @property {(row: Object) => {id?, name?, type?, url?}} toItem linha -> item do FileGallery
 * @property {string=} emptyText texto sem itens (padrao: `tab.emptyText`/`texts.empty`)
 * @property {Object=} iconByType repassado ao FileGallery
 */

/**
 * @typedef {Object} LinkedTabsCard
 * @property {string} title titulo da moldura (modo `tabs`)
 * @property {string=} subtitle
 * @property {string=} icon nome do registro de icones (padrao `layers`)
 * @property {boolean=} collapsed comeca recolhida
 */

/**
 * @typedef {Object} LinkedTabRenderContext
 * @property {*} context
 * @property {LinkedTab} tab
 * @property {(n: number|null) => void} setCount
 * @property {() => void} reload
 */

function visivelAba(t) {
    return t && t.id != null && !(t.visible === false || t.visible === 'N' || t.visible === 'false' || t.visible === 0);
}

function ordenarAbas(abas) {
    return abas.map((t, i) => ({t, i})).sort((a, b) => {
        const oa = a.t.order == null ? Infinity : Number(a.t.order);
        const ob = b.t.order == null ? Infinity : Number(b.t.order);
        return oa !== ob ? oa - ob : a.i - b.i;
    }).map((x) => x.t);
}

export class LinkedTabs {
    /** @param {Object=} options */
    constructor(options) {
        this.options = options || {};
        this._estado = new Map();
        this._container = null;
        this._onClick = null;
        this._ativa = null;
        this._seq = 0;
        this._searchModal = null;
        this._confirm = null;
        /** Moldura (`card`) recolhida; null = ainda nao lida de `card.collapsed`. */
        this._cardRecolhido = null;
    }

    /** Moldura de cartao em volta da barra de abas (`card`, so no modo `tabs`). */
    _card() {
        const c = this.options.card;
        return this._display() === 'tabs' && c && typeof c === 'object' ? c : null;
    }

    _cardFechado() {
        const c = this._card();
        if (!c) {
            return false;
        }
        if (this._cardRecolhido == null) {
            this._cardRecolhido = !!c.collapsed;
        }
        return this._cardRecolhido;
    }

    /**
     * Recolhe/expande a moldura (`card`). Ao expandir, carrega a aba ativa.
     * @param {boolean=} collapsed sem valor, alterna
     * @returns {boolean} recolhida depois da chamada
     */
    setCardCollapsed(collapsed) {
        if (!this._card()) {
            return false;
        }
        const antes = this._cardFechado();
        this._cardRecolhido = collapsed == null ? !antes : !!collapsed;
        if (this._cardRecolhido !== antes) {
            if (this._container) {
                this.mount(this._container);
            }
            if (typeof this.options.onCardToggle === 'function') {
                this.options.onCardToggle(this._cardRecolhido);
            }
        }
        return this._cardRecolhido;
    }

    get texts() {
        return {...DEFAULT_TEXTS, ...(this.options.texts || {})};
    }

    /** Abas exibidas, ordenadas. */
    getTabs() {
        return ordenarAbas((this.options.tabs || []).filter(visivelAba));
    }

    _aba(id) {
        return this.getTabs().find((t) => String(t.id) === String(id)) || null;
    }

    _st(id) {
        const chave = String(id);
        if (!this._estado.has(chave)) {
            this._estado.set(chave, {
                status: 'idle', rows: [], columns: null, count: null, mode: 'grid', selectedKey: null,
                selectedKeys: [], formRow: null, isNew: false, expanded: null, controller: null,
                grid: null, fields: null, toolbar: null, custom: null, error: null
            });
        }
        return this._estado.get(chave);
    }

    _display() {
        return this.options.display === 'cards' ? 'cards' : 'tabs';
    }

    _editavel(tab) {
        return typeof tab.save === 'function' && !tab.readOnly && !this.options.readOnly;
    }

    _ctx(tab, extra) {
        return {context: this.options.context, tab, ...(extra || {})};
    }

    _chave(tab, row) {
        const f = tab.getRowKey || this.options.getRowKey;
        const k = typeof f === 'function' ? f(row) : (row ? row.id : null);
        return k == null ? null : String(k);
    }

    _erro(msg) {
        if (typeof this.options.onError === 'function') {
            this.options.onError(msg);
        } else {
            Toast.error(this.options.errorTitle || 'Erro', msg);
        }
    }

    _sucesso(msg) {
        if (typeof this.options.onSuccess === 'function') {
            this.options.onSuccess(msg);
        } else {
            Toast.success(this.options.successTitle || 'Sucesso', msg);
        }
    }

    _modal() {
        if (this.options.searchModal) {
            return this.options.searchModal;
        }
        if (!this._searchModal) {
            this._searchModal = new SearchModal();
        }
        return this._searchModal;
    }

    _confirmar(opts) {
        if (this.options.confirmDialog) {
            return this.options.confirmDialog.open(opts);
        }
        if (!this._confirm) {
            this._confirm = new ConfirmDialog();
        }
        return this._confirm.open(opts);
    }

    /* ------------------------------------------------------------------ render */

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this._soltar();
            this._container = containerEl;
            this._onClick = (ev) => this._clique(ev);
            containerEl.addEventListener('click', this._onClick);
        }
        const abas = this.getTabs();
        const ids = new Set(abas.map((t) => String(t.id)));
        Array.from(this._estado.keys()).forEach((k) => {
            if (!ids.has(k)) {
                this._descartarCorpo(this._estado.get(k));
                this._estado.delete(k);
            }
        });
        if (!abas.length) {
            this._ativa = null;
            containerEl.innerHTML = this._moldura('<div class="dk-linked-tabs dk-linked-tabs--empty"><div class="dk-linked-tabs-state">' +
                escapeHtml(this.texts.noTabs) + '</div></div>');
            return;
        }
        const pedido = this.options.activeTab != null && ids.has(String(this.options.activeTab)) ? String(this.options.activeTab) : null;
        if (this._ativa == null || !ids.has(this._ativa)) {
            this._ativa = pedido || String(abas[0].id);
        }
        abas.forEach((t) => this._descartarCorpo(this._st(t.id)));
        containerEl.innerHTML = this._display() === 'cards' ? this._htmlCards(abas) : this._moldura(this._htmlAbas(abas));
        abas.forEach((t) => {
            const st = this._st(t.id);
            if (this._aberta(t)) {
                this._renderCorpo(t);
                if (st.status === 'idle') {
                    this._carregar(t);
                }
            }
        });
    }

    _aberta(tab) {
        if (this._display() === 'tabs') {
            return String(tab.id) === this._ativa && !this._cardFechado();
        }
        const st = this._st(tab.id);
        if (st.expanded == null) {
            st.expanded = !!tab.expanded;
        }
        return st.expanded;
    }

    _htmlContador(tab) {
        const st = this._st(tab.id);
        const n = st.count != null ? st.count : (tab.count != null ? tab.count : null);
        return '<span class="dk-linked-tabs-count" data-count-for="' + escapeAttr(tab.id) + '"' +
            (n == null ? ' hidden' : '') + '>' + escapeHtml(n == null ? '' : n) + '</span>';
    }

    _htmlAbas(abas) {
        let html = '<div class="dk-linked-tabs dk-linked-tabs--tabs">';
        html += '<div class="dk-linked-tabs-bar"><div class="dk-linked-tabs-strip" role="tablist">';
        abas.forEach((t) => {
            const ativa = String(t.id) === this._ativa;
            html += '<button type="button" role="tab" class="dk-linked-tabs-tab' + (ativa ? ' dk-linked-tabs-tab--active' : '') +
                '" data-action="select-tab" data-tab="' + escapeAttr(t.id) + '" aria-selected="' + ativa + '" tabindex="' + (ativa ? 0 : -1) + '">' +
                (t.icon ? '<span class="dk-linked-tabs-tab-icon">' + iconSvg(t.icon, 14) + '</span>' : '') +
                '<span class="dk-linked-tabs-tab-title">' + escapeHtml(t.title || t.id) + '</span>' + this._htmlContador(t) + '</button>';
        });
        html += '</div></div>';
        abas.forEach((t) => {
            const ativa = String(t.id) === this._ativa;
            html += '<div class="dk-linked-tabs-panel" role="tabpanel" data-panel="' + escapeAttr(t.id) + '"' + (ativa ? '' : ' hidden') + '>' +
                this._htmlSlots(t) + '</div>';
        });
        return html + '</div>';
    }

    /** Envolve a barra de abas no cartao da moldura (`card`), com o mesmo cabecalho dos cards. */
    _moldura(html) {
        const c = this._card();
        if (!c) {
            return html;
        }
        const fechado = this._cardFechado();
        return '<section class="dk-linked-tabs-card dk-linked-tabs-frame' + (fechado ? ' dk-linked-tabs-card--collapsed' : '') + '">' +
            '<button type="button" class="dk-linked-tabs-card-header" data-action="toggle-frame" aria-expanded="' + !fechado + '">' +
            '<span class="dk-linked-tabs-card-titles"><span class="dk-linked-tabs-card-title">' +
            '<span class="dk-linked-tabs-card-icon">' + iconSvg(c.icon || 'layers', 16) + '</span>' +
            escapeHtml(c.title || '') + '</span>' +
            (c.subtitle ? '<span class="dk-linked-tabs-card-subtitle">' + escapeHtml(c.subtitle) + '</span>' : '') + '</span>' +
            '<span class="dk-linked-tabs-card-chevron">' + iconSvg('chevron-down', 16) + '</span></button>' +
            '<div class="dk-linked-tabs-frame-body"' + (fechado ? ' hidden' : '') + '>' + html + '</div></section>';
    }

    _htmlCards(abas) {
        let html = '<div class="dk-linked-tabs dk-linked-tabs--cards">';
        abas.forEach((t) => {
            const aberta = this._aberta(t);
            html += '<section class="dk-linked-tabs-card' + (aberta ? '' : ' dk-linked-tabs-card--collapsed') + '" data-card="' + escapeAttr(t.id) + '">' +
                '<button type="button" class="dk-linked-tabs-card-header" data-action="toggle-card" data-tab="' + escapeAttr(t.id) + '" aria-expanded="' + aberta + '">' +
                '<span class="dk-linked-tabs-card-titles"><span class="dk-linked-tabs-card-title">' +
                '<span class="dk-linked-tabs-card-icon">' + iconSvg(t.icon || 'table', 16) + '</span>' +
                escapeHtml(t.title || t.id) + this._htmlContador(t) + '</span>' +
                (t.subtitle ? '<span class="dk-linked-tabs-card-subtitle">' + escapeHtml(t.subtitle) + '</span>' : '') + '</span>' +
                '<span class="dk-linked-tabs-card-chevron">' + iconSvg('chevron-down', 16) + '</span></button>' +
                '<div class="dk-linked-tabs-panel" data-panel="' + escapeAttr(t.id) + '"' + (aberta ? '' : ' hidden') + '>' + this._htmlSlots(t) + '</div>' +
                '</section>';
        });
        return html + '</div>';
    }

    _htmlSlots() {
        return '<div class="dk-linked-tabs-toolbar" data-slot="toolbar"></div><div class="dk-linked-tabs-body" data-slot="body"></div>';
    }

    _painel(tab) {
        return this._porAttr('data-panel', tab.id)[0] || null;
    }

    /** Elementos cujo atributo e igual ao id (comparando o texto, sem montar seletor). */
    _porAttr(attr, id) {
        if (!this._container) {
            return [];
        }
        const alvo = String(id);
        return Array.from(this._container.querySelectorAll('[' + attr + ']')).filter((el) => el.getAttribute(attr) === alvo);
    }

    _descartarCorpo(st) {
        if (!st) {
            return;
        }
        ['grid', 'fields', 'toolbar'].forEach((k) => {
            if (st[k] && typeof st[k].destroy === 'function') {
                st[k].destroy();
            }
            st[k] = null;
        });
        if (st.custom && typeof st.custom.destroy === 'function') {
            st.custom.destroy();
        }
        st.custom = null;
    }

    _renderCorpo(tab) {
        const painel = this._painel(tab);
        if (!painel) {
            return;
        }
        const st = this._st(tab.id);
        const slotBar = painel.querySelector('[data-slot="toolbar"]');
        const slotBody = painel.querySelector('[data-slot="body"]');
        if (typeof tab.render === 'function') {
            slotBar.innerHTML = '';
            slotBar.hidden = true;
            if (!st.custom) {
                const ret = tab.render(slotBody, this._ctx(tab, {
                    setCount: (n) => this._setCount(tab, n),
                    reload: () => this.reload(tab.id)
                }));
                st.custom = ret || {};
            }
            st.status = 'loaded';
            return;
        }
        this._renderToolbar(tab, slotBar);
        if (st.status === 'loading' || st.status === 'idle') {
            slotBody.innerHTML = '<div class="dk-linked-tabs-state" role="status"><span class="dk-linked-tabs-spinner"></span>' +
                escapeHtml(this.texts.loading) + '</div>';
            return;
        }
        if (st.status === 'error') {
            slotBody.innerHTML = '<div class="dk-linked-tabs-state dk-linked-tabs-state--error" role="alert">' +
                '<span>' + escapeHtml(st.error || this.texts.loadError) + '</span>' +
                '<button type="button" class="dk-linked-tabs-retry" data-action="retry" data-tab="' + escapeAttr(tab.id) + '">' +
                escapeHtml(this.texts.retry) + '</button></div>';
            return;
        }
        if (st.mode === 'form' && st.formRow) {
            this._renderForm(tab, slotBody);
        } else {
            this._renderGrade(tab, slotBody);
        }
    }

    _estadoToolbar(tab) {
        const st = this._st(tab.id);
        const editavel = this._editavel(tab);
        const indice = st.isNew ? st.rows.length : Math.max(0, st.rows.findIndex((r) => this._chave(tab, r) === st.selectedKey));
        const temRegistro = st.mode === 'form' ? !st.isNew : (st.selectedKey != null || st.selectedKeys.length > 0);
        return {
            hasForm: editavel,
            formMode: st.mode === 'form',
            hasRecord: temRegistro,
            total: st.rows.length,
            currentIndex: indice,
            readOnly: !editavel,
            hideDelete: typeof tab.remove !== 'function',
            hideAdd: tab.allowAdd === false,
            hideConfig: typeof this.options.onConfigure !== 'function',
            hideMenu: !(tab.menuItems && tab.menuItems.length),
            menuItems: tab.menuItems || [],
            menuOpen: !!st.menuOpen,
            // Menu "Botões adicionais" (raio): botoes adicionais da tabela da aba.
            buttonsItems: tab.tableButtons ? (st.buttons || []) : undefined,
            buttonsMenuOpen: !!st.buttonsOpen,
            onButtonsItemClick: (item) => {
                st.buttonsOpen = false;
                this._renderToolbar(tab, this._painel(tab).querySelector('[data-slot="toolbar"]'));
                if (tab.tableButtons && typeof tab.tableButtons.onClick === 'function') {
                    tab.tableButtons.onClick(item, this._ctx(tab, {row: st.formRow, rows: this._selecionadas(tab)}));
                }
            },
            onMenuItemClick: (item) => {
                st.menuOpen = false;
                this._renderToolbar(tab, this._painel(tab).querySelector('[data-slot="toolbar"]'));
                if (typeof tab.onMenuItemClick === 'function') {
                    tab.onMenuItemClick(item, this._ctx(tab, {row: st.formRow}));
                }
            },
            labels: {config: this.texts.configure, ...(tab.labels || {})},
            extraButtons: typeof tab.extraButtons === 'function' ? tab.extraButtons(this._ctx(tab, {row: st.formRow})) : (tab.extraButtons || []),
            actions: {
                toggleMode: () => this._alternar(tab),
                add: () => this._novo(tab),
                first: () => this._navegar(tab, 'first'),
                previous: () => this._navegar(tab, 'previous'),
                next: () => this._navegar(tab, 'next'),
                last: () => this._navegar(tab, 'last'),
                duplicate: () => this._duplicar(tab),
                save: () => this.save(tab.id),
                delete: () => this._excluir(tab),
                refresh: () => this.reload(tab.id),
                config: () => this.options.onConfigure(tab),
                toggleMenu: () => {
                    st.menuOpen = !st.menuOpen;
                    st.buttonsOpen = false;
                    this._renderToolbar(tab, this._painel(tab).querySelector('[data-slot="toolbar"]'));
                },
                toggleButtonsMenu: () => this._alternarBotoesTabela(tab)
            }
        };
    }

    /** Linhas que um botao da tabela recebe: o registro aberto, ou as marcadas/selecionada na grade. */
    _selecionadas(tab) {
        const st = this._st(tab.id);
        if (st.mode === 'form') {
            return st.formRow && !st.isNew ? [st.formRow] : [];
        }
        const chaves = st.selectedKeys.length ? st.selectedKeys : (st.selectedKey != null ? [st.selectedKey] : []);
        return st.rows.filter((r) => chaves.indexOf(this._chave(tab, r)) !== -1);
    }

    /** Abre/fecha o menu "Botões adicionais"; carrega os botoes (tab.tableButtons.load) na primeira vez. */
    _alternarBotoesTabela(tab) {
        const st = this._st(tab.id);
        const slot = () => this._painel(tab).querySelector('[data-slot="toolbar"]');
        st.buttonsOpen = !st.buttonsOpen;
        st.menuOpen = false;
        if (st.buttonsOpen && st.buttons == null && tab.tableButtons && typeof tab.tableButtons.load === 'function') {
            st.buttons = [];
            Promise.resolve()
                .then(() => tab.tableButtons.load(this._ctx(tab)))
                .then((itens) => { st.buttons = Array.isArray(itens) ? itens : []; },
                    (e) => {
                        st.buttons = null;
                        if (typeof this.options.onError === 'function') {
                            this.options.onError((e && e.message) || String(e));
                        }
                    })
                .then(() => this._renderToolbar(tab, slot()));
        }
        this._renderToolbar(tab, slot());
    }

    _renderToolbar(tab, slot) {
        const st = this._st(tab.id);
        slot.hidden = false;
        if (!st.toolbar) {
            st.toolbar = new FormToolbar({});
        }
        st.toolbar.options = this._estadoToolbar(tab);
        st.toolbar.mount(slot);
    }

    _campos(tab) {
        return tab.fields || [];
    }

    _renderGrade(tab, slot) {
        const st = this._st(tab.id);
        if (st.fields) {
            st.fields.destroy();
            st.fields = null;
        }
        const tipo = tab.gallery && typeof tab.gallery.toItem === 'function' ? 'gallery' : 'grid';
        if (st.grid && st.gridKind !== tipo) {
            st.grid.destroy && st.grid.destroy();
            st.grid = null;
        }
        st.gridKind = tipo;
        if (tipo === 'gallery') {
            this._renderGaleria(tab, slot);
            return;
        }
        const colunas = (st.columns && st.columns.length) ? st.columns
            : (tab.columns && tab.columns.length ? tab.columns : columnsFromFields(this._campos(tab), this.options.lookups, this.texts));
        const multi = !!(tab.multiSelect && typeof tab.remove === 'function' && this._editavel(tab));
        const opcoes = {
            plain: this.options.plainGrid !== false,
            emptyText: tab.emptyText || this.texts.empty,
            ...(this.options.gridOptions || {}),
            ...(tab.gridOptions || {}),
            columns: colunas,
            rows: st.rows,
            getRowKey: (r) => this._chave(tab, r),
            selectedRowKey: st.selectedKey,
            multiSelect: multi,
            selectedRowKeys: st.selectedKeys,
            onSelectionChange: (keys) => {
                st.selectedKeys = (keys || []).map(String);
                this._renderToolbar(tab, this._painel(tab).querySelector('[data-slot="toolbar"]'));
            },
            onRowSelect: (row) => {
                st.selectedKey = row ? this._chave(tab, row) : null;
                this._renderToolbar(tab, this._painel(tab).querySelector('[data-slot="toolbar"]'));
                if (typeof this.options.onRowSelect === 'function') {
                    this.options.onRowSelect(row, tab);
                }
            },
            onRowOpen: (row) => {
                if (this._editavel(tab)) {
                    this._abrirForm(tab, row, false);
                } else if (typeof this.options.onRowOpen === 'function') {
                    this.options.onRowOpen(row, tab);
                }
            }
        };
        if (!st.grid) {
            st.grid = new DataGrid(opcoes);
        } else {
            st.grid.options = opcoes;
        }
        st.grid.mount(slot);
    }

    /** Modo grade em mosaico (`tab.gallery`): selecao por clique, mesma faixa de acoes. */
    _renderGaleria(tab, slot) {
        const st = this._st(tab.id);
        const g = tab.gallery;
        const opcoes = {
            emptyText: g.emptyText || tab.emptyText || this.texts.empty,
            iconByType: g.iconByType,
            items: st.rows.map((r) => ({...g.toItem(r), _dkRow: r})),
            getItemKey: (item) => this._chave(tab, item._dkRow),
            selectedItemKey: st.selectedKey,
            onSelect: (item) => {
                const row = item ? item._dkRow : null;
                st.selectedKey = row ? this._chave(tab, row) : null;
                this._renderToolbar(tab, this._painel(tab).querySelector('[data-slot="toolbar"]'));
                if (typeof this.options.onRowSelect === 'function') {
                    this.options.onRowSelect(row, tab);
                }
            }
        };
        if (opcoes.iconByType == null) {
            delete opcoes.iconByType;
        }
        if (!st.grid) {
            st.grid = new FileGallery(opcoes);
        } else {
            st.grid.options = opcoes;
        }
        st.grid.mount(slot);
    }

    _renderForm(tab, slot) {
        const st = this._st(tab.id);
        if (st.grid) {
            st.grid.destroy && st.grid.destroy();
            st.grid = null;
        }
        const campos = visibleFields(this._campos(tab));
        const lookups = this.options.lookups || {};
        const comLupa = campos.filter((f) => String(f.type || '').toLowerCase() === 'lookup' &&
            !f.readOnly && (typeof f.search === 'function' || (lookups[f.field] && typeof lookups[f.field].search === 'function')))
            .map((f) => f.field);
        const descricoes = {};
        campos.forEach((f) => {
            descricoes[f.field] = descriptionFieldOf(f, lookups);
        });
        const opcoes = {
            groups: groupFields(campos),
            data: st.formRow,
            lookupFields: comLupa,
            descriptionField: descricoes,
            idPrefix: 'dk-lt-' + String(tab.id) + '-',
            booleanValues: this.options.booleanValues,
            texts: this.options.fieldTexts,
            onFieldChange: (field, value) => {
                if (typeof tab.onFieldChange === 'function') {
                    const mudou = tab.onFieldChange(field, value, this._ctx(tab, {row: st.formRow, isNew: st.isNew}));
                    if (mudou === true) {
                        this._renderCorpo(tab);
                    }
                }
            },
            onLookupOpen: (field, extra) => {
                const campo = campos.find((f) => f.field === field);
                const def = campo && typeof campo.search === 'function' ? campo : lookups[field];
                if (!campo || !def) {
                    return;
                }
                openLookup(this._modal(), campo, def, st.formRow, this._ctx(tab, {row: st.formRow}), () => {
                    if (typeof tab.onFieldChange === 'function') {
                        tab.onFieldChange(field, st.formRow[field], this._ctx(tab, {row: st.formRow, isNew: st.isNew}));
                    }
                    this._renderCorpo(tab);
                }, (m) => this._erro(m), {term: extra && extra.term, store: this.options.searchStore});
            },
            lookupSearch: this.options.autocomplete === false ? null
                : lookupSearchOf(campos, lookups, () => this._ctx(tab, {row: st.formRow})),
            onLookupError: (m) => this._erro(m)
        };
        if (!st.fields) {
            st.fields = new DynamicFields(opcoes);
        } else {
            st.fields.options = opcoes;
        }
        const layout = tab.fieldLayout || this.options.fieldLayout || 'aligned';
        slot.innerHTML = '<div class="dk-linked-tabs-form' + (layout === 'aligned' ? ' dk-dynamic-fields--aligned' : '') + '"></div>';
        st.fields.mount(slot.firstChild);
    }

    _setCount(tab, n) {
        const st = this._st(tab.id);
        st.count = n == null ? null : Number(n);
        if (this._container) {
            this._porAttr('data-count-for', tab.id).forEach((el) => {
                el.textContent = st.count == null ? '' : String(st.count);
                el.hidden = st.count == null;
            });
        }
        if (typeof this.options.onCountChange === 'function') {
            this.options.onCountChange(tab.id, st.count);
        }
    }

    /* ------------------------------------------------------------------ carga */

    _carregar(tab) {
        const st = this._st(tab.id);
        if (typeof tab.render === 'function') {
            return Promise.resolve();
        }
        if (typeof tab.load !== 'function') {
            st.status = 'loaded';
            st.rows = [];
            this._renderCorpo(tab);
            return Promise.resolve();
        }
        if (st.controller) {
            st.controller.abort();
        }
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        st.controller = ctrl;
        const token = ++this._seq;
        st.token = token;
        st.status = 'loading';
        this._renderCorpo(tab);
        return attempt(tab.load, this._ctx(tab, {signal: ctrl ? ctrl.signal : undefined})).then((r) => {
            if (st.token !== token) {
                return;
            }
            const rows = Array.isArray(r) ? r : ((r && r.rows) || []);
            st.rows = rows;
            st.columns = r && !Array.isArray(r) && Array.isArray(r.columns) && r.columns.length ? r.columns : null;
            st.status = 'loaded';
            st.error = null;
            st.controller = null;
            if (st.selectedKey != null && !rows.some((x) => this._chave(tab, x) === st.selectedKey)) {
                st.selectedKey = null;
            }
            st.selectedKeys = st.selectedKeys.filter((k) => rows.some((x) => this._chave(tab, x) === k));
            this._setCount(tab, r && !Array.isArray(r) && r.count != null ? r.count : rows.length);
            this._renderCorpo(tab);
        }, (e) => {
            if (st.token !== token) {
                return;
            }
            st.status = 'error';
            st.controller = null;
            st.error = errorMessage(e, this.texts.loadError);
            this._renderCorpo(tab);
        });
    }

    /**
     * Invalida e recarrega. Sem id = todas (as fechadas carregam ao abrir).
     * @param {string|number=} id
     * @returns {Promise<void>}
     */
    reload(id) {
        const alvos = id == null ? this.getTabs() : [this._aba(id)].filter(Boolean);
        const promessas = [];
        alvos.forEach((tab) => {
            const st = this._st(tab.id);
            if (typeof tab.render === 'function') {
                if (st.custom && typeof st.custom.reload === 'function') {
                    promessas.push(Promise.resolve(st.custom.reload()));
                }
                return;
            }
            st.mode = st.mode === 'form' && st.isNew ? 'grid' : st.mode;
            if (this._container && this._aberta(tab)) {
                promessas.push(this._carregar(tab));
            } else {
                if (st.controller) {
                    st.controller.abort();
                    st.controller = null;
                }
                st.token = ++this._seq;
                st.status = 'idle';
            }
        });
        return Promise.all(promessas).then(() => undefined);
    }

    /**
     * Troca o registro pai: zera todas as abas (dados, modo, selecao, contadores)
     * e recarrega as abertas.
     * @param {*} context
     */
    setContext(context) {
        this.options.context = context;
        this._estado.forEach((st) => {
            if (st.controller) {
                st.controller.abort();
            }
            this._descartarCorpo(st);
        });
        const expandidas = new Map();
        this._estado.forEach((st, k) => expandidas.set(k, st.expanded));
        this._estado.clear();
        expandidas.forEach((v, k) => {
            this._st(k).expanded = v;
        });
        if (this._container) {
            this.mount(this._container);
        }
    }

    /* ------------------------------------------------------------------ acoes */

    _clique(ev) {
        const btn = ev.target.closest('[data-action]');
        if (!btn || !this._container.contains(btn)) {
            return;
        }
        const acao = btn.getAttribute('data-action');
        if (acao === 'toggle-frame') {
            this.setCardCollapsed();
            return;
        }
        const tab = this._aba(btn.getAttribute('data-tab'));
        if (!tab) {
            return;
        }
        if (acao === 'select-tab') {
            this.setActiveTab(tab.id);
        } else if (acao === 'toggle-card') {
            const st = this._st(tab.id);
            st.expanded = !this._aberta(tab);
            const card = btn.closest('.dk-linked-tabs-card');
            card.classList.toggle('dk-linked-tabs-card--collapsed', !st.expanded);
            btn.setAttribute('aria-expanded', String(st.expanded));
            this._painel(tab).hidden = !st.expanded;
            if (st.expanded) {
                this._renderCorpo(tab);
                if (st.status === 'idle' || st.status === 'error') {
                    this._carregar(tab);
                }
            }
            if (typeof this.options.onToggle === 'function') {
                this.options.onToggle(tab.id, st.expanded);
            }
        } else if (acao === 'retry') {
            this._carregar(tab);
        }
    }

    /**
     * Ativa uma aba (modo tabs) ou expande o card (modo cards).
     * @returns {boolean}
     */
    setActiveTab(id) {
        const tab = this._aba(id);
        if (!tab) {
            return false;
        }
        if (this._display() === 'cards') {
            const st = this._st(tab.id);
            if (!this._aberta(tab)) {
                st.expanded = true;
                if (this._container) {
                    this.mount(this._container);
                }
            }
            return true;
        }
        if (String(tab.id) === this._ativa) {
            return false;
        }
        this._ativa = String(tab.id);
        if (this._container) {
            this._container.querySelectorAll('.dk-linked-tabs-tab').forEach((b) => {
                const ativa = b.getAttribute('data-tab') === this._ativa;
                b.classList.toggle('dk-linked-tabs-tab--active', ativa);
                b.setAttribute('aria-selected', String(ativa));
                b.tabIndex = ativa ? 0 : -1;
            });
            this._container.querySelectorAll('.dk-linked-tabs-panel').forEach((p) => {
                p.hidden = p.getAttribute('data-panel') !== this._ativa;
            });
            const st = this._st(tab.id);
            this._renderCorpo(tab);
            if (st.status === 'idle' || st.status === 'error') {
                this._carregar(tab);
            }
        }
        if (typeof this.options.onTabChange === 'function') {
            this.options.onTabChange(tab.id, tab);
        }
        return true;
    }

    /** @returns {string|null} */
    getActiveTab() {
        return this._ativa;
    }

    /** Linhas carregadas de uma aba. */
    getRows(id) {
        return this._st(id).rows.slice();
    }

    /** Registro em edicao no formulario de uma aba (ou null). */
    getFormRow(id) {
        const st = this._st(id);
        return st.mode === 'form' ? st.formRow : null;
    }

    _abrirForm(tab, row, isNovo) {
        const st = this._st(tab.id);
        st.mode = 'form';
        st.isNew = !!isNovo;
        st.formRow = {...(row || {})};
        if (!isNovo) {
            st.selectedKey = this._chave(tab, row);
        }
        if (st.grid) {
            st.grid.destroy && st.grid.destroy();
            st.grid = null;
        }
        this._renderCorpo(tab);
    }

    _alternar(tab) {
        const st = this._st(tab.id);
        if (st.mode === 'form') {
            st.mode = 'grid';
            st.isNew = false;
            st.formRow = null;
            this._renderCorpo(tab);
            return;
        }
        const row = st.rows.find((r) => this._chave(tab, r) === st.selectedKey) || st.rows[0];
        if (row) {
            this._abrirForm(tab, row, false);
        } else {
            this._novo(tab);
        }
    }

    _novo(tab) {
        const base = typeof tab.newRow === 'function' ? tab.newRow(this._ctx(tab)) : {};
        this._abrirForm(tab, base || {}, true);
    }

    _duplicar(tab) {
        const st = this._st(tab.id);
        if (!st.formRow) {
            return;
        }
        const copia = {...st.formRow};
        const chaves = tab.keyFields || ['id'];
        chaves.forEach((k) => delete copia[k]);
        this._abrirForm(tab, copia, true);
    }

    _navegar(tab, para) {
        const st = this._st(tab.id);
        if (!st.rows.length) {
            return;
        }
        let i = st.isNew ? st.rows.length : st.rows.findIndex((r) => this._chave(tab, r) === st.selectedKey);
        if (para === 'first') {
            i = 0;
        } else if (para === 'last') {
            i = st.rows.length - 1;
        } else if (para === 'previous') {
            i = Math.max(0, i - 1);
        } else {
            i = Math.min(st.rows.length - 1, i + 1);
        }
        this._abrirForm(tab, st.rows[i], false);
    }

    /**
     * Salva o formulario aberto da aba. Valida obrigatorios + `tab.validate`.
     * @returns {Promise<boolean>} true se salvou
     */
    save(id) {
        const tab = this._aba(id);
        const st = tab ? this._st(tab.id) : null;
        if (!tab || !st || st.mode !== 'form' || !st.formRow || !this._editavel(tab)) {
            return Promise.resolve(false);
        }
        if (st.fields) {
            Object.assign(st.formRow, this._valoresForm(st));
        }
        const faltando = validateRequired(visibleFields(this._campos(tab)), st.formRow);
        if (faltando.length) {
            this._erro(this.texts.requiredFields.replace('{fields}', faltando.map((f) => f.label).join(', ')));
            return Promise.resolve(false);
        }
        const ctx = this._ctx(tab, {isNew: st.isNew});
        const invalido = typeof tab.validate === 'function' ? tab.validate(st.formRow, ctx) : null;
        if (invalido) {
            this._erro(String(invalido));
            return Promise.resolve(false);
        }
        if (st.salvando) {
            return Promise.resolve(false);
        }
        st.salvando = true;
        return attempt(tab.save, st.formRow, ctx).then((salvo) => {
            st.salvando = false;
            const chave = salvo && typeof salvo === 'object' ? this._chave(tab, salvo) : this._chave(tab, st.formRow);
            st.mode = 'grid';
            st.isNew = false;
            st.formRow = null;
            st.selectedKey = chave;
            this._sucesso(tab.savedText || this.texts.saved);
            return this._carregar(tab).then(() => true);
        }, (e) => {
            st.salvando = false;
            this._erro(errorMessage(e, this.texts.saveError));
            return false;
        });
    }

    _valoresForm(st) {
        const v = st.fields.getValues();
        const saida = {};
        Object.keys(v).forEach((k) => {
            if (k in st.formRow || v[k] !== '') {
                saida[k] = v[k];
            }
        });
        return saida;
    }

    _excluir(tab) {
        const st = this._st(tab.id);
        if (typeof tab.remove !== 'function') {
            return Promise.resolve(false);
        }
        let alvo;
        if (st.mode === 'form') {
            alvo = st.isNew ? [] : [st.formRow];
        } else if (st.selectedKeys.length) {
            alvo = st.rows.filter((r) => st.selectedKeys.includes(this._chave(tab, r)));
        } else {
            alvo = st.rows.filter((r) => this._chave(tab, r) === st.selectedKey);
        }
        if (!alvo.length) {
            return Promise.resolve(false);
        }
        const t = this.texts;
        return this._confirmar({
            title: t.deleteTitle, type: 'danger', confirmText: t.deleteConfirm,
            message: alvo.length > 1 ? t.deleteManyMessage.replace('{count}', alvo.length) : t.deleteMessage
        }).then((ok) => {
            if (!ok) {
                return false;
            }
            return attempt(tab.remove, alvo, this._ctx(tab)).then(() => {
                st.mode = 'grid';
                st.isNew = false;
                st.formRow = null;
                st.selectedKey = null;
                st.selectedKeys = [];
                this._sucesso(t.deleted);
                return this._carregar(tab).then(() => true);
            }, (e) => {
                this._erro(errorMessage(e, t.deleteError));
                return false;
            });
        });
    }

    /* ------------------------------------------------------------------ fim */

    _soltar() {
        if (this._container && this._onClick) {
            this._container.removeEventListener('click', this._onClick);
        }
        this._container = null;
        this._onClick = null;
    }

    destroy() {
        this._estado.forEach((st) => {
            if (st.controller) {
                st.controller.abort();
            }
            st.token = -1;
            this._descartarCorpo(st);
        });
        this._estado.clear();
        if (this._container) {
            this._container.innerHTML = '';
        }
        this._soltar();
        if (this._searchModal) {
            this._searchModal.destroy();
            this._searchModal = null;
        }
        if (this._confirm) {
            this._confirm.destroy();
            this._confirm = null;
        }
    }
}

LinkedTabs.DEFAULT_TEXTS = DEFAULT_TEXTS;
