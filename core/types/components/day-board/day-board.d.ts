/**
 * @typedef {Object} DayBoardColumn
 * @property {string} key identidade da coluna (data ISO, 'backlog'...)
 * @property {string=} topLabel linha de cima do cabeçalho ("SEG")
 * @property {string=} dayLabel linha de baixo ("30/11")
 * @property {string=} footer texto pequeno sob o cabeçalho ("6h previstas")
 * @property {boolean=} backlog coluna-balde, mais larga e com fundo próprio
 * @property {boolean=} weekend
 * @property {boolean=} today
 * @property {string=} emptyText texto da coluna vazia (sobrepõe `texts`)
 */
/**
 * @typedef {Object} DayBoardChip
 * @property {string|number} id normalmente o id do recurso alocado
 * @property {string} text
 * @property {boolean=} highlighted destaque (ex.: responsável)
 * @property {string=} warning texto de alerta: pinta o chip e vira tooltip
 * @property {boolean=} removable default true (só vale com `onChipRemove`)
 */
/**
 * @typedef {Object} DayBoardBadge
 * @property {string} text
 * @property {'success'|'danger'|'warning'|'info'|'neutral'=} variant default 'neutral'
 */
/**
 * @typedef {Object} DayBoardCard
 * @property {string|number} id
 * @property {string} columnKey coluna em que o cartão está
 * @property {string=} tag etiqueta curta à esquerda do título
 * @property {string=} tagColor cor do DADO (vem do registro, não do tema)
 * @property {string=} title
 * @property {string=} subtitle
 * @property {DayBoardBadge[]=} badges
 * @property {DayBoardChip[]=} chips recursos alocados no cartão
 * @property {string=} chipsEmptyText texto sem chips (sobrepõe `texts.emptyChips`)
 * @property {string=} statusText
 * @property {string=} statusColor
 * @property {boolean=} draggable default true
 * @property {boolean=} acceptsResources default true: aceita recurso solto
 */
/**
 * @typedef {Object} DayBoardResource
 * @property {string|number} id
 * @property {string} title
 * @property {string=} subtitle
 * @property {string=} info texto à direita ("4 / 8h")
 * @property {Array<string|DayBoardBadge>=} badges
 * @property {boolean=} draggable default true
 */
/**
 * @typedef {Object} DayBoardTexts
 * @property {string=} emptyColumn
 * @property {string=} emptyBacklog
 * @property {string=} emptyChips
 * @property {string=} emptyResources
 * @property {string=} highlight tooltip da estrela num chip não destacado
 * @property {string=} highlighted tooltip da estrela num chip destacado
 * @property {string=} removeChip tooltip do X do chip
 */
/**
 * @typedef {Object} DayBoardOptions
 * @property {DayBoardColumn[]=} columns
 * @property {DayBoardCard[]=} cards
 * @property {DayBoardResource[]=} resources paleta; sem array, não há paleta
 * @property {string|number=} selectedId cartão destacado (comparado como texto)
 * @property {DayBoardTexts=} texts
 * @property {(cardId: string) => void=} onCardSelect
 * @property {(e: {cardId: string, columnKey: string, fromColumnKey: string|null}) => void=} onCardMove
 * @property {(e: {resourceId: string, cardId: string}) => void=} onResourceDrop
 * @property {(e: {cardId: string, chipId: string}) => void=} onChipRemove
 *   sem ela, o X do chip não é desenhado
 * @property {(e: {cardId: string, chipId: string, highlighted: boolean}) => void=} onChipHighlight
 *   sem ela, a estrela não é botão (o chip destacado só mostra a estrela)
 */
