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
    constructor(options) {
        this.options = options || {};
    }

    /**
     * @param {string|number} cardId
     * @param {string|number} rowId nova linha
     * @param {string} columnKey nova coluna
     * @returns {{ok: boolean, reason?: 'no-card'|'no-change'}}
     */
    moveCard(cardId, rowId, columnKey) {
        if (!cardId || rowId == null || columnKey == null) {
            return {ok: false, reason: 'no-card'};
        }

        let cartao = null;
        if (typeof this.options.getCards === 'function') {
            const cartoes = this.options.getCards() || [];
            cartao = cartoes.find((c) => String(c.id) === String(cardId)) || null;
            if (!cartao) {
                return {ok: false, reason: 'no-card'};
            }
            // Soltar no mesmo lugar não é movimento: evita gravar e
            // redesenhar à toa.
            if (String(cartao.rowId) === String(rowId)
                && String(cartao.columnKey) === String(columnKey)) {
                return {ok: false, reason: 'no-change'};
            }
        }

        if (typeof this.options.onCardMove === 'function') {
            this.options.onCardMove({cardId, rowId, columnKey, card: cartao});
        }
        return {ok: true};
    }

    /**
     * Conveniência: liga este controller a uma instância de ResourceSchedule.
     * @param {Object} agenda
     * @returns {ResourceScheduleDragDrop}
     */
    connect(agenda) {
        if (agenda && agenda.options) {
            agenda.options.onCardMove = ({cardId, rowId, columnKey}) =>
                this.moveCard(cardId, rowId, columnKey);
        }
        return this;
    }
}

export default ResourceScheduleDragDrop;
