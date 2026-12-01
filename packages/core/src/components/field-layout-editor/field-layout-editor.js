/**
 * field-layout-editor.js
 * ----------------------------------------------------------------------------
 * Editor de layout de campos em tela cheia: cabecalho (voltar / titulo /
 * Cancelar / Salvar), painel lateral com os campos ocultos ("Campos
 * disponiveis"), barra de abas e os campos visiveis da aba ativa como chips,
 * mais um painel de propriedades do campo selecionado.
 *
 *   const editor = new FieldLayoutEditor();
 *   editor.open({
 *       subtitle: 'Cadastro de equipamento',
 *       fieldScope: 'shared',                // ou 'perTab'
 *       load: (done) => done([{id: 'main', title: 'Principal', fields: [...]}]),
 *       save: (layout, ok, fail) => api.save(layout).then(ok, () => fail('Falha'))
 *   });
 *
 * Dois modos (`fieldScope`):
 *   - 'shared' (padrao): todas as abas dividem UM conjunto de campos (um
 *     registro, um formulario). Cada campo pertence a uma aba; o painel
 *     lateral mostra os ocultos de TODAS as abas, e o campo pode mudar de aba
 *     (arrastando para a aba ou pelo seletor "Aba" das propriedades).
 *   - 'perTab': cada aba tem o PROPRIO conjunto de campos (ex.: cada aba le
 *     de uma origem diferente). Nao existe mover campo entre abas; o painel
 *     lateral mostra so os ocultos da aba ativa.
 *
 * Generalizado a partir de duas telas do addon Sankhya (SkScreenConfigModal e
 * SkVinculoConfigModal), que eram ~90% o mesmo codigo duplicado. Mudou:
 *   - um componente so, com `fieldScope` escolhendo o comportamento;
 *   - nada de dominio: o assistente "+" que escolhia tabela/view do
 *     dicionario e coluna-chave virou um fluxo generico dirigido pelo host
 *     (`onCreateTab` + `searchSources` + `listSourceFields`, todos opcionais);
 *   - "aba nativa" (deduzida por regex no codigo/titulo) virou `removable:
 *     false` na propria aba;
 *   - propriedades do campo exibidas sao configuraveis (`properties`),
 *     inclusive propriedades proprias do host;
 *   - eventos e drag and drop por DELEGACAO no overlay, ligados uma vez (a
 *     origem religava listeners em cada chip a cada render);
 *   - tudo escapado (a origem concatenava label/titulo cru no innerHTML);
 *   - `load`/`save` aceitam callback OU Promise devolvida;
 *   - excluir aba pede confirmacao (dialogo interno, textos `removeTabConfirm*`);
 *     Escape fecha o dialogo interno aberto, mas nunca o editor.
 *
 * Chaves que o editor nao conhece (no campo ou na aba) passam INTACTAS do
 * `load` ao `save`/`getLayout()`: o host pode guardar ali a origem do dado
 * (`_source`), o tipo de valor padrao etc. e reencontra-las na saida.
 * Propriedades proprias do host sao editaveis no painel do campo
 * (`properties`) e na barra da aba (`tabProperties`), com o mesmo formato
 * `{key, label, type, options, placeholder}`.
 */
import './field-layout-editor.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const P = 'dk-field-layout-editor';

/** Propriedades de campo nativas, na ordem padrao do painel. */
export const FIELD_LAYOUT_PROPERTIES = ['label', 'group', 'tab', 'required', 'readOnly', 'defaultValue'];

const DEFAULT_TEXTS = {
    title: 'Configuração da Tela',
    back: 'Voltar',
    cancel: 'Cancelar',
    save: 'Salvar',
    saving: 'Salvando...',
    loading: 'Carregando configuração...',
    loadFailed: 'Falha ao carregar a configuração.',
    noLoad: 'Nenhuma função de carregamento configurada.',
    availableTitle: 'Campos disponíveis',
    searchPlaceholder: 'Procurar campo',
    showPicked: 'Enviar selecionados para a aba atual',
    emptyAvailable: 'Nenhum campo disponível.',
    emptyCanvas: 'Nenhum campo visível nesta aba. Arraste campos de "Campos disponíveis" para cá.',
    noTabs: 'Nenhuma aba.',
    noFieldsTab: 'Esta aba não tem campos configuráveis por aqui.',
    prevTab: 'Aba anterior',
    nextTab: 'Próxima aba',
    moveTabLeft: 'Mover aba para a esquerda',
    moveTabRight: 'Mover aba para a direita',
    addTab: 'Nova aba',
    removeTab: 'Excluir aba',
    removeTabConfirm: 'Excluir a aba "{title}"?',
    removeTabConfirmShared: 'Os campos dela voltam para "Campos disponíveis".',
    removeTabConfirmPerTab: 'Os campos configurados nela serão descartados.',
    removeTabConfirmOk: 'Excluir',
    lockedTab: 'Esta aba não pode ser excluída (apenas renomeada)',
    hiddenTabSuffix: ' (oculta)',
    fieldMoveBefore: 'Mover para antes',
    fieldMoveAfter: 'Mover para depois',
    fieldHide: 'Ocultar campo',
    fieldSelect: 'Propriedades / arraste para reordenar',
    closePanel: 'Fechar',
    propLabel: 'Nome do campo',
    propGroup: 'Agrupamento',
    propGroupPlaceholder: 'Opcional',
    propTab: 'Aba',
    propRequired: 'Campo obrigatório',
    propReadOnly: 'Campo protegido',
    propDefaultMode: 'Tipo de valor padrão',
    propDefaultNone: 'Nenhum',
    propDefaultFixed: 'Valor fixo',
    propDefaultValue: 'Valor padrão',
    tabVisible: 'Aba exibida na tela',
    tabHidden: 'Oculta: não aparece na tela',
    showTab: 'Mostrar aba',
    hideTab: 'Ocultar aba',
    changeIcon: 'Trocar ícone',
    closeIcons: 'Fechar',
    tabTitle: 'Título da aba',
    tabIcon: 'Ícone da aba',
    newTabTitle: 'Nova aba',
    sourceLabel: 'Origem dos dados',
    sourceSearchPlaceholder: 'Buscar origem...',
    sourceEmpty: 'Nenhuma origem encontrada.',
    keyFieldLabel: 'Campo de ligação',
    createWithoutSource: 'Criar aba sem origem agora (vincular depois)',
    next: 'Avançar',
    create: 'Criar aba',
    rename: 'Salvar',
    sourceRequired: 'Escolha uma origem.',
    minOneTab: 'A tela precisa de pelo menos uma aba.',
    tabLocked: 'A aba "{title}" não pode ser excluída. Você pode apenas renomeá-la (duplo clique).',
    saveFailed: 'Falha ao salvar a configuração.',
    createFailed: 'Falha ao criar a aba.'
};

/**
 * @typedef {Object} FieldLayoutField
 * @property {string} field identidade do campo (unica no layout em 'shared',
 *   unica na aba em 'perTab')
 * @property {string=} label
 * @property {number=} order base 1, so vale entre os visiveis da aba
 * @property {boolean=} visible default true
 * @property {string|null=} group agrupamento (titulo de secao)
 * @property {boolean=} required
 * @property {boolean=} readOnly
 * @property {string|null=} defaultValue null = sem valor padrao
 */

/**
 * @typedef {Object} FieldLayoutTab
 * @property {string} id
 * @property {string} title
 * @property {FieldLayoutField[]=} fields
 * @property {boolean=} visible aba exibida na tela final (default true)
 * @property {boolean=} removable false = so renomear, nunca excluir (default true)
 * @property {boolean=} hasFields false = aba sem editor de campos (default true)
 * @property {string=} icon nome de iconSvg do registry (ver `tabIcons`)
 * @property {boolean=} isNew criada localmente nesta sessao (so na saida)
 */

/**
 * @typedef {Object} FieldLayoutPropertyDef propriedade customizada do campo
 * @property {string} key chave gravada no objeto do campo
 * @property {string=} label
 * @property {'text'|'number'|'textarea'|'checkbox'|'select'=} type default
 *   'text'. 'number' grava Number (vazio = null); 'checkbox' grava boolean;
 *   os demais gravam texto
 * @property {{value: string, label?: string}[]=} options para 'select'
 * @property {string=} placeholder
 */

/**
 * @typedef {Object} FieldLayoutSource item devolvido por `searchSources`
 * @property {string} id
 * @property {string=} label
 * @property {string=} description
 */

