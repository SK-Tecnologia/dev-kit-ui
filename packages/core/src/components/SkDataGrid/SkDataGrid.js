/**
 * SkDataGrid.js
 * ----------------------------------------------------------------------------
 * Grade de leitura com colunas configuraveis. O item mais completo do
 * catalogo: redimensionar coluna com persistencia, ordenacao por clique,
 * filtro por coluna (via SkFiltroColuna), edicao inline, selecao simples e
 * multipla, acoes por linha, linha de totais e reordenacao de coluna por
 * arrasto.
 *
 *   const grade = new SkDataGrid({
 *       colunas: [{codCampo: 'NUMERO', label: 'Número', ordem: 1}],
 *       linhas: [{SEQUENCIA: 1, NUMERO: 1001}],
 *       chaveArmazenamento: 'listagem-os',
 *       onSelecionarLinha: (linha) => { ... },
 *       onAbrirLinha: (linha) => { ... }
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
 *     origem, nao do componente) viraram `.sk-data-grid-*`;
 *   - `window.SkFiltroColuna` virou import;
 *   - os eventos sao TODOS por delegacao no container, ligados uma vez. Na
 *     origem, `_wireEvents` percorria filtros, handles de resize, ordenacao,
 *     inputs de edicao, linhas, acoes, checkboxes e <th> arrastaveis dando
 *     addEventListener em cada - e `mount()` roda a cada selecao, filtro,
 *     ordenacao e edicao. Numa grade de 200 linhas com 10 colunas isso eram
 *     mais de 2.000 listeners religados por interacao;
 *   - `_bindResizeGlobal()` saiu do construtor: ele registrava DOIS listeners
 *     em `document` por instancia, para sempre, sem nunca soltar. Agora os
 *     listeners de `document` so existem enquanto ha um arrasto em curso, e
 *     `destruir()` limpa o que sobrar;
 *   - label da coluna, texto de celula, texto de vazio e titulo de acao sao
 *     ESCAPADOS. Na origem iam crus no innerHTML - `coluna.label`, o retorno
 *     de `coluna.formatar(linha)` e `acao.titulo` inclusive dentro de
 *     atributo;
 *   - `destruir()` novo.
 *
 * Nota sobre `formatar`: o retorno continua sendo tratado como TEXTO e
 * escapado. Se uma tela precisava devolver HTML dali (badge, icone), isso
 * passa a ser feito por `coluna.html: true` - explicito, auditavel, e nao o
 * default para toda coluna.
 */
import './SkDataGrid.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';
import {SkFiltroColuna} from '../SkFiltroColuna/SkFiltroColuna.js';

const LARGURA_PADRAO = 160;
const LARGURA_MINIMA = 64;
const PREFIXO_ARMAZENAMENTO = 'sk-data-grid-col-widths-';

/**
 * @typedef {Object} SkDataGridColuna
 * @property {string} codCampo chave da linha
 * @property {string=} label cabecalho
 * @property {number=} ordem
 * @property {boolean=} visivel default true
 * @property {boolean=} editavel celula vira input numerico
 * @property {boolean=} ordenavel false desliga a ordenacao so desta coluna
 * @property {number=} larguraPadrao
 * @property {(linha: Object) => string=} formatar
 * @property {boolean=} html trata o retorno de `formatar` como HTML em vez de
 *   texto. Opt-in explicito - o default escapa
 */

