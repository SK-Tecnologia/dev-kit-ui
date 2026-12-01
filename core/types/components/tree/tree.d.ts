/**
 * @typedef {Object} TreeBadge
 * @property {string} text
 * @property {'danger'|'warning'|'info'|'success'|'neutral'=} variant default 'neutral'
 * @property {string=} tooltip
 */
/**
 * @typedef {Object} TreeNode
 * @property {string|number} id identidade
 * @property {string|number|null=} parentId
 * @property {TreeNode[]=} children preenchido por TreeStructure#buildTree
 * @property {string=} code mostrado antes do rotulo
 * @property {string=} label rotulo principal
 * @property {boolean=} leaf true = item (folha); senao, agrupador
 * @property {string=} status chave passada a options.statusClass
 * @property {string=} icon nome de iconSvg da biblioteca (ou chave para getIcon)
 * @property {TreeBadge=} badge
 */
/**
 * @typedef {Object} TreeContext
 * @property {string|number|null=} selectedId
 * @property {Object<string, boolean>=} expanded ausente ou true = expandido.
 *   Nao e mutado: a arvore copia (quando a identidade muda) e avisa trocas
 *   por onNodeToggle
 * @property {Object<string, boolean>|null=} visible mapa do filtro (ver
 *   TreeStructure#collectVisibleByFilter); null mostra tudo
 * @property {boolean=} filterActive força tudo expandido
 * @property {boolean=} draggable default true
 */
/**
 * @typedef {Object} TreeOptions
 * @property {(node: TreeNode) => string=} getIcon HTML do ícone do nó. Para
 *   o ícone herdar a cor do status (`statusClass`) e o tamanho/alinhamento
 *   padrão, o elemento raiz devolvido precisa ter a classe `dk-tree-icon`
 *   (ex.: `iconSvg(nome, {className: 'dk-tree-icon'})`)
 * @property {boolean=} dropOnLeaf default true. Com false, soltar SOBRE uma
 *   folha (`leaf: true`) e recusado: a linha nao realca como alvo e
 *   onNodeMove nao e chamado
 * @property {Object<string, string>=} statusClass status -> modificador de classe
 * @property {string=} emptyText texto quando não há nós
 * @property {string=} emptyFilterText texto quando o filtro não encontrou nada
 * @property {string=} untitledText rótulo de nó sem `label`
 * @property {(id: string, node: TreeNode|null) => void=} onNodeSelect
 * @property {(id: string, expanded: boolean) => void=} onNodeToggle
 * @property {(e: {sourceId: string, targetId: string|null}) => void=} onNodeMove
 *   targetId = no sobre o qual soltou; null = soltou na area vazia (raiz)
 */
