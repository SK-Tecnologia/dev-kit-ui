/**
 * SkTreeDragDrop.js
 * ----------------------------------------------------------------------------
 * Decide SE um no pode ser movido e avisa quem o criou. Nao conhece a lista de
 * nos nem o DOM: recebe tudo por callback, o que e o que o mantem util fora da
 * tela que o originou.
 *
 *   const dd = new SkTreeDragDrop({
 *       estrutura: new SkTreeEstrutura(),
 *       obterNos: () => this.nos,
 *       aposMover: () => redesenhar(),
 *       validarDestino: (no, nos) => regrasDeNivel.validar(no, nos),
 *       onErro: (msg) => SkToast.error('Mover', msg),
 *       onDestinoInvalido: (mensagens) => mostrarModal(mensagens)
 *   });
 *
 *   // ligado ao SkTree:
 *   new SkTree({onMoverNo: ({arrastado, alvo}) => dd.moverNo(arrastado, alvo)});
 *
 * A validacao de destino e opcional e roda DEPOIS do move estrutural, mas
 * ANTES de avisar `aposMover`: se o destino nao aceitar, o `codMapPai` volta ao
 * que era e nada e redesenhado. E por isso que a arvore nunca chega a mostrar
 * a posicao invalida - nao ha flicker de "entrou e saiu".
 *
 * Portado de components/SkTree/SkTreeDragDrop.js do modulo-manutecao-skms-all-addon,
 * com as regras intactas. Mudou:
 *   - os handlers de DOM (`onDragStart`, `onDragOver`, `onDrop`,
 *     `limparDragOver`...) sairam: eram a outra metade da amarra #1, chamados
 *     pelos atributos inline do SkTree. O drag em si agora e do SkTree, por
 *     delegacao, e este componente ficou so com a DECISAO - que e a parte que
 *     vale testar e reusar;
 *   - `messageUtils` (o serviço do Angular, injetado na tela) virou
 *     `options.onErro(mensagem)`: uma biblioteca nao pode decidir COMO o host
 *     mostra erro;
 *   - `nivelRegrasController.validar(...)` virou `options.validarDestino(no,
 *     nos)`, uma funcao. O nome antigo amarrava o componente a uma classe
 *     especifica da tela de ativos;
 *   - `estruturaHelper` -> `estrutura`, e passa a ser opcional: sem ela, uma
 *     instancia propria de SkTreeEstrutura e criada;
 *   - `moverNo` devolve o resultado, em vez de so disparar efeitos.
 */
import {SkTreeEstrutura} from './SkTreeEstrutura.js';

/**
 * @typedef {Object} SkTreeDragDropOptions
 * @property {SkTreeEstrutura=} estrutura instância compartilhada; opcional
 * @property {() => Object[]} obterNos lista flat ATUAL — função, e não array
 *   fixo, porque ela muda ao longo da sessão
 * @property {() => void=} aposMover chamado quando o nó muda de pai com sucesso
 * @property {(no: Object, nos: Object[]) => {ok: boolean, mensagens?: string[]}=} validarDestino
 *   regra de negócio do host (que nível aceita qual filho, por exemplo)
 * @property {(mensagem: string) => void=} onErro recusa estrutural
 * @property {(mensagens: string[]) => void=} onDestinoInvalido recusa de `validarDestino`
 */

export class SkTreeDragDrop {
    /** @param {SkTreeDragDropOptions} options */
    constructor(options) {
        const o = options || {};
        this.options = o;
        this.estrutura = o.estrutura || new SkTreeEstrutura();
    }

    /**
     * Move `codMapArrastado` para dentro de `codMapAlvo`.
     *
     * @param {string|number} codMapArrastado
     * @param {string|number|null} codMapAlvo null solta na raiz
     * @returns {{ok: boolean, motivo?: 'estrutura'|'destino', mensagens?: string[]}}
     */
    moverNo(codMapArrastado, codMapAlvo) {
        const nos = typeof this.options.obterNos === 'function' ? this.options.obterNos() : [];

        const arrastado = this.estrutura.encontrarNoFlat(nos, codMapArrastado);
        // Guardado ANTES do move: e o que permite desfazer sem reconsultar.
        const paiOriginal = arrastado ? arrastado.codMapPai : null;

        const resultado = this.estrutura.moverNo(nos, codMapArrastado, codMapAlvo || null);

        if (resultado.mensagem && typeof this.options.onErro === 'function') {
            this.options.onErro(resultado.mensagem);
        }
        if (!resultado.ok) {
            return {ok: false, motivo: 'estrutura', mensagens: resultado.mensagem ? [resultado.mensagem] : []};
        }

        // Desfaz ANTES de avisar, para a árvore nunca chegar a mostrar a
        // posição inválida.
        if (typeof this.options.validarDestino === 'function' && arrastado) {
            const validacao = this.options.validarDestino(arrastado, nos) || {};
            if (!validacao.ok) {
                arrastado.codMapPai = paiOriginal;
                if (typeof this.options.onDestinoInvalido === 'function') {
                    this.options.onDestinoInvalido(validacao.mensagens || []);
                }
                return {ok: false, motivo: 'destino', mensagens: validacao.mensagens || []};
            }
        }

        if (typeof this.options.aposMover === 'function') {
            this.options.aposMover();
        }
        return {ok: true};
    }

    /**
     * Conveniência: liga este controller a uma instância de SkTree.
     *
     * @param {Object} tree instância de SkTree
     * @returns {SkTreeDragDrop} ele mesmo, para encadear
     */
    ligarEm(tree) {
        if (tree && tree.options) {
            tree.options.onMoverNo = ({arrastado, alvo}) => this.moverNo(arrastado, alvo);
        }
        return this;
    }
}

export default SkTreeDragDrop;