/**
 * @typedef {Object} SkDataGridOptions
 * @property {SkDataGridColuna[]=} colunas
 * @property {Object[]=} linhas
 * @property {string=} vazio default 'Nenhum registro'
 * @property {string=} chaveArmazenamento guarda a largura das colunas no
 *   localStorage; sem isso o resize fica so em memoria
 * @property {boolean=} simples visual "catálogo": linhas mais altas e limpas
 * @property {boolean=} redimensionavel default !simples
 * @property {boolean=} filtravel default !simples
 * @property {boolean=} ordenavel default true
 * @property {boolean=} reordenavelColunas default false; exige onReordenarColuna
 * @property {boolean=} selecaoMultipla liga a coluna de checkbox
 * @property {(string|number)[]=} linhasSelecionadasChaves
 * @property {string|number|null=} linhaSelecionadaChave
 * @property {Object<string, *>|((linhas: Object[]) => Object<string, *>)=} totais
 * @property {(linha: Object) => (string|number)=} chaveLinha default linha.SEQUENCIA
 * @property {(linha: Object) => Array<{icone: string, titulo?: string, variante?: string, onClick?: Function}>=} acoesLinha
 * @property {(codCampo: string, estado: Object|null) => void=} onFiltrar
 * @property {(ordenacao: {codCampo, direcao}|null) => void=} onOrdenar
 * @property {() => void=} onConfigurar
 * @property {(linha: Object, codCampo: string, valorNovo: number|null) => void=} onEditarCelula
 * @property {(linha: Object|null) => void=} onSelecionarLinha
 * @property {(linha: Object) => void=} onAbrirLinha duplo clique
 * @property {(chaves: string[]) => void=} onAlterarSelecaoMultipla
 * @property {(novaOrdem: string[]) => void=} onReordenarColuna
 */

export class SkDataGrid {
    /** @param {SkDataGridOptions=} options */
    constructor(options) {
        /** @type {SkDataGridOptions} */
        this.options = options || {};
        /** Estado do filtro por coluna, indexado por codCampo. */
        this.filtros = {};
        this._filtroColunaPopover = null;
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
        if (typeof this.options.chaveLinha === 'function') {
            return this.options.chaveLinha(linha);
        }
        return linha.SEQUENCIA;
    }

    _colunasVisiveis() {
        return (this.options.colunas || [])
            .slice()
            .sort((a, b) => (a.ordem || 0) - (b.ordem || 0))
            .filter((c) => c.visivel !== false);
    }

    _colunaPorCampo(codCampo) {
        return this._colunasVisiveis().find((c) => c.codCampo === codCampo);
    }

    /** Texto da celula - o retorno de `formatar` tambem e texto, salvo html:true. */
    _valorFormatado(coluna, linha) {
        if (typeof coluna.formatar === 'function') {
            return coluna.formatar(linha) || '';
        }
        const valor = linha[coluna.codCampo];
        return valor == null ? '' : String(valor);
    }

    _celulaHtml(coluna, linha) {
        const texto = this._valorFormatado(coluna, linha);
        return coluna.html === true ? texto : escapeHtml(texto);
    }

    /* ----------------------------------------------------------- filtragem */

