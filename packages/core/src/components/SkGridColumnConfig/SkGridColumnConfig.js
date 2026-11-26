/**
 * SkGridColumnConfig.js
 * ----------------------------------------------------------------------------
 * Modal "Configuração da grade" no padrao do dialogo nativo do Sankhya: duas
 * listas lado a lado ("Colunas disponíveis" / "Colunas selecionadas"), botoes
 * » › ‹ « para mover entre elas, ⇈ ↑ ↓ ⇊ para reordenar as selecionadas, e
 * rodape com Salvar / Cancelar / Restaurar padrao.
 *
 *   const config = new SkGridColumnConfig();
 *   config.open({
 *       titulo: 'Ordens de Serviço',
 *       carregar: (onDone) => onDone({
 *           colunas: [{codCampo: 'NUMERO', label: 'Número', ordem: 1, visivel: true}],
 *           colunasPadrao: [...],
 *           mostrarSomenteSelecionadas: false
 *       }),
 *       salvar: (dados, onSucesso, onErro) => api.salvar(dados).then(onSucesso, onErro)
 *   });
 *
 * Alem dos botoes, o usuario pode arrastar uma linha entre as listas e
 * reordenar as selecionadas arrastando - com indicador de antes/depois.
 *
 * Portado de components/SkGridColumnConfig/ do modulo-manutecao-skms-all-addon,
 * preservando as regras de reordenacao (inclusive o varrer em sentidos opostos
 * de "subir" e "descer", que e o que faz uma selecao multipla nao se
 * atropelar) e todo o drag and drop. Mudou:
 *   - prefixo `.sgc-*` -> `.sk-grid-column-config-*`;
 *   - os `<ion-icon>` viraram icones inline; os glifos de mover/reordenar, que
 *     eram os CARACTERES » › ‹ « ⇈ ↑ ↓ ⇊ no meio do HTML, viraram icones do
 *     registry - caractere solto como glifo depende da fonte do sistema e, em
 *     Windows com fonte antiga, saia como retangulo vazio;
 *   - `.custom-scrollbar` e `.checkbox-custom`, que vinham do CSS da TELA,
 *     viraram `.sk-scrollbar` e `.sk-checkbox` do pacote (amarra #3);
 *   - `window.SkToast` no erro de salvar virou `options.onErro`: uma biblioteca
 *     nao pode decidir COMO o host mostra erro. Quem quiser o toast passa
 *     `onErro: (msg) => SkToast.error(...)`;
 *   - eventos por DELEGACAO no overlay, ligados uma vez. Na origem, cada
 *     `_renderListaX()` percorria os itens e dava 6 `addEventListener` em cada
 *     um - e as listas sao re-renderizadas a cada clique de selecao, a cada
 *     tecla de busca e a cada mover;
 *   - `esc()` local virou `escapeHtml`/`escapeAttr` do core - e o
 *     `data-codigo="' + coluna.codCampo + '"` da origem nao era escapado;
 *   - `destruir()` como alias de `close()`.
 *
 * O checkbox "Mostrar apenas as colunas selecionadas para os demais usuários"
 * continua DESABILITADO, com tooltip explicando: a configuracao de colunas e
 * client-side (localStorage, por navegador e nao por usuario), entao o
 * checkbox nao teria efeito real. E honesto sobre o que falta em vez de
 * fingir que funciona - quando houver backend de preferencia por usuario,
 * passe `permitirCompartilhar: true`.
 */
import './SkGridColumnConfig.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const DICA_COMPARTILHAR = 'Recurso futuro: a configuração de colunas hoje é salva '
    + 'neste navegador, não por usuário.';

const BOTOES_MOVER = [
    {acao: 'todasParaSelecionadas', icone: 'chevrons-right', titulo: 'Selecionar todas'},
    {acao: 'paraSelecionadas', icone: 'chevron-right', titulo: 'Selecionar'},
    {acao: 'paraDisponiveis', icone: 'chevron-left', titulo: 'Remover'},
    {acao: 'todasParaDisponiveis', icone: 'chevrons-left', titulo: 'Remover todas'}
];

