/**
 * SkAgendaTecnicosDragDrop.js
 * ----------------------------------------------------------------------------
 * Traduz "o cartao X foi solto na linha Y, coluna Z" e avisa quem o criou.
 * E o componente mais simples do catalogo: nao ha duracao a preservar nem
 * ciclo a validar - so identidade de destino.
 *
 *   const dd = new SkAgendaTecnicosDragDrop({
 *       obterCartoes: () => this.cartoes,
 *       aposMover: ({cartaoId, linhaId, colunaKey}) => salvar(...)
 *   });
 *
 *   new SkAgendaTecnicos({
 *       onMoverCartao: (e) => dd.moverCartao(e.cartaoId, e.linhaId, e.colunaKey)
 *   });
 *
 * Portado de components/SkAgendaTecnicos/SkAgendaTecnicosDragDrop.js do
 * modulo-manutecao-skms-all-addon. Mudou:
 *   - os handlers de DOM sairam (amarra #1): o arrasto e do componente de
 *     render, por delegacao;
 *   - `aposMover(cartaoId, linhaId, colunaKey)` virou objeto - tres strings
 *     posicionais seguidas eram faceis de trocar de lugar sem ninguem notar;
 *   - `obterCartoes` e NOVO e opcional. Com ele, soltar o cartao onde ele ja
 *     estava deixa de ser um movimento (nao grava nem redesenha), que e o
 *     mesmo cuidado que o SkPlanningTimelineDragDrop ja tinha e este nao.
 */

/**
 * @typedef {Object} SkAgendaTecnicosDragDropOptions
 * @property {() => Object[]=} obterCartoes lista ATUAL; sem ela, qualquer drop
 *   é tratado como movimento
 * @property {(e: {cartaoId, linhaId, colunaKey, cartao?}) => void=} aposMover
 */

export class SkAgendaTecnicosDragDrop {
    /** @param {SkAgendaTecnicosDragDropOptions=} options */
    constructor(options) {
        this.options = options || {};
    }

    /**
     * @param {string|number} cartaoId
     * @param {string|number} novaLinhaId
     * @param {string} novaColunaKey
     * @returns {{ok: boolean, motivo?: 'sem-cartao'|'sem-mudanca'}}
     */
    moverCartao(cartaoId, novaLinhaId, novaColunaKey) {
        if (!cartaoId || novaLinhaId == null || novaColunaKey == null) {
            return {ok: false, motivo: 'sem-cartao'};
        }

        let cartao = null;
        if (typeof this.options.obterCartoes === 'function') {
            const cartoes = this.options.obterCartoes() || [];
            cartao = cartoes.find((c) => String(c.id) === String(cartaoId)) || null;
            if (!cartao) {
                return {ok: false, motivo: 'sem-cartao'};
            }
            // Soltar no mesmo lugar não é movimento: evita gravar e
            // redesenhar à toa.
            if (String(cartao.linhaId) === String(novaLinhaId)
                && String(cartao.colunaKey) === String(novaColunaKey)) {
                return {ok: false, motivo: 'sem-mudanca'};
            }
        }

        if (typeof this.options.aposMover === 'function') {
            this.options.aposMover({
                cartaoId,
                linhaId: novaLinhaId,
                colunaKey: novaColunaKey,
                cartao
            });
        }
        return {ok: true};
    }

    /**
     * Conveniência: liga este controller a uma instância de SkAgendaTecnicos.
     * @param {Object} agenda
     * @returns {SkAgendaTecnicosDragDrop}
     */
    ligarEm(agenda) {
        if (agenda && agenda.options) {
            agenda.options.onMoverCartao = ({cartaoId, linhaId, colunaKey}) =>
                this.moverCartao(cartaoId, linhaId, colunaKey);
        }
        return this;
    }
}

export default SkAgendaTecnicosDragDrop;
