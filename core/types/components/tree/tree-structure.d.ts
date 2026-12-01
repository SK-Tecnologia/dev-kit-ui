export class TreeStructure {
    /**
     * Lista flat -> raizes com `children` preenchido e irmaos ordenados por
     * `order`. Um no cujo `parentId` nao exista na lista vira raiz.
     *
     * @param {Array<Object>} nodes
     * @returns {Array<Object>} raizes
     */
    buildTree(nodes: Array<any>): Array<any>;
    /**
     * Recalcula `depth` (profundidade, base 1) e `order` (posicao entre
     * irmaos, base 1) a partir da estrutura em memoria - quem manda nesses
     * campos e a arvore, nao o usuario digitando numero.
     *
     * @param {Array<Object>} roots
     */
    recalculateDepthAndOrder(roots: Array<any>): void;
    /**
     * Compara por texto: o `Tree` devolve o id lido do DOM (sempre string),
     * enquanto o host costuma guardar o numero que veio do banco. Com `===`,
     * `3` e `'3'` seriam nos diferentes e o arrasto falharia em silencio.
     *
     * @param {Array<Object>} nodes lista flat
     * @param {*} id
     * @returns {Object|null}
     */
    findFlatNode(nodes: Array<any>, id: any): any | null;
    /**
     * Busca textual na arvore. Devolve `{id: true}` com os nos que casam
     * MAIS todos os ancestrais deles (senao o match ficaria escondido dentro
     * de um pai colapsado), ou `null` quando o termo esta vazio - `null`
     * significa "mostrar tudo", e nao "nada encontrado".
     *
     * @param {Array<Object>} nodes lista flat
     * @param {string} term
     * @param {{fields?: string[]}=} opts campos pesquisados (default: code, label)
     * @returns {Object<string, boolean>|null}
     */
    collectVisibleByFilter(nodes: Array<any>, term: string, opts?: {
        fields?: string[];
    } | undefined): {
        [x: string]: boolean;
    } | null;
    /**
     * @param {Object} node
     * @param {Object} candidate
     * @returns {boolean} se `candidate` esta abaixo de `node` (via `children`)
     */
    isDescendant(node: any, candidate: any): boolean;
    /**
     * Move um no para dentro de outro (ou para a raiz, com `targetId`
     * null). So muda `parentId` - quem chama reconstroi e renderiza depois.
     *
     * Devolve `{ok, message?}` em vez de lancar, para o helper nao precisar
     * saber como o host mostra erro ao usuario.
     *
     * @param {Array<Object>} nodes lista flat
     * @param {*} sourceId
     * @param {*} targetId null = soltar na raiz
     * @returns {{ok: boolean, message?: string}}
     */
    moveNode(nodes: Array<any>, sourceId: any, targetId: any): {
        ok: boolean;
        message?: string;
    };
    /**
     * `isDescendant` depende de `children`, que so existe depois de
     * `buildTree`. Numa lista flat crua, subir pela cadeia de `parentId` a
     * partir do alvo e o que impede criar um ciclo.
     *
     * @param {Array<Object>} nodes
     * @param {Object} ancestral
     * @param {Object} no
     * @returns {boolean}
     */
    _ehAncestralPorPai(nodes: Array<any>, ancestral: any, no: any): boolean;
}
export default TreeStructure;
