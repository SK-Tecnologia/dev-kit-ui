/** Propriedades de campo nativas, na ordem padrao do painel. */
export const FIELD_LAYOUT_PROPERTIES: string[];
export class FieldLayoutEditor {
    /** @type {FieldLayoutEditorOptions} */
    options: FieldLayoutEditorOptions;
    _root: HTMLDivElement;
    _resetState(): void;
    /** @type {FieldLayoutTab[]} */
    _tabs: FieldLayoutTab[];
    _mode: string;
    _texts: {
        title: string;
        back: string;
        cancel: string;
        save: string;
        saving: string;
        loading: string;
        loadFailed: string;
        noLoad: string;
        availableTitle: string;
        searchPlaceholder: string;
        showPicked: string;
        emptyAvailable: string;
        emptyCanvas: string;
        noTabs: string;
        noFieldsTab: string;
        prevTab: string;
        nextTab: string;
        moveTabLeft: string;
        moveTabRight: string;
        addTab: string;
        removeTab: string;
        removeTabConfirm: string;
        removeTabConfirmShared: string;
        removeTabConfirmPerTab: string;
        removeTabConfirmOk: string;
        lockedTab: string;
        hiddenTabSuffix: string;
        fieldMoveBefore: string;
        fieldMoveAfter: string;
        fieldHide: string;
        fieldSelect: string;
        closePanel: string;
        propLabel: string;
        propGroup: string;
        propGroupPlaceholder: string;
        propTab: string;
        propRequired: string;
        propReadOnly: string;
        propDefaultMode: string;
        propDefaultNone: string;
        propDefaultFixed: string;
        propDefaultValue: string;
        tabVisible: string;
        tabHidden: string;
        showTab: string;
        hideTab: string;
        changeIcon: string;
        closeIcons: string;
        tabTitle: string;
        tabIcon: string;
        newTabTitle: string;
        sourceLabel: string;
        sourceSearchPlaceholder: string;
        sourceEmpty: string;
        keyFieldLabel: string;
        createWithoutSource: string;
        next: string;
        create: string;
        rename: string;
        sourceRequired: string;
        minOneTab: string;
        tabLocked: string;
        saveFailed: string;
        createFailed: string;
    } | ({
        title: string;
        back: string;
        cancel: string;
        save: string;
        saving: string;
        loading: string;
        loadFailed: string;
        noLoad: string;
        availableTitle: string;
        searchPlaceholder: string;
        showPicked: string;
        emptyAvailable: string;
        emptyCanvas: string;
        noTabs: string;
        noFieldsTab: string;
        prevTab: string;
        nextTab: string;
        moveTabLeft: string;
        moveTabRight: string;
        addTab: string;
        removeTab: string;
        removeTabConfirm: string;
        removeTabConfirmShared: string;
        removeTabConfirmPerTab: string;
        removeTabConfirmOk: string;
        lockedTab: string;
        hiddenTabSuffix: string;
        fieldMoveBefore: string;
        fieldMoveAfter: string;
        fieldHide: string;
        fieldSelect: string;
        closePanel: string;
        propLabel: string;
        propGroup: string;
        propGroupPlaceholder: string;
        propTab: string;
        propRequired: string;
        propReadOnly: string;
        propDefaultMode: string;
        propDefaultNone: string;
        propDefaultFixed: string;
        propDefaultValue: string;
        tabVisible: string;
        tabHidden: string;
        showTab: string;
        hideTab: string;
        changeIcon: string;
        closeIcons: string;
        tabTitle: string;
        tabIcon: string;
        newTabTitle: string;
        sourceLabel: string;
        sourceSearchPlaceholder: string;
        sourceEmpty: string;
        keyFieldLabel: string;
        createWithoutSource: string;
        next: string;
        create: string;
        rename: string;
        sourceRequired: string;
        minOneTab: string;
        tabLocked: string;
        saveFailed: string;
        createFailed: string;
    } & {
        [x: string]: string;
    });
    _activeTabId: any;
    /** @type {{tab: string, field: string}|null} */
    _selected: {
        tab: string;
        field: string;
    } | null;
    /** @type {Object<string, boolean>} chave "tab\u0000field" -> marcado no painel lateral */
    _picked: {
        [x: string]: boolean;
    };
    _search: any;
    _error: any;
    _loading: boolean;
    _loadError: string;
    _saving: boolean;
    _iconPickerOpen: any;
    _dialog: {
        mode: string;
        step: string;
        tabId: any;
        title: any;
        error: string;
        icon?: undefined;
        term?: undefined;
        sources?: undefined;
        source?: undefined;
        fields?: undefined;
        keyField?: undefined;
        busy?: undefined;
    } | {
        mode: string;
        step: string;
        tabId: string;
        title: string;
        error: string;
        icon?: undefined;
        term?: undefined;
        sources?: undefined;
        source?: undefined;
        fields?: undefined;
        keyField?: undefined;
        busy?: undefined;
    } | {
        mode: string;
        step: string;
        title: string;
        icon: string;
        term: string;
        sources: any[];
        source: any;
        fields: any[];
        keyField: any;
        busy: boolean;
        error: string;
        tabId?: undefined;
    };
    _drag: {
        kind: string;
        tab: any;
        field?: undefined;
    } | {
        kind: string;
        tab: any;
        field: any;
    };
    _loadToken: number;
    /** @param {FieldLayoutEditorOptions} options */
    open(options: FieldLayoutEditorOptions): void;
    close(): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    destroy(): void;
    /**
     * Retrato do layout como seria salvo agora (mesmo formato de `save`).
     * @returns {{tabs: FieldLayoutTab[]}}
     */
    getLayout(): {
        tabs: FieldLayoutTab[];
    };
    _teardown(): void;
    _load(): void;
    _normalizeTab(t: any): any;
    _newTabId(): string;
    _tab(id: any): FieldLayoutTab;
    _activeTab(): any;
    _activeIndex(): number;
    _field(tab: any, key: any): any;
    _visible(tab: any): any;
    _renumber(tab: any): void;
    _pickKey(tabId: any, field: any): string;
    /**
     * A aba divide os campos com as outras? 'shared': todas; 'perTab': nenhuma;
     * 'mixed': so as abas com `sharedFields: true` (ex.: secoes do formulario),
     * as demais tem os proprios campos (ex.: abas de vinculo).
     */
    _shared(tab: any): boolean;
    /** Campo pode ir da aba `a` para a aba `b`? (mesma aba, ou as duas compartilham campos) */
    _canTransfer(a: any, b: any): boolean;
    /** Abas que trocam campos com `tab` (ela inclusa), so as que tem campos. */
    _scopeTabs(tab: any): any[];
    /** Ocultos exibidos no painel lateral: das abas que compartilham campos com a ativa ('shared'), ou so da ativa ('perTab'). */
    _available(): any[];
    _properties(): FieldLayoutPropertyDef[];
    _tabProperties(): (string | FieldLayoutPropertyDef)[];
    _tabIcons(): string[];
    _canAddTab(): boolean;
    /**
     * Torna o campo visivel na aba de destino, no FIM da ordem. Em 'shared' o
     * campo muda de aba se pertencer a outra; em 'perTab' so vale na propria.
     * @returns {boolean} mudou algo
     */
    _showField(srcTabId: any, key: any, targetTabId: any): boolean;
    _hideField(tabId: any, key: any): boolean;
    /** Troca de lugar com o vizinho entre os VISIVEIS (oculto no meio nao conta). */
    _moveField(tabId: any, key: any, delta: any): boolean;
    /** Solta um campo antes/depois de outro chip - trazendo-o para a aba antes, se preciso. */
    _dropOnField(payload: any, targetTabId: any, targetKey: any, before: any): boolean;
    /** Seletor "Aba" das propriedades ('shared'): muda de aba mantendo a visibilidade. */
    _moveFieldToTab(tabId: any, key: any, targetTabId: any): boolean;
    _updateField(tabId: any, key: any, patch: any): boolean;
    _selectTab(id: any): boolean;
    _navigateTab(delta: any): boolean;
    _moveTab(delta: any): boolean;
    _reorderTab(dragId: any, targetId: any, before: any): boolean;
    /**
     * Exclui a aba ativa. Em 'shared' os campos dela voltam para "Campos
     * disponiveis" (ocultos na primeira aba restante); em 'perTab' vao junto.
     */
    _removeActiveTab(): boolean;
    /**
     * "Excluir aba" pede confirmacao antes. Aba travada ou ultima aba nao
     * chegam a perguntar: o erro aparece direto.
     */
    _askRemoveActiveTab(): boolean;
    _addLocalTab(title: any, icon: any): any;
    _buildShell(): void;
    _iconButton(action: any, nomeIcone: any, titulo: any, classe: any, extra: any): string;
    _region(nome: any): Element;
    _render(): void;
    _renderHeader(): void;
    _renderError(): void;
    _renderTabs(): void;
    _renderCanvas(): void;
    _tabBarHtml(tab: any): string;
    _galleryHtml(atual: any, action: any): string;
    _chipClass(f: any): string;
    _chipHtml(tab: any, f: any): string;
    _renderAvailable(): void;
    _selectedField(): any;
    _renderPanel(): void;
    _row(label: any, controle: any, extra: any): string;
    _check(prop: any, label: any, marcado: any): string;
    _propertyHtml(prop: any, campo: any): string;
    _customPropertyHtml(prop: any, campo: any): string;
    /**
     * Controle de uma propriedade customizada (do campo: `data-prop`; da aba:
     * `data-tab-prop`).
     * @param {FieldLayoutPropertyDef} def
     * @param {*} valor
     * @param {'data-prop'|'data-tab-prop'} attr
     */
    _controlHtml(def: FieldLayoutPropertyDef, valor: any, attr: "data-prop" | "data-tab-prop"): string;
    _renderDialog(): void;
    _sourcesHtml(): string;
    _dialogNextLabel(): string;
    _openRename(tabId: any): void;
    _openCreate(): void;
    _closeDialog(): void;
    /** Chama uma funcao do host que responde por callback OU Promise; so a 1a resposta vale. */
    _ask(fn: any, arg: any, done: any): void;
    _searchSources(term: any): void;
    _dialogNext(): void;
    _finishCreate(): void;
    _save(): void;
    _wire(root: any): void;
    _onClick(ev: any): void;
    _onDblClick(ev: any): void;
    _onInput(ev: any): void;
    _onChange(ev: any): void;
    _onKeyDown(ev: any): void;
    _readDrag(ev: any): any;
    _clearDropMarks(): void;
    _before(el: any, ev: any): boolean;
    /**
     * Para onde o arrasto atual iria se soltasse aqui - ou null (sem
     * preventDefault, o navegador mostra "proibido").
     */
    _dropTarget(ev: any, payload: any): {
        type: string;
        el: any;
        tab: any;
        before: boolean;
        field?: undefined;
    } | {
        type: string;
        el: any;
        tab: any;
        field: any;
        before: boolean;
    } | {
        type: string;
        el: any;
        tab: any;
        before?: undefined;
        field?: undefined;
    } | {
        type: string;
        el: any;
        tab?: undefined;
        before?: undefined;
        field?: undefined;
    };
    _wireDragDrop(root: any): void;
}
export default FieldLayoutEditor;
export type FieldLayoutField = {
    /**
     * identidade do campo (unica no layout em 'shared',
     * unica na aba em 'perTab')
     */
    field: string;
    label?: string | undefined;
    /**
     * base 1, so vale entre os visiveis da aba
     */
    order?: number | undefined;
    /**
     * default true
     */
    visible?: boolean | undefined;
    /**
     * agrupamento (titulo de secao)
     */
    group?: (string | null) | undefined;
    required?: boolean | undefined;
    readOnly?: boolean | undefined;
    /**
     * null = sem valor padrao
     */
    defaultValue?: (string | null) | undefined;
};
export type FieldLayoutTab = {
    id: string;
    title: string;
    fields?: FieldLayoutField[] | undefined;
    /**
     * aba exibida na tela final (default true)
     */
    visible?: boolean | undefined;
    /**
     * false = so renomear, nunca excluir (default true)
     */
    removable?: boolean | undefined;
    /**
     * false = aba sem editor de campos (default true)
     */
    hasFields?: boolean | undefined;
    /**
     * nome de iconSvg do registry (ver `tabIcons`)
     */
    icon?: string | undefined;
    /**
     * criada localmente nesta sessao (so na saida)
     */
    isNew?: boolean | undefined;
};
/**
 * propriedade customizada do campo
 */
