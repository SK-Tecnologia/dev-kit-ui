/**
 * SkSearchModal.js
 * ----------------------------------------------------------------------------
 * Modal generico de pesquisa: lupa + lista codigo/descricao. O usuario digita,
 * a lista filtra, ele clica numa linha e o componente devolve o par
 * (codigo, descricao) pra quem abriu.
 *
 *   const modal = new SkSearchModal();
 *   modal.open({
 *       titulo: 'Pesquisa: Produto',
 *       dados: [{cod: '1001', desc: 'Rolamento 6205'}, ...],
 *       onSelecionar: ({cod, desc, idOculto}) => { ... }
 *   });
 *
 * Para listas grandes (Produto/TGFPRO), quem abre busca no servidor a cada
 * termo e chama `renderData()` de novo com o resultado, em vez de depender do
 * filtro client-side interno:
 *
 *   modal.open({
 *       titulo: 'Pesquisa: Produto',
 *       dados: [],
 *       onPesquisar: async (termo) => modal.renderData(await api.buscar(termo)),
 *       onSelecionar: (item) => { ... }
 *   });
 *
 * Portado de components/SkSearchModal/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #2 RESOLVIDA: o componente constroi o proprio DOM em
 *     document.body na primeira instanciacao. Antes ele exigia que a tela ja
 *     tivesse no HTML os ids #modalPesquisa, #modalPesquisaTitle,
 *     #inputPesquisaModal, #modalPesquisaBody e #btnFecharModalPesquisa -
 *     markup que estava DUPLICADO em 5 arquivos .html. Os ids antigos
 *     continuam nos elementos criados, para nao quebrar onclick inline que
 *     ainda os referencie durante a migracao;
 *   - AMARRA #4 RESOLVIDA: as utilitarias Tailwind do markup (px-6, py-3,
 *     text-slate-500, hover:bg-[#ebfef5], opacity-0, group-hover:...) viraram
 *     CSS proprio .sk-search-*, e o #00a857 hardcoded virou var(--sk-brand);
 *   - o `onclick="selecionarItemPesquisa(...)"` inline, que publicava uma
 *     FUNCAO GLOBAL no window a cada instancia, virou delegacao de evento no
 *     <tbody> com data-sk-indice. Era o pior acoplamento do componente: duas
 *     instancias na mesma tela sobrescreviam a global uma da outra;
 *   - codigo e descricao sao ESCAPADOS (escapeHtml). Antes eram interpolados
 *     crus no innerHTML, com um escape de aspas feito a mao que nao protegia
 *     de `<`: uma descricao de produto com `<` quebrava a lista inteira;
 *   - o mapa fixo de TITULOS por tipo ('produto' -> 'Pesquisa: Produto') saiu:
 *     era vocabulario do addon (grupoPlano, linhaPeso, parceiros...) dentro de
 *     um componente generico. Agora o titulo vem em options.titulo;
 *   - a assinatura posicional open(tipo, nodeId, dados, cb, onSearch) virou um
 *     objeto de options - com 5 parametros posicionais, o `null` do meio era
 *     fonte recorrente de erro. `contexto` carrega o que era tipo/nodeId;
 *   - Escape e clique no overlay fecham; o foco volta pro elemento que abriu.
 */
