/**
 * multi-select.js
 * ----------------------------------------------------------------------------
 * Dropdown de selecao multipla: gatilho com resumo ("3 selecionados", o
 * label do unico item, "Todos" ou chips) + lista com checkbox por item,
 * "Selecionar todos" e busca opcional. Zero regra de negocio: recebe
 * `options` prontas e devolve `onChange(values)`.
 *
 * Mesma tecnica do CustomSelect (independente dele, nada importado de la):
 *   - a lista abre com `position:fixed` em `document.body`, entao nunca e
 *     cortada por `overflow:hidden/auto` de um pai;
 *   - abre para cima quando falta espaco abaixo;
 *   - teclado: setas, Home/End, Enter/Espaco marcam, Escape fecha.
 *
 * Diferente do CustomSelect, nao existe `<select>` por baixo: o estado mora
 * na instancia (`getValues()`), no padrao "options + mount(el)".
 *
 * Re-mount com a lista aberta (ex.: o wrapper React recebeu `value` novo
 * depois de um clique) NAO fecha a lista: o gatilho e os itens sao
 * redesenhados no lugar e a busca digitada e o foco sao mantidos.
 *
 * Intencao herdada do legado SkFilterMultiSelect/SkFilterSelect do addon
 * (label + "Todos" + onChange(values[])), que dependia de um custom element
 * `<ds-multi-select>` que nunca existiu na lib.
 *
 * Uso:
 *   const ms = new MultiSelect({
 *       options: [{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}],
 *       value: ['A'],
 *       searchable: true,
 *       onChange: (values) => filtrar(values)
 *   });
 *   ms.mount(document.getElementById('situacao'));
 */
