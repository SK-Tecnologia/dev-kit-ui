/**
 * data-grid.js
 * ----------------------------------------------------------------------------
 * Grade de leitura com colunas configuraveis. O item mais completo do
 * catalogo: redimensionar coluna com persistencia, ordenacao por clique,
 * filtro por coluna (via ColumnFilter), edicao inline, selecao simples e
 * multipla, acoes por linha, linha de totais e reordenacao de coluna por
 * arrasto.
 *
 *   const grade = new DataGrid({
 *       columns: [{field: 'NUMERO', label: 'Número', order: 1}],
 *       rows: [{id: 1, NUMERO: 1001}],
 *       storageKey: 'listagem-os',
 *       onRowSelect: (linha) => { ... },
 *       onRowOpen: (linha) => { ... }
 *   });
 *   grade.mount(document.getElementById('grade'));
 *
 * Sem binding reativo: altere `.options` e chame `mount()` de novo.
 *
 * Portado de components/SkDataGrid/ do modulo-manutecao-skms-all-addon, com
 * TODA a logica de negocio preservada - comparacao de filtro (numerica quando
 * os dois lados parseiam, textual sobre o valor JA FORMATADO), contagem de
 * valores do funil calculada ignorando o filtro da propria coluna (igual ao
 * autofiltro do Excel), regra de largura sem `max-width`, e a linha filler do
 * modo simples. Mudou:
 *   - AMARRA #4, a maior deste porte: as ~33 utilitarias Tailwind e os
 *     `<ion-icon>` sairam. As classes `.vinculos-grid-*` (nome da TELA de
 *     origem, nao do componente) viraram `.dk-data-grid-*`;
 *   - `window.ColumnFilter` virou import;
 *   - os eventos sao TODOS por delegacao no container, ligados uma vez. Na
 *     origem, `_wireEvents` percorria filtros, handles de resize, ordenacao,
 *     inputs de edicao, linhas, acoes, checkboxes e <th> arrastaveis dando
 *     addEventListener em cada - e `mount()` roda a cada selecao, filtro,
 *     ordenacao e edicao. Numa grade de 200 linhas com 10 colunas isso eram
 *     mais de 2.000 listeners religados por interacao;
 *   - `_bindResizeGlobal()` saiu do construtor: ele registrava DOIS listeners
 *     em `document` por instancia, para sempre, sem nunca soltar. Agora os
 *     listeners de `document` so existem enquanto ha um arrasto em curso, e
 *     `destroy()` limpa o que sobrar;
 *   - label da coluna, texto de celula, texto de vazio e titulo de acao sao
 *     ESCAPADOS. Na origem iam crus no innerHTML - `coluna.label`, o retorno
 *     de `coluna.format(linha)` e `acao.title` inclusive dentro de
 *     atributo;
 *   - `destroy()` novo;
 *   - API publica em ingles (docs/CONVENCOES.md) e chave padrao de linha
 *     `row.id` (antes `SEQUENCIA`, nome de coluna do ERP).
 *
 * Nota sobre `format`: o retorno continua sendo tratado como TEXTO e
 * escapado. Se uma tela precisava devolver HTML dali (badge, iconSvg), isso
 * passa a ser feito por `coluna.html: true` - explicito, auditavel, e nao o
 * default para toda coluna.
 */
import './data-grid.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {ColumnFilter} from '../column-filter/column-filter.js';

const LARGURA_PADRAO = 160;
const LARGURA_MINIMA = 64;
const PREFIXO_ARMAZENAMENTO = 'dk-data-grid-col-widths-';

/**
 * @typedef {Object} DataGridColumn
 * @property {string} field chave da linha
 * @property {string=} label cabecalho
 * @property {number=} order
 * @property {boolean=} visible default true
 * @property {boolean=} editable celula vira input numerico
 * @property {boolean=} sortable false desliga a ordenacao so desta coluna
 * @property {number=} defaultWidth
 * @property {(row: Object) => string=} format
 * @property {boolean=} html trata o retorno de `format` como HTML em vez de
 *   texto. Opt-in explicito - o default escapa
 */

/**
 * @typedef {Object} DataGridRowAction
 * @property {string} icon nome do iconSvg do registry
 * @property {string=} title tooltip/aria-label
 * @property {'danger'=} variant
 * @property {(row: Object) => void=} onClick
 */

/**
 * @typedef {Object} DataGridOptions
 * @property {DataGridColumn[]=} columns
 * @property {Object[]=} rows
 * @property {string=} emptyText default 'Nenhum registro'
 * @property {string=} storageKey guarda a largura das colunas no
 *   localStorage; sem isso o resize fica so em memoria
 * @property {string=} storagePrefix prefixo da chave no localStorage
 *   (default 'dk-data-grid-col-widths-'); a chave final e
 *   `storagePrefix + storageKey`. Util para manter larguras ja salvas com
 *   outro prefixo (ex.: o do addon de origem)
 * @property {boolean=} plain visual "catálogo": linhas mais altas e limpas
 * @property {boolean=} resizable default !plain
 * @property {boolean=} filterable default !plain
 * @property {boolean=} sortable default true
 * @property {boolean=} reorderableColumns default false; exige onColumnReorder
 * @property {boolean=} multiSelect liga a coluna de checkbox
 * @property {(string|number)[]=} selectedRowKeys
 * @property {string|number|null=} selectedRowKey
 * @property {Object<string, *>|((rows: Object[]) => Object<string, *>)=} totals
 * @property {(row: Object) => (string|number)=} getRowKey default row.id
 * @property {(linha: Object) => Array<DataGridRowAction>=} rowActions
 * @property {(field: string, state: import('../column-filter/column-filter.js').ColumnFilterState|null) => void=} onFilter
 * @property {(sort: {field: string, direction: 'asc'|'desc'}|null) => void=} onSort
 * @property {() => void=} onConfigure
 * @property {(row: Object, field: string, newValue: number|null) => void=} onCellEdit
 * @property {(row: Object|null) => void=} onRowSelect
 * @property {(row: Object) => void=} onRowOpen duplo clique
 * @property {(keys: string[]) => void=} onSelectionChange
 * @property {(newOrder: string[]) => void=} onColumnReorder
 */

