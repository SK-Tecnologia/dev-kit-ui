/**
 * lazy-sections.js
 * ----------------------------------------------------------------------------
 * Lista de cards recolhiveis, cada um com uma grade SOMENTE LEITURA
 * (DataGrid) cujos dados sao carregados sob demanda no primeiro expandir.
 *
 *   const secoes = new LazySections({
 *       sections: [
 *           {id: 'pecas', title: 'Peças', icon: 'table', columns: [...]},
 *           {id: 'horas', title: 'Horas', expanded: true}
 *       ],
 *       loadSection: (section, {signal}) =>
 *           fetch('/api/' + section.id, {signal}).then((r) => r.json()),  // {columns?, rows}
 *       onRowOpen: (row, section) => abrir(section.id, row)
 *   });
 *   secoes.mount(document.getElementById('secoes'));
 *   secoes.reload();          // invalida o cache e recarrega as expandidas
 *
 * Sem binding reativo: altere `.options` e chame `mount()` de novo. O estado
 * de cada secao (expandida, dados carregados) e preservado por `id` entre
 * mounts; secao que sumiu de `sections` e descartada.
 *
 * Ciclo de cada secao: idle -> loading -> loaded | error. A carga roda UMA
 * vez por secao; so `reload()` invalida. Erro nao fica em cache: o botao
 * "Tentar novamente" (ou expandir de novo) refaz a carga.
 *
 * Corrida de promessas: cada carga leva um token. Resultado que chega depois
 * de `reload()` ou de `destroy()` e descartado (e o `signal` passado ao
 * `loadSection` e abortado), entao uma resposta lenta nunca sobrescreve uma
 * mais nova.
 *
 * Origem: components/SkVinculoGenericoController/ do addon (abas genericas de
 * vinculo da OS/Nota de Manutencao). Generalizado: o ApiService,
 * `obterChave()`, o modal de configuracao de abas (SkVinculoConfigModal) e os
 * textos de "sem tabela vinculada"/"salve o registro" sairam - o host passa as
 * secoes prontas e a funcao de carga. Os estados "indisponivel" da origem
 * viram um `loadSection` que rejeita com uma mensagem (exibida via
 * `errorText` em forma de funcao).
 */
import './lazy-sections.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {DataGrid} from '../data-grid/data-grid.js';

const ICONE_PADRAO = 'table';

/** Junta classes ignorando vazias. */
function juntarClasses(...lista) {
    return lista.filter((c) => c != null && String(c).trim() !== '').map((c) => String(c).trim()).join(' ');
}

/**
 * @typedef {Object} LazySection
 * @property {string|number} id
 * @property {string} title
 * @property {string=} subtitle
 * @property {string=} icon nome do iconSvg do registry (default 'table')
 * @property {import('../data-grid/data-grid.js').DataGridColumn[]=} columns
 *   colunas padrao; `columns` devolvido pelo loadSection tem precedencia
 * @property {boolean=} expanded aberta no primeiro mount (dispara a carga)
 */

/**
 * @typedef {Object} LazySectionResult
 * @property {import('../data-grid/data-grid.js').DataGridColumn[]=} columns
 * @property {Object[]} rows
 */

/**
 * @typedef {'idle'|'loading'|'loaded'|'error'} LazySectionStatus
 */

/**
 * @typedef {Object} LazySectionsOptions
 * @property {LazySection[]=} sections
 * @property {(section: LazySection, ctx: {signal: AbortSignal|undefined}) =>
 *   Promise<LazySectionResult|Object[]>|LazySectionResult|Object[]} loadSection
 *   um array puro e tratado como `rows`
 * @property {string=} emptyText repassado ao DataGrid. Default 'Nenhum registro'
 * @property {string|((error: *, section: LazySection) => string)=} errorText
 *   default 'Falha ao carregar os dados.'
 * @property {string=} loadingText default 'Carregando…'
 * @property {string=} retryText default 'Tentar novamente'
 * @property {Object=} gridOptions repassadas ao DataGrid de cada secao
 *   (plain, sortable, getRowKey...). `storageKey` ganha o sufixo `-<id>`
 * @property {(sectionId: string|number, expanded: boolean) => void=} onToggle
 * @property {(row: Object|null, section: LazySection) => void=} onRowSelect
 * @property {(row: Object, section: LazySection) => void=} onRowOpen
 * @property {(sectionId: string|number, status: LazySectionStatus) => void=} onStatusChange
 * @property {string=} className classe(s) extra(s) na raiz `.dk-lazy-sections`
 *   (para o host alinhar ao visual proprio, ex.: os cards fixos da tela)
 * @property {string|((section: LazySection) => string)=} sectionClassName
 *   classe(s) extra(s) em cada `.dk-lazy-sections-item`
 * @property {string=} headerClassName classe(s) extra(s) no cabecalho
 *   (`.dk-lazy-sections-header`, um <button>)
 * @property {(section: LazySection) => string=} renderTitle HTML do bloco de
 *   titulo (no lugar de titulo + subtitulo; icone e chevron continuam). E
 *   HTML CRU: escape voce mesmo o que vier de dado. Fica dentro do <button>
 *   do cabecalho: nada de elemento interativo (link, botao, input)
 */

