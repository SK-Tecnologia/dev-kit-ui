/**
 * dynamic-panel.js
 * ----------------------------------------------------------------------------
 * Painel de abas x grupos x campos montado a partir de um LAYOUT (o mesmo
 * formato que o FieldLayoutEditor edita e devolve). Os campos de cada bloco
 * sao desenhados pelo DynamicFields.
 *
 *   const painel = new DynamicPanel({
 *       layout: {tabs: [{id: 'main', title: 'Principal', fields: [
 *           {field: 'title', label: 'Título', group: 'Identificação', order: 1},
 *           {field: 'equipment', label: 'Equipamento', type: 'lookup', order: 2}
 *       ]}]},
 *       // ou: load: () => api.lerLayout()   (Promise<{tabs}>)
 *       mode: 'tabs',                       // ou 'sections'
 *       data,                               // mutado no lugar (DynamicFields)
 *       lookupFields: ['equipment'],
 *       onTabChange: (id) => {},
 *       onFieldChange: (field, value) => marcarSujo()
 *   });
 *   painel.mount(document.getElementById('painel'));
 *
 * Dois modos (`mode`):
 *   - 'tabs' (padrao): barra de abas, UMA aba por vez; os grupos da aba
 *     (`field.group`) viram secoes recolhiveis (`collapsible`, default true).
 *     Estado da aba ativa e das secoes recolhidas fica NA INSTANCIA.
 *   - 'sections': sem barra; as abas listadas em `visibleTabs` (default: todas
 *     com campos) aparecem AO MESMO TEMPO, cada uma como um bloco com titulo,
 *     e os grupos viram subtitulos internos. Com `collapsible: false` e o
 *     modo "stateless" de blocos fixos.
 *
 * Portado de components/SkPainelDinamico/ (SkPainelDinamico.js +
 * LayoutTelaHelper.js) do modulo-manutecao-skms-all-addon. Mudou:
 *   - nada de `apiService.renderizarTela()` nem do formato MTL_TELA/
 *     MTL_TELAABA/MTL_TELACAMPO: o host entrega o layout pronto
 *     (`options.layout`) ou uma funcao `load()` que devolve Promise. Traduzir
 *     o formato do ERP e trabalho do adaptador do host;
 *   - nada de controller Angular: o modo 'cartoes' guardava abas/aba ativa/
 *     secoes em `opts.state` (do controller) e quem desenhava era o
 *     ng-repeat da tela; o modo 'abas-fixas' devolvia dados (`aba()`/
 *     `grupos()`) e a tela montava o HTML. Agora o componente DESENHA nos dois
 *     modos e o estado mora nele;
 *   - `DomWidgetSync`/`seletorPainel`/`SkCustomSelect.fecharTodos` sairam: o
 *     DynamicFields ja liga CustomSelect e DatePicker a cada render;
 *   - `abaIcones.resolver()` (iconSvg por titulo, com fallback 'grid-outline')
 *     virou `tab.icon` do proprio layout;
 *   - `processarAbas`/`agruparCampos` viraram as funcoes puras exportadas
 *     `normalizeLayout()`/`groupFields()`, que NAO mutam a entrada (a origem
 *     reescrevia `campo.somenteLeitura` no objeto recebido) e tambem filtram
 *     abas/campos com `visible: false` e ordenam as abas;
 *   - falha no carregamento nao fica so no console: o painel mostra o erro
 *     com "Tentar novamente" e avisa `onLoadError`.
 *
 * Mensagens de vazio (iguais nos dois modos): nenhuma aba exibida ->
 * `texts.noTabs`; aba/bloco sem campos -> `emptyText` (default
 * `texts.empty` do DynamicFields).
 */
import './dynamic-panel.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {DynamicFields} from '../dynamic-fields/dynamic-fields.js';
import {SearchModal} from '../search-modal/search-modal.js';
import {descriptionFieldOf, openLookup, lookupSearchOf} from '../../internal/record.js';

const P = 'dk-dynamic-panel';

/** Textos proprios do painel. `texts` tambem e repassado ao DynamicFields. */
const DEFAULT_TEXTS = {
    loading: 'Carregando layout...',
    loadError: 'Não foi possível carregar o layout.',
    retry: 'Tentar novamente',
    noTabs: 'Nenhuma aba configurada.',
    untitledTab: 'Dados'
};