export class DataGrid {
    /** @param {DataGridOptions=} options */
    constructor(options) {
        /** @type {DataGridOptions} */
        this.options = options || {};
        /** Estado do filtro por coluna, indexado por field. */
        this.filters = {};
        this._columnFilterPopover = null;
        this._larguras = {};
        this._largurasCarregadas = false;
        this._resizeState = null;
        this._ordenacao = null;
        this._containerEl = null;
        this._listeners = [];
        this._onMoveDoc = null;
        this._onUpDoc = null;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._containerEl !== containerEl) {
            this._soltarListeners();
            this._containerEl = containerEl;
            this._wireDelegacao(containerEl);
        }
        this._carregarLargurasSeNecessario();
        containerEl.innerHTML = this._renderHTML();
        this._ajustarIndeterminado(containerEl);
    }

    /* ------------------------------------------------------ dados/derivados */

    _chaveLinha(linha) {
        if (typeof this.options.getRowKey === 'function') {
            return this.options.getRowKey(linha);
        }
        return linha.id;
    }

    _colunasVisiveis() {
        return (this.options.columns || [])
            .slice()
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .filter((c) => c.visible !== false);
    }

    _colunaPorCampo(field) {
        return this._colunasVisiveis().find((c) => c.field === field);
    }

    /** Texto da celula - o retorno de `format` tambem e texto, salvo html:true. */
    _valorFormatado(coluna, linha) {
        if (typeof coluna.format === 'function') {
            return coluna.format(linha) || '';
        }
        const valor = linha[coluna.field];
        return valor == null ? '' : String(valor);
    }

    /**
     * Texto PURO da celula, para filtro por condicao e rotulo do funil. Com
     * `html: true` o `format` devolve markup (ex.: renderBadge): as tags saem
     * e as entidades basicas voltam a caractere, senao o funil listaria
     * `<span class=...>` e "contem 'span'" casaria toda linha.
     */
    _textoPlano(coluna, linha) {
        const texto = this._valorFormatado(coluna, linha);
        if (coluna.html !== true) {
            return texto;
        }
        return String(texto)
            .replace(/<[^>]*>/g, '')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&amp;/g, '&')
            .trim();
    }

    _celulaHtml(coluna, linha) {
        const texto = this._valorFormatado(coluna, linha);
        return coluna.html === true ? texto : escapeHtml(texto);
    }

    /* ----------------------------------------------------------- filtragem */

    /**
     * `linha` passa no filtro de UMA coluna se passar nos dois criterios,
     * combinados por E:
     *   - condicao/conditionValue: comparacao numerica quando os dois lados
     *     parseiam como numero, textual sobre o valor JA FORMATADO (o mesmo
     *     texto que a celula mostra) caso contrario. `vazio`/`nao_vazio`
     *     ignoram conditionValue; sem conditionValue preenchido, este criterio
     *     nao filtra nada;
     *   - selectedValues: null = todos; array = so passam as linhas cujo
     *     valor BRUTO esteja na lista.
     */
    _passaColumnFilter(coluna, linha, filtro) {
        if (!filtro) {
            return true;
        }
        const bruto = linha[coluna.field];
        const condicao = filtro.condition || 'contains';
        const conditionValue = (filtro.conditionValue || '').trim();
        const vazio = bruto == null || String(bruto).trim() === '';

        if (condicao === 'empty' && !vazio) {
            return false;
        }
        if (condicao === 'notEmpty' && vazio) {
            return false;
        }

        if (condicao !== 'empty' && condicao !== 'notEmpty' && conditionValue) {
            const texto = this._textoPlano(coluna, linha).toLowerCase();
            const alvo = conditionValue.toLowerCase();
            const numBruto = parseFloat(String(bruto == null ? '' : bruto).replace(',', '.'));
            const numAlvo = parseFloat(conditionValue.replace(',', '.'));
            const numericos = !isNaN(numBruto) && !isNaN(numAlvo);

            if (condicao === 'contains' && texto.indexOf(alvo) < 0) {
                return false;
            }
            if (condicao === 'equals' && (numericos ? numBruto !== numAlvo : texto !== alvo)) {
                return false;
            }
            if (condicao === 'notEquals' && (numericos ? numBruto === numAlvo : texto === alvo)) {
                return false;
            }
            // As comparacoes de grandeza exigem os dois lados numericos: nao ha
            // "maior que" entre textos que faca sentido para o usuario.
            if (condicao === 'greaterThan' && !(numericos && numBruto > numAlvo)) {
                return false;
            }
            if (condicao === 'greaterThanOrEqual' && !(numericos && numBruto >= numAlvo)) {
                return false;
            }
            if (condicao === 'lessThan' && !(numericos && numBruto < numAlvo)) {
                return false;
            }
            if (condicao === 'lessThanOrEqual' && !(numericos && numBruto <= numAlvo)) {
                return false;
            }
        }

        if (filtro.selectedValues) {
            const chave = bruto == null ? '' : String(bruto);
            if (filtro.selectedValues.indexOf(chave) < 0) {
                return false;
            }
        }
        return true;
    }

    /**
     * @param {{excluirCampo?: string}=} opts `excluirCampo` ignora o filtro da
     *   propria coluna - usado pelo funil para contar valores considerando so
     *   os filtros DAS OUTRAS colunas, igual ao Excel.
     */
    _linhasFiltradas(opts) {
        const o = opts || {};
        const linhas = this.options.rows || [];
        const campos = Object.keys(this.filters)
            .filter((k) => this.filters[k] && k !== o.excluirCampo);

        if (!campos.length) {
            return linhas;
        }
        return linhas.filter((linha) => campos.every((field) => {
            const coluna = this._colunaPorCampo(field);
            return !coluna || this._passaColumnFilter(coluna, linha, this.filters[field]);
        }));
    }

    /* ----------------------------------------------------------- ordenacao */

    _ordenavel(coluna) {
        return this.options.sortable !== false && coluna.sortable !== false;
    }

    /** nenhuma -> ASC -> DESC -> nenhuma; volta para ASC se o campo mudou. */
    _alternarOrdenacao(field) {
        const atual = this._ordenacao;
        if (!atual || atual.field !== field) {
            this._ordenacao = {field, direction: 'asc'};
        } else if (atual.direction === 'asc') {
            this._ordenacao = {field, direction: 'desc'};
        } else {
            this._ordenacao = null;
        }
        if (typeof this.options.onSort === 'function') {
            this.options.onSort(this._ordenacao);
        }
        this.mount(this._containerEl);
    }

    /** Filtradas + ordenadas pelo valor BRUTO (nao pelo `format`). */
    _linhasExibidas() {
        const linhas = this._linhasFiltradas();
        const ord = this._ordenacao;
        if (!ord || !ord.field) {
            return linhas;
        }
        const campo = ord.field;
        const sinal = ord.direction === 'desc' ? -1 : 1;

        return linhas.slice().sort((a, b) => {
            const va = a[campo];
            const vb = b[campo];
            if (va == null && vb == null) {
                return 0;
            }
            // Nulo sempre no inicio do crescente: "sem valor" antes de
            // qualquer valor, e nao misturado no meio.
            if (va == null) {
                return -1 * sinal;
            }
            if (vb == null) {
                return 1 * sinal;
            }
            if (typeof va === 'number' && typeof vb === 'number') {
                return (va - vb) * sinal;
            }
            return String(va).localeCompare(String(vb), 'pt-BR') * sinal;
        });
    }

    /* ------------------------------------------------------------ larguras */

    _chaveArmazenamento() {
        if (!this.options.storageKey) {
            return null;
        }
        const prefixo = typeof this.options.storagePrefix === 'string'
            ? this.options.storagePrefix
            : PREFIXO_ARMAZENAMENTO;
        return prefixo + this.options.storageKey;
    }

    _carregarLargurasSeNecessario() {
        if (this._largurasCarregadas) {
            return;
        }
        this._largurasCarregadas = true;
        const chave = this._chaveArmazenamento();
        if (!chave) {
            return;
        }
        try {
            const salvo = window.localStorage.getItem(chave);
            if (salvo) {
                this._larguras = JSON.parse(salvo) || {};
            }
        } catch (e) {
            // localStorage indisponivel (modo privado): segue so em memoria.
        }
    }

    _salvarLarguras() {
        const chave = this._chaveArmazenamento();
        if (!chave) {
            return;
        }
        try {
            window.localStorage.setItem(chave, JSON.stringify(this._larguras));
        } catch (e) {
            // idem _carregarLargurasSeNecessario.
        }
    }

    _larguraDe(coluna) {
        const salva = this._larguras[coluna.field];
        if (salva && salva >= LARGURA_MINIMA) {
            return salva;
        }
        return coluna.defaultWidth || LARGURA_PADRAO;
    }

    _redimensionavel() {
        return this.options.resizable !== undefined
            ? !!this.options.resizable
            : !this.options.plain;
    }

    _filtravel() {
        return this.options.filterable !== undefined
            ? !!this.options.filterable
            : !this.options.plain;
    }

    _reordenavelColunas() {
        return !!this.options.reorderableColumns;
    }

    _selecaoMultiplaAtiva() {
        return !!this.options.multiSelect;
    }

    _chavesSelecionadas() {
        return (this.options.selectedRowKeys || []).map(String);
    }

    /**
     * Largura inline do <th>/<td>. SEM `max-width` de proposito: com max-width
     * travado igual a width, a tabela ficava presa na soma das colunas e
     * sobrava um vazio a direita sempre que o container ficasse mais largo
     * (ex.: ao esconder a sidebar). width/min-width sao o PISO; sem max-width
     * a coluna cresce para preencher a sobra.
     */
    _estiloLarguraColuna(coluna) {
        if (!this._redimensionavel()) {
            return '';
        }
        const largura = this._larguraDe(coluna);
        return ' style="width:' + largura + 'px;min-width:' + largura + 'px"';
    }

    /* -------------------------------------------------------------- render */

    _renderHTML() {
        const simples = !!this.options.plain;
        const redimensionavel = this._redimensionavel();
        const colunas = this._colunasVisiveis();
        const linhas = this._linhasExibidas();
        const temConfig = !simples && typeof this.options.onConfigure === 'function';
        const temAcoes = typeof this.options.rowActions === 'function';
        const temSelecao = this._selecaoMultiplaAtiva();

        const larguraTotal = colunas.reduce((s, c) => s + this._larguraDe(c), 0)
            + (temConfig ? 36 : 0) + (temSelecao ? 36 : 0);

        // width:100% + min-width: a tabela trava no piso da soma das colunas
        // (acionando o scroll horizontal do host quando o container e mais
        // estreito), mas estica para preencher quando ele e mais largo.
        const estiloTabela = redimensionavel
            ? ' style="table-layout:fixed;width:100%;min-width:' + larguraTotal + 'px"'
            : '';

        const comTotais = !!this.options.totals;
        const classes = 'dk-data-grid'
            + (simples ? ' dk-data-grid--plain' : '')
            + (redimensionavel ? ' dk-data-grid--resizable' : '')
            + (comTotais ? ' dk-data-grid--totals' : '');

        return '' +
            '<table class="' + classes + '"' + estiloTabela + '>' +
                '<thead><tr>' +
                    this._renderThSelecao(linhas) +
                    colunas.map((c) => this._renderTh(c)).join('') +
                    (temConfig
                        ? '<th class="dk-data-grid-th dk-data-grid-th--config">'
                            + '<button type="button" class="dk-data-grid-config-btn" data-action="configure" '
                            + 'data-dk-tooltip="Configurar colunas" aria-label="Configurar colunas">'
                            + iconSvg('settings') + '</button></th>'
                        : '') +
                    (temAcoes ? '<th class="dk-data-grid-th dk-data-grid-th--actions"></th>' : '') +
                    (redimensionavel
                        ? '<th class="dk-data-grid-th dk-data-grid-th--flex" aria-hidden="true"></th>'
                        : '') +
                '</tr></thead>' +
                '<tbody>' + this._renderCorpo(colunas, linhas, temConfig) + '</tbody>' +
                this._renderRodape(colunas, linhas, temConfig) +
            '</table>';
    }

    _renderTh(coluna) {
        const reordenavel = this._reordenavelColunas();
        const filtravel = this._filtravel();
        const ordenavel = this._ordenavel(coluna);
        const direcao = (this._ordenacao && this._ordenacao.field === coluna.field)
            ? this._ordenacao.direction
            : null;
        const glifo = direcao === 'asc' ? 'chevron-up'
            : (direcao === 'desc' ? 'chevron-down' : 'chevrons-up-down');
        const cod = escapeAttr(coluna.field);
        const label = escapeHtml(coluna.label || coluna.field);

        const rotulo = ordenavel
            ? '<button type="button" class="dk-data-grid-sort' + (direcao ? ' dk-data-grid-sort--active' : '') + '" '
                + 'data-sort="' + cod + '" data-dk-tooltip="Ordenar">'
                + '<span>' + label + '</span>'
                + '<span class="dk-data-grid-sort-icon" aria-hidden="true">'
                    + iconSvg(glifo) + '</span>'
                + '</button>'
            : '<span>' + label + '</span>';

        const filtroAtivo = !!this.filters[coluna.field];

        return '<th class="dk-data-grid-th' + (reordenavel ? ' dk-data-grid-th--draggable' : '') + '" '
            + 'data-column="' + cod + '"' + (reordenavel ? ' draggable="true"' : '')
            + this._estiloLarguraColuna(coluna) + '>'
            + '<div class="dk-data-grid-th-row">'
                + rotulo
                + (filtravel
                    ? '<button type="button" class="dk-data-grid-filter-btn'
                        + (filtroAtivo ? ' dk-data-grid-filter-btn--active' : '') + '" '
                        + 'data-filter="' + cod + '" data-dk-tooltip="Filtrar" aria-label="Filtrar">'
                        + iconSvg('filter') + '</button>'
                    : '')
            + '</div>'
            + (this._redimensionavel()
                ? '<span class="dk-data-grid-resize" data-resize="' + cod + '" '
                    + 'title="Arraste para redimensionar"></span>'
                : '')
            + '</th>';
    }

    _renderThSelecao(linhas) {
        if (!this._selecaoMultiplaAtiva()) {
            return '';
        }
        const exibidas = linhas.map((l) => String(this._chaveLinha(l)));
        const marcadas = this._chavesSelecionadas();
        const qtd = exibidas.filter((c) => marcadas.indexOf(c) !== -1).length;
        const todas = exibidas.length > 0 && qtd === exibidas.length;
        const parcial = qtd > 0 && qtd < exibidas.length;

        return '<th class="dk-data-grid-th dk-data-grid-th--select">'
            + '<input type="checkbox" class="dk-checkbox" data-select="all" '
                + 'aria-label="Selecionar todas"' + (todas ? ' checked' : '')
                + (parcial ? ' data-partial="1"' : '') + '></th>';
    }

    /** Colunas extras sem largura propria - entram nos colspan. */
    _colunasExtras(temConfig) {
        return (this._selecaoMultiplaAtiva() ? 1 : 0)
            + (temConfig ? 1 : 0)
            + (typeof this.options.rowActions === 'function' ? 1 : 0)
            + (this._redimensionavel() ? 1 : 0);
    }

    _renderCorpo(colunas, linhas, temConfig) {
        const temSelecao = this._selecaoMultiplaAtiva();
        const colspan = colunas.length + this._colunasExtras(temConfig);

        // Linha filler invisivel, so no modo plain: absorve a sobra do
        // table{height:100%} em vez de deixar ela esticar as linhas de
        // verdade - com poucos registros, uma linha ocupava a altura inteira
        // do host. As linhas de dados ganham height:0 pelo CSS; esta e a unica
        // sem esse opt-out, entao e ela quem recebe 100% da sobra.
        // Com totais tambem: o rodape fica na base da area, nao logo depois da ultima linha.
        const filler = this.options.plain || this.options.totals
            ? '<tr class="dk-data-grid-tr-filler" aria-hidden="true"><td colspan="' + colspan + '"></td></tr>'
            : '';

        if (!linhas.length) {
            return '<tr><td class="dk-data-grid-empty" colspan="' + colspan + '">'
                + escapeHtml(this.options.emptyText || 'Nenhum registro') + '</td></tr>' + filler;
        }

        const marcadas = this._chavesSelecionadas();
        return linhas.map((linha) => {
            const chave = this._chaveLinha(linha);
            const chaveAttr = escapeAttr(chave);
            const selecionada = this.options.selectedRowKey != null
                && String(this.options.selectedRowKey) === String(chave);
            const marcada = temSelecao && marcadas.indexOf(String(chave)) !== -1;

            return '<tr class="dk-data-grid-tr' + (selecionada ? ' dk-data-grid-tr--selected' : '')
                + (marcada ? ' dk-data-grid-tr--checked' : '') + '" '
                + 'aria-selected="' + (selecionada ? 'true' : 'false') + '" '
                + 'data-row="' + chaveAttr + '">'
                + (temSelecao
                    ? '<td class="dk-data-grid-td dk-data-grid-td--select">'
                        + '<input type="checkbox" class="dk-checkbox" data-select="row" '
                        + 'data-key="' + chaveAttr + '" aria-label="Selecionar linha"'
                        + (marcada ? ' checked' : '')
                        + '></td>'
                    : '')
                + colunas.map((coluna) => this._renderTd(coluna, linha, chaveAttr)).join('')
                + (temConfig ? '<td class="dk-data-grid-td"></td>' : '')
                + this._renderAcoesLinha(linha, chaveAttr)
                + (this._redimensionavel() ? '<td class="dk-data-grid-td dk-data-grid-td--flex"></td>' : '')
                + '</tr>';
        }).join('') + filler;
    }

    _renderTd(coluna, linha, chaveAttr) {
        const estilo = this._estiloLarguraColuna(coluna);
        const cod = escapeAttr(coluna.field);

        if (coluna.editable) {
            const valor = linha[coluna.field];
            return '<td class="dk-data-grid-td" data-column="' + cod + '"' + estilo + '>'
                + '<input type="number" step="0.01" class="dk-data-grid-cell-input" '
                    + 'data-edit="' + cod + '" data-key="' + chaveAttr + '" '
                    + 'value="' + escapeAttr(valor == null ? '' : valor) + '">'
                + '</td>';
        }
        return '<td class="dk-data-grid-td" data-column="' + cod + '"' + estilo + '>'
            + this._celulaHtml(coluna, linha) + '</td>';
    }

    _renderAcoesLinha(linha, chaveAttr) {
        if (typeof this.options.rowActions !== 'function') {
            return '';
        }
        const acoes = this.options.rowActions(linha) || [];
        if (!acoes.length) {
            return '<td class="dk-data-grid-td dk-data-grid-td--actions"></td>';
        }
        const botoes = acoes.map((acao, indice) =>
            '<button type="button" class="dk-data-grid-action-btn'
            + (acao.variant === 'danger' ? ' dk-data-grid-action-btn--danger' : '') + '" '
            + 'data-row-action="' + indice + '" data-key="' + chaveAttr + '"'
            + (acao.title ? ' data-dk-tooltip="' + escapeAttr(acao.title) + '" '
                + 'aria-label="' + escapeAttr(acao.title) + '"' : '')
            + '>' + iconSvg(acao.icon) + '</button>'
        ).join('');

        return '<td class="dk-data-grid-td dk-data-grid-td--actions">'
            + '<div class="dk-data-grid-actions">' + botoes + '</div></td>';
    }

    /** @returns {Object|null} */
    _totaisCalculados(linhas) {
        const totais = this.options.totals;
        if (!totais) {
            return null;
        }
        return typeof totais === 'function' ? (totais(linhas) || {}) : totais;
    }

    /** <tfoot> opcional - mesma largura/visibilidade do <thead>, para alinhar. */
    _renderRodape(colunas, linhas, temConfig) {
        const totais = this._totaisCalculados(linhas);
        if (!totais) {
            return '';
        }
        const celulas = colunas.map((coluna) => {
            const valor = totais[coluna.field];
            return '<td class="dk-data-grid-td dk-data-grid-td--total" data-column="'
                + escapeAttr(coluna.field) + '"' + this._estiloLarguraColuna(coluna) + '>'
                + escapeHtml(valor == null ? '' : valor) + '</td>';
        }).join('');

        const vazia = '<td class="dk-data-grid-td dk-data-grid-td--total"></td>';
        return '<tfoot><tr class="dk-data-grid-tr-total">'
            + (this._selecaoMultiplaAtiva() ? vazia : '')
            + celulas
            + (temConfig ? vazia : '')
            + (typeof this.options.rowActions === 'function' ? vazia : '')
            + (this._redimensionavel() ? vazia : '')
            + '</tr></tfoot>';
    }

    /** `indeterminate` nao e atributo HTML - so existe como propriedade. */
    _ajustarIndeterminado(containerEl) {
        const cb = containerEl.querySelector('[data-select="all"]');
        if (cb) {
            cb.indeterminate = cb.getAttribute('data-partial') === '1';
        }
    }

    /* ------------------------------------------------------------ eventos */

    _on(el, tipo, fn, captura) {
        el.addEventListener(tipo, fn, captura);
        this._listeners.push({el, tipo, fn, captura});
    }

    /**
     * TODOS os eventos por delegacao no container, ligados uma vez. Na origem
     * eram oito varreduras de `querySelectorAll` dando addEventListener item a
     * item, refeitas a cada `mount()` - e `mount()` roda a cada selecao,
     * filtro, ordenacao e edicao de celula.
     */
    _wireDelegacao(containerEl) {
        this._on(containerEl, 'click', (ev) => this._aoClicar(ev));
        this._on(containerEl, 'dblclick', (ev) => this._aoDuploClique(ev));
        this._on(containerEl, 'change', (ev) => this._aoMudar(ev));
        this._on(containerEl, 'mousedown', (ev) => this._aoMouseDown(ev));
        this._wireDragColunas(containerEl);
    }

    _aoClicar(ev) {
        // Checkbox e input de edicao nao podem selecionar/abrir a linha.
        if (ev.target.closest('[data-select], [data-edit]')) {
            ev.stopPropagation();
            return;
        }

        const filtro = ev.target.closest('[data-filter]');
        if (filtro) {
            ev.stopPropagation();
            const coluna = this._colunaPorCampo(filtro.getAttribute('data-filter'));
            if (coluna) {
                this._abrirColumnFilter(coluna, filtro);
            }
            return;
        }

        const ordenar = ev.target.closest('[data-sort]');
        if (ordenar) {
            ev.stopPropagation();
            this._alternarOrdenacao(ordenar.getAttribute('data-sort'));
            return;
        }

        if (ev.target.closest('[data-action="configure"]')) {
            ev.stopPropagation();
            if (typeof this.options.onConfigure === 'function') {
                this.options.onConfigure();
            }
            return;
        }

        const acaoLinha = ev.target.closest('[data-row-action]');
        if (acaoLinha) {
            ev.stopPropagation();
            this._executarAcaoLinha(
                Number(acaoLinha.getAttribute('data-row-action')),
                acaoLinha.getAttribute('data-key')
            );
            return;
        }

        const tr = ev.target.closest('[data-row]');
        if (tr) {
            this._selecionarLinha(tr.getAttribute('data-row'));
        }
    }

    _aoDuploClique(ev) {
        const tr = ev.target.closest('[data-row]');
        if (!tr || typeof this.options.onRowOpen !== 'function') {
            return;
        }
        const linha = this._linhaPorChave(tr.getAttribute('data-row'));
        if (linha) {
            this.options.onRowOpen(linha);
        }
    }

    _aoMudar(ev) {
        const selecao = ev.target.closest('[data-select]');
        if (selecao) {
            if (selecao.getAttribute('data-select') === 'all') {
                this._alternarTodas(selecao.checked);
            } else {
                this._alternarLinhaMultipla(selecao.getAttribute('data-key'), selecao.checked);
            }
            return;
        }

        const editar = ev.target.closest('[data-edit]');
        if (editar) {
            const linha = this._linhaPorChave(editar.getAttribute('data-key'));
            if (!linha || typeof this.options.onCellEdit !== 'function') {
                return;
            }
            const valorNovo = editar.value === '' ? null : Number(editar.value);
            this.options.onCellEdit(linha, editar.getAttribute('data-edit'), valorNovo);
        }
    }

    _aoMouseDown(ev) {
        // Clicar no input de edicao nao pode selecionar a linha.
        if (ev.target.closest('[data-edit]')) {
            ev.stopPropagation();
            return;
        }

        const handle = ev.target.closest('[data-resize]');
        if (!handle) {
            return;
        }
        ev.preventDefault();
        ev.stopPropagation();

        const field = handle.getAttribute('data-resize');
        const coluna = this._colunaPorCampo(field);
        if (!coluna) {
            return;
        }
        this._iniciarResize(field, ev.clientX, this._larguraDe(coluna));
    }

    _linhaPorChave(chave) {
        return (this.options.rows || []).find(
            (l) => String(this._chaveLinha(l)) === String(chave)
        );
    }

    /* ------------------------------------------------------------- resize */

    /**
     * Os listeners de `document` so existem enquanto ha arrasto. Na origem,
     * `_bindResizeGlobal()` rodava no construtor e deixava dois listeners em
     * `document` por instancia, para sempre.
     */
    _iniciarResize(field, startX, startWidth) {
        this._resizeState = {field, startX, startWidth};
        document.body.classList.add('dk-data-grid-resizing');

        this._onMoveDoc = (event) => {
            if (!this._resizeState) {
                return;
            }
            const delta = event.clientX - this._resizeState.startX;
            const nova = Math.max(LARGURA_MINIMA, this._resizeState.startWidth + delta);
            this._larguras[this._resizeState.field] = nova;
            this._aplicarLarguraNoDom(this._resizeState.field, nova);
        };

        this._onUpDoc = () => {
            this._encerrarResize();
            this._salvarLarguras();
        };

        document.addEventListener('mousemove', this._onMoveDoc);
        document.addEventListener('mouseup', this._onUpDoc);
    }

    _encerrarResize() {
        this._resizeState = null;
        document.body.classList.remove('dk-data-grid-resizing');
        if (this._onMoveDoc) {
            document.removeEventListener('mousemove', this._onMoveDoc);
            this._onMoveDoc = null;
        }
        if (this._onUpDoc) {
            document.removeEventListener('mouseup', this._onUpDoc);
            this._onUpDoc = null;
        }
    }

    /** Durante o arrasto so o estilo inline muda - nada de re-render. */
    _aplicarLarguraNoDom(field, largura) {
        if (!this._containerEl) {
            return;
        }
        // Compara por atributo em JS em vez de montar um seletor com o
        // field dentro: field vem do dicionario de dados e pode conter
        // caractere que quebraria o seletor, e CSS.escape nao existe em todo
        // ambiente que a lib precisa atender.
        this._containerEl.querySelectorAll('[data-column]').forEach((el) => {
            if (el.getAttribute('data-column') !== field) {
                return;
            }
            el.style.width = largura + 'px';
            el.style.minWidth = largura + 'px';
            el.style.maxWidth = '';
        });
    }

    /* -------------------------------------------------------------- filtro */

    /**
     * Abre o funil da coluna. Os VALORES distintos (e a contagem) saem das
     * linhas filtradas por TODAS AS OUTRAS colunas - mesmo comportamento do
     * autofiltro do Excel, onde a lista de uma coluna reflete os filtros ja
     * aplicados nas demais.
     */
    _abrirColumnFilter(coluna, ancora) {
        const linhasBase = this._linhasFiltradas({excluirCampo: coluna.field});

        const porChave = {};
        const ordem = [];
        linhasBase.forEach((linha) => {
            const bruto = linha[coluna.field];
            const chave = bruto == null ? '' : String(bruto);
            if (!porChave[chave]) {
                porChave[chave] = {value: chave, label: this._textoPlano(coluna, linha), count: 0};
                ordem.push(chave);
            }
            porChave[chave].count++;
        });

        const valores = ordem
            .sort((a, b) => porChave[a].label.localeCompare(
                porChave[b].label, 'pt-BR', {numeric: true, sensitivity: 'base'}
            ))
            .map((chave) => porChave[chave]);

        if (!this._columnFilterPopover) {
            this._columnFilterPopover = new ColumnFilter();
        }

        this._columnFilterPopover.open({
            anchorEl: ancora,
            label: coluna.label,
            values: valores,
            currentState: this.filters[coluna.field] || null,
            onApply: (estado) => {
                this.filters[coluna.field] = estado;
                if (typeof this.options.onFilter === 'function') {
                    this.options.onFilter(coluna.field, estado);
                }
                this.mount(this._containerEl);
            },
            onClear: () => {
                delete this.filters[coluna.field];
                if (typeof this.options.onFilter === 'function') {
                    this.options.onFilter(coluna.field, null);
                }
                this.mount(this._containerEl);
            }
        });
    }

    /* ------------------------------------------------------------- selecao */

    _selecionarLinha(chave) {
        const jaSelecionada = this.options.selectedRowKey != null
            && String(this.options.selectedRowKey) === String(chave);
        const linha = jaSelecionada ? null : this._linhaPorChave(chave);

        this.options.selectedRowKey = linha ? chave : null;
        // Atualiza so a classe das linhas, sem redesenhar a tabela: o
        // redesenho trocava o <tr> sob o cursor entre o 1o e o 2o clique, e o
        // navegador so dispara `dblclick` quando os dois cliques caem no MESMO
        // elemento - o onRowOpen nunca chegava.
        this._marcarSelecao();
        if (typeof this.options.onRowSelect === 'function') {
            this.options.onRowSelect(linha || null);
        }
    }

    _marcarSelecao() {
        if (!this._containerEl) {
            return;
        }
        const sel = this.options.selectedRowKey;
        this._containerEl.querySelectorAll('tr[data-row]').forEach((tr) => {
            const ativa = sel != null && String(sel) === tr.getAttribute('data-row');
            tr.classList.toggle('dk-data-grid-tr--selected', ativa);
            tr.setAttribute('aria-selected', ativa ? 'true' : 'false');
        });
    }

    _executarAcaoLinha(indice, chave) {
        const linha = this._linhaPorChave(chave);
        if (!linha || typeof this.options.rowActions !== 'function') {
            return;
        }
        const acao = (this.options.rowActions(linha) || [])[indice];
        if (acao && typeof acao.onClick === 'function') {
            acao.onClick(linha);
        }
    }

    /**
     * "Selecionar todas" so afeta as linhas EXIBIDAS agora: marcar acrescenta
     * so essas, desmarcar remove so essas - o que estava marcado fora do
     * filtro atual continua marcado.
     */
    _alternarTodas(marcar) {
        const exibidas = this._linhasExibidas().map((l) => String(this._chaveLinha(l)));
        const marcadas = this._chavesSelecionadas();
        const novas = marcar
            ? marcadas.concat(exibidas.filter((c) => marcadas.indexOf(c) === -1))
            : marcadas.filter((c) => exibidas.indexOf(c) === -1);
        this._notificarSelecaoMultipla(novas);
    }

    _alternarLinhaMultipla(chave, marcar) {
        const k = String(chave);
        const marcadas = this._chavesSelecionadas();
        const novas = marcar
            ? marcadas.concat(marcadas.indexOf(k) === -1 ? [k] : [])
            : marcadas.filter((c) => c !== k);
        this._notificarSelecaoMultipla(novas);
    }

    /** A grade nao guarda esse estado: avisa e re-renderiza com o que voltar. */
    _notificarSelecaoMultipla(novasChaves) {
        if (typeof this.options.onSelectionChange === 'function') {
            this.options.onSelectionChange(novasChaves);
        }
        this.mount(this._containerEl);
    }

    /* ------------------------------------------------- reordenar colunas */

    _limparIndicadoresDragColuna() {
        if (!this._containerEl) {
            return;
        }
        this._containerEl
            .querySelectorAll('.dk-data-grid-th--drag-before, .dk-data-grid-th--drag-after')
            .forEach((el) => el.classList.remove('dk-data-grid-th--drag-before', 'dk-data-grid-th--drag-after'));
    }

    _wireDragColunas(containerEl) {
        this._on(containerEl, 'dragstart', (ev) => {
            const th = ev.target.closest('.dk-data-grid-th--draggable');
            if (!th) {
                return;
            }
            // Comecar em cima do ordenar/filtro/resize nao inicia arrasto:
            // esses ja tem a propria interacao.
            if (ev.target.closest('[data-sort], [data-filter], [data-resize]')) {
                ev.preventDefault();
                return;
            }
            ev.dataTransfer.setData('text/plain', th.getAttribute('data-column'));
            ev.dataTransfer.effectAllowed = 'move';
            th.classList.add('dk-data-grid-th--dragging');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const th = ev.target.closest('.dk-data-grid-th--draggable');
            if (th) {
                th.classList.remove('dk-data-grid-th--dragging');
            }
            this._limparIndicadoresDragColuna();
        });

        this._on(containerEl, 'dragover', (ev) => {
            const th = ev.target.closest('.dk-data-grid-th--draggable');
            if (!th) {
                return;
            }
            ev.preventDefault();
            ev.dataTransfer.dropEffect = 'move';
            this._limparIndicadoresDragColuna();
            const rect = th.getBoundingClientRect();
            const antes = ev.clientX < rect.left + rect.width / 2;
            th.classList.add(antes ? 'dk-data-grid-th--drag-before' : 'dk-data-grid-th--drag-after');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const th = ev.target.closest('.dk-data-grid-th--draggable');
            if (th) {
                th.classList.remove('dk-data-grid-th--drag-before', 'dk-data-grid-th--drag-after');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const th = ev.target.closest('.dk-data-grid-th--draggable');
            if (!th) {
                return;
            }
            ev.preventDefault();
            const origem = ev.dataTransfer.getData('text/plain');
            const alvo = th.getAttribute('data-column');
            this._limparIndicadoresDragColuna();
            if (!origem || origem === alvo) {
                return;
            }
            const rect = th.getBoundingClientRect();
            const antes = ev.clientX < rect.left + rect.width / 2;
            this._moverColuna(origem, alvo, antes);
        });
    }

    /**
     * Calcula a nova ordem e avisa o host. A grade NAO persiste nem
     * re-renderiza sozinha - quem a criou decide onde guardar.
     */
    _moverColuna(codigoOrigem, codigoAlvo, antes) {
        if (typeof this.options.onColumnReorder !== 'function') {
            return;
        }
        const ordenadas = this._colunasVisiveis().map((c) => c.field);
        const de = ordenadas.indexOf(codigoOrigem);
        let para = ordenadas.indexOf(codigoAlvo);
        if (de === -1 || para === -1) {
            return;
        }
        const movido = ordenadas.splice(de, 1)[0];
        if (de < para) {
            para -= 1;
        }
        const destino = Math.max(0, Math.min(antes ? para : para + 1, ordenadas.length));
        ordenadas.splice(destino, 0, movido);
        this.options.onColumnReorder(ordenadas);
    }

    /* ----------------------------------------------------------- limpeza */

    _soltarListeners() {
        this._listeners.forEach(({el, tipo, fn, captura}) => el.removeEventListener(tipo, fn, captura));
        this._listeners = [];
    }

    /** Solta tudo: delegacao, listeners de arrasto e o popover de filtro. */
    destroy() {
        this._encerrarResize();
        this._soltarListeners();
        if (this._columnFilterPopover) {
            this._columnFilterPopover.close();
            this._columnFilterPopover = null;
        }
        this._containerEl = null;
    }
}

export default DataGrid;