const BOTOES_REORDENAR = [
    {acao: 'topo', icone: 'chevrons-up', titulo: 'Mover para o topo'},
    {acao: 'subir', icone: 'arrow-up', titulo: 'Mover para cima'},
    {acao: 'descer', icone: 'arrow-down', titulo: 'Mover para baixo'},
    {acao: 'fim', icone: 'chevrons-down', titulo: 'Mover para o fim'}
];

/**
 * @typedef {Object} SkColunaConfig
 * @property {string} codCampo
 * @property {string=} label
 * @property {number=} ordem base 1, so vale entre as visiveis
 * @property {boolean=} visivel default true
 */

/**
 * @typedef {Object} SkGridColumnConfigOptions
 * @property {string=} titulo subtitulo do modal
 * @property {(onDone: (dados: {colunas, colunasPadrao?, mostrarSomenteSelecionadas?}, erro?: string) => void) => void} carregar
 * @property {(dados: {colunas, mostrarSomenteSelecionadas}, onSucesso: Function, onErro: (msg?: string) => void) => void} salvar
 * @property {(mensagem: string) => void=} onErro como o host mostra a falha de
 *   salvar (toast, banner...). Sem isto, a falha so reabilita o botao
 * @property {boolean=} permitirCompartilhar habilita o checkbox de
 *   compartilhamento, quando houver backend de preferencia por usuario
 * @property {() => void=} onFechar
 */

export class SkGridColumnConfig {
    constructor() {
        /** @type {SkGridColumnConfigOptions} */
        this.options = {};
        this._overlayEl = null;
        /** @type {SkColunaConfig[]} */
        this._colunas = [];
        this._colunasPadrao = null;
        this._mostrarSomenteSelecionadas = false;
        this._secoes = {colunas: true};
        this._buscaDisponiveis = '';
        this._buscaSelecionadas = '';
        /** @type {Object<string, boolean>} */
        this._selecaoDisponiveis = {};
        /** @type {Object<string, boolean>} */
        this._selecaoSelecionadas = {};
        this._salvando = false;
        this._onKeyDown = null;
    }

    /* ------------------------------------------------------- abrir/fechar */

    /** @param {SkGridColumnConfigOptions} options */
    open(options) {
        if (!temDom()) {
            return;
        }
        this.options = options || {};
        this._criarOverlay();
        this._renderCarregando();

        if (typeof this.options.carregar !== 'function') {
            this._renderErro('Nenhuma função de carregamento configurada.');
            return;
        }

        this.options.carregar((dados, erro) => {
            if (erro) {
                this._renderErro(erro);
                return;
            }
            const d = dados || {};
            this._colunas = (d.colunas || []).map((c) => ({
                codCampo: c.codCampo,
                label: c.label,
                ordem: c.ordem || 0,
                visivel: c.visivel !== false
            }));
            this._colunasPadrao = d.colunasPadrao || null;
            this._mostrarSomenteSelecionadas = !!d.mostrarSomenteSelecionadas;
            this._secoes = {colunas: true};
            this._buscaDisponiveis = '';
            this._buscaSelecionadas = '';
            this._selecaoDisponiveis = {};
            this._selecaoSelecionadas = {};
            this._render();
        });
    }

    close() {
        if (this._onKeyDown) {
            document.removeEventListener('keydown', this._onKeyDown);
            this._onKeyDown = null;
        }
        if (this._overlayEl && this._overlayEl.parentElement) {
            this._overlayEl.parentElement.removeChild(this._overlayEl);
        }
        this._overlayEl = null;
        this._salvando = false;
        if (typeof this.options.onFechar === 'function') {
            this.options.onFechar();
        }
    }

    /** Alias de close(), para simetria com os demais componentes. */
    destruir() {
        this.close();
    }

