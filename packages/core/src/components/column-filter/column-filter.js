/**
 * column-filter.js
 * ----------------------------------------------------------------------------
 * Popover "Filtrar: {coluna}" ancorado no funil do cabecalho de uma grade.
 * Duas secoes que se combinam por E logico: uma CONDICAO (contem, igual,
 * maior que, esta vazio...) e uma lista de VALORES distintos com contagem,
 * busca e "Selecionar todos".
 *
 *   const filtro = new ColumnFilter();
 *   filtro.open({
 *       anchorEl: botaoFunil,
 *       label: 'Reservado',
 *       values: [{value: 'S', label: 'Sim', count: 12}, ...],
 *       currentState: null,
 *       onApply: (estado) => recarregar(estado),
 *       onClear: () => recarregar(null)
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
 *   - prefixo das classes: `.sfc-*` -> `.dk-column-filter-*`. `sfc` nao diz
 *     nada fora do arquivo que o criou;
 *   - `<ion-icon name="close">` virou `iconSvg('x')` inline (amarra #4);
 *   - `.form-input` e `.custom-scrollbar`, que vinham do CSS da TELA, viraram
 *     `.dk-form-input` e `.dk-scrollbar`, que o pacote traz (amarra #3);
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
 *   - `destroy()` como alias de `close()`, para o wrapper React;
 *   - API publica em ingles (docs/CONVENCOES.md): `open`/`close`/`isOpen`,
 *     `values: [{value, label, count}]`, condicoes `'contains'`, `'equals'`...
 *     e estado `{condition, conditionValue, selectedValues}`.
 */
import './column-filter.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const LARGURA = 280;
const MARGEM = 8;
const ALTURA_MINIMA_ABAIXO = 220;

/**
 * As condicoes disponiveis. `needsValue: false` esconde o campo de valor -
 * "Esta vazio" nao compara com nada.
 */
export const FILTER_CONDITIONS = [
    {value: 'contains', label: 'Contém', needsValue: true},
    {value: 'equals', label: 'Igual a', needsValue: true},
    {value: 'notEquals', label: 'Diferente de', needsValue: true},
    {value: 'greaterThan', label: 'Maior que', needsValue: true},
    {value: 'greaterThanOrEqual', label: 'Maior ou igual a', needsValue: true},
    {value: 'lessThan', label: 'Menor que', needsValue: true},
    {value: 'lessThanOrEqual', label: 'Menor ou igual a', needsValue: true},
    {value: 'empty', label: 'Está vazio', needsValue: false},
    {value: 'notEmpty', label: 'Não está vazio', needsValue: false}
];

/**
 * @typedef {'contains'|'equals'|'notEquals'|'greaterThan'|'greaterThanOrEqual'|'lessThan'|'lessThanOrEqual'|'empty'|'notEmpty'} ColumnFilterCondition
 */

/**
 * @typedef {Object} ColumnFilterValue
 * @property {string} value valor cru, usado na comparacao
 * @property {string} label texto exibido ('' vira "(Em branco)")
 * @property {number=} count quantas linhas tem esse valor
 */

/**
 * @typedef {Object} ColumnFilterState
 * @property {ColumnFilterCondition} condition uma das FILTER_CONDITIONS
 * @property {string} conditionValue texto comparado
 * @property {string[]|null} selectedValues null = todos (sem filtro de lista)
 */

/**
 * @typedef {Object} ColumnFilterOptions
 * @property {HTMLElement} anchorEl elemento que abriu (o funil da coluna)
 * @property {string=} label nome da coluna, para o titulo
 * @property {ColumnFilterValue[]=} values distintos, ja ordenados pelo host
 * @property {ColumnFilterState|null=} currentState filtro ja aplicado
 * @property {(state: ColumnFilterState) => void=} onApply
 * @property {() => void=} onClear
 */

