/**
 * @typedef {Object} ScheduleRow
 * @property {string|number} id
 * @property {string=} title
 * @property {string=} subtitle
 * @property {string[]=} badges
 * @property {boolean=} dropDisabled só origem de arrasto, nunca destino
 */
/**
 * @typedef {Object} ScheduleColumn
 * @property {string} key
 * @property {string=} topLabel
 * @property {string=} dayLabel
 * @property {boolean=} backlog coluna-balde, mais larga e sem capacidade
 * @property {boolean=} weekend
 * @property {boolean=} today
 */
/**
 * @typedef {Object} ScheduleCard
 * @property {string|number} id
 * @property {string|number} rowId
 * @property {string} columnKey
 * @property {string=} tag etiqueta curta à esquerda do título
 * @property {string=} tagColor cor do DADO (vem do registro, não do tema)
 * @property {string=} title
 * @property {string=} subtitle
 * @property {Array<{text: string, variant?: 'danger'|'warning'|'neutral'}>=} badges
 * @property {boolean=} overdue mostra o alerta de atraso
 * @property {string=} overdueText default 'Atrasada'
 * @property {string=} statusText
 * @property {string=} statusColor
 * @property {boolean=} draggable default true
 */
/**
 * @typedef {Object} ResourceScheduleOptions
 * @property {(cardId: string) => void=} onCardSelect
 * @property {(e: {cardId: string, rowId: string, columnKey: string}) => void=} onCardMove
 * @property {(rowId: string, columnKey: string) => void=} onCellClick
 */
export class ResourceSchedule {
    /** @param {ResourceScheduleOptions=} options */
    constructor(options?: ResourceScheduleOptions | undefined);
    /** @type {ResourceScheduleOptions} */
    options: ResourceScheduleOptions;
    _container: any;
    _linhas: any[];
    _colunas: any[];
    _cartoes: any[];
    _contexto: {};
    _listeners: any[];
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /**
     * @param {ScheduleRow[]} rows
     * @param {ScheduleColumn[]} columns
     * @param {ScheduleCard[]} cards
     * @param {{capacityByCell?: Object<string, string>, selectedId?: string|number}=} context
     */
    render(rows: ScheduleRow[], columns: ScheduleColumn[], cards: ScheduleCard[], context?: {
        capacityByCell?: {
            [x: string]: string;
        };
        selectedId?: string | number;
    } | undefined): void;
    _htmlLinha(linha: any, porCelula: any, template: any): string;
    _htmlCartao(cartao: any): string;
    _on(el: any, tipo: any, fn: any): void;
    _wireDelegacao(containerEl: any): void;
    clearDragOver(): void;
    _soltarListeners(): void;
    destroy(): void;
}
export default ResourceSchedule;
export type ScheduleRow = {
    id: string | number;
    title?: string | undefined;
    subtitle?: string | undefined;
    badges?: string[] | undefined;
    /**
     * só origem de arrasto, nunca destino
     */
    dropDisabled?: boolean | undefined;
};
export type ScheduleColumn = {
    key: string;
    topLabel?: string | undefined;
    dayLabel?: string | undefined;
    /**
     * coluna-balde, mais larga e sem capacidade
     */
    backlog?: boolean | undefined;
    weekend?: boolean | undefined;
    today?: boolean | undefined;
};
export type ScheduleCard = {
    id: string | number;
    rowId: string | number;
    columnKey: string;
    /**
     * etiqueta curta à esquerda do título
     */
    tag?: string | undefined;
    /**
     * cor do DADO (vem do registro, não do tema)
     */
    tagColor?: string | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    badges?: Array<{
        text: string;
        variant?: "danger" | "warning" | "neutral";
    }> | undefined;
    /**
     * mostra o alerta de atraso
     */
    overdue?: boolean | undefined;
    /**
     * default 'Atrasada'
     */
    overdueText?: string | undefined;
    statusText?: string | undefined;
    statusColor?: string | undefined;
    /**
     * default true
     */
    draggable?: boolean | undefined;
};
export type ResourceScheduleOptions = {
    onCardSelect?: ((cardId: string) => void) | undefined;
    onCardMove?: ((e: {
        cardId: string;
        rowId: string;
        columnKey: string;
    }) => void) | undefined;
    onCellClick?: ((rowId: string, columnKey: string) => void) | undefined;
};
