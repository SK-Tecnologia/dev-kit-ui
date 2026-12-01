/**
 * resource-schedule-drag-drop.js
 * ----------------------------------------------------------------------------
 * Traduz "o cartao X foi solto na linha Y, coluna Z" e avisa quem o criou.
 * E o componente mais simples do catalogo: nao ha duracao a preservar nem
 * ciclo a validar - so identidade de destino.
 *
 *   const dd = new ResourceScheduleDragDrop({
 *       getCards: () => this.cards,
 *       onCardMove: ({cardId, rowId, columnKey}) => salvar(...)
 *   });
 *
 *   dd.connect(agenda);   // ou, a mao:
 *   new ResourceSchedule({
 *       onCardMove: (e) => dd.moveCard(e.cardId, e.rowId, e.columnKey)
 *   });
 *
 * Portado de components/SkAgendaTecnicos/SkAgendaTecnicosDragDrop.js do
 * modulo-manutecao-skms-all-addon. Mudou:
 *   - os handlers de DOM sairam (amarra #1): o arrasto e do componente de
 *     render, por delegacao;
 *   - `aposMover(cartaoId, linhaId, colunaKey)` virou `onCardMove({...})` - tres strings
 *     posicionais seguidas eram faceis de trocar de lugar sem ninguem notar;
 *   - `getCards` e NOVO e opcional. Com ele, soltar o cartao onde ele ja
 *     estava deixa de ser um movimento (nao grava nem redesenha), que e o
 *     mesmo cuidado que o PlanningTimelineDragDrop ja tinha e este nao.
 */
/**
 * @typedef {Object} ResourceScheduleDragDropOptions
 * @property {() => Object[]=} getCards lista ATUAL; sem ela, qualquer drop
 *   é tratado como movimento
 * @property {(e: {cardId, rowId, columnKey, card?}) => void=} onCardMove
 */
export class ResourceScheduleDragDrop {
    /** @param {ResourceScheduleDragDropOptions=} options */
    constructor(options?: ResourceScheduleDragDropOptions | undefined);
    options: ResourceScheduleDragDropOptions;
    /**
     * @param {string|number} cardId
     * @param {string|number} rowId nova linha
     * @param {string} columnKey nova coluna
     * @returns {{ok: boolean, reason?: 'no-card'|'no-change'}}
     */
    moveCard(cardId: string | number, rowId: string | number, columnKey: string): {
        ok: boolean;
        reason?: "no-card" | "no-change";
    };
    /**
     * Conveniência: liga este controller a uma instância de ResourceSchedule.
     * @param {Object} agenda
     * @returns {ResourceScheduleDragDrop}
     */
    connect(agenda: any): ResourceScheduleDragDrop;
}
export default ResourceScheduleDragDrop;
export type ResourceScheduleDragDropOptions = {
    /**
     * lista ATUAL; sem ela, qualquer drop
     * é tratado como movimento
     */
    getCards?: (() => any[]) | undefined;
    onCardMove?: ((e: {
        cardId: any;
        rowId: any;
        columnKey: any;
        card?: any;
    }) => void) | undefined;
};