/** Opcoes repassadas tal e qual a cada DynamicFields interno. */
const FIELD_OPTIONS = ['lookupFields', 'descriptionField', 'placeholders', 'idPrefix', 'emptyText', 'texts',
    'autocomplete', 'resolveCode', 'suggestOptions'];

/**
 * @typedef {import('../dynamic-fields/dynamic-fields.js').DynamicField & {
 *   order?: number, visible?: boolean, group?: string|null, defaultValue?: *
 * }} DynamicPanelField
 */

/**
 * @typedef {Object} DynamicPanelTab
 * @property {string} id
 * @property {string=} title
 * @property {number=} order
 * @property {boolean=} visible default true
 * @property {string=} icon nome de iconSvg do registry (`iconSvg()`)
 * @property {DynamicPanelField[]=} fields
 */

/**
 * @typedef {{tabs: DynamicPanelTab[]}|DynamicPanelTab[]} DynamicPanelLayout
 */

/**
 * @typedef {Object} DynamicPanelOptions
 * @property {DynamicPanelLayout=} layout layout pronto (tem precedencia sobre `load`)
 * @property {() => Promise<DynamicPanelLayout>=} load carregamento assincrono do layout
 * @property {'tabs'|'sections'=} mode default 'tabs'
 * @property {string=} activeTab aba inicial no modo 'tabs' (default: a primeira)
 * @property {string[]=} visibleTabs ids das abas exibidas, nesta ordem (default: todas)
 * @property {boolean=} collapsible secoes recolhiveis (default true)
 * @property {Object=} data valores; MUTADO no lugar (contrato do DynamicFields)
 * @property {string[]=} lookupFields repasse ao DynamicFields
 * @property {Object|Function=} descriptionField repasse ao DynamicFields
 * @property {Object<string, string>=} placeholders repasse ao DynamicFields
 * @property {string=} idPrefix repasse ao DynamicFields
 * @property {string=} emptyText aba/bloco sem campos (os dois modos); nunca substitui `texts.noTabs`
 * @property {Object=} texts textos do painel (loading, loadError, retry, noTabs,
 *   untitledTab) e do DynamicFields
 * @property {(id: string, tab: Object) => void=} onTabChange
 * @property {(field: string, value: *) => void=} onFieldChange
 * @property {Object<string, Function>|((field: string) => Function|null)=} lookupSearch
 *   busca do autocomplete por campo (ver DynamicFields); campos com `search`
 *   ja ganham a deles
 * @property {boolean=} autocomplete false desliga o autocomplete (repasse)
 * @property {boolean=} resolveCode repasse ao DynamicFields
 * @property {Object=} suggestOptions repasse ao DynamicFields
 * @property {(field: string, extra: {term?: string}) => void=} onLookupOpen sem isto, campo `lookup` com
 *   `search` abre a pesquisa sozinho (SearchModal)
 * @property {Object=} searchModal instancia de SearchModal (criada sob demanda)
 * @property {{get: Function, set: Function}=} searchStore onde a pesquisa em
 *   cartoes guarda os campos escolhidos (default localStorage)
 * @property {(message: string) => void=} onLookupError falha da `search` de um campo
 * @property {(layout: {tabs: Object[], fields: Object}) => void=} onLoad depois de aplicar um layout carregado por `load`
 * @property {(error: *) => void=} onLoadError
 */

/* -------------------------------------------------------------------------
 * Funcoes puras
 * ---------------------------------------------------------------------- */

/**
 * Flag vinda de backend/config: aceita boolean, 'true', 'S'/'Y' e 1.
 * @param {*} v
 * @returns {boolean}
 */
function toBool(v) {
    if (v === true || v === 1) {
        return true;
    }
    if (typeof v === 'string') {
        const s = v.trim().toLowerCase();
        return s === 'true' || s === 's' || s === 'y' || s === '1';
    }
    return false;
}

function isVisible(item) {
    return !(item.visible === false || item.visible === 'false' || item.visible === 'N' || item.visible === 0);
}