    /** @returns {boolean} */
    estaAberto() {
        return !!this._overlayEl;
    }

    _criarOverlay() {
        this.close();

        const overlay = document.createElement('div');
        overlay.className = 'sk-grid-column-config-overlay';
        document.body.appendChild(overlay);
        this._overlayEl = overlay;

        this._wireDelegacao(overlay);

        this._onKeyDown = (event) => {
            if (event.key === 'Escape') {
                this.close();
            }
        };
        document.addEventListener('keydown', this._onKeyDown);
    }

    /* ------------------------------------------------------- chassi/estados */

    _renderCarregando() {
        this._overlayEl.innerHTML = this._shell(
            '<div class="sk-grid-column-config-estado">Carregando...</div>', false
        );
    }

    _renderErro(mensagem) {
        this._overlayEl.innerHTML = this._shell(
            '<div class="sk-grid-column-config-estado sk-grid-column-config-estado--erro">'
            + escapeHtml(mensagem) + '</div>', false
        );
    }

    _shell(conteudo, comRodape) {
        const sub = this.options.titulo
            ? '<span class="sk-grid-column-config-subtitulo">' + escapeHtml(this.options.titulo) + '</span>'
            : '';
        return '' +
            '<div class="sk-grid-column-config" role="dialog" aria-modal="true">' +
                '<div class="sk-grid-column-config-header">' +
                    '<div class="sk-grid-column-config-titulos">' +
                        '<h3>Configuração da grade</h3>' + sub +
                    '</div>' +
                    '<button type="button" class="sk-grid-column-config-fechar" data-acao="fechar" '
                        + 'data-sk-tooltip="Fechar" aria-label="Fechar">' + icone('x') + '</button>' +
                '</div>' +
                '<div class="sk-grid-column-config-corpo sk-scrollbar">' + conteudo + '</div>' +
                (comRodape ? this._renderRodape() : '') +
            '</div>';
    }

    _renderRodape() {
        return '' +
            '<div class="sk-grid-column-config-rodape">' +
                '<button type="button" class="sk-grid-column-config-btn sk-grid-column-config-btn--marca" '
                    + 'data-acao="restaurar">Restaurar padrão</button>' +
                '<div class="sk-grid-column-config-rodape-dir">' +
                    '<button type="button" class="sk-grid-column-config-btn" data-acao="cancelar">Cancelar</button>' +
                    '<button type="button" class="sk-grid-column-config-btn sk-grid-column-config-btn--escuro" '
                        + 'data-acao="salvar">Salvar</button>' +
                '</div>' +
            '</div>';
    }

    /* ------------------------------------------------------------- render */

