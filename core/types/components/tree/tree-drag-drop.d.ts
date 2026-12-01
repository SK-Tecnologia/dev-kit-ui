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
    constructor(options: TreeDragDropOptions);
    options: {};
    structure: any;
    /**
     * Move `sourceId` para dentro de `targetId`.
     *
     * @param {string|number} sourceId
     * @param {string|number|null} targetId null solta na raiz
     * @returns {{ok: boolean, reason?: 'structure'|'target', messages?: string[]}}
     */
    moveNode(sourceId: string | number, targetId: string | number | null): {
        ok: boolean;
        reason?: "structure" | "target";
        messages?: string[];
    };
    /**
     * Conveniência: liga este controller a uma instância de Tree.
     *
     * @param {Object} tree instância de Tree
     * @returns {TreeDragDrop} ele mesmo, para encadear
     */
    connect(tree: any): TreeDragDrop;
}
export default TreeDragDrop;
export type TreeDragDropOptions = {
    /**
     * instância compartilhada; opcional
     */
    structure?: TreeStructure | undefined;
    /**
     * lista flat ATUAL — função, e não array
     * fixo, porque ela muda ao longo da sessão
     */
    getNodes: () => any[];
    /**
     * chamado quando o nó muda de pai com sucesso
     */
    onNodeMove?: (() => void) | undefined;
    /**
     *   regra de negócio do host (que nível aceita qual filho, por exemplo)
     */
    validateTarget?: ((node: any, nodes: any[]) => {
        ok: boolean;
        messages?: string[];
    }) | undefined;
    /**
     * recusa estrutural
     */
    onError?: ((message: string) => void) | undefined;
    /**
     * recusa de `validateTarget`
     */
    onInvalidTarget?: ((messages: string[]) => void) | undefined;
};
import { TreeStructure } from './tree-structure.js';