/** Ordena por `order` (estavel); quem nao tem `order` vai para o fim, na ordem original. */
function sortByOrder(items) {
    return items
        .map((item, i) => ({item, i, o: Number.isFinite(Number(item.order)) && item.order !== null && item.order !== ''
            ? Number(item.order) : Infinity}))
        .sort((a, b) => (a.o - b.o) || (a.i - b.i))
        .map((x) => x.item);
}

/**
 * Normaliza um layout (formato do FieldLayoutEditor) para exibicao: tira abas
 * e campos ocultos, ordena por `order`, normaliza as flags `required`/
 * `readOnly` e `group`. Nao muta a entrada.
 *
 * @param {DynamicPanelLayout|null|undefined} layout `{tabs}` ou o array de abas
 * @returns {{tabs: Array<DynamicPanelTab & {fields: DynamicPanelField[]}>, fields: Object<string, DynamicPanelField>}}
 *   `fields`: mapa field -> campo normalizado (todas as abas visiveis)
 */
export function normalizeLayout(layout) {
    const brutas = Array.isArray(layout) ? layout : ((layout && layout.tabs) || []);
    const fields = {};
    const tabs = sortByOrder(brutas.filter((t) => t && isVisible(t))).map((tab, i) => {
        const campos = sortByOrder((tab.fields || []).filter((f) => f && f.field != null && isVisible(f)))
            .map((f) => {
                const campo = Object.assign({}, f, {
                    label: f.label || String(f.field),
                    group: f.group == null || f.group === '' ? null : String(f.group),
                    required: toBool(f.required),
                    readOnly: toBool(f.readOnly),
                    visible: true
                });
                fields[campo.field] = campo;
                return campo;
            });
        return Object.assign({}, tab, {
            id: tab.id == null ? String(i) : String(tab.id),
            visible: true,
            fields: campos
        });
    });
    return {tabs, fields};
}

/**
 * Agrupa campos por `field.group`, na ordem em que cada grupo aparece pela
 * primeira vez. Campo sem grupo cai num grupo sem titulo (`title: null`).
 * A saida ja e o `groups` do DynamicFields.
 *
 * @param {DynamicPanelField[]} fields
 * @returns {Array<{title: string|null, fields: DynamicPanelField[]}>}
 */
export function groupFields(fields) {
    const grupos = [];
    const porChave = new Map();
    (fields || []).forEach((campo) => {
        const chave = campo.group == null ? '' : String(campo.group);
        if (!porChave.has(chave)) {
            const g = {title: chave || null, fields: []};
            porChave.set(chave, g);
            grupos.push(g);
        }
        porChave.get(chave).fields.push(campo);
    });
    return grupos;
}

/* -------------------------------------------------------------------------
 * Componente
 * ---------------------------------------------------------------------- */

export class DynamicPanel {
    /** @param {DynamicPanelOptions=} options */
    constructor(options) {
        /** @type {DynamicPanelOptions} */
        this.options = options || {};
        this._container = null;
        this._onClick = null;
        this._onKeydown = null;
        /** @type {{tabs: Object[], fields: Object}|null} layout vindo de load() */
        this._loaded = null;
        this._status = 'idle'; // idle | loading | error | ready
        this._error = null;
        this._loadToken = 0;
        this._activeTab = null;
        this._lastActiveTabOption = undefined;
        this._collapsed = new Set();
        this._children = [];
        this._ownData = {};
        this._destroyed = false;
        this._searchModal = null;
    }

