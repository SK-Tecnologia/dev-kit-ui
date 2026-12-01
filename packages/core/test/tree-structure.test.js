/**
 * TreeStructure - o único componente 100% puro (array in, array out).
 */
import {describe, it, test, expect} from 'vitest';
import {TreeStructure} from '../src/components/tree/tree-structure.js';

const estrutura = new TreeStructure();

/** Fabrica uma lista flat nova a cada chamada (buildTree muta os nos). */
function listaExemplo() {
    return [
        {id: 1, parentId: null, order: 2, code: 'B', label: 'Fábrica Sul'},
        {id: 2, parentId: null, order: 1, code: 'A', label: 'Fábrica Norte'},
        {id: 3, parentId: 2, order: 2, code: 'A2', label: 'Linha 2'},
        {id: 4, parentId: 2, order: 1, code: 'A1', label: 'Linha 1'},
        {id: 5, parentId: 4, order: 1, code: 'A1.1', label: 'Prensa'}
    ];
}

test('buildTree monta a hierarquia e ordena irmãos por order', () => {
    const raizes = estrutura.buildTree(listaExemplo());

    expect(raizes.length).toBe(2);
    expect(raizes.map((n) => n.code)).toEqual(['A', 'B']);

    const norte = raizes[0];
    expect(norte.children.map((n) => n.code)).toEqual(['A1', 'A2']);
    expect(norte.children[0].children.map((n) => n.code)).toEqual(['A1.1']);
});

test('buildTree trata pai inexistente como raiz', () => {
    const raizes = estrutura.buildTree([
        {id: 1, parentId: 999, order: 1, code: 'orfao'}
    ]);
    expect(raizes.length).toBe(1);
    expect(raizes[0].code).toBe('orfao');
});

test('recalculateDepthAndOrder numera profundidade e posição a partir de 1', () => {
    const raizes = estrutura.buildTree(listaExemplo());
    estrutura.recalculateDepthAndOrder(raizes);

    expect(raizes[0].depth).toBe(1);
    expect(raizes[0].order).toBe(1);
    expect(raizes[1].order).toBe(2);

    const linha1 = raizes[0].children[0];
    expect(linha1.depth).toBe(2);
    expect(linha1.order).toBe(1);
    expect(linha1.children[0].depth).toBe(3);
});

test('collectVisibleByFilter devolve o match e todos os ancestrais dele', () => {
    const nos = listaExemplo();
    const visiveis = estrutura.collectVisibleByFilter(nos, 'prensa');

    // Prensa (5) + Linha 1 (4) + Fábrica Norte (2); Fábrica Sul fica de fora.
    expect(Object.keys(visiveis).sort()).toEqual(['2', '4', '5']);
});

test('collectVisibleByFilter devolve null com termo vazio (mostrar tudo)', () => {
    expect(estrutura.collectVisibleByFilter(listaExemplo(), '')).toBe(null);
    expect(estrutura.collectVisibleByFilter(listaExemplo(), '   ')).toBe(null);
});

test('collectVisibleByFilter ignora caixa e aceita campos customizados', () => {
    const nos = [{id: 1, parentId: null, apelido: 'Bomba D’água'}];

    expect(estrutura.collectVisibleByFilter(nos, 'bomba')).toEqual({});
    expect(estrutura.collectVisibleByFilter(nos, 'BOMBA', {fields: ['apelido']})).toEqual({1: true});
});

test('moveNode reparenta o nó', () => {
    const nos = listaExemplo();
    estrutura.buildTree(nos);

    const r = estrutura.moveNode(nos, 5, 1);
    expect(r).toEqual({ok: true});
    expect(estrutura.findFlatNode(nos, 5).parentId).toBe(1);
});

test('moveNode com alvo null manda para a raiz', () => {
    const nos = listaExemplo();
    estrutura.buildTree(nos);

    expect(estrutura.moveNode(nos, 5, null)).toEqual({ok: true});
    expect(estrutura.findFlatNode(nos, 5).parentId).toBe(null);
});

test('moveNode recusa mover um nó para dentro de um descendente dele', () => {
    const nos = listaExemplo();
    estrutura.buildTree(nos);

    const r = estrutura.moveNode(nos, 2, 5); // Fábrica Norte -> dentro da Prensa
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/dentro dele mesmo/);
    expect(estrutura.findFlatNode(nos, 2).parentId).toBe(null);
});

test('moveNode é no-op para alvo igual à origem ou nó inexistente', () => {
    const nos = listaExemplo();
    estrutura.buildTree(nos);

    expect(estrutura.moveNode(nos, 3, 3)).toEqual({ok: false});
    expect(estrutura.moveNode(nos, null, 1)).toEqual({ok: false});
    expect(estrutura.moveNode(nos, 999, 1)).toEqual({ok: false});
});

test('isDescendant percorre a subárvore inteira, não só os filhos diretos', () => {
    const raizes = estrutura.buildTree(listaExemplo());
    const norte = raizes[0];
    const prensa = norte.children[0].children[0];

    expect(estrutura.isDescendant(norte, prensa)).toBe(true);
    expect(estrutura.isDescendant(prensa, norte)).toBe(false);
});

describe('id número x string', () => {
    // O Tree devolve o id lido do DOM (string); o host costuma ter número.
    const nos = () => [
        {id: 1, parentId: null},
        {id: 2, parentId: 1},
        {id: 3, parentId: null}
    ];

    it('findFlatNode acha o nó numérico pelo id em string', () => {
        const e = new TreeStructure();
        expect(e.findFlatNode(nos(), '2').id).toBe(2);
        expect(e.findFlatNode(nos(), 2).id).toBe(2);
        expect(e.findFlatNode(nos(), null)).toBeNull();
        expect(e.findFlatNode(nos(), '')).toBeNull();
    });

    it('moveNode funciona com ids em string sobre nós numéricos e grava o tipo do alvo', () => {
        const e = new TreeStructure();
        const lista = nos();

        expect(e.moveNode(lista, '2', '3')).toEqual({ok: true});
        expect(lista[1].parentId).toBe(3);
    });

    it('soltar no próprio nó é recusado mesmo com tipos diferentes', () => {
        const e = new TreeStructure();
        expect(e.moveNode(nos(), '2', 2)).toEqual({ok: false});
    });

    it('id 0 é um id válido', () => {
        const e = new TreeStructure();
        const lista = [{id: 0, parentId: null}, {id: 5, parentId: null}];

        expect(e.moveNode(lista, '5', '0')).toEqual({ok: true});
        expect(lista[1].parentId).toBe(0);
    });

    it('recusa ciclo numa lista flat sem filhos montados', () => {
        const e = new TreeStructure();
        const lista = nos();

        const r = e.moveNode(lista, '1', '2');

        expect(r.ok).toBe(false);
        expect(r.message).toMatch(/dentro dele mesmo/);
        expect(lista[0].parentId).toBeNull();
    });
});

test('buildTree e collectVisibleByFilter aceitam id 0 como pai', () => {
    const e = new TreeStructure();
    const lista = [{id: 0, parentId: null, label: 'Raiz'}, {id: 1, parentId: 0, label: 'Filho'}];

    const raizes = e.buildTree(lista);
    expect(raizes.length).toBe(1);
    expect(raizes[0].children[0].id).toBe(1);
    expect(e.collectVisibleByFilter(lista, 'filho')).toEqual({0: true, 1: true});
});