export type FieldLayoutPropertyDef = {
    /**
     * chave gravada no objeto do campo
     */
    key: string;
    label?: string | undefined;
    /**
     * default
     * 'text'. 'number' grava Number (vazio = null); 'checkbox' grava boolean;
     * os demais gravam texto
     */
    type?: ("text" | "number" | "textarea" | "checkbox" | "select") | undefined;
    /**
     * para 'select'
     */
    options?: {
        value: string;
        label?: string;
    }[] | undefined;
    placeholder?: string | undefined;
};
/**
 * item devolvido por `searchSources`
 */
export type FieldLayoutSource = {
    id: string;
    label?: string | undefined;
    description?: string | undefined;
};
export type FieldLayoutEditorOptions = {
    /**
     * default 'shared'
     */
    fieldScope?: ("shared" | "perTab") | undefined;
    /**
     * titulo do cabecalho
     */
    title?: string | undefined;
    subtitle?: string | undefined;
    /**
     *   responde por `done` OU pela Promise devolvida (rejeitar = erro; resolver
     *   `undefined` = "vou responder por done"). So a primeira resposta vale.
     */
    load: (done: (tabs: FieldLayoutTab[] | {
        tabs: FieldLayoutTab[];
    }, error?: string) => void) => (void | Promise<FieldLayoutTab[] | {
        tabs: FieldLayoutTab[];
    }>);
    /**
     *   responde por `ok`/`fail` OU pela Promise devolvida (resolver = ok,
     *   rejeitar = fail com a mensagem do erro). So a primeira resposta vale.
     */
    save: (layout: {
        tabs: FieldLayoutTab[];
    }, ok: () => void, fail: (msg?: string) => void) => (void | Promise<any>);
    /**
     * propriedades
     * exibidas no painel. Nativas: 'label', 'group', 'tab' (so em 'shared'),
     * 'required', 'readOnly', 'defaultValue'. Default: todas.
     */
    properties?: Array<string | FieldLayoutPropertyDef> | undefined;
    /**
     * barra
     * de propriedades da aba. Default: ['visible', 'icon'] em 'perTab', [] em
     * 'shared'. 'icon' so aparece com `tabIcons`. Objetos `{key, label, type,
     * options, placeholder}` viram controles editaveis gravados em `tab[key]`
     * (ex.: `{key: 'readOnly', label: 'Somente leitura', type: 'checkbox'}`).
     */
    tabProperties?: Array<"visible" | "icon" | FieldLayoutPropertyDef> | undefined;
    /**
     * nomes de iconSvg (registry) oferecidos na galeria
     */
    tabIcons?: string[] | undefined;
    /**
     * default true ("+" ainda depende do modo, ver abaixo)
     */
    allowAddTab?: boolean | undefined;
    /**
     * default true
     */
    allowRemoveTab?: boolean | undefined;
    /**
     * default true
     */
    allowRenameTab?: boolean | undefined;
    /**
     * default true
     */
    allowReorderTabs?: boolean | undefined;
    /**
     *   com ele, "+" abre o assistente e o HOST cria a aba. ok(tab) insere a aba
     *   devolvida; ok() sem aba recarrega tudo por `load` (descarta edicoes nao
     *   salvas). Sem ele: em 'shared' o "+" cria uma aba vazia localmente; em
     *   'perTab' o "+" some.
     */
    onCreateTab?: ((data: {
        title: string;
        icon?: string;
        source?: FieldLayoutSource | null;
        keyField?: string | null;
    }, ok: (tab?: FieldLayoutTab) => void, fail: (msg?: string) => void) => void) | undefined;
    /**
     *   passo "origem" do assistente (some sem ele)
     */
    searchSources?: ((term: string, done: (items: FieldLayoutSource[]) => void) => (void | Promise<FieldLayoutSource[]>)) | undefined;
    /**
     *   passo "campo de ligacao" do assistente (some sem ele)
     */
    listSourceFields?: ((source: FieldLayoutSource, done: (items: {
        field: string;
        label?: string;
    }[]) => void) => (void | Promise<any[]>)) | undefined;
    /**
     * campo pre-selecionado no passo de ligacao
     */
    defaultKeyField?: string | undefined;
    /**
     * oferece criar a aba sem origem
     */
    allowCreateWithoutSource?: boolean | undefined;
    /**
     * falha de salvar/criar aba
     */
    onError?: ((message: string) => void) | undefined;
    onClose?: (() => void) | undefined;
    /**
     * sobrescreve textos exibidos
     */
    texts?: {
        [x: string]: string;
    } | undefined;
};
