/**
 * SkFiltroColuna.js
 * ----------------------------------------------------------------------------
 * Popover "Filtrar: {coluna}" ancorado no funil do cabecalho de uma grade.
 * Duas secoes que se combinam por E logico: uma CONDICAO (contem, igual,
 * maior que, esta vazio...) e uma lista de VALORES distintos com contagem,
 * busca e "Selecionar todos".
 *
 *   const filtro = new SkFiltroColuna();
 *   filtro.abrir({
 *       anchorEl: botaoFunil,
 *       label: 'Reservado',
 *       valores: [{chave: 'S', rotulo: 'Sim', contagem: 12}, ...],
 *       estadoAtual: null,
 *       onAplicar: (estado) => recarregar(estado),
 *       onLimpar: () => recarregar(null)
 *   });
 *
 * O popover e um elemento `position: fixed` em `document.body`, posicionado
 * pelo `getBoundingClientRect()` da ancora - e nao um `position: absolute`
 * dentro do `<th>`, que seria recortado pelo overflow proprio da tabela.
 * Fecha em clique-fora e Escape; no scroll e no resize ele REPOSICIONA em vez
 * de fechar, para o popover acompanhar a coluna.
 *
 * Portado de components/SkFiltroColuna/ do modulo-manutecao-skms-all-addon,
 * com o algoritmo de posicionamento preservado. Mudou:
 *   - prefixo das classes: `.sfc-*` -> `.sk-filtro-coluna-*`. `sfc` nao diz
 *     nada fora do arquivo que o criou;
 *   - `<ion-icon name="close">` virou `icone('x')` inline (amarra #4);
 *   - `.form-input` e `.custom-scrollbar`, que vinham do CSS da TELA, viraram
 *     `.sk-form-input` e `.sk-scrollbar`, que o pacote traz (amarra #3);
 *   - `_render()` deixou de ser chamado a cada clique de checkbox. Na origem,
 *     marcar um valor reconstruia o popover inteiro via innerHTML - o que
 *     custava caro em coluna com muitos valores distintos e era a causa do
 *     remendo de "devolver o foco pro campo de busca" depois de cada tecla.
 *     Agora o checkbox so atualiza o estado e o rodape de contagem;
 *   - a busca filtra a lista sem re-renderizar o popover, entao o campo nunca
 *     perde o foco e o remendo de `selectionStart` sumiu;
 *   - `escapeHtml`/`escapeAttr` do core no lugar do `esc()` local: o `esc()`
 *     da origem era usado tanto em texto quanto em atributo, e o do core so
 *     cobre texto - atributo exige escapar aspas tambem;
 *   - `destruir()` como alias de `fechar()`, para o wrapper React.
 */
import './SkFiltroColuna.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const LARGURA = 280;
const MARGEM = 8;
const ALTURA_MINIMA_ABAIXO = 220;

/**
 * As condicoes disponiveis. `precisaValor: false` esconde o campo de valor -
 * "Esta vazio" nao compara com nada.
 */
export const CONDICOES = [
    {valor: 'contem', label: 'Contém', precisaValor: true},
    {valor: 'igual', label: 'Igual a', precisaValor: true},
    {valor: 'diferente', label: 'Diferente de', precisaValor: true},
    {valor: 'maior', label: 'Maior que', precisaValor: true},
    {valor: 'maior_igual', label: 'Maior ou igual a', precisaValor: true},
    {valor: 'menor', label: 'Menor que', precisaValor: true},
    {valor: 'menor_igual', label: 'Menor ou igual a', precisaValor: true},
    {valor: 'vazio', label: 'Está vazio', precisaValor: false},
    {valor: 'nao_vazio', label: 'Não está vazio', precisaValor: false}
];

/**
 * @typedef {Object} SkFiltroColunaValor
 * @property {string} chave valor cru, usado na comparacao
 * @property {string} rotulo texto exibido ('' vira "(Em branco)")
 * @property {number} contagem quantas linhas tem esse valor
 */

/**
 * @typedef {Object} SkFiltroColunaEstado
 * @property {string} condicao uma das CONDICOES
 * @property {string} valorCondicao texto comparado
 * @property {string[]|null} valoresSelecionados null = todos (sem filtro de lista)
 */

/**
 * @typedef {Object} SkFiltroColunaOptions
 * @property {HTMLElement} anchorEl elemento que abriu (o funil da coluna)
 * @property {string=} label nome da coluna, para o titulo
 * @property {SkFiltroColunaValor[]=} valores distintos, ja ordenados pelo host
 * @property {SkFiltroColunaEstado|null=} estadoAtual filtro ja aplicado
 * @property {(estado: SkFiltroColunaEstado) => void=} onAplicar
 * @property {() => void=} onLimpar
 */

