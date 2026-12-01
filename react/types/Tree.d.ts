/**
 * Árvore hierárquica do core (innerHTML, aguenta milhares de nós), com
 * chevron, ícone por nó, badge e arrastar-e-soltar.
 *
 * `nodes` são as raízes já aninhadas (ver `TreeStructure#buildTree`) e
 * `context` é o `TreeContext` do core (`selectedId`, `expanded`, `visible`,
 * `filterActive`, `draggable`). Mudar qualquer um redesenha.
 *
 * Para mover nós com as regras do core, passe um `dragDrop` criado com
 * `useTreeDragDrop` - ele assume o `onNodeMove`:
 *
 *   const dd = useTreeDragDrop({getNodes: () => flat, onNodeMove: () => setFlat([...flat])});
 *   <Tree nodes={roots} context={{selectedId: sel}} dragDrop={dd}
 *         onNodeSelect={(id) => setSel(id)} />
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').TreeOptions & {nodes?: Object[], context?: Object, dragDrop?: {connect: Function}, className?: string, style?: Object} & import('react').RefAttributes<{instance: any, findNode: (id: string|number) => Object|null, getRowMetrics: () => Object<string, {top: number, height: number}>}>>}
 */
export const Tree: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").TreeOptions & {
    nodes?: any[];
    context?: any;
    dragDrop?: {
        connect: Function;
    };
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
    findNode: (id: string | number) => any | null;
    getRowMetrics: () => {
        [x: string]: {
            top: number;
            height: number;
        };
    };
}>>;
export default Tree;
