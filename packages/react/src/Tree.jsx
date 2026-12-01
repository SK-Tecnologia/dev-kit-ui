import {forwardRef} from 'react';
import {Tree as TreeCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = ['getIcon', 'statusClass', 'emptyText', 'emptyFilterText', 'untitledText', 'dropOnLeaf'];
const CALLBACKS = ['onNodeSelect', 'onNodeToggle', 'onNodeMove'];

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
export const Tree = forwardRef(function Tree(props, ref) {
    const {nodes, context, dragDrop} = props;
    const containerRef = useWrapper({
        criar: () => new TreeCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        montar: (inst, el, opcoes, primeira) => {
            inst.options = opcoes;
            if (dragDrop) {
                dragDrop.connect(inst);
            }
            if (primeira) {
                inst.mount(el);
            }
            inst.render(nodes || [], context || {});
        },
        depsExtras: [nodes, context, dragDrop],
        metodos: {
            findNode: (inst, id) => inst.findNode(id),
            getRowMetrics: (inst) => inst.getRowMetrics()
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default Tree;
