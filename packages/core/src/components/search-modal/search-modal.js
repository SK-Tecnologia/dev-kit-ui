/**
 * search-modal.js
 * ----------------------------------------------------------------------------
 * Modal generico de pesquisa: lupa + lista codigo/descricao. O usuario digita,
 * a lista filtra, ele clica numa linha e o componente devolve o par
 * (codigo, descricao) pra quem abriu.
 *
 *   const modal = new SearchModal();
 *   modal.open({
 *       title: 'Pesquisa: Produto',
 *       items: [{code: '1001', description: 'Rolamento 6205'}, ...],
 *       onSelect: ({code, description, hiddenId, context}) => { ... }
 *   });
 *
 * Para listas grandes, quem abre busca no servidor a cada termo e DEVOLVE a
 * Promise da lista; o modal so desenha a resposta da busca mais recente
 * (respostas fora de ordem sao descartadas):
 *
 *   modal.open({
 *       title: 'Pesquisa: Produto',
 *       items: [],
 *       onSearch: (term) => api.buscar(term),
 *       onSelect: (item) => { ... }
 *   });
 *
 * Quem prefere chamar `renderData()` por conta propria confere `isCurrent()`:
 *
 *   onSearch: async (term, {isCurrent}) => {
 *       const itens = await api.buscar(term);
 *       if (isCurrent()) modal.renderData(itens);
 *   }
 *
 * Portado de components/SkSearchModal/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #2 RESOLVIDA: o componente constroi o proprio DOM em
 *     document.body na primeira instanciacao. Antes ele exigia que a tela ja
 *     tivesse no HTML os ids #modalPesquisa, #modalPesquisaTitle,
 *     #inputPesquisaModal, #modalPesquisaBody e #btnFecharModalPesquisa -
 *     markup que estava DUPLICADO em 5 arquivos .html. Cada instancia cria
 *     o PROPRIO overlay (`.dk-search-modal-overlay[data-dk-search-modal]`,
 *     id `dk-search-modal-<n>`), entao duas instancias nao se atrapalham;
 *   - AMARRA #4 RESOLVIDA: as utilitarias Tailwind do markup (px-6, py-3,
 *     text-slate-500, hover:bg-[#ebfef5], opacity-0, group-hover:...) viraram
 *     CSS proprio .dk-search-modal-*, e o #00a857 hardcoded virou var(--dk-brand);
 *   - o `onclick="selecionarItemPesquisa(...)"` inline, que publicava uma
 *     FUNCAO GLOBAL no window a cada instancia, virou delegacao de evento no
 *     <tbody> com data-dk-indice. Era o pior acoplamento do componente: duas
 *     instancias na mesma tela sobrescreviam a global uma da outra;
 *   - codigo e descricao sao ESCAPADOS (escapeHtml). Antes eram interpolados
 *     crus no innerHTML, com um escape de aspas feito a mao que nao protegia
 *     de `<`: uma descricao de produto com `<` quebrava a lista inteira;
 *   - o mapa fixo de TITULOS por tipo ('produto' -> 'Pesquisa: Produto') saiu:
 *     era vocabulario do addon (grupoPlano, linhaPeso, parceiros...) dentro de
 *     um componente generico. Agora o titulo vem em options.title;
 *   - a assinatura posicional open(tipo, nodeId, dados, cb, onSearch) virou um
 *     objeto de options - com 5 parametros posicionais, o `null` do meio era
 *     fonte recorrente de erro. `context` carrega o que era tipo/nodeId;
 *   - Escape e clique no overlay fecham; o foco volta pro elemento que abriu;
 *   - API em ingles (CONVENCOES.md): item `{code, description, hiddenId}`
 *     (antes `{cod, desc, id_oculto}`), opcoes `title`/`items`/`context`/
 *     `codeLabel`/`descriptionLabel`/`emptyText`/`selectText`, callbacks
 *     `onSearch`/`onSelect`/`onClose`, `destroy()`/`isOpen()`, classes
 *     `.dk-search-modal-*` e `data-index` na linha.
 */
