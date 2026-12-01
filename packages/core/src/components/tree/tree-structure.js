/**
 * tree-structure.js
 * ----------------------------------------------------------------------------
 * Algoritmos puros sobre uma arvore em memoria: montar hierarquia a partir da
 * lista flat, ordenar irmaos, recalcular profundidade/ordem, localizar e mover
 * no. Nao depende de DOM, framework nem backend - so array in, array/objeto out.
 *
 * Formato do no (lista flat):
 *   {id, parentId, order?, code?, label?, ...}
 * `buildTree` acrescenta `children: []` a cada no e devolve as raizes.
 *
 * Portado de components/SkTree/SkTreeEstrutura.js do addon, sem mudanca de
 * comportamento alem dos nomes: codMap/codMapPai/filhos -> id/parentId/
 * children, sequencia/grau -> order/depth. `collectVisibleByFilter` aceita
 * `opts.fields` para a lista de campos pesquisados ser do consumidor (default:
 * code, label).
 */

function ordenarRecursivo(lista) {
    lista.sort((a, b) => (a.order || 0) - (b.order || 0));
    lista.forEach((n) => {
        if (n.children.length) {
            ordenarRecursivo(n.children);
        }
    });
}

const DEFAULT_SEARCH_FIELDS = ['code', 'label'];

export class TreeStructure {
    /**
     * Lista flat -> raizes com `children` preenchido e irmaos ordenados por
     * `order`. Um no cujo `parentId` nao exista na lista vira raiz.
     *
     * @param {Array<Object>} nodes
     * @returns {Array<Object>} raizes
     */
    buildTree(nodes) {
        const porId = {};
        nodes.forEach((n) => {
            n.children = [];
            porId[n.id] = n;
        });
        const raizes = [];
        nodes.forEach((n) => {
            if (!vazio(n.parentId) && porId[n.parentId]) {
                porId[n.parentId].children.push(n);
            } else {
                raizes.push(n);
            }
        });
        ordenarRecursivo(raizes);
        return raizes;
    }

    /**
     * Recalcula `depth` (profundidade, base 1) e `order` (posicao entre
     * irmaos, base 1) a partir da estrutura em memoria - quem manda nesses
     * campos e a arvore, nao o usuario digitando numero.
     *
     * @param {Array<Object>} roots
     */
    recalculateDepthAndOrder(roots) {
        (function processar(lista, depth) {
            lista.forEach((n, idx) => {
                n.depth = depth;
                n.order = idx + 1;
                if (n.children && n.children.length) {
                    processar(n.children, depth + 1);
                }
            });
        })(roots, 1);
    }

    /**
     * Compara por texto: o `Tree` devolve o id lido do DOM (sempre string),
     * enquanto o host costuma guardar o numero que veio do banco. Com `===`,
     * `3` e `'3'` seriam nos diferentes e o arrasto falharia em silencio.
     *
     * @param {Array<Object>} nodes lista flat
     * @param {*} id
     * @returns {Object|null}
     */
    findFlatNode(nodes, id) {
        if (vazio(id)) {
            return null;
        }
        for (let i = 0; i < nodes.length; i++) {
            if (mesmoId(nodes[i].id, id)) {
                return nodes[i];
            }
        }
        return null;
    }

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
    collectVisibleByFilter(nodes, term, opts) {
        const termoNorm = (term || '').trim().toLowerCase();
        if (!termoNorm) {
            return null;
        }
        const campos = (opts && opts.fields) || DEFAULT_SEARCH_FIELDS;
        const paiPorId = {};
        const matches = {};

        nodes.forEach((n) => {
            paiPorId[n.id] = vazio(n.parentId) ? null : n.parentId;
            const casou = campos.some((campo) => {
                const valor = n[campo];
                return valor != null && String(valor).toLowerCase().indexOf(termoNorm) >= 0;
            });
            if (casou) {
                matches[n.id] = true;
            }
        });

        const visiveis = {};
        Object.keys(matches).forEach((id) => {
            let atual = id;
            while (!vazio(atual)) {
                if (visiveis[atual]) {
                    break;
                }
                visiveis[atual] = true;
                atual = paiPorId[atual];
            }
        });
        return visiveis;
    }

    /**
     * @param {Object} node
     * @param {Object} candidate
     * @returns {boolean} se `candidate` esta abaixo de `node` (via `children`)
     */
    isDescendant(node, candidate) {
        let fila = (node.children || []).slice();
        while (fila.length) {
            const atual = fila.shift();
            if (mesmoId(atual.id, candidate.id)) {
                return true;
            }
            fila = fila.concat(atual.children || []);
        }
        return false;
    }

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
    moveNode(nodes, sourceId, targetId) {
        if (vazio(sourceId) || mesmoId(sourceId, targetId)) {
            return {ok: false};
        }
        const arrastado = this.findFlatNode(nodes, sourceId);
        if (!arrastado) {
            return {ok: false};
        }
        const alvo = vazio(targetId) ? null : this.findFlatNode(nodes, targetId);

        if (alvo && (this.isDescendant(arrastado, alvo) || this._ehAncestralPorPai(nodes, arrastado, alvo))) {
            return {ok: false, message: 'Não é possível mover um nó para dentro dele mesmo.'};
        }

        arrastado.parentId = alvo ? alvo.id : null;
        return {ok: true};
    }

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
    _ehAncestralPorPai(nodes, ancestral, no) {
        const vistos = {};
        let atual = no;
        while (atual && !vazio(atual.parentId) && !vistos[String(atual.id)]) {
            vistos[String(atual.id)] = true;
            if (mesmoId(atual.parentId, ancestral.id)) {
                return true;
            }
            atual = this.findFlatNode(nodes, atual.parentId);
        }
        return false;
    }
}

function vazio(id) {
    return id == null || id === '';
}

function mesmoId(a, b) {
    return !vazio(a) && !vazio(b) && String(a) === String(b);
}

export default TreeStructure;
