/** @param {string} dateA @param {string} dateB @returns {number} dias inteiros de A ate B */
export function diffDays(dateA: string, dateB: string): number;
/** @param {string} date 'YYYY-MM-DD' @param {number} days @returns {string} 'YYYY-MM-DD' */
export function addDays(date: string, days: number): string;
/**
 * @typedef {Object} TimelineRow
 * @property {string|number} id mesmo id da linha correspondente na árvore
 * @property {number=} heightPx medida do DOM da árvore (default 44)
 * @property {boolean=} highlighted
 */
/**
 * @typedef {Object} TimelineColumn
 * @property {string} date 'YYYY-MM-DD'
 * @property {string=} topLabel ex. 'SEG'
 * @property {string=} dayLabel ex. '12'
 * @property {boolean=} weekend
 * @property {boolean=} today
 */
/**
 * @typedef {Object} TimelineBar
 * @property {string|number} id
 * @property {string|number} rowId
 * @property {string} start 'YYYY-MM-DD'
 * @property {string} end 'YYYY-MM-DD'
 * @property {string=} color
 * @property {string=} label
 * @property {string|number=} count
 * @property {'solid'|'outline'|'muted'=} variant default 'solid' (fundo na
 *   cor); 'outline' = "tíquete" (fundo claro + faixa e texto na cor);
 *   'muted' = fundo claro + faixa na cor, texto neutro
 * @property {boolean=} warning mostra o ícone de alerta
 * @property {boolean=} draggable default true
 */
/**
 * @typedef {Object} PlanningTimelineOptions
 * @property {(barId: string) => void=} onBarSelect
 * @property {(rowId: string, date: string) => void=} onCellClick
 * @property {(e: {barId: string, rowId: string, date: string}) => void=} onBarMove
 * @property {string=} warningTooltip default 'Pendência'
 */
export class PlanningTimeline {
    /** @param {PlanningTimelineOptions=} options */
    constructor(options?: PlanningTimelineOptions | undefined);
    /** @type {PlanningTimelineOptions} */
    options: PlanningTimelineOptions;
    _container: any;
    _linhas: any[];
    _colunas: any[];
    _barras: any[];
    _contexto: {};
    /** Slot de cada barra no dia expandido — por id, não no objeto do host. */
    _slots: {};
    _listeners: any[];
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /**
     * @param {TimelineRow[]} rows na MESMA ordem da árvore ao lado
     * @param {TimelineColumn[]} columns
     * @param {TimelineBar[]} bars
     * @param {{selectedId?: string|number}=} context
     */
    render(rows: TimelineRow[], columns: TimelineColumn[], bars: TimelineBar[], context?: {
        selectedId?: string | number;
    } | undefined): void;
    /**
     * Quantas trilhas cada dia precisa e onde cada uma começa.
     * @returns {{colStart: number[], colSlots: number[]}}
     */
    _calcularSlots(): {
        colStart: number[];
        colSlots: number[];
    };
    _htmlCabecalho(c: any, idx: any, colStart: any, colSlots: any): string;
    _htmlCelula(linha: any, c: any, idx: any, gridRow: any, colStart: any, colSlots: any): string;
    _htmlBarra(barra: any, gridRow: any, colStart: any, colSlots: any): string;
    _on(el: any, tipo: any, fn: any): void;
    _wireDelegacao(containerEl: any): void;
    clearDragOver(): void;
    _soltarListeners(): void;
    destroy(): void;
}
export default PlanningTimeline;
export type TimelineRow = {
    /**
     * mesmo id da linha correspondente na árvore
     */
    id: string | number;
    /**
     * medida do DOM da árvore (default 44)
     */
    heightPx?: number | undefined;
    highlighted?: boolean | undefined;
};
export type TimelineColumn = {
    /**
     * 'YYYY-MM-DD'
     */
    date: string;
    /**
     * ex. 'SEG'
     */
    topLabel?: string | undefined;
    /**
     * ex. '12'
     */
    dayLabel?: string | undefined;
    weekend?: boolean | undefined;
    today?: boolean | undefined;
};
export type TimelineBar = {
    id: string | number;
    rowId: string | number;
    /**
     * 'YYYY-MM-DD'
     */
    start: string;
    /**
     * 'YYYY-MM-DD'
     */
    end: string;
    color?: string | undefined;
    label?: string | undefined;
    count?: (string | number) | undefined;
    /**
     * default 'solid' (fundo na
     * cor); 'outline' = "tíquete" (fundo claro + faixa e texto na cor);
     * 'muted' = fundo claro + faixa na cor, texto neutro
     */
    variant?: ("solid" | "outline" | "muted") | undefined;
    /**
     * mostra o ícone de alerta
     */
    warning?: boolean | undefined;
    /**
     * default true
     */
    draggable?: boolean | undefined;
};
export type PlanningTimelineOptions = {
    onBarSelect?: ((barId: string) => void) | undefined;
    onCellClick?: ((rowId: string, date: string) => void) | undefined;
    onBarMove?: ((e: {
        barId: string;
        rowId: string;
        date: string;
    }) => void) | undefined;
    /**
     * default 'Pendência'
     */
    warningTooltip?: string | undefined;
};
