/**
 * grid-column-config.js
 * ----------------------------------------------------------------------------
 * Modal "Configuração da grade" no padrao do dialogo nativo do Sankhya: duas
 * listas lado a lado ("Colunas disponíveis" / "Colunas selecionadas"), botoes
 * » › ‹ « para mover entre elas, ⇈ ↑ ↓ ⇊ para reordenar as selecionadas, e
 * rodape com Salvar / Cancelar / Restaurar padrao.
 *
 *   const config = new GridColumnConfig();
 *   config.open({
 *       subtitle: 'Ordens de Serviço',
 *       load: (onDone) => onDone({
 *           columns: [{field: 'NUMERO', label: 'Número', order: 1, visible: true}],
 *           defaultColumns: [...],
 *           showOnlySelected: false
 *       }),
 *       save: (data, onSuccess, onError) => api.salvar(data).then(onSuccess, onError)
 *   });
 *
 * Alem dos botoes, o usuario pode arrastar uma linha entre as listas e
 * reordenar as selecionadas arrastando - com indicador de antes/depois.
 *
 * Portado de components/SkGridColumnConfig/ do modulo-manutecao-skms-all-addon,
 * preservando as regras de reordenacao (inclusive o varrer em sentidos opostos
 * de "up" e "down", que e o que faz uma selecao multipla nao se
 * atropelar) e todo o drag and drop. Mudou:
 *   - prefixo `.sgc-*` -> `.dk-grid-column-config-*`;
 *   - os `<ion-icon>` viraram icones inline; os glifos de mover/reordenar, que
 *     eram os CARACTERES » › ‹ « ⇈ ↑ ↓ ⇊ no meio do HTML, viraram icones do
 *     registry - caractere solto como glifo depende da fonte do sistema e, em
 *     Windows com fonte antiga, saia como retangulo vazio;
 *   - `.custom-scrollbar` e `.checkbox-custom`, que vinham do CSS da TELA,
 *     viraram `.dk-scrollbar` e `.dk-checkbox` do pacote (amarra #3);
 *   - `window.Toast` no erro de salvar virou `options.onError`: uma biblioteca
 *     nao pode decidir COMO o host mostra erro. Quem quiser o toast passa
 *     `onError: (msg) => Toast.error(...)`;
 *   - eventos por DELEGACAO no overlay, ligados uma vez. Na origem, cada
 *     `_renderListaX()` percorria os itens e dava 6 `addEventListener` em cada
 *     um - e as listas sao re-renderizadas a cada clique de selecao, a cada
 *     tecla de busca e a cada mover;
 *   - `esc()` local virou `escapeHtml`/`escapeAttr` do core - e o
 *     `data-codigo="' + coluna.codCampo + '"` da origem nao era escapado;
 *   - `destroy()` como alias de `close()`;
 *   - API em ingles (docs/CONVENCOES.md): `load`/`save` no lugar de
 *     `carregar`/`salvar`, colunas `{field, label, order, visible}`,
 *     `defaultColumns`, `showOnlySelected`, `onError`, `onClose`, e o
 *     subtitulo passou a se chamar `subtitle` (com `title` opcional).
 *
 * O checkbox "Mostrar apenas as colunas selecionadas para os demais usuários"
 * continua DESABILITADO, com tooltip explicando: a configuracao de colunas e
 * client-side (localStorage, por navegador e nao por usuario), entao o
 * checkbox nao teria efeito real. E honesto sobre o que falta em vez de
 * fingir que funciona - quando houver backend de preferencia por usuario,
 * passe `allowSharing: true`.
 */
