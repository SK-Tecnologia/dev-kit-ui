/**
 * SkTreeEstrutura - o único componente 100% puro (array in, array out).
 */
import {test, expect} from 'vitest';
import {SkTreeEstrutura} from '../src/components/SkTree/SkTreeEstrutura.js';

const estrutura = new SkTreeEstrutura();

/** Fabrica uma lista flat nova a cada chamada (construirArvore muta os nos). */
function listaExemplo() {
    return [
        {codMap: 1, codMapPai: null, sequencia: 2, codigo: 'B', descricao: 'Fábrica Sul'},
        {codMap: 2, codMapPai: null, sequencia: 1, codigo: 'A', descricao: 'Fábrica Norte'},
        {codMap: 3, codMapPai: 2, sequencia: 2, codigo: 'A2', descricao: 'Linha 2'},
        {codMap: 4, codMapPai: 2, sequencia: 1, codigo: 'A1', descricao: 'Linha 1'},
        {codMap: 5, codMapPai: 4, sequencia: 1, codigo: 'A1.1', descricao: 'Prensa'}
    ];
}

test('construirArvore monta a hierarquia e ordena irmãos por sequencia', () => {
    const raizes = estrutura.construirArvore(listaExemplo());

    expect(raizes.length).toBe(2);
    expect(raizes.map((n) => n.codigo)).toEqual(['A', 'B']);

    const norte = raizes[0];
    expect(norte.filhos.map((n) => n.codigo)).toEqual(['A1', 'A2']);
    expect(norte.filhos[0].filhos.map((n) => n.codigo)).toEqual(['A1.1']);
});

test('construirArvore trata pai inexistente como raiz', () => {
    const raizes = estrutura.construirArvore([
        {codMap: 1, codMapPai: 999, sequencia: 1, codigo: 'orfao'}
    ]);
    expect(raizes.length).toBe(1);
    expect(raizes[0].codigo).toBe('orfao');
});

test('recalcularGrauSequencia numera profundidade e posição a partir de 1', () => {
    const raizes = estrutura.construirArvore(listaExemplo());
    estrutura.recalcularGrauSequencia(raizes);

    expect(raizes[0].grau).toBe(1);
    expect(raizes[0].sequencia).toBe(1);
    expect(raizes[1].sequencia).toBe(2);

    const linha1 = raizes[0].filhos[0];
    expect(linha1.grau).toBe(2);
    expect(linha1.sequencia).toBe(1);
    expect(linha1.filhos[0].grau).toBe(3);
});

test('coletarVisiveisPorFiltro devolve o match e todos os ancestrais dele', () => {
    const nos = listaExemplo();
    const visiveis = estrutura.coletarVisiveisPorFiltro(nos, 'prensa');

    // Prensa (5) + Linha 1 (4) + Fábrica Norte (2); Fábrica Sul fica de fora.
    expect(Object.keys(visiveis).sort()).toEqual(['2', '4', '5']);
});

test('coletarVisiveisPorFiltro devolve null com termo vazio (mostrar tudo)', () => {
    expect(estrutura.coletarVisiveisPorFiltro(listaExemplo(), '')).toBe(null);
    expect(estrutura.coletarVisiveisPorFiltro(listaExemplo(), '   ')).toBe(null);
});

test('coletarVisiveisPorFiltro ignora caixa e aceita campos customizados', () => {
    const nos = [{codMap: 1, codMapPai: null, apelido: 'Bomba D’água'}];

    expect(estrutura.coletarVisiveisPorFiltro(nos, 'bomba')).toEqual({});
    expect(estrutura.coletarVisiveisPorFiltro(nos, 'BOMBA', {campos: ['apelido']})).toEqual({1: true});
});

test('moverNo reparenta o nó', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    const r = estrutura.moverNo(nos, 5, 1);
    expect(r).toEqual({ok: true});
    expect(estrutura.encontrarNoFlat(nos, 5).codMapPai).toBe(1);
});

test('moverNo com alvo null manda para a raiz', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    expect(estrutura.moverNo(nos, 5, null)).toEqual({ok: true});
    expect(estrutura.encontrarNoFlat(nos, 5).codMapPai).toBe(null);
});

test('moverNo recusa mover um nó para dentro de um descendente dele', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    const r = estrutura.moverNo(nos, 2, 5); // Fábrica Norte -> dentro da Prensa
    expect(r.ok).toBe(false);
    expect(r.mensagem).toMatch(/dentro dele mesmo/);
    expect(estrutura.encontrarNoFlat(nos, 2).codMapPai).toBe(null);
});

test('moverNo é no-op para alvo igual à origem ou nó inexistente', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    expect(estrutura.moverNo(nos, 3, 3)).toEqual({ok: false});
    expect(estrutura.moverNo(nos, null, 1)).toEqual({ok: false});
    expect(estrutura.moverNo(nos, 999, 1)).toEqual({ok: false});
});

test('ehDescendente percorre a subárvore inteira, não só os filhos diretos', () => {
    const raizes = estrutura.construirArvore(listaExemplo());
    const norte = raizes[0];
    const prensa = norte.filhos[0].filhos[0];

    expect(estrutura.ehDescendente(norte, prensa)).toBe(true);
    expect(estrutura.ehDescendente(prensa, norte)).toBe(false);
});