export class SkFiltroColuna {
    constructor() {
        /** @type {SkFiltroColunaOptions} */
        this.options = {};
        this._el = null;
        /** @type {SkFiltroColunaValor[]} */
        this._valoresTodos = [];
        /** @type {string[]} */
        this._selecionadas = [];
        this._buscaValores = '';
        this._condicao = 'contem';
        this._valorCondicao = '';

        this._onDocMouseDown = null;
        this._onKeyDown = null;
        this._onScrollResize = null;
    }

    /** @param {SkFiltroColunaOptions} options */
    abrir(options) {
        if (!temDom()) {
            return;
        }
        this.fechar();

        this.options = options || {};
        this._valoresTodos = this.options.valores || [];
        this._buscaValores = '';

        const estadoAtual = this.options.estadoAtual || {};
        this._condicao = estadoAtual.condicao || 'contem';
        this._valorCondicao = estadoAtual.valorCondicao || '';
        // null (estado inicial, sem filtro de lista) comeca com TODAS marcadas:
        // "nenhum valor desmarcado" e "todos os valores" sao a mesma coisa.
        this._selecionadas = estadoAtual.valoresSelecionados
            ? estadoAtual.valoresSelecionados.slice()
            : this._valoresTodos.map((v) => v.chave);

        this._criarEl();
        this._render();
        this._posicionar();
        this._wireGlobais();
    }

    fechar() {
        if (this._onDocMouseDown) {
            document.removeEventListener('mousedown', this._onDocMouseDown, true);
            this._onDocMouseDown = null;
        }
        if (this._onKeyDown) {
            document.removeEventListener('keydown', this._onKeyDown);
            this._onKeyDown = null;
        }
        if (this._onScrollResize) {
            window.removeEventListener('scroll', this._onScrollResize, true);
            window.removeEventListener('resize', this._onScrollResize);
            this._onScrollResize = null;
        }
        if (this._el && this._el.parentElement) {
            this._el.parentElement.removeChild(this._el);
        }
        this._el = null;
    }

    /** Alias de fechar(), para simetria com os demais componentes. */
    destruir() {
        this.fechar();
    }

    /** @returns {boolean} */
    estaAberto() {
        return !!this._el;
    }

    _criarEl() {
        const el = document.createElement('div');
        el.className = 'sk-filtro-coluna';
        el.setAttribute('role', 'dialog');
        document.body.appendChild(el);
        this._el = el;
    }

    _wireGlobais() {
        this._onDocMouseDown = (event) => {
            const anchor = this.options.anchorEl;
            const dentroDoPopover = this._el && this._el.contains(event.target);
            const naAncora = anchor && anchor.contains(event.target);
            if (!dentroDoPopover && !naAncora) {
                this.fechar();
            }
        };
        this._onKeyDown = (event) => {
            if (event.key === 'Escape') {
                this.fechar();
            }
        };
        this._onScrollResize = () => this._posicionar();

        // Captura (3o argumento true) para pegar o mousedown antes de qualquer
        // stopPropagation no caminho. O clique que ABRIU nao fecha o popover
        // porque o listener so e ligado depois dele.
        document.addEventListener('mousedown', this._onDocMouseDown, true);
        document.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('scroll', this._onScrollResize, true);
        window.addEventListener('resize', this._onScrollResize);
    }

    /**
     * Fixa o popover logo abaixo da ancora, alinhado pela direita; abre para
     * cima quando falta espaco embaixo (coluna perto do rodape da tela).
     */
    _posicionar() {
        if (!this._el || !this.options.anchorEl) {
            return;
        }
        const rect = this.options.anchorEl.getBoundingClientRect();
        const topo = rect.bottom + 6;

        let direita = window.innerWidth - rect.right;
        if (direita + LARGURA > window.innerWidth - MARGEM) {
            direita = Math.max(MARGEM, window.innerWidth - LARGURA - MARGEM);
        }

        const alturaDisponivel = window.innerHeight - topo - MARGEM;
        if (alturaDisponivel < ALTURA_MINIMA_ABAIXO && rect.top > alturaDisponivel) {
            this._el.style.top = '';
            this._el.style.bottom = (window.innerHeight - rect.top + 6) + 'px';
        } else {
            this._el.style.bottom = '';
            this._el.style.top = topo + 'px';
        }
        this._el.style.right = direita + 'px';
        this._el.style.width = LARGURA + 'px';
    }

    /* --------------------------------------------------------------- estado */

    /** @returns {SkFiltroColunaValor[]} */
    _valoresVisiveis() {
        const busca = this._buscaValores.trim().toLowerCase();
        if (!busca) {
            return this._valoresTodos;
        }
        return this._valoresTodos.filter(
            (v) => String(v.rotulo || '').toLowerCase().indexOf(busca) >= 0
        );
    }

