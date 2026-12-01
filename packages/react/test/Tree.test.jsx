import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {createRef, useState} from 'react';
import {TreeStructure} from '@sk-tecnologia/dev-kit-ui';
import {Tree} from '../src/Tree.jsx';
import {useTreeDragDrop} from '../src/hooks.js';

function arvore() {
    const prensa = {id: 3, parentId: 2, code: 'A1.1', label: 'Prensa', leaf: true, children: []};
    const linha1 = {id: 2, parentId: 1, code: 'A1', label: 'Linha 1', children: [prensa]};
    const norte = {id: 1, parentId: null, code: 'A', label: 'Fábrica Norte', children: [linha1]};
    const sul = {id: 4, parentId: null, code: 'B', label: 'Fábrica Sul', children: []};
    return [norte, sul];
}
const linha = (cod) => document.querySelector('[data-node-id="' + cod + '"]');

describe('Tree', () => {
    test('desenha os nós', () => {
        render(<Tree nodes={arvore()} />);
        expect(linha('3')).not.toBe(null);
        expect(document.body.textContent).toContain('Fábrica Sul');
    });

    test('vazio', () => {
        render(<Tree nodes={[]} emptyText="Sem itens" />);
        expect(document.querySelector('.dk-tree-empty').textContent).toContain('Sem itens');
    });

    test('seleção integrada ao estado do React', () => {
        function Host() {
            const [sel, setSel] = useState(null);
            return <Tree nodes={arvore()} context={{selectedId: sel}} onNodeSelect={(id) => setSel(id)} />;
        }
        render(<Host />);

        fireEvent.click(linha('3'));

        expect(linha('3').className).toContain('dk-tree-row--selected');
    });

    test('context.expanded recolhe o nó', () => {
        const {rerender} = render(<Tree nodes={arvore()} context={{}} />);
        expect(linha('3')).not.toBe(null);

        rerender(<Tree nodes={arvore()} context={{expanded: {1: false}}} />);

        expect(linha('3')).toBe(null);
    });

    test('ref.findNode', () => {
        const ref = createRef();
        render(<Tree ref={ref} nodes={arvore()} />);
        expect(ref.current.findNode(3).label).toBe('Prensa');
    });

    test('ref.getRowMetrics devolve uma entrada por linha desenhada', () => {
        const ref = createRef();
        render(<Tree ref={ref} nodes={arvore()} />);
        expect(Object.keys(ref.current.getRowMetrics()).sort()).toEqual(['1', '2', '3', '4']);
    });

    test('dropOnLeaf={false} recusa soltar em folha', () => {
        const onNodeMove = vi.fn();
        render(<Tree nodes={arvore()} dropOnLeaf={false} onNodeMove={onNodeMove} />);

        fireEvent.drop(document.querySelector('[data-drag-id="3"]'),
            {dataTransfer: {getData: () => '4', setData() {}}});
        expect(onNodeMove).not.toHaveBeenCalled();

        fireEvent.drop(document.querySelector('[data-drag-id="2"]'),
            {dataTransfer: {getData: () => '4', setData() {}}});
        expect(onNodeMove).toHaveBeenCalledWith({sourceId: '4', targetId: '2'});
    });

    test('dragDrop assume o onNodeMove e move com as regras do core', () => {
        const structure = new TreeStructure();
        // id numérico (como vem do banco); o Tree devolve o id do DOM em string.
        const nosIniciais = [
            {id: 1, parentId: null, label: 'A'},
            {id: 2, parentId: 1, label: 'B'},
            {id: 3, parentId: null, label: 'C'}
        ];
        const ref = createRef();
        const onNodeMove = vi.fn();
        function Host() {
            const [nos, setNos] = useState(nosIniciais);
            const dd = useTreeDragDrop({
                structure,
                getNodes: () => nos,
                onNodeMove: () => {
                    onNodeMove();
                    setNos([...nos]);
                }
            });
            return <Tree ref={ref} nodes={structure.buildTree(nos)} dragDrop={dd} />;
        }
        render(<Host />);

        act(() => {
            ref.current.instance.options.onNodeMove({sourceId: '2', targetId: '3'});
        });

        expect(onNodeMove).toHaveBeenCalledTimes(1);
        expect(nosIniciais[1].parentId).toBe(3);
    });

    test('unmount limpa', () => {
        const {unmount} = render(<Tree nodes={arvore()} />);
        unmount();
        expect(linha('1')).toBe(null);
    });
});
