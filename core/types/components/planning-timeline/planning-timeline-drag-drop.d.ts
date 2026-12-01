/**
 * @typedef {Object} PlanningTimelineDragDropOptions
 * @property {() => Object[]} getBars lista ATUAL — função, e não array fixo
 * @property {(e: {barId, rowId, start, end, bar}) => void=} onBarMove
 */
export class PlanningTimelineDragDrop {
    /** @param {PlanningTimelineDragDropOptions} options */
    constructor(options: PlanningTimelineDragDropOptions);
    options: {};
    /**
     * @param {string|number} barId
     * @param {string|number} rowId nova linha
     * @param {string} start novo inicio 'YYYY-MM-DD'
     * @returns {{ok: boolean, reason?: 'no-bar'|'no-change', start?: string, end?: string}}
     */
    moveBar(barId: string | number, rowId: string | number, start: string): {
        ok: boolean;
        reason?: "no-bar" | "no-change";
        start?: string;
        end?: string;
    };
    /**
     * Conveniência: liga este controller a uma instância de PlanningTimeline.
     * @param {Object} timeline
     * @returns {PlanningTimelineDragDrop}
     */
    connect(timeline: any): PlanningTimelineDragDrop;
}
export default PlanningTimelineDragDrop;
export type PlanningTimelineDragDropOptions = {
    /**
     * lista ATUAL — função, e não array fixo
     */
    getBars: () => any[];
    onBarMove?: ((e: {
        barId: any;
        rowId: any;
        start: any;
        end: any;
        bar: any;
    }) => void) | undefined;
};