import './multi-select.css';
import {escapeAttr, escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const MAX_H = 280;
const GAP = 4;

/** Instancias com a lista aberta - abrir uma fecha as outras. */
const abertas = new Set();

/**
 * @typedef {Object} MultiSelectOption
 * @property {*} value
 * @property {string} label
 */

/**
 * @typedef {Object} MultiSelectOptions
 * @property {MultiSelectOption[]=} options itens da lista
 * @property {Array=} value valores selecionados (default [])
 * @property {string=} placeholder texto com nada selecionado (default 'Selecione...')
 * @property {string=} allLabel texto no gatilho com tudo selecionado (default 'Todos'); '' desliga
 * @property {string=} selectAllLabel rotulo do item "Selecionar todos" (default 'Selecionar todos')
 * @property {boolean=} showSelectAll mostra o item "Selecionar todos" (default true)
 * @property {string=} selectedText resumo com 2+ itens; `{count}` vira a quantidade (default '{count} selecionados')
 * @property {boolean=} searchable mostra campo de busca na lista (default false)
 * @property {string=} searchPlaceholder (default 'Buscar...')
 * @property {string=} emptyText texto quando a busca nao acha nada (default 'Nenhuma opção encontrada')
 * @property {number=} maxTagCount se definido, o gatilho mostra chips (ate N) + "+X"
 * @property {boolean=} disabled
 * @property {(values: Array) => void=} onChange
 */

/** Normaliza para busca: minusculo e sem acento. */
function normalizar(texto) {
    return String(texto == null ? '' : texto)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();
}

/** Igualdade de valor tolerante a numero x string (1 == '1'). */
function mesmoValor(a, b) {
    return a === b || String(a) === String(b);
}

export class MultiSelect {
    /** @param {MultiSelectOptions=} options */
    constructor(options) {
        // Copia rasa: a instancia nunca escreve no objeto do host.
        this.options = Object.assign({}, options || {});
        this._values = [];
        this._container = null;
        this._containerLigado = null;
        this._dropdown = null;
        this._busca = '';
        this._foco = -1;
        this._aberto = false;

        this._onDocClick = this._onDocClick.bind(this);
        this._onScroll = this._onScroll.bind(this);
        this._onResize = () => this.close();
        this._onKeydown = this._onKeydown.bind(this);
    }

    /* ------------------------------------------------------------------
     * API publica
     * ---------------------------------------------------------------- */

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl || !temDom()) {
            return;
        }
        if (this._container && this._container !== containerEl) {
            this.close();
        }
        this._container = containerEl;
        this._values = this._normalizarValores(this.options.value);

        containerEl.innerHTML = this._renderTrigger();
        this._wireContainer(containerEl);

        if (!this._aberto) {
            // Fechado: a lista e recriada na proxima abertura, entao mudancas
            // em searchable/searchPlaceholder valem.
            this._dropdown = null;
        }

        if (this._aberto) {
            if (this.options.disabled) {
                this.close();
                return;
            }
            this._renderLista();
            this._posicionar();
            this._trigger().classList.add('dk-multi-select-trigger--open');
            this._trigger().setAttribute('aria-expanded', 'true');
        }
    }

    /** @returns {Array} copia dos valores selecionados, na ordem de `options` */
    getValues() {
        return this._values.slice();
    }

    /** @returns {boolean} */
    isOpen() {
        return this._aberto;
    }

    open() {
        if (this._aberto || !this._container || this.options.disabled) {
            return;
        }
        abertas.forEach((outra) => outra.close());

        this._aberto = true;
        abertas.add(this);
        this._busca = '';
        this._foco = -1;

        const dd = this._garantirDropdown();
        document.body.appendChild(dd);
        this._renderLista();
        this._posicionar();

        const trigger = this._trigger();
        trigger.classList.add('dk-multi-select-trigger--open');
        trigger.setAttribute('aria-expanded', 'true');

        document.addEventListener('click', this._onDocClick, true);
        document.addEventListener('scroll', this._onScroll, true);
        window.addEventListener('resize', this._onResize);

        const busca = dd.querySelector('.dk-multi-select-search');
        if (busca) {
            busca.focus();
        }
    }

    close() {
        if (!this._aberto) {
            return;
        }
        this._aberto = false;
        abertas.delete(this);
        document.removeEventListener('click', this._onDocClick, true);
        document.removeEventListener('scroll', this._onScroll, true);
        window.removeEventListener('resize', this._onResize);

        if (this._dropdown && this._dropdown.parentNode) {
            this._dropdown.parentNode.removeChild(this._dropdown);
        }
        const trigger = this._trigger();
        if (trigger) {
            trigger.classList.remove('dk-multi-select-trigger--open');
            trigger.setAttribute('aria-expanded', 'false');
        }
    }

    destroy() {
        this.close();
        this._dropdown = null;
        if (this._containerLigado) {
            this._containerLigado.removeEventListener('click', this._onContainerClick);
            this._containerLigado.removeEventListener('keydown', this._onKeydown);
            this._containerLigado.innerHTML = '';
        }
        this._containerLigado = null;
        this._container = null;
    }

    /**
     * Alias de destroy() para o useMontagem do @sk-tecnologia/dev-kit-ui-react, que ainda
     * chama `destruir()` no unmount. Nao faz parte da API documentada.
     */
    destruir() {
        this.destroy();
    }

    /* ------------------------------------------------------------------
     * Estado
     * ---------------------------------------------------------------- */

    _itens() {
        return Array.isArray(this.options.options) ? this.options.options : [];
    }

    /** Mantem so valores que existem nas opcoes, na ordem das opcoes. */
    _normalizarValores(valores) {
        const lista = Array.isArray(valores) ? valores : [];
        return this._itens()
            .filter((op) => lista.some((v) => mesmoValor(v, op.value)))
            .map((op) => op.value);
    }

    _selecionado(valor) {
        return this._values.some((v) => mesmoValor(v, valor));
    }

    _visiveis() {
        const termo = normalizar(this._busca).trim();
        const itens = this._itens();
        if (!termo) {
            return itens;
        }
        return itens.filter((op) => normalizar(op.label).includes(termo));
    }

    _mostrarTodos() {
        return this.options.showSelectAll !== false && this._visiveis().length > 0;
    }

    /**
     * Linhas navegaveis por teclado, na ordem da tela: o "Selecionar todos"
     * (quando visivel) e depois cada item filtrado.
     */
    _linhas() {
        const linhas = this._mostrarTodos() ? [{todos: true}] : [];
        return linhas.concat(this._visiveis().map((op) => ({op})));
    }

    _definir(novos) {
        this._values = this._normalizarValores(novos);
        // Copia antes de gravar: o objeto (e o array `value`) que o host
        // passou nao sao mutados. `ms.options` passa a ser a copia, entao o
        // re-mount continua vendo a selecao atual.
        this.options = Object.assign({}, this.options, {value: this._values.slice()});
        this._atualizarTrigger();
        if (this._aberto) {
            this._renderLista();
            this._posicionar();
        }
        if (typeof this.options.onChange === 'function') {
            this.options.onChange(this._values.slice());
        }
    }

    _alternar(valor) {
        if (this.options.disabled) {
            return;
        }
        const novos = this._selecionado(valor)
            ? this._values.filter((v) => !mesmoValor(v, valor))
            : this._values.concat([valor]);
        this._definir(novos);
    }

    /**
     * "Selecionar todos" age sobre os itens VISIVEIS: com busca ativa marca
     * ou desmarca so o que a busca achou, sem mexer no resto da selecao.
     */
    _alternarTodos() {
        if (this.options.disabled) {
            return;
        }
        const visiveis = this._visiveis();
        const todosMarcados = visiveis.every((op) => this._selecionado(op.value));
        let novos;
        if (todosMarcados) {
            novos = this._values.filter((v) => !visiveis.some((op) => mesmoValor(op.value, v)));
        } else {
            novos = this._values.concat(visiveis.map((op) => op.value));
        }
        this._definir(novos);
    }

    /* ------------------------------------------------------------------
     * Render
     * ---------------------------------------------------------------- */

    _trigger() {
        return this._container ? this._container.querySelector('.dk-multi-select-trigger') : null;
    }

    _renderTrigger() {
        const o = this.options;
        return '' +
            '<div class="dk-multi-select' + (o.disabled ? ' dk-multi-select--disabled' : '') + '">' +
                '<button type="button" class="dk-form-input dk-multi-select-trigger" aria-haspopup="listbox"' +
                    ' aria-expanded="false"' + (o.disabled ? ' disabled' : '') + '>' +
                    '<span class="dk-multi-select-value">' + this._renderResumo() + '</span>' +
                    iconSvg('chevron-down', {classe: 'dk-multi-select-arrow'}) +
                '</button>' +
            '</div>';
    }

    _renderResumo() {
        const o = this.options;
        const itens = this._itens();
        const sel = this._itens().filter((op) => this._selecionado(op.value));
        const n = sel.length;

        if (n === 0) {
            return '<span class="dk-multi-select-placeholder">'
                + escapeHtml(o.placeholder != null ? o.placeholder : 'Selecione...') + '</span>';
        }

        if (typeof o.maxTagCount === 'number' && o.maxTagCount >= 0) {
            const visiveis = sel.slice(0, o.maxTagCount);
            const resto = n - visiveis.length;
            return '<span class="dk-multi-select-tags">' +
                visiveis.map((op) => {
                    const i = itens.indexOf(op);
                    return '<span class="dk-multi-select-tag">' +
                        '<span class="dk-multi-select-tag-text">' + escapeHtml(op.label) + '</span>' +
                        (o.disabled ? '' :
                            '<span class="dk-multi-select-tag-remove" role="button" data-action="remove"' +
                            ' data-index="' + i + '" aria-label="' + escapeAttr('Remover ' + op.label) + '">' +
                            iconSvg('x') + '</span>') +
                    '</span>';
                }).join('') +
                (resto > 0 ? '<span class="dk-multi-select-tag dk-multi-select-tag--more">+' + resto + '</span>' : '') +
            '</span>';
        }

        const allLabel = o.allLabel != null ? o.allLabel : 'Todos';
        let texto;
        if (allLabel && n === itens.length && itens.length > 1) {
            texto = allLabel;
        } else if (n === 1) {
            texto = sel[0].label;
        } else {
            texto = (o.selectedText || '{count} selecionados').replace('{count}', String(n));
        }
        return '<span class="dk-multi-select-summary">' + escapeHtml(texto) + '</span>';
    }

    _atualizarTrigger() {
        const alvo = this._container && this._container.querySelector('.dk-multi-select-value');
        if (alvo) {
            alvo.innerHTML = this._renderResumo();
        }
    }

    _garantirDropdown() {
        if (this._dropdown) {
            return this._dropdown;
        }
        const o = this.options;
        const dd = document.createElement('div');
        dd.className = 'dk-multi-select-dropdown';
        dd.innerHTML = '' +
            (o.searchable
                ? '<div class="dk-multi-select-search-wrap">' +
                    iconSvg('search', {classe: 'dk-multi-select-search-icon'}) +
                    '<input type="text" class="dk-multi-select-search" autocomplete="off"' +
                    ' placeholder="' + escapeAttr(o.searchPlaceholder != null ? o.searchPlaceholder : 'Buscar...') + '"' +
                    ' aria-label="' + escapeAttr(o.searchPlaceholder != null ? o.searchPlaceholder : 'Buscar') + '">' +
                  '</div>'
                : '') +
            '<div class="dk-multi-select-list dk-scrollbar" role="listbox" aria-multiselectable="true"></div>';

        dd.addEventListener('click', (ev) => {
            // Clique dentro da lista nunca e "clique fora".
            ev.stopPropagation();
            const linha = ev.target.closest('[data-action]');
            if (!linha) {
                return;
            }
            if (linha.getAttribute('data-action') === 'select-all') {
                this._alternarTodos();
            } else if (linha.getAttribute('data-action') === 'toggle') {
                const op = this._itens()[Number(linha.getAttribute('data-index'))];
                if (op) {
                    this._alternar(op.value);
                }
            }
        });
        dd.addEventListener('mousedown', (ev) => {
            // Mantem o foco na busca/gatilho ao clicar num item.
            if (!ev.target.closest('.dk-multi-select-search')) {
                ev.preventDefault();
            }
        });
        dd.addEventListener('input', (ev) => {
            if (!ev.target.classList.contains('dk-multi-select-search')) {
                return;
            }
            this._busca = ev.target.value;
            this._foco = -1;
            this._renderLista();
            this._posicionar();
        });
        dd.addEventListener('keydown', this._onKeydown);

        this._dropdown = dd;
        return dd;
    }

    _renderLista() {
        const dd = this._garantirDropdown();
        const lista = dd.querySelector('.dk-multi-select-list');
        const itens = this._itens();
        const visiveis = this._visiveis();
        const o = this.options;
        const linhas = this._linhas();
        if (this._foco >= linhas.length) {
            this._foco = linhas.length - 1;
        }
        let pos = 0;
        const classeFoco = () => (pos++ === this._foco ? ' dk-multi-select-option--focused' : '');

        if (visiveis.length === 0) {
            lista.innerHTML = '<div class="dk-multi-select-empty">' +
                escapeHtml(o.emptyText != null ? o.emptyText : 'Nenhuma opção encontrada') + '</div>';
            return;
        }

        let html = '';
        if (this._mostrarTodos()) {
            const marcados = visiveis.filter((op) => this._selecionado(op.value)).length;
            const estado = marcados === 0 ? 'none' : (marcados === visiveis.length ? 'all' : 'some');
            html += '<div class="dk-multi-select-option dk-multi-select-all' + classeFoco() + '"' +
                ' role="option" data-action="select-all" aria-selected="' + (estado === 'all') + '"' +
                (estado === 'some' ? ' data-state="indeterminate"' : '') + '>' +
                this._checkbox(estado) +
                '<span class="dk-multi-select-option-text">' +
                    escapeHtml(o.selectAllLabel != null ? o.selectAllLabel : 'Selecionar todos') +
                '</span>' +
            '</div>';
        }
        html += visiveis.map((op) => {
            const marcado = this._selecionado(op.value);
            return '<div class="dk-multi-select-option' + (marcado ? ' dk-multi-select-option--selected' : '') +
                classeFoco() + '" role="option" data-action="toggle" data-index="' + itens.indexOf(op) + '"' +
                ' aria-selected="' + marcado + '">' +
                this._checkbox(marcado ? 'all' : 'none') +
                '<span class="dk-multi-select-option-text">' + escapeHtml(op.label) + '</span>' +
            '</div>';
        }).join('');
        lista.innerHTML = html;
    }

    /** @param {'none'|'some'|'all'} estado */
    _checkbox(estado) {
        const classe = 'dk-multi-select-checkbox' +
            (estado === 'all' ? ' dk-multi-select-checkbox--checked' : '') +
            (estado === 'some' ? ' dk-multi-select-checkbox--indeterminate' : '');
        const marca = estado === 'all'
            ? iconSvg('check')
            : (estado === 'some' ? '<span class="dk-multi-select-checkbox-dash"></span>' : '');
        return '<span class="' + classe + '" aria-hidden="true">' + marca + '</span>';
    }

    _posicionar() {
        const trigger = this._trigger();
        const dd = this._dropdown;
        if (!trigger || !dd) {
            return;
        }
        const rect = trigger.getBoundingClientRect();
        const espacoAbaixo = window.innerHeight - rect.bottom - GAP;
        const espacoAcima = rect.top - GAP;
        const abrirAcima = espacoAbaixo < Math.min(MAX_H, dd.scrollHeight || MAX_H)
            && espacoAcima > espacoAbaixo;
        const maxAltura = Math.min(MAX_H, Math.max(120, abrirAcima ? espacoAcima : espacoAbaixo));

        dd.style.position = 'fixed';
        dd.style.left = rect.left + 'px';
        dd.style.width = Math.max(rect.width, 160) + 'px';
        dd.style.maxHeight = maxAltura + 'px';
        if (abrirAcima) {
            dd.style.top = 'auto';
            dd.style.bottom = (window.innerHeight - rect.top + GAP) + 'px';
            dd.classList.add('dk-multi-select-dropdown--up');
        } else {
            dd.style.bottom = 'auto';
            dd.style.top = (rect.bottom + GAP) + 'px';
            dd.classList.remove('dk-multi-select-dropdown--up');
        }
    }

    /* ------------------------------------------------------------------
     * Eventos
     * ---------------------------------------------------------------- */

    /**
     * Delegacao no container, ligada uma vez por container: o innerHTML dos
     * filhos e refeito a cada mount, o container sobrevive.
     */
    _wireContainer(containerEl) {
        if (this._containerLigado === containerEl) {
            return;
        }
        if (this._containerLigado) {
            this._containerLigado.removeEventListener('click', this._onContainerClick);
            this._containerLigado.removeEventListener('keydown', this._onKeydown);
        }
        this._containerLigado = containerEl;
        this._onContainerClick = (ev) => {
            const remover = ev.target.closest('[data-action="remove"]');
            if (remover) {
                ev.stopPropagation();
                const op = this._itens()[Number(remover.getAttribute('data-index'))];
                if (op) {
                    this._alternar(op.value);
                }
                return;
            }
            if (!ev.target.closest('.dk-multi-select-trigger') || this.options.disabled) {
                return;
            }
            if (this._aberto) {
                this.close();
            } else {
                this.open();
            }
        };
        containerEl.addEventListener('click', this._onContainerClick);
        containerEl.addEventListener('keydown', this._onKeydown);
    }

    _onDocClick(ev) {
        const t = ev.target;
        if ((this._container && this._container.contains(t)) || (this._dropdown && this._dropdown.contains(t))) {
            return;
        }
        this.close();
    }

    /** Rolar a pagina fecha (como no CustomSelect); rolar a propria lista nao. */
    _onScroll(ev) {
        if (this._dropdown && ev.target instanceof Node && this._dropdown.contains(ev.target)) {
            return;
        }
        this.close();
    }

    _onKeydown(ev) {
        if (this.options.disabled) {
            return;
        }
        const naBusca = ev.target.classList && ev.target.classList.contains('dk-multi-select-search');
        const noTrigger = !!(ev.target.closest && ev.target.closest('.dk-multi-select-trigger'));
        if (!naBusca && !noTrigger) {
            return;
        }

        if (!this._aberto) {
            if (noTrigger && (ev.key === 'ArrowDown' || ev.key === 'Enter' || ev.key === ' ')) {
                ev.preventDefault();
                this.open();
                if (ev.key === 'ArrowDown') {
                    this._moverFoco(0, true);
                }
            }
            return;
        }

        const total = this._linhas().length;
        switch (ev.key) {
        case 'Escape':
            ev.preventDefault();
            this.close();
            if (this._trigger()) {
                this._trigger().focus();
            }
            return;
        case 'Tab':
            this.close();
            return;
        case 'ArrowDown':
            ev.preventDefault();
            this._moverFoco(Math.min(total - 1, this._foco + 1), true);
            return;
        case 'ArrowUp':
            ev.preventDefault();
            this._moverFoco(Math.max(0, this._foco - 1), true);
            return;
        case 'Home':
            if (naBusca) {
                return;
            }
            ev.preventDefault();
            this._moverFoco(0, true);
            return;
        case 'End':
            if (naBusca) {
                return;
            }
            ev.preventDefault();
            this._moverFoco(total - 1, true);
            return;
        case 'Enter':
        case ' ':
            // Espaco na busca e caractere digitado, nao "marcar".
            if (ev.key === ' ' && naBusca) {
                return;
            }
            ev.preventDefault();
            if (this._foco < 0) {
                if (noTrigger) {
                    this.close();
                }
                return;
            }
            this._acionarFoco();
            return;
        default:
        }
    }

    _moverFoco(indice, rolar) {
        this._foco = indice;
        this._renderLista();
        if (!rolar || !this._dropdown) {
            return;
        }
        const alvo = this._dropdown.querySelector('.dk-multi-select-option--focused');
        // scrollIntoView nao existe em jsdom; rolar e so conforto.
        if (alvo && typeof alvo.scrollIntoView === 'function') {
            alvo.scrollIntoView({block: 'nearest'});
        }
    }

    _acionarFoco() {
        const linha = this._linhas()[this._foco];
        if (!linha) {
            return;
        }
        if (linha.todos) {
            this._alternarTodos();
        } else {
            this._alternar(linha.op.value);
        }
    }
}

export default MultiSelect;
