/**
 * lookup-suggest.js
 * ----------------------------------------------------------------------------
 * Autocomplete de campo de pesquisa: enquanto o usuario digita num input, abre
 * logo abaixo dele uma lista do MESMO tamanho do campo, com o termo destacado
 * (`1 - <mark>EM</mark>PRESA PADRAO`). Setas navegam, Enter/Tab escolhem,
 * Escape fecha.
 *
 *   const sugestao = new LookupSuggest({
 *       search: (term, {limit}) => api.buscar(term, limit), // lista ou Promise
 *       onSelect: (item) => { campoCodigo.value = item.code; }
 *   });
 *   sugestao.connect(document.getElementById('empresaDescricao'));
 *   // ...
 *   sugestao.destroy();
 *
 * Controller: nao desenha no container. A lista e um popover `position: fixed`
 * em `document.body` (mesmo esquema do ColumnFilter), entao funciona dentro de
 * modal ou de area com `overflow: hidden`. O componente nao conhece endpoint:
 * `search` e do host, com o mesmo contrato da `search` dos campos `lookup`
 * (devolve `Item[]` ou `{items}`, direto ou em Promise). So a resposta da
 * busca mais recente e desenhada.
 *
 * @typedef {Object} LookupSuggestItem
 * @property {string|number} code
 * @property {string} description
 * @property {string|number=} hiddenId
 */

/**
 * @typedef {Object} LookupSuggestSearch
 * @property {() => boolean} isCurrent false assim que outro termo e digitado
 *   ou a lista fecha
 * @property {number} limit quantos itens a lista mostra (para pedir so isso)
 * @property {*} context o `options.context`
 */

/**
 * @typedef {Object} LookupSuggestOptions
 * @property {(term: string, search: LookupSuggestSearch) => (LookupSuggestItem[]|{items: LookupSuggestItem[]}|Promise<LookupSuggestItem[]|{items: LookupSuggestItem[]}>)} search
 *   obrigatoria
 * @property {(item: LookupSuggestItem, ctx: {context: *, input: HTMLInputElement}) => void=} onSelect
 * @property {(message: string) => void=} onError falha da `search`
 * @property {number=} minChars default 1
 * @property {number=} debounceMs default 250
 * @property {number=} limit default 10
 * @property {(item: LookupSuggestItem) => string=} formatItem texto da linha
 *   (default `code - description`); o destaque e aplicado sobre ele
 * @property {((item: LookupSuggestItem) => string)|null=} inputValue o que vai
 *   para o input na escolha (default `description`); `null` nao mexe no input
 * @property {boolean=} highlight destacar o termo (default true)
 * @property {*=} context devolvido na `search` e no `onSelect`
 * @property {string=} emptyText
 * @property {string=} loadingText
 * @property {string=} errorText
 */
import './lookup-suggest.css';
import {escapeAttr, escapeHtml, temDom} from '../../internal/dom.js';
import {itensDe, errorMessage} from '../../internal/record.js';

let sequencia = 0;

const DEFAULTS = {
    minChars: 1,
    debounceMs: 250,
    limit: 10,
    highlight: true,
    emptyText: 'Nenhum registro encontrado.',
    loadingText: 'Pesquisando...',
    errorText: 'Falha na pesquisa.'
};

const MARGEM = 8;
const ALTURA_MAXIMA = 280;
const ATRIBUTOS_ARIA = ['role', 'aria-autocomplete', 'aria-expanded', 'aria-controls', 'aria-activedescendant', 'autocomplete'];

function formatoPadrao(item) {
    const cod = item.code == null ? '' : String(item.code);
    const desc = item.description == null ? '' : String(item.description);
    return cod && desc ? cod + ' - ' + desc : (cod || desc);
}