export class ColumnFilter {
    constructor() {
        /** @type {ColumnFilterOptions} */
        this.options = {};
        this._el = null;
        /** @type {ColumnFilterValue[]} */
        this._valoresTodos = [];
        /** @type {string[]} */
        this._selecionadas = [];
        this._buscaValores = '';
        this._condicao = 'contains';
        this._valorCondicao = '';

        this._onDocMouseDown = null;
        this._onKeyDown = null;
        this._onScrollResize = null;
    }

    /** @param {ColumnFilterOptions} options */
    open(options) {
        if (!temDom()) {
            return;
        }
        this.close();

        this.options = options || {};
        // Valores comparados como texto (como os ids no resto da lib): com
        // `value` numerico, o checkbox devolve string pelo data-value e a
        // lista misturaria 3 e '3', quebrando o "todos marcados".
        this._valoresTodos = (this.options.values || []).map((v) => ({
            ...v,
            value: v.value == null ? '' : String(v.value)
        }));
        this._buscaValores = '';

        const currentState = this.options.currentState || {};
        this._condicao = currentState.condition || 'contains';
        this._valorCondicao = currentState.conditionValue || '';
        // null (estado inicial, sem filtro de lista) comeca com TODAS marcadas:
        // "nenhum valor desmarcado" e "todos os valores" sao a mesma coisa.
        this._selecionadas = currentState.selectedValues
            ? currentState.selectedValues.map((v) => (v == null ? '' : String(v)))
            : this._valoresTodos.map((v) => v.value);

        this._criarEl();
        this._render();
        this._posicionar();
        this._wireGlobais();
    }