/**
 * @typedef {Object} FieldLayoutEditorOptions
 * @property {'shared'|'perTab'=} fieldScope default 'shared'
 * @property {string=} title titulo do cabecalho
 * @property {string=} subtitle
 * @property {(done: (tabs: FieldLayoutTab[]|{tabs: FieldLayoutTab[]}, error?: string) => void) => (void|Promise<FieldLayoutTab[]|{tabs: FieldLayoutTab[]}>)} load
 *   responde por `done` OU pela Promise devolvida (rejeitar = erro; resolver
 *   `undefined` = "vou responder por done"). So a primeira resposta vale.
 * @property {(layout: {tabs: FieldLayoutTab[]}, ok: () => void, fail: (msg?: string) => void) => (void|Promise<*>)} save
 *   responde por `ok`/`fail` OU pela Promise devolvida (resolver = ok,
 *   rejeitar = fail com a mensagem do erro). So a primeira resposta vale.
 * @property {Array<string|FieldLayoutPropertyDef>=} properties propriedades
 *   exibidas no painel. Nativas: 'label', 'group', 'tab' (so em 'shared'),
 *   'required', 'readOnly', 'defaultValue'. Default: todas.
 * @property {Array<'visible'|'icon'|FieldLayoutPropertyDef>=} tabProperties barra
 *   de propriedades da aba. Default: ['visible', 'icon'] em 'perTab', [] em
 *   'shared'. 'icon' so aparece com `tabIcons`. Objetos `{key, label, type,
 *   options, placeholder}` viram controles editaveis gravados em `tab[key]`
 *   (ex.: `{key: 'readOnly', label: 'Somente leitura', type: 'checkbox'}`).
 * @property {string[]=} tabIcons nomes de iconSvg (registry) oferecidos na galeria
 * @property {boolean=} allowAddTab default true ("+" ainda depende do modo, ver abaixo)
 * @property {boolean=} allowRemoveTab default true
 * @property {boolean=} allowRenameTab default true
 * @property {boolean=} allowReorderTabs default true
 * @property {(data: {title: string, icon?: string, source?: FieldLayoutSource|null, keyField?: string|null},
 *   ok: (tab?: FieldLayoutTab) => void, fail: (msg?: string) => void) => void=} onCreateTab
 *   com ele, "+" abre o assistente e o HOST cria a aba. ok(tab) insere a aba
 *   devolvida; ok() sem aba recarrega tudo por `load` (descarta edicoes nao
 *   salvas). Sem ele: em 'shared' o "+" cria uma aba vazia localmente; em
 *   'perTab' o "+" some.
 * @property {(term: string, done: (items: FieldLayoutSource[]) => void) => (void|Promise<FieldLayoutSource[]>)=} searchSources
 *   passo "origem" do assistente (some sem ele)
 * @property {(source: FieldLayoutSource, done: (items: {field: string, label?: string}[]) => void) => (void|Promise<Array>)=} listSourceFields
 *   passo "campo de ligacao" do assistente (some sem ele)
 * @property {string=} defaultKeyField campo pre-selecionado no passo de ligacao
 * @property {boolean=} allowCreateWithoutSource oferece criar a aba sem origem
 * @property {(message: string) => void=} onError falha de salvar/criar aba
 * @property {() => void=} onClose
 * @property {Object<string, string>=} texts sobrescreve textos exibidos
 */

let sequencia = 0;

/** Controle de texto livre (grava a cada tecla). */
function ehDigitavel(el) {
    return el.type === 'text' || el.type === 'number' || el.tagName === 'TEXTAREA';
}

/** Valor de um controle de propriedade: number vira Number (vazio = null). */
function valorDigitado(el) {
    if (el.type === 'number') {
        if (el.value === '') {
            return null;
        }
        const n = Number(el.value);
        return Number.isFinite(n) ? n : null;
    }
    return el.value;
}