export class DayBoard {
    /** @param {DayBoardOptions=} options */
    constructor(options?: DayBoardOptions | undefined);
    /** @type {DayBoardOptions} */
    options: DayBoardOptions;
    _container: any;
    _paletteEl: any;
    _listeners: any[];
    _paletteListeners: any[];
    /** @type {{type: 'card'|'resource', id: string, fromColumnKey?: string|null}|null} */
    _dragging: {
        type: "card" | "resource";
        id: string;
        fromColumnKey?: string | null;
    } | null;
    /**
     * Liga a delegação em `containerEl` (uma vez por container) e desenha.
     * Chamar de novo redesenha com as `options` atuais.
     * @param {HTMLElement} containerEl
     */
    mount(containerEl: HTMLElement): void;
    /**
     * Desenha a paleta de recursos num container separado (em vez de dentro
     * do quadro). Idempotente como `mount`.
     * @param {HTMLElement} paletteEl
     */
    mountPalette(paletteEl: HTMLElement): void;
    /** Remove o realce de coluna/cartão-alvo. */
    clearDragOver(): void;
    /** Solta os listeners (não limpa o HTML). */
    destroy(): void;
    _texts(): {
        emptyColumn: string;
        emptyBacklog: string;
        emptyChips: string;
        emptyResources: string;
        highlight: string;
        highlighted: string;
        removeChip: string;
    } & DayBoardTexts;
    _render(): void;
    _htmlColumn(col: any, cartoes: any, texts: any): string;
    _htmlBadge(b: any): string;
    _htmlChip(chip: any, texts: any): string;
    _htmlCard(c: any, texts: any): string;
    _htmlPalette(recursos: any, texts: any): string;
    _on(lista: any, el: any, tipo: any, fn: any): void;
    _soltar(lista: any): void;
    _iniciarArraste(ev: any, el: any, arraste: any): void;
    _fimArraste(ev: any): void;
    _marcar(el: any, classe: any): void;
    /** Alvo válido do arraste em curso, ou null. */
    _alvo(ev: any): {
        el: any;
        classe: string;
    };
    /** dragstart/dragend: valem para a paleta (embutida ou separada) e para os cartões. */
    _wirePalette(raiz: any, lista: any): void;
    _wireBoard(raiz: any): void;
}
export default DayBoard;
export type DayBoardColumn = {
    /**
     * identidade da coluna (data ISO, 'backlog'...)
     */
    key: string;
    /**
     * linha de cima do cabeçalho ("SEG")
     */
    topLabel?: string | undefined;
    /**
     * linha de baixo ("30/11")
     */
    dayLabel?: string | undefined;
    /**
     * texto pequeno sob o cabeçalho ("6h previstas")
     */
    footer?: string | undefined;
    /**
     * coluna-balde, mais larga e com fundo próprio
     */
    backlog?: boolean | undefined;
    weekend?: boolean | undefined;
    today?: boolean | undefined;
    /**
     * texto da coluna vazia (sobrepõe `texts`)
     */
    emptyText?: string | undefined;
};
export type DayBoardChip = {
    /**
     * normalmente o id do recurso alocado
     */
    id: string | number;
    text: string;
    /**
     * destaque (ex.: responsável)
     */
    highlighted?: boolean | undefined;
    /**
     * texto de alerta: pinta o chip e vira tooltip
     */
    warning?: string | undefined;
    /**
     * default true (só vale com `onChipRemove`)
     */
    removable?: boolean | undefined;
};
export type DayBoardBadge = {
    text: string;
    /**
     * default 'neutral'
     */
    variant?: ("success" | "danger" | "warning" | "info" | "neutral") | undefined;
};
export type DayBoardCard = {
    id: string | number;
    /**
     * coluna em que o cartão está
     */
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
    badges?: DayBoardBadge[] | undefined;
    /**
     * recursos alocados no cartão
     */
    chips?: DayBoardChip[] | undefined;
    /**
     * texto sem chips (sobrepõe `texts.emptyChips`)
     */
    chipsEmptyText?: string | undefined;
    statusText?: string | undefined;
    statusColor?: string | undefined;
    /**
     * default true
     */
    draggable?: boolean | undefined;
    /**
     * default true: aceita recurso solto
     */
    acceptsResources?: boolean | undefined;
};
export type DayBoardResource = {
    id: string | number;
    title: string;
    subtitle?: string | undefined;
    /**
     * texto à direita ("4 / 8h")
     */
    info?: string | undefined;
    badges?: Array<string | DayBoardBadge> | undefined;
    /**
     * default true
     */
    draggable?: boolean | undefined;
};
export type DayBoardTexts = {
    emptyColumn?: string | undefined;
    emptyBacklog?: string | undefined;
    emptyChips?: string | undefined;
    emptyResources?: string | undefined;
    /**
     * tooltip da estrela num chip não destacado
     */
    highlight?: string | undefined;
    /**
     * tooltip da estrela num chip destacado
     */
    highlighted?: string | undefined;
    /**
     * tooltip do X do chip
     */
    removeChip?: string | undefined;
};
export type DayBoardOptions = {
    columns?: DayBoardColumn[] | undefined;
    cards?: DayBoardCard[] | undefined;
    /**
     * paleta; sem array, não há paleta
     */
    resources?: DayBoardResource[] | undefined;
    /**
     * cartão destacado (comparado como texto)
     */
    selectedId?: (string | number) | undefined;
    texts?: DayBoardTexts | undefined;
    onCardSelect?: ((cardId: string) => void) | undefined;
    onCardMove?: ((e: {
        cardId: string;
        columnKey: string;
        fromColumnKey: string | null;
    }) => void) | undefined;
    onResourceDrop?: ((e: {
        resourceId: string;
        cardId: string;
    }) => void) | undefined;
    /**
     *   sem ela, o X do chip não é desenhado
     */
    onChipRemove?: ((e: {
        cardId: string;
        chipId: string;
    }) => void) | undefined;
    /**
     *   sem ela, a estrela não é botão (o chip destacado só mostra a estrela)
     */
    onChipHighlight?: ((e: {
        cardId: string;
        chipId: string;
        highlighted: boolean;
    }) => void) | undefined;
};