    close() {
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

    /** Alias de close(), para simetria com os demais componentes. */
    destroy() {
        this.close();
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this._el;
    }

    _criarEl() {
        const el = document.createElement('div');
        el.className = 'dk-column-filter';
        el.setAttribute('role', 'dialog');
        document.body.appendChild(el);
        this._el = el;
        // Ligados uma vez por elemento: `_render()` refaz so o innerHTML, e o
        // `_el` sobrevive a ele (inclusive na troca de condicao).
        this._wireEventosLocais();
    }

    _wireGlobais() {
        this._onDocMouseDown = (event) => {
            const anchor = this.options.anchorEl;
            const dentroDoPopover = this._el && this._el.contains(event.target);
            const naAncora = anchor && anchor.contains(event.target);
            if (!dentroDoPopover && !naAncora) {
                this.close();
            }
        };
        this._onKeyDown = (event) => {
            if (event.key === 'Escape') {
                this.close();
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

    /** @returns {ColumnFilterValue[]} */
    _valoresVisiveis() {
        const busca = this._buscaValores.trim().toLowerCase();
        if (!busca) {
            return this._valoresTodos;
        }
        return this._valoresTodos.filter(
            (v) => String(v.label || '').toLowerCase().indexOf(busca) >= 0
        );
    }

    _todasMarcadas() {
        return this._valoresTodos.length > 0
            && this._valoresTodos.every((v) => this._selecionadas.indexOf(v.value) >= 0);
    }

    /**
     * "Nada para limpar": condicao no default e sem texto, e toda a lista
     * marcada. Mesmo criterio do atalho em `_aplicar()` — aplicar sem ter
     * mexido em nada vira `onClear`, e nao um filtro vazio guardado.
     */
    _semFiltroAtivo() {
        return this._condicao === 'contains'
            && !this._valorCondicao.trim()
            && this._todasMarcadas();
    }

    /* --------------------------------------------------------------- render */

    _render() {
        const condicaoAtual = FILTER_CONDITIONS.find((c) => c.value === this._condicao) || FILTER_CONDITIONS[0];
        const opcoesCondicao = FILTER_CONDITIONS.map((c) =>
            '<option value="' + c.value + '"' + (c.value === this._condicao ? ' selected' : '') + '>'
            + escapeHtml(c.label) + '</option>'
        ).join('');

        this._el.innerHTML =
            '<div class="dk-column-filter-header">' +
                '<span class="dk-column-filter-title">Filtrar: <strong>'
                    + escapeHtml(this.options.label || '') + '</strong></span>' +
                '<button type="button" class="dk-column-filter-close" data-action="close" '
                    + 'aria-label="Fechar">' + iconSvg('x') + '</button>' +
            '</div>' +
            '<div class="dk-column-filter-body dk-scrollbar">' +
                '<div class="dk-column-filter-section">' +
                    '<span class="dk-column-filter-label">Condição</span>' +
                    '<select class="dk-form-input dk-column-filter-condition" data-action="condition" '
                        + 'aria-label="Condição">' + opcoesCondicao + '</select>' +
                    (condicaoAtual.needsValue
                        ? '<input type="text" class="dk-form-input dk-column-filter-value" '
                            + 'data-action="condition-value" placeholder="Valor" value="'
                            + escapeAttr(this._valorCondicao) + '">'
                        : '') +
                '</div>' +
                '<div class="dk-column-filter-section">' +
                    '<span class="dk-column-filter-label">Valores</span>' +
                    '<input type="text" class="dk-form-input dk-column-filter-search" data-action="search" '
                        + 'placeholder="Pesquisar valores..." value="' + escapeAttr(this._buscaValores) + '">' +
                    '<label class="dk-column-filter-item dk-column-filter-item--all">' +
                        '<input type="checkbox" class="dk-checkbox" data-action="all"'
                            + (this._todasMarcadas() ? ' checked' : '') + '>' +
                        '<span class="dk-column-filter-item-label">(Selecionar todos)</span>' +
                    '</label>' +
                    '<div class="dk-column-filter-list dk-scrollbar" data-role="list">'
                        + this._renderItens() +
                    '</div>' +
                    '<p class="dk-column-filter-count" data-role="count">'
                        + this._textoContagem() + '</p>' +
                '</div>' +
            '</div>' +
            '<div class="dk-column-filter-footer">' +
                '<button type="button" class="dk-column-filter-btn" data-action="clear"'
                    + (this._semFiltroAtivo() ? ' disabled' : '') + '>Limpar filtro</button>' +
                '<button type="button" class="dk-column-filter-btn dk-column-filter-btn--primary" '
                    + 'data-action="apply">Aplicar</button>' +
            '</div>';
    }

    /** Só a lista — redesenhada sozinha na busca, sem refazer o popover. */
    _renderItens() {
        const visiveis = this._valoresVisiveis();
        if (!visiveis.length) {
            return '<p class="dk-column-filter-empty">Nenhum valor encontrado.</p>';
        }
        return visiveis.map((v) => {
            const marcada = this._selecionadas.indexOf(v.value) >= 0;
            return '<label class="dk-column-filter-item">' +
                '<input type="checkbox" class="dk-checkbox" data-value="' + escapeAttr(v.value) + '"'
                    + (marcada ? ' checked' : '') + '>' +
                '<span class="dk-column-filter-item-label">'
                    + escapeHtml(v.label || '(Em branco)') + '</span>' +
                '<span class="dk-column-filter-item-count">' + (v.count != null ? v.count : '') + '</span>' +
            '</label>';
        }).join('');
    }

    _textoContagem() {
        return this._selecionadas.length + ' valor(es) selecionado(s)';
    }

    /** Repinta só a lista, o "selecionar todos", a contagem e o Limpar. */
    _atualizarLista() {
        const lista = this._el.querySelector('[data-role="list"]');
        if (lista) {
            lista.innerHTML = this._renderItens();
        }
        const contagem = this._el.querySelector('[data-role="count"]');
        if (contagem) {
            contagem.textContent = this._textoContagem();
        }
        const todos = this._el.querySelector('[data-action="all"]');
        if (todos) {
            todos.checked = this._todasMarcadas();
        }
        const limpar = this._el.querySelector('[data-action="clear"]');
        if (limpar) {
            limpar.disabled = this._semFiltroAtivo();
        }
    }

    /**
     * Delegação no popover: os listeners ficam no `_el`, que sobrevive ao
     * innerHTML ser refeito, então são ligados uma vez, quando o `_el` nasce
     * em `_criarEl()` — nunca por render nem por item.
     */
    _wireEventosLocais() {
        const el = this._el;

        el.addEventListener('click', (ev) => {
            const alvo = ev.target.closest('[data-action]');
            if (!alvo || alvo.tagName === 'SELECT' || alvo.tagName === 'INPUT') {
                return;
            }
            const acao = alvo.getAttribute('data-action');
            if (acao === 'close') {
                this.close();
            } else if (acao === 'clear') {
                this._limpar();
            } else if (acao === 'apply') {
                this._aplicar();
            }
        });

        el.addEventListener('change', (ev) => {
            const alvo = ev.target;

            if (alvo.matches('[data-action="condition"]')) {
                this._condicao = alvo.value;
                // A troca de condição muda o chassi (mostra/esconde o campo de
                // valor), então aqui o re-render inteiro é o certo.
                this._render();
                return;
            }

            if (alvo.matches('[data-action="all"]')) {
                this._selecionadas = alvo.checked ? this._valoresTodos.map((v) => v.value) : [];
                this._atualizarLista();
                return;
            }

            if (alvo.matches('[data-value]')) {
                const chave = alvo.getAttribute('data-value');
                const indice = this._selecionadas.indexOf(chave);
                if (alvo.checked && indice < 0) {
                    this._selecionadas.push(chave);
                } else if (!alvo.checked && indice >= 0) {
                    this._selecionadas.splice(indice, 1);
                }
                // Sem re-render da lista: o checkbox já está no estado certo, e
                // refazê-la perderia a posição do scroll.
                const contagem = el.querySelector('[data-role="count"]');
                if (contagem) {
                    contagem.textContent = this._textoContagem();
                }
                const todos = el.querySelector('[data-action="all"]');
                if (todos) {
                    todos.checked = this._todasMarcadas();
                }
                const limpar = el.querySelector('[data-action="clear"]');
                if (limpar) {
                    limpar.disabled = this._semFiltroAtivo();
                }
            }
        });

        el.addEventListener('input', (ev) => {
            const alvo = ev.target;
            if (alvo.matches('[data-action="condition-value"]')) {
                this._valorCondicao = alvo.value;
                const limpar = el.querySelector('[data-action="clear"]');
                if (limpar) {
                    limpar.disabled = this._semFiltroAtivo();
                }
            } else if (alvo.matches('[data-action="search"]')) {
                this._buscaValores = alvo.value;
                // Só a lista é refeita, então o campo de busca mantém o foco e
                // o cursor sem nenhum remendo de selectionStart.
                this._atualizarLista();
            }
        });

        el.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' && ev.target.matches('[data-action="condition-value"]')) {
                ev.preventDefault();
                this._aplicar();
            }
        });
    }

    /* -------------------------------------------------------------- acoes */

    _limpar() {
        if (typeof this.options.onClear === 'function') {
            this.options.onClear();
        }
        this.close();
    }

    _aplicar() {
        // Aplicar sem ter mexido em nada e "limpar": evita guardar um filtro
        // que nao filtra nada e ainda assim acende o funil da coluna.
        if (this._semFiltroAtivo()) {
            this._limpar();
            return;
        }

        /** @type {ColumnFilterState} */
        const estado = {
            condition: this._condicao,
            conditionValue: this._valorCondicao,
            selectedValues: this._todasMarcadas() ? null : this._selecionadas.slice()
        };

        if (typeof this.options.onApply === 'function') {
            this.options.onApply(estado);
        }
        this.close();
    }
}

export default ColumnFilter;
