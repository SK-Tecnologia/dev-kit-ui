/**
 * SkPlanningTimelineDragDrop.js
 * ----------------------------------------------------------------------------
 * Calcula para onde uma barra vai quando e solta noutra celula, PRESERVANDO a
 * duracao dela, e avisa quem o criou. Nao conhece a lista de barras nem o DOM.
 *
 *   const dd = new SkPlanningTimelineDragDrop({
 *       obterBarras: () => this.barras,
 *       aposMover: ({barraId, linhaId, dtInicio, dtFim}) => salvar(...)
 *   });
 *
 *   new SkPlanningTimeline({
 *       onMoverBarra: ({barraId, linhaId, data}) => dd.moverBarra(barraId, linhaId, data)
 *   });
 *
 * Mesma divisao de responsabilidade do SkTreeDragDrop: o arrasto em si e do
 * componente de render, por delegacao; aqui fica so a DECISAO - que e a parte
 * que vale testar e reusar.
 *
 * Portado de components/SkPlanningTimeline/SkPlanningTimelineDragDrop.js do
 * modulo-manutecao-skms-all-addon. Mudou:
 *   - os handlers de DOM (`onBarraDragStart`, `onCelulaDragOver`,
 *     `onCelulaDrop`, `limparDragOver`...) sairam: eram a outra metade da
 *     amarra #1, chamados pelos atributos inline do SkPlanningTimeline;
 *   - `aposMover(barraId, linhaId, dtInicio, dtFim)` virou um objeto. Com
 *     quatro parametros posicionais do mesmo tipo (tres strings seguidas),
 *     trocar dois de lugar passava despercebido;
 *   - `moverBarra` devolve o resultado em vez de so disparar o efeito.
 */
import {diffDias, somarDias} from './SkPlanningTimeline.js';

/**
 * @typedef {Object} SkPlanningTimelineDragDropOptions
 * @property {() => Object[]} obterBarras lista ATUAL — função, e não array fixo
 * @property {(e: {barraId, linhaId, dtInicio, dtFim, barra}) => void=} aposMover
 */

export class SkPlanningTimelineDragDrop {
    /** @param {SkPlanningTimelineDragDropOptions} options */
    constructor(options) {
        this.options = options || {};
    }

    /**
     * @param {string|number} barraId
     * @param {string|number} novaLinhaId
     * @param {string} novaDtInicio 'YYYY-MM-DD'
     * @returns {{ok: boolean, motivo?: 'sem-barra'|'sem-mudanca', dtInicio?: string, dtFim?: string}}
     */
    moverBarra(barraId, novaLinhaId, novaDtInicio) {
        if (!barraId || !novaDtInicio) {
            return {ok: false, motivo: 'sem-barra'};
        }

        const barras = typeof this.options.obterBarras === 'function'
            ? this.options.obterBarras()
            : [];
        const barra = barras.find((b) => String(b.id) === String(barraId));
        if (!barra) {
            return {ok: false, motivo: 'sem-barra'};
        }

        // Soltar no mesmo lugar nao e um movimento: evita gravar e redesenhar
        // a toa quando o usuario pega e larga a barra onde ela ja estava.
        if (barra.dtInicio === novaDtInicio && String(barra.linhaId) === String(novaLinhaId)) {
            return {ok: false, motivo: 'sem-mudanca'};
        }

        // A duracao e preservada: o usuario arrasta o INICIO, e o fim
        // acompanha. Arrastar uma barra de 5 dias nao pode transforma-la numa
        // de 1 dia.
        const duracao = diffDias(barra.dtInicio, barra.dtFim);
        const novaDtFim = somarDias(novaDtInicio, duracao);

        if (typeof this.options.aposMover === 'function') {
            this.options.aposMover({
                barraId,
                linhaId: novaLinhaId,
                dtInicio: novaDtInicio,
                dtFim: novaDtFim,
                barra
            });
        }

        return {ok: true, dtInicio: novaDtInicio, dtFim: novaDtFim};
    }

    /**
     * Conveniência: liga este controller a uma instância de SkPlanningTimeline.
     * @param {Object} timeline
     * @returns {SkPlanningTimelineDragDrop}
     */
    ligarEm(timeline) {
        if (timeline && timeline.options) {
            timeline.options.onMoverBarra = ({barraId, linhaId, data}) =>
                this.moverBarra(barraId, linhaId, data);
        }
        return this;
    }
}

export default SkPlanningTimelineDragDrop;