export class LazySections {
    /** @param {LazySectionsOptions=} options */
    constructor(options) {
        /** @type {LazySectionsOptions} */
        this.options = options || {};
        /** Estado por id (String(id)). */
        this._estado = new Map();
        this._containerEl = null;
        this._onClick = null;
        this._rootEl = null;
        this._seq = 0;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._containerEl !== containerEl) {
            this._soltarListener();
            this._containerEl = containerEl;
            this._onClick = (ev) => this._aoClicar(ev);
            containerEl.addEventListener('click', this._onClick);
        }
        this._sincronizarEstado();
        this._render();
        // Secoes expandidas ainda nao carregadas (as que nascem com
        // `expanded: true`, ou novas em `sections`). Erro nao recarrega
        // sozinho no remount: so por "Tentar novamente", expandir ou reload().
        this._secoes().forEach((s) => {
            const st = this._estado.get(String(s.id));
            if (st.expanded && st.status === 'idle') {
                this._carregar(s);
            }
        });
    }

    /**
     * Invalida o cache e recarrega as secoes expandidas. As recolhidas voltam
     * para `idle` e carregam no proximo expandir.
     * @param {string|number=} sectionId omitido = todas
     */
    reload(sectionId) {
        this._secoes()
            .filter((s) => sectionId == null || String(s.id) === String(sectionId))
            .forEach((s) => {
                const st = this._estado.get(String(s.id));
                if (!st) {
                    return;
                }
                this._invalidar(st);
                this._mudarStatus(s, st, 'idle');
                if (st.expanded) {
                    this._carregar(s);
                } else {
                    this._renderCorpo(s);
                }
            });
    }

    /** @param {string|number} sectionId */
    expand(sectionId) {
        this._alternar(sectionId, true);
    }

    /** @param {string|number} sectionId */
    collapse(sectionId) {
        this._alternar(sectionId, false);
    }

    /**
     * @param {string|number} sectionId
     * @returns {boolean}
     */
    isExpanded(sectionId) {
        const st = this._estado.get(String(sectionId));
        return !!(st && st.expanded);
    }

    /**
     * @param {string|number} sectionId
     * @returns {LazySectionStatus|null}
     */
    getStatus(sectionId) {
        const st = this._estado.get(String(sectionId));
        return st ? st.status : null;
    }

    /** Descarta cargas pendentes, destroi as grades e solta o listener. */
    destroy() {
        this._estado.forEach((st) => {
            this._invalidar(st);
            if (st.grid) {
                st.grid.destroy();
                st.grid = null;
            }
        });
        this._estado.clear();
        this._soltarListener();
        this._containerEl = null;
        this._rootEl = null;
    }

    /* ------------------------------------------------------------- estado */

    _secoes() {
        return Array.isArray(this.options.sections) ? this.options.sections : [];
    }

    _secaoPorId(id) {
        return this._secoes().find((s) => String(s.id) === String(id)) || null;
    }

    /** Cria estado para secoes novas e descarta o das que sumiram. */
    _sincronizarEstado() {
        const vivos = new Set();
        this._secoes().forEach((s) => {
            const chave = String(s.id);
            vivos.add(chave);
            if (!this._estado.has(chave)) {
                this._estado.set(chave, {
                    expanded: !!s.expanded,
                    status: 'idle',
                    data: null,
                    error: null,
                    token: 0,
                    abort: null,
                    grid: null,
                    el: null
                });
            }
        });
        Array.from(this._estado.keys()).forEach((chave) => {
            if (!vivos.has(chave)) {
                const st = this._estado.get(chave);
                this._invalidar(st);
                if (st.grid) {
                    st.grid.destroy();
                }
                this._estado.delete(chave);
            }
        });
    }

    /** Descarta a carga em curso (se houver) e o cache. */
    _invalidar(st) {
        st.token = ++this._seq;
        if (st.abort) {
            st.abort.abort();
            st.abort = null;
        }
        st.data = null;
        st.error = null;
        if (st.grid) {
            st.grid.destroy();
            st.grid = null;
        }
    }

    _mudarStatus(secao, st, status) {
        if (st.status === status) {
            return;
        }
        st.status = status;
        if (typeof this.options.onStatusChange === 'function') {
            this.options.onStatusChange(secao.id, status);
        }
    }

    _alternar(sectionId, expandir) {
        const secao = this._secaoPorId(sectionId);
        const st = secao ? this._estado.get(String(secao.id)) : null;
        if (!st || st.expanded === expandir) {
            return;
        }
        st.expanded = expandir;
        this._aplicarExpandido(st);
        if (typeof this.options.onToggle === 'function') {
            this.options.onToggle(secao.id, expandir);
        }
        if (expandir && (st.status === 'idle' || st.status === 'error')) {
            this._carregar(secao);
        }
    }

    _carregar(secao) {
        const st = this._estado.get(String(secao.id));
        if (!st || st.status === 'loading' || st.status === 'loaded') {
            return;
        }
        const token = ++this._seq;
        st.token = token;
        st.error = null;
        st.abort = typeof AbortController === 'function' ? new AbortController() : null;
        this._mudarStatus(secao, st, 'loading');
        this._renderCorpo(secao);

        const valido = () => this._estado.get(String(secao.id)) === st && st.token === token;
        let promessa;
        try {
            if (typeof this.options.loadSection !== 'function') {
                throw new Error('LazySections: options.loadSection não informado.');
            }
            promessa = Promise.resolve(this.options.loadSection(secao, {signal: st.abort ? st.abort.signal : undefined}));
        } catch (erro) {
            promessa = Promise.reject(erro);
        }
        promessa.then((resultado) => {
            if (!valido()) {
                return;
            }
            st.abort = null;
            st.data = Array.isArray(resultado)
                ? {rows: resultado}
                : {columns: resultado && resultado.columns, rows: (resultado && resultado.rows) || []};
            this._mudarStatus(secao, st, 'loaded');
            this._renderCorpo(this._secaoPorId(secao.id) || secao);
        }, (erro) => {
            if (!valido()) {
                return;
            }
            st.abort = null;
            st.error = erro;
            this._mudarStatus(secao, st, 'error');
            this._renderCorpo(this._secaoPorId(secao.id) || secao);
        });
    }

    /* ------------------------------------------------------------- render */

    _render() {
        const secoes = this._secoes();
        // Raiz propria em vez de classe no container: o container e do host
        // (no React, o className dele e controlado pelo React).
        this._containerEl.innerHTML = '<div class="' + escapeAttr(juntarClasses('dk-lazy-sections', this.options.className)) + '">'
            + secoes.map((s) => this._renderSecaoHTML(s)).join('')
            + '</div>';
        this._rootEl = this._containerEl.firstChild;

        const els = this._rootEl.querySelectorAll(':scope > [data-section]');
        els.forEach((el, i) => {
            const st = this._estado.get(String(secoes[i].id));
            st.el = el;
        });
        secoes.forEach((s) => this._renderCorpo(s));
    }

    _renderSecaoHTML(secao) {
        const st = this._estado.get(String(secao.id));
        const corpoId = 'dk-lazy-sections-body-' + this._uid() + '-' + String(secao.id).replace(/[^\w-]/g, '_');
        const o = this.options;
        const extraItem = typeof o.sectionClassName === 'function' ? o.sectionClassName(secao) : o.sectionClassName;
        const classeItem = juntarClasses('dk-lazy-sections-item', st.expanded ? '' : 'dk-lazy-sections-item--collapsed', extraItem);
        const titulos = typeof o.renderTitle === 'function'
            ? (o.renderTitle(secao) || '')
            : '<span class="dk-lazy-sections-title">' + escapeHtml(secao.title) + '</span>'
                + (secao.subtitle
                    ? '<span class="dk-lazy-sections-subtitle">' + escapeHtml(secao.subtitle) + '</span>'
                    : '');
        return '<div class="' + escapeAttr(classeItem) + '" data-section="' + escapeAttr(secao.id) + '">'
            + '<button type="button" class="' + escapeAttr(juntarClasses('dk-lazy-sections-header', o.headerClassName))
                + '" data-action="toggle"'
                + ' aria-expanded="' + (st.expanded ? 'true' : 'false') + '" aria-controls="' + escapeAttr(corpoId) + '">'
                + iconSvg(secao.icon || ICONE_PADRAO, {classe: 'dk-lazy-sections-icon'})
                + '<span class="dk-lazy-sections-titles">' + titulos + '</span>'
                + iconSvg('chevron-down', {classe: 'dk-lazy-sections-chevron'})
            + '</button>'
            + '<div class="dk-lazy-sections-body" id="' + escapeAttr(corpoId) + '"'
                + (st.expanded ? '' : ' hidden') + '></div>'
            + '</div>';
    }

    _uid() {
        if (!this._id) {
            LazySections._contador = (LazySections._contador || 0) + 1;
            this._id = LazySections._contador;
        }
        return this._id;
    }

    _aplicarExpandido(st) {
        if (!st.el) {
            return;
        }
        st.el.classList.toggle('dk-lazy-sections-item--collapsed', !st.expanded);
        const header = st.el.querySelector('.dk-lazy-sections-header');
        header.setAttribute('aria-expanded', st.expanded ? 'true' : 'false');
        const corpo = st.el.querySelector('.dk-lazy-sections-body');
        if (st.expanded) {
            corpo.removeAttribute('hidden');
        } else {
            corpo.setAttribute('hidden', '');
        }
    }

    _renderCorpo(secao) {
        const st = this._estado.get(String(secao.id));
        if (!st || !st.el || !this._containerEl || !this._containerEl.contains(st.el)) {
            return;
        }
        const o = this.options;
        const corpo = st.el.querySelector('.dk-lazy-sections-body');
        st.el.setAttribute('data-status', st.status);
        corpo.setAttribute('aria-busy', st.status === 'loading' ? 'true' : 'false');

        if (st.status === 'loaded') {
            corpo.innerHTML = '<div class="dk-lazy-sections-grid"></div>';
            this._montarGrade(secao, st, corpo.firstChild);
            return;
        }
        if (st.grid) {
            st.grid.destroy();
            st.grid = null;
        }
        if (st.status === 'loading') {
            corpo.innerHTML = '<div class="dk-lazy-sections-state dk-lazy-sections-state--loading" role="status">'
                + '<span class="dk-lazy-sections-spinner" aria-hidden="true"></span>'
                + '<span>' + escapeHtml(o.loadingText || 'Carregando…') + '</span>'
                + '</div>';
            return;
        }
        if (st.status === 'error') {
            const texto = typeof o.errorText === 'function'
                ? o.errorText(st.error, secao)
                : (o.errorText || 'Falha ao carregar os dados.');
            corpo.innerHTML = '<div class="dk-lazy-sections-state dk-lazy-sections-state--error" role="alert">'
                + iconSvg('alert-circle', {classe: 'dk-lazy-sections-state-icon'})
                + '<span>' + escapeHtml(texto) + '</span>'
                + '<button type="button" class="dk-lazy-sections-retry" data-action="retry">'
                    + iconSvg('refresh-cw') + escapeHtml(o.retryText || 'Tentar novamente')
                + '</button>'
                + '</div>';
            return;
        }
        corpo.innerHTML = '';
    }

    _opcoesGrade(secao, st) {
        const o = this.options;
        const base = o.gridOptions || {};
        const opcoes = {
            ...base,
            columns: (st.data.columns && st.data.columns.length ? st.data.columns : secao.columns) || [],
            rows: st.data.rows,
            emptyText: o.emptyText || base.emptyText || 'Nenhum registro',
            onRowSelect: (row) => {
                if (typeof o.onRowSelect === 'function') {
                    o.onRowSelect(row, secao);
                }
            },
            onRowOpen: typeof o.onRowOpen === 'function' ? (row) => o.onRowOpen(row, secao) : undefined
        };
        if (base.storageKey) {
            opcoes.storageKey = base.storageKey + '-' + secao.id;
        }
        // Selecao: a grade guarda a linha selecionada nas proprias options;
        // preserva entre remounts quando o host nao a controla.
        if (st.grid && !('selectedRowKey' in base)) {
            opcoes.selectedRowKey = st.grid.options.selectedRowKey;
        }
        return opcoes;
    }

    _montarGrade(secao, st, el) {
        const opcoes = this._opcoesGrade(secao, st);
        if (!st.grid) {
            st.grid = new DataGrid(opcoes);
        } else {
            st.grid.options = opcoes;
        }
        st.grid.mount(el);
    }

    /* ------------------------------------------------------------- eventos */

    _aoClicar(ev) {
        // So contam os controles deste componente - nunca um data-action que
        // venha de dentro da grade de uma secao.
        const acao = ev.target.closest('.dk-lazy-sections-header, .dk-lazy-sections-retry');
        if (!acao || !this._containerEl.contains(acao)) {
            return;
        }
        const item = acao.closest('[data-section]');
        if (!item || item.parentNode !== this._rootEl) {
            return;
        }
        const id = this._idDoElemento(item);
        if (id == null) {
            return;
        }
        const tipo = acao.getAttribute('data-action');
        if (tipo === 'toggle') {
            this._alternar(id, !this.isExpanded(id));
        } else if (tipo === 'retry') {
            const secao = this._secaoPorId(id);
            if (secao) {
                this._carregar(secao);
            }
        }
    }

    _idDoElemento(el) {
        for (const [chave, st] of this._estado) {
            if (st.el === el) {
                return chave;
            }
        }
        return null;
    }

    _soltarListener() {
        if (this._containerEl && this._onClick) {
            this._containerEl.removeEventListener('click', this._onClick);
        }
        this._onClick = null;
    }
}

export default LazySections;