    _render() {
        this._overlayEl.innerHTML = this._shell(this._renderSecaoColunas(), true);
        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    _renderSecaoColunas() {
        const aberta = this._secoes.colunas;
        const podeCompartilhar = this.options.permitirCompartilhar === true;

        return '' +
            '<section class="sk-grid-column-config-secao'
                + (aberta ? '' : ' sk-grid-column-config-secao--fechada') + '" data-secao="colunas">' +
                '<button type="button" class="sk-grid-column-config-secao-header" '
                    + 'data-toggle-secao="colunas" aria-expanded="' + (aberta ? 'true' : 'false') + '">' +
                    '<span>Seleção de coluna</span>' +
                    '<span class="sk-grid-column-config-secao-chevron" aria-hidden="true">'
                        + icone('chevron-down') + '</span>' +
                '</button>' +
                '<div class="sk-grid-column-config-secao-corpo">' +
                    '<label class="sk-grid-column-config-checkbox"'
                        + (podeCompartilhar ? '' : ' data-sk-tooltip="' + escapeAttr(DICA_COMPARTILHAR) + '"') + '>' +
                        '<input type="checkbox" class="sk-checkbox" data-papel="compartilhar"'
                            + (podeCompartilhar ? '' : ' disabled')
                            + (this._mostrarSomenteSelecionadas ? ' checked' : '') + '>' +
                        '<span>Mostrar apenas as "Colunas selecionadas" para os demais usuários</span>' +
                    '</label>' +
                    '<div class="sk-grid-column-config-duplo">' +
                        this._renderColunaLista('disponiveis', 'Colunas disponíveis') +
                        '<div class="sk-grid-column-config-botoes">'
                            + BOTOES_MOVER.map((b) => this._renderBotaoIcone('mover', b)).join('') +
                        '</div>' +
                        this._renderColunaLista('selecionadas', 'Colunas selecionadas') +
                        '<div class="sk-grid-column-config-botoes">'
                            + BOTOES_REORDENAR.map((b) => this._renderBotaoIcone('reordenar', b)).join('') +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</section>';
    }

    _renderColunaLista(lista, titulo) {
        const valor = lista === 'disponiveis' ? this._buscaDisponiveis : this._buscaSelecionadas;
        return '' +
            '<div class="sk-grid-column-config-coluna">' +
                '<div class="sk-grid-column-config-coluna-titulo">' + titulo + '</div>' +
                '<div class="sk-grid-column-config-busca">' +
                    '<span aria-hidden="true">' + icone('search') + '</span>' +
                    '<input type="text" placeholder="Pesquisar..." data-busca="' + lista + '" '
                        + 'value="' + escapeAttr(valor) + '" aria-label="Pesquisar em ' + titulo + '">' +
                '</div>' +
                '<div class="sk-grid-column-config-lista sk-scrollbar" data-lista="' + lista + '"></div>' +
            '</div>';
    }

    _renderBotaoIcone(tipo, b) {
        return '<button type="button" class="sk-grid-column-config-btn-icone" '
            + 'data-' + tipo + '="' + b.acao + '" data-sk-tooltip="' + escapeAttr(b.titulo) + '" '
            + 'aria-label="' + escapeAttr(b.titulo) + '">' + icone(b.icone) + '</button>';
    }

    _itemHtml(coluna, lista) {
        const mapa = lista === 'disponiveis' ? this._selecaoDisponiveis : this._selecaoSelecionadas;
        const selecionado = !!mapa[coluna.codCampo];
        return '' +
            '<div class="sk-grid-column-config-item'
                + (selecionado ? ' sk-grid-column-config-item--ativo' : '') + '" '
                + 'data-codigo="' + escapeAttr(coluna.codCampo) + '" draggable="true" '
                + 'role="option" aria-selected="' + selecionado + '">' +
                '<span class="sk-grid-column-config-item-grip" aria-hidden="true">'
                    + icone('more-vertical') + '</span>' +
                '<span class="sk-grid-column-config-item-label">'
                    + escapeHtml(coluna.label || coluna.codCampo) + '</span>' +
            '</div>';
    }

    _renderListaDisponiveis() {
        const container = this._overlayEl && this._overlayEl.querySelector('[data-lista="disponiveis"]');
        if (!container) {
            return;
        }
        const itens = this._colunasDisponiveisFiltradas();
        container.innerHTML = itens.length
            ? itens.map((c) => this._itemHtml(c, 'disponiveis')).join('')
            : '<div class="sk-grid-column-config-vazio">Nenhuma coluna disponível.</div>';
        this._atualizarBotoes();
    }

    _renderListaSelecionadas() {
        const container = this._overlayEl && this._overlayEl.querySelector('[data-lista="selecionadas"]');
        if (!container) {
            return;
        }
        const itens = this._colunasSelecionadasFiltradas();
        container.innerHTML = itens.length
            ? itens.map((c) => this._itemHtml(c, 'selecionadas')).join('')
            : '<div class="sk-grid-column-config-vazio">Nenhuma coluna selecionada.</div>';
        this._atualizarBotoes();
    }

    _atualizarBotoes() {
        const root = this._overlayEl;
        if (!root) {
            return;
        }
        const totalDisponiveis = this._colunas.filter((c) => c.visivel === false).length;
        const totalSelecionadas = this._colunas.filter((c) => c.visivel !== false).length;
        const temSelDisp = this._codigosSelecionadosEm(this._selecaoDisponiveis).length > 0;
        const temSelSel = this._codigosSelecionadosEm(this._selecaoSelecionadas).length > 0;

        const set = (seletor, desabilitado) => {
            const el = root.querySelector(seletor);
            if (el) {
                el.disabled = !!desabilitado;
            }
        };

        set('[data-mover="todasParaSelecionadas"]', totalDisponiveis === 0);
        set('[data-mover="paraSelecionadas"]', !temSelDisp);
        set('[data-mover="paraDisponiveis"]', !temSelSel);
        set('[data-mover="todasParaDisponiveis"]', totalSelecionadas === 0);
        BOTOES_REORDENAR.forEach((b) => set('[data-reordenar="' + b.acao + '"]', !temSelSel));
    }

    /* ------------------------------------------------------ dados derivados */

    _codigosSelecionadosEm(mapa) {
        return Object.keys(mapa).filter((codigo) => mapa[codigo]);
    }

    _colunaPorCampo(codigo) {
        return this._colunas.find((c) => String(c.codCampo) === String(codigo));
    }

    /** Disponiveis saem em ordem ALFABETICA - nao ha ordem a respeitar ali. */
    _colunasDisponiveisFiltradas() {
        const termo = this._buscaDisponiveis.trim().toLowerCase();
        return this._colunas
            .filter((c) => c.visivel === false)
            .filter((c) => !termo || String(c.label || '').toLowerCase().indexOf(termo) !== -1)
            .sort((a, b) => String(a.label || '').localeCompare(String(b.label || ''), 'pt-BR'));
    }

    /** Selecionadas saem na ORDEM configurada - e o que a grade vai usar. */
    _colunasSelecionadasFiltradas() {
        const termo = this._buscaSelecionadas.trim().toLowerCase();
        return this._colunas
            .filter((c) => c.visivel !== false)
            .sort((a, b) => (a.ordem || 0) - (b.ordem || 0))
            .filter((c) => !termo || String(c.label || '').toLowerCase().indexOf(termo) !== -1);
    }

    /* ------------------------------------------------------------- eventos */

    /**
     * UM conjunto de listeners no overlay. Na origem eram 6 listeners por item
     * de lista, religados a cada re-render - e as listas se re-renderizam a
     * cada clique, tecla de busca e movimentacao.
     */
    _wireDelegacao(overlay) {
        overlay.addEventListener('click', (ev) => {
            if (ev.target === overlay) {
                this.close();
                return;
            }

            const acao = ev.target.closest('[data-acao]');
            if (acao) {
                this._executarAcao(acao.getAttribute('data-acao'), acao);
                return;
            }

            const toggle = ev.target.closest('[data-toggle-secao]');
            if (toggle) {
                this._alternarSecao(toggle.getAttribute('data-toggle-secao'), toggle);
                return;
            }

            const mover = ev.target.closest('[data-mover]');
            if (mover && !mover.disabled) {
                this._executarMover(mover.getAttribute('data-mover'));
                return;
            }

            const reordenar = ev.target.closest('[data-reordenar]');
            if (reordenar && !reordenar.disabled) {
                this._reordenarSelecionados(reordenar.getAttribute('data-reordenar'));
                return;
            }

            const item = ev.target.closest('.sk-grid-column-config-item');
            if (item) {
                this._alternarSelecaoItem(this._listaDoItem(item), item.getAttribute('data-codigo'));
            }
        });

        overlay.addEventListener('dblclick', (ev) => {
            const item = ev.target.closest('.sk-grid-column-config-item');
            if (!item) {
                return;
            }
            const codigo = item.getAttribute('data-codigo');
            if (this._listaDoItem(item) === 'disponiveis') {
                this._moverParaSelecionadas([codigo]);
            } else {
                this._moverParaDisponiveis([codigo]);
            }
        });

        overlay.addEventListener('input', (ev) => {
            const busca = ev.target.closest('[data-busca]');
            if (!busca) {
                return;
            }
            // So a lista e refeita, entao o campo nunca perde o foco.
            if (busca.getAttribute('data-busca') === 'disponiveis') {
                this._buscaDisponiveis = busca.value;
                this._renderListaDisponiveis();
            } else {
                this._buscaSelecionadas = busca.value;
                this._renderListaSelecionadas();
            }
        });

        this._wireDragDrop(overlay);
    }

    _listaDoItem(item) {
        const container = item.closest('[data-lista]');
        return container ? container.getAttribute('data-lista') : 'disponiveis';
    }

    _executarAcao(acao, el) {
        if (acao === 'fechar' || acao === 'cancelar') {
            this.close();
        } else if (acao === 'restaurar') {
            this._restaurarPadrao();
        } else if (acao === 'salvar') {
            this._salvar(el);
        }
    }

    _executarMover(acao) {
        if (acao === 'todasParaSelecionadas') {
            this._moverParaSelecionadas(this._colunasDisponiveisFiltradas().map((c) => c.codCampo));
        } else if (acao === 'paraSelecionadas') {
            this._moverParaSelecionadas(this._codigosSelecionadosEm(this._selecaoDisponiveis));
        } else if (acao === 'paraDisponiveis') {
            this._moverParaDisponiveis(this._codigosSelecionadosEm(this._selecaoSelecionadas));
        } else if (acao === 'todasParaDisponiveis') {
            this._moverParaDisponiveis(this._colunasSelecionadasFiltradas().map((c) => c.codCampo));
        }
    }

    _alternarSecao(nome, botao) {
        this._secoes[nome] = !this._secoes[nome];
        const secaoEl = this._overlayEl.querySelector('[data-secao="' + nome + '"]');
        if (secaoEl) {
            secaoEl.classList.toggle('sk-grid-column-config-secao--fechada', !this._secoes[nome]);
        }
        botao.setAttribute('aria-expanded', this._secoes[nome] ? 'true' : 'false');
    }

    _alternarSelecaoItem(lista, codigo) {
        const mapa = lista === 'disponiveis' ? this._selecaoDisponiveis : this._selecaoSelecionadas;
        mapa[codigo] = !mapa[codigo];
        if (lista === 'disponiveis') {
            this._renderListaDisponiveis();
        } else {
            this._renderListaSelecionadas();
        }
    }

    /* --------------------------------------------------------------- mover */

    /** Entram no FIM da lista de selecionadas, na ordem em que foram pedidas. */
    _moverParaSelecionadas(codigos) {
        if (!codigos || !codigos.length) {
            return;
        }
        let maiorOrdem = this._colunas
            .filter((c) => c.visivel !== false)
            .reduce((acc, c) => Math.max(acc, c.ordem || 0), 0);

        codigos.forEach((codigo) => {
            const coluna = this._colunaPorCampo(codigo);
            if (coluna && coluna.visivel === false) {
                maiorOrdem += 1;
                coluna.visivel = true;
                coluna.ordem = maiorOrdem;
            }
            delete this._selecaoDisponiveis[codigo];
        });
        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    _moverParaDisponiveis(codigos) {
        if (!codigos || !codigos.length) {
            return;
        }
        codigos.forEach((codigo) => {
            const coluna = this._colunaPorCampo(codigo);
            if (coluna) {
                coluna.visivel = false;
            }
            delete this._selecaoSelecionadas[codigo];
        });
        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    /* ----------------------------------------------------------- reordenar */

    /**
     * "subir" varre do inicio para o fim e "descer" do fim para o inicio: com
     * varias linhas selecionadas, varrer no sentido errado faria uma empurrar a
     * outra e o bloco se desmontaria.
     *
     * @param {'topo'|'subir'|'descer'|'fim'} direcao
     */
    _reordenarSelecionados(direcao) {
        let ordenados = this._colunas
            .filter((c) => c.visivel !== false)
            .sort((a, b) => (a.ordem || 0) - (b.ordem || 0));

        const selecionado = (c) => !!this._selecaoSelecionadas[c.codCampo];
        if (!ordenados.some(selecionado)) {
            return;
        }

        if (direcao === 'topo' || direcao === 'fim') {
            const sel = ordenados.filter(selecionado);
            const resto = ordenados.filter((c) => !selecionado(c));
            ordenados = direcao === 'topo' ? sel.concat(resto) : resto.concat(sel);
        } else if (direcao === 'subir') {
            for (let i = 1; i < ordenados.length; i++) {
                if (selecionado(ordenados[i]) && !selecionado(ordenados[i - 1])) {
                    [ordenados[i - 1], ordenados[i]] = [ordenados[i], ordenados[i - 1]];
                }
            }
        } else if (direcao === 'descer') {
            for (let j = ordenados.length - 2; j >= 0; j--) {
                if (selecionado(ordenados[j]) && !selecionado(ordenados[j + 1])) {
                    [ordenados[j + 1], ordenados[j]] = [ordenados[j], ordenados[j + 1]];
                }
            }
        }

        ordenados.forEach((c, indice) => { c.ordem = indice + 1; });
        this._renderListaSelecionadas();
    }

    /* --------------------------------------------------------- drag & drop */

    _lerDadosDrag(event) {
        try {
            const texto = event.dataTransfer.getData('text/plain');
            return texto ? JSON.parse(texto) : null;
        } catch (e) {
            return null;
        }
    }

    _limparIndicadoresDrag() {
        if (!this._overlayEl) {
            return;
        }
        this._overlayEl
            .querySelectorAll('.sk-drag-antes, .sk-drag-depois, .sk-drag-over')
            .forEach((el) => el.classList.remove('sk-drag-antes', 'sk-drag-depois', 'sk-drag-over'));
    }

    _wireDragDrop(overlay) {
        overlay.addEventListener('dragstart', (ev) => {
            const item = ev.target.closest('.sk-grid-column-config-item');
            if (!item) {
                return;
            }
            ev.dataTransfer.setData('text/plain', JSON.stringify({
                codigo: item.getAttribute('data-codigo'),
                origem: this._listaDoItem(item)
            }));
            ev.dataTransfer.effectAllowed = 'move';
            item.classList.add('sk-arrastando');
        });

        overlay.addEventListener('dragend', (ev) => {
            const item = ev.target.closest('.sk-grid-column-config-item');
            if (item) {
                item.classList.remove('sk-arrastando');
            }
            this._limparIndicadoresDrag();
        });

        overlay.addEventListener('dragover', (ev) => {
            const item = ev.target.closest('.sk-grid-column-config-item');
            const container = ev.target.closest('[data-lista]');
            if (!container) {
                return;
            }
            ev.preventDefault();
            ev.dataTransfer.dropEffect = 'move';
            this._limparIndicadoresDrag();

            // Soltar EM CIMA de um item das selecionadas reordena; soltar na
            // area vazia da lista so move entre as listas.
            if (item && container.getAttribute('data-lista') === 'selecionadas') {
                const rect = item.getBoundingClientRect();
                const antes = ev.clientY < rect.top + rect.height / 2;
                item.classList.add(antes ? 'sk-drag-antes' : 'sk-drag-depois');
            } else {
                container.classList.add('sk-drag-over');
            }
        });

        overlay.addEventListener('dragleave', (ev) => {
            const container = ev.target.closest('[data-lista]');
            if (container && ev.target === container) {
                container.classList.remove('sk-drag-over');
            }
        });

        overlay.addEventListener('drop', (ev) => {
            const container = ev.target.closest('[data-lista]');
            if (!container) {
                return;
            }
            ev.preventDefault();
            const dados = this._lerDadosDrag(ev);
            const item = ev.target.closest('.sk-grid-column-config-item');
            this._limparIndicadoresDrag();
            if (!dados) {
                return;
            }

            const lista = container.getAttribute('data-lista');

            if (item && lista === 'selecionadas' && dados.codigo !== item.getAttribute('data-codigo')) {
                const rect = item.getBoundingClientRect();
                const antes = ev.clientY < rect.top + rect.height / 2;
                this._soltarSobreItemSelecionado(dados, item.getAttribute('data-codigo'), antes);
                return;
            }

            if (lista === 'selecionadas' && dados.origem === 'disponiveis') {
                this._moverParaSelecionadas([dados.codigo]);
            } else if (lista === 'disponiveis' && dados.origem === 'selecionadas') {
                this._moverParaDisponiveis([dados.codigo]);
            }
        });
    }

    /** Reordena antes/depois do alvo - trazendo de disponiveis antes, se preciso. */
    _soltarSobreItemSelecionado(dadosArrastados, codigoAlvo, antes) {
        if (dadosArrastados.origem === 'disponiveis') {
            this._moverParaSelecionadas([dadosArrastados.codigo]);
        }

        const ordenados = this._colunas
            .filter((c) => c.visivel !== false)
            .sort((a, b) => (a.ordem || 0) - (b.ordem || 0));

        const de = ordenados.findIndex((c) => String(c.codCampo) === String(dadosArrastados.codigo));
        let para = ordenados.findIndex((c) => String(c.codCampo) === String(codigoAlvo));
        if (de === -1 || para === -1) {
            this._renderListaSelecionadas();
            return;
        }

        const movido = ordenados.splice(de, 1)[0];
        // Tirar o item da frente do alvo desloca o indice do alvo em um.
        if (de < para) {
            para -= 1;
        }
        const destino = Math.max(0, Math.min(antes ? para : para + 1, ordenados.length));
        ordenados.splice(destino, 0, movido);
        ordenados.forEach((c, i) => { c.ordem = i + 1; });

        this._renderListaSelecionadas();
    }

    /* ---------------------------------------------------- restaurar/salvar */

    _restaurarPadrao() {
        const padrao = this._colunasPadrao || this._colunas;
        this._colunas = padrao.map((c) => ({
            codCampo: c.codCampo,
            label: c.label,
            ordem: c.ordem,
            visivel: c.visivel !== false
        }));
        this._mostrarSomenteSelecionadas = false;
        this._selecaoDisponiveis = {};
        this._selecaoSelecionadas = {};
        this._buscaDisponiveis = '';
        this._buscaSelecionadas = '';

        this._overlayEl.querySelectorAll('[data-busca]').forEach((el) => { el.value = ''; });
        const checkbox = this._overlayEl.querySelector('[data-papel="compartilhar"]');
        if (checkbox) {
            checkbox.checked = false;
        }

        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    _salvar(botaoSalvar) {
        if (this._salvando || typeof this.options.salvar !== 'function') {
            return;
        }
        this._salvando = true;

        const textoOriginal = botaoSalvar.textContent;
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = 'Salvando...';

        const checkbox = this._overlayEl.querySelector('[data-papel="compartilhar"]');
        const dados = {
            colunas: this._colunas.map((c, i) => ({
                codCampo: c.codCampo,
                ordem: c.ordem || (i + 1),
                visivel: c.visivel !== false
            })),
            mostrarSomenteSelecionadas: checkbox ? checkbox.checked : this._mostrarSomenteSelecionadas
        };

        this.options.salvar(
            dados,
            () => {
                this._salvando = false;
                this.close();
            },
            (erro) => {
                this._salvando = false;
                if (this._overlayEl) {
                    botaoSalvar.disabled = false;
                    botaoSalvar.textContent = textoOriginal;
                }
                if (typeof this.options.onErro === 'function') {
                    this.options.onErro(erro || 'Falha ao salvar.');
                }
            }
        );
    }
}

export default SkGridColumnConfig;
