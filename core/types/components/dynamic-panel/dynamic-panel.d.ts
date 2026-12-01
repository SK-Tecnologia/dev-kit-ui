/**
 * Normaliza um layout (formato do FieldLayoutEditor) para exibicao: tira abas
 * e campos ocultos, ordena por `order`, normaliza as flags `required`/
 * `readOnly` e `group`. Nao muta a entrada.
 *
 * @param {DynamicPanelLayout|null|undefined} layout `{tabs}` ou o array de abas
 * @returns {{tabs: Array<DynamicPanelTab & {fields: DynamicPanelField[]}>, fields: Object<string, DynamicPanelField>}}
 *   `fields`: mapa field -> campo normalizado (todas as abas visiveis)
 */
export function normalizeLayout(layout: DynamicPanelLayout | null | undefined): {
    tabs: Array<DynamicPanelTab & {
        fields: DynamicPanelField[];
    }>;
    fields: {
        [x: string]: DynamicPanelField;
    };
};
/**
 * Agrupa campos por `field.group`, na ordem em que cada grupo aparece pela
 * primeira vez. Campo sem grupo cai num grupo sem titulo (`title: null`).
 * A saida ja e o `groups` do DynamicFields.
 *
 * @param {DynamicPanelField[]} fields
 * @returns {Array<{title: string|null, fields: DynamicPanelField[]}>}
 */