    _todasMarcadas() {
        return this._valoresTodos.length > 0
            && this._valoresTodos.every((v) => this._selecionadas.indexOf(v.chave) >= 0);
    }

    /**
     * "Nada para limpar": condicao no default e sem texto, e toda a lista
     * marcada. Mesmo criterio do atalho em `_aplicar()` — aplicar sem ter
     * mexido em nada vira `onLimpar`, e nao um filtro vazio guardado.
     */
    _semFiltroAtivo() {
        return this._condicao === 'contem'
            && !this._valorCondicao.trim()
            && this._todasMarcadas();
    }

    /* --------------------------------------------------------------- render */

    _render() {
        const condicaoAtual = CONDICOES.find((c) => c.valor === this._condicao) || CONDICOES[0];
        const opcoesCondicao = CONDICOES.map((c) =>
            '<option value="' + c.valor + '"' + (c.valor === this._condicao ? ' selected' : '') + '>'
            + escapeHtml(c.label) + '</option>'
        ).join('');

        this._el.innerHTML =
            '<div class="sk-filtro-coluna-header">' +
                '<span class="sk-filtro-coluna-titulo">Filtrar: <strong>'
                    + escapeHtml(this.options.label || '') + '</strong></span>' +
                '<button type="button" class="sk-filtro-coluna-fechar" data-acao="fechar" '
                    + 'aria-label="Fechar">' + icone('x') + '</button>' +
            '</div>' +
            '<div class="sk-filtro-coluna-corpo sk-scrollbar">' +
                '<div class="sk-filtro-coluna-secao">' +
                    '<span class="sk-filtro-coluna-rotulo">Condição</span>' +
                    '<select class="sk-form-input sk-filtro-coluna-condicao" data-acao="condicao" '
                        + 'aria-label="Condição">' + opcoesCondicao + '</select>' +
                    (condicaoAtual.precisaValor
                        ? '<input type="text" class="sk-form-input sk-filtro-coluna-valor" '
                            + 'data-acao="valor-condicao" placeholder="Valor" value="'
                            + escapeAttr(this._valorCondicao) + '">'
                        : '') +
                '</div>' +
                '<div class="sk-filtro-coluna-secao">' +
                    '<span class="sk-filtro-coluna-rotulo">Valores</span>' +
                    '<input type="text" class="sk-form-input sk-filtro-coluna-busca" data-acao="busca" '
                        + 'placeholder="Pesquisar valores..." value="' + escapeAttr(this._buscaValores) + '">' +
                    '<label class="sk-filtro-coluna-item sk-filtro-coluna-item--todos">' +
                        '<input type="checkbox" class="sk-checkbox" data-acao="todos"'
                            + (this._todasMarcadas() ? ' checked' : '') + '>' +
                        '<span class="sk-filtro-coluna-item-rotulo">(Selecionar todos)</span>' +
                    '</label>' +
                    '<div class="sk-filtro-coluna-lista sk-scrollbar" data-papel="lista">'
                        + this._renderItens() +
                    '</div>' +
                    '<p class="sk-filtro-coluna-contagem" data-papel="contagem">'
                        + this._textoContagem() + '</p>' +
                '</div>' +
            '</div>' +
            '<div class="sk-filtro-coluna-rodape">' +
                '<button type="button" class="sk-filtro-coluna-btn" data-acao="limpar"'
                    + (this._semFiltroAtivo() ? ' disabled' : '') + '>Limpar filtro</button>' +
                '<button type="button" class="sk-filtro-coluna-btn sk-filtro-coluna-btn--primario" '
                    + 'data-acao="aplicar">Aplicar</button>' +
            '</div>';

        this._wireEventosLocais();
    }

    /** Só a lista — redesenhada sozinha na busca, sem refazer o popover. */
    _renderItens() {
        const visiveis = this._valoresVisiveis();
        if (!visiveis.length) {
            return '<p class="sk-filtro-coluna-vazio">Nenhum valor encontrado.</p>';
        }
        return visiveis.map((v) => {
            const marcada = this._selecionadas.indexOf(v.chave) >= 0;
            return '<label class="sk-filtro-coluna-item">' +
                '<input type="checkbox" class="sk-checkbox" data-valor="' + escapeAttr(v.chave) + '"'
                    + (marcada ? ' checked' : '') + '>' +
                '<span class="sk-filtro-coluna-item-rotulo">'
                    + escapeHtml(v.rotulo || '(Em branco)') + '</span>' +
                '<span class="sk-filtro-coluna-item-contagem">' + (v.contagem != null ? v.contagem : '') + '</span>' +
            '</label>';
        }).join('');
    }

