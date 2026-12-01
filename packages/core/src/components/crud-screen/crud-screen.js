/**
 * crud-screen.js
 * ----------------------------------------------------------------------------
 * Tela de cadastro completa num componente: listagem (filtros laterais,
 * faixa de acoes, grade, paginacao) e cadastro (resumo do registro,
 * formulario dinamico e abas de vinculo) no mesmo card, ja com as tres
 * configuracoes prontas e persistidas:
 *
 *   - engrenagem na listagem  -> GridColumnConfig (colunas da grade);
 *   - engrenagem no cadastro  -> FieldLayoutEditor 'shared' (campos do formulario);
 *   - engrenagem nas abas     -> FieldLayoutEditor 'perTab' (abas de vinculo).
 *
 *   const tela = new CrudScreen({
 *       title: 'Pedidos', storageKey: 'pedidos',
 *       columns: [{field: 'id', label: 'Número'}, {field: 'cliente', label: 'Cliente'}],
 *       filters: [{title: 'Filtros', fields: [{field: 'status', label: 'Status', type: 'list', options}]}],
 *       loadList: ({page, pageSize, filters, signal}) => api.listar(...),   // {rows, total} | rows[]
 *       loadSchema: () => api.campos(),                                    // carregamento dinamico
 *       saveRecord: (data, {isNew}) => api.salvar(data),
 *       deleteRecords: (rows) => api.excluir(rows),
 *       lookups: {cliente: {search: (t) => api.clientes(t), descriptionField: 'clienteNome'}},
 *       linkedTabs: {tabs: [{id: 'itens', title: 'Itens', fields, load, save, remove}]}
 *   });
 *   tela.mount(document.getElementById('tela'));
 *
 * Persistencia: `store` com `get(key)`/`set(key, value)` async (padrao:
 * localStorage via createLocalStore(storageKey)). Chaves: 'grid'
 * ({columns:[{field,order,visible}], showOnlySelected}), 'form' (layout do
 * formulario, so apresentacao) e 'linkedTabs' ({tabs}). Um store de servidor
 * (por usuario, global...) e so outro objeto com a mesma interface.
 *
 * Sem binding reativo: altere `.options` e chame `mount()` de novo, ou use os
 * metodos (`reload`, `openRecord`, `backToList`...).
 */
import './crud-screen.css';
import {escapeHtml} from '../../internal/dom.js';
import {DataGrid} from '../data-grid/data-grid.js';
import {Pagination} from '../pagination/pagination.js';
import {FilterPanel} from '../filter-panel/filter-panel.js';
import {FormToolbar} from '../form-toolbar/form-toolbar.js';
import {DynamicPanel, normalizeLayout} from '../dynamic-panel/dynamic-panel.js';
import {GridColumnConfig} from '../grid-column-config/grid-column-config.js';
import {FieldLayoutEditor} from '../field-layout-editor/field-layout-editor.js';
import {SearchModal} from '../search-modal/search-modal.js';
import {ConfirmDialog} from '../confirm-dialog/confirm-dialog.js';
import {Toast} from '../toast/toast.js';
import {LinkedTabs} from '../linked-tabs/linked-tabs.js';
import {
    mergeSchemaLayout, toLayoutOverrides, validateRequired, createLocalStore, mergeLinkedTabs, toLinkedTabsEditorTabs
} from '../field-schema/field-schema.js';
import {descriptionFieldOf, errorMessage, openLookup, attempt, lookupSearchOf} from '../../internal/record.js';

const DEFAULT_TEXTS = Object.freeze({
    filters: 'Filtros',
    newRecord: 'Novo registro',
    openRecord: 'Abrir registro selecionado',
    backToList: 'Voltar para a listagem',
    saved: 'Registro salvo com sucesso.',
    deleted: 'Registro excluído.',
    deletedMany: '{count} registros excluídos.',
    saveError: 'Não foi possível salvar.',
    deleteError: 'Não foi possível excluir.',
    loadError: 'Não foi possível carregar os registros.',
    openError: 'Não foi possível abrir o registro.',
    requiredFields: 'Preencha os campos obrigatórios: {fields}.',
    deleteTitle: 'Excluir registro',
    deleteMessage: 'Deseja excluir o registro selecionado?',
    deleteManyMessage: 'Deseja excluir os {count} registros selecionados?',
    deleteConfirm: 'Excluir',
    configureGrid: 'Configurar grade',
    configureForm: 'Configurar formulário',
    configureTabs: 'Configurar abas',
    configure: 'Configurar',
    formEditorTitle: 'Configuração do formulário',
    recordEditorTitle: 'Configuração do cadastro',
    tabsEditorTitle: 'Configuração das abas',
    defaultTab: 'Dados',
    empty: 'Nenhum registro',
    loading: 'Carregando…',
    errorTitle: 'Erro',
    successTitle: 'Sucesso'
});

const ABA_ICONES_PADRAO = ['table', 'file-text', 'clock', 'users', 'wrench', 'layers', 'calendar', 'clipboard-list',
    'alert-triangle', 'banknote', 'image', 'grid'];

function contarFiltros(valores) {
    return Object.keys(valores || {}).filter((k) => !/Description$/.test(k))
        .filter((k) => valores[k] != null && String(valores[k]).trim() !== '').length;
}

export class CrudScreen {
    /** @param {Object=} options */
    constructor(options) {
        this.options = options || {};
        this._root = null;
        this._mode = 'list';
        this._rows = [];
        this._total = 0;
        this._page = 1;
        // Sem paginacao (pagination: false) a listagem vem numa carga so' (padrao 1000 linhas).
        this._pageSize = this.options.pageSize || (this.options.pagination === false ? 1000 : 20);
        this._filters = {...(this.options.initialFilters || {})};
        this._filtersOpen = !!this.options.filtersOpen;
        this._selectedKey = null;
        this._selectedKeys = [];
        this._record = null;
        this._isNew = false;
        this._gridConfig = null;
        this._layout = null;
        this._linkedConfig = null;
        this._listToken = 0;
        this._listStatus = 'idle';
        this._listError = null;
        this._configLoaded = null;
        this._listDirty = false;
        this._headerHandle = null;
        this._store = null;
        this._openToken = 0;
        this._abasToken = 0;
    }

