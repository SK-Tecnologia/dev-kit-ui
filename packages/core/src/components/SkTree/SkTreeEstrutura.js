/**
 * SkTreeEstrutura.js
 * ----------------------------------------------------------------------------
 * Algoritmos puros sobre uma arvore em memoria: montar hierarquia a partir da
 * lista flat, ordenar irmaos, recalcular grau/sequencia, localizar e mover no.
 * Nao depende de DOM, framework nem backend - so array in, array/objeto out.
 *
 * Formato do no (lista flat):
 *   {codMap, codMapPai, sequencia?, codigo?, descricao?, ...}
 * `construirArvore` acrescenta `filhos: []` a cada no e devolve as raizes.
 *
 * Portado de components/SkTree/SkTreeEstrutura.js do addon, sem mudanca de
 * comportamento. Unico acrescimo: `coletarVisiveisPorFiltro` aceita
 * `opts.campos` para a lista de campos pesquisados ser do consumidor - o
 * default preserva exatamente os campos que o addon usava
 * (codigo, descricao, descrProd, descrBem).
 */

function ordenarRecursivo(lista) {
    lista.sort((a, b) => (a.sequencia || 0) - (b.sequencia || 0));
    lista.forEach((n) => {
        if (n.filhos.length) {
            ordenarRecursivo(n.filhos);
        }
    });
}

const CAMPOS_BUSCA_PADRAO = ['codigo', 'descricao', 'descrProd', 'descrBem'];

export class SkTreeEstrutura {
    /**
     * Lista flat -> raizes com `filhos` preenchido e irmaos ordenados por
     * `sequencia`. Um no cujo `codMapPai` nao exista na lista vira raiz.
     *
     * @param {Array<Object>} nos
     * @returns {Array<Object>} raizes
     */
    construirArvore(nos) {
        const porCodMap = {};
        nos.forEach((n) => {
            n.filhos = [];
            porCodMap[n.codMap] = n;
        });
        const raizes = [];
        nos.forEach((n) => {
            if (n.codMapPai && porCodMap[n.codMapPai]) {
                porCodMap[n.codMapPai].filhos.push(n);
            } else {
                raizes.push(n);
            }
        });
        ordenarRecursivo(raizes);
        return raizes;
    }

    /**
     * Recalcula `grau` (profundidade, base 1) e `sequencia` (posicao entre
     * irmaos, base 1) a partir da estrutura em memoria - quem manda nessas
     * colunas e a arvore, nao o usuario digitando numero.
     *
     * @param {Array<Object>} raizes
     */
    recalcularGrauSequencia(raizes) {
        (function processar(lista, grau) {
            lista.forEach((n, idx) => {
                n.grau = grau;
                n.sequencia = idx + 1;
                if (n.filhos && n.filhos.length) {
                    processar(n.filhos, grau + 1);
                }
            });
        })(raizes, 1);
    }

    /**
     * @param {Array<Object>} nos lista flat
     * @param {*} codMap
     * @returns {Object|null}
     */
    encontrarNoFlat(nos, codMap) {
        for (let i = 0; i < nos.length; i++) {
            if (nos[i].codMap === codMap) {
                return nos[i];
            }
        }
        return null;
    }

    /**
     * Busca textual na arvore. Devolve `{codMap: true}` com os nos que casam
     * MAIS todos os ancestrais deles (senao o match ficaria escondido dentro
     * de um pai colapsado), ou `null` quando o termo esta vazio - `null`
     * significa "mostrar tudo", e nao "nada encontrado".
     *
     * @param {Array<Object>} nos lista flat
     * @param {string} termo
     * @param {{campos?: string[]}=} opts campos pesquisados (default:
     *   codigo, descricao, descrProd, descrBem)
     * @returns {Object<string, boolean>|null}
     */
    coletarVisiveisPorFiltro(nos, termo, opts) {
        const termoNorm = (termo || '').trim().toLowerCase();
        if (!termoNorm) {
            return null;
        }
        const campos = (opts && opts.campos) || CAMPOS_BUSCA_PADRAO;
        const paiPorCod = {};
        const matches = {};

        nos.forEach((n) => {
            paiPorCod[n.codMap] = n.codMapPai || null;
            const casou = campos.some((campo) => {
                const valor = n[campo];
                return valor != null && String(valor).toLowerCase().indexOf(termoNorm) >= 0;
            });
            if (casou) {
                matches[n.codMap] = true;
            }
        });

        const visiveis = {};
        Object.keys(matches).forEach((codMap) => {
            let atual = codMap;
            while (atual) {
                if (visiveis[atual]) {
                    break;
                }
                visiveis[atual] = true;
                atual = paiPorCod[atual];
            }
        });
        return visiveis;
    }

    /**
     * @param {Object} no
     * @param {Object} possivelDescendente
     * @returns {boolean}
     */
    ehDescendente(no, possivelDescendente) {
        let fila = (no.filhos || []).slice();
        while (fila.length) {
            const atual = fila.shift();
            if (atual.codMap === possivelDescendente.codMap) {
                return true;
            }
            fila = fila.concat(atual.filhos || []);
        }
        return false;
    }

    /**
     * Move um no para dentro de outro (ou para a raiz, com `codMapAlvo`
     * null). So muda `codMapPai` - quem chama reconstroi e renderiza depois.
     *
     * Devolve `{ok, mensagem?}` em vez de lancar, para o helper nao precisar
     * saber como o host mostra erro ao usuario.
     *
     * @param {Array<Object>} nos lista flat
     * @param {*} codMapArrastado
     * @param {*} codMapAlvo null = soltar na raiz
     * @returns {{ok: boolean, mensagem?: string}}
     */
    moverNo(nos, codMapArrastado, codMapAlvo) {
        if (!codMapArrastado || codMapArrastado === codMapAlvo) {
            return {ok: false};
        }
        const arrastado = this.encontrarNoFlat(nos, codMapArrastado);
        if (!arrastado) {
            return {ok: false};
        }
        const alvo = codMapAlvo ? this.encontrarNoFlat(nos, codMapAlvo) : null;

        if (alvo && this.ehDescendente(arrastado, alvo)) {
            return {ok: false, mensagem: 'Não é possível mover um nó para dentro dele mesmo.'};
        }

        arrastado.codMapPai = alvo ? alvo.codMap : null;
        return {ok: true};
    }
}

export default SkTreeEstrutura;