import './grid-column-config.css';
import {escapeHtml, escapeAttr, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const DICA_COMPARTILHAR = 'Recurso futuro: a configuração de colunas hoje é salva '
    + 'neste navegador, não por usuário.';

/** Textos trocaveis por `options.texts` (o seletor de campos da SearchModal usa). */
const DEFAULT_TEXTS = {
    section: 'Seleção de coluna',
    available: 'Colunas disponíveis',
    selected: 'Colunas selecionadas',
    emptyAvailable: 'Nenhuma coluna disponível.',
    emptySelected: 'Nenhuma coluna selecionada.',
    share: 'Mostrar apenas as "Colunas selecionadas" para os demais usuários',
    limit: 'Máximo de {max} selecionadas.'
};

const BOTOES_MOVER = [
    {acao: 'allToSelected', icon: 'chevrons-right', titulo: 'Selecionar todas'},
    {acao: 'toSelected', icon: 'chevron-right', titulo: 'Selecionar'},
    {acao: 'toAvailable', icon: 'chevron-left', titulo: 'Remover'},
    {acao: 'allToAvailable', icon: 'chevrons-left', titulo: 'Remover todas'}
];

const BOTOES_REORDENAR = [
    {acao: 'top', icon: 'chevrons-up', titulo: 'Mover para o topo'},
    {acao: 'up', icon: 'arrow-up', titulo: 'Mover para cima'},
    {acao: 'down', icon: 'arrow-down', titulo: 'Mover para baixo'},
    {acao: 'bottom', icon: 'chevrons-down', titulo: 'Mover para o fim'}
];

/**
 * @typedef {Object} GridColumnConfigColumn
 * @property {string} field
 * @property {string=} label
 * @property {number=} order base 1, so vale entre as visiveis
 * @property {boolean=} visible default true
 */

/**
 * @typedef {Object} GridColumnConfigData
 * @property {GridColumnConfigColumn[]} columns
 * @property {GridColumnConfigColumn[]=} defaultColumns o que "Restaurar padrao" aplica
 * @property {boolean=} showOnlySelected estado do checkbox de compartilhamento
 */

/**
 * @typedef {Object} GridColumnConfigOptions
 * @property {string=} title titulo do modal (default 'Configuração da grade')
 * @property {string=} subtitle linha abaixo do titulo (ex.: nome da grade)
 * @property {(done: (data: GridColumnConfigData|null, error?: string) => void) => void} load
 * @property {(data: {columns: GridColumnConfigColumn[], showOnlySelected: boolean}, onSuccess: () => void, onError: (message?: string) => void) => void} save
 * @property {(message: string) => void=} onError como o host mostra a falha de
 *   salvar (toast, banner...). Sem isto, a falha so reabilita o botao
 * @property {boolean=} allowSharing habilita o checkbox de
 *   compartilhamento, quando houver backend de preferencia por usuario
 * @property {boolean=} showSharing false esconde o checkbox de
 *   compartilhamento (default true)
 * @property {number=} maxVisible limite de selecionadas; com ele cheio, mover
 *   para "selecionadas" fica bloqueado e a dica `texts.limit` aparece
 * @property {Partial<typeof DEFAULT_TEXTS>=} texts
 * @property {() => void=} onClose
 */

export class GridColumnConfig {
    constructor() {
        /** @type {GridColumnConfigOptions} */
        this.options = {};
        this._overlayEl = null;
        /** @type {GridColumnConfigColumn[]} */
        this._colunas = [];
        this._colunasPadrao = null;
        this._mostrarSomenteSelecionadas = false;
        this._secoes = {columns: true};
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

    /** @param {GridColumnConfigOptions} options */
    open(options) {
        if (!temDom()) {
            return;
        }
        // Reabrir com algo aberto fecha o anterior ANTES de trocar as opcoes:
        // quem recebe o onClose e quem abriu o overlay que esta saindo.
        if (this._overlayEl) {
            this.close();
        }
        this.options = options || {};
        this._criarOverlay();
        this._renderCarregando();

        if (typeof this.options.load !== 'function') {
            this._renderErro('Nenhuma função de carregamento configurada.');
            return;
        }

        this.options.load((dados, erro) => {
            if (erro) {
                this._renderErro(erro);
                return;
            }
            const d = dados || {};
            this._colunas = (d.columns || []).map((c) => ({
                field: c.field,
                label: c.label,
                order: c.order || 0,
                visible: c.visible !== false
            }));
            this._colunasPadrao = d.defaultColumns || null;
            this._mostrarSomenteSelecionadas = !!d.showOnlySelected;
            this._secoes = {columns: true};
            this._buscaDisponiveis = '';
            this._buscaSelecionadas = '';
            this._selecaoDisponiveis = {};
            this._selecaoSelecionadas = {};
            this._render();
        });
    }

    close() {
        const estavaAberto = !!this._overlayEl;
        if (this._onKeyDown) {
            document.removeEventListener('keydown', this._onKeyDown);
            this._onKeyDown = null;
        }
        if (this._overlayEl && this._overlayEl.parentElement) {
            this._overlayEl.parentElement.removeChild(this._overlayEl);
        }
        this._overlayEl = null;
        this._salvando = false;
        // So avisa quando havia algo aberto: destroy() num config fechado
        // (unmount do hook) nao e "o usuario fechou".
        if (estavaAberto && typeof this.options.onClose === 'function') {
            this.options.onClose();
        }
    }

    /** Alias de close(), para simetria com os demais componentes. */
    destroy() {
        this.close();
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this._overlayEl;
    }

    _criarOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'dk-grid-column-config-overlay';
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
            '<div class="dk-grid-column-config-state">Carregando...</div>', false
        );
    }

    _renderErro(mensagem) {
        this._overlayEl.innerHTML = this._shell(
            '<div class="dk-grid-column-config-state dk-grid-column-config-state--error">'
            + escapeHtml(mensagem) + '</div>', false
        );
    }

    _shell(conteudo, comRodape) {
        const sub = this.options.subtitle
            ? '<span class="dk-grid-column-config-subtitle">' + escapeHtml(this.options.subtitle) + '</span>'
            : '';
        return '' +
            '<div class="dk-grid-column-config" role="dialog" aria-modal="true">' +
                '<div class="dk-grid-column-config-header">' +
                    '<div class="dk-grid-column-config-titles">' +
                        '<h3>' + escapeHtml(this.options.title || 'Configuração da grade') + '</h3>' + sub +
                    '</div>' +
                    '<button type="button" class="dk-grid-column-config-close" data-action="close" '
                        + 'data-dk-tooltip="Fechar" aria-label="Fechar">' + iconSvg('x') + '</button>' +
                '</div>' +
                '<div class="dk-grid-column-config-body dk-scrollbar">' + conteudo + '</div>' +
                (comRodape ? this._renderRodape() : '') +
            '</div>';
    }

    _renderRodape() {
        return '' +
            '<div class="dk-grid-column-config-footer">' +
                '<button type="button" class="dk-grid-column-config-btn dk-grid-column-config-btn--brand" '
                    + 'data-action="restore">Restaurar padrão</button>' +
                '<div class="dk-grid-column-config-footer-right">' +
                    '<button type="button" class="dk-grid-column-config-btn" data-action="cancel">Cancelar</button>' +
                    '<button type="button" class="dk-grid-column-config-btn dk-grid-column-config-btn--dark" '
                        + 'data-action="save">Salvar</button>' +
                '</div>' +
            '</div>';
    }

    /** Textos efetivos: default + `options.texts`. */
    get texts() {
        return Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
    }

    /** Quantas colunas ainda cabem em "selecionadas" (Infinity sem `maxVisible`). */
    _vagas() {
        const max = Number(this.options.maxVisible);
        if (!(max > 0)) {
            return Infinity;
        }
        return Math.max(0, max - this._colunas.filter((c) => c.visible !== false).length);
    }

    /* ------------------------------------------------------------- render */

    _render() {
        this._overlayEl.innerHTML = this._shell(this._renderSecaoColunas(), true);
        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    _renderSecaoColunas() {
        const aberta = this._secoes.columns;
        const podeCompartilhar = this.options.allowSharing === true;
        const t = this.texts;
        const max = Number(this.options.maxVisible);
        const compartilhar = this.options.showSharing === false ? '' : (
            '<label class="dk-grid-column-config-checkbox"'
                + (podeCompartilhar ? '' : ' data-dk-tooltip="' + escapeAttr(DICA_COMPARTILHAR) + '"') + '>' +
                '<input type="checkbox" class="dk-checkbox" data-role="share"'
                    + (podeCompartilhar ? '' : ' disabled')
                    + (this._mostrarSomenteSelecionadas ? ' checked' : '') + '>' +
                '<span>' + escapeHtml(t.share) + '</span>' +
            '</label>');
        const limite = max > 0
            ? '<div class="dk-grid-column-config-limit" data-role="limit">'
                + escapeHtml(String(t.limit).replace('{max}', String(max))) + '</div>'
            : '';

        return '' +
            '<section class="dk-grid-column-config-section'
                + (aberta ? '' : ' dk-grid-column-config-section--collapsed') + '" data-section="columns">' +
                '<button type="button" class="dk-grid-column-config-section-header" '
                    + 'data-toggle-section="columns" aria-expanded="' + (aberta ? 'true' : 'false') + '">' +
                    '<span>' + escapeHtml(t.section) + '</span>' +
                    '<span class="dk-grid-column-config-section-chevron" aria-hidden="true">'
                        + iconSvg('chevron-down') + '</span>' +
                '</button>' +
                '<div class="dk-grid-column-config-section-body">' +
                    compartilhar + limite +
                    '<div class="dk-grid-column-config-dual">' +
                        this._renderColunaLista('available', t.available) +
                        '<div class="dk-grid-column-config-buttons">'
                            + BOTOES_MOVER.map((b) => this._renderBotaoIcone('move', b)).join('') +
                        '</div>' +
                        this._renderColunaLista('selected', t.selected) +
                        '<div class="dk-grid-column-config-buttons">'
                            + BOTOES_REORDENAR.map((b) => this._renderBotaoIcone('reorder', b)).join('') +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</section>';
    }

    _renderColunaLista(lista, titulo) {
        const valor = lista === 'available' ? this._buscaDisponiveis : this._buscaSelecionadas;
        return '' +
            '<div class="dk-grid-column-config-column">' +
                '<div class="dk-grid-column-config-column-title">' + escapeHtml(titulo) + '</div>' +
                '<div class="dk-grid-column-config-search">' +
                    '<span aria-hidden="true">' + iconSvg('search') + '</span>' +
                    '<input type="text" placeholder="Pesquisar..." data-search="' + lista + '" '
                        + 'value="' + escapeAttr(valor) + '" aria-label="' + escapeAttr('Pesquisar em ' + titulo) + '">' +
                '</div>' +
                '<div class="dk-grid-column-config-list dk-scrollbar" data-list="' + lista + '"></div>' +
            '</div>';
    }

    _renderBotaoIcone(tipo, b) {
        return '<button type="button" class="dk-grid-column-config-btn-icon" '
            + 'data-' + tipo + '="' + b.acao + '" data-dk-tooltip="' + escapeAttr(b.titulo) + '" '
            + 'aria-label="' + escapeAttr(b.titulo) + '">' + iconSvg(b.icon) + '</button>';
    }

    _itemHtml(coluna, lista) {
        const mapa = lista === 'available' ? this._selecaoDisponiveis : this._selecaoSelecionadas;
        const selecionado = !!mapa[coluna.field];
        return '' +
            '<div class="dk-grid-column-config-item'
                + (selecionado ? ' dk-grid-column-config-item--active' : '') + '" '
                + 'data-field="' + escapeAttr(coluna.field) + '" draggable="true" '
                + 'role="option" aria-selected="' + selecionado + '">' +
                '<span class="dk-grid-column-config-item-grip" aria-hidden="true">'
                    + iconSvg('more-vertical') + '</span>' +
                '<span class="dk-grid-column-config-item-label">'
                    + escapeHtml(coluna.label || coluna.field) + '</span>' +
            '</div>';
    }

    _renderListaDisponiveis() {
        const container = this._overlayEl && this._overlayEl.querySelector('[data-list="available"]');
        if (!container) {
            return;
        }
        const itens = this._colunasDisponiveisFiltradas();
        container.innerHTML = itens.length
            ? itens.map((c) => this._itemHtml(c, 'available')).join('')
            : '<div class="dk-grid-column-config-empty">' + escapeHtml(this.texts.emptyAvailable) + '</div>';
        this._atualizarBotoes();
    }

    _renderListaSelecionadas() {
        const container = this._overlayEl && this._overlayEl.querySelector('[data-list="selected"]');
        if (!container) {
            return;
        }
        const itens = this._colunasSelecionadasFiltradas();
        container.innerHTML = itens.length
            ? itens.map((c) => this._itemHtml(c, 'selected')).join('')
            : '<div class="dk-grid-column-config-empty">' + escapeHtml(this.texts.emptySelected) + '</div>';
        this._atualizarBotoes();
    }

    _atualizarBotoes() {
        const root = this._overlayEl;
        if (!root) {
            return;
        }
        const totalDisponiveis = this._colunas.filter((c) => c.visible === false).length;
        const totalSelecionadas = this._colunas.filter((c) => c.visible !== false).length;
        const temSelDisp = this._codigosSelecionadosEm(this._selecaoDisponiveis).length > 0;
        const temSelSel = this._codigosSelecionadosEm(this._selecaoSelecionadas).length > 0;

        const set = (seletor, desabilitado) => {
            const el = root.querySelector(seletor);
            if (el) {
                el.disabled = !!desabilitado;
            }
        };

        const cheio = this._vagas() === 0;
        set('[data-move="allToSelected"]', totalDisponiveis === 0 || cheio);
        set('[data-move="toSelected"]', !temSelDisp || cheio);
        const dica = root.querySelector('[data-role="limit"]');
        if (dica) {
            dica.classList.toggle('dk-grid-column-config-limit--full', cheio);
        }
        set('[data-move="toAvailable"]', !temSelSel);
        set('[data-move="allToAvailable"]', totalSelecionadas === 0);
        BOTOES_REORDENAR.forEach((b) => set('[data-reorder="' + b.acao + '"]', !temSelSel));
    }

    /* ------------------------------------------------------ dados derivados */

    _codigosSelecionadosEm(mapa) {
        return Object.keys(mapa).filter((codigo) => mapa[codigo]);
    }

    _colunaPorCampo(codigo) {
        return this._colunas.find((c) => String(c.field) === String(codigo));
    }

    /** Disponiveis saem em ordem ALFABETICA - nao ha ordem a respeitar ali. */
    _colunasDisponiveisFiltradas() {
        const termo = this._buscaDisponiveis.trim().toLowerCase();
        return this._colunas
            .filter((c) => c.visible === false)
            .filter((c) => !termo || String(c.label || '').toLowerCase().indexOf(termo) !== -1)
            .sort((a, b) => String(a.label || '').localeCompare(String(b.label || ''), 'pt-BR'));
    }

    /** Selecionadas saem na ORDEM configurada - e o que a grade vai usar. */
    _colunasSelecionadasFiltradas() {
        const termo = this._buscaSelecionadas.trim().toLowerCase();
        return this._colunas
            .filter((c) => c.visible !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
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

            const acao = ev.target.closest('[data-action]');
            if (acao) {
                this._executarAcao(acao.getAttribute('data-action'), acao);
                return;
            }

            const toggle = ev.target.closest('[data-toggle-section]');
            if (toggle) {
                this._alternarSecao(toggle.getAttribute('data-toggle-section'), toggle);
                return;
            }

            const mover = ev.target.closest('[data-move]');
            if (mover && !mover.disabled) {
                this._executarMover(mover.getAttribute('data-move'));
                return;
            }

            const reordenar = ev.target.closest('[data-reorder]');
            if (reordenar && !reordenar.disabled) {
                this._reordenarSelecionados(reordenar.getAttribute('data-reorder'));
                return;
            }

            const item = ev.target.closest('.dk-grid-column-config-item');
            if (item) {
                this._alternarSelecaoItem(this._listaDoItem(item), item.getAttribute('data-field'));
            }
        });

        overlay.addEventListener('dblclick', (ev) => {
            const item = ev.target.closest('.dk-grid-column-config-item');
            if (!item) {
                return;
            }
            const codigo = item.getAttribute('data-field');
            if (this._listaDoItem(item) === 'available') {
                this._moverParaSelecionadas([codigo]);
            } else {
                this._moverParaDisponiveis([codigo]);
            }
        });

        overlay.addEventListener('input', (ev) => {
            const busca = ev.target.closest('[data-search]');
            if (!busca) {
                return;
            }
            // So a lista e refeita, entao o campo nunca perde o foco.
            if (busca.getAttribute('data-search') === 'available') {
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
        const container = item.closest('[data-list]');
        return container ? container.getAttribute('data-list') : 'available';
    }

    _executarAcao(acao, el) {
        if (acao === 'close' || acao === 'cancel') {
            this.close();
        } else if (acao === 'restore') {
            this._restaurarPadrao();
        } else if (acao === 'save') {
            this._salvar(el);
        }
    }

    _executarMover(acao) {
        if (acao === 'allToSelected') {
            this._moverParaSelecionadas(this._colunasDisponiveisFiltradas().map((c) => c.field));
        } else if (acao === 'toSelected') {
            this._moverParaSelecionadas(this._codigosSelecionadosEm(this._selecaoDisponiveis));
        } else if (acao === 'toAvailable') {
            this._moverParaDisponiveis(this._codigosSelecionadosEm(this._selecaoSelecionadas));
        } else if (acao === 'allToAvailable') {
            this._moverParaDisponiveis(this._colunasSelecionadasFiltradas().map((c) => c.field));
        }
    }

    _alternarSecao(nome, botao) {
        this._secoes[nome] = !this._secoes[nome];
        const secaoEl = this._overlayEl.querySelector('[data-section="' + nome + '"]');
        if (secaoEl) {
            secaoEl.classList.toggle('dk-grid-column-config-section--collapsed', !this._secoes[nome]);
        }
        botao.setAttribute('aria-expanded', this._secoes[nome] ? 'true' : 'false');
    }

    _alternarSelecaoItem(lista, codigo) {
        const mapa = lista === 'available' ? this._selecaoDisponiveis : this._selecaoSelecionadas;
        mapa[codigo] = !mapa[codigo];
        if (lista === 'available') {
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
            .filter((c) => c.visible !== false)
            .reduce((acc, c) => Math.max(acc, c.order || 0), 0);
        let vagas = this._vagas();

        codigos.forEach((codigo) => {
            const coluna = this._colunaPorCampo(codigo);
            if (coluna && coluna.visible === false && vagas > 0) {
                vagas -= 1;
                maiorOrdem += 1;
                coluna.visible = true;
                coluna.order = maiorOrdem;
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
                coluna.visible = false;
            }
            delete this._selecaoSelecionadas[codigo];
        });
        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    /* ----------------------------------------------------------- reordenar */

    /**
     * "up" varre do inicio para o fim e "down" do fim para o inicio: com
     * varias linhas selecionadas, varrer no sentido errado faria uma empurrar a
     * outra e o bloco se desmontaria.
     *
     * @param {'top'|'up'|'down'|'bottom'} direcao
     */
    _reordenarSelecionados(direcao) {
        let ordenados = this._colunas
            .filter((c) => c.visible !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0));

        const selecionado = (c) => !!this._selecaoSelecionadas[c.field];
        if (!ordenados.some(selecionado)) {
            return;
        }

        if (direcao === 'top' || direcao === 'bottom') {
            const sel = ordenados.filter(selecionado);
            const resto = ordenados.filter((c) => !selecionado(c));
            ordenados = direcao === 'top' ? sel.concat(resto) : resto.concat(sel);
        } else if (direcao === 'up') {
            for (let i = 1; i < ordenados.length; i++) {
                if (selecionado(ordenados[i]) && !selecionado(ordenados[i - 1])) {
                    [ordenados[i - 1], ordenados[i]] = [ordenados[i], ordenados[i - 1]];
                }
            }
        } else if (direcao === 'down') {
            for (let j = ordenados.length - 2; j >= 0; j--) {
                if (selecionado(ordenados[j]) && !selecionado(ordenados[j + 1])) {
                    [ordenados[j + 1], ordenados[j]] = [ordenados[j], ordenados[j + 1]];
                }
            }
        }

        ordenados.forEach((c, indice) => { c.order = indice + 1; });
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
            .querySelectorAll('.dk-grid-column-config-item--drag-before, .dk-grid-column-config-item--drag-after, .dk-grid-column-config-list--drag-over')
            .forEach((el) => el.classList.remove('dk-grid-column-config-item--drag-before', 'dk-grid-column-config-item--drag-after', 'dk-grid-column-config-list--drag-over'));
    }

    _wireDragDrop(overlay) {
        overlay.addEventListener('dragstart', (ev) => {
            const item = ev.target.closest('.dk-grid-column-config-item');
            if (!item) {
                return;
            }
            ev.dataTransfer.setData('text/plain', JSON.stringify({
                field: item.getAttribute('data-field'),
                source: this._listaDoItem(item)
            }));
            ev.dataTransfer.effectAllowed = 'move';
            item.classList.add('dk-grid-column-config-item--dragging');
        });

        overlay.addEventListener('dragend', (ev) => {
            const item = ev.target.closest('.dk-grid-column-config-item');
            if (item) {
                item.classList.remove('dk-grid-column-config-item--dragging');
            }
            this._limparIndicadoresDrag();
        });

        overlay.addEventListener('dragover', (ev) => {
            const item = ev.target.closest('.dk-grid-column-config-item');
            const container = ev.target.closest('[data-list]');
            if (!container) {
                return;
            }
            ev.preventDefault();
            ev.dataTransfer.dropEffect = 'move';
            this._limparIndicadoresDrag();

            // Soltar EM CIMA de um item das selecionadas reordena; soltar na
            // area vazia da lista so move entre as listas.
            if (item && container.getAttribute('data-list') === 'selected') {
                const rect = item.getBoundingClientRect();
                const antes = ev.clientY < rect.top + rect.height / 2;
                item.classList.add(antes ? 'dk-grid-column-config-item--drag-before' : 'dk-grid-column-config-item--drag-after');
            } else {
                container.classList.add('dk-grid-column-config-list--drag-over');
            }
        });

        overlay.addEventListener('dragleave', (ev) => {
            const container = ev.target.closest('[data-list]');
            if (container && ev.target === container) {
                container.classList.remove('dk-grid-column-config-list--drag-over');
            }
        });

        overlay.addEventListener('drop', (ev) => {
            const container = ev.target.closest('[data-list]');
            if (!container) {
                return;
            }
            ev.preventDefault();
            const dados = this._lerDadosDrag(ev);
            const item = ev.target.closest('.dk-grid-column-config-item');
            this._limparIndicadoresDrag();
            if (!dados) {
                return;
            }

            const lista = container.getAttribute('data-list');

            if (item && lista === 'selected' && dados.field !== item.getAttribute('data-field')) {
                const rect = item.getBoundingClientRect();
                const antes = ev.clientY < rect.top + rect.height / 2;
                this._soltarSobreItemSelecionado(dados, item.getAttribute('data-field'), antes);
                return;
            }

            if (lista === 'selected' && dados.source === 'available') {
                this._moverParaSelecionadas([dados.field]);
            } else if (lista === 'available' && dados.source === 'selected') {
                this._moverParaDisponiveis([dados.field]);
            }
        });
    }

    /** Reordena antes/depois do alvo - trazendo de disponiveis antes, se preciso. */
    _soltarSobreItemSelecionado(dadosArrastados, codigoAlvo, antes) {
        if (dadosArrastados.source === 'available') {
            this._moverParaSelecionadas([dadosArrastados.field]);
            const trazida = this._colunaPorCampo(dadosArrastados.field);
            if (!trazida || trazida.visible === false) {
                return; // sem vaga (maxVisible)
            }
        }

        const ordenados = this._colunas
            .filter((c) => c.visible !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0));

        const de = ordenados.findIndex((c) => String(c.field) === String(dadosArrastados.field));
        let para = ordenados.findIndex((c) => String(c.field) === String(codigoAlvo));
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
        ordenados.forEach((c, i) => { c.order = i + 1; });

        this._renderListaSelecionadas();
    }

    /* ---------------------------------------------------- restaurar/salvar */

    _restaurarPadrao() {
        const padrao = this._colunasPadrao || this._colunas;
        this._colunas = padrao.map((c) => ({
            field: c.field,
            label: c.label,
            order: c.order,
            visible: c.visible !== false
        }));
        this._mostrarSomenteSelecionadas = false;
        this._selecaoDisponiveis = {};
        this._selecaoSelecionadas = {};
        this._buscaDisponiveis = '';
        this._buscaSelecionadas = '';

        this._overlayEl.querySelectorAll('[data-search]').forEach((el) => { el.value = ''; });
        const checkbox = this._overlayEl.querySelector('[data-role="share"]');
        if (checkbox) {
            checkbox.checked = false;
        }

        this._renderListaDisponiveis();
        this._renderListaSelecionadas();
    }

    _salvar(botaoSalvar) {
        if (this._salvando || typeof this.options.save !== 'function') {
            return;
        }
        this._salvando = true;

        const textoOriginal = botaoSalvar.textContent;
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = 'Salvando...';

        const checkbox = this._overlayEl.querySelector('[data-role="share"]');
        const dados = {
            columns: this._colunas.map((c, i) => ({
                field: c.field,
                order: c.order || (i + 1),
                visible: c.visible !== false
            })),
            showOnlySelected: checkbox ? checkbox.checked : this._mostrarSomenteSelecionadas
        };

        this.options.save(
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
                if (typeof this.options.onError === 'function') {
                    this.options.onError(erro || 'Falha ao salvar.');
                }
            }
        );
    }
}

GridColumnConfig.DEFAULT_TEXTS = DEFAULT_TEXTS;

export default GridColumnConfig;
