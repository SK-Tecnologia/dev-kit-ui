/**
 * @typedef {Object} FilterPanelTexts
 * @property {string=} apply botao "Aplicar"
 * @property {string=} all primeira opcao das listas ("Todos")
 * @property {string=} periodStart rotulo do lado inicial de um 'period'
 * @property {string=} periodEnd rotulo do lado final de um 'period'
 * @property {string=} search tooltip/aria-label da lupa
 * @property {string=} searchTitle titulo do modal ("Pesquisa: <label>")
 * @property {string=} typeToSearch placeholder da descricao com autocomplete
 * @property {string=} clear aria-label do botao de limpar do lookup
 * @property {string=} codePlaceholder
 * @property {string=} descriptionPlaceholder
 * @property {string=} datePlaceholder
 * @property {string=} openCalendar aria-label do botao do calendario
 */
/**
 * @typedef {Object} FilterPanelLookupItem
 * @property {string|number} code
 * @property {string} description
 * @property {string|number=} hiddenId
 */
/**
 * @typedef {Object} FilterPanelField
 * @property {string} field chave no objeto de valores
 * @property {string=} label
 * @property {'text'|'number'|'list'|'date'|'period'|'lookup'=} type default 'text'
 * @property {Array<{value: *, label?: string}>=} options para type 'list'
 * @property {boolean=} required só marca o rótulo com *; não valida
 * @property {(term: string, ctx?: {limit?: number, isCurrent?: () => boolean}) => *=} search
 *   obrigatório no type 'lookup'; devolve (ou resolve para)
 *   `FilterPanelLookupItem[]` ou `{items: FilterPanelLookupItem[]}`. Também
 *   alimenta o autocomplete da descrição.
 * @property {boolean=} autocomplete false: descrição só leitura, sem sugestões
 * @property {Object[]=} searchFields campos da pesquisa em cartões (ver SearchModal `fields`)
 * @property {() => *=} loadSearchFields alternativa a `searchFields`
 * @property {string=} searchStoreKey chave da escolha de campos (default `'search.<field>'`)
 * @property {number=} maxSearchFields default 8
 */
/**
 * @typedef {Object} FilterPanelOptions
 * @property {Array<{title: string, fields: FilterPanelField[]}>=} sections
 * @property {Object<string, *>=} initialValues
 * @property {(values: Object<string, *>) => void=} onApply só no clique em "Aplicar"
 * @property {Array<{label: string, icon?: string, onClick?: Function}>=} footerButtons
 * @property {{open: Function, renderData: Function}=} searchModal instância de
 *   SearchModal compartilhada com o resto da tela; obrigatória se houver
 *   campo type 'lookup'
 * @property {boolean=} autocomplete false desliga o autocomplete dos lookups
 *   (default true)
 * @property {{get: Function, set: Function}=} searchStore onde a pesquisa em
 *   cartões guarda os campos escolhidos (default localStorage)
 * @property {Object=} suggestOptions repasse ao LookupSuggest
 * @property {number=} defaultOpenSection índice da seção aberta (default 0)
 * @property {FilterPanelTexts=} texts
 */
