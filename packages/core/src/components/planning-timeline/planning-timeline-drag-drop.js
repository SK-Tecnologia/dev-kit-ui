/**
 * planning-timeline-drag-drop.js
 * ----------------------------------------------------------------------------
 * Calcula para onde uma barra vai quando e solta noutra celula, PRESERVANDO a
 * duracao dela, e avisa quem o criou. Nao conhece a lista de barras nem o DOM.
 *
 *   const dd = new PlanningTimelineDragDrop({
 *       getBars: () => this.bars,
 *       onBarMove: ({barId, rowId, start, end}) => salvar(...)
 *   });
 *
 *   dd.connect(timeline);   // ou, a mao:
 *   new PlanningTimeline({
 *       onBarMove: ({barId, rowId, date}) => dd.moveBar(barId, rowId, date)
 *   });
 *
 * Mesma divisao de responsabilidade do TreeDragDrop: o arrasto em si e do
 * componente de render, por delegacao; aqui fica so a DECISAO - que e a parte
 * que vale testar e reusar.
 *
 * Portado de components/SkPlanningTimeline/SkPlanningTimelineDragDrop.js do
 * modulo-manutecao-skms-all-addon. Mudou:
 *   - os handlers de DOM (`onBarraDragStart`, `onCelulaDragOver`,
 *     `onCelulaDrop`, `limparDragOver`...) sairam: eram a outra metade da
 *     amarra #1, chamados pelos atributos inline do PlanningTimeline;
 *   - `aposMover(barraId, linhaId, dtInicio, dtFim)` virou `onBarMove({...})`. Com
 *     quatro parametros posicionais do mesmo tipo (tres strings seguidas),
 *     trocar dois de lugar passava despercebido;
 *   - `moveBar` devolve o resultado em vez de so disparar o efeito.
 */
import {diffDays, addDays} from './planning-timeline.js';

/**
 * @typedef {Object} PlanningTimelineDragDropOptions
 * @property {() => Object[]} getBars lista ATUAL — função, e não array fixo
 * @property {(e: {barId, rowId, start, end, bar}) => void=} onBarMove
 */

export class PlanningTimelineDragDrop {
    /** @param {PlanningTimelineDragDropOptions} options */
    constructor(options) {
        this.options = options || {};
    }

    /**
     * @param {string|number} barId
     * @param {string|number} rowId nova linha
     * @param {string} start novo inicio 'YYYY-MM-DD'
     * @returns {{ok: boolean, reason?: 'no-bar'|'no-change', start?: string, end?: string}}
     */
    moveBar(barId, rowId, start) {
        if (!barId || !start) {
            return {ok: false, reason: 'no-bar'};
        }

        const barras = typeof this.options.getBars === 'function'
            ? this.options.getBars()
            : [];
        const barra = barras.find((b) => String(b.id) === String(barId));
        if (!barra) {
            return {ok: false, reason: 'no-bar'};
        }

        // Soltar no mesmo lugar nao e um movimento: evita gravar e redesenhar
        // a toa quando o usuario pega e larga a barra onde ela ja estava.
        if (barra.start === start && String(barra.rowId) === String(rowId)) {
            return {ok: false, reason: 'no-change'};
        }

        // A duracao e preservada: o usuario arrasta o INICIO, e o fim
        // acompanha. Arrastar uma barra de 5 dias nao pode transforma-la numa
        // de 1 dia.
        const duracao = diffDays(barra.start, barra.end);
        const end = addDays(start, duracao);

        if (typeof this.options.onBarMove === 'function') {
            this.options.onBarMove({barId, rowId, start, end, bar: barra});
        }

        return {ok: true, start, end};
    }

    /**
     * Conveniência: liga este controller a uma instância de PlanningTimeline.
     * @param {Object} timeline
     * @returns {PlanningTimelineDragDrop}
     */
    connect(timeline) {
        if (timeline && timeline.options) {
            timeline.options.onBarMove = ({barId, rowId, date}) =>
                this.moveBar(barId, rowId, date);
        }
        return this;
    }
}

export default PlanningTimelineDragDrop;
