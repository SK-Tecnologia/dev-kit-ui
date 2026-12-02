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

/*
 * Layout em CARTOES (0.3.0). Com `fields` (ou `loadFields`), cada resultado
 * vira um cartao: codigo + descricao no topo e ate `maxDisplayFields` (8)
 * campos do registro em duas colunas (`Rotulo: valor`, lidos de
 * `item.values`). A engrenagem do cabecalho abre o seletor de campos (o
 * GridColumnConfig com `maxVisible`) e a escolha vai para `store` +
 * `storeKey`. A busca passa a ser pelo botao "Pesquisar"/Enter
 * (`searchMode: 'button'`), e `onSearch` recebe `{fields}` = os campos
 * exibidos, para o servidor devolver so eles. Sem `fields`, nada muda.
 *
 *   modal.open({
 *       title: 'Empresa',
 *       loadFields: () => api.camposPesquisa('TSIEMP'),   // [{field, label, type?, options?}]
 *       storeKey: 'pesquisa.TSIEMP',
 *       searchOnOpen: true,
 *       onSearch: (term, {fields}) => api.pesquisar(term, fields), // itens com `values`
 *       onSelect: ({code, description, values}) => { ... }
 *   });
 */
import './search-modal.css';
import {escapeAttr, escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {GridColumnConfig} from '../grid-column-config/grid-column-config.js';
import {createLocalStore} from '../field-schema/field-schema.js';
import {formatDisplayDate} from '../dynamic-fields/dynamic-fields.js';

/** Contador de instancias: cada SearchModal ganha o proprio overlay e ids. */
let sequencia = 0;

const DEFAULTS = {
    title: 'Pesquisa',
    placeholder: 'Buscar por código ou descrição...',
    codeLabel: 'Código',
    descriptionLabel: 'Descrição',
    emptyText: 'Nenhum registro encontrado.',
    selectText: 'Selecionar',
    hiddenIdTooltip: 'Código sistêmico',
    searchText: 'Pesquisar',
    loadingText: 'Pesquisando...',
    configureText: 'Escolher campos exibidos',
    fieldsTitle: 'Campos da pesquisa',
    yesText: 'Sim',
    noText: 'Não',
    maxDisplayFields: 8,
    /** @param {number} n */
    countText: (n) => n + (n === 1 ? ' registro encontrado' : ' registros encontrados')
};

/** Textos do seletor de campos (GridColumnConfig). */
const TEXTOS_SELETOR = {
    section: 'Campos exibidos em cada registro',
    available: 'Campos disponíveis',
    selected: 'Campos exibidos',
    emptyAvailable: 'Nenhum campo disponível.',
    emptySelected: 'Nenhum campo exibido.',
    limit: 'Máximo de {max} campos.'
};

/**
 * @typedef {Object} SearchModalItem
 * @property {string|number} code codigo exibido na primeira coluna
 * @property {string} description descricao exibida na segunda coluna
 * @property {string|number=} hiddenId identificador tecnico (ex.: conta
 *   reduzida); entra na busca e volta no onSelect
 * @property {Object<string, *>=} values campos extras do registro, mostrados
 *   no layout 'cards' conforme `displayFields`
 */

/**
 * @typedef {Object} SearchModalField
 * @property {string} field chave em `item.values`
 * @property {string=} label default: o proprio `field`
 * @property {string=} type 'text' (default), 'list', 'boolean', 'date',
 *   'datetime', 'integer', 'decimal' - so formata o valor
 * @property {Array<{value: *, label?: string}>=} options type 'list': valor -> rotulo
 * @property {boolean=} visible false: fora do padrao inicial (continua escolhivel)
 * @property {(value: *, item: SearchModalItem) => string=} format texto exibido
 */

/**
 * @typedef {Object} SearchModalSelection
 * @property {string|number} code
 * @property {string} description
 * @property {string|number|null} hiddenId
 * @property {*} context o `options.context` do open(), ou null
 * @property {Object<string, *>|null} values `item.values`, ou null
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
 * @property {string=} term termo inicial do campo de busca (com `items`
 *   locais, a lista ja abre filtrada; com `onSearch`, quem abre busca o termo)
 * @property {*=} context devolvido junto no onSelect - e o que carregava
 *   o par (tipo, nodeId) da versao antiga
 * @property {'table'|'cards'=} layout default 'cards' com `fields`/`loadFields`
 * @property {SearchModalField[]=} fields campos que o cartao pode mostrar
 * @property {() => (SearchModalField[]|Promise<SearchModalField[]>)=} loadFields
 *   alternativa a `fields`, chamada ao abrir
 * @property {string[]=} displayFields campos exibidos, na ordem (vence o store)
 * @property {number=} maxDisplayFields default 8
 * @property {boolean=} configurable false esconde a engrenagem (default true
 *   no layout 'cards')
 * @property {{get: (key: string) => *, set: (key: string, value: *) => *}=} store
 *   onde a escolha de campos fica (default localStorage quando ha `storeKey`)
 * @property {string=} storeKey chave da escolha no store; sem ela, a escolha
 *   vale so ate fechar
 * @property {(fields: string[]) => void=} onDisplayFieldsChange
 * @property {(message: string) => void=} onError falha ao gravar a escolha de
 *   campos no store (o seletor continua aberto para tentar de novo)
 * @property {'typing'|'button'=} searchMode 'button' busca so no Enter/botao
 *   (default no layout 'cards'); 'typing' a cada tecla
 * @property {number=} searchDebounceMs espera no modo 'typing' (default 0)
 * @property {boolean=} searchOnOpen faz a primeira busca sozinho (com
 *   `onSearch`), depois de carregar os campos e a escolha salva
 * @property {string=} searchText rotulo do botao de busca
 * @property {string=} loadingText contador durante a busca
 * @property {(count: number) => string=} countText "N registros encontrados"
 * @property {(term: string, search: {isCurrent: () => boolean, fields: string[]}) => (void|SearchModalItem[]|Promise<SearchModalItem[]|void>)=} onSearch
 *   quando informado, substitui o filtro client-side. Se devolver uma lista
 *   (ou Promise de lista), o modal desenha o resultado SO se ainda for a busca
 *   mais recente - respostas fora de ordem sao descartadas. Quem prefere
 *   chamar renderData() por conta propria confere `search.isCurrent()` antes.
 * @property {(item: SearchModalSelection) => void=} onSelect
 * @property {() => void=} onClose
 */

function normalizarCampos(lista) {
    return (Array.isArray(lista) ? lista : [])
        .filter((f) => f && f.field != null && f.field !== '')
        .map((f) => ({...f, field: String(f.field)}));
}

/**
 * Campos exibidos por padrao: os sem `visible: false`; se TODOS vierem
 * `visible: false` (tabela sem campo de apresentacao no dicionario), os
 * primeiros `max` - cartao vazio nao ajuda ninguem.
 */
function padraoDeCampos(campos, max) {
    const visiveis = campos.filter((f) => f.visible !== false);
    return (visiveis.length ? visiveis : campos).slice(0, max).map((f) => f.field);
}

export class SearchModal {
    constructor() {
        this.overlay = null;
        this.titleEl = null;
        this.inputEl = null;
        this.tbodyEl = null;
        this.listEl = null;
        this.countEl = null;
        this.closeBtn = null;
        this.searchBtn = null;
        this.configBtn = null;

        /** @type {SearchModalOptions} */
        this.options = {};
        /** @type {SearchModalItem[]} lista completa do open() */
        this.allItems = [];
        /** Lista atualmente na tela - e nela que o clique resolve o indice. */
        this._dadosVisiveis = [];
        this._elementoAnterior = null;
        /** Numero da busca remota mais recente (ver _buscarRemoto). */
        this._buscaAtual = 0;
        /** Numero do open() atual: descarta preparacao (campos/store) de um open anterior. */
        this._abertura = 0;
        /** @type {SearchModalField[]|null} */
        this._campos = null;
        /** @type {string[]|null} */
        this._exibidos = null;
        this._timer = null;
        this._fieldConfig = null;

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
                    '<button type="button" class="dk-search-modal-configure" hidden ' +
                        'aria-label="' + escapeAttr(DEFAULTS.configureText) + '" ' +
                        'data-dk-tooltip="' + escapeAttr(DEFAULTS.configureText) + '">' +
                        iconSvg('settings') +
                    '</button>' +
                    '<button type="button" class="dk-search-modal-close" aria-label="Fechar">' +
                        iconSvg('x') +
                    '</button>' +
                '</div>' +
                '<div class="dk-search-modal-search">' +
                    '<div class="dk-search-modal-search-field">' +
                        '<span class="dk-search-modal-search-icon" aria-hidden="true">' + iconSvg('search') + '</span>' +
                        '<input type="text" class="dk-form-input dk-search-modal-input" id="' + base + '-input" ' +
                            'placeholder="' + escapeAttr(DEFAULTS.placeholder) + '" autocomplete="off">' +
                    '</div>' +
                    '<button type="button" class="dk-search-modal-search-btn" hidden>' +
                        escapeHtml(DEFAULTS.searchText) + '</button>' +
                '</div>' +
                '<div class="dk-search-modal-count" hidden aria-live="polite"></div>' +
                '<div class="dk-search-modal-body dk-scrollbar">' +
                    '<table class="dk-search-modal-table">' +
                        '<thead><tr>' +
                            '<th class="dk-search-modal-th dk-search-modal-th--code">' + escapeHtml(DEFAULTS.codeLabel) + '</th>' +
                            '<th class="dk-search-modal-th">' + escapeHtml(DEFAULTS.descriptionLabel) + '</th>' +
                            '<th class="dk-search-modal-th dk-search-modal-th--action"></th>' +
                        '</tr></thead>' +
                        '<tbody class="dk-search-modal-tbody"></tbody>' +
                    '</table>' +
                    '<div class="dk-search-modal-list" role="listbox" hidden></div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(overlay);
        this.overlay = overlay;
        this.titleEl = overlay.querySelector('.dk-search-modal-title');
        this.inputEl = overlay.querySelector('.dk-search-modal-input');
        this.tbodyEl = overlay.querySelector('.dk-search-modal-tbody');
        this.listEl = overlay.querySelector('.dk-search-modal-list');
        this.countEl = overlay.querySelector('.dk-search-modal-count');
        this.closeBtn = overlay.querySelector('.dk-search-modal-close');
        this.searchBtn = overlay.querySelector('.dk-search-modal-search-btn');
        this.configBtn = overlay.querySelector('.dk-search-modal-configure');
        this._wireEvents();
    }

    /** Layout efetivo do open() atual. */
    _cards() {
        const o = this.options;
        if (o.layout) {
            return o.layout === 'cards';
        }
        return Array.isArray(o.fields) || typeof o.loadFields === 'function';
    }

    _modoBotao() {
        const modo = this.options.searchMode;
        return modo ? modo === 'button' : this._cards();
    }

    _texto(chave) {
        const v = this.options[chave];
        return v != null ? v : DEFAULTS[chave];
    }

    /**
     * Ligados UMA vez, no elemento que sobrevive ao innerHTML das linhas ser
     * refeito a cada render. Nada aqui publica funcao global.
     */
    _wireEvents() {
        this.closeBtn.addEventListener('click', () => this.close());
        this.searchBtn.addEventListener('click', () => this._executarBusca());
        this.configBtn.addEventListener('click', () => this.openFieldConfig());

        this.inputEl.addEventListener('input', () => {
            if (this._modoBotao()) {
                return;
            }
            if (typeof this.options.onSearch === 'function') {
                const espera = Number(this.options.searchDebounceMs) || 0;
                clearTimeout(this._timer);
                if (espera > 0) {
                    const termo = this.inputEl.value;
                    this._buscaAtual++; // a resposta em voo deixa de valer ja na tecla
                    this._timer = setTimeout(() => this._buscarRemoto(termo), espera);
                } else {
                    this._buscarRemoto(this.inputEl.value);
                }
                return;
            }
            this.filterData();
        });

        // Linhas (tabela) e cartoes: um listener no corpo serve aos dois.
        this.overlay.querySelector('.dk-search-modal-body').addEventListener('click', (ev) => {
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
            const naLinha = ev.target instanceof Element && ev.target.matches('[data-index]')
                && this.overlay.contains(ev.target);
            if (ev.target === this.inputEl && ev.key === 'Enter') {
                ev.preventDefault();
                const termo = this.inputEl.value;
                // Enter escolhe o unico resultado - atalho que economiza o
                // clique quando o termo ja isolou um item. No modo 'button',
                // so se a lista na tela ja e a deste termo; senao, pesquisa.
                if (this._dadosVisiveis.length === 1 && (!this._modoBotao() || termo === this._ultimoTermo)) {
                    this._selecionar(0);
                } else if (this._modoBotao()) {
                    this._executarBusca();
                }
                return;
            }
            if (ev.key === 'ArrowDown' && ev.target === this.inputEl) {
                ev.preventDefault();
                this._focarLinha(0);
                return;
            }
            if (naLinha && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
                ev.preventDefault();
                const i = Number(ev.target.getAttribute('data-index')) + (ev.key === 'ArrowDown' ? 1 : -1);
                if (i < 0) {
                    this.inputEl.focus();
                } else {
                    this._focarLinha(i);
                }
                return;
            }
            // Linha focada (tabindex=0) seleciona com Enter ou Espaco, como
            // um botao - sem isto o foco chegava na linha e nao havia como
            // escolher pelo teclado.
            if (naLinha && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar')) {
                ev.preventDefault();
                this._selecionar(Number(ev.target.getAttribute('data-index')));
            }
        });
    }

    _focarLinha(i) {
        const alvo = this.overlay.querySelector((this._cards() ? '.dk-search-modal-list' : '.dk-search-modal-tbody')
            + ' [data-index="' + i + '"]');
        if (alvo) {
            alvo.focus();
        }
    }

    /** Busca do botao/Enter: servidor (`onSearch`) ou filtro local. */
    _executarBusca() {
        const termo = this.inputEl.value;
        this._ultimoTermo = termo;
        if (typeof this.options.onSearch === 'function') {
            this._buscarRemoto(termo);
        } else {
            this.filterData();
        }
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
        this._ultimoTermo = termo;
        let retorno;
        try {
            retorno = this.options.onSearch(termo, {isCurrent, fields: this.getDisplayFields()});
        } catch (erro) {
            console.error('[SearchModal] onSearch falhou:', erro);
            return;
        }
        if (Array.isArray(retorno)) {
            this.renderData(retorno);
            return;
        }
        if (retorno && typeof retorno.then === 'function') {
            this._contador(this._texto('loadingText'));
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
                context: this.options.context != null ? this.options.context : null,
                values: item.values || null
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
        if (this._fieldConfig && this._fieldConfig.isOpen()) {
            this._fieldConfig.close();
        }

        this.options = options || {};
        const o = this.options;
        this._buscaAtual++;
        const abertura = ++this._abertura;
        clearTimeout(this._timer);
        this.allItems = o.items || [];
        this._campos = Array.isArray(o.fields) ? normalizarCampos(o.fields) : null;
        this._exibidos = Array.isArray(o.displayFields) ? o.displayFields.map(String) : null;
        this._ultimoTermo = undefined;
        this._elementoAnterior = document.activeElement;

        const cards = this._cards();
        this.overlay.classList.toggle('dk-search-modal-overlay--cards', cards);
        this.overlay.querySelector('.dk-search-modal-table').hidden = cards;
        this.listEl.hidden = !cards;
        this.countEl.hidden = !cards;
        this.searchBtn.hidden = !this._modoBotao();
        this.searchBtn.textContent = this._texto('searchText');
        this.configBtn.hidden = !(cards && o.configurable !== false);
        this.configBtn.setAttribute('aria-label', this._texto('configureText'));
        this.configBtn.setAttribute('data-dk-tooltip', this._texto('configureText'));

        this.titleEl.textContent = o.title || DEFAULTS.title;
        this.inputEl.value = o.term == null ? '' : String(o.term);
        this.inputEl.setAttribute('placeholder', o.placeholder || DEFAULTS.placeholder);

        const ths = this.overlay.querySelectorAll('.dk-search-modal-th');
        ths[0].textContent = o.codeLabel || DEFAULTS.codeLabel;
        ths[1].textContent = o.descriptionLabel || DEFAULTS.descriptionLabel;

        const autoBusca = o.searchOnOpen && typeof o.onSearch === 'function';
        if (autoBusca) {
            this._dadosVisiveis = [];
            this._limparLista();
            this._contador(this._texto('loadingText'));
        } else if (this.inputEl.value && typeof o.onSearch !== 'function') {
            this._ultimoTermo = this.inputEl.value;
            this.filterData();
        } else {
            this.renderData(this.allItems);
        }
        this.overlay.classList.remove('dk-hidden');
        this.inputEl.focus();

        // Campos (loadFields) e escolha salva (store) podem ser assincronos:
        // a primeira busca automatica espera os dois, para ja pedir os campos certos.
        this._prepararCampos(abertura).then(() => {
            if (abertura !== this._abertura || !this.isOpen()) {
                return;
            }
            if (autoBusca) {
                this._buscarRemoto(this.inputEl.value);
            } else {
                this.renderData(this._dadosVisiveis);
            }
        });
    }

    /** Store efetivo (default localStorage quando ha `storeKey`). */
    _store() {
        const o = this.options;
        if (o.store) {
            return o.store;
        }
        return o.storeKey ? createLocalStore('search-modal') : null;
    }

    /** @returns {Promise<SearchModalField[]>} */
    _carregarCampos() {
        if (this._campos) {
            return Promise.resolve(this._campos);
        }
        const o = this.options;
        if (typeof o.loadFields !== 'function') {
            return Promise.resolve([]);
        }
        let p;
        try {
            p = Promise.resolve(o.loadFields());
        } catch (e) {
            p = Promise.reject(e);
        }
        return p.then((lista) => normalizarCampos(lista), (e) => {
            console.error('[SearchModal] loadFields falhou:', e);
            return [];
        });
    }

    _prepararCampos(abertura) {
        const o = this.options;
        if (!this._cards()) {
            return Promise.resolve();
        }
        const store = this._store();
        const salvo = !this._exibidos && store && o.storeKey
            ? Promise.resolve().then(() => store.get(o.storeKey)).catch(() => null)
            : Promise.resolve(null);
        return Promise.all([this._carregarCampos(), salvo]).then(([campos, escolha]) => {
            if (abertura !== this._abertura) {
                return;
            }
            this._campos = campos;
            if (!this._exibidos && Array.isArray(escolha)) {
                this._exibidos = escolha.map(String);
            }
        });
    }

    /** Padrao: os primeiros `maxDisplayFields` campos sem `visible: false`. */
    _exibidosPadrao() {
        const max = this._max();
        if (this._campos && this._campos.length) {
            return padraoDeCampos(this._campos, max);
        }
        const amostra = this._dadosVisiveis.find((it) => it && it.values);
        return amostra ? Object.keys(amostra.values).slice(0, max) : [];
    }

    _max() {
        const n = Number(this.options.maxDisplayFields);
        return n > 0 ? n : DEFAULTS.maxDisplayFields;
    }

    /**
     * Campos exibidos agora, na ordem (escolha salva, `displayFields` ou o padrao).
     * @returns {string[]}
     */
    getDisplayFields() {
        const lista = this._exibidos || this._exibidosPadrao();
        return lista.slice(0, this._max());
    }

    /**
     * Troca os campos exibidos: redesenha, grava no store (se houver
     * `storeKey`) e avisa `onDisplayFieldsChange`. Com `onSearch`, refaz a
     * ultima busca para o servidor devolver os campos novos.
     * @param {string[]} fields
     * @returns {Promise<void>}
     */
    setDisplayFields(fields) {
        const o = this.options;
        this._exibidos = (fields || []).map(String).slice(0, this._max());
        const store = this._store();
        const gravar = store && o.storeKey
            ? Promise.resolve().then(() => store.set(o.storeKey, this._exibidos))
            : Promise.resolve();
        if (typeof o.onDisplayFieldsChange === 'function') {
            o.onDisplayFieldsChange(this._exibidos.slice());
        }
        if (this.isOpen()) {
            if (typeof o.onSearch === 'function' && this._ultimoTermo !== undefined) {
                this._buscarRemoto(this._ultimoTermo);
            } else {
                this.renderData(this._dadosVisiveis);
            }
        }
        return gravar;
    }

    /** Abre o seletor de campos (engrenagem). */
    openFieldConfig() {
        if (!this._cards()) {
            return;
        }
        if (!this._fieldConfig) {
            this._fieldConfig = new GridColumnConfig();
        }
        const o = this.options;
        const max = this._max();
        this._fieldConfig.open({
            title: this._texto('fieldsTitle'),
            subtitle: o.title || '',
            maxVisible: max,
            showSharing: false,
            texts: TEXTOS_SELETOR,
            load: (done) => {
                this._carregarCampos().then((campos) => {
                    this._campos = campos;
                    const sel = this.getDisplayFields();
                    const coluna = (f, lista) => ({
                        field: f.field,
                        label: f.label || f.field,
                        visible: lista.indexOf(f.field) !== -1,
                        order: lista.indexOf(f.field) + 1
                    });
                    const padrao = padraoDeCampos(campos, max);
                    done({
                        columns: campos.map((f) => coluna(f, sel)),
                        defaultColumns: campos.map((f) => coluna(f, padrao))
                    });
                });
            },
            save: (data, ok, falhar) => {
                const sel = (data.columns || []).filter((c) => c.visible !== false)
                    .sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => c.field);
                this.setDisplayFields(sel).then(ok, (e) => falhar((e && e.message) || undefined));
            },
            onError: (m) => {
                if (typeof o.onError === 'function') {
                    o.onError(m || 'Falha ao salvar os campos da pesquisa.');
                }
            },
            onClose: () => {
                if (this.isOpen() && this.inputEl) {
                    this.inputEl.focus();
                }
            }
        });
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this.overlay && !this.overlay.classList.contains('dk-hidden');
    }

    close() {
        if (!this.overlay) {
            return;
        }
        if (this._fieldConfig && this._fieldConfig.isOpen()) {
            this._fieldConfig.close();
        }
        clearTimeout(this._timer);
        this.overlay.classList.add('dk-hidden');
        this._buscaAtual++;
        this._abertura++;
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

    _contador(texto) {
        if (this.countEl && this._cards()) {
            this.countEl.textContent = texto;
        }
    }

    _limparLista() {
        if (this.tbodyEl) {
            this.tbodyEl.innerHTML = '';
        }
        if (this.listEl) {
            this.listEl.innerHTML = '';
        }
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
        if (this._cards()) {
            this._renderCartoes(lista);
            return;
        }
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

    _renderCartoes(lista) {
        const o = this.options;
        const contar = typeof o.countText === 'function' ? o.countText : DEFAULTS.countText;
        this._contador(contar(lista.length));
        if (!lista.length) {
            this.listEl.innerHTML = '<div class="dk-search-modal-empty">'
                + escapeHtml(o.emptyText || DEFAULTS.emptyText) + '</div>';
            return;
        }
        const porCampo = {};
        (this._campos || []).forEach((f) => {
            porCampo[f.field] = f;
        });
        const exibidos = this.getDisplayFields();
        const tooltip = escapeAttr(o.hiddenIdTooltip || DEFAULTS.hiddenIdTooltip);
        this.listEl.innerHTML = lista.map((item, i) => {
            const valores = item.values || {};
            const temOculto = item.hiddenId != null && item.hiddenId !== '';
            const campos = exibidos.map((nome) => {
                const def = porCampo[nome] || {field: nome};
                return '<div class="dk-search-modal-item-field">'
                    + '<dt>' + escapeHtml(def.label || nome) + ':</dt>'
                    + '<dd>' + escapeHtml(this._formatar(def, valores[nome], item)) + '</dd>'
                    + '</div>';
            }).join('');
            return '<div class="dk-search-modal-item" role="option" tabindex="0" data-index="' + i + '">'
                + '<div class="dk-search-modal-item-title">'
                    + '<span class="dk-search-modal-item-code">' + escapeHtml(item.code == null ? '' : String(item.code)) + '</span> '
                    + '<span class="dk-search-modal-item-description">'
                        + escapeHtml(item.description == null ? '' : String(item.description)) + '</span>'
                    + (temOculto
                        ? ' <span class="dk-search-modal-hidden-id" data-dk-tooltip="' + tooltip + '">'
                            + escapeHtml(String(item.hiddenId)) + '</span>'
                        : '')
                + '</div>'
                + (campos ? '<dl class="dk-search-modal-item-fields">' + campos + '</dl>' : '')
                + '</div>';
        }).join('');
    }

    /** Texto de um valor do cartao conforme o tipo do campo. */
    _formatar(def, valor, item) {
        if (typeof def.format === 'function') {
            const r = def.format(valor, item);
            return r == null ? '' : String(r);
        }
        if (valor == null || valor === '') {
            return '';
        }
        const tipo = String(def.type || 'text').toLowerCase();
        if (tipo === 'list' && Array.isArray(def.options)) {
            const op = def.options.find((x) => String(x.value) === String(valor));
            return op ? String(op.label != null ? op.label : op.value) : String(valor);
        }
        if (tipo === 'boolean') {
            const sim = valor === true || valor === 'S' || valor === 's' || valor === 1 || valor === '1' || valor === 'true';
            return sim ? this._texto('yesText') : this._texto('noText');
        }
        if (tipo === 'date' || tipo === 'datetime') {
            return formatDisplayDate(valor, tipo === 'datetime');
        }
        if (tipo === 'decimal' && !isNaN(Number(valor))) {
            return Number(valor).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        }
        return String(valor);
    }

    /** Filtro client-side sobre `items` - code, description, hiddenId e os `values`. */
    filterData() {
        const termo = (this.inputEl ? this.inputEl.value : '').toLowerCase();
        if (!termo) {
            this.renderData(this.allItems);
            return;
        }
        const casa = (valor) => valor != null && String(valor).toLowerCase().indexOf(termo) !== -1;
        const cards = this._cards();
        this.renderData(this.allItems.filter(
            (item) => casa(item.code) || casa(item.description) || casa(item.hiddenId)
                || (cards && item.values && Object.keys(item.values).some((k) => casa(item.values[k])))
        ));
    }

    /** Remove o overlay DESTA instancia do DOM (as outras nao sao afetadas). */
    destroy() {
        this._buscaAtual++;
        this._abertura++;
        clearTimeout(this._timer);
        if (this._fieldConfig) {
            this._fieldConfig.destroy();
            this._fieldConfig = null;
        }
        if (this.overlay && this.overlay.parentElement) {
            this.overlay.parentElement.removeChild(this.overlay);
        }
        this.overlay = null;
        this.tbodyEl = null;
        this.listEl = null;
        this.countEl = null;
        this.inputEl = null;
        this.titleEl = null;
        this.closeBtn = null;
        this.searchBtn = null;
        this.configBtn = null;
        this._dadosVisiveis = [];
    }
}

SearchModal.DEFAULTS = DEFAULTS;

export default SearchModal;