export class Tree {
    /** @param {TreeOptions=} options */
    constructor(options?: TreeOptions | undefined);
    /** @type {TreeOptions} */
    options: TreeOptions;
    _container: any;
    /** @type {TreeNode[]} */
    _arvore: TreeNode[];
    /** @type {TreeContext} */
    _contexto: TreeContext;
    /** Copia interna de context.expanded - o objeto do host nao e mutado. */
    _expandidos: {};
    /** O `expanded` do host de onde a copia saiu (para detectar troca). */
    _expandidosFonte: any;
    /** Linha com o foco itinerante (tabindex=0). */
    _focoId: any;
    _listeners: any[];
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /**
     * @param {TreeNode[]} roots raizes, com `children` ja montado
     * @param {TreeContext=} context
     */
    render(roots: TreeNode[], context?: TreeContext | undefined): void;
    /**
     * Foco itinerante: exatamente uma linha com tabindex=0 - a que tinha o
     * foco, senao a selecionada, senao a primeira.
     */
    _ajustarFoco(devolverFoco: any): void;
    /** @returns {HTMLElement[]} linhas desenhadas, na ordem visual */
    _linhasVisiveis(): HTMLElement[];
    _focar(linha: any): void;
    _htmlNo(n: any, nivel: any): string;
    _htmlIcone(n: any): string;
    _htmlBadge(n: any): string;
    /**
     * Rotulo exibido. O `id` nunca aparece na UI.
     *
     * @param {TreeNode} n
     * @returns {string}
     */
    getLabel(n: TreeNode): string;
    _on(el: any, tipo: any, fn: any): void;
    /**
     * Um listener por tipo no container, que sobrevive ao innerHTML ser
     * refeito. Substitui os seis handlers inline por no da origem.
     */
    _wireDelegacao(containerEl: any): void;
    /** `dropOnLeaf: false` recusa folha como destino. */
    _aceitaDropEm(noEl: any): boolean;
    /**
     * Posicao e altura de cada linha DESENHADA (nos recolhidos ou filtrados
     * ficam de fora), para alinhar outro componente as linhas da arvore (ex.:
     * as barras de um PlanningTimeline ao lado). `top` e relativo ao topo do
     * conteudo do container (ja somado o scrollTop), em px.
     *
     * O atributo `data-node-id` na `.dk-tree-row` e contrato estavel da lib:
     * quem precisar medir por fora pode usar
     * `container.querySelector('.dk-tree-row[data-node-id="7"]')`.
     *
     * @returns {Object<string, {top: number, height: number}>} id (texto) -> metricas
     */
    getRowMetrics(): {
        [x: string]: {
            top: number;
            height: number;
        };
    };
    /** Remove o realce de alvo de qualquer nó. */
    clearDragOver(): void;
    _teclado(ev: any): void;
    _linhaPorId(id: any): HTMLElement;
    _selecionar(id: any): void;
    _alternarExpansao(id: any): void;
    /**
     * Busca em largura na arvore montada. Compara o id por texto.
     * @param {string|number} id
     * @returns {TreeNode|null}
     */
    findNode(id: string | number): TreeNode | null;
    _soltarListeners(): void;
    destroy(): void;
}
export default Tree;
export type TreeBadge = {
    text: string;
    /**
     * default 'neutral'
     */
    variant?: ("danger" | "warning" | "info" | "success" | "neutral") | undefined;
    tooltip?: string | undefined;
};
export type TreeNode = {
    /**
     * identidade
     */
    id: string | number;
    parentId?: (string | number | null) | undefined;
    /**
     * preenchido por TreeStructure#buildTree
     */
    children?: TreeNode[] | undefined;
    /**
     * mostrado antes do rotulo
     */
    code?: string | undefined;
    /**
     * rotulo principal
     */
    label?: string | undefined;
    /**
     * true = item (folha); senao, agrupador
     */
    leaf?: boolean | undefined;
    /**
     * chave passada a options.statusClass
     */
    status?: string | undefined;
    /**
     * nome de iconSvg da biblioteca (ou chave para getIcon)
     */
    icon?: string | undefined;
    badge?: TreeBadge | undefined;
};
export type TreeContext = {
    selectedId?: (string | number | null) | undefined;
    /**
     * ausente ou true = expandido.
     * Nao e mutado: a arvore copia (quando a identidade muda) e avisa trocas
     * por onNodeToggle
     */
    expanded?: {
        [x: string]: boolean;
    } | undefined;
    /**
     * mapa do filtro (ver
     * TreeStructure#collectVisibleByFilter); null mostra tudo
     */
    visible?: ({
        [x: string]: boolean;
    } | null) | undefined;
    /**
     * força tudo expandido
     */
    filterActive?: boolean | undefined;
    /**
     * default true
     */
    draggable?: boolean | undefined;
};
export type TreeOptions = {
    /**
     * HTML do ícone do nó. Para
     * o ícone herdar a cor do status (`statusClass`) e o tamanho/alinhamento
     * padrão, o elemento raiz devolvido precisa ter a classe `dk-tree-icon`
     * (ex.: `iconSvg(nome, {className: 'dk-tree-icon'})`)
     */
    getIcon?: ((node: TreeNode) => string) | undefined;
    /**
     * default true. Com false, soltar SOBRE uma
     * folha (`leaf: true`) e recusado: a linha nao realca como alvo e
     * onNodeMove nao e chamado
     */
    dropOnLeaf?: boolean | undefined;
    /**
     * status -> modificador de classe
     */
    statusClass?: {
        [x: string]: string;
    } | undefined;
    /**
     * texto quando não há nós
     */
    emptyText?: string | undefined;
    /**
     * texto quando o filtro não encontrou nada
     */
    emptyFilterText?: string | undefined;
    /**
     * rótulo de nó sem `label`
     */
    untitledText?: string | undefined;
    onNodeSelect?: ((id: string, node: TreeNode | null) => void) | undefined;
    onNodeToggle?: ((id: string, expanded: boolean) => void) | undefined;
    /**
     *   targetId = no sobre o qual soltou; null = soltou na area vazia (raiz)
     */
    onNodeMove?: ((e: {
        sourceId: string;
        targetId: string | null;
    }) => void) | undefined;
};