import './SkSearchModal.css';
import {escapeHtml, temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const OVERLAY_ID = 'modalPesquisa';

/**
 * @typedef {Object} SkSearchModalItem
 * @property {string|number} cod codigo exibido na primeira coluna
 * @property {string} desc descricao exibida na segunda coluna
 * @property {string|number=} id_oculto identificador tecnico (ex.: conta
 *   reduzida); entra na busca e volta no onSelecionar
 */

/**
 * @typedef {Object} SkSearchModalOptions
 * @property {string=} titulo cabecalho do modal (default 'Pesquisa')
 * @property {SkSearchModalItem[]=} dados lista inicial
 * @property {string=} placeholder do campo de busca
 * @property {string=} rotuloCodigo cabecalho da coluna de codigo
 * @property {string=} rotuloDescricao cabecalho da coluna de descricao
 * @property {*=} contexto devolvido junto no onSelecionar - e o que carregava
 *   o par (tipo, nodeId) da versao antiga
 * @property {(termo: string) => void=} onPesquisar quando informado, substitui
 *   o filtro client-side: recebe o termo e quem chama faz renderData()
 * @property {(item: {cod, desc, idOculto, contexto}) => void=} onSelecionar
 * @property {() => void=} onFechar
 */

export class SkSearchModal {
    constructor() {
        this.overlay = null;
        this.tituloEl = null;
        this.inputEl = null;
        this.tbodyEl = null;
        this.btnFechar = null;

        /** @type {SkSearchModalOptions} */
        this.options = {};
        /** @type {SkSearchModalItem[]} */
        this.dadosOriginais = [];
        /** Lista atualmente na tela - e nela que o clique resolve o indice. */
        this._dadosVisiveis = [];
        this._elementoAnterior = null;

        this._ensureDom();
    }

    _ensureDom() {
        if (!temDom() || this.overlay) {
            return;
        }

        const existente = document.getElementById(OVERLAY_ID);
        if (existente) {
            this._capturarReferencias(existente);
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.className = 'sk-search-overlay sk-hidden';
        overlay.innerHTML =
            '<div class="sk-search-card" role="dialog" aria-modal="true" aria-labelledby="modalPesquisaTitle">' +
                '<div class="sk-search-header">' +
                    '<h3 class="sk-search-titulo" id="modalPesquisaTitle">Pesquisa</h3>' +
                    '<button type="button" class="sk-search-fechar" id="btnFecharModalPesquisa" aria-label="Fechar">' +
                        icone('x') +
                    '</button>' +
                '</div>' +
                '<div class="sk-search-busca">' +
                    '<span class="sk-search-busca-icone" aria-hidden="true">' + icone('search') + '</span>' +
                    '<input type="text" class="sk-form-input sk-search-input" id="inputPesquisaModal" ' +
                        'placeholder="Buscar por código ou descrição..." autocomplete="off">' +
                '</div>' +
                '<div class="sk-search-corpo sk-scrollbar">' +
                    '<table class="sk-search-tabela">' +
                        '<thead><tr>' +
                            '<th class="sk-search-th sk-search-th--cod">Código</th>' +
                            '<th class="sk-search-th">Descrição</th>' +
                            '<th class="sk-search-th sk-search-th--acao"></th>' +
                        '</tr></thead>' +
                        '<tbody id="modalPesquisaBody"></tbody>' +
                    '</table>' +
                '</div>' +
            '</div>';

        document.body.appendChild(overlay);
        this._capturarReferencias(overlay);
        this._wireEvents();
    }

    _capturarReferencias(overlay) {
        this.overlay = overlay;
        this.tituloEl = overlay.querySelector('#modalPesquisaTitle');
        this.inputEl = overlay.querySelector('#inputPesquisaModal');
        this.tbodyEl = overlay.querySelector('#modalPesquisaBody');
        this.btnFechar = overlay.querySelector('#btnFecharModalPesquisa');
    }

    /**
     * Ligados UMA vez, no elemento que sobrevive ao innerHTML das linhas ser
     * refeito a cada render. Nada aqui publica funcao global.
     */
    _wireEvents() {
        this.btnFechar.addEventListener('click', () => this.close());

        this.inputEl.addEventListener('input', () => {
            if (typeof this.options.onPesquisar === 'function') {
                this.options.onPesquisar(this.inputEl.value);
                return;
            }
            this.filterData();
        });

        this.tbodyEl.addEventListener('click', (ev) => {
            const linha = ev.target.closest('[data-sk-indice]');
            if (!linha) {
                return;
            }
            this._selecionar(Number(linha.getAttribute('data-sk-indice')));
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
            }
        });
    }

    /** @param {number} indice posicao na lista VISIVEL */
    _selecionar(indice) {
        const item = this._dadosVisiveis[indice];
        if (!item) {
            return;
        }
        if (typeof this.options.onSelecionar === 'function') {
            this.options.onSelecionar({
                cod: item.cod,
                desc: item.desc,
                idOculto: item.id_oculto != null ? item.id_oculto : null,
                contexto: this.options.contexto != null ? this.options.contexto : null
            });
        }
        this.close();
    }

    /** @param {SkSearchModalOptions=} options */
    open(options) {
        this._ensureDom();
        if (!this.overlay) {
            return;
        }

        this.options = options || {};
        this.dadosOriginais = this.options.dados || [];
        this._elementoAnterior = document.activeElement;

        this.tituloEl.textContent = this.options.titulo || 'Pesquisa';
        this.inputEl.value = '';
        if (this.options.placeholder) {
            this.inputEl.setAttribute('placeholder', this.options.placeholder);
        }

        const ths = this.overlay.querySelectorAll('.sk-search-th');
        ths[0].textContent = this.options.rotuloCodigo || 'Código';
        ths[1].textContent = this.options.rotuloDescricao || 'Descrição';

        this.renderData(this.dadosOriginais);
        this.overlay.classList.remove('sk-hidden');
        this.inputEl.focus();
    }

    close() {
        if (!this.overlay) {
            return;
        }
        this.overlay.classList.add('sk-hidden');
        if (typeof this.options.onFechar === 'function') {
            this.options.onFechar();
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
     * `onPesquisar` chama este metodo com o resultado de cada consulta.
     *
     * @param {SkSearchModalItem[]} dados
     */
    renderData(dados) {
        if (!this.tbodyEl) {
            return;
        }
        const lista = dados || [];
        this._dadosVisiveis = lista;

        if (!lista.length) {
            this.tbodyEl.innerHTML =
                '<tr><td colspan="3" class="sk-search-vazio">Nenhum registro encontrado.</td></tr>';
            return;
        }

        this.tbodyEl.innerHTML = lista.map((item, i) => {
            const temOculto = item.id_oculto != null && item.id_oculto !== '';
            return '' +
                '<tr class="sk-search-linha" data-sk-indice="' + i + '" tabindex="0">' +
                    '<td class="sk-search-td sk-search-td--cod">' +
                        '<div class="sk-search-cod">' + escapeHtml(String(item.cod)) + '</div>' +
                        (temOculto
                            ? '<div class="sk-search-cod-aux" data-sk-tooltip="Código sistêmico">'
                                + escapeHtml(String(item.id_oculto)) + '</div>'
                            : '') +
                    '</td>' +
                    '<td class="sk-search-td sk-search-td--desc">' + escapeHtml(String(item.desc)) + '</td>' +
                    '<td class="sk-search-td sk-search-td--acao">' +
                        '<span class="sk-search-btn-sel">Selecionar</span>' +
                    '</td>' +
                '</tr>';
        }).join('');
    }

    /** Filtro client-side sobre `dados` - cod, desc e id_oculto. */
    filterData() {
        const termo = (this.inputEl ? this.inputEl.value : '').toLowerCase();
        if (!termo) {
            this.renderData(this.dadosOriginais);
            return;
        }
        const casa = (valor) => valor != null && String(valor).toLowerCase().indexOf(termo) !== -1;
        this.renderData(this.dadosOriginais.filter(
            (item) => casa(item.cod) || casa(item.desc) || casa(item.id_oculto)
        ));
    }

    /** Remove o overlay do DOM. */
    destruir() {
        if (this.overlay && this.overlay.parentElement) {
            this.overlay.parentElement.removeChild(this.overlay);
        }
        this.overlay = null;
        this.tbodyEl = null;
        this.inputEl = null;
        this.tituloEl = null;
        this.btnFechar = null;
        this._dadosVisiveis = [];
    }
}

export default SkSearchModal;
