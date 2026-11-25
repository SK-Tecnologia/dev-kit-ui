/**
 * Testes de SkTreeEstrutura - o unico componente 100% puro (array in, array
 * out), e por isso o primeiro a ganhar teste de verdade. Usa o runner nativo
 * do Node (`node --test`), sem nenhuma dependencia de teste no repositorio.
 *
 *   npm test -w @sk-ui/core
 */
import test from 'node:test';
import assert from 'node:assert/strict';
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

    assert.equal(raizes.length, 2);
    assert.deepEqual(raizes.map((n) => n.codigo), ['A', 'B']);

    const norte = raizes[0];
    assert.deepEqual(norte.filhos.map((n) => n.codigo), ['A1', 'A2']);
    assert.deepEqual(norte.filhos[0].filhos.map((n) => n.codigo), ['A1.1']);
});

test('construirArvore trata pai inexistente como raiz', () => {
    const raizes = estrutura.construirArvore([
        {codMap: 1, codMapPai: 999, sequencia: 1, codigo: 'orfao'}
    ]);
    assert.equal(raizes.length, 1);
    assert.equal(raizes[0].codigo, 'orfao');
});

test('recalcularGrauSequencia numera profundidade e posição a partir de 1', () => {
    const raizes = estrutura.construirArvore(listaExemplo());
    estrutura.recalcularGrauSequencia(raizes);

    assert.equal(raizes[0].grau, 1);
    assert.equal(raizes[0].sequencia, 1);
    assert.equal(raizes[1].sequencia, 2);

    const linha1 = raizes[0].filhos[0];
    assert.equal(linha1.grau, 2);
    assert.equal(linha1.sequencia, 1);
    assert.equal(linha1.filhos[0].grau, 3);
});

test('coletarVisiveisPorFiltro devolve o match e todos os ancestrais dele', () => {
    const nos = listaExemplo();
    const visiveis = estrutura.coletarVisiveisPorFiltro(nos, 'prensa');

    // Prensa (5) + Linha 1 (4) + Fábrica Norte (2); Fábrica Sul fica de fora.
    assert.deepEqual(Object.keys(visiveis).sort(), ['2', '4', '5']);
});

test('coletarVisiveisPorFiltro devolve null com termo vazio (mostrar tudo)', () => {
    assert.equal(estrutura.coletarVisiveisPorFiltro(listaExemplo(), ''), null);
    assert.equal(estrutura.coletarVisiveisPorFiltro(listaExemplo(), '   '), null);
});

test('coletarVisiveisPorFiltro ignora caixa e aceita campos customizados', () => {
    const nos = [{codMap: 1, codMapPai: null, apelido: 'Bomba D’água'}];

    assert.deepEqual(estrutura.coletarVisiveisPorFiltro(nos, 'bomba'), {});
    assert.deepEqual(
        estrutura.coletarVisiveisPorFiltro(nos, 'BOMBA', {campos: ['apelido']}),
        {1: true}
    );
});

test('moverNo reparenta o nó', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    const r = estrutura.moverNo(nos, 5, 1);
    assert.deepEqual(r, {ok: true});
    assert.equal(estrutura.encontrarNoFlat(nos, 5).codMapPai, 1);
});

test('moverNo com alvo null manda para a raiz', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    assert.deepEqual(estrutura.moverNo(nos, 5, null), {ok: true});
    assert.equal(estrutura.encontrarNoFlat(nos, 5).codMapPai, null);
});

test('moverNo recusa mover um nó para dentro de um descendente dele', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    const r = estrutura.moverNo(nos, 2, 5); // Fábrica Norte -> dentro da Prensa
    assert.equal(r.ok, false);
    assert.match(r.mensagem, /dentro dele mesmo/);
    assert.equal(estrutura.encontrarNoFlat(nos, 2).codMapPai, null);
});

test('moverNo é no-op para alvo igual à origem ou nó inexistente', () => {
    const nos = listaExemplo();
    estrutura.construirArvore(nos);

    assert.deepEqual(estrutura.moverNo(nos, 3, 3), {ok: false});
    assert.deepEqual(estrutura.moverNo(nos, null, 1), {ok: false});
    assert.deepEqual(estrutura.moverNo(nos, 999, 1), {ok: false});
});

test('ehDescendente percorre a subárvore inteira, não só os filhos diretos', () => {
    const raizes = estrutura.construirArvore(listaExemplo());
    const norte = raizes[0];
    const prensa = norte.filhos[0].filhos[0];

    assert.equal(estrutura.ehDescendente(norte, prensa), true);
    assert.equal(estrutura.ehDescendente(prensa, norte), false);
});