    /** Campos `lookup` com `search` proprio (pesquisa aberta pelo painel). */
    _camposComPesquisa() {
        const campos = this._layout().fields || {};
        return Object.keys(campos).map((k) => campos[k])
            .filter((f) => String(f.type || '').toLowerCase() === 'lookup' && typeof f.search === 'function');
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

    /** Lupa de campo com `search`: abre o SearchModal, grava codigo + descricao em `data` e redesenha. */
    _abrirPesquisa(field, term) {
        const campo = this._camposComPesquisa().find((f) => f.field === field);
        if (!campo) {
            return false;
        }
        const data = this._data();
        openLookup(this._modal(), campo, campo, data, {field, data}, () => {
            if (typeof this.options.onFieldChange === 'function') {
                this.options.onFieldChange(field, data[field]);
            }
            this._render();
        }, (m) => {
            if (typeof this.options.onLookupError === 'function') {
                this.options.onLookupError(m);
            }
        }, {term, store: this.options.searchStore});
        return true;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        this._destroyed = false;
        if (this._container !== containerEl) {
            this._unbind();
            this._container = containerEl;
            this._bind(containerEl);
        }
        if (this.options.activeTab !== this._lastActiveTabOption) {
            this._lastActiveTabOption = this.options.activeTab;
            if (this.options.activeTab != null) {
                this._activeTab = String(this.options.activeTab);
            }
        }
        if (!this.options.layout && typeof this.options.load === 'function'
                && !this._loaded && this._status !== 'loading' && this._status !== 'error') {
            this._startLoad();
            return;
        }
        this._render();
    }

    /**
     * Recarrega: chama `load()` de novo (se houver) ou renormaliza `layout`.
     * @returns {Promise<void>}
     */
    reload() {
        if (typeof this.options.load === 'function' && !this.options.layout) {
            return this._startLoad();
        }
        this._render();
        return Promise.resolve();
    }

    _startLoad() {
        const token = ++this._loadToken;
        this._status = 'loading';
        this._error = null;
        this._render();
        let promessa;
        try {
            promessa = Promise.resolve(this.options.load());
        } catch (e) {
            promessa = Promise.reject(e);
        }
        return promessa.then((layout) => {
            if (token !== this._loadToken || this._destroyed) {
                return;
            }
            this._loaded = normalizeLayout(layout);
            this._status = 'ready';
            this._render();
            if (typeof this.options.onLoad === 'function') {
                this.options.onLoad(this._loaded);
            }
        }, (erro) => {
            if (token !== this._loadToken || this._destroyed) {
                return;
            }
            this._status = 'error';
            this._error = erro;
            this._render();
            if (typeof this.options.onLoadError === 'function') {
                this.options.onLoadError(erro);
            }
        });
    }

    /** Layout normalizado em uso (de `options.layout` ou do ultimo `load()`). */
    _layout() {
        if (this.options.layout) {
            return normalizeLayout(this.options.layout);
        }
        return this._loaded || {tabs: [], fields: {}};
    }

    /** Abas exibidas, ja filtradas/ordenadas por `visibleTabs`. */
    _shownTabs(layout) {
        const tabs = layout.tabs;
        const ids = this.options.visibleTabs;
        if (!Array.isArray(ids)) {
            return tabs;
        }
        return ids.map((id) => tabs.find((t) => t.id === String(id))).filter(Boolean);
    }

    _data() {
        return this.options.data || this._ownData;
    }

    _texts() {
        return Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
    }

    _mode() {
        return this.options.mode === 'sections' ? 'sections' : 'tabs';
    }

    _collapsible() {
        return this.options.collapsible !== false;
    }

    /** `defaultValue` do layout entra em `data` so onde o campo ainda nao tem valor. */
    _applyDefaults(fieldMap) {
        const data = this._data();
        Object.keys(fieldMap).forEach((nome) => {
            const def = fieldMap[nome].defaultValue;
            if (def != null && data[nome] === undefined) {
                data[nome] = def;
            }
        });
    }

    _render() {
        if (!this._container) {
            return;
        }
        this._destroyChildren();
        this._tabs = [];
        const t = this._texts();
        const el = this._container;

        const remoto = !this.options.layout;
        if (remoto && this._status === 'loading') {
            el.innerHTML = '<div class="' + P + '"><div class="' + P + '-state" role="status">'
                + '<span class="' + P + '-spinner" aria-hidden="true"></span>'
                + escapeHtml(t.loading) + '</div></div>';
            return;
        }
        if (remoto && this._status === 'error') {
            el.innerHTML = '<div class="' + P + '"><div class="' + P + '-state ' + P + '-state--error" role="alert">'
                + iconSvg('alert-circle', {classe: P + '-state-icon'})
                + '<span>' + escapeHtml(t.loadError) + '</span>'
                + '<button type="button" class="' + P + '-retry" data-action="retry">'
                + iconSvg('refresh-cw') + escapeHtml(t.retry) + '</button>'
                + '</div></div>';
            return;
        }

        const layout = this._layout();
        this._applyDefaults(layout.fields);
        const tabs = this._shownTabs(layout);
        this._tabs = tabs;

        if (this._mode() === 'sections') {
            this._renderSections(el, tabs, t);
        } else {
            this._renderTabs(el, tabs, t);
        }
    }

    _tabTitle(tab, t) {
        return tab.title || t.untitledTab;
    }

    _renderTabs(el, tabs, t) {
        if (!tabs.length) {
            el.innerHTML = '<div class="' + P + ' ' + P + '--tabs"><p class="' + P + '-empty">'
                + escapeHtml(t.noTabs) + '</p></div>';
            return;
        }
        if (!tabs.some((tab) => tab.id === this._activeTab)) {
            const inicial = this.options.activeTab != null && tabs.some((tab) => tab.id === String(this.options.activeTab))
                ? String(this.options.activeTab) : tabs[0].id;
            this._activeTab = inicial;
        }
        const ativa = tabs.find((tab) => tab.id === this._activeTab);

        const barra = '<div class="' + P + '-tabs" role="tablist">'
            + tabs.map((tab) => {
                const sel = tab.id === this._activeTab;
                return '<button type="button" role="tab" class="' + P + '-tab' + (sel ? ' ' + P + '-tab--active' : '') + '"'
                    + ' data-tab="' + escapeAttr(tab.id) + '" aria-selected="' + sel + '" tabindex="' + (sel ? '0' : '-1') + '">'
                    + (tab.icon ? iconSvg(tab.icon, {classe: P + '-tab-icon'}) : '')
                    + '<span>' + escapeHtml(this._tabTitle(tab, t)) + '</span></button>';
            }).join('')
            + '</div>';

        const grupos = groupFields(ativa.fields);
        let corpo;
        const unidades = [];
        if (!this._collapsible() || !grupos.length) {
            corpo = '<div class="' + P + '-fields" data-unit="0"></div>';
            unidades.push(grupos);
        } else {
            corpo = grupos.map((g, i) => {
                unidades.push([{title: null, fields: g.fields}]);
                if (!g.title) {
                    return '<div class="' + P + '-fields ' + P + '-fields--loose" data-unit="' + i + '"></div>';
                }
                return this._sectionHtml(ativa.id + '::' + g.title, g.title, null, i);
            }).join('');
        }

        el.innerHTML = '<div class="' + P + ' ' + P + '--tabs">' + barra
            + '<div class="' + P + '-body" role="tabpanel">' + corpo + '</div></div>';
        this._mountUnits(el, unidades);
    }

    /**
     * Regra unica dos dois modos: sem nenhuma aba exibida -> `texts.noTabs`;
     * aba/bloco sem campos -> `emptyText` (ou `texts.empty` do DynamicFields).
     */
    _emptyFieldsText(t) {
        return this.options.emptyText || t.empty || DynamicFields.DEFAULT_TEXTS.empty;
    }

    _renderSections(el, tabs, t) {
        if (!tabs.length) {
            el.innerHTML = '<div class="' + P + ' ' + P + '--sections"><p class="' + P + '-empty">'
                + escapeHtml(t.noTabs) + '</p></div>';
            return;
        }
        const comCampos = tabs.filter((tab) => tab.fields.length);
        if (!comCampos.length) {
            el.innerHTML = '<div class="' + P + ' ' + P + '--sections"><p class="' + P + '-empty">'
                + escapeHtml(this._emptyFieldsText(t)) + '</p></div>';
            return;
        }
        const unidades = [];
        const html = comCampos.map((tab, i) => {
            unidades.push(groupFields(tab.fields));
            return this._sectionHtml(tab.id, this._tabTitle(tab, t), tab.icon, i, tab.subtitle);
        }).join('');
        el.innerHTML = '<div class="' + P + ' ' + P + '--sections">' + html + '</div>';
        this._mountUnits(el, unidades);
    }

    _sectionHtml(key, title, icon, unit, subtitle) {
        const recolhivel = this._collapsible();
        const recolhida = recolhivel && this._collapsed.has(key);
        const k = escapeAttr(key);
        // Mesmo cabecalho dos cartoes de aba (LinkedTabs): icone ao lado do titulo, subtitulo embaixo.
        const titulo = '<span class="' + P + '-section-titles">'
            + '<span class="' + P + '-section-title">'
            + (icon ? iconSvg(icon, {classe: P + '-section-icon'}) : '')
            + '<span class="' + P + '-section-title-text">' + escapeHtml(title) + '</span></span>'
            + (subtitle ? '<span class="' + P + '-section-subtitle">' + escapeHtml(subtitle) + '</span>' : '')
            + '</span>';
        const cabecalho = recolhivel
            ? '<button type="button" class="' + P + '-section-header" data-action="toggle-section" data-section="' + k + '"'
                + ' aria-expanded="' + !recolhida + '">' + titulo
                + iconSvg('chevron-down', {classe: P + '-section-chevron'}) + '</button>'
            : '<div class="' + P + '-section-header">' + titulo + '</div>';
        return '<section class="' + P + '-section' + (recolhida ? ' ' + P + '-section--collapsed' : '') + '"'
            + ' data-section="' + k + '">' + cabecalho
            + '<div class="' + P + '-section-body ' + P + '-fields" data-unit="' + unit + '"'
            + (recolhida ? ' hidden' : '') + '></div></section>';
    }

    _mountUnits(el, unidades) {
        const o = this.options;
        const comPesquisa = this._camposComPesquisa();
        const lupas = comPesquisa.map((f) => f.field);
        const descricoes = {};
        comPesquisa.forEach((f) => {
            descricoes[f.field] = descriptionFieldOf(f);
        });
        const proprios = lookupSearchOf(comPesquisa, null, (field) => ({field, data: this._data()}));
        el.querySelectorAll('[data-unit]').forEach((host) => {
            const grupos = unidades[Number(host.getAttribute('data-unit'))] || [];
            const opts = {
                groups: grupos,
                data: this._data(),
                onFieldChange: (field, value) => {
                    if (typeof this.options.onFieldChange === 'function') {
                        this.options.onFieldChange(field, value);
                    }
                },
                onLookupOpen: (field, extra) => {
                    if (typeof this.options.onLookupOpen === 'function') {
                        this.options.onLookupOpen(field, extra || {});
                    } else {
                        this._abrirPesquisa(field, extra && extra.term);
                    }
                },
                onLookupError: (m) => {
                    if (typeof this.options.onLookupError === 'function') {
                        this.options.onLookupError(m);
                    }
                },
                // Autocomplete: `lookupSearch` do dono vence; senao a `search` do proprio campo.
                lookupSearch: (field) => {
                    const deFora = o.lookupSearch;
                    const fn = typeof deFora === 'function' ? deFora(field) : (deFora && deFora[field]);
                    if (typeof fn === 'function') {
                        return fn;
                    }
                    return proprios(field);
                }
            };
            FIELD_OPTIONS.forEach((k) => {
                if (o[k] !== undefined) {
                    opts[k] = o[k];
                }
            });
            if (lupas.length) {
                // Campos com `search` ganham a lupa e a descricao (field.descriptionField ou <campo>Description).
                opts.lookupFields = Array.from(new Set((opts.lookupFields || []).concat(lupas)));
                if (opts.descriptionField == null) {
                    opts.descriptionField = descricoes;
                } else if (typeof opts.descriptionField === 'object') {
                    opts.descriptionField = {...descricoes, ...opts.descriptionField};
                }
            }
            const filho = new DynamicFields(opts);
            filho.mount(host);
            this._children.push(filho);
        });
    }

    _bind(el) {
        this._onClick = (ev) => {
            const tab = ev.target.closest('[data-tab]');
            if (tab && el.contains(tab)) {
                this.setActiveTab(tab.getAttribute('data-tab'));
                return;
            }
            const acao = ev.target.closest('[data-action]');
            if (!acao || !el.contains(acao)) {
                return;
            }
            const tipo = acao.getAttribute('data-action');
            if (tipo === 'toggle-section') {
                this.toggleSection(acao.getAttribute('data-section'));
            } else if (tipo === 'retry') {
                this.reload();
            }
        };
        this._onKeydown = (ev) => {
            const tab = ev.target.closest('[data-tab]');
            if (!tab || (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End')) {
                return;
            }
            const ids = (this._tabs || []).map((x) => x.id);
            const atual = ids.indexOf(tab.getAttribute('data-tab'));
            if (atual < 0 || !ids.length) {
                return;
            }
            let prox;
            if (ev.key === 'Home') {
                prox = 0;
            } else if (ev.key === 'End') {
                prox = ids.length - 1;
            } else {
                prox = (atual + (ev.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
            }
            ev.preventDefault();
            this.setActiveTab(ids[prox]);
            const novo = el.querySelector('[data-tab="' + escapeSelectorValue(ids[prox]) + '"]');
            if (novo) {
                novo.focus();
            }
        };
        el.addEventListener('click', this._onClick);
        el.addEventListener('keydown', this._onKeydown);
    }

    _unbind() {
        if (this._container) {
            this._container.removeEventListener('click', this._onClick);
            this._container.removeEventListener('keydown', this._onKeydown);
        }
        this._onClick = null;
        this._onKeydown = null;
    }

    _destroyChildren() {
        this._children.forEach((c) => c.destroy());
        this._children = [];
    }

    /**
     * Troca a aba ativa (modo 'tabs'). Id inexistente e ignorado.
     * @param {string} id
     * @returns {boolean} se trocou
     */
    setActiveTab(id) {
        const chave = id == null ? null : String(id);
        const tabs = this._tabs || [];
        const tab = tabs.find((x) => x.id === chave);
        if (!tab || chave === this._activeTab) {
            return false;
        }
        this._activeTab = chave;
        this._render();
        if (typeof this.options.onTabChange === 'function') {
            this.options.onTabChange(chave, tab);
        }
        return true;
    }

    /** @returns {string|null} aba ativa (modo 'tabs') */
    getActiveTab() {
        return this._activeTab;
    }

    /** Abas exibidas no ultimo render, normalizadas. */
    getTabs() {
        return (this._tabs || []).slice();
    }

    /**
     * Aba normalizada do layout (inclusive fora de `visibleTabs`) ou null.
     * @param {string} id
     */
    getTab(id) {
        return this._layout().tabs.find((t) => t.id === String(id)) || null;
    }

    /**
     * Campos da aba agrupados por `group` (vazio se a aba nao existe).
     * @param {string} id
     */
    getGroups(id) {
        const tab = this.getTab(id);
        return groupFields(tab ? tab.fields : []);
    }

    /**
     * Recolhe/expande uma secao sem redesenhar (mantem o que foi digitado).
     * Chave: no modo 'sections', o id da aba; no modo 'tabs', `<aba>::<grupo>`.
     * @param {string} key
     * @param {boolean=} collapsed forca o estado; omitido alterna
     */
    toggleSection(key, collapsed) {
        const recolher = collapsed === undefined ? !this._collapsed.has(key) : !!collapsed;
        if (recolher) {
            this._collapsed.add(key);
        } else {
            this._collapsed.delete(key);
        }
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.' + P + '-section[data-section]').forEach((sec) => {
            if (sec.getAttribute('data-section') !== key) {
                return;
            }
            sec.classList.toggle(P + '-section--collapsed', recolher);
            const corpo = sec.querySelector('.' + P + '-section-body');
            if (corpo) {
                corpo.hidden = recolher;
            }
            const btn = sec.querySelector('[data-action="toggle-section"]');
            if (btn) {
                btn.setAttribute('aria-expanded', String(!recolher));
            }
        });
    }

    /**
     * Valores de TODOS os campos das abas exibidas: o que esta em `data`,
     * sobrescrito pelo que esta no DOM agora (inclusive digitacao ainda nao
     * commitada por `change`) dos blocos desenhados.
     * @returns {Object}
     */
    getValues() {
        const data = this._data();
        const valores = {};
        (this._tabs || []).forEach((tab) => tab.fields.forEach((f) => {
            const v = data[f.field];
            valores[f.field] = v == null ? '' : v;
        }));
        this._children.forEach((c) => Object.assign(valores, c.getValues()));
        return valores;
    }

    /** Solta listeners, os DynamicFields internos e descarta carga pendente. */
    destroy() {
        this._destroyed = true;
        this._loadToken++;
        this._destroyChildren();
        this._unbind();
        this._tabs = [];
        if (this._container) {
            this._container.innerHTML = '';
        }
        this._container = null;
    }
}

/** Escape minimo para seletor de atributo entre aspas duplas. */
function escapeSelectorValue(v) {
    return String(v).replace(/["\\]/g, '\\$&');
}

DynamicPanel.DEFAULT_TEXTS = DEFAULT_TEXTS;

export default DynamicPanel;
