export class DayBoardDragDrop {
    /** @param {DayBoardDragDropOptions=} options */
    constructor(options?: DayBoardDragDropOptions | undefined);
    options: DayBoardDragDropOptions;
    _acharCartao(cardId: any): {
        cartao: any;
        conhecido: boolean;
    };
    /**
     * @param {string|number} cardId
     * @param {string} columnKey coluna de destino
     * @returns {{ok: boolean, reason?: 'no-card'|'no-change'}}
     */
    moveCard(cardId: string | number, columnKey: string): {
        ok: boolean;
        reason?: "no-card" | "no-change";
    };
    /**
     * @param {string|number} resourceId
     * @param {string|number} cardId cartão de destino
     * @returns {{ok: boolean, reason?: 'no-resource'|'no-card'|'not-accepted'|'duplicate'}}
     */
    dropResource(resourceId: string | number, cardId: string | number): {
        ok: boolean;
        reason?: "no-resource" | "no-card" | "not-accepted" | "duplicate";
    };
    /**
     * Conveniência: assume o `onCardMove` e o `onResourceDrop` de um DayBoard.
     * @param {Object} quadro
     * @returns {DayBoardDragDrop}
     */
    connect(quadro: any): DayBoardDragDrop;
}
export default DayBoardDragDrop;
export type DayBoardDragDropOptions = {
    /**
     * lista ATUAL de cartões; sem ela, todo
     * drop é repassado
     */
    getCards?: (() => any[]) | undefined;
    onCardMove?: ((e: {
        cardId: string;
        columnKey: string;
        fromColumnKey: string | null;
        card: any | null;
    }) => void) | undefined;
    onResourceDrop?: ((e: {
        resourceId: string;
        cardId: string;
        card: any | null;
    }) => void) | undefined;
};