function normalizarBusca(texto) {
    return String(texto || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .trim();
}

/** Texto de um erro rejeitado (Error, string ou nada). */
function mensagemDeErro(erro) {
    if (erro == null) {
        return '';
    }
    if (typeof erro === 'string') {
        return erro;
    }
    return erro.message ? String(erro.message) : '';
}

function porOrdem(a, b) {
    return (a.order || 0) - (b.order || 0);
}

export class FieldLayoutEditor {
    constructor() {
        /** @type {FieldLayoutEditorOptions} */
        this.options = {};
        this._root = null;
        this._resetState();
    }

    _resetState() {
        /** @type {FieldLayoutTab[]} */
        this._tabs = [];
        this._mode = 'shared';
        this._texts = DEFAULT_TEXTS;
        this._activeTabId = null;
        /** @type {{tab: string, field: string}|null} */
        this._selected = null;
        /** @type {Object<string, boolean>} chave "tab\u0000field" -> marcado no painel lateral */
        this._picked = {};
        this._search = '';
        this._error = '';
        this._loading = false;
        this._loadError = '';
        this._saving = false;
        this._iconPickerOpen = false;
        this._dialog = null;
        this._drag = null;
        this._loadToken = 0;
    }

    /* ------------------------------------------------------ ciclo de vida */

    /** @param {FieldLayoutEditorOptions} options */
    open(options) {
        if (!temDom()) {
            return;
        }
        this._teardown();
        this._resetState();
        this.options = options || {};
        this._mode = this.options.fieldScope === 'perTab' || this.options.fieldScope === 'mixed'
            ? this.options.fieldScope : 'shared';
        this._texts = Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
        this._buildShell();
        this._load();
    }

    close() {
        const estavaAberto = !!this._root;
        this._teardown();
        if (estavaAberto && typeof this.options.onClose === 'function') {
            this.options.onClose();
        }
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this._root;
    }

    destroy() {
        this.close();
        this._resetState();
        this.options = {};
    }

    /**
     * Retrato do layout como seria salvo agora (mesmo formato de `save`).
     * @returns {{tabs: FieldLayoutTab[]}}
     */
    getLayout() {
        return {
            tabs: this._tabs.map((tab, i) => {
                const visiveis = tab.fields.filter((f) => f.visible).sort(porOrdem);
                const ocultos = tab.fields.filter((f) => !f.visible);
                return Object.assign({}, tab, {
                    order: i + 1,
                    fields: visiveis.concat(ocultos).map((f) => Object.assign({}, f, {
                        defaultValue: f.defaultValue == null || f.defaultValue === ''
                            ? null
                            : String(f.defaultValue)
                    }))
                });
            })
        };
    }

    _teardown() {
        if (this._root && this._root.parentElement) {
            this._root.parentElement.removeChild(this._root);
        }
        this._root = null;
        this._loadToken += 1;
    }

    /* --------------------------------------------------------- carregar */

    _load() {
        const load = this.options.load;
        this._loading = true;
        this._loadError = '';
        this._render();

        if (typeof load !== 'function') {
            this._loading = false;
            this._loadError = this._texts.noLoad;
            this._render();
            return;
        }

        const token = ++this._loadToken;
        let respondeu = false;
        const responder = (data, erro) => {
            if (respondeu || token !== this._loadToken || !this._root) {
                return;
            }
            respondeu = true;
            this._loading = false;
            if (erro) {
                this._loadError = String(erro);
                this._render();
                return;
            }
            const lista = Array.isArray(data) ? data : ((data && data.tabs) || []);
            const ativaAntes = this._activeTabId;
            this._tabs = lista.map((t) => this._normalizeTab(t));
            this._activeTabId = this._tab(ativaAntes)
                ? ativaAntes
                : (this._tabs.length ? this._tabs[0].id : null);
            this._selected = null;
            this._picked = {};
            this._render();
        };
        const ret = load(responder);
        if (ret && typeof ret.then === 'function') {
            ret.then((data) => {
                if (data !== undefined) {
                    responder(data);
                }
            }, (erro) => responder(null, mensagemDeErro(erro) || this._texts.loadFailed));
        }
    }

    _normalizeTab(t) {
        const origem = t || {};
        const tab = Object.assign({}, origem);
        tab.id = origem.id != null && origem.id !== '' ? String(origem.id) : this._newTabId();
        tab.title = origem.title != null ? String(origem.title) : tab.id;
        tab.visible = origem.visible !== false;
        tab.removable = origem.removable !== false;
        tab.hasFields = origem.hasFields !== false;
        tab.fields = (origem.fields || []).map((f) => Object.assign({}, f, {
            field: String(f.field),
            label: f.label != null ? String(f.label) : '',
            order: Number(f.order) || 0,
            visible: f.visible !== false,
            group: f.group ? String(f.group) : null,
            required: !!f.required,
            readOnly: !!f.readOnly,
            defaultValue: f.defaultValue == null ? null : String(f.defaultValue)
        }));
        this._renumber(tab);
        return tab;
    }

    _newTabId() {
        let id;
        do {
            sequencia += 1;
            id = 'new-tab-' + sequencia;
        } while (this._tab(id));
        return id;
    }

    /* --------------------------------------------------- dados derivados */

    _tab(id) {
        if (id == null) {
            return null;
        }
        return this._tabs.find((t) => t.id === String(id)) || null;
    }

    _activeTab() {
        return this._tab(this._activeTabId);
    }

    _activeIndex() {
        return this._tabs.findIndex((t) => t.id === this._activeTabId);
    }

    _field(tab, key) {
        return tab ? tab.fields.find((f) => f.field === String(key)) || null : null;
    }

    _visible(tab) {
        return tab.fields.filter((f) => f.visible).sort(porOrdem);
    }

    _renumber(tab) {
        this._visible(tab).forEach((f, i) => { f.order = i + 1; });
    }

    _pickKey(tabId, field) {
        return tabId + '\u0000' + field;
    }

    /**
     * A aba divide os campos com as outras? 'shared': todas; 'perTab': nenhuma;
     * 'mixed': so as abas com `sharedFields: true` (ex.: secoes do formulario),
     * as demais tem os proprios campos (ex.: abas de vinculo).
     */
    _shared(tab) {
        if (!tab) {
            return false;
        }
        return this._mode === 'shared' || (this._mode === 'mixed' && tab.sharedFields === true);
    }

    /** Campo pode ir da aba `a` para a aba `b`? (mesma aba, ou as duas compartilham campos) */
    _canTransfer(a, b) {
        return !!a && !!b && (a === b || (this._shared(a) && this._shared(b)));
    }

    /** Abas que trocam campos com `tab` (ela inclusa), so as que tem campos. */
    _scopeTabs(tab) {
        if (!tab || !tab.hasFields) {
            return [];
        }
        return this._shared(tab) ? this._tabs.filter((t) => t.hasFields && this._shared(t)) : [tab];
    }

    /** Ocultos exibidos no painel lateral: das abas que compartilham campos com a ativa ('shared'), ou so da ativa ('perTab'). */
    _available() {
        const termo = normalizarBusca(this._search);
        const abas = this._mode === 'shared'
            ? this._tabs.filter((t) => t.hasFields)
            : this._scopeTabs(this._activeTab());
        const itens = [];
        abas.forEach((tab) => {
            tab.fields.forEach((f) => {
                if (!f.visible && (!termo || normalizarBusca(f.label || f.field).indexOf(termo) !== -1)) {
                    itens.push({tab, field: f});
                }
            });
        });
        return itens;
    }

    _properties() {
        const lista = Array.isArray(this.options.properties) ? this.options.properties : FIELD_LAYOUT_PROPERTIES;
        return lista
            .map((p) => (typeof p === 'string' ? {key: p} : p))
            .filter((p) => p && p.key)
            .filter((p) => p.key !== 'tab' || this._shared(this._activeTab()));
    }

    _tabProperties() {
        const padrao = this._mode === 'shared' ? [] : ['visible', 'icon'];
        const lista = Array.isArray(this.options.tabProperties) ? this.options.tabProperties : padrao;
        return lista.filter((p) => p === 'visible' || (p === 'icon' && this._tabIcons().length)
            || (p && typeof p === 'object' && p.key));
    }

    _tabIcons() {
        return (this.options.tabIcons || []).filter((nome) => !!iconSvg(nome));
    }

    _canAddTab() {
        if (this.options.allowAddTab === false) {
            return false;
        }
        return typeof this.options.onCreateTab === 'function' || this._mode === 'shared';
    }

    /* ------------------------------------------------ operacoes de campo */

    /**
     * Torna o campo visivel na aba de destino, no FIM da ordem. Em 'shared' o
     * campo muda de aba se pertencer a outra; em 'perTab' so vale na propria.
     * @returns {boolean} mudou algo
     */
    _showField(srcTabId, key, targetTabId) {
        const origem = this._tab(srcTabId);
        const destino = this._tab(targetTabId);
        const campo = this._field(origem, key);
        if (!campo || !destino || !destino.hasFields) {
            return false;
        }
        delete this._picked[this._pickKey(origem.id, campo.field)];
        if (origem !== destino) {
            if (!this._canTransfer(origem, destino)) {
                return false;
            }
            origem.fields.splice(origem.fields.indexOf(campo), 1);
            destino.fields.push(campo);
            this._renumber(origem);
            if (this._selected && this._selected.tab === origem.id && this._selected.field === campo.field) {
                this._selected = null;
            }
        } else if (campo.visible) {
            return false;
        }
        const maior = this._visible(destino).reduce((acc, f) => Math.max(acc, f.order || 0), 0);
        campo.visible = true;
        campo.order = maior + 1;
        this._renumber(destino);
        return true;
    }

    _hideField(tabId, key) {
        const tab = this._tab(tabId);
        const campo = this._field(tab, key);
        if (!campo || !campo.visible) {
            return false;
        }
        campo.visible = false;
        this._renumber(tab);
        if (this._selected && this._selected.tab === tab.id && this._selected.field === campo.field) {
            this._selected = null;
        }
        return true;
    }

    /** Troca de lugar com o vizinho entre os VISIVEIS (oculto no meio nao conta). */
    _moveField(tabId, key, delta) {
        const tab = this._tab(tabId);
        if (!tab) {
            return false;
        }
        const lista = this._visible(tab);
        const de = lista.findIndex((f) => f.field === String(key));
        const para = de + delta;
        if (de === -1 || para < 0 || para >= lista.length) {
            return false;
        }
        [lista[de], lista[para]] = [lista[para], lista[de]];
        lista.forEach((f, i) => { f.order = i + 1; });
        return true;
    }

    /** Solta um campo antes/depois de outro chip - trazendo-o para a aba antes, se preciso. */
    _dropOnField(payload, targetTabId, targetKey, before) {
        const destino = this._tab(targetTabId);
        if (!destino) {
            return false;
        }
        const ja = payload.tab === destino.id && this._field(destino, payload.field);
        if (!ja || !ja.visible) {
            if (!this._showField(payload.tab, payload.field, destino.id)) {
                return false;
            }
        }
        const lista = this._visible(destino);
        const de = lista.findIndex((f) => f.field === String(payload.field));
        let para = lista.findIndex((f) => f.field === String(targetKey));
        if (de === -1 || para === -1 || de === para) {
            return true;
        }
        const movido = lista.splice(de, 1)[0];
        if (de < para) {
            para -= 1;
        }
        const pos = Math.max(0, Math.min(before ? para : para + 1, lista.length));
        lista.splice(pos, 0, movido);
        lista.forEach((f, i) => { f.order = i + 1; });
        return true;
    }

    /** Seletor "Aba" das propriedades ('shared'): muda de aba mantendo a visibilidade. */
    _moveFieldToTab(tabId, key, targetTabId) {
        const origem = this._tab(tabId);
        const destino = this._tab(targetTabId);
        const campo = this._field(origem, key);
        if (!campo || !destino || origem === destino || !destino.hasFields || !this._canTransfer(origem, destino)) {
            return false;
        }
        origem.fields.splice(origem.fields.indexOf(campo), 1);
        campo.order = this._visible(destino).reduce((acc, f) => Math.max(acc, f.order || 0), 0) + 1;
        destino.fields.push(campo);
        this._renumber(origem);
        this._renumber(destino);
        this._selected = null;
        return true;
    }

    _updateField(tabId, key, patch) {
        const campo = this._field(this._tab(tabId), key);
        if (campo) {
            Object.assign(campo, patch);
        }
        return !!campo;
    }

    /* -------------------------------------------------- operacoes de aba */

    _selectTab(id) {
        if (!this._tab(id) || id === this._activeTabId) {
            return false;
        }
        this._activeTabId = String(id);
        this._selected = null;
        this._iconPickerOpen = false;
        return true;
    }

    _navigateTab(delta) {
        const alvo = this._tabs[this._activeIndex() + delta];
        return this._activeIndex() !== -1 && !!alvo && this._selectTab(alvo.id);
    }

    _moveTab(delta) {
        const i = this._activeIndex();
        const j = i + delta;
        if (i === -1 || j < 0 || j >= this._tabs.length) {
            return false;
        }
        [this._tabs[i], this._tabs[j]] = [this._tabs[j], this._tabs[i]];
        return true;
    }

    _reorderTab(dragId, targetId, before) {
        const de = this._tabs.findIndex((t) => t.id === dragId);
        let para = this._tabs.findIndex((t) => t.id === targetId);
        if (de === -1 || para === -1 || de === para) {
            return false;
        }
        const movida = this._tabs.splice(de, 1)[0];
        if (de < para) {
            para -= 1;
        }
        this._tabs.splice(Math.max(0, Math.min(before ? para : para + 1, this._tabs.length)), 0, movida);
        return true;
    }

    /**
     * Exclui a aba ativa. Em 'shared' os campos dela voltam para "Campos
     * disponiveis" (ocultos na primeira aba restante); em 'perTab' vao junto.
     */
    _removeActiveTab() {
        const tab = this._activeTab();
        if (!tab) {
            return false;
        }
        if (!tab.removable) {
            this._error = this._texts.tabLocked.replace('{title}', tab.title || tab.id);
            return true;
        }
        if (this._tabs.length <= 1) {
            this._error = this._texts.minOneTab;
            return true;
        }
        const restantes = this._tabs.filter((t) => t !== tab);
        if (this._shared(tab) && tab.fields.length) {
            const destino = this._mode === 'shared'
                ? restantes.find((t) => t.hasFields) || restantes[0]
                : restantes.find((t) => t.hasFields && this._shared(t));
            if (!destino) {
                // 'mixed': a ultima aba que compartilha campos nao some (os campos iriam junto).
                this._error = this._texts.minOneTab;
                return true;
            }
            tab.fields.forEach((f) => {
                f.visible = false;
                destino.fields.push(f);
            });
            tab.fields = [];
        }
        Object.keys(this._picked).forEach((k) => {
            if (k.indexOf(tab.id + '\u0000') === 0) {
                delete this._picked[k];
            }
        });
        this._tabs = restantes;
        this._activeTabId = restantes[0].id;
        this._selected = null;
        this._error = '';
        return true;
    }

    /**
     * "Excluir aba" pede confirmacao antes. Aba travada ou ultima aba nao
     * chegam a perguntar: o erro aparece direto.
     */
    _askRemoveActiveTab() {
        const tab = this._activeTab();
        if (!tab) {
            return false;
        }
        if (!tab.removable || this._tabs.length <= 1) {
            return this._removeActiveTab();
        }
        this._dialog = {mode: 'remove', step: 'confirm', tabId: tab.id, title: tab.title, error: ''};
        this._renderDialog();
        return false;
    }

    _addLocalTab(title, icon) {
        const tab = this._normalizeTab({id: this._newTabId(), title, fields: []});
        tab.isNew = true;
        if (icon) {
            tab.icon = icon;
        }
        this._tabs.push(tab);
        this._activeTabId = tab.id;
        this._selected = null;
        return tab;
    }

    /* ------------------------------------------------------------- shell */

    _buildShell() {
        const t = this._texts;
        const root = document.createElement('div');
        root.className = P;
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('data-scope', this._mode);
        const subtitulo = this.options.subtitle
            ? '<span class="' + P + '-subtitle">' + escapeHtml(this.options.subtitle) + '</span>'
            : '';
        root.innerHTML = '' +
            '<div class="' + P + '-page">' +
                '<header class="' + P + '-header">' +
                    '<div class="' + P + '-header-left">' +
                        this._iconButton('close', 'chevron-left', t.back, P + '-back') +
                        '<div class="' + P + '-titles">' +
                            '<h2>' + escapeHtml(this.options.title || t.title) + '</h2>' + subtitulo +
                        '</div>' +
                    '</div>' +
                    '<div class="' + P + '-header-actions">' +
                        '<button type="button" class="' + P + '-btn" data-action="cancel">' + escapeHtml(t.cancel) + '</button>' +
                        '<button type="button" class="' + P + '-btn ' + P + '-btn--primary" data-action="save">'
                            + escapeHtml(t.save) + '</button>' +
                    '</div>' +
                '</header>' +
                '<div class="' + P + '-body">' +
                    '<aside class="' + P + '-sidebar dk-scrollbar" data-drop="sidebar">' +
                        '<div class="' + P + '-sidebar-head">' +
                            '<h3>' + escapeHtml(t.availableTitle) + '</h3>' +
                            this._iconButton('show-picked', 'chevrons-right', t.showPicked, P + '-icon-btn') +
                        '</div>' +
                        '<label class="' + P + '-search">' +
                            iconSvg('search') +
                            '<input type="text" data-role="search" placeholder="' + escapeAttr(t.searchPlaceholder) + '" '
                                + 'aria-label="' + escapeAttr(t.searchPlaceholder) + '">' +
                        '</label>' +
                        '<div class="' + P + '-sidebar-list" data-region="available"></div>' +
                    '</aside>' +
                    '<main class="' + P + '-main">' +
                        '<div class="' + P + '-tabs-row">' +
                            this._iconButton('prev-tab', 'chevron-left', t.prevTab, P + '-icon-btn') +
                            '<div class="' + P + '-tabs" role="tablist" data-region="tabs"></div>' +
                            this._iconButton('next-tab', 'chevron-right', t.nextTab, P + '-icon-btn') +
                            '<div class="' + P + '-tabs-actions" data-region="tab-actions"></div>' +
                        '</div>' +
                        '<div class="' + P + '-canvas dk-scrollbar" data-drop="canvas" data-region="canvas"></div>' +
                    '</main>' +
                '</div>' +
                '<div class="' + P + '-panel" data-region="panel" hidden></div>' +
                '<div class="' + P + '-error" data-region="error" role="alert"></div>' +
            '</div>' +
            '<div class="' + P + '-dialog-backdrop" data-region="dialog" hidden></div>';

        document.body.appendChild(root);
        this._root = root;
        this._wire(root);
    }

    _iconButton(action, nomeIcone, titulo, classe, extra) {
        return '<button type="button" class="' + classe + '" data-action="' + action + '"'
            + (extra || '')
            + ' data-dk-tooltip="' + escapeAttr(titulo) + '" aria-label="' + escapeAttr(titulo) + '">'
            + iconSvg(nomeIcone) + '</button>';
    }

    _region(nome) {
        return this._root ? this._root.querySelector('[data-region="' + nome + '"]') : null;
    }

    /* ------------------------------------------------------------ render */

    _render() {
        if (!this._root) {
            return;
        }
        this._renderHeader();
        this._renderTabs();
        this._renderCanvas();
        this._renderAvailable();
        this._renderPanel();
        this._renderError();
        this._renderDialog();
    }

    _renderHeader() {
        const salvar = this._root.querySelector('[data-action="save"]');
        salvar.disabled = this._saving || this._loading || !!this._loadError;
        salvar.textContent = this._saving ? this._texts.saving : this._texts.save;
    }

    _renderError() {
        const el = this._region('error');
        el.textContent = this._error || '';
        el.hidden = !this._error;
    }

    _renderTabs() {
        const t = this._texts;
        const reordenar = this.options.allowReorderTabs !== false;
        this._region('tabs').innerHTML = this._tabs.map((tab) => {
            const ativa = tab.id === this._activeTabId;
            const classes = [P + '-tab'];
            if (ativa) {
                classes.push(P + '-tab--active');
            }
            if (!tab.removable) {
                classes.push(P + '-tab--locked');
            }
            if (!tab.visible) {
                classes.push(P + '-tab--hidden');
            }
            return '<button type="button" class="' + classes.join(' ') + '" role="tab" '
                + 'aria-selected="' + ativa + '" data-action="select-tab" data-drop="tab" '
                + 'data-tab="' + escapeAttr(tab.id) + '"'
                + (reordenar ? ' draggable="true" data-drag="tab"' : '') + '>'
                + (tab.icon ? iconSvg(tab.icon) : '')
                + '<span class="' + P + '-tab-title">' + escapeHtml(tab.title) + '</span>'
                + (tab.visible ? '' : '<span class="' + P + '-tab-suffix">' + escapeHtml(t.hiddenTabSuffix) + '</span>')
                + '</button>';
        }).join('');

        const i = this._activeIndex();
        const n = this._tabs.length;
        const prev = this._root.querySelector('[data-action="prev-tab"]');
        const next = this._root.querySelector('[data-action="next-tab"]');
        prev.disabled = i <= 0;
        next.disabled = i === -1 || i >= n - 1;

        const ativa = this._activeTab();
        let acoes = '';
        if (reordenar) {
            acoes += this._iconButton('move-tab-left', 'arrow-left', t.moveTabLeft, P + '-icon-btn',
                i <= 0 ? ' disabled' : '');
            acoes += this._iconButton('move-tab-right', 'arrow-right', t.moveTabRight, P + '-icon-btn',
                i === -1 || i >= n - 1 ? ' disabled' : '');
        }
        if (this._canAddTab() && !this._loading && !this._loadError) {
            acoes += this._iconButton('add-tab', 'plus', t.addTab, P + '-icon-btn');
        }
        if (this.options.allowRemoveTab !== false && ativa) {
            const travada = !ativa.removable;
            acoes += this._iconButton('remove-tab', 'trash-2', travada ? t.lockedTab : t.removeTab,
                P + '-icon-btn', travada || n <= 1 ? ' aria-disabled="true"' : '');
        }
        this._region('tab-actions').innerHTML = acoes;

        const ativaEl = this._region('tabs').querySelector('.' + P + '-tab--active');
        if (ativaEl && typeof ativaEl.scrollIntoView === 'function') {
            ativaEl.scrollIntoView({inline: 'nearest', block: 'nearest'});
        }
    }

    _renderCanvas() {
        const el = this._region('canvas');
        const t = this._texts;
        if (this._loading) {
            el.innerHTML = '<div class="' + P + '-state">' + escapeHtml(t.loading) + '</div>';
            return;
        }
        if (this._loadError) {
            el.innerHTML = '<div class="' + P + '-state ' + P + '-state--error">' + escapeHtml(this._loadError) + '</div>';
            return;
        }
        const tab = this._activeTab();
        if (!tab) {
            el.innerHTML = '<div class="' + P + '-state">' + escapeHtml(t.noTabs) + '</div>';
            return;
        }

        let html = this._tabBarHtml(tab);
        if (!tab.hasFields) {
            el.innerHTML = html + '<p class="' + P + '-empty">' + escapeHtml(t.noFieldsTab) + '</p>';
            return;
        }

        const grupos = [];
        const porChave = {};
        this._visible(tab).forEach((f) => {
            const chave = f.group || '';
            if (!porChave[chave]) {
                porChave[chave] = {title: f.group, fields: []};
                grupos.push(porChave[chave]);
            }
            porChave[chave].fields.push(f);
        });

        if (!grupos.length) {
            html += '<p class="' + P + '-empty">' + escapeHtml(t.emptyCanvas) + '</p>';
        } else {
            html += '<div class="' + P + '-groups">' + grupos.map((g) => '' +
                '<section class="' + P + '-group">' +
                    (g.title ? '<div class="' + P + '-group-title">' + escapeHtml(g.title) + '</div>' : '') +
                    '<div class="' + P + '-group-fields">' + g.fields.map((f) => this._chipHtml(tab, f)).join('') + '</div>' +
                '</section>').join('') + '</div>';
        }
        el.innerHTML = html;
    }

    _tabBarHtml(tab) {
        const todas = this._tabProperties();
        if (!todas.length) {
            return '';
        }
        const props = todas.filter((p) => typeof p === 'string');
        const custom = todas.filter((p) => typeof p === 'object');
        const t = this._texts;
        const acoes = [];
        if (props.indexOf('visible') !== -1) {
            acoes.push('<button type="button" class="' + P + '-btn" data-action="toggle-tab-visible">'
                + escapeHtml(tab.visible ? t.hideTab : t.showTab) + '</button>');
        }
        const comIcone = props.indexOf('icon') !== -1;
        if (comIcone) {
            acoes.push('<button type="button" class="' + P + '-btn" data-action="toggle-icon-picker" '
                + 'aria-expanded="' + this._iconPickerOpen + '">'
                + escapeHtml(this._iconPickerOpen ? t.closeIcons : t.changeIcon) + '</button>');
        }
        return '' +
            '<div class="' + P + '-tab-bar">' +
                '<div class="' + P + '-tab-bar-info">' +
                    (comIcone ? '<span class="' + P + '-tab-bar-icon">' + iconSvg(tab.icon || this._tabIcons()[0]) + '</span>' : '') +
                    '<div class="' + P + '-tab-bar-texts">' +
                        '<strong>' + escapeHtml(tab.title) + '</strong>' +
                        '<span>' + escapeHtml(tab.visible ? t.tabVisible : t.tabHidden) + '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="' + P + '-tab-bar-actions">' + acoes.join('') + '</div>' +
                (custom.length
                    ? '<div class="' + P + '-tab-bar-props">'
                        + custom.map((def) => this._controlHtml(def, tab[def.key], 'data-tab-prop')).join('')
                        + '</div>'
                    : '') +
            '</div>' +
            (comIcone && this._iconPickerOpen
                ? '<div class="' + P + '-icon-gallery">' + this._galleryHtml(tab.icon, 'set-tab-icon') + '</div>'
                : '');
    }

    _galleryHtml(atual, action) {
        const icones = this._tabIcons();
        const selecionado = atual || icones[0];
        return icones.map((nome) => '<button type="button" class="' + P + '-icon-option'
            + (nome === selecionado ? ' ' + P + '-icon-option--selected' : '') + '" data-action="' + action + '" '
            + 'data-icon="' + escapeAttr(nome) + '" aria-pressed="' + (nome === selecionado) + '" '
            + 'data-dk-tooltip="' + escapeAttr(nome) + '" aria-label="' + escapeAttr(nome) + '">'
            + iconSvg(nome) + '</button>').join('');
    }

    _chipClass(f) {
        if (f.readOnly) {
            return P + '-chip--readonly';
        }
        if (f.required) {
            return P + '-chip--required';
        }
        return P + '-chip--normal';
    }

    _chipHtml(tab, f) {
        const t = this._texts;
        const sel = !!this._selected && this._selected.tab === tab.id && this._selected.field === f.field;
        const attrs = 'data-tab="' + escapeAttr(tab.id) + '" data-field="' + escapeAttr(f.field) + '"';
        return '' +
            '<div class="' + P + '-chip-wrap' + (sel ? ' ' + P + '-chip-wrap--selected' : '') + '" '
                + attrs + ' data-drop="field" data-drag="field" draggable="true">' +
                '<button type="button" class="' + P + '-chip ' + this._chipClass(f) + '" data-action="select-field" '
                    + 'aria-pressed="' + sel + '" data-dk-tooltip="' + escapeAttr(t.fieldSelect) + '">' +
                    '<span class="' + P + '-chip-label">' + escapeHtml(f.label || f.field) + '</span>' +
                    (this._shared(tab) && this._mode === 'shared'
                        ? '<span class="' + P + '-chip-meta">' + escapeHtml(tab.title) + '</span>'
                        : '') +
                '</button>' +
                '<div class="' + P + '-chip-actions">' +
                    this._iconButton('field-before', 'chevron-left', t.fieldMoveBefore, '') +
                    this._iconButton('field-after', 'chevron-right', t.fieldMoveAfter, '') +
                    this._iconButton('field-hide', 'eye-off', t.fieldHide, '') +
                '</div>' +
            '</div>';
    }

    _renderAvailable() {
        const el = this._region('available');
        const t = this._texts;
        const ativa = this._activeTab();
        const itens = this._loading || this._loadError ? [] : this._available();
        if (!itens.length) {
            const msg = this._mode !== 'shared' && ativa && !ativa.hasFields ? t.noFieldsTab : t.emptyAvailable;
            el.innerHTML = '<p class="' + P + '-empty">' + escapeHtml(msg) + '</p>';
        } else {
            el.innerHTML = itens.map(({tab, field: f}) => {
                const marcado = !!this._picked[this._pickKey(tab.id, f.field)];
                return '<button type="button" class="' + P + '-chip ' + this._chipClass(f)
                    + (marcado ? ' ' + P + '-chip--picked' : '') + '" data-action="pick-field" '
                    + 'data-tab="' + escapeAttr(tab.id) + '" data-field="' + escapeAttr(f.field) + '" '
                    + 'data-drag="field" draggable="true" aria-pressed="' + marcado + '">'
                    + '<span class="' + P + '-chip-label">' + escapeHtml(f.label || f.field) + '</span>'
                    + (this._shared(tab) && this._scopeTabs(tab).length > 1
                        ? '<span class="' + P + '-chip-meta">' + escapeHtml(tab.title) + '</span>'
                        : '')
                    + '</button>';
            }).join('');
        }
        const botao = this._root.querySelector('[data-action="show-picked"]');
        botao.disabled = !Object.keys(this._picked).some((k) => this._picked[k]) || !ativa || !ativa.hasFields;
    }

    _selectedField() {
        if (!this._selected || this._selected.tab !== this._activeTabId) {
            return null;
        }
        const campo = this._field(this._activeTab(), this._selected.field);
        return campo && campo.visible ? campo : null;
    }

    _renderPanel() {
        const el = this._region('panel');
        const campo = this._selectedField();
        if (!campo) {
            el.hidden = true;
            el.innerHTML = '';
            return;
        }
        const t = this._texts;
        const linhas = this._properties().map((prop) => this._propertyHtml(prop, campo)).filter(Boolean);
        el.hidden = false;
        el.innerHTML = '' +
            this._iconButton('close-panel', 'x', t.closePanel, P + '-panel-close') +
            '<div class="' + P + '-panel-title">' + escapeHtml(campo.label || campo.field)
                + ' <code>' + escapeHtml(campo.field) + '</code></div>' +
            '<div class="' + P + '-panel-rows">' + linhas.join('') + '</div>';
    }

    _row(label, controle, extra) {
        return '<label class="' + P + '-prop"' + (extra || '') + '>'
            + '<span class="' + P + '-prop-label">' + escapeHtml(label) + '</span>' + controle + '</label>';
    }

    _check(prop, label, marcado) {
        return '<label class="' + P + '-prop ' + P + '-prop--check">'
            + '<input type="checkbox" class="dk-checkbox" data-prop="' + escapeAttr(prop) + '"' + (marcado ? ' checked' : '') + '>'
            + '<span>' + escapeHtml(label) + '</span></label>';
    }

    _propertyHtml(prop, campo) {
        const t = this._texts;
        const input = (key, valor, placeholder) => '<input type="text" class="dk-form-input" data-prop="' + escapeAttr(key) + '" '
            + 'value="' + escapeAttr(valor == null ? '' : valor) + '"'
            + (placeholder ? ' placeholder="' + escapeAttr(placeholder) + '"' : '') + '>';

        switch (prop.key) {
        case 'label':
            return this._row(prop.label || t.propLabel, input('label', campo.label));
        case 'group':
            return this._row(prop.label || t.propGroup, input('group', campo.group, prop.placeholder || t.propGroupPlaceholder));
        case 'tab': {
            const destinos = this._scopeTabs(this._activeTab());
            if (destinos.length < 2) {
                return '';
            }
            const opcoes = destinos.map((x) => '<option value="' + escapeAttr(x.id) + '"'
                + (x.id === this._activeTabId ? ' selected' : '') + '>' + escapeHtml(x.title) + '</option>').join('');
            return this._row(prop.label || t.propTab, '<select class="dk-form-input" data-prop="tab">' + opcoes + '</select>');
        }
        case 'required':
            return this._check('required', prop.label || t.propRequired, campo.required);
        case 'readOnly':
            return this._check('readOnly', prop.label || t.propReadOnly, campo.readOnly);
        case 'defaultValue': {
            const fixo = campo.defaultValue != null;
            return this._row(t.propDefaultMode, '<select class="dk-form-input" data-prop="defaultValueMode">'
                    + '<option value="none"' + (fixo ? '' : ' selected') + '>' + escapeHtml(t.propDefaultNone) + '</option>'
                    + '<option value="fixed"' + (fixo ? ' selected' : '') + '>' + escapeHtml(t.propDefaultFixed) + '</option>'
                    + '</select>')
                + this._row(prop.label || t.propDefaultValue, input('defaultValue', campo.defaultValue),
                    ' data-role="default-value-row"' + (fixo ? '' : ' hidden'));
        }
        default:
            return this._customPropertyHtml(prop, campo);
        }
    }

    _customPropertyHtml(prop, campo) {
        return this._controlHtml(prop, campo[prop.key], 'data-prop');
    }

    /**
     * Controle de uma propriedade customizada (do campo: `data-prop`; da aba:
     * `data-tab-prop`).
     * @param {FieldLayoutPropertyDef} def
     * @param {*} valor
     * @param {'data-prop'|'data-tab-prop'} attr
     */
    _controlHtml(def, valor, attr) {
        const label = def.label || def.key;
        const chave = attr + '="' + escapeAttr(def.key) + '"';
        const ph = def.placeholder ? ' placeholder="' + escapeAttr(def.placeholder) + '"' : '';
        const texto = valor == null ? '' : valor;
        if (def.type === 'checkbox') {
            return '<label class="' + P + '-prop ' + P + '-prop--check">'
                + '<input type="checkbox" class="dk-checkbox" ' + chave + (valor ? ' checked' : '') + '>'
                + '<span>' + escapeHtml(label) + '</span></label>';
        }
        if (def.type === 'select') {
            const opcoes = (def.options || []).map((o) => '<option value="' + escapeAttr(o.value) + '"'
                + (String(o.value) === String(texto) ? ' selected' : '') + '>'
                + escapeHtml(o.label != null ? o.label : o.value) + '</option>').join('');
            return this._row(label, '<select class="dk-form-input" ' + chave + '>' + opcoes + '</select>');
        }
        if (def.type === 'textarea') {
            return this._row(label, '<textarea class="dk-form-input ' + P + '-prop-textarea" rows="3" '
                + chave + ph + '>' + escapeHtml(texto) + '</textarea>');
        }
        const tipo = def.type === 'number' ? 'number' : 'text';
        return this._row(label, '<input type="' + tipo + '" class="dk-form-input" ' + chave + ' '
            + 'value="' + escapeAttr(texto) + '"' + ph + '>');
    }

    /* ------------------------------------------------------------ dialogo */

    _renderDialog() {
        const el = this._region('dialog');
        const d = this._dialog;
        if (!d) {
            el.hidden = true;
            el.innerHTML = '';
            return;
        }
        const t = this._texts;
        let corpo = '';
        if (d.step === 'title') {
            corpo = this._row(t.tabTitle, '<input type="text" class="dk-form-input" data-role="dialog-title" maxlength="60" '
                + 'value="' + escapeAttr(d.title) + '">');
            if (d.mode !== 'rename' && this._tabIcons().length) {
                corpo += '<div class="' + P + '-prop"><span class="' + P + '-prop-label">' + escapeHtml(t.tabIcon) + '</span>'
                    + '<div class="' + P + '-icon-gallery">' + this._galleryHtml(d.icon, 'dialog-pick-icon') + '</div></div>';
            }
        } else if (d.step === 'source') {
            corpo = this._row(t.sourceLabel, '<input type="text" class="dk-form-input" data-role="dialog-source-search" '
                    + 'placeholder="' + escapeAttr(t.sourceSearchPlaceholder) + '" value="' + escapeAttr(d.term) + '">')
                + '<div class="' + P + '-source-list dk-scrollbar" data-region="dialog-sources">' + this._sourcesHtml() + '</div>'
                + (this.options.allowCreateWithoutSource
                    ? '<button type="button" class="' + P + '-link" data-action="dialog-skip-source"'
                        + (d.busy ? ' disabled' : '') + '>' + escapeHtml(t.createWithoutSource) + '</button>'
                    : '');
        } else if (d.step === 'confirm') {
            corpo = '<p class="' + P + '-dialog-message">'
                + escapeHtml(t.removeTabConfirm.replace('{title}', d.title || d.tabId)) + '</p>'
                + '<p class="' + P + '-dialog-detail">'
                + escapeHtml(this._shared(this._tab(d.tabId)) ? t.removeTabConfirmShared : t.removeTabConfirmPerTab) + '</p>';
        } else if (d.step === 'keyField') {
            const opcoes = d.fields.map((f) => '<option value="' + escapeAttr(f.field) + '"'
                + (f.field === d.keyField ? ' selected' : '') + '>' + escapeHtml(f.field)
                + (f.label ? ' — ' + escapeHtml(f.label) : '') + '</option>').join('');
            corpo = this._row(t.keyFieldLabel, '<select class="dk-form-input" data-role="dialog-key-field">' + opcoes + '</select>');
        }

        el.hidden = false;
        el.innerHTML = '' +
            '<div class="' + P + '-dialog" role="dialog" aria-modal="true" data-step="' + d.step + '">' +
                corpo +
                (d.error ? '<div class="' + P + '-dialog-error" role="alert">' + escapeHtml(d.error) + '</div>' : '') +
                '<div class="' + P + '-dialog-actions">' +
                    '<button type="button" class="' + P + '-btn" data-action="dialog-cancel">' + escapeHtml(t.cancel) + '</button>' +
                    '<button type="button" class="' + P + '-btn ' + P + '-btn--primary'
                        + (d.step === 'confirm' ? ' ' + P + '-btn--danger" data-role="dialog-confirm"' : '"')
                        + ' data-action="dialog-next"'
                        + (d.busy ? ' disabled' : '') + '>' + escapeHtml(this._dialogNextLabel()) + '</button>' +
                '</div>' +
            '</div>';

        const foco = el.querySelector('[data-role^="dialog-"]');
        if (foco && typeof foco.focus === 'function') {
            foco.focus();
            if (d.step === 'title' && typeof foco.select === 'function') {
                foco.select();
            }
        }
    }

    _sourcesHtml() {
        const d = this._dialog;
        if (!d.sources.length) {
            return '<p class="' + P + '-empty">' + escapeHtml(this._texts.sourceEmpty) + '</p>';
        }
        return d.sources.map((s, i) => {
            const sel = !!d.source && d.source.id === s.id;
            return '<button type="button" class="' + P + '-source' + (sel ? ' ' + P + '-source--selected' : '') + '" '
                + 'data-action="dialog-pick-source" data-index="' + i + '" aria-pressed="' + sel + '">'
                + '<span class="' + P + '-source-label">' + escapeHtml(s.label || s.id) + '</span>'
                + (s.description ? '<span class="' + P + '-source-desc">' + escapeHtml(s.description) + '</span>' : '')
                + '</button>';
        }).join('');
    }

    _dialogNextLabel() {
        const d = this._dialog;
        const t = this._texts;
        if (d.mode === 'rename') {
            return t.rename;
        }
        if (d.mode === 'remove') {
            return t.removeTabConfirmOk;
        }
        if (d.mode === 'local') {
            return t.create;
        }
        if (d.step === 'title') {
            return typeof this.options.searchSources === 'function' ? t.next : t.create;
        }
        if (d.step === 'source') {
            return typeof this.options.listSourceFields === 'function' ? t.next : t.create;
        }
        return t.create;
    }

    _openRename(tabId) {
        const tab = this._tab(tabId);
        if (!tab || this.options.allowRenameTab === false) {
            return;
        }
        this._dialog = {mode: 'rename', step: 'title', tabId: tab.id, title: tab.title, error: ''};
        this._renderDialog();
    }

    _openCreate() {
        if (!this._canAddTab()) {
            return;
        }
        this._dialog = {
            mode: typeof this.options.onCreateTab === 'function' ? 'create' : 'local',
            step: 'title',
            title: '',
            icon: this._tabIcons()[0] || null,
            term: '',
            sources: [],
            source: null,
            fields: [],
            keyField: null,
            busy: false,
            error: ''
        };
        this._renderDialog();
    }

    _closeDialog() {
        this._dialog = null;
        this._renderDialog();
    }

    /** Chama uma funcao do host que responde por callback OU Promise; so a 1a resposta vale. */
    _ask(fn, arg, done) {
        let respondeu = false;
        const responder = (valor) => {
            if (!respondeu) {
                respondeu = true;
                done(valor);
            }
        };
        const ret = fn(arg, responder);
        if (ret && typeof ret.then === 'function') {
            ret.then(responder, () => responder([]));
        }
    }

    _searchSources(term) {
        const d = this._dialog;
        if (!d || typeof this.options.searchSources !== 'function') {
            return;
        }
        d.term = term;
        const pedido = d.searchSeq = (d.searchSeq || 0) + 1;
        this._ask(this.options.searchSources, term, (itens) => {
            if (this._dialog !== d || d.searchSeq !== pedido) {
                return;
            }
            d.sources = (itens || []).map((s) => Object.assign({}, s, {id: String(s.id)}));
            if (d.source && !d.sources.some((s) => s.id === d.source.id)) {
                d.source = null;
            }
            const lista = this._region('dialog-sources');
            if (lista) {
                lista.innerHTML = this._sourcesHtml();
            }
        });
    }

    _dialogNext() {
        const d = this._dialog;
        if (!d || d.busy) {
            return;
        }
        const t = this._texts;
        if (d.step === 'confirm') {
            this._dialog = null;
            if (this._tab(d.tabId)) {
                this._activeTabId = d.tabId;
                this._removeActiveTab();
            }
            this._render();
            return;
        }
        if (d.step === 'title') {
            const input = this._root.querySelector('[data-role="dialog-title"]');
            const titulo = (input ? input.value : d.title).trim();
            if (!titulo) {
                return;
            }
            d.title = titulo;
            if (d.mode === 'rename') {
                const tab = this._tab(d.tabId);
                if (tab) {
                    tab.title = titulo;
                }
                this._dialog = null;
                this._render();
                return;
            }
            if (d.mode === 'local') {
                this._addLocalTab(titulo, d.icon);
                this._dialog = null;
                this._error = '';
                this._render();
                return;
            }
            if (typeof this.options.searchSources === 'function') {
                d.step = 'source';
                this._renderDialog();
                this._searchSources('');
                return;
            }
            this._finishCreate();
            return;
        }
        if (d.step === 'source') {
            if (!d.source) {
                d.error = t.sourceRequired;
                this._renderDialog();
                return;
            }
            d.error = '';
            if (typeof this.options.listSourceFields === 'function') {
                d.busy = true;
                this._renderDialog();
                this._ask(this.options.listSourceFields, d.source, (itens) => {
                    if (this._dialog !== d) {
                        return;
                    }
                    d.busy = false;
                    d.fields = (itens || []).map((f) => ({field: String(f.field), label: f.label}));
                    const sugerido = d.fields.find((f) => f.field === this.options.defaultKeyField);
                    d.keyField = sugerido ? sugerido.field : (d.fields[0] ? d.fields[0].field : null);
                    d.step = 'keyField';
                    this._renderDialog();
                });
                return;
            }
            this._finishCreate();
            return;
        }
        if (d.step === 'keyField') {
            const select = this._root.querySelector('[data-role="dialog-key-field"]');
            d.keyField = select && select.value ? select.value : d.keyField;
            this._finishCreate();
        }
    }

    _finishCreate() {
        const d = this._dialog;
        if (!d || typeof this.options.onCreateTab !== 'function') {
            return;
        }
        d.busy = true;
        d.error = '';
        this._renderDialog();
        const dados = {title: d.title, icon: d.icon || null, source: d.source || null, keyField: d.keyField || null};
        this.options.onCreateTab(dados, (tab) => {
            if (this._dialog !== d || !this._root) {
                return;
            }
            this._dialog = null;
            if (tab && typeof tab === 'object') {
                const nova = this._normalizeTab(tab);
                this._tabs.push(nova);
                this._activeTabId = nova.id;
                this._selected = null;
                this._render();
            } else {
                this._render();
                this._load();
            }
        }, (msg) => {
            if (this._dialog !== d || !this._root) {
                return;
            }
            d.busy = false;
            d.error = msg || this._texts.createFailed;
            this._renderDialog();
            if (typeof this.options.onError === 'function') {
                this.options.onError(d.error);
            }
        });
    }

    /* ------------------------------------------------------------- salvar */

    _save() {
        if (this._saving || this._loading || this._loadError || typeof this.options.save !== 'function') {
            return;
        }
        this._saving = true;
        this._error = '';
        this._renderHeader();
        this._renderError();
        let respondeu = false;
        const ok = () => {
            if (respondeu) {
                return;
            }
            respondeu = true;
            this._saving = false;
            if (this._root) {
                this.close();
            }
        };
        const fail = (msg) => {
            if (respondeu) {
                return;
            }
            respondeu = true;
            this._saving = false;
            if (!this._root) {
                return;
            }
            this._error = msg || this._texts.saveFailed;
            this._renderHeader();
            this._renderError();
            if (typeof this.options.onError === 'function') {
                this.options.onError(this._error);
            }
        };
        const ret = this.options.save(this.getLayout(), ok, fail);
        if (ret && typeof ret.then === 'function') {
            ret.then(() => ok(), (erro) => fail(mensagemDeErro(erro)));
        }
    }

    /* ------------------------------------------------------------ eventos */

    _wire(root) {
        root.addEventListener('click', (ev) => this._onClick(ev));
        root.addEventListener('dblclick', (ev) => this._onDblClick(ev));
        root.addEventListener('input', (ev) => this._onInput(ev));
        root.addEventListener('change', (ev) => this._onChange(ev));
        root.addEventListener('keydown', (ev) => this._onKeyDown(ev));
        this._wireDragDrop(root);
    }

    _onClick(ev) {
        const dialogEl = this._region('dialog');
        if (ev.target === dialogEl) {
            this._closeDialog();
            return;
        }
        const el = ev.target.closest('[data-action]');
        if (!el || !this._root.contains(el) || el.disabled) {
            return;
        }
        const acao = el.getAttribute('data-action');
        const chip = el.closest('[data-field]');
        const tabId = chip ? chip.getAttribute('data-tab') : null;
        const key = chip ? chip.getAttribute('data-field') : null;
        let mudou = false;

        switch (acao) {
        case 'close':
        case 'cancel':
            this.close();
            return;
        case 'save':
            this._save();
            return;
        case 'select-tab':
            mudou = this._selectTab(el.getAttribute('data-tab'));
            break;
        case 'prev-tab':
            mudou = this._navigateTab(-1);
            break;
        case 'next-tab':
            mudou = this._navigateTab(1);
            break;
        case 'move-tab-left':
            mudou = this._moveTab(-1);
            break;
        case 'move-tab-right':
            mudou = this._moveTab(1);
            break;
        case 'add-tab':
            this._openCreate();
            return;
        case 'remove-tab':
            mudou = this._askRemoveActiveTab();
            break;
        case 'pick-field': {
            const k = this._pickKey(tabId, key);
            this._picked[k] = !this._picked[k];
            if (!this._picked[k]) {
                delete this._picked[k];
            }
            this._renderAvailable();
            return;
        }
        case 'show-picked': {
            const ativa = this._activeTab();
            Object.keys(this._picked).forEach((k) => {
                const [t, f] = k.split('\u0000');
                if (ativa && this._showField(t, f, ativa.id)) {
                    mudou = true;
                }
            });
            this._picked = {};
            mudou = true;
            break;
        }
        case 'select-field': {
            const igual = this._selected && this._selected.tab === tabId && this._selected.field === key;
            this._selected = igual ? null : {tab: tabId, field: key};
            mudou = true;
            break;
        }
        case 'field-before':
            mudou = this._moveField(tabId, key, -1);
            break;
        case 'field-after':
            mudou = this._moveField(tabId, key, 1);
            break;
        case 'field-hide':
            mudou = this._hideField(tabId, key);
            break;
        case 'close-panel':
            this._selected = null;
            mudou = true;
            break;
        case 'toggle-tab-visible': {
            const ativa = this._activeTab();
            if (ativa) {
                ativa.visible = !ativa.visible;
                mudou = true;
            }
            break;
        }
        case 'toggle-icon-picker':
            this._iconPickerOpen = !this._iconPickerOpen;
            mudou = true;
            break;
        case 'set-tab-icon': {
            const ativa = this._activeTab();
            if (ativa) {
                ativa.icon = el.getAttribute('data-icon');
                this._iconPickerOpen = false;
                mudou = true;
            }
            break;
        }
        case 'dialog-cancel':
            this._closeDialog();
            return;
        case 'dialog-next':
            this._dialogNext();
            return;
        case 'dialog-pick-icon':
            if (this._dialog) {
                this._dialog.icon = el.getAttribute('data-icon');
                this._region('dialog').querySelectorAll('[data-action="dialog-pick-icon"]').forEach((b) => {
                    const sel = b === el;
                    b.classList.toggle(P + '-icon-option--selected', sel);
                    b.setAttribute('aria-pressed', String(sel));
                });
            }
            return;
        case 'dialog-pick-source':
            if (this._dialog) {
                this._dialog.source = this._dialog.sources[Number(el.getAttribute('data-index'))] || null;
                this._dialog.error = '';
                const lista = this._region('dialog-sources');
                if (lista) {
                    lista.innerHTML = this._sourcesHtml();
                }
            }
            return;
        case 'dialog-skip-source':
            if (this._dialog) {
                this._dialog.source = null;
                this._dialog.keyField = null;
                this._finishCreate();
            }
            return;
        default:
            return;
        }
        if (mudou) {
            this._render();
        }
    }

    _onDblClick(ev) {
        const titulo = ev.target.closest('.' + P + '-tab');
        if (titulo) {
            this._openRename(titulo.getAttribute('data-tab'));
            return;
        }
        const card = ev.target.closest('[data-action="pick-field"]');
        const ativa = this._activeTab();
        if (card && ativa && this._showField(card.getAttribute('data-tab'), card.getAttribute('data-field'), ativa.id)) {
            this._render();
        }
    }

    _onInput(ev) {
        const alvo = ev.target;
        const role = alvo.getAttribute('data-role');
        if (role === 'search') {
            this._search = alvo.value;
            this._renderAvailable();
            return;
        }
        if (role === 'dialog-title' && this._dialog) {
            this._dialog.title = alvo.value;
            return;
        }
        if (role === 'dialog-source-search') {
            this._searchSources(alvo.value);
            return;
        }
        // Texto do painel: grava a cada tecla SEM re-render (o input seria
        // recriado no meio da digitacao); os chips atualizam no `change`.
        const tabProp = alvo.getAttribute('data-tab-prop');
        if (tabProp) {
            const aba = this._activeTab();
            if (aba && alvo.type !== 'checkbox' && alvo.tagName !== 'SELECT') {
                aba[tabProp] = valorDigitado(alvo);
            }
            return;
        }
        const prop = alvo.getAttribute('data-prop');
        const campo = this._selectedField();
        if (!prop || !campo || !ehDigitavel(alvo)) {
            return;
        }
        campo[prop] = prop === 'group' ? (alvo.value.trim() || null) : valorDigitado(alvo);
    }

    _onChange(ev) {
        const alvo = ev.target;
        const tabProp = alvo.getAttribute('data-tab-prop');
        if (tabProp) {
            const aba = this._activeTab();
            if (aba) {
                aba[tabProp] = alvo.type === 'checkbox' ? alvo.checked : valorDigitado(alvo);
            }
            return;
        }
        const prop = alvo.getAttribute('data-prop');
        const campo = this._selectedField();
        if (!prop || !campo) {
            return;
        }
        const tabId = this._activeTabId;
        if (prop === 'tab') {
            if (this._moveFieldToTab(tabId, campo.field, alvo.value)) {
                this._render();
            }
            return;
        }
        if (prop === 'defaultValueMode') {
            const fixo = alvo.value === 'fixed';
            campo.defaultValue = fixo ? (campo.defaultValue != null ? campo.defaultValue : '') : null;
            const linha = this._region('panel').querySelector('[data-role="default-value-row"]');
            if (linha) {
                linha.hidden = !fixo;
                const input = linha.querySelector('input');
                if (input && !fixo) {
                    input.value = '';
                }
            }
            return;
        }
        if (alvo.type === 'checkbox') {
            campo[prop] = alvo.checked;
        } else if (prop === 'group') {
            campo.group = alvo.value.trim() || null;
        } else {
            campo[prop] = valorDigitado(alvo);
        }
        // O painel fica: refaze-lo engoliria o clique que causou o blur.
        this._renderCanvas();
        this._renderAvailable();
    }

    _onKeyDown(ev) {
        if (!this._dialog) {
            return;
        }
        if (ev.key === 'Escape') {
            // Fecha so o dialogo interno; o editor fica aberto (Escape sem
            // dialogo nao faz nada - ver o retorno acima).
            ev.preventDefault();
            ev.stopPropagation();
            this._closeDialog();
        } else if (ev.key === 'Enter' && ev.target.closest('[data-region="dialog"]')
            && ev.target.tagName !== 'BUTTON') {
            ev.preventDefault();
            this._dialogNext();
        }
    }

    /* -------------------------------------------------------- drag & drop */

    _readDrag(ev) {
        try {
            const texto = ev.dataTransfer && ev.dataTransfer.getData('text/plain');
            const dados = texto ? JSON.parse(texto) : null;
            if (dados && (dados.kind === 'field' || dados.kind === 'tab')) {
                return dados;
            }
        } catch (e) {
            // texto de outra origem (arrastado de fora): cai no estado local
        }
        return this._drag;
    }

    _clearDropMarks() {
        if (!this._root) {
            return;
        }
        const marcas = [P + '-drop-before', P + '-drop-after', P + '-drop-over'];
        this._root.querySelectorAll('.' + marcas.join(', .')).forEach((el) => el.classList.remove(...marcas));
    }

    _before(el, ev) {
        const r = el.getBoundingClientRect();
        return ev.clientX < r.left + r.width / 2;
    }

    /**
     * Para onde o arrasto atual iria se soltasse aqui - ou null (sem
     * preventDefault, o navegador mostra "proibido").
     */
    _dropTarget(ev, payload) {
        if (!payload || !ev.target || typeof ev.target.closest !== 'function') {
            return null;
        }
        const alvo = ev.target;
        if (payload.kind === 'tab') {
            const tabEl = alvo.closest('[data-drop="tab"]');
            if (!tabEl || this.options.allowReorderTabs === false || tabEl.getAttribute('data-tab') === payload.tab) {
                return null;
            }
            return {type: 'tab', el: tabEl, tab: tabEl.getAttribute('data-tab'), before: this._before(tabEl, ev)};
        }

        const origem = this._field(this._tab(payload.tab), payload.field);
        if (!origem) {
            return null;
        }
        const chip = alvo.closest('[data-drop="field"]');
        if (chip) {
            if (chip.getAttribute('data-tab') === payload.tab && chip.getAttribute('data-field') === payload.field) {
                return null;
            }
            if (!this._canTransfer(this._tab(payload.tab), this._tab(chip.getAttribute('data-tab')))) {
                return null;
            }
            return {
                type: 'field', el: chip, tab: chip.getAttribute('data-tab'),
                field: chip.getAttribute('data-field'), before: this._before(chip, ev)
            };
        }
        const tabEl = alvo.closest('[data-drop="tab"]');
        const canvas = alvo.closest('[data-drop="canvas"]');
        if (tabEl || canvas) {
            const tab = tabEl ? this._tab(tabEl.getAttribute('data-tab')) : this._activeTab();
            if (!tab || !tab.hasFields || !this._canTransfer(this._tab(payload.tab), tab)) {
                return null;
            }
            if (tab.id === payload.tab && origem.visible) {
                return null;
            }
            return {type: 'into', el: tabEl || canvas, tab: tab.id};
        }
        const sidebar = alvo.closest('[data-drop="sidebar"]');
        if (sidebar && origem.visible) {
            return {type: 'hide', el: sidebar};
        }
        return null;
    }

    _wireDragDrop(root) {
        root.addEventListener('dragstart', (ev) => {
            const el = ev.target && ev.target.closest && ev.target.closest('[data-drag]');
            if (!el) {
                return;
            }
            const payload = el.getAttribute('data-drag') === 'tab'
                ? {kind: 'tab', tab: el.getAttribute('data-tab')}
                : {kind: 'field', tab: el.getAttribute('data-tab'), field: el.getAttribute('data-field')};
            this._drag = payload;
            if (ev.dataTransfer) {
                ev.dataTransfer.setData('text/plain', JSON.stringify(payload));
                ev.dataTransfer.effectAllowed = 'move';
            }
            el.classList.add(P + '-dragging');
        });

        root.addEventListener('dragend', (ev) => {
            const el = ev.target && ev.target.closest && ev.target.closest('[data-drag]');
            if (el) {
                el.classList.remove(P + '-dragging');
            }
            this._clearDropMarks();
            this._drag = null;
        });

        root.addEventListener('dragover', (ev) => {
            // getData() e vazio durante o dragover (modo protegido do
            // navegador): aqui vale o que o dragstart guardou.
            const destino = this._dropTarget(ev, this._drag || this._readDrag(ev));
            this._clearDropMarks();
            if (!destino) {
                return;
            }
            ev.preventDefault();
            if (ev.dataTransfer) {
                ev.dataTransfer.dropEffect = 'move';
            }
            const classe = destino.before === true
                ? P + '-drop-before'
                : (destino.before === false ? P + '-drop-after' : P + '-drop-over');
            destino.el.classList.add(classe);
        });

        root.addEventListener('dragleave', (ev) => {
            if (ev.target && ev.target.classList) {
                ev.target.classList.remove(P + '-drop-before', P + '-drop-after', P + '-drop-over');
            }
        });

        root.addEventListener('drop', (ev) => {
            const payload = this._readDrag(ev);
            const destino = this._dropTarget(ev, payload);
            this._clearDropMarks();
            this._drag = null;
            if (!destino) {
                return;
            }
            ev.preventDefault();
            let mudou = false;
            if (destino.type === 'tab') {
                mudou = this._reorderTab(payload.tab, destino.tab, destino.before);
            } else if (destino.type === 'field') {
                mudou = this._dropOnField(payload, destino.tab, destino.field, destino.before);
            } else if (destino.type === 'into') {
                mudou = this._showField(payload.tab, payload.field, destino.tab);
            } else if (destino.type === 'hide') {
                mudou = this._hideField(payload.tab, payload.field);
            }
            if (mudou) {
                this._render();
            }
        });
    }
}

export default FieldLayoutEditor;