export function groupFields(fields: DynamicPanelField[]): Array<{
    title: string | null;
    fields: DynamicPanelField[];
}>;
export class DynamicPanel {
    /** @param {DynamicPanelOptions=} options */
    constructor(options?: DynamicPanelOptions | undefined);
    /** @type {DynamicPanelOptions} */
    options: DynamicPanelOptions;
    _container: any;
    _onClick: (ev: any) => void;
    _onKeydown: (ev: any) => void;
    /** @type {{tabs: Object[], fields: Object}|null} layout vindo de load() */
    _loaded: {
        tabs: any[];
        fields: any;
    } | null;
    _status: string;
    _error: any;
    _loadToken: number;
    _activeTab: any;
    _lastActiveTabOption: any;
    _collapsed: Set<any>;
    _children: any[];
    _ownData: {};
    _destroyed: boolean;
    _searchModal: SearchModal;
    /** Campos `lookup` com `search` proprio (pesquisa aberta pelo painel). */
    _camposComPesquisa(): any[];
    _modal(): any;
    /** Lupa de campo com `search`: abre o SearchModal, grava codigo + descricao em `data` e redesenha. */
    _abrirPesquisa(field: any, term: any): boolean;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /**
     * Recarrega: chama `load()` de novo (se houver) ou renormaliza `layout`.
     * @returns {Promise<void>}
     */
    reload(): Promise<void>;
    _startLoad(): Promise<void>;
    /** Layout normalizado em uso (de `options.layout` ou do ultimo `load()`). */
    _layout(): {
        tabs: any[];
        fields: any;
    };
    /** Abas exibidas, ja filtradas/ordenadas por `visibleTabs`. */
    _shownTabs(layout: any): any;
    _data(): any;
    _texts(): any;
    _mode(): "tabs" | "sections";
    _collapsible(): boolean;
    /** `defaultValue` do layout entra em `data` so onde o campo ainda nao tem valor. */
    _applyDefaults(fieldMap: any): void;
    _render(): void;
    _tabs: any;
    _tabTitle(tab: any, t: any): any;
    _renderTabs(el: any, tabs: any, t: any): void;
    /**
     * Regra unica dos dois modos: sem nenhuma aba exibida -> `texts.noTabs`;
     * aba/bloco sem campos -> `emptyText` (ou `texts.empty` do DynamicFields).
     */
    _emptyFieldsText(t: any): any;
    _renderSections(el: any, tabs: any, t: any): void;
    _sectionHtml(key: any, title: any, icon: any, unit: any, subtitle: any): string;
    _mountUnits(el: any, unidades: any): void;
    _bind(el: any): void;
    _unbind(): void;
    _destroyChildren(): void;
    /**
     * Troca a aba ativa (modo 'tabs'). Id inexistente e ignorado.
     * @param {string} id
     * @returns {boolean} se trocou
     */
    setActiveTab(id: string): boolean;
    /** @returns {string|null} aba ativa (modo 'tabs') */
    getActiveTab(): string | null;
    /** Abas exibidas no ultimo render, normalizadas. */
    getTabs(): any;
    /**
     * Aba normalizada do layout (inclusive fora de `visibleTabs`) ou null.
     * @param {string} id
     */
    getTab(id: string): any;
    /**
     * Campos da aba agrupados por `group` (vazio se a aba nao existe).
     * @param {string} id
     */
    getGroups(id: string): {
        title: string | null;
        fields: DynamicPanelField[];
    }[];
    /**
     * Recolhe/expande uma secao sem redesenhar (mantem o que foi digitado).
     * Chave: no modo 'sections', o id da aba; no modo 'tabs', `<aba>::<grupo>`.
     * @param {string} key
     * @param {boolean=} collapsed forca o estado; omitido alterna
     */
    toggleSection(key: string, collapsed?: boolean | undefined): void;
    /**
     * Valores de TODOS os campos das abas exibidas: o que esta em `data`,
     * sobrescrito pelo que esta no DOM agora (inclusive digitacao ainda nao
     * commitada por `change`) dos blocos desenhados.
     * @returns {Object}
     */
    getValues(): any;
    /** Solta listeners, os DynamicFields internos e descarta carga pendente. */
    destroy(): void;
}
export namespace DynamicPanel {
    export { DEFAULT_TEXTS };
}
export default DynamicPanel;
export type DynamicPanelField = import("../dynamic-fields/dynamic-fields.js").DynamicField & {
    order?: number;
    visible?: boolean;
    group?: string | null;
    defaultValue?: any;
};
export type DynamicPanelTab = {
    id: string;
    title?: string | undefined;
    order?: number | undefined;
    /**
     * default true
     */
    visible?: boolean | undefined;
    /**
     * nome de iconSvg do registry (`iconSvg()`)
     */
    icon?: string | undefined;
    fields?: DynamicPanelField[] | undefined;
};
export type DynamicPanelLayout = {
    tabs: DynamicPanelTab[];
} | DynamicPanelTab[];
export type DynamicPanelOptions = {
    /**
     * layout pronto (tem precedencia sobre `load`)
     */
    layout?: DynamicPanelLayout | undefined;
    /**
     * carregamento assincrono do layout
     */
    load?: (() => Promise<DynamicPanelLayout>) | undefined;
    /**
     * default 'tabs'
     */
    mode?: ("tabs" | "sections") | undefined;
    /**
     * aba inicial no modo 'tabs' (default: a primeira)
     */
    activeTab?: string | undefined;
    /**
     * ids das abas exibidas, nesta ordem (default: todas)
     */
    visibleTabs?: string[] | undefined;
    /**
     * secoes recolhiveis (default true)
     */
    collapsible?: boolean | undefined;
    /**
     * valores; MUTADO no lugar (contrato do DynamicFields)
     */
    data?: any | undefined;
    /**
     * repasse ao DynamicFields
     */
    lookupFields?: string[] | undefined;
    /**
     * repasse ao DynamicFields
     */
    descriptionField?: (any | Function) | undefined;
    /**
     * repasse ao DynamicFields
     */
    placeholders?: {
        [x: string]: string;
    } | undefined;
    /**
     * repasse ao DynamicFields
     */
    idPrefix?: string | undefined;
    /**
     * aba/bloco sem campos (os dois modos); nunca substitui `texts.noTabs`
     */
    emptyText?: string | undefined;
    /**
     * textos do painel (loading, loadError, retry, noTabs,
     * untitledTab) e do DynamicFields
     */
    texts?: any | undefined;
    onTabChange?: ((id: string, tab: any) => void) | undefined;
    onFieldChange?: ((field: string, value: any) => void) | undefined;
    /**
     *   busca do autocomplete por campo (ver DynamicFields); campos com `search`
     *   ja ganham a deles
     */
    lookupSearch?: ({
        [x: string]: Function;
    } | ((field: string) => Function | null)) | undefined;
    /**
     * false desliga o autocomplete (repasse)
     */
    autocomplete?: boolean | undefined;
    /**
     * repasse ao DynamicFields
     */
    resolveCode?: boolean | undefined;
    /**
     * repasse ao DynamicFields
     */
    suggestOptions?: any | undefined;
    /**
     * sem isto, campo `lookup` com
     * `search` abre a pesquisa sozinho (SearchModal)
     */
    onLookupOpen?: ((field: string, extra: {
        term?: string;
    }) => void) | undefined;
    /**
     * instancia de SearchModal (criada sob demanda)
     */
    searchModal?: any | undefined;
    /**
     * onde a pesquisa em
     * cartoes guarda os campos escolhidos (default localStorage)
     */
    searchStore?: {
        get: Function;
        set: Function;
    } | undefined;
    /**
     * falha da `search` de um campo
     */
    onLookupError?: ((message: string) => void) | undefined;
    /**
     * depois de aplicar um layout carregado por `load`
     */
    onLoad?: ((layout: {
        tabs: any[];
        fields: any;
    }) => void) | undefined;
    onLoadError?: ((error: any) => void) | undefined;
};
import { SearchModal } from '../search-modal/search-modal.js';
declare namespace DEFAULT_TEXTS {
    let loading: string;
    let loadError: string;
    let retry: string;
    let noTabs: string;
    let untitledTab: string;
}