    /**
     * `linha` passa no filtro de UMA coluna se passar nos dois criterios,
     * combinados por E:
     *   - condicao/valorCondicao: comparacao numerica quando os dois lados
     *     parseiam como numero, textual sobre o valor JA FORMATADO (o mesmo
     *     texto que a celula mostra) caso contrario. `vazio`/`nao_vazio`
     *     ignoram valorCondicao; sem valorCondicao preenchido, este criterio
     *     nao filtra nada;
     *   - valoresSelecionados: null = todos; array = so passam as linhas cujo
     *     valor BRUTO esteja na lista.
     */
    _passaFiltroColuna(coluna, linha, filtro) {
        if (!filtro) {
            return true;
        }
        const bruto = linha[coluna.codCampo];
        const condicao = filtro.condicao || 'contem';
        const valorCondicao = (filtro.valorCondicao || '').trim();
        const vazio = bruto == null || String(bruto).trim() === '';

        if (condicao === 'vazio' && !vazio) {
            return false;
        }
        if (condicao === 'nao_vazio' && vazio) {
            return false;
        }

        if (condicao !== 'vazio' && condicao !== 'nao_vazio' && valorCondicao) {
            const texto = this._valorFormatado(coluna, linha).toLowerCase();
            const alvo = valorCondicao.toLowerCase();
            const numBruto = parseFloat(String(bruto == null ? '' : bruto).replace(',', '.'));
            const numAlvo = parseFloat(valorCondicao.replace(',', '.'));
            const numericos = !isNaN(numBruto) && !isNaN(numAlvo);

            if (condicao === 'contem' && texto.indexOf(alvo) < 0) {
                return false;
            }
            if (condicao === 'igual' && (numericos ? numBruto !== numAlvo : texto !== alvo)) {
                return false;
            }
            if (condicao === 'diferente' && (numericos ? numBruto === numAlvo : texto === alvo)) {
                return false;
            }
            // As comparacoes de grandeza exigem os dois lados numericos: nao ha
            // "maior que" entre textos que faca sentido para o usuario.
            if (condicao === 'maior' && !(numericos && numBruto > numAlvo)) {
                return false;
            }
            if (condicao === 'maior_igual' && !(numericos && numBruto >= numAlvo)) {
                return false;
            }
            if (condicao === 'menor' && !(numericos && numBruto < numAlvo)) {
                return false;
            }
            if (condicao === 'menor_igual' && !(numericos && numBruto <= numAlvo)) {
                return false;
            }
        }

        if (filtro.valoresSelecionados) {
            const chave = bruto == null ? '' : String(bruto);
            if (filtro.valoresSelecionados.indexOf(chave) < 0) {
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
        const linhas = this.options.linhas || [];
        const campos = Object.keys(this.filtros)
            .filter((k) => this.filtros[k] && k !== o.excluirCampo);

        if (!campos.length) {
            return linhas;
        }
        return linhas.filter((linha) => campos.every((codCampo) => {
            const coluna = this._colunaPorCampo(codCampo);
            return !coluna || this._passaFiltroColuna(coluna, linha, this.filtros[codCampo]);
        }));
    }

    /* ----------------------------------------------------------- ordenacao */

    _ordenavel(coluna) {
        return this.options.ordenavel !== false && coluna.ordenavel !== false;
    }

    /** nenhuma -> ASC -> DESC -> nenhuma; volta para ASC se o campo mudou. */
    _alternarOrdenacao(codCampo) {
        const atual = this._ordenacao;
        if (!atual || atual.codCampo !== codCampo) {
            this._ordenacao = {codCampo, direcao: 'ASC'};
        } else if (atual.direcao === 'ASC') {
            this._ordenacao = {codCampo, direcao: 'DESC'};
        } else {
            this._ordenacao = null;
        }
        if (typeof this.options.onOrdenar === 'function') {
            this.options.onOrdenar(this._ordenacao);
        }
        this.mount(this._containerEl);
    }

    /** Filtradas + ordenadas pelo valor BRUTO (nao pelo `formatar`). */
    _linhasExibidas() {
        const linhas = this._linhasFiltradas();
        const ord = this._ordenacao;
        if (!ord || !ord.codCampo) {
            return linhas;
        }
        const campo = ord.codCampo;
        const sinal = ord.direcao === 'DESC' ? -1 : 1;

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
        return this.options.chaveArmazenamento
            ? PREFIXO_ARMAZENAMENTO + this.options.chaveArmazenamento
            : null;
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
        const salva = this._larguras[coluna.codCampo];
        if (salva && salva >= LARGURA_MINIMA) {
            return salva;
        }
        return coluna.larguraPadrao || LARGURA_PADRAO;
    }

    _redimensionavel() {
        return this.options.redimensionavel !== undefined
            ? !!this.options.redimensionavel
            : !this.options.simples;
    }

    _filtravel() {
        return this.options.filtravel !== undefined
            ? !!this.options.filtravel
            : !this.options.simples;
    }

    _reordenavelColunas() {
        return !!this.options.reordenavelColunas;
    }

    _selecaoMultiplaAtiva() {
        return !!this.options.selecaoMultipla;
    }

    _chavesSelecionadas() {
        return (this.options.linhasSelecionadasChaves || []).map(String);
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
        const simples = !!this.options.simples;
        const redimensionavel = this._redimensionavel();
        const colunas = this._colunasVisiveis();
        const linhas = this._linhasExibidas();
        const temConfig = !simples && typeof this.options.onConfigurar === 'function';
        const temAcoes = typeof this.options.acoesLinha === 'function';
        const temSelecao = this._selecaoMultiplaAtiva();

        const larguraTotal = colunas.reduce((s, c) => s + this._larguraDe(c), 0)
            + (temConfig ? 36 : 0) + (temSelecao ? 36 : 0);

        // width:100% + min-width: a tabela trava no piso da soma das colunas
        // (acionando o scroll horizontal do host quando o container e mais
        // estreito), mas estica para preencher quando ele e mais largo.
        const estiloTabela = redimensionavel
            ? ' style="table-layout:fixed;width:100%;min-width:' + larguraTotal + 'px"'
            : '';

        const classes = 'sk-data-grid'
            + (simples ? ' sk-data-grid--simples' : '')
            + (redimensionavel ? ' sk-data-grid--redimensionavel' : '');

        return '' +
            '<table class="' + classes + '"' + estiloTabela + '>' +
                '<thead><tr>' +
                    this._renderThSelecao(linhas) +
                    colunas.map((c) => this._renderTh(c)).join('') +
                    (temConfig
                        ? '<th class="sk-data-grid-th sk-data-grid-th--config">'
                            + '<button type="button" class="sk-data-grid-config-btn" data-acao="configurar" '
                            + 'data-sk-tooltip="Configurar colunas" aria-label="Configurar colunas">'
                            + icone('settings') + '</button></th>'
                        : '') +
                    (temAcoes ? '<th class="sk-data-grid-th sk-data-grid-th--acoes"></th>' : '') +
                    (redimensionavel
                        ? '<th class="sk-data-grid-th sk-data-grid-th--flex" aria-hidden="true"></th>'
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
        const direcao = (this._ordenacao && this._ordenacao.codCampo === coluna.codCampo)
            ? this._ordenacao.direcao
            : null;
        const glifo = direcao === 'ASC' ? 'chevron-up'
            : (direcao === 'DESC' ? 'chevron-down' : 'chevrons-up-down');
        const cod = escapeAttr(coluna.codCampo);
        const label = escapeHtml(coluna.label || coluna.codCampo);

        const rotulo = ordenavel
            ? '<button type="button" class="sk-data-grid-ordenar' + (direcao ? ' sk-data-grid-ordenar--ativa' : '') + '" '
                + 'data-ordenar="' + cod + '" data-sk-tooltip="Ordenar">'
                + '<span>' + label + '</span>'
                + '<span class="sk-data-grid-ordenar-icone" aria-hidden="true">'
                    + icone(glifo) + '</span>'
                + '</button>'
            : '<span>' + label + '</span>';

        const filtroAtivo = !!this.filtros[coluna.codCampo];

        return '<th class="sk-data-grid-th' + (reordenavel ? ' sk-data-grid-th--arrastavel' : '') + '" '
            + 'data-coluna="' + cod + '"' + (reordenavel ? ' draggable="true"' : '')
            + this._estiloLarguraColuna(coluna) + '>'
            + '<div class="sk-data-grid-th-linha">'
                + rotulo
                + (filtravel
                    ? '<button type="button" class="sk-data-grid-filtro-btn'
                        + (filtroAtivo ? ' sk-data-grid-filtro-btn--ativo' : '') + '" '
                        + 'data-filtro="' + cod + '" data-sk-tooltip="Filtrar" aria-label="Filtrar">'
                        + icone('filter') + '</button>'
                    : '')
            + '</div>'
            + (this._redimensionavel()
                ? '<span class="sk-data-grid-resize" data-resize="' + cod + '" '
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

        return '<th class="sk-data-grid-th sk-data-grid-th--selecao">'
            + '<input type="checkbox" class="sk-checkbox" data-selecao="todas" '
                + 'aria-label="Selecionar todas"' + (todas ? ' checked' : '')
                + (parcial ? ' data-parcial="1"' : '') + '></th>';
    }

    /** Colunas extras sem largura propria - entram nos colspan. */
    _colunasExtras(temConfig) {
        return (this._selecaoMultiplaAtiva() ? 1 : 0)
            + (temConfig ? 1 : 0)
            + (typeof this.options.acoesLinha === 'function' ? 1 : 0)
            + (this._redimensionavel() ? 1 : 0);
    }

    _renderCorpo(colunas, linhas, temConfig) {
        const temSelecao = this._selecaoMultiplaAtiva();
        const colspan = colunas.length + this._colunasExtras(temConfig);

        // Linha filler invisivel, so no modo simples: absorve a sobra do
        // table{height:100%} em vez de deixar ela esticar as linhas de
        // verdade - com poucos registros, uma linha ocupava a altura inteira
        // do host. As linhas de dados ganham height:0 pelo CSS; esta e a unica
        // sem esse opt-out, entao e ela quem recebe 100% da sobra.
        const filler = this.options.simples
            ? '<tr class="sk-data-grid-tr-filler" aria-hidden="true"><td colspan="' + colspan + '"></td></tr>'
            : '';

        if (!linhas.length) {
            return '<tr><td class="sk-data-grid-vazio" colspan="' + colspan + '">'
                + escapeHtml(this.options.vazio || 'Nenhum registro') + '</td></tr>' + filler;
        }

        return linhas.map((linha) => {
            const chave = this._chaveLinha(linha);
            const chaveAttr = escapeAttr(chave);
            const selecionada = this.options.linhaSelecionadaChave != null
                && String(this.options.linhaSelecionadaChave) === String(chave);

            return '<tr class="sk-data-grid-tr' + (selecionada ? ' sk-data-grid-tr--selecionada' : '') + '" '
                + 'data-linha="' + chaveAttr + '">'
                + (temSelecao
                    ? '<td class="sk-data-grid-td sk-data-grid-td--selecao">'
                        + '<input type="checkbox" class="sk-checkbox" data-selecao="linha" '
                        + 'data-chave="' + chaveAttr + '" aria-label="Selecionar linha"'
                        + (this._chavesSelecionadas().indexOf(String(chave)) !== -1 ? ' checked' : '')
                        + '></td>'
                    : '')
                + colunas.map((coluna) => this._renderTd(coluna, linha, chaveAttr)).join('')
                + (temConfig ? '<td class="sk-data-grid-td"></td>' : '')
                + this._renderAcoesLinha(linha, chaveAttr)
                + (this._redimensionavel() ? '<td class="sk-data-grid-td sk-data-grid-td--flex"></td>' : '')
                + '</tr>';
        }).join('') + filler;
    }

    _renderTd(coluna, linha, chaveAttr) {
        const estilo = this._estiloLarguraColuna(coluna);
        const cod = escapeAttr(coluna.codCampo);

        if (coluna.editavel) {
            const valor = linha[coluna.codCampo];
            return '<td class="sk-data-grid-td" data-coluna="' + cod + '"' + estilo + '>'
                + '<input type="number" step="0.01" class="sk-data-grid-cell-input" '
                    + 'data-editar="' + cod + '" data-chave="' + chaveAttr + '" '
                    + 'value="' + escapeAttr(valor == null ? '' : valor) + '">'
                + '</td>';
        }
        return '<td class="sk-data-grid-td" data-coluna="' + cod + '"' + estilo + '>'
            + this._celulaHtml(coluna, linha) + '</td>';
    }

    _renderAcoesLinha(linha, chaveAttr) {
        if (typeof this.options.acoesLinha !== 'function') {
            return '';
        }
        const acoes = this.options.acoesLinha(linha) || [];
        if (!acoes.length) {
            return '<td class="sk-data-grid-td sk-data-grid-td--acoes"></td>';
        }
        const botoes = acoes.map((acao, indice) =>
            '<button type="button" class="sk-data-grid-acao-btn'
            + (acao.variante === 'perigo' ? ' sk-data-grid-acao-btn--perigo' : '') + '" '
            + 'data-acao-linha="' + indice + '" data-chave="' + chaveAttr + '"'
            + (acao.titulo ? ' data-sk-tooltip="' + escapeAttr(acao.titulo) + '" '
                + 'aria-label="' + escapeAttr(acao.titulo) + '"' : '')
            + '>' + icone(acao.icone) + '</button>'
        ).join('');

        return '<td class="sk-data-grid-td sk-data-grid-td--acoes">'
            + '<div class="sk-data-grid-acoes">' + botoes + '</div></td>';
    }

    /** @returns {Object|null} */
    _totaisCalculados(linhas) {
        const totais = this.options.totais;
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
            const valor = totais[coluna.codCampo];
            return '<td class="sk-data-grid-td sk-data-grid-td--total" data-coluna="'
                + escapeAttr(coluna.codCampo) + '"' + this._estiloLarguraColuna(coluna) + '>'
                + escapeHtml(valor == null ? '' : valor) + '</td>';
        }).join('');

        const vazia = '<td class="sk-data-grid-td sk-data-grid-td--total"></td>';
        return '<tfoot><tr class="sk-data-grid-tr-total">'
            + (this._selecaoMultiplaAtiva() ? vazia : '')
            + celulas
            + (temConfig ? vazia : '')
            + (typeof this.options.acoesLinha === 'function' ? vazia : '')
            + (this._redimensionavel() ? vazia : '')
            + '</tr></tfoot>';
    }

    /** `indeterminate` nao e atributo HTML - so existe como propriedade. */
    _ajustarIndeterminado(containerEl) {
        const cb = containerEl.querySelector('[data-selecao="todas"]');
        if (cb) {
            cb.indeterminate = cb.getAttribute('data-parcial') === '1';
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
        if (ev.target.closest('[data-selecao], [data-editar]')) {
            ev.stopPropagation();
            return;
        }

        const filtro = ev.target.closest('[data-filtro]');
        if (filtro) {
            ev.stopPropagation();
            const coluna = this._colunaPorCampo(filtro.getAttribute('data-filtro'));
            if (coluna) {
                this._abrirFiltroColuna(coluna, filtro);
            }
            return;
        }

        const ordenar = ev.target.closest('[data-ordenar]');
        if (ordenar) {
            ev.stopPropagation();
            this._alternarOrdenacao(ordenar.getAttribute('data-ordenar'));
            return;
        }

        if (ev.target.closest('[data-acao="configurar"]')) {
            ev.stopPropagation();
            if (typeof this.options.onConfigurar === 'function') {
                this.options.onConfigurar();
            }
            return;
        }

        const acaoLinha = ev.target.closest('[data-acao-linha]');
        if (acaoLinha) {
            ev.stopPropagation();
            this._executarAcaoLinha(
                Number(acaoLinha.getAttribute('data-acao-linha')),
                acaoLinha.getAttribute('data-chave')
            );
            return;
        }

        const tr = ev.target.closest('[data-linha]');
        if (tr) {
            this._selecionarLinha(tr.getAttribute('data-linha'));
        }
    }

    _aoDuploClique(ev) {
        const tr = ev.target.closest('[data-linha]');
        if (!tr || typeof this.options.onAbrirLinha !== 'function') {
            return;
        }
        const linha = this._linhaPorChave(tr.getAttribute('data-linha'));
        if (linha) {
            this.options.onAbrirLinha(linha);
        }
    }

    _aoMudar(ev) {
        const selecao = ev.target.closest('[data-selecao]');
        if (selecao) {
            if (selecao.getAttribute('data-selecao') === 'todas') {
                this._alternarTodas(selecao.checked);
            } else {
                this._alternarLinhaMultipla(selecao.getAttribute('data-chave'), selecao.checked);
            }
            return;
        }

        const editar = ev.target.closest('[data-editar]');
        if (editar) {
            const linha = this._linhaPorChave(editar.getAttribute('data-chave'));
            if (!linha || typeof this.options.onEditarCelula !== 'function') {
                return;
            }
            const valorNovo = editar.value === '' ? null : Number(editar.value);
            this.options.onEditarCelula(linha, editar.getAttribute('data-editar'), valorNovo);
        }
    }

    _aoMouseDown(ev) {
        // Clicar no input de edicao nao pode selecionar a linha.
        if (ev.target.closest('[data-editar]')) {
            ev.stopPropagation();
            return;
        }

        const handle = ev.target.closest('[data-resize]');
        if (!handle) {
            return;
        }
        ev.preventDefault();
        ev.stopPropagation();

        const codCampo = handle.getAttribute('data-resize');
        const coluna = this._colunaPorCampo(codCampo);
        if (!coluna) {
            return;
        }
        this._iniciarResize(codCampo, ev.clientX, this._larguraDe(coluna));
    }

    _linhaPorChave(chave) {
        return (this.options.linhas || []).find(
            (l) => String(this._chaveLinha(l)) === String(chave)
        );
    }

    /* ------------------------------------------------------------- resize */

    /**
     * Os listeners de `document` so existem enquanto ha arrasto. Na origem,
     * `_bindResizeGlobal()` rodava no construtor e deixava dois listeners em
     * `document` por instancia, para sempre.
     */
    _iniciarResize(codCampo, startX, startWidth) {
        this._resizeState = {codCampo, startX, startWidth};
        document.body.classList.add('sk-data-grid-resizing');

        this._onMoveDoc = (event) => {
            if (!this._resizeState) {
                return;
            }
            const delta = event.clientX - this._resizeState.startX;
            const nova = Math.max(LARGURA_MINIMA, this._resizeState.startWidth + delta);
            this._larguras[this._resizeState.codCampo] = nova;
            this._aplicarLarguraNoDom(this._resizeState.codCampo, nova);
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
        document.body.classList.remove('sk-data-grid-resizing');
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
    _aplicarLarguraNoDom(codCampo, largura) {
        if (!this._containerEl) {
            return;
        }
        // Compara por atributo em JS em vez de montar um seletor com o
        // codCampo dentro: codCampo vem do dicionario de dados e pode conter
        // caractere que quebraria o seletor, e CSS.escape nao existe em todo
        // ambiente que a lib precisa atender.
        this._containerEl.querySelectorAll('[data-coluna]').forEach((el) => {
            if (el.getAttribute('data-coluna') !== codCampo) {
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
    _abrirFiltroColuna(coluna, ancora) {
        const linhasBase = this._linhasFiltradas({excluirCampo: coluna.codCampo});

        const porChave = {};
        const ordem = [];
        linhasBase.forEach((linha) => {
            const bruto = linha[coluna.codCampo];
            const chave = bruto == null ? '' : String(bruto);
            if (!porChave[chave]) {
                porChave[chave] = {chave, rotulo: this._valorFormatado(coluna, linha), contagem: 0};
                ordem.push(chave);
            }
            porChave[chave].contagem++;
        });

        const valores = ordem
            .sort((a, b) => porChave[a].rotulo.localeCompare(
                porChave[b].rotulo, 'pt-BR', {numeric: true, sensitivity: 'base'}
            ))
            .map((chave) => porChave[chave]);

        if (!this._filtroColunaPopover) {
            this._filtroColunaPopover = new SkFiltroColuna();
        }

        this._filtroColunaPopover.abrir({
            anchorEl: ancora,
            label: coluna.label,
            valores,
            estadoAtual: this.filtros[coluna.codCampo] || null,
            onAplicar: (estado) => {
                this.filtros[coluna.codCampo] = estado;
                if (typeof this.options.onFiltrar === 'function') {
                    this.options.onFiltrar(coluna.codCampo, estado);
                }
                this.mount(this._containerEl);
            },
            onLimpar: () => {
                delete this.filtros[coluna.codCampo];
                if (typeof this.options.onFiltrar === 'function') {
                    this.options.onFiltrar(coluna.codCampo, null);
                }
                this.mount(this._containerEl);
            }
        });
    }

    /* ------------------------------------------------------------- selecao */

    _selecionarLinha(chave) {
        const jaSelecionada = this.options.linhaSelecionadaChave != null
            && String(this.options.linhaSelecionadaChave) === String(chave);
        const linha = jaSelecionada ? null : this._linhaPorChave(chave);

        this.options.linhaSelecionadaChave = linha ? chave : null;
        if (typeof this.options.onSelecionarLinha === 'function') {
            this.options.onSelecionarLinha(linha || null);
        }
        this.mount(this._containerEl);
    }

    _executarAcaoLinha(indice, chave) {
        const linha = this._linhaPorChave(chave);
        if (!linha || typeof this.options.acoesLinha !== 'function') {
            return;
        }
        const acao = (this.options.acoesLinha(linha) || [])[indice];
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
        if (typeof this.options.onAlterarSelecaoMultipla === 'function') {
            this.options.onAlterarSelecaoMultipla(novasChaves);
        }
        this.mount(this._containerEl);
    }

    /* ------------------------------------------------- reordenar colunas */

    _limparIndicadoresDragColuna() {
        if (!this._containerEl) {
            return;
        }
        this._containerEl
            .querySelectorAll('.sk-data-grid-th--drag-antes, .sk-data-grid-th--drag-depois')
            .forEach((el) => el.classList.remove('sk-data-grid-th--drag-antes', 'sk-data-grid-th--drag-depois'));
    }

    _wireDragColunas(containerEl) {
        this._on(containerEl, 'dragstart', (ev) => {
            const th = ev.target.closest('.sk-data-grid-th--arrastavel');
            if (!th) {
                return;
            }
            // Comecar em cima do ordenar/filtro/resize nao inicia arrasto:
            // esses ja tem a propria interacao.
            if (ev.target.closest('[data-ordenar], [data-filtro], [data-resize]')) {
                ev.preventDefault();
                return;
            }
            ev.dataTransfer.setData('text/plain', th.getAttribute('data-coluna'));
            ev.dataTransfer.effectAllowed = 'move';
            th.classList.add('sk-data-grid-th--arrastando');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const th = ev.target.closest('.sk-data-grid-th--arrastavel');
            if (th) {
                th.classList.remove('sk-data-grid-th--arrastando');
            }
            this._limparIndicadoresDragColuna();
        });

        this._on(containerEl, 'dragover', (ev) => {
            const th = ev.target.closest('.sk-data-grid-th--arrastavel');
            if (!th) {
                return;
            }
            ev.preventDefault();
            ev.dataTransfer.dropEffect = 'move';
            this._limparIndicadoresDragColuna();
            const rect = th.getBoundingClientRect();
            const antes = ev.clientX < rect.left + rect.width / 2;
            th.classList.add(antes ? 'sk-data-grid-th--drag-antes' : 'sk-data-grid-th--drag-depois');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const th = ev.target.closest('.sk-data-grid-th--arrastavel');
            if (th) {
                th.classList.remove('sk-data-grid-th--drag-antes', 'sk-data-grid-th--drag-depois');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const th = ev.target.closest('.sk-data-grid-th--arrastavel');
            if (!th) {
                return;
            }
            ev.preventDefault();
            const origem = ev.dataTransfer.getData('text/plain');
            const alvo = th.getAttribute('data-coluna');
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
        if (typeof this.options.onReordenarColuna !== 'function') {
            return;
        }
        const ordenadas = this._colunasVisiveis().map((c) => c.codCampo);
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
        this.options.onReordenarColuna(ordenadas);
    }

    /* ----------------------------------------------------------- limpeza */

    _soltarListeners() {
        this._listeners.forEach(({el, tipo, fn, captura}) => el.removeEventListener(tipo, fn, captura));
        this._listeners = [];
    }

    /** Solta tudo: delegacao, listeners de arrasto e o popover de filtro. */
    destruir() {
        this._encerrarResize();
        this._soltarListeners();
        if (this._filtroColunaPopover) {
            this._filtroColunaPopover.fechar();
            this._filtroColunaPopover = null;
        }
        this._containerEl = null;
    }
}

export default SkDataGrid;
