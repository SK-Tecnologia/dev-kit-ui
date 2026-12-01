/**
 * Campo que guarda a descricao de um lookup, por padrao: `<field>Description`.
 * Convencoes de dominio (ex.: `COD<X>` -> `DESCR<X>` do dicionario do ERP)
 * entram por `options.descriptionField`.
 *
 * @param {string} field
 * @returns {string|null}
 */
export function defaultDescriptionField(field: string): string | null;
/**
 * dd/mm/aaaa (+ hh:mm) a partir dos formatos aceitos, lidos explicitamente
 * (sem `new Date(string)`):
 *   - `dd/mm/aaaa` e `dd/mm/aaaa hh:mm[:ss]` (ja no formato de exibicao);
 *   - ISO `aaaa-mm-dd`, `aaaa-mm-ddThh:mm[:ss[.sss]]` - lido como horario
 *     LOCAL; so com fuso explicito (`Z`, `-03:00`) e convertido;
 *   - formato padrao do Gson sem adapter (`Nov 12, 2026 8:08:42 AM`);
 *   - `Date` e timestamp numerico.
 * Valor que nao parseia volta como veio, em vez de virar "Invalid Date".
 *
 * @param {*} value
 * @param {boolean=} withTime
 * @returns {string}
 */
export function formatDisplayDate(value: any, withTime?: boolean | undefined): string;
/**
 * HTML de um campo.
 * @param {DynamicField} campo
 * @param {Object} data
 * @param {DynamicFieldsOptions=} opts
 * @returns {string}
 */
export function renderField(campo: DynamicField, data: any, opts?: DynamicFieldsOptions | undefined): string;
/**
 * HTML dos grupos inteiros.
 * @param {Array<{title?: string, fields: DynamicField[]}>} groups
 * @param {Object=} data
 * @param {DynamicFieldsOptions=} opts
 * @returns {string}
 */
export function renderFields(groups: Array<{
    title?: string;
    fields: DynamicField[];
}>, data?: any | undefined, opts?: DynamicFieldsOptions | undefined): string;
/**
 * Forma funcional, para quem ja monta o HTML por fora com `renderFields()`.
 *
 * @param {HTMLElement} container
 * @param {Object} data mutado no lugar
 * @param {{onFieldChange?: Function, onLookupOpen?: Function}=} opts
 * @returns {DynamicFields}
 */