    get texts() {
        return {...DEFAULT_TEXTS, ...(this.options.texts || {})};
    }

    /** Store em uso (o do host ou o localStorage padrao). */
    get store() {
        if (this.options.store) {
            return this.options.store;
        }
        if (!this._store) {
            this._store = createLocalStore(this.options.storageKey || 'crud-screen');
        }
        return this._store;
    }

    /** Instancia do LinkedTabs (ou null sem `linkedTabs`). */
    get linkedTabs() {
        return this._linked || null;
    }

    _key(row) {
        const f = this.options.getRowKey;
        const k = typeof f === 'function' ? f(row) : (row ? row.id : null);
        return k == null ? null : String(k);
    }

    _erro(msg) {
        if (typeof this.options.onError === 'function') {
            this.options.onError(msg);
        } else {
            Toast.error(this.texts.errorTitle, msg);
        }
    }

    _sucesso(msg) {
        if (typeof this.options.onSuccess === 'function') {
            this.options.onSuccess(msg);
        } else {
            Toast.success(this.texts.successTitle, msg);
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

    _confirmDialog() {
        if (this.options.confirmDialog) {
            return this.options.confirmDialog;
        }
        if (!this._confirm) {
            this._confirm = new ConfirmDialog();
        }
        return this._confirm;
    }

    _temFormulario() {
        const o = this.options;
        return !!(o.loadSchema || o.schema || o.layout || o.renderHeader || o.linkedTabs || o.saveRecord);
    }

    _ctx(extra) {
        return {screen: this, record: this._record, isNew: this._isNew, mode: this._mode, filters: this._filters, ...(extra || {})};
    }

    /* --------------------------------------------------------------- montagem */

    /** @param {HTMLElement} el */
    mount(el) {
        if (!el) {
            return;
        }
        if (this._container !== el) {
            this._container = el;
            el.innerHTML = this._htmlEsqueleto();
            this._root = el.firstChild;
            this._toolbar = new FormToolbar({});
            this._grid = new DataGrid({});
            this._pagination = new Pagination({});
            if (this.options.filters && this.options.filters.length) {
                this._filterPanel = new FilterPanel({
                    sections: this.options.filters,
                    initialValues: this._filters,
                    searchModal: this._modal(),
                    searchStore: this.options.searchStore || this.store,
                    texts: this.options.filterTexts,
                    onApply: (valores) => this.applyFilters(valores)
                });
            }
            if (this.options.linkedTabs) {
                this._linked = new LinkedTabs({});
            }
        }
        this._root.querySelector('[data-slot="title"]').textContent = this.options.title || '';
        const sub = this._root.querySelector('[data-slot="subtitle"]');
        sub.textContent = this.options.subtitle || '';
        sub.hidden = !this.options.subtitle;
        if (this._filterPanel) {
            this._filterPanel.mount(this._slot('filters'));
        }
        this._aplicarModo();
        this._renderToolbar();
        if (!this._configLoaded) {
            this._configLoaded = this._carregarConfig().then(() => this.reload());
        } else {
            this._renderToolbar();
            if (this._mode === 'list') {
                this._renderLista();
            } else {
                this._renderFormulario();
            }
        }
    }

    _htmlEsqueleto() {
        return '<div class="dk-crud-screen" data-mode="list">' +
            '<aside class="dk-crud-screen-filters" data-slot="filters"></aside>' +
            '<div class="dk-crud-screen-main">' +
                '<header class="dk-crud-screen-header"><div class="dk-crud-screen-titles">' +
                    '<h1 class="dk-crud-screen-title" data-slot="title"></h1>' +
                    '<p class="dk-crud-screen-subtitle" data-slot="subtitle"></p>' +
                '</div></header>' +
                '<div class="dk-crud-screen-card">' +
                    '<div class="dk-crud-screen-toolbar" data-slot="toolbar"></div>' +
                    '<div class="dk-crud-screen-list" data-slot="list"></div>' +
                    '<div class="dk-crud-screen-form" data-slot="form" hidden>' +
                        '<div class="dk-crud-screen-record-header" data-slot="record-header"></div>' +
                        '<div class="dk-crud-screen-panel" data-slot="panel"></div>' +
                        '<div class="dk-crud-screen-linked" data-slot="linked"></div>' +
                    '</div>' +
                '</div>' +
                '<div class="dk-crud-screen-pagination" data-slot="pagination"></div>' +
            '</div>' +
        '</div>';
    }

    _slot(nome) {
        return this._root ? this._root.querySelector('[data-slot="' + nome + '"]') : null;
    }

    _aplicarModo() {
        if (!this._root) {
            return;
        }
        const lista = this._mode === 'list';
        this._root.setAttribute('data-mode', this._mode);
        // A lateral de filtros independe do modo: so o botao de filtros abre/fecha.
        this._root.classList.toggle('dk-crud-screen--filters-open', !!this._filterPanel && this._filtersOpen);
        this._slot('filters').hidden = !this._filterPanel || !this._filtersOpen;
        this._slot('list').hidden = !lista;
        this._slot('pagination').hidden = !lista;
        this._slot('form').hidden = lista;
    }

    _carregarConfig() {
        const s = this.store;
        const ler = (k) => attempt(() => s.get(k)).catch(() => null);
        return ler('grid').then((g) => {
            this._gridConfig = g;
            return ler('form');
        }).then((f) => {
            this._formSaved = f;
            return ler('linkedTabs');
        }).then((l) => {
            this._linkedConfig = l;
        });
    }

    /* --------------------------------------------------------------- listagem */

    /** Colunas da grade com a configuracao salva aplicada. */
    getColumns() {
        const base = (this.options.columns || []).map((c, i) => ({...c, order: c.order != null ? c.order : i + 1}));
        const salvo = this._gridConfig && Array.isArray(this._gridConfig.columns) ? this._gridConfig.columns : null;
        if (!salvo) {
            return base;
        }
        const porCampo = new Map(salvo.map((c) => [String(c.field), c]));
        const fim = salvo.length + 1;
        return base.map((c, i) => {
            const s = porCampo.get(String(c.field));
            return s ? {...c, order: s.order, visible: s.visible !== false} : {...c, order: fim + i, visible: false};
        });
    }

    /**
     * Recarrega a listagem (mantem pagina e filtros). Em modo cadastro marca a
     * lista para recarregar na volta.
     * @returns {Promise<void>}
     */
    reload() {
        if (this._mode !== 'list') {
            this._listDirty = true;
            return Promise.resolve();
        }
        if (typeof this.options.loadList !== 'function') {
            this._rows = this.options.rows || [];
            this._total = this._rows.length;
            this._listStatus = 'loaded';
            this._renderToolbar();
            this._renderLista();
            return Promise.resolve();
        }
        const token = ++this._listToken;
        if (this._listCtrl) {
            this._listCtrl.abort();
        }
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        this._listCtrl = ctrl;
        this._listStatus = 'loading';
        this._renderLista();
        return attempt(this.options.loadList, {
            page: this._page, pageSize: this._pageSize, filters: {...this._filters}, signal: ctrl ? ctrl.signal : undefined
        }).then((r) => {
            if (token !== this._listToken) {
                return;
            }
            const rows = Array.isArray(r) ? r : ((r && r.rows) || []);
            this._rows = rows;
            this._total = r && !Array.isArray(r) && r.total != null ? Number(r.total) : rows.length;
            this._listStatus = 'loaded';
            this._listError = null;
            this._listDirty = false;
            if (this._selectedKey != null && !rows.some((x) => this._key(x) === this._selectedKey)) {
                this._selectedKey = null;
            }
            this._selectedKeys = this._selectedKeys.filter((k) => rows.some((x) => this._key(x) === k));
            this._renderToolbar();
            this._renderLista();
        }, (e) => {
            if (token !== this._listToken) {
                return;
            }
            this._listStatus = 'error';
            this._listError = errorMessage(e, this.texts.loadError);
            this._renderLista();
            this._erro(this._listError);
        });
    }

    /** Aplica filtros (volta para a pagina 1) e recarrega. */
    applyFilters(valores) {
        this._filters = {...(valores || {})};
        this._page = 1;
        if (typeof this.options.onFiltersApply === 'function') {
            this.options.onFiltersApply(this._filters);
        }
        this._renderToolbar();
        return this.reload();
    }

    /** Filtros aplicados. */
    getFilters() {
        return {...this._filters};
    }

    /** Abre/fecha a lateral de filtros. */
    toggleFilters(abrir) {
        this._filtersOpen = abrir == null ? !this._filtersOpen : !!abrir;
        this._aplicarModo();
        this._renderToolbar();
    }

    _renderLista() {
        const slot = this._slot('list');
        if (!slot || this._mode !== 'list') {
            return;
        }
        const t = this.texts;
        this._grid.options = {
            emptyText: this._listStatus === 'loading' ? t.loading : (this.options.emptyText || t.empty),
            ...(this.options.gridOptions || {}),
            columns: this.getColumns(),
            rows: this._listStatus === 'loaded' ? this._rows : [],
            storageKey: this.options.storageKey ? this.options.storageKey + '-list' : undefined,
            getRowKey: (r) => this._key(r),
            selectedRowKey: this._selectedKey,
            multiSelect: !!this.options.multiSelect,
            selectedRowKeys: this._selectedKeys,
            reorderableColumns: true,
            onColumnReorder: (ordem) => this._reordenarColunas(ordem),
            onSelectionChange: (keys) => {
                this._selectedKeys = (keys || []).map(String);
                // grade controlada: ela redesenha logo depois com options.selectedRowKeys,
                // que ainda apontaria para o array antigo (a marcacao voltava).
                this._grid.options.selectedRowKeys = this._selectedKeys;
                this._renderToolbar();
            },
            onRowSelect: (row) => {
                this._selectedKey = row ? this._key(row) : null;
                this._renderToolbar();
                if (typeof this.options.onRowSelect === 'function') {
                    this.options.onRowSelect(row, this._ctx());
                }
            },
            onRowOpen: (row) => {
                if (this._temFormulario()) {
                    this.openRecord(row);
                }
            }
        };
        this._grid.mount(slot);
        if (this.options.pagination === false) {
            this._slot('pagination').innerHTML = '';
            return;
        }
        this._pagination.options = {
            page: this._page, pageSize: this._pageSize, total: this._total, pageSizes: this.options.pageSizes,
            onPageChange: ({page, pageSize}) => {
                this._page = page;
                this._pageSize = pageSize;
                this.reload();
            }
        };
        this._pagination.mount(this._slot('pagination'));
    }

    _reordenarColunas(ordem) {
        const cols = this.getColumns();
        const visiveis = new Set(ordem.map(String));
        let n = ordem.length;
        const salvo = cols.map((c) => ({
            field: c.field,
            visible: visiveis.has(String(c.field)),
            order: visiveis.has(String(c.field)) ? ordem.map(String).indexOf(String(c.field)) + 1 : ++n
        }));
        this._gridConfig = {...(this._gridConfig || {}), columns: salvo};
        attempt(() => this.store.set('grid', this._gridConfig)).catch(() => {});
        this._renderLista();
    }

    /* --------------------------------------------------------------- toolbar */

    _indiceAtual() {
        if (this._isNew) {
            return this._rows.length;
        }
        const k = this._mode === 'form' && this._record ? this._key(this._record) : this._selectedKey;
        const i = this._rows.findIndex((r) => this._key(r) === k);
        return i < 0 ? 0 : i;
    }

    _renderToolbar() {
        const slot = this._slot('toolbar');
        if (!slot) {
            return;
        }
        const o = this.options;
        const t = this.texts;
        const form = this._mode === 'form';
        const extras = [];
        if (this._filterPanel) {
            extras.push({
                icon: 'list-filter', title: t.filters, position: 'start', active: this._filtersOpen,
                badge: contarFiltros(this._filters), onClick: () => this.toggleFilters()
            });
        }
        const doHost = typeof o.extraButtons === 'function' ? o.extraButtons(this._ctx()) : (o.extraButtons || []);
        const temConfigForm = o.configureForm !== false && !!(o.loadSchema || o.schema || o.layout);
        const temConfigAbas = this._configAbasNaFaixa() && !(this._isNew && !(o.linkedTabs && o.linkedTabs.showOnNew));
        this._toolbar.options = {
            hasForm: this._temFormulario(),
            formMode: form,
            hasRecord: form ? (!!this._record && !this._isNew) : (this._selectedKey != null || this._selectedKeys.length > 0),
            total: this._rows.length,
            currentIndex: this._indiceAtual(),
            hideAdd: typeof o.saveRecord !== 'function' || o.allowAdd === false,
            hideDelete: typeof o.deleteRecords !== 'function',
            hideConfig: form ? !(temConfigForm || temConfigAbas) : o.configureGrid === false,
            menuOpen: !!this._menuOpen,
            menuItems: typeof o.menuItems === 'function' ? o.menuItems(this._ctx()) : (o.menuItems || []),
            hideMenu: !o.menuItems,
            // Menu "Botões adicionais" (raio): botoes adicionais ligados a tabela da tela.
            buttonsItems: o.tableButtons ? (this._buttons || []) : undefined,
            buttonsMenuOpen: !!this._buttonsOpen,
            onButtonsItemClick: (item) => {
                this._buttonsOpen = false;
                this._renderToolbar();
                if (o.tableButtons && typeof o.tableButtons.onClick === 'function') {
                    o.tableButtons.onClick(item, this._ctx({rows: this._linhasSelecionadas()}));
                }
            },
            hideSave: typeof o.saveRecord !== 'function',
            onMenuItemClick: (item) => {
                this._menuOpen = false;
                this._renderToolbar();
                if (typeof o.onMenuItemClick === 'function') {
                    o.onMenuItemClick(item, this._ctx());
                }
            },
            icons: {toForm: 'list', toGrid: 'arrow-left', ...(o.toolbarIcons || {})},
            labels: {
                config: form ? (temConfigForm && temConfigAbas ? t.configure : (temConfigForm ? t.configureForm : t.configureTabs)) : t.configureGrid,
                toForm: t.openRecord, toGrid: t.backToList, ...(o.toolbarLabels || {})
            },
            extraButtons: extras.concat(doHost),
            actions: {
                toggleMode: () => (form ? this.backToList() : this._abrirSelecionado()),
                add: () => this.newRecord(),
                first: () => this._navegar('first'),
                previous: () => this._navegar('previous'),
                next: () => this._navegar('next'),
                last: () => this._navegar('last'),
                duplicate: () => this._duplicar(),
                save: () => this.save(),
                delete: () => this.deleteSelected(),
                refresh: () => (form ? this._recarregarRegistro() : this.reload()),
                config: () => {
                    if (!form) {
                        this.openGridConfig();
                    } else if (temConfigForm && temConfigAbas) {
                        this.openRecordConfig();
                    } else if (temConfigForm) {
                        this.openFormConfig();
                    } else {
                        this.openLinkedTabsConfig();
                    }
                },
                toggleMenu: () => {
                    this._menuOpen = !this._menuOpen;
                    this._buttonsOpen = false;
                    this._renderToolbar();
                },
                toggleButtonsMenu: () => this._alternarBotoesTabela()
            }
        };
        this._toolbar.mount(slot);
    }

    /** Linhas que um botao da tabela recebe: o registro aberto, ou as marcadas/selecionada na listagem. */
    _linhasSelecionadas() {
        if (this._mode === 'form') {
            return this._record && !this._isNew ? [this._record] : [];
        }
        const chaves = this._selectedKeys.length ? this._selectedKeys : (this._selectedKey != null ? [this._selectedKey] : []);
        return this._rows.filter((r) => chaves.indexOf(this._key(r)) !== -1);
    }

    /** Abre/fecha o menu "Botões adicionais"; carrega os botoes (tableButtons.load) na primeira vez. */
    _alternarBotoesTabela() {
        const o = this.options;
        this._buttonsOpen = !this._buttonsOpen;
        this._menuOpen = false;
        if (this._buttonsOpen && this._buttons == null && o.tableButtons && typeof o.tableButtons.load === 'function') {
            this._buttons = [];
            attempt(o.tableButtons.load, this._ctx()).then((itens) => {
                this._buttons = Array.isArray(itens) ? itens : [];
                this._renderToolbar();
            }, (e) => {
                this._buttons = null;
                this._erro(errorMessage(e, this.texts.loadError));
                this._renderToolbar();
            });
        }
        this._renderToolbar();
    }

    /** Engrenagem das abas de vinculo na faixa principal (padrao) em vez de dentro das abas. */
    _configAbasNaFaixa() {
        const cfg = this.options.linkedTabs;
        return !!cfg && cfg.configure !== false && cfg.configureIn !== 'tabs';
    }

    /* --------------------------------------------------------------- cadastro */

    _abrirSelecionado() {
        const row = this._rows.find((r) => this._key(r) === this._selectedKey) || this._rows[0];
        if (row) {
            this.openRecord(row);
        } else if (typeof this.options.saveRecord === 'function') {
            this.newRecord();
        }
    }

    _garantirLayout() {
        if (this._layout) {
            return Promise.resolve(this._layout);
        }
        const o = this.options;
        if (!(o.loadSchema || o.schema || o.layout)) {
            return Promise.resolve(null);
        }
        const fonte = typeof o.loadSchema === 'function' ? attempt(o.loadSchema, this._ctx())
            : Promise.resolve(o.schema || null);
        return fonte.then((schema) => {
            if (!schema && o.layout) {
                const l = o.layout;
                const abas = Array.isArray(l) ? l : l.tabs;
                const campos = [];
                abas.forEach((a) => (a.fields || []).forEach((f) => campos.push({...f, tab: a.id})));
                schema = {tabs: abas.map((a) => ({id: a.id, title: a.title, icon: a.icon, order: a.order})), fields: campos};
            }
            this._schema = schema;
            this._layout = mergeSchemaLayout(schema, this._formSaved, {defaultTabTitle: this.texts.defaultTab});
            return this._layout;
        });
    }

    /** Layout do formulario em uso (esquema + configuracao salva), ou null. */
    getLayout() {
        return this._layout;
    }

    /**
     * Abre um registro (linha da grade, ou objeto com a chave).
     * @returns {Promise<boolean>}
     */
    openRecord(row) {
        const o = this.options;
        const carga = typeof o.loadRecord === 'function'
            ? attempt(o.loadRecord, row, this._ctx({row}))
            : Promise.resolve({...(row || {})});
        const token = ++this._openToken;
        return Promise.all([carga, this._garantirLayout()]).then(([registro]) => {
            if (token !== this._openToken) {
                return false;
            }
            this._record = registro || {...(row || {})};
            this._isNew = false;
            this._selectedKey = this._key(this._record) != null ? this._key(this._record) : this._key(row);
            this._entrarFormulario();
            if (typeof o.onRecordOpen === 'function') {
                o.onRecordOpen(this._record, this._ctx());
            }
            return true;
        }, (e) => {
            this._erro(errorMessage(e, this.texts.openError));
            return false;
        });
    }

    /** Abre o formulario em branco (valores de `newRecord()`). */
    newRecord() {
        const o = this.options;
        return Promise.all([
            typeof o.newRecord === 'function' ? attempt(o.newRecord, this._ctx()) : Promise.resolve({}),
            this._garantirLayout()
        ]).then(([registro]) => {
            this._record = {...(registro || {})};
            this._isNew = true;
            this._entrarFormulario();
            return true;
        }, (e) => {
            this._erro(errorMessage(e, this.texts.openError));
            return false;
        });
    }

    _duplicar() {
        if (!this._record) {
            return;
        }
        const copia = {...this._record};
        (this.options.keyFields || ['id']).forEach((k) => delete copia[k]);
        this._record = copia;
        this._isNew = true;
        this._entrarFormulario();
    }

    _navegar(para) {
        if (!this._rows.length) {
            return;
        }
        let i = this._indiceAtual();
        if (para === 'first') {
            i = 0;
        } else if (para === 'last') {
            i = this._rows.length - 1;
        } else if (para === 'previous') {
            i = Math.max(0, i - 1);
        } else {
            i = Math.min(this._rows.length - 1, i + 1);
        }
        this.openRecord(this._rows[i]);
    }

    _recarregarRegistro() {
        if (this._isNew || !this._record) {
            return Promise.resolve();
        }
        return this.openRecord(this._record);
    }

    _entrarFormulario() {
        const antes = this._mode;
        this._mode = 'form';
        this._menuOpen = false;
        this._aplicarModo();
        this._renderToolbar();
        this._renderFormulario(true);
        if (antes !== 'form' && typeof this.options.onModeChange === 'function') {
            this.options.onModeChange('form', this._ctx());
        }
    }

    /** Volta para a listagem (recarrega se algo mudou). */
    backToList() {
        const antes = this._mode;
        this._mode = 'list';
        this._record = null;
        this._isNew = false;
        this._menuOpen = false;
        this._descartarCabecalho();
        this._aplicarModo();
        this._renderToolbar();
        if (antes !== 'list' && typeof this.options.onModeChange === 'function') {
            this.options.onModeChange('list', this._ctx());
        }
        if (this._listDirty || this._listStatus !== 'loaded') {
            return this.reload();
        }
        this._renderLista();
        return Promise.resolve();
    }

    /** 'list' | 'form' */
    getMode() {
        return this._mode;
    }

    /** Registro aberto (o objeto mutado pelo formulario) ou null. */
    getRecord() {
        return this._record;
    }

    /** true se o registro aberto ainda nao foi salvo. */
    isNewRecord() {
        return this._isNew;
    }

    _descartarCabecalho() {
        if (this._headerHandle && typeof this._headerHandle.destroy === 'function') {
            this._headerHandle.destroy();
        }
        this._headerHandle = null;
    }

    _renderFormulario(novoRegistro) {
        if (this._mode !== 'form' || !this._root) {
            return;
        }
        const o = this.options;
        const header = this._slot('record-header');
        if (typeof o.renderHeader === 'function') {
            if (novoRegistro) {
                this._descartarCabecalho();
                header.innerHTML = '';
                this._headerHandle = o.renderHeader(header, this._ctx()) || null;
            }
            header.hidden = false;
        } else if (typeof o.recordTitle === 'function') {
            header.innerHTML = '<h2 class="dk-crud-screen-record-title">' +
                escapeHtml(o.recordTitle(this._record, this._ctx()) || (this._isNew ? this.texts.newRecord : '')) + '</h2>';
            header.hidden = false;
        } else {
            header.innerHTML = '';
            header.hidden = true;
        }
        this._renderPainel();
        this._renderAbas(novoRegistro);
    }

    _renderPainel() {
        const slot = this._slot('panel');
        if (!this._layout) {
            slot.hidden = true;
            if (this._panel) {
                this._panel.destroy();
                this._panel = null;
            }
            return;
        }
        slot.hidden = false;
        const o = this.options;
        const lookups = o.lookups || {};
        const campos = [];
        this._layout.tabs.forEach((t) => (t.fields || []).forEach((f) => campos.push(f)));
        const comLupa = campos.filter((f) => String(f.type || '').toLowerCase() === 'lookup' &&
            (typeof f.search === 'function' || (lookups[f.field] && typeof lookups[f.field].search === 'function'))).map((f) => f.field);
        const descricoes = {};
        campos.forEach((f) => {
            descricoes[f.field] = descriptionFieldOf(f, lookups);
        });
        const opcoes = {
            layout: this._layout,
            mode: o.formMode || 'sections',
            collapsible: o.collapsible,
            data: this._record,
            lookupFields: comLupa,
            descriptionField: descricoes,
            idPrefix: 'dk-crud-' + (o.storageKey || 'f') + '-',
            texts: o.formTexts,
            onFieldChange: (field, value) => {
                if (typeof o.onFieldChange === 'function' && o.onFieldChange(field, value, this._ctx()) === true) {
                    this._renderPainel();
                }
            },
            onLookupOpen: (field, extra) => {
                const campo = campos.find((f) => f.field === field);
                const def = campo && typeof campo.search === 'function' ? campo : lookups[field];
                if (!def) {
                    return;
                }
                this._lerPainel();
                openLookup(this._modal(), campo, def, this._record, this._ctx({field}), () => {
                    if (typeof o.onFieldChange === 'function') {
                        o.onFieldChange(field, this._record[field], this._ctx());
                    }
                    this._renderPainel();
                }, (m) => this._erro(m), {term: extra && extra.term, store: this.options.searchStore || this.store});
            },
            lookupSearch: o.autocomplete === false ? null : lookupSearchOf(campos, lookups, (field) => this._ctx({field})),
            onLookupError: (m) => this._erro(m)
        };
        if (!this._panel) {
            this._panel = new DynamicPanel(opcoes);
        } else {
            this._panel.options = opcoes;
        }
        this._panel.mount(slot);
    }

    _lerPainel() {
        if (this._panel && this._record) {
            const v = this._panel.getValues();
            Object.keys(v).forEach((k) => {
                this._record[k] = v[k];
            });
        }
    }

    /** Valores do formulario agora (registro + o que esta digitado). */
    getValues() {
        this._lerPainel();
        return {...(this._record || {})};
    }

    /* ------------------------------------------------------------ abas de vinculo */

    _abasBase() {
        const cfg = this.options.linkedTabs || {};
        const estaticas = cfg.tabs || [];
        const dinamicas = this._abasDinamicas || [];
        return estaticas.concat(dinamicas.filter((d) => !estaticas.some((e) => String(e.id) === String(d.id))));
    }

    /** Abas de vinculo com a configuracao salva (titulo, icone, ordem, visivel, campos). */
    getLinkedTabs(incluirOcultas) {
        return mergeLinkedTabs(this._abasBase(), this._linkedConfig, {includeHidden: !!incluirOcultas});
    }

    _renderAbas(novoRegistro) {
        const cfg = this.options.linkedTabs;
        const slot = this._slot('linked');
        if (!cfg || !this._linked) {
            slot.hidden = true;
            return;
        }
        if (this._isNew && !cfg.showOnNew) {
            slot.hidden = true;
            return;
        }
        slot.hidden = false;
        const desenhar = () => {
            const lt = this._linked;
            const contexto = this._record;
            lt.options = {
                display: cfg.display || 'tabs',
                lookups: {...(this.options.lookups || {}), ...(cfg.lookups || {})},
                autocomplete: cfg.autocomplete != null ? cfg.autocomplete : this.options.autocomplete,
                searchModal: this._modal(),
                searchStore: this.options.searchStore || this.store,
                confirmDialog: this._confirmDialog(),
                getRowKey: cfg.getRowKey,
                gridOptions: cfg.gridOptions,
                booleanValues: cfg.booleanValues,
                readOnly: cfg.readOnly,
                texts: {configure: this.texts.configureTabs, ...(cfg.texts || {})},
                onError: (m) => this._erro(m),
                onSuccess: (m) => this._sucesso(m),
                // a engrenagem das abas fica na faixa principal do cadastro (padrao); 'tabs' devolve para dentro das abas
                onConfigure: cfg.configure !== false && cfg.configureIn === 'tabs' ? () => this.openLinkedTabsConfig() : undefined,
                onTabChange: cfg.onTabChange,
                onCountChange: cfg.onCountChange,
                onRowOpen: cfg.onRowOpen,
                tabs: this.getLinkedTabs(),
                context: contexto
            };
            if (novoRegistro) {
                lt.setContext(contexto);
            }
            lt.mount(slot);
        };
        if (typeof cfg.loadTabs === 'function' && (novoRegistro || !this._abasDinamicas)) {
            const token = ++this._abasToken;
            return attempt(cfg.loadTabs, this._ctx()).then((abas) => {
                if (token !== this._abasToken) {
                    return;
                }
                this._abasDinamicas = Array.isArray(abas) ? abas : [];
                desenhar();
            }, (e) => {
                this._abasDinamicas = [];
                this._erro(errorMessage(e, this.texts.loadError));
                desenhar();
            });
        }
        desenhar();
        return Promise.resolve();
    }

    /* --------------------------------------------------------------- salvar/excluir */

    /**
     * Salva o registro aberto: le o formulario, valida obrigatorios e
     * `validate`, chama `saveRecord`. O retorno do host (objeto) vira o
     * registro aberto.
     * @returns {Promise<boolean>}
     */
    save() {
        const o = this.options;
        if (this._mode !== 'form' || !this._record || typeof o.saveRecord !== 'function' || this._salvando) {
            return Promise.resolve(false);
        }
        this._lerPainel();
        const campos = this._layout ? Object.values(normalizeLayout(this._layout).fields) : [];
        const faltando = validateRequired(campos, this._record);
        if (faltando.length) {
            this._erro(this.texts.requiredFields.replace('{fields}', faltando.map((f) => f.label).join(', ')));
            return Promise.resolve(false);
        }
        const invalido = typeof o.validate === 'function' ? o.validate(this._record, this._ctx()) : null;
        if (invalido) {
            this._erro(String(invalido));
            return Promise.resolve(false);
        }
        this._salvando = true;
        const eraNovo = this._isNew;
        return attempt(o.saveRecord, this._record, this._ctx()).then((salvo) => {
            this._salvando = false;
            if (salvo && typeof salvo === 'object') {
                this._record = salvo;
            }
            this._isNew = false;
            this._selectedKey = this._key(this._record);
            this._listDirty = true;
            if (o.showSavedMessage !== false) {
                this._sucesso(this.texts.saved);
            }
            this._renderToolbar();
            this._renderFormulario(eraNovo);
            return true;
        }, (e) => {
            this._salvando = false;
            this._erro(errorMessage(e, this.texts.saveError));
            return false;
        });
    }

    /**
     * Exclui o registro aberto (cadastro) ou os selecionados (listagem), com
     * confirmacao.
     * @returns {Promise<boolean>}
     */
    deleteSelected() {
        const o = this.options;
        if (typeof o.deleteRecords !== 'function') {
            return Promise.resolve(false);
        }
        let alvo;
        if (this._mode === 'form') {
            alvo = this._isNew || !this._record ? [] : [this._record];
        } else if (this._selectedKeys.length) {
            alvo = this._rows.filter((r) => this._selectedKeys.includes(this._key(r)));
        } else {
            alvo = this._rows.filter((r) => this._key(r) === this._selectedKey);
        }
        if (!alvo.length) {
            return Promise.resolve(false);
        }
        const t = this.texts;
        return this._confirmDialog().open({
            title: t.deleteTitle, type: 'danger', confirmText: t.deleteConfirm,
            message: alvo.length > 1 ? t.deleteManyMessage.replace('{count}', alvo.length) : t.deleteMessage
        }).then((ok) => {
            if (!ok) {
                return false;
            }
            return attempt(o.deleteRecords, alvo, this._ctx()).then(() => {
                this._sucesso(alvo.length > 1 ? t.deletedMany.replace('{count}', alvo.length) : t.deleted);
                this._selectedKey = null;
                this._selectedKeys = [];
                this._listDirty = true;
                return (this._mode === 'form' ? this.backToList() : this.reload()).then(() => true);
            }, (e) => {
                this._erro(errorMessage(e, t.deleteError));
                return false;
            });
        });
    }

    /* --------------------------------------------------------------- configuracoes */

    /**
     * Abre o GridColumnConfig da listagem; salva no store ('grid').
     * "Mostrar apenas as colunas selecionadas para os demais usuarios" fica
     * habilitado com `allowGridSharing` (booleano ou funcao) ou quando o store
     * tem `canShare()` verdadeiro; marcado, grava tambem o padrao global
     * (`store.set('grid', cfg, {scope: 'global'})`).
     */
    openGridConfig() {
        if (!this._gridCfg) {
            this._gridCfg = new GridColumnConfig();
        }
        const o = this.options;
        const store = this.store;
        const padrao = (o.columns || []).map((c, i) => ({
            field: c.field, label: c.label || c.field, order: c.order != null ? c.order : i + 1, visible: c.visible !== false
        }));
        const podeCompartilhar = o.allowGridSharing != null
            ? attempt(() => (typeof o.allowGridSharing === 'function' ? o.allowGridSharing(this._ctx()) : o.allowGridSharing))
            : attempt(() => (typeof store.canShare === 'function' ? store.canShare() : false));
        return podeCompartilhar.catch(() => false).then((compartilhar) => {
            this._gridCfg.open({
                title: this.texts.configureGrid,
                subtitle: o.title,
                allowSharing: !!compartilhar,
                load: (done) => done({
                    columns: this.getColumns().map((c) => ({field: c.field, label: c.label || c.field, order: c.order, visible: c.visible !== false})),
                    defaultColumns: padrao,
                    showOnlySelected: !!(this._gridConfig && this._gridConfig.showOnlySelected)
                }),
                save: (data, ok, fail) => {
                    const cfg = {columns: data.columns, showOnlySelected: !!(compartilhar && data.showOnlySelected)};
                    attempt(() => store.set('grid', cfg))
                        .then(() => (cfg.showOnlySelected ? attempt(() => store.set('grid', cfg, {scope: 'global'})) : null))
                        .then(() => {
                            this._gridConfig = cfg;
                            ok();
                            this._renderLista();
                        }, (e) => fail(errorMessage(e, this.texts.saveError)));
                },
                onError: (m) => this._erro(m)
            });
        });
    }

    /** Abre o FieldLayoutEditor do formulario; salva no store ('form'). */
    openFormConfig() {
        return this._garantirLayout().then((layout) => {
            if (!layout) {
                return;
            }
            if (!this._formEditor) {
                this._formEditor = new FieldLayoutEditor();
            }
            const ed = this.options.formEditor || {};
            this._formEditor.open({
                title: this.texts.formEditorTitle,
                subtitle: this.options.title,
                fieldScope: 'shared',
                tabIcons: ed.tabIcons,
                tabProperties: ed.tabIcons ? ['icon'] : undefined,
                properties: ed.properties,
                texts: ed.texts,
                load: (done) => done(this._abasFormularioParaEditor()),
                save: (novo, ok, fail) => {
                    this._gravarFormulario(novo.map ? novo : (novo.tabs || [])).then(() => {
                        ok();
                        this._depoisDeGravarFormulario();
                    }, (e) => fail(errorMessage(e, this.texts.saveError)));
                },
                onError: (m) => this._erro(m)
            });
        });
    }

    /** Abre o FieldLayoutEditor das abas de vinculo; salva no store ('linkedTabs'). */
    openLinkedTabsConfig() {
        const cfg = this.options.linkedTabs;
        if (!cfg) {
            return;
        }
        if (!this._tabsEditor) {
            this._tabsEditor = new FieldLayoutEditor();
        }
        const ed = cfg.editor || {};
        this._tabsEditor.open({
            title: this.texts.tabsEditorTitle,
            subtitle: this.options.title,
            fieldScope: 'perTab',
            tabIcons: ed.tabIcons || ABA_ICONES_PADRAO,
            allowRenameTab: ed.allowRenameTab !== false,
            allowRemoveTab: !!ed.onRemoveTab,
            onCreateTab: this._criarAbaNoEditor(),
            searchSources: ed.searchSources,
            listSourceFields: ed.listSourceFields,
            allowCreateWithoutSource: ed.allowCreateWithoutSource,
            texts: ed.texts,
            load: (done) => {
                this._garantirAbasDinamicas().then(() => done(this._abasVinculoParaEditor()),
                    (e) => done(null, errorMessage(e, this.texts.loadError)));
            },
            save: (layout, ok, fail) => {
                this._gravarAbasVinculo(layout.map ? layout : (layout.tabs || [])).then((salvo) => {
                    ok();
                    this._depoisDeGravarAbas(salvo);
                }, (e) => fail(errorMessage(e, this.texts.saveError)));
            },
            onError: (m) => this._erro(m)
        });
    }

    /**
     * Configuracao do cadastro inteiro num editor so (formulario + abas de
     * vinculo), usado pela engrenagem quando os dois sao configuraveis. As
     * secoes do formulario trocam campos entre si (`sharedFields`); cada aba
     * de vinculo tem os proprios campos (FieldLayoutEditor `fieldScope:
     * 'mixed'`). Ao salvar, cada parte vai para o seu destino (formEditor.save
     * ou store 'form'; linkedTabs.editor.save ou store 'linkedTabs').
     */
    openRecordConfig() {
        const cfg = this.options.linkedTabs;
        if (!cfg) {
            return this.openFormConfig();
        }
        return this._garantirLayout().then((layout) => {
            if (!layout) {
                return this.openLinkedTabsConfig();
            }
            if (!this._recordEditor) {
                this._recordEditor = new FieldLayoutEditor();
            }
            const fed = this.options.formEditor || {};
            const led = cfg.editor || {};
            this._recordEditor.open({
                title: this.texts.recordEditorTitle,
                subtitle: this.options.title,
                fieldScope: 'mixed',
                tabIcons: led.tabIcons || fed.tabIcons || ABA_ICONES_PADRAO,
                properties: fed.properties,
                allowRenameTab: led.allowRenameTab !== false,
                onCreateTab: this._criarAbaNoEditor((aba) => ({...aba, _dkPart: 'linked'})),
                searchSources: led.searchSources,
                listSourceFields: led.listSourceFields,
                allowCreateWithoutSource: led.allowCreateWithoutSource,
                texts: {...(fed.texts || {}), ...(led.texts || {})},
                load: (done) => {
                    this._garantirAbasDinamicas().then(() => done(
                        this._abasFormularioParaEditor().map((t) => ({...t, sharedFields: true, _dkPart: 'form'}))
                            .concat(this._abasVinculoParaEditor().map((t) => ({...t, _dkPart: 'linked'})))
                    ), (e) => done(null, errorMessage(e, this.texts.loadError)));
                },
                save: (layout, ok, fail) => {
                    const limpar = (t) => {
                        const c = {...t};
                        delete c._dkPart;
                        delete c.sharedFields;
                        return c;
                    };
                    const abas = layout.map ? layout : (layout.tabs || []);
                    const doForm = abas.filter((t) => t._dkPart !== 'linked').map(limpar);
                    const deVinculo = abas.filter((t) => t._dkPart === 'linked').map(limpar);
                    let salvoAbas = null;
                    this._gravarFormulario(doForm)
                        .then(() => this._gravarAbasVinculo(deVinculo))
                        .then((salvo) => {
                            salvoAbas = salvo;
                            ok();
                            this._depoisDeGravarFormulario();
                            this._depoisDeGravarAbas(salvoAbas);
                        }, (e) => fail(errorMessage(e, this.texts.saveError)));
                },
                onError: (m) => this._erro(m)
            });
        });
    }

    /** Abas do formulario (esquema + configuracao salva) no formato do editor, sem funcoes. */
    _abasFormularioParaEditor() {
        return JSON.parse(JSON.stringify(mergeSchemaLayout(this._schema, this._formSaved,
            {defaultTabTitle: this.texts.defaultTab}).tabs, (k, v) => (typeof v === 'function' ? undefined : v)));
    }

    /** Grava o layout do formulario (formEditor.save ou store 'form'). */
    _gravarFormulario(abas) {
        const ed = this.options.formEditor || {};
        const salvo = toLayoutOverrides(abas);
        const persistir = typeof ed.save === 'function'
            ? attempt(ed.save, abas, this._ctx({overrides: salvo}))
            : attempt(() => this.store.set('form', salvo));
        return persistir.then(() => {
            this._formSaved = salvo;
            this._layout = mergeSchemaLayout(this._schema, salvo, {defaultTabTitle: this.texts.defaultTab});
        });
    }

    _depoisDeGravarFormulario() {
        this._lerPainel();
        this._renderPainel();
    }

    /** Abas dinamicas carregadas (loadTabs) antes de abrir um editor. */
    _garantirAbasDinamicas() {
        const cfg = this.options.linkedTabs || {};
        if (typeof cfg.loadTabs === 'function' && !this._abasDinamicas) {
            return attempt(cfg.loadTabs, this._ctx()).then((abas) => {
                this._abasDinamicas = Array.isArray(abas) ? abas : [];
            });
        }
        return Promise.resolve();
    }

    /** Abas de vinculo (com a configuracao salva, ocultas inclusas) no formato do editor. */
    _abasVinculoParaEditor() {
        return toLinkedTabsEditorTabs(this.getLinkedTabs(true));
    }

    /** onCreateTab do editor (assistente de nova aba de vinculo), ou undefined. */
    _criarAbaNoEditor(marcar) {
        const ed = (this.options.linkedTabs && this.options.linkedTabs.editor) || {};
        if (!ed.onCreateTab) {
            return undefined;
        }
        return (data, ok, fail) => {
            attempt(ed.onCreateTab, data, this._ctx()).then((aba) => {
                this._abasDinamicas = null;
                if (aba && typeof aba === 'object') {
                    const nova = {...aba, id: String(aba.id)};
                    ok(marcar ? marcar(nova) : nova);
                } else {
                    ok();
                }
            }, (e) => fail(errorMessage(e, this.texts.saveError)));
        };
    }

    /**
     * Grava a configuracao das abas de vinculo: editor.save (o host persiste
     * por conta propria, ex.: abas genericas no servidor com o formato
     * completo, `_source` incluso) ou o store 'linkedTabs'.
     * @returns {Promise<Object>} o que foi salvo (overrides)
     */
    _gravarAbasVinculo(abas) {
        const cfg = this.options.linkedTabs || {};
        const ed = cfg.editor || {};
        const salvo = toLayoutOverrides(abas);
        const persistir = typeof ed.save === 'function'
            ? attempt(ed.save, abas, this._ctx({overrides: salvo}))
            : attempt(() => this.store.set('linkedTabs', salvo));
        return persistir.then(() => {
            this._linkedConfig = salvo;
            if (typeof ed.save === 'function' && typeof cfg.loadTabs === 'function') {
                this._abasDinamicas = null;
            }
            return salvo;
        });
    }

    _depoisDeGravarAbas(salvo) {
        const ed = (this.options.linkedTabs && this.options.linkedTabs.editor) || {};
        if (typeof ed.onSave === 'function') {
            ed.onSave(salvo, this._ctx());
        }
        if (this._mode === 'form') {
            this._renderAbas(false);
        }
    }

    /* --------------------------------------------------------------- fim */

    destroy() {
        this._listToken++;
        if (this._listCtrl) {
            this._listCtrl.abort();
        }
        this._descartarCabecalho();
        ['_grid', '_pagination', '_toolbar', '_filterPanel', '_panel', '_linked', '_gridCfg', '_formEditor', '_tabsEditor', '_recordEditor', '_searchModal', '_confirm']
            .forEach((k) => {
                if (this[k] && typeof this[k].destroy === 'function') {
                    this[k].destroy();
                }
                this[k] = null;
            });
        if (this._container) {
            this._container.innerHTML = '';
        }
        this._container = null;
        this._root = null;
    }
}

CrudScreen.DEFAULT_TEXTS = DEFAULT_TEXTS;