import './search-modal.css';
import {escapeAttr, escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

/** Contador de instancias: cada SearchModal ganha o proprio overlay e ids. */
let sequencia = 0;

const DEFAULTS = {
    title: 'Pesquisa',
    placeholder: 'Buscar por código ou descrição...',
    codeLabel: 'Código',
    descriptionLabel: 'Descrição',
    emptyText: 'Nenhum registro encontrado.',
    selectText: 'Selecionar',
    hiddenIdTooltip: 'Código sistêmico'
};

/**
 * @typedef {Object} SearchModalItem
 * @property {string|number} code codigo exibido na primeira coluna
 * @property {string} description descricao exibida na segunda coluna
 * @property {string|number=} hiddenId identificador tecnico (ex.: conta
 *   reduzida); entra na busca e volta no onSelect
 */

/**
 * @typedef {Object} SearchModalSelection
 * @property {string|number} code
 * @property {string} description
 * @property {string|number|null} hiddenId
 * @property {*} context o `options.context` do open(), ou null
 */

/**
 * @typedef {Object} SearchModalOptions
 * @property {string=} title cabecalho do modal (default 'Pesquisa')
 * @property {SearchModalItem[]=} items lista inicial
 * @property {string=} placeholder do campo de busca
 * @property {string=} codeLabel cabecalho da coluna de codigo
 * @property {string=} descriptionLabel cabecalho da coluna de descricao
 * @property {string=} emptyText texto da lista vazia
 * @property {string=} selectText rotulo da acao em cada linha
 * @property {string=} hiddenIdTooltip tooltip do hiddenId
 * @property {*=} context devolvido junto no onSelect - e o que carregava
 *   o par (tipo, nodeId) da versao antiga
 * @property {(term: string, search: {isCurrent: () => boolean}) => (void|SearchModalItem[]|Promise<SearchModalItem[]|void>)=} onSearch
 *   quando informado, substitui o filtro client-side. Se devolver uma lista
 *   (ou Promise de lista), o modal desenha o resultado SO se ainda for a busca
 *   mais recente - respostas fora de ordem sao descartadas. Quem prefere
 *   chamar renderData() por conta propria confere `search.isCurrent()` antes.
 * @property {(item: SearchModalSelection) => void=} onSelect
 * @property {() => void=} onClose
 */

export class SearchModal {
    constructor() {
        this.overlay = null;
        this.titleEl = null;
        this.inputEl = null;
        this.tbodyEl = null;
        this.closeBtn = null;

        /** @type {SearchModalOptions} */
        this.options = {};
        /** @type {SearchModalItem[]} lista completa do open() */
        this.allItems = [];
        /** Lista atualmente na tela - e nela que o clique resolve o indice. */
        this._dadosVisiveis = [];
        this._elementoAnterior = null;
        /** Numero da busca remota mais recente (ver _buscarRemoto). */
        this._buscaAtual = 0;

        this._ensureDom();
    }

    _ensureDom() {
        if (!temDom()) {
            return;
        }
        if (this.overlay) {
            // Body limpo pelo host: o overlay desta instancia volta intacto.
            if (!this.overlay.isConnected) {
                document.body.appendChild(this.overlay);
            }
            return;
        }

        // Ids por instancia: duas instancias na mesma tela tem overlays
        // independentes (antes a segunda reaproveitava o #dk-search-modal da
        // primeira SEM ligar listeners, e o destroy() de uma levava o overlay
        // da outra junto). As referencias internas usam classe, nao id.
        const base = 'dk-search-modal-' + (++sequencia);
        const titleId = base + '-title';
        const overlay = document.createElement('div');
        overlay.id = base;
        overlay.className = 'dk-search-modal-overlay dk-hidden';
        overlay.setAttribute('data-dk-search-modal', '');
        overlay.innerHTML =
            '<div class="dk-search-modal-card" role="dialog" aria-modal="true" aria-labelledby="' + titleId + '">' +
                '<div class="dk-search-modal-header">' +
                    '<h3 class="dk-search-modal-title" id="' + titleId + '">' + escapeHtml(DEFAULTS.title) + '</h3>' +
                    '<button type="button" class="dk-search-modal-close" aria-label="Fechar">' +
                        iconSvg('x') +
                    '</button>' +
                '</div>' +
                '<div class="dk-search-modal-search">' +
                    '<span class="dk-search-modal-search-icon" aria-hidden="true">' + iconSvg('search') + '</span>' +
                    '<input type="text" class="dk-form-input dk-search-modal-input" id="' + base + '-input" ' +
                        'placeholder="' + escapeAttr(DEFAULTS.placeholder) + '" autocomplete="off">' +
                '</div>' +
                '<div class="dk-search-modal-body dk-scrollbar">' +
                    '<table class="dk-search-modal-table">' +
                        '<thead><tr>' +
                            '<th class="dk-search-modal-th dk-search-modal-th--code">' + escapeHtml(DEFAULTS.codeLabel) + '</th>' +
                            '<th class="dk-search-modal-th">' + escapeHtml(DEFAULTS.descriptionLabel) + '</th>' +
                            '<th class="dk-search-modal-th dk-search-modal-th--action"></th>' +
                        '</tr></thead>' +
                        '<tbody class="dk-search-modal-tbody"></tbody>' +
                    '</table>' +
                '</div>' +
            '</div>';

        document.body.appendChild(overlay);
        this.overlay = overlay;
        this.titleEl = overlay.querySelector('.dk-search-modal-title');
        this.inputEl = overlay.querySelector('.dk-search-modal-input');
        this.tbodyEl = overlay.querySelector('.dk-search-modal-tbody');
        this.closeBtn = overlay.querySelector('.dk-search-modal-close');
        this._wireEvents();
    }

    /**
     * Ligados UMA vez, no elemento que sobrevive ao innerHTML das linhas ser
     * refeito a cada render. Nada aqui publica funcao global.
     */
    _wireEvents() {
        this.closeBtn.addEventListener('click', () => this.close());

        this.inputEl.addEventListener('input', () => {
            if (typeof this.options.onSearch === 'function') {
                this._buscarRemoto(this.inputEl.value);
                return;
            }
            this.filterData();
        });

        this.tbodyEl.addEventListener('click', (ev) => {
            const linha = ev.target.closest('[data-index]');
            if (!linha) {
                return;
            }
            this._selecionar(Number(linha.getAttribute('data-index')));
        });

        this.overlay.addEventListener('click', (ev) => {
            if (ev.target === this.overlay) {
                this.close();
            }
        });

        this.overlay.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
                ev.stopPropagation();
                this.close();
                return;
            }
            // Enter no campo de busca escolhe o unico resultado - atalho que
            // economiza o clique quando o termo ja isolou um item.
            if (ev.key === 'Enter' && ev.target === this.inputEl && this._dadosVisiveis.length === 1) {
                ev.preventDefault();
                this._selecionar(0);
                return;
            }
            // Linha focada (tabindex=0) seleciona com Enter ou Espaco, como
            // um botao - sem isto o foco chegava na linha e nao havia como
            // escolher pelo teclado.
            if ((ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar')
                && ev.target instanceof Element && ev.target.matches('.dk-search-modal-row[data-index]')) {
                ev.preventDefault();
                this._selecionar(Number(ev.target.getAttribute('data-index')));
            }
        });
    }

    /**
     * Chama onSearch e, se ele devolver lista/Promise, desenha so a resposta
     * da busca mais recente. Cada termo novo (e cada open/close) invalida as
     * buscas anteriores.
     *
     * @param {string} termo
     */
    _buscarRemoto(termo) {
        const id = ++this._buscaAtual;
        const isCurrent = () => id === this._buscaAtual && this.isOpen();
        let retorno;
        try {
            retorno = this.options.onSearch(termo, {isCurrent});
        } catch (erro) {
            console.error('[SearchModal] onSearch falhou:', erro);
            return;
        }
        if (Array.isArray(retorno)) {
            this.renderData(retorno);
            return;
        }
        if (retorno && typeof retorno.then === 'function') {
            retorno.then((itens) => {
                if (Array.isArray(itens) && isCurrent()) {
                    this.renderData(itens);
                }
            }, (erro) => console.error('[SearchModal] onSearch falhou:', erro));
        }
    }

    /** @param {number} indice posicao na lista VISIVEL */
    _selecionar(indice) {
        const item = this._dadosVisiveis[indice];
        if (!item) {
            return;
        }
        if (typeof this.options.onSelect === 'function') {
            this.options.onSelect({
                code: item.code,
                description: item.description,
                hiddenId: item.hiddenId != null ? item.hiddenId : null,
                context: this.options.context != null ? this.options.context : null
            });
        }
        this.close();
    }

    /** @param {SearchModalOptions=} options */
    open(options) {
        this._ensureDom();
        if (!this.overlay) {
            return;
        }

        this.options = options || {};
        this._buscaAtual++;
        this.allItems = this.options.items || [];
        this._elementoAnterior = document.activeElement;

        this.titleEl.textContent = this.options.title || DEFAULTS.title;
        this.inputEl.value = '';
        this.inputEl.setAttribute('placeholder', this.options.placeholder || DEFAULTS.placeholder);

        const ths = this.overlay.querySelectorAll('.dk-search-modal-th');
        ths[0].textContent = this.options.codeLabel || DEFAULTS.codeLabel;
        ths[1].textContent = this.options.descriptionLabel || DEFAULTS.descriptionLabel;

        this.renderData(this.allItems);
        this.overlay.classList.remove('dk-hidden');
        this.inputEl.focus();
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this.overlay && !this.overlay.classList.contains('dk-hidden');
    }

    close() {
        if (!this.overlay) {
            return;
        }
        this.overlay.classList.add('dk-hidden');
        this._buscaAtual++;
        if (typeof this.options.onClose === 'function') {
            this.options.onClose();
        }
        // Devolve o foco a quem abriu - sem isto, fechar o modal joga o foco
        // pro <body> e a navegacao por teclado recomeca do topo da tela.
        if (this._elementoAnterior && typeof this._elementoAnterior.focus === 'function') {
            this._elementoAnterior.focus();
        }
        this._elementoAnterior = null;
    }

    /**
     * Redesenha a lista. E o ponto de entrada da busca server-side: quem usa
     * `onSearch` chama este metodo com o resultado de cada consulta.
     *
     * @param {SearchModalItem[]} items
     */
    renderData(items) {
        if (!this.tbodyEl) {
            return;
        }
        const lista = items || [];
        this._dadosVisiveis = lista;
        const o = this.options;

        if (!lista.length) {
            this.tbodyEl.innerHTML =
                '<tr><td colspan="3" class="dk-search-modal-empty">'
                + escapeHtml(o.emptyText || DEFAULTS.emptyText) + '</td></tr>';
            return;
        }

        const selectText = escapeHtml(o.selectText || DEFAULTS.selectText);
        const tooltip = escapeAttr(o.hiddenIdTooltip || DEFAULTS.hiddenIdTooltip);
        this.tbodyEl.innerHTML = lista.map((item, i) => {
            const temOculto = item.hiddenId != null && item.hiddenId !== '';
            return '' +
                '<tr class="dk-search-modal-row" data-index="' + i + '" tabindex="0">' +
                    '<td class="dk-search-modal-td dk-search-modal-td--code">' +
                        '<div class="dk-search-modal-code">' + escapeHtml(String(item.code)) + '</div>' +
                        (temOculto
                            ? '<div class="dk-search-modal-hidden-id" data-dk-tooltip="' + tooltip + '">'
                                + escapeHtml(String(item.hiddenId)) + '</div>'
                            : '') +
                    '</td>' +
                    '<td class="dk-search-modal-td dk-search-modal-td--description">'
                        + escapeHtml(String(item.description)) + '</td>' +
                    '<td class="dk-search-modal-td dk-search-modal-td--action">' +
                        '<span class="dk-search-modal-select-btn">' + selectText + '</span>' +
                    '</td>' +
                '</tr>';
        }).join('');
    }

    /** Filtro client-side sobre `items` - code, description e hiddenId. */
    filterData() {
        const termo = (this.inputEl ? this.inputEl.value : '').toLowerCase();
        if (!termo) {
            this.renderData(this.allItems);
            return;
        }
        const casa = (valor) => valor != null && String(valor).toLowerCase().indexOf(termo) !== -1;
        this.renderData(this.allItems.filter(
            (item) => casa(item.code) || casa(item.description) || casa(item.hiddenId)
        ));
    }

    /** Remove o overlay DESTA instancia do DOM (as outras nao sao afetadas). */
    destroy() {
        this._buscaAtual++;
        if (this.overlay && this.overlay.parentElement) {
            this.overlay.parentElement.removeChild(this.overlay);
        }
        this.overlay = null;
        this.tbodyEl = null;
        this.inputEl = null;
        this.titleEl = null;
        this.closeBtn = null;
        this._dadosVisiveis = [];
    }
}

SearchModal.DEFAULTS = DEFAULTS;

export default SearchModal;
