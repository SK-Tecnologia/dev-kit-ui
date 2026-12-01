/**
 * tree-drag-drop.js
 * ----------------------------------------------------------------------------
 * Decide SE um no pode ser movido e avisa quem o criou. Nao conhece a lista de
 * nos nem o DOM: recebe tudo por callback, o que e o que o mantem util fora da
 * tela que o originou.
 *
 *   const dd = new TreeDragDrop({
 *       structure: new TreeStructure(),
 *       getNodes: () => this.nodes,
 *       onNodeMove: () => redesenhar(),
 *       validateTarget: (node, nodes) => regras.validar(node, nodes),
 *       onError: (msg) => Toast.error('Mover', msg),
 *       onInvalidTarget: (messages) => mostrarModal(messages)
 *   });
 *
 *   // ligado ao Tree:
 *   dd.connect(tree);
 *
 * A validacao de destino e opcional e roda DEPOIS do move estrutural, mas
 * ANTES de avisar `onNodeMove`: se o destino nao aceitar, o `parentId` volta
 * ao que era e nada e redesenhado. E por isso que a arvore nunca chega a
 * mostrar a posicao invalida - nao ha flicker de "entrou e saiu".
 *
 * Portado de components/SkTree/SkTreeDragDrop.js do addon, com as regras
 * intactas. Os handlers de DOM sairam (o drag em si e do Tree, por
 * delegacao); `messageUtils` virou `onError`; `nivelRegrasController.validar`
 * virou `validateTarget`.
 */
import {TreeStructure} from './tree-structure.js';

/**
 * @typedef {Object} TreeDragDropOptions
 * @property {TreeStructure=} structure instância compartilhada; opcional
 * @property {() => Object[]} getNodes lista flat ATUAL — função, e não array
 *   fixo, porque ela muda ao longo da sessão
 * @property {() => void=} onNodeMove chamado quando o nó muda de pai com sucesso
 * @property {(node: Object, nodes: Object[]) => {ok: boolean, messages?: string[]}=} validateTarget
 *   regra de negócio do host (que nível aceita qual filho, por exemplo)
 * @property {(message: string) => void=} onError recusa estrutural
 * @property {(messages: string[]) => void=} onInvalidTarget recusa de `validateTarget`
 */

export class TreeDragDrop {
    /** @param {TreeDragDropOptions} options */
    constructor(options) {
        const o = options || {};
        this.options = o;
        this.structure = o.structure || new TreeStructure();
    }

    /**
     * Move `sourceId` para dentro de `targetId`.
     *
     * @param {string|number} sourceId
     * @param {string|number|null} targetId null solta na raiz
     * @returns {{ok: boolean, reason?: 'structure'|'target', messages?: string[]}}
     */
    moveNode(sourceId, targetId) {
        const nodes = typeof this.options.getNodes === 'function' ? this.options.getNodes() : [];

        const arrastado = this.structure.findFlatNode(nodes, sourceId);
        // Guardado ANTES do move: e o que permite desfazer sem reconsultar.
        const paiOriginal = arrastado ? arrastado.parentId : null;

        const resultado = this.structure.moveNode(nodes, sourceId, targetId == null || targetId === '' ? null : targetId);

        if (resultado.message && typeof this.options.onError === 'function') {
            this.options.onError(resultado.message);
        }
        if (!resultado.ok) {
            return {ok: false, reason: 'structure', messages: resultado.message ? [resultado.message] : []};
        }

        // Desfaz ANTES de avisar, para a árvore nunca chegar a mostrar a
        // posição inválida.
        if (typeof this.options.validateTarget === 'function' && arrastado) {
            const validacao = this.options.validateTarget(arrastado, nodes) || {};
            if (!validacao.ok) {
                arrastado.parentId = paiOriginal;
                if (typeof this.options.onInvalidTarget === 'function') {
                    this.options.onInvalidTarget(validacao.messages || []);
                }
                return {ok: false, reason: 'target', messages: validacao.messages || []};
            }
        }

        if (typeof this.options.onNodeMove === 'function') {
            this.options.onNodeMove();
        }
        return {ok: true};
    }

    /**
     * Conveniência: liga este controller a uma instância de Tree.
     *
     * @param {Object} tree instância de Tree
     * @returns {TreeDragDrop} ele mesmo, para encadear
     */
    connect(tree) {
        if (tree && tree.options) {
            tree.options.onNodeMove = ({sourceId, targetId}) => this.moveNode(sourceId, targetId);
        }
        return this;
    }
}

export default TreeDragDrop;