    _textoContagem() {
        return this._selecionadas.length + ' valor(es) selecionado(s)';
    }

    /** Repinta só a lista, o "selecionar todos", a contagem e o Limpar. */
    _atualizarLista() {
        const lista = this._el.querySelector('[data-papel="lista"]');
        if (lista) {
            lista.innerHTML = this._renderItens();
        }
        const contagem = this._el.querySelector('[data-papel="contagem"]');
        if (contagem) {
            contagem.textContent = this._textoContagem();
        }
        const todos = this._el.querySelector('[data-acao="todos"]');
        if (todos) {
            todos.checked = this._todasMarcadas();
        }
        const limpar = this._el.querySelector('[data-acao="limpar"]');
        if (limpar) {
            limpar.disabled = this._semFiltroAtivo();
        }
    }

    /**
     * Delegação no popover: os listeners ficam no `_el`, que sobrevive ao
     * innerHTML da lista ser refeito, então são ligados uma vez por render do
     * chassi — e nunca por item.
     */
    _wireEventosLocais() {
        const el = this._el;

        el.addEventListener('click', (ev) => {
            const alvo = ev.target.closest('[data-acao]');
            if (!alvo || alvo.tagName === 'SELECT' || alvo.tagName === 'INPUT') {
                return;
            }
            const acao = alvo.getAttribute('data-acao');
            if (acao === 'fechar') {
                this.fechar();
            } else if (acao === 'limpar') {
                this._limpar();
            } else if (acao === 'aplicar') {
                this._aplicar();
            }
        });

        el.addEventListener('change', (ev) => {
            const alvo = ev.target;

            if (alvo.matches('[data-acao="condicao"]')) {
                this._condicao = alvo.value;
                // A troca de condição muda o chassi (mostra/esconde o campo de
                // valor), então aqui o re-render inteiro é o certo.
                this._render();
                return;
            }

            if (alvo.matches('[data-acao="todos"]')) {
                this._selecionadas = alvo.checked ? this._valoresTodos.map((v) => v.chave) : [];
                this._atualizarLista();
                return;
            }

            if (alvo.matches('[data-valor]')) {
                const chave = alvo.getAttribute('data-valor');
                const indice = this._selecionadas.indexOf(chave);
                if (alvo.checked && indice < 0) {
                    this._selecionadas.push(chave);
                } else if (!alvo.checked && indice >= 0) {
                    this._selecionadas.splice(indice, 1);
                }
                // Sem re-render da lista: o checkbox já está no estado certo, e
                // refazê-la perderia a posição do scroll.
                const contagem = el.querySelector('[data-papel="contagem"]');
                if (contagem) {
                    contagem.textContent = this._textoContagem();
                }
                const todos = el.querySelector('[data-acao="todos"]');
                if (todos) {
                    todos.checked = this._todasMarcadas();
                }
                const limpar = el.querySelector('[data-acao="limpar"]');
                if (limpar) {
                    limpar.disabled = this._semFiltroAtivo();
                }
            }
        });

        el.addEventListener('input', (ev) => {
            const alvo = ev.target;
            if (alvo.matches('[data-acao="valor-condicao"]')) {
                this._valorCondicao = alvo.value;
                const limpar = el.querySelector('[data-acao="limpar"]');
                if (limpar) {
                    limpar.disabled = this._semFiltroAtivo();
                }
            } else if (alvo.matches('[data-acao="busca"]')) {
                this._buscaValores = alvo.value;
                // Só a lista é refeita, então o campo de busca mantém o foco e
                // o cursor sem nenhum remendo de selectionStart.
                this._atualizarLista();
            }
        });

        el.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' && ev.target.matches('[data-acao="valor-condicao"]')) {
                ev.preventDefault();
                this._aplicar();
            }
        });
    }

    /* -------------------------------------------------------------- acoes */

    _limpar() {
        if (typeof this.options.onLimpar === 'function') {
            this.options.onLimpar();
        }
        this.fechar();
    }

    _aplicar() {
        // Aplicar sem ter mexido em nada e "limpar": evita guardar um filtro
        // que nao filtra nada e ainda assim acende o funil da coluna.
        if (this._semFiltroAtivo()) {
            this._limpar();
            return;
        }

        /** @type {SkFiltroColunaEstado} */
        const estado = {
            condicao: this._condicao,
            valorCondicao: this._valorCondicao,
            valoresSelecionados: this._todasMarcadas() ? null : this._selecionadas.slice()
        };

        if (typeof this.options.onAplicar === 'function') {
            this.options.onAplicar(estado);
        }
        this.fechar();
    }
}

export default SkFiltroColuna;