export class FilterPanel {
    /** @param {FilterPanelOptions=} options */
    constructor(options?: FilterPanelOptions | undefined);
    /** @type {FilterPanelOptions} */
    options: FilterPanelOptions;
    _id: number;
    _secaoAberta: number;
    _valores: {
        [x: string]: any;
    };
    _containerEl: any;
    _datePicker: DatePicker;
    _debouncePesquisa: number;
    _onClick: (ev: any) => void;
    _lookup: LookupAutocomplete;
    /** Textos efetivos: default + `options.texts`. */
    get texts(): Required<FilterPanelTexts> & FilterPanelTexts;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /**
     * Valores atuais de TODOS os campos renderizados, lidos direto do DOM -
     * reflete digitacao em andamento, aplicada ou nao.
     * @returns {Object<string, *>}
     */
    getValues(): {
        [x: string]: any;
    };
    /** Reseta todos os campos (inclusive os dois lados de um 'period'). */
    clear(): void;
    /** @param {number} index -1 fecha todas */
    openSection(index: number): void;
    /**
     * Captura o que esta no DOM para servir de seed do proximo render. Le todo
     * `[data-field]`, o que inclui o input de descricao dos lookups (que
     * carrega `data-field="<field>Description"`).
     */
    _capturarValores(): void;
    _render(): void;
    /** Autocomplete dos lookups (ver internal/lookup-autocomplete.js). */
    _wireLookups(containerEl: any): void;
    _renderHTML(): string;
    _renderSecao(secao: any, indice: any): string;
    _renderRodape(): string;
    _renderCampo(campo: any): string;
    _renderLabel(label: any, obrigatorio: any): string;
    _renderCampoSimples(campo: any): string;
    _renderCampoData(field: any, label: any, obrigatorio: any): string;
    _htmlCampoData(field: any, valor: any): string;
    /**
     * UM listener no container, que sobrevive ao innerHTML ser refeito a cada
     * toggle de secao.
     */
    _wireEvents(containerEl: any): void;
    _wireDatePickers(containerEl: any): void;
    /** @returns {FilterPanelField|null} */
    _campoPorCodigo(field: any): FilterPanelField | null;
    /**
     * Abre o modal compartilhado (`options.searchModal`) chamando
     * `field.search(term)`.
     */
    _abrirPesquisa(field: any, term: any): Promise<void>;
    _soltarListeners(): void;
    /** Solta listeners, date picker e debounce pendente. */
    destroy(): void;
}
export namespace FilterPanel {
    export { DEFAULT_TEXTS };
}
export default FilterPanel;
export type FilterPanelTexts = {
    /**
     * botao "Aplicar"
     */
    apply?: string | undefined;
    /**
     * primeira opcao das listas ("Todos")
     */
    all?: string | undefined;
    /**
     * rotulo do lado inicial de um 'period'
     */
    periodStart?: string | undefined;
    /**
     * rotulo do lado final de um 'period'
     */
    periodEnd?: string | undefined;
    /**
     * tooltip/aria-label da lupa
     */
    search?: string | undefined;
    /**
     * titulo do modal ("Pesquisa: <label>")
     */
    searchTitle?: string | undefined;
    /**
     * placeholder da descricao com autocomplete
     */
    typeToSearch?: string | undefined;
    /**
     * aria-label do botao de limpar do lookup
     */
    clear?: string | undefined;
    codePlaceholder?: string | undefined;
    descriptionPlaceholder?: string | undefined;
    datePlaceholder?: string | undefined;
    /**
     * aria-label do botao do calendario
     */
    openCalendar?: string | undefined;
};
export type FilterPanelLookupItem = {
    code: string | number;
    description: string;
    hiddenId?: (string | number) | undefined;
};
export type FilterPanelField = {
    /**
     * chave no objeto de valores
     */
    field: string;
    label?: string | undefined;
    /**
     * default 'text'
     */
    type?: ("text" | "number" | "list" | "date" | "period" | "lookup") | undefined;
    /**
     * para type 'list'
     */
    options?: Array<{
        value: any;
        label?: string;
    }> | undefined;
    /**
     * só marca o rótulo com *; não valida
     */
    required?: boolean | undefined;
    /**
     *   obrigatório no type 'lookup'; devolve (ou resolve para)
     *   `FilterPanelLookupItem[]` ou `{items: FilterPanelLookupItem[]}`. Também
     *   alimenta o autocomplete da descrição.
     */
    search?: ((term: string, ctx?: {
        limit?: number;
        isCurrent?: () => boolean;
    }) => any) | undefined;
    /**
     * false: descrição só leitura, sem sugestões
     */
    autocomplete?: boolean | undefined;
    /**
     * campos da pesquisa em cartões (ver SearchModal `fields`)
     */
    searchFields?: any[] | undefined;
    /**
     * alternativa a `searchFields`
     */
    loadSearchFields?: (() => any) | undefined;
    /**
     * chave da escolha de campos (default `'search.<field>'`)
     */
    searchStoreKey?: string | undefined;
    /**
     * default 8
     */
    maxSearchFields?: number | undefined;
};
export type FilterPanelOptions = {
    sections?: Array<{
        title: string;
        fields: FilterPanelField[];
    }> | undefined;
    initialValues?: {
        [x: string]: any;
    } | undefined;
    /**
     * só no clique em "Aplicar"
     */
    onApply?: ((values: {
        [x: string]: any;
    }) => void) | undefined;
    footerButtons?: Array<{
        label: string;
        icon?: string;
        onClick?: Function;
    }> | undefined;
    /**
     * instância de
     * SearchModal compartilhada com o resto da tela; obrigatória se houver
     * campo type 'lookup'
     */
    searchModal?: {
        open: Function;
        renderData: Function;
    } | undefined;
    /**
     * false desliga o autocomplete dos lookups
     * (default true)
     */
    autocomplete?: boolean | undefined;
    /**
     * onde a pesquisa em
     * cartões guarda os campos escolhidos (default localStorage)
     */
    searchStore?: {
        get: Function;
        set: Function;
    } | undefined;
    /**
     * repasse ao LookupSuggest
     */
    suggestOptions?: any | undefined;
    /**
     * índice da seção aberta (default 0)
     */
    defaultOpenSection?: number | undefined;
    texts?: FilterPanelTexts | undefined;
};
import { DatePicker } from '../date-picker/date-picker.js';
import { LookupAutocomplete } from '../../internal/lookup-autocomplete.js';
/** @type {Required<FilterPanelTexts>} */
declare const DEFAULT_TEXTS: Required<FilterPanelTexts>;