export function wire(container: HTMLElement, data: any, opts?: {
    onFieldChange?: Function;
    onLookupOpen?: Function;
} | undefined): DynamicFields;
export class DynamicFields {
    /** @param {DynamicFieldsOptions=} options */
    constructor(options?: DynamicFieldsOptions | undefined);
    /** @type {DynamicFieldsOptions} */
    options: DynamicFieldsOptions;
    _container: any;
    _datePicker: DatePicker;
    _onChange: (ev: any) => void;
    _onClick: (ev: any) => void;
    _lookup: LookupAutocomplete;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /** Autocomplete dos lookups (so quando algum campo tem `lookupSearch`). */
    _wireLookups(containerEl: any): void;
    /**
     * Delegacao no container, ligada uma vez. A origem percorria
     * cada campo e cada lupa dando addEventListener em cada, a cada render.
     */
    _wireEvents(containerEl: any): void;
    /**
     * Liga o calendario nos campos de data. Na origem o HTML saia com o
     * markup do picker mas quem precisava lembrar de instanciar o
     * DatePicker era a tela.
     */
    _wireDatePickers(containerEl: any): void;
    /**
     * Valores atuais lidos do DOM - inclusive digitacao ainda nao commitada
     * por `change`.
     * @returns {Object}
     */
    getValues(): any;
    _soltarListeners(): void;
    /** Solta listeners e o date picker. */
    destroy(): void;
}
export namespace DynamicFields {
    export { DEFAULT_TEXTS };
}
export default DynamicFields;
export type DynamicFieldType = "text" | "lookup" | "list" | "date" | "datetime" | "time" | "integer" | "decimal" | "textarea" | "boolean";
export type DynamicField = {
    /**
     * chave no objeto de dados
     */
    field: string;
    /**
     * default: o proprio `field`
     */
    label?: string | undefined;
    /**
     * default 'text'
     */
    type?: DynamicFieldType | undefined;
    /**
     * só marca o rótulo com *; não valida
     */
    required?: boolean | undefined;
    readOnly?: boolean | undefined;
    /**
     * para type 'list'
     */
    options?: Array<{
        value: any;
        label?: string;
    }> | undefined;
    /**
     * type 'boolean': valor gravado marcado (default
     * `options.booleanValues.trueValue`, senao `true`)
     */
    trueValue?: any | undefined;
    /**
     * type 'boolean': valor gravado desmarcado
     * (default `options.booleanValues.falseValue`, senao `false`)
     */
    falseValue?: any | undefined;
};
export type DynamicFieldsTexts = {
    /**
     * texto quando não há grupos
     */
    empty?: string | undefined;
    /**
     * tooltip/aria-label da lupa
     */
    search?: string | undefined;
    /**
     * tooltip da lupa fora de `lookupFields`
     */
    searchUnavailable?: string | undefined;
    codePlaceholder?: string | undefined;
    descriptionPlaceholder?: string | undefined;
    /**
     * placeholder da descricao com autocomplete
     */
    typeToSearch?: string | undefined;
    /**
     * aria-label do botao de limpar do lookup
     */
    clear?: string | undefined;
    /**
     * primeira opcao das listas
     */
    selectPlaceholder?: string | undefined;
    /**
     * aria-label do botao do calendario
     */
    openCalendar?: string | undefined;
    datePlaceholder?: string | undefined;
    datetimePlaceholder?: string | undefined;
    timePlaceholder?: string | undefined;
};
export type DynamicFieldsOptions = {
    groups?: Array<{
        title?: string;
        fields: DynamicField[];
    }> | undefined;
    /**
     * valores atuais; MUTADO no lugar a cada alteração
     */
    data?: any | undefined;
    /**
     * campos 'lookup' com busca de verdade
     */
    lookupFields?: string[] | undefined;
    /**
     *   onde fica a descricao de cada lookup (default `<field>Description`)
     */
    descriptionField?: ({
        [x: string]: string;
    } | ((field: string) => string | null)) | undefined;
    /**
     * por campo
     */
    placeholders?: {
        [x: string]: string;
    } | undefined;
    /**
     * default 'dk-field-'
     */
    idPrefix?: string | undefined;
    /**
     * texto quando não há grupos (atalho de texts.empty)
     */
    emptyText?: string | undefined;
    texts?: DynamicFieldsTexts | undefined;
    /**
     * padrao dos
     * campos 'boolean' que nao declaram os proprios (ex.: `{trueValue: 'S',
     * falseValue: 'N'}`)
     */
    booleanValues?: {
        trueValue?: any;
        falseValue?: any;
    } | undefined;
    /**
     *   busca de cada lookup para o AUTOCOMPLETE: `(term, {limit, isCurrent}) =>
     *   Item[] | {items} | Promise`. Campo em `lookupFields` com busca aqui ganha
     *   descricao editavel com sugestoes (LookupSuggest), botao limpar e
     *   resolucao do codigo digitado.
     */
    lookupSearch?: ({
        [x: string]: Function;
    } | ((field: string) => Function | null)) | undefined;
    /**
     * false desliga o autocomplete de todos
     * os campos (default true); por campo, `field.autocomplete: false`
     */
    autocomplete?: boolean | undefined;
    /**
     * codigo digitado busca a descricao e, sem
     * registro unico, abre a lupa filtrada (default true)
     */
    resolveCode?: boolean | undefined;
    /**
     * repasse ao LookupSuggest (`minChars`,
     * `debounceMs`, `limit`, `emptyText`...)
     */
    suggestOptions?: any | undefined;
    /**
     * falha da busca do
     * autocomplete ao resolver um codigo digitado
     */
    onLookupError?: ((message: string) => void) | undefined;
    onFieldChange?: ((field: string, value: any) => void) | undefined;
    /**
     *   lupa clicada (`extra` vazio) ou codigo digitado sem registro unico
     *   (`extra.term` = o codigo)
     */
    onLookupOpen?: ((field: string, extra: {
        term?: string;
    }) => void) | undefined;
};
import { DatePicker } from '../date-picker/date-picker.js';
import { LookupAutocomplete } from '../../internal/lookup-autocomplete.js';
/** @type {Required<DynamicFieldsTexts>} */
declare const DEFAULT_TEXTS: Required<DynamicFieldsTexts>;
