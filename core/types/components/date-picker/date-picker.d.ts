/**
 * @typedef {Object} DatePickerOptions
 * @property {DatePickerTexts=} texts sobrescreve os textos exibidos
 */
export class DatePicker {
    /** @param {DatePickerOptions=} options */
    constructor(options?: DatePickerOptions | undefined);
    /** @type {DatePickerOptions} */
    options: DatePickerOptions;
    /** @type {Required<DatePickerTexts>} */
    texts: Required<DatePickerTexts>;
    /** @type {Object<string, Object>} estado do popup por campo */
    pickerState: {
        [x: string]: any;
    };
    /** @type {Object<string, 'date'|'datetime'|'time'>} type por campo */
    fieldType: {
        [x: string]: "time" | "date" | "datetime";
    };
    /** @type {Array<{el: HTMLElement, type: string, fn: Function, captura?: boolean}>} */
    _listeners: Array<{
        el: HTMLElement;
        type: string;
        fn: Function;
        captura?: boolean;
    }>;
    /** @type {Set<string>} ids de campo ligados */
    activePickers: Set<string>;
    /** @type {Map<string, HTMLElement>} elemento ligado hoje em cada id */
    _boundEl: Map<string, HTMLElement>;
    _on(el: any, type: any, fn: any, id: any): void;
    /** Solta os listeners ligados a um id (o elemento anterior daquele id). */
    _unbindId(id: any): void;
    /**
     * @param {HTMLInputElement|string} input elemento ou id
     * @param {'date'|'datetime'|'time'=} type default 'date'. Tipo fora da
     *   lista cai em 'date' com um console.warn (uma vez por tipo)
     */
    attachTo(input: HTMLInputElement | string, type?: ("date" | "datetime" | "time") | undefined): void;
    /** Solta os listeners deste picker e remove os popups que ele criou. */
    destroy(): void;
    togglePicker(fieldId: any): void;
    /**
     * O popup abre alinhado a esquerda e para BAIXO por padrao. Num campo
     * estreito ou perto da borda de um container que recorta
     * (overflow != visible), isso o deixa cortado. Aqui medimos o primeiro
     * ancestral que recorta, nos dois eixos, e corrigimos: alinhar pela
     * direita (.dk-date-picker--right), abrir para cima (.dk-date-picker--up) ou -
     * quando aquele ancestral e `overflow:hidden`, isto e, nem rolar ate o
     * conteudo cortado e possivel - fugir para `position:fixed` na viewport.
     */
    adjustAlignment(fieldId: any): void;
    /**
     * True se o primeiro ancestral que recorta verticalmente deixa rolar ate
     * o conteudo cortado (auto/scroll); false se for hidden/clip. Chegar na
     * viewport sem nenhum ancestral que recorte conta como true (e a rolagem
     * da propria pagina).
     */
    ancestorAllowsScroll(el: any): boolean;
    /**
     * Ultimo recurso: nem embaixo nem em cima coube dentro do ancestral que
     * recorta, e ele e `overflow:hidden`. Sai do fluxo (coordenadas de
     * viewport) para nao ficar cortado e inacessivel para sempre.
     */
    _fixarNaViewport(picker: any, wrapperRect: any, pickerWidth: any, pickerHeight: any): void;
    /**
     * Borda do primeiro ancestral com overflow != visible nesse lado (em
     * coordenada de viewport), ou a borda da viewport se nenhum recortar.
     * @param {HTMLElement} el
     * @param {'right'|'bottom'|'top'} lado
     */
    clipLimit(el: HTMLElement, lado: "right" | "bottom" | "top"): number;
    closePicker(fieldId: any): void;
    renderPicker(fieldId: any): void;
    buildCalendarHtml(state: any): string;
    buildTimeRowHtml(state: any): string;
    buildActionsHtml(): string;
    shiftMonth(fieldId: any, delta: any): void;
    pickDay(fieldId: any, day: any): void;
    setNow(fieldId: any): void;
    commit(fieldId: any): void;
    /**
     * Normaliza um valor digitado, ou null se invalido.
     * @param {string} raw
     * @param {'date'|'datetime'|'time'} type
     * @returns {string|null}
     */
    parseValue(raw: string, type: "date" | "datetime" | "time"): string | null;
    parseDateOnly(raw: any): string;
    parseTimeOnly(raw: any): string;
    parseFieldDate(ddmmyyyy: any): Date;
    /**
     * Mascara progressiva enquanto o usuario digita.
     * @param {string} raw
     * @param {'date'|'datetime'|'time'} type
     * @returns {string}
     */
    maskInput(raw: string, type: "date" | "datetime" | "time"): string;
    maskDatePart(digits: any): any;
    pad(n: any): string;
    /** Valor de "agora" no formato do tipo. */
    nowStr(type: any): string;
}
export namespace DatePicker {
    export { TYPE_DATE };
    export { TYPE_DATETIME };
    export { TYPE_TIME };
    export { DEFAULT_TEXTS };
}
export default DatePicker;
export type DatePickerTexts = {
    /**
     * 12 nomes de mes
     */
    months?: string[] | undefined;
    /**
     * 7 iniciais, a partir de domingo
     */
    weekdays?: string[] | undefined;
    /**
     * botao "Agora"
     */
    now?: string | undefined;
    /**
     * botao "OK"
     */
    ok?: string | undefined;
    /**
     * aria-label
     */
    prevMonth?: string | undefined;
    /**
     * aria-label
     */
    nextMonth?: string | undefined;
    /**
     * aria-label
     */
    hour?: string | undefined;
    /**
     * aria-label
     */
    minute?: string | undefined;
};
export type DatePickerOptions = {
    /**
     * sobrescreve os textos exibidos
     */
    texts?: DatePickerTexts | undefined;
};
declare const TYPE_DATE: "date";
declare const TYPE_DATETIME: "datetime";
declare const TYPE_TIME: "time";
/**
 * @typedef {Object} DatePickerTexts
 * @property {string[]=} months 12 nomes de mes
 * @property {string[]=} weekdays 7 iniciais, a partir de domingo
 * @property {string=} now botao "Agora"
 * @property {string=} ok botao "OK"
 * @property {string=} prevMonth aria-label
 * @property {string=} nextMonth aria-label
 * @property {string=} hour aria-label
 * @property {string=} minute aria-label
 */
/** @type {Required<DatePickerTexts>} */
declare const DEFAULT_TEXTS: Required<DatePickerTexts>;