/** Caractere sem acento e minusculo (comparacao do destaque). */
function dobrar(ch) {
    return ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Texto escapado com cada ocorrencia do termo dentro de `<mark>`. Comparacao
 * sem diferenciar maiusculas nem acentos ("oleo" destaca "Óleo"). O texto e
 * escapado por PEDACO, entao nada vindo do servidor vira HTML.
 *
 * @param {string} texto
 * @param {string} termo
 * @returns {string}
 */
export function highlightTerm(texto, termo) {
    const t = String(termo == null ? '' : termo).trim();
    const s = String(texto == null ? '' : texto);
    if (!t) {
        return escapeHtml(s);
    }
    const alvo = Array.from(t).map(dobrar).join('');
    // Texto dobrado + mapa "posicao no dobrado -> posicao no original".
    const chars = Array.from(s);
    let dobrado = '';
    const origem = [];
    chars.forEach((ch, i) => {
        const d = dobrar(ch);
        for (let k = 0; k < d.length; k++) {
            origem.push(i);
        }
        dobrado += d;
    });
    origem.push(chars.length);

    let html = '';
    let cursor = 0; // em chars do original
    let pos = dobrado.indexOf(alvo);
    while (pos !== -1 && alvo.length) {
        const ini = origem[pos];
        const fim = origem[pos + alvo.length] != null ? origem[pos + alvo.length] : chars.length;
        if (ini >= cursor && fim > ini) {
            html += escapeHtml(chars.slice(cursor, ini).join(''))
                + '<mark class="dk-lookup-suggest-mark">' + escapeHtml(chars.slice(ini, fim).join('')) + '</mark>';
            cursor = fim;
        }
        pos = dobrado.indexOf(alvo, pos + alvo.length);
    }
    return html + escapeHtml(chars.slice(cursor).join(''));
}

export class LookupSuggest {
    /** @param {LookupSuggestOptions} options */
    constructor(options) {
        /** @type {LookupSuggestOptions} */
        this.options = {...DEFAULTS, ...(options || {})};
        /** @type {HTMLInputElement|null} */
        this.input = null;
        /** @type {HTMLElement|null} popover (existe so enquanto aberto) */
        this.listEl = null;
        /** @type {LookupSuggestItem[]} */
        this.items = [];
        this.activeIndex = -1;

        this._id = 'dk-lookup-suggest-' + (++sequencia);
        this._termo = '';
        this._estado = 'idle'; // idle | loading | ready | error
        this._busca = 0;
        this._timer = null;
        this._ariaOriginal = null;

        this._onInput = this._onInput.bind(this);
        this._onKeyDown = this._onKeyDown.bind(this);
        this._onBlur = this._onBlur.bind(this);
        this._onReposicionar = this._posicionar.bind(this);
        this._onListaMouseDown = (ev) => ev.preventDefault(); // nao tira o foco do input
        this._onListaClick = this._onListaClick.bind(this);
        this._onListaMouseMove = this._onListaMouseMove.bind(this);
    }

    /**
     * Liga o autocomplete ao input. Idempotente: chamar de novo com o mesmo
     * input nao duplica listener; com outro input, solta o anterior.
     * @param {HTMLInputElement} inputEl
     * @returns {this}
     */
    connect(inputEl) {
        if (!inputEl || !temDom()) {
            return this;
        }
        if (this.input === inputEl) {
            return this;
        }
        this.disconnect();
        this.input = inputEl;
        this._ariaOriginal = {};
        ATRIBUTOS_ARIA.forEach((a) => {
            this._ariaOriginal[a] = inputEl.getAttribute(a);
        });
        inputEl.setAttribute('role', 'combobox');
        inputEl.setAttribute('aria-autocomplete', 'list');
        inputEl.setAttribute('aria-expanded', 'false');
        inputEl.setAttribute('aria-controls', this._id);
        inputEl.setAttribute('autocomplete', 'off');
        inputEl.addEventListener('input', this._onInput);
        inputEl.addEventListener('keydown', this._onKeyDown);
        inputEl.addEventListener('blur', this._onBlur);
        return this;
    }

    /** Solta o input (devolve os atributos que ele tinha) e fecha a lista. */
    disconnect() {
        this.close();
        const el = this.input;
        if (!el) {
            return;
        }
        el.removeEventListener('input', this._onInput);
        el.removeEventListener('keydown', this._onKeyDown);
        el.removeEventListener('blur', this._onBlur);
        ATRIBUTOS_ARIA.forEach((a) => {
            const v = this._ariaOriginal && this._ariaOriginal[a];
            if (v == null) {
                el.removeAttribute(a);
            } else {
                el.setAttribute(a, v);
            }
        });
        this.input = null;
        this._ariaOriginal = null;
    }

    /**
     * Pesquisa o termo (default: o valor do input) e abre a lista, sem debounce.
     * @param {string=} term
     * @returns {Promise<void>}
     */
    open(term) {
        if (!this.input) {
            return Promise.resolve();
        }
        clearTimeout(this._timer);
        return this._pesquisar(term != null ? String(term) : String(this.input.value || '').trim());
    }

    /** Fecha a lista e descarta buscas em andamento. */
    close() {
        clearTimeout(this._timer);
        this._busca++;
        this._estado = 'idle';
        this.items = [];
        this.activeIndex = -1;
        if (this.listEl) {
            window.removeEventListener('scroll', this._onReposicionar, true);
            window.removeEventListener('resize', this._onReposicionar);
            if (this.listEl.parentElement) {
                this.listEl.parentElement.removeChild(this.listEl);
            }
            this.listEl = null;
        }
        if (this.input) {
            this.input.setAttribute('aria-expanded', 'false');
            this.input.removeAttribute('aria-activedescendant');
        }
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this.listEl;
    }

    /** Escolhe o item na posicao `index` da lista visivel. */
    select(index) {
        const item = this.items[index];
        if (!item) {
            return;
        }
        const o = this.options;
        const input = this.input;
        const valor = o.inputValue === undefined ? (it) => it.description : o.inputValue;
        if (input && typeof valor === 'function') {
            const v = valor(item);
            input.value = v == null ? '' : String(v);
        }
        this.close();
        if (typeof o.onSelect === 'function') {
            o.onSelect(item, {context: o.context == null ? null : o.context, input});
        }
    }

    destroy() {
        this.disconnect();
    }

    /* ------------------------------------------------------------- eventos */

    _onInput() {
        const termo = String(this.input.value || '').trim();
        clearTimeout(this._timer);
        if (termo.length < (this.options.minChars || 0) || !termo) {
            this.close();
            return;
        }
        this._busca++; // resposta em voo deixa de valer ja na digitacao
        if (this.isOpen()) {
            this._ativar(-1); // Enter antes da resposta nova nao escolhe item do termo velho
        }
        this._timer = setTimeout(() => this._pesquisar(termo), Math.max(0, this.options.debounceMs || 0));
    }

    _onKeyDown(ev) {
        const aberto = this.isOpen();
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
            if (!aberto) {
                if (ev.key === 'ArrowDown' && String(this.input.value || '').trim().length >= (this.options.minChars || 1)) {
                    ev.preventDefault();
                    this.open();
                }
                return;
            }
            ev.preventDefault();
            if (!this.items.length) {
                return;
            }
            const passo = ev.key === 'ArrowDown' ? 1 : -1;
            const n = this.items.length;
            this._ativar(((this.activeIndex < 0 ? (passo > 0 ? -1 : 0) : this.activeIndex) + passo + n) % n);
        } else if (ev.key === 'Enter') {
            if (aberto && this.activeIndex >= 0) {
                ev.preventDefault();
                ev.stopPropagation();
                this.select(this.activeIndex);
            }
        } else if (ev.key === 'Tab') {
            if (aberto && this.activeIndex >= 0) {
                this.select(this.activeIndex); // sem preventDefault: o foco segue
            }
        } else if (ev.key === 'Escape') {
            if (aberto) {
                // So consome o Escape quando havia lista: um modal em volta
                // fecha no proximo Escape, nao neste.
                ev.preventDefault();
                ev.stopPropagation();
                this.close();
            }
        }
    }

    _onBlur() {
        this.close();
    }

    _onListaClick(ev) {
        const linha = ev.target.closest('[data-index]');
        if (linha) {
            this.select(Number(linha.getAttribute('data-index')));
        }
    }

    _onListaMouseMove(ev) {
        const linha = ev.target.closest('[data-index]');
        if (linha) {
            const i = Number(linha.getAttribute('data-index'));
            if (i !== this.activeIndex) {
                this._ativar(i, false);
            }
        }
    }

    /* --------------------------------------------------------------- busca */

    _pesquisar(termo) {
        const o = this.options;
        if (typeof o.search !== 'function') {
            return Promise.resolve();
        }
        const minha = ++this._busca;
        const isCurrent = () => minha === this._busca && !!this.input;
        this._termo = termo;
        // "Pesquisando..." so quando ainda nao ha nada na tela: com resultado
        // anterior aberto, a lista fica ate a resposta nova (sem piscar).
        if (!this.isOpen() || this._estado !== 'ready') {
            this._estado = 'loading';
            this.items = [];
            this._render();
        }
        let p;
        try {
            p = Promise.resolve(o.search(termo, {isCurrent, limit: o.limit, context: o.context == null ? null : o.context}));
        } catch (e) {
            p = Promise.reject(e);
        }
        return p.then((r) => {
            if (!isCurrent()) {
                return;
            }
            const lista = itensDe(r);
            this.items = o.limit > 0 ? lista.slice(0, o.limit) : lista;
            this._estado = 'ready';
            this.activeIndex = this.items.length ? 0 : -1;
            this._render();
        }, (e) => {
            if (!isCurrent()) {
                return;
            }
            const msg = errorMessage(e, o.errorText);
            this._estado = 'error';
            this._erro = msg;
            this.items = [];
            this.activeIndex = -1;
            this._render();
            if (typeof o.onError === 'function') {
                o.onError(msg);
            }
        });
    }

    /* ------------------------------------------------------------- desenho */

    _garantirLista() {
        if (this.listEl) {
            return this.listEl;
        }
        const el = document.createElement('div');
        el.className = 'dk-lookup-suggest dk-scrollbar';
        el.id = this._id;
        el.setAttribute('role', 'listbox');
        el.addEventListener('mousedown', this._onListaMouseDown);
        el.addEventListener('click', this._onListaClick);
        el.addEventListener('mousemove', this._onListaMouseMove);
        document.body.appendChild(el);
        this.listEl = el;
        window.addEventListener('scroll', this._onReposicionar, true);
        window.addEventListener('resize', this._onReposicionar);
        return el;
    }

    _render() {
        const o = this.options;
        const el = this._garantirLista();
        let html;
        if (this._estado === 'loading') {
            html = '<div class="dk-lookup-suggest-status">' + escapeHtml(o.loadingText) + '</div>';
        } else if (this._estado === 'error') {
            html = '<div class="dk-lookup-suggest-status dk-lookup-suggest-status--error">' + escapeHtml(this._erro || o.errorText) + '</div>';
        } else if (!this.items.length) {
            html = '<div class="dk-lookup-suggest-status">' + escapeHtml(o.emptyText) + '</div>';
        } else {
            const formatar = typeof o.formatItem === 'function' ? o.formatItem : formatoPadrao;
            html = this.items.map((item, i) => {
                const texto = String(formatar(item) == null ? '' : formatar(item));
                const ativo = i === this.activeIndex;
                return '<div class="dk-lookup-suggest-item' + (ativo ? ' dk-lookup-suggest-item--active' : '') + '"'
                    + ' role="option" id="' + escapeAttr(this._id + '-' + i) + '" data-index="' + i + '"'
                    + ' aria-selected="' + (ativo ? 'true' : 'false') + '" title="' + escapeAttr(texto) + '">'
                    + (o.highlight === false ? escapeHtml(texto) : highlightTerm(texto, this._termo))
                    + '</div>';
            }).join('');
        }
        el.innerHTML = html;
        this.input.setAttribute('aria-expanded', 'true');
        this._marcarAtivo(true);
        this._posicionar();
    }

    _ativar(i, rolar) {
        this.activeIndex = i;
        if (!this.listEl) {
            return;
        }
        this.listEl.querySelectorAll('[data-index]').forEach((linha) => {
            const ativo = Number(linha.getAttribute('data-index')) === i;
            linha.classList.toggle('dk-lookup-suggest-item--active', ativo);
            linha.setAttribute('aria-selected', ativo ? 'true' : 'false');
        });
        this._marcarAtivo(rolar !== false);
    }

    _marcarAtivo(rolar) {
        if (!this.input) {
            return;
        }
        if (this.activeIndex < 0 || !this.items.length) {
            this.input.removeAttribute('aria-activedescendant');
            return;
        }
        const id = this._id + '-' + this.activeIndex;
        this.input.setAttribute('aria-activedescendant', id);
        const linha = rolar && this.listEl && this.listEl.querySelector('[data-index="' + this.activeIndex + '"]');
        if (linha && typeof linha.scrollIntoView === 'function') {
            linha.scrollIntoView({block: 'nearest'});
        }
    }

    /** Logo abaixo do input, com a largura dele; abre para cima se faltar espaco. */
    _posicionar() {
        if (!this.listEl || !this.input) {
            return;
        }
        const rect = this.input.getBoundingClientRect();
        const s = this.listEl.style;
        s.left = rect.left + 'px';
        s.width = rect.width + 'px';
        const abaixo = window.innerHeight - rect.bottom - MARGEM;
        const acima = rect.top - MARGEM;
        if (abaixo < Math.min(ALTURA_MAXIMA, 160) && acima > abaixo) {
            s.top = '';
            s.bottom = (window.innerHeight - rect.top + 4) + 'px';
            s.maxHeight = Math.min(ALTURA_MAXIMA, acima) + 'px';
        } else {
            s.bottom = '';
            s.top = (rect.bottom + 4) + 'px';
            s.maxHeight = Math.min(ALTURA_MAXIMA, Math.max(abaixo, 120)) + 'px';
        }
    }
}

LookupSuggest.DEFAULTS = DEFAULTS;
