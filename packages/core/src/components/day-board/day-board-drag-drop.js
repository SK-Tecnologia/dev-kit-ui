/**
 * day-board-drag-drop.js
 * ----------------------------------------------------------------------------
 * Regras dos dois arrastes do DayBoard, sem DOM:
 *   - cartao solto numa coluna        -> moveCard(cardId, columnKey)
 *   - recurso solto dentro de um cartao -> dropResource(resourceId, cardId)
 *
 *   const dd = new DayBoardDragDrop({
 *       getCards: () => cards,
 *       onCardMove: ({cardId, columnKey}) => api.mover(cardId, columnKey),
 *       onResourceDrop: ({resourceId, cardId}) => api.alocar(resourceId, cardId)
 *   });
 *   dd.connect(quadro);
 *
 * Portado de components/SkQuadroDiario/SkQuadroDiarioDragDrop.js do
 * modulo-manutecao-skms-all-addon. Mudou:
 *   - os handlers de DOM (onCartaoDragStart, onColunaDrop...) sairam: o
 *     arrasto e do componente de render, por delegacao;
 *   - `aoMoverCartao(cartaoId, colunaKey)` / `aoSoltarItem(itemId, cartaoId)`
 *     viraram `onCardMove({...})` / `onResourceDrop({...})`;
 *   - `getCards` e NOVO e opcional. Com ele, soltar o cartao na coluna onde
 *     ja estava nao e movimento, e soltar um recurso que ja e chip do cartao
 *     nao e alocacao - a origem gravava (e recarregava a tela) nos dois casos.
 */

/**
 * @typedef {Object} DayBoardDragDropOptions
 * @property {() => Object[]=} getCards lista ATUAL de cartões; sem ela, todo
 *   drop é repassado
 * @property {(e: {cardId: string, columnKey: string, fromColumnKey: string|null, card: Object|null}) => void=} onCardMove
 * @property {(e: {resourceId: string, cardId: string, card: Object|null}) => void=} onResourceDrop
 */

const vazio = (v) => v == null || v === '';

export class DayBoardDragDrop {
    /** @param {DayBoardDragDropOptions=} options */
    constructor(options) {
        this.options = options || {};
    }

    _acharCartao(cardId) {
        if (typeof this.options.getCards !== 'function') {
            return {cartao: null, conhecido: false};
        }
        const cartoes = this.options.getCards() || [];
        return {cartao: cartoes.find((c) => String(c.id) === String(cardId)) || null, conhecido: true};
    }

    /**
     * @param {string|number} cardId
     * @param {string} columnKey coluna de destino
     * @returns {{ok: boolean, reason?: 'no-card'|'no-change'}}
     */
    moveCard(cardId, columnKey) {
        if (vazio(cardId) || vazio(columnKey)) {
            return {ok: false, reason: 'no-card'};
        }
        const {cartao, conhecido} = this._acharCartao(cardId);
        if (conhecido && !cartao) {
            return {ok: false, reason: 'no-card'};
        }
        // Soltar na mesma coluna não é movimento: evita gravar e redesenhar à toa.
        if (cartao && String(cartao.columnKey) === String(columnKey)) {
            return {ok: false, reason: 'no-change'};
        }
        if (typeof this.options.onCardMove === 'function') {
            this.options.onCardMove({
                cardId: String(cardId),
                columnKey: String(columnKey),
                fromColumnKey: cartao ? String(cartao.columnKey) : null,
                card: cartao
            });
        }
        return {ok: true};
    }

    /**
     * @param {string|number} resourceId
     * @param {string|number} cardId cartão de destino
     * @returns {{ok: boolean, reason?: 'no-resource'|'no-card'|'not-accepted'|'duplicate'}}
     */
    dropResource(resourceId, cardId) {
        if (vazio(resourceId)) {
            return {ok: false, reason: 'no-resource'};
        }
        if (vazio(cardId)) {
            return {ok: false, reason: 'no-card'};
        }
        const {cartao, conhecido} = this._acharCartao(cardId);
        if (conhecido && !cartao) {
            return {ok: false, reason: 'no-card'};
        }
        if (cartao && cartao.acceptsResources === false) {
            return {ok: false, reason: 'not-accepted'};
        }
        // O chip de um recurso alocado tem o id do recurso: já está lá.
        if (cartao && (cartao.chips || []).some((ch) => String(ch.id) === String(resourceId))) {
            return {ok: false, reason: 'duplicate'};
        }
        if (typeof this.options.onResourceDrop === 'function') {
            this.options.onResourceDrop({resourceId: String(resourceId), cardId: String(cardId), card: cartao});
        }
        return {ok: true};
    }

    /**
     * Conveniência: assume o `onCardMove` e o `onResourceDrop` de um DayBoard.
     * @param {Object} quadro
     * @returns {DayBoardDragDrop}
     */
    connect(quadro) {
        if (quadro && quadro.options) {
            quadro.options.onCardMove = ({cardId, columnKey}) => this.moveCard(cardId, columnKey);
            quadro.options.onResourceDrop = ({resourceId, cardId}) => this.dropResource(resourceId, cardId);
        }
        return this;
    }
}

export default DayBoardDragDrop;
