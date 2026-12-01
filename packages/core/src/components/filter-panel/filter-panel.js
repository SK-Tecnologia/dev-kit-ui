/**
 * filter-panel.js
 * ----------------------------------------------------------------------------
 * Painel lateral colapsavel de "Filtros rapidos", dirigido por configuracao:
 * secoes x campos, com accordion de secao unica, "Aplicar" fixo no topo e
 * botoes de rodape fixos embaixo.
 *
 *   const filtros = new FilterPanel({
 *       sections: [{
 *           title: 'Período',
 *           fields: [
 *               {field: 'dtAbertura', label: 'Abertura', type: 'period'},
 *               {field: 'situacao', label: 'Situação', type: 'list',
 *                options: [{value: 'A', label: 'Aberta'}]}
 *           ]
 *       }],
 *       onApply: (values) => recarregar(values)
 *   });
 *   filtros.mount(document.getElementById('aside'));
 *
 * Tipos de campo: `text` (default), `number`, `list`, `date`, `period`
 * (dois campos de data, `<field>Start` e `<field>End`) e `lookup` (codigo +
 * descricao com lupa; a descricao volta em `<field>Description`).
 *
 * O componente NAO guarda o que esta sendo digitado a cada tecla - `getValues()`
 * sempre LE o DOM atual via `[data-field]`. O cache interno existe so para
 * SOBREVIVER a um re-render proprio (toggle de secao, clear()): antes de
 * redesenhar, o que esta no DOM e capturado para servir de seed do proximo
 * render.
 *
 * Portado de components/SkFiltroLateral/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #1: `window.CustomSelect`, `window.DatePicker` e
 *     `window.SearchModal` viraram IMPORTS. O componente deixou de depender
 *     de a tela ter carregado os outros three scripts antes dele - e, com
 *     isso, o `if (window.DatePicker)` que silenciosamente deixava o campo
 *     de data sem calendario sumiu;
 *   - AMARRA #3: `.form-input`, `.form-label`, `.input-cal-wrap`, `.btn-cal` e
 *     a familia `.mms-lookup-*` (que moravam no CSS da TELA) viraram
 *     `.dk-form-input`/`.dk-form-label` do pacote e `.dk-filter-panel-lookup-*`
 *     deste componente;
 *   - AMARRA #4: os `<ion-icon>` viraram icones inline;
 *   - BUG CORRIGIDO: a descricao de um campo `pesquisa` era perdida a cada
 *     re-render interno. `_capturarValores()` so le `[data-field]`, e o input
 *     de descricao nao tinha esse atributo - entao abrir a lupa de um campo
 *     (que re-renderiza) apagava a descricao ja escolhida nos OUTROS campos de
 *     pesquisa, deixando o codigo sem o rotulo ao lado. Agora o input de
 *     descricao carrega `data-field="<field>Description"` e sobrevive ao ciclo;
 *   - o `escaparAttr` local (que nao escapava `>` nem `'`) virou `escapeAttr`
 *     do core;
 *   - eventos por delegacao no container, ligados uma vez - antes era um
 *     `addEventListener` por botao, religado a cada `_render()`, e `_render()`
 *     roda a cada toggle de secao;
 *   - `destroy()` solta os listeners, o date picker e o debounce pendente;
 *   - API em ingles (CONVENCOES.md): `sections`/`fields`/`field`/`type`/
 *     `options`/`required`/`initialValues`/`onApply`/`footerButtons`/
 *     `defaultOpenSection`; `getValues()`/`clear()`/`openSection()`/
 *     `destroy()`. O lookup ficou generico: `searchModal` (qualquer objeto
 *     com `open()`/`renderData()`, tipicamente um SearchModal) e
 *     `field.search(term)`, que devolve `{code, description}[]` (ou
 *     `{items: [...]}`) - o formato `{itens: [{codigo, descricao}]}` do
 *     backend e traducao do host. Textos exibidos em `options.texts`.
 */
import './filter-panel.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {CustomSelect} from '../custom-select/custom-select.js';
import {DatePicker} from '../date-picker/date-picker.js';
import {LookupAutocomplete} from '../../internal/lookup-autocomplete.js';
import {searchCardsOf} from '../../internal/record.js';

let proximoId = 1;

const DEBOUNCE_PESQUISA_MS = 300;

/** @type {Required<FilterPanelTexts>} */
const DEFAULT_TEXTS = {
    apply: 'Aplicar',
    all: 'Todos',
    periodStart: 'Dt. Inicial',
    periodEnd: 'Dt. Final',
    search: 'Pesquisar',
    searchTitle: 'Pesquisa',
    codePlaceholder: 'Cód.',
    descriptionPlaceholder: '(todos)',
    typeToSearch: 'Digite para pesquisar...',
    clear: 'Limpar',
    datePlaceholder: 'dd/mm/aaaa',
    openCalendar: 'Abrir calendário'
};

/**
 * @typedef {Object} FilterPanelTexts
 * @property {string=} apply botao "Aplicar"
 * @property {string=} all primeira opcao das listas ("Todos")
 * @property {string=} periodStart rotulo do lado inicial de um 'period'
 * @property {string=} periodEnd rotulo do lado final de um 'period'
 * @property {string=} search tooltip/aria-label da lupa
 * @property {string=} searchTitle titulo do modal ("Pesquisa: <label>")
 * @property {string=} typeToSearch placeholder da descricao com autocomplete
 * @property {string=} clear aria-label do botao de limpar do lookup
 * @property {string=} codePlaceholder
 * @property {string=} descriptionPlaceholder
 * @property {string=} datePlaceholder
 * @property {string=} openCalendar aria-label do botao do calendario
 */

/**
 * @typedef {Object} FilterPanelLookupItem
 * @property {string|number} code
 * @property {string} description
 * @property {string|number=} hiddenId
 */

/**
 * @typedef {Object} FilterPanelField
 * @property {string} field chave no objeto de valores
 * @property {string=} label
 * @property {'text'|'number'|'list'|'date'|'period'|'lookup'=} type default 'text'
 * @property {Array<{value: *, label?: string}>=} options para type 'list'
 * @property {boolean=} required só marca o rótulo com *; não valida
 * @property {(term: string, ctx?: {limit?: number, isCurrent?: () => boolean}) => *=} search
 *   obrigatório no type 'lookup'; devolve (ou resolve para)
 *   `FilterPanelLookupItem[]` ou `{items: FilterPanelLookupItem[]}`. Também
 *   alimenta o autocomplete da descrição.
 * @property {boolean=} autocomplete false: descrição só leitura, sem sugestões
 * @property {Object[]=} searchFields campos da pesquisa em cartões (ver SearchModal `fields`)
 * @property {() => *=} loadSearchFields alternativa a `searchFields`
 * @property {string=} searchStoreKey chave da escolha de campos (default `'search:<field>'`)
 * @property {number=} maxSearchFields default 8
 */

/**
 * @typedef {Object} FilterPanelOptions
 * @property {Array<{title: string, fields: FilterPanelField[]}>=} sections
 * @property {Object<string, *>=} initialValues
 * @property {(values: Object<string, *>) => void=} onApply só no clique em "Aplicar"
 * @property {Array<{label: string, icon?: string, onClick?: Function}>=} footerButtons
 * @property {{open: Function, renderData: Function}=} searchModal instância de
 *   SearchModal compartilhada com o resto da tela; obrigatória se houver
 *   campo type 'lookup'
 * @property {boolean=} autocomplete false desliga o autocomplete dos lookups
 *   (default true)
 * @property {{get: Function, set: Function}=} searchStore onde a pesquisa em
 *   cartões guarda os campos escolhidos (default localStorage)
 * @property {Object=} suggestOptions repasse ao LookupSuggest
 * @property {number=} defaultOpenSection índice da seção aberta (default 0)
 * @property {FilterPanelTexts=} texts
 */

export class FilterPanel {
    /** @param {FilterPanelOptions=} options */
    constructor(options) {
        /** @type {FilterPanelOptions} */
        this.options = options || {};
        this._id = proximoId++;
        this._secaoAberta = this.options.defaultOpenSection != null ? this.options.defaultOpenSection : 0;
        this._valores = Object.assign({}, this.options.initialValues || {});
        this._containerEl = null;
        this._datePicker = null;
        this._debouncePesquisa = null;
        this._onClick = null;
        this._lookup = null;
    }

    /** Textos efetivos: default + `options.texts`. */
    get texts() {
        return Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._containerEl !== containerEl) {
            this._soltarListeners();
            this._containerEl = containerEl;
            this._wireEvents(containerEl);
        } else {
            // Re-mount no mesmo container (o host trocou as options, ex.: o
            // wrapper React): o que o usuario ja digitou vive so no DOM e
            // sumiria no innerHTML - captura antes, como o toggle de secao faz.
            this._capturarValores();
        }
        this._render();
    }

    /**
     * Valores atuais de TODOS os campos renderizados, lidos direto do DOM -
     * reflete digitacao em andamento, aplicada ou nao.
     * @returns {Object<string, *>}
     */
    getValues() {
        this._capturarValores();
        return Object.assign({}, this._valores);
    }

    /** Reseta todos os campos (inclusive os dois lados de um 'period'). */
    clear() {
        this._valores = {};
        this._render();
    }

    /** @param {number} index -1 fecha todas */
    openSection(index) {
        this._capturarValores();
        this._secaoAberta = index;
        this._render();
    }

    /**
     * Captura o que esta no DOM para servir de seed do proximo render. Le todo
     * `[data-field]`, o que inclui o input de descricao dos lookups (que
     * carrega `data-field="<field>Description"`).
     */
    _capturarValores() {
        if (!this._containerEl) {
            return;
        }
        const valores = {};
        this._containerEl.querySelectorAll('[data-field]').forEach((el) => {
            // Descricao com autocomplete: vale a gravada, nao o texto em digitacao.
            valores[el.getAttribute('data-field')] = el.hasAttribute('data-lookup-suggest') ? el.defaultValue : el.value;
        });
        this._valores = valores;
    }

    /* --------------------------------------------------------------- render */

    _render() {
        if (!this._containerEl) {
            return;
        }
        this._containerEl.innerHTML = this._renderHTML();

        // Os dois sao idempotentes e precisam rodar depois do innerHTML.
        CustomSelect(this._containerEl);
        this._wireDatePickers(this._containerEl);
        this._wireLookups(this._containerEl);
    }

    /** Autocomplete dos lookups (ver internal/lookup-autocomplete.js). */
    _wireLookups(containerEl) {
        if (!this._lookup && !containerEl.querySelector('[data-lookup-suggest]')) {
            return;
        }
        if (!this._lookup) {
            this._lookup = new LookupAutocomplete({
                getSearch: (field) => {
                    const campo = this._campoPorCodigo(field);
                    return campo && typeof campo.search === 'function'
                        ? (term, ctx) => campo.search(term, ctx) : null;
                },
                onPick: (field, item) => {
                    this._valores[field] = item ? item.code : '';
                    this._valores[field + 'Description'] = item ? item.description : '';
                },
                onOpenLookup: (field, term) => this._abrirPesquisa(field, term),
                suggestOptions: () => this.options.suggestOptions
            });
        }
        this._lookup.refresh(containerEl);
    }

    _renderHTML() {
        const secoes = this.options.sections || [];
        const rodape = this._renderRodape();

        return '' +
            '<div class="dk-filter-panel">' +
                '<button type="button" class="dk-filter-panel-apply" data-action="apply">'
                    + escapeHtml(this.texts.apply) + '</button>' +
                '<div class="dk-filter-panel-body dk-scrollbar">' +
                    secoes.map((s, i) => this._renderSecao(s, i)).join('') +
                '</div>' +
                (rodape ? '<div class="dk-filter-panel-footer">' + rodape + '</div>' : '') +
            '</div>';
    }

    _renderSecao(secao, indice) {
        const recolhida = this._secaoAberta !== indice;
        return '' +
            '<div class="dk-filter-panel-section'
                + (recolhida ? ' dk-filter-panel-section--collapsed' : '') + '">' +
                '<button type="button" class="dk-filter-panel-section-header" '
                    + 'data-section="' + indice + '" aria-expanded="' + (!recolhida) + '">' +
                    '<span class="dk-filter-panel-section-title">'
                        + escapeHtml(secao.title || '') + '</span>' +
                    '<span class="dk-filter-panel-section-chevron" aria-hidden="true">'
                        + iconSvg('chevron-down') + '</span>' +
                '</button>' +
                '<div class="dk-filter-panel-section-body">' +
                    (secao.fields || []).map((c) => this._renderCampo(c)).join('') +
                '</div>' +
            '</div>';
    }

    _renderRodape() {
        const botoes = this.options.footerButtons || [];
        if (!botoes.length) {
            return '';
        }
        return botoes.map((botao, indice) =>
            '<button type="button" class="dk-filter-panel-footer-btn" data-footer="' + indice + '">'
            + (botao.icon ? iconSvg(botao.icon) : '')
            + '<span>' + escapeHtml(botao.label || '') + '</span>'
            + '</button>'
        ).join('');
    }

    _renderCampo(campo) {
        if ((campo.type || 'text') === 'period') {
            // Dois campos de data independentes: cada um carrega o proprio
            // data-field, entao getValues() os le sem tratamento especial.
            const t = this.texts;
            return '' +
                '<div class="dk-filter-panel-field dk-filter-panel-field--period">' +
                    this._renderCampoData(campo.field + 'Start', t.periodStart, campo.required) +
                    this._renderCampoData(campo.field + 'End', t.periodEnd, campo.required) +
                '</div>';
        }
        return '<div class="dk-filter-panel-field">' + this._renderCampoSimples(campo) + '</div>';
    }

    _renderLabel(label, obrigatorio) {
        return '<label class="dk-form-label">' + escapeHtml(label || '')
            + (obrigatorio ? ' <span class="dk-filter-panel-required">*</span>' : '')
            + '</label>';
    }

    _renderCampoSimples(campo) {
        const tipo = campo.type || 'text';
        const valor = this._valores[campo.field];
        const cod = escapeAttr(campo.field);
        const label = this._renderLabel(campo.label, campo.required);
        const t = this.texts;

        if (tipo === 'list') {
            const opcoes = '<option value="">' + escapeHtml(t.all) + '</option>'
                + (campo.options || []).map((opcao) => {
                    const ov = opcao.value;
                    const od = opcao.label;
                    const sel = String(ov) === String(valor) ? ' selected' : '';
                    return '<option value="' + escapeAttr(ov) + '"' + sel + '>'
                        + escapeHtml(od != null ? od : ov) + '</option>';
                }).join('');
            return label + '<select class="dk-form-input" data-field="' + cod + '">' + opcoes + '</select>';
        }

        if (tipo === 'number') {
            return label + '<input type="number" class="dk-form-input" data-field="' + cod + '" '
                + 'value="' + escapeAttr(valor) + '">';
        }

        if (tipo === 'date') {
            return label + this._htmlCampoData(campo.field, valor);
        }

        if (tipo === 'lookup') {
            const desc = this._valores[campo.field + 'Description'];
            const sugere = typeof campo.search === 'function' && this.options.autocomplete !== false
                && campo.autocomplete !== false;
            const descricao = sugere
                ? '<div class="dk-lookup-desc">'
                    + '<input type="text" class="dk-form-input dk-filter-panel-lookup-description" '
                        + 'placeholder="' + escapeAttr(t.typeToSearch) + '" '
                        + 'data-field="' + cod + 'Description" data-lookup-suggest="' + cod + '" '
                        + 'value="' + escapeAttr(desc) + '">'
                    + '<button type="button" class="dk-lookup-clear" data-lookup-clear="' + cod + '" '
                        + 'tabindex="-1" aria-label="' + escapeAttr(t.clear) + '">' + iconSvg('x') + '</button>'
                + '</div>'
                // data-field no input de descricao: e o que faz a descricao
                // sobreviver a um re-render interno (bug da origem).
                : '<input type="text" class="dk-form-input dk-filter-panel-lookup-description" readonly '
                    + 'placeholder="' + escapeAttr(t.descriptionPlaceholder) + '" '
                    + 'data-field="' + cod + 'Description" '
                    + 'value="' + escapeAttr(desc) + '" tabindex="-1">';
            return label +
                '<div class="dk-filter-panel-lookup"' + (sugere ? ' data-lookup-wrap="' + cod + '"' : '') + '>' +
                    '<div class="dk-filter-panel-lookup-code">' +
                        '<button type="button" class="dk-filter-panel-lookup-btn" '
                            + 'data-lookup="' + cod + '" data-dk-tooltip="' + escapeAttr(t.search) + '" '
                            + 'aria-label="' + escapeAttr(t.search) + '">' + iconSvg('search') + '</button>' +
                        '<input type="text" class="dk-form-input" placeholder="' + escapeAttr(t.codePlaceholder) + '" '
                            + 'data-field="' + cod + '" value="' + escapeAttr(valor) + '"'
                            + (sugere ? ' data-lookup-code="' + cod + '"' : '') + '>' +
                    '</div>' +
                    descricao +
                '</div>';
        }

        return label + '<input type="text" class="dk-form-input" data-field="' + cod + '" '
            + 'value="' + escapeAttr(valor) + '">';
    }

    _renderCampoData(field, label, obrigatorio) {
        return '<div class="dk-filter-panel-date-field">'
            + this._renderLabel(label, obrigatorio)
            + this._htmlCampoData(field, this._valores[field])
            + '</div>';
    }

    _htmlCampoData(field, valor) {
        const t = this.texts;
        const inputId = 'dk-fl-' + this._id + '-' + field;
        return '<div class="dk-input-cal-wrap" data-date-input="' + escapeAttr(inputId) + '">'
            + '<input type="text" id="' + escapeAttr(inputId) + '" placeholder="' + escapeAttr(t.datePlaceholder) + '" '
                + 'data-field="' + escapeAttr(field) + '" value="' + escapeAttr(valor) + '">'
            + '<button type="button" class="dk-btn-cal" tabindex="-1" aria-label="' + escapeAttr(t.openCalendar) + '">'
                + iconSvg('calendar') + '</button>'
            + '</div>';
    }

    /* -------------------------------------------------------------- eventos */

    /**
     * UM listener no container, que sobrevive ao innerHTML ser refeito a cada
     * toggle de secao.
     */
    _wireEvents(containerEl) {
        this._onClick = (ev) => {
            const header = ev.target.closest('[data-section]');
            if (header) {
                const indice = Number(header.getAttribute('data-section'));
                this.openSection(this._secaoAberta === indice ? -1 : indice);
                return;
            }

            const lupa = ev.target.closest('[data-lookup]');
            if (lupa) {
                this._abrirPesquisa(lupa.getAttribute('data-lookup'));
                return;
            }

            const rodape = ev.target.closest('[data-footer]');
            if (rodape) {
                const cfg = (this.options.footerButtons || [])[Number(rodape.getAttribute('data-footer'))];
                if (cfg && typeof cfg.onClick === 'function') {
                    cfg.onClick();
                }
                return;
            }

            if (ev.target.closest('[data-action="apply"]')) {
                if (typeof this.options.onApply === 'function') {
                    this.options.onApply(this.getValues());
                }
            }
        };
        containerEl.addEventListener('click', this._onClick);
    }

    _wireDatePickers(containerEl) {
        if (!this._datePicker) {
            this._datePicker = new DatePicker();
        }
        containerEl.querySelectorAll('[data-date-input]').forEach((wrap) => {
            this._datePicker.attachTo(wrap.getAttribute('data-date-input'), 'date');
        });
    }

    /** @returns {FilterPanelField|null} */
    _campoPorCodigo(field) {
        let encontrado = null;
        (this.options.sections || []).forEach((secao) => {
            (secao.fields || []).forEach((campo) => {
                if (campo.field === field) {
                    encontrado = campo;
                }
            });
        });
        return encontrado;
    }

    /**
     * Abre o modal compartilhado (`options.searchModal`) chamando
     * `field.search(term)`.
     */
    _abrirPesquisa(field, term) {
        const campo = this._campoPorCodigo(field);
        const modal = this.options.searchModal;
        if (!campo || typeof campo.search !== 'function' || !modal) {
            return;
        }

        const mapear = (resultado) => {
            const lista = Array.isArray(resultado) ? resultado : ((resultado && resultado.items) || []);
            return lista.map((p) => ({
                code: p.code != null ? p.code : '',
                description: p.description || '',
                hiddenId: p.hiddenId,
                values: p.values
            }));
        };

        const aoPesquisar = (termo) => {
            clearTimeout(this._debouncePesquisa);
            this._debouncePesquisa = setTimeout(() => {
                Promise.resolve(campo.search(termo))
                    .then((resultado) => modal.renderData(mapear(resultado)));
            }, DEBOUNCE_PESQUISA_MS);
        };

        const onSelect = ({code, description}) => {
            this._capturarValores();
            this._valores[field] = code;
            this._valores[field + 'Description'] = description;
            this._render();
        };

        const t = this.texts;
        const inicial = term == null ? '' : String(term);
        const titulo = campo.label ? t.searchTitle + ': ' + campo.label : t.searchTitle;
        const cards = searchCardsOf(campo, campo);
        if (cards) {
            // Cartoes: o modal faz a primeira busca (com os campos escolhidos).
            modal.open({
                title: titulo,
                term: inicial,
                context: field,
                fields: cards.fields,
                loadFields: cards.loadFields,
                maxDisplayFields: cards.maxDisplayFields,
                storeKey: cards.storeKey,
                store: this.options.searchStore,
                searchOnOpen: true,
                onSearch: (termo, busca) => Promise.resolve(campo.search(termo, {fields: busca.fields})).then(mapear),
                onSelect
            });
            return Promise.resolve();
        }
        return Promise.resolve(campo.search(inicial)).then((resultado) => {
            modal.open({
                title: campo.label ? t.searchTitle + ': ' + campo.label : t.searchTitle,
                items: mapear(resultado),
                term: inicial,
                context: field,
                onSearch: aoPesquisar,
                onSelect
            });
        });
    }

    _soltarListeners() {
        if (this._containerEl && this._onClick) {
            this._containerEl.removeEventListener('click', this._onClick);
        }
        this._onClick = null;
    }

    /** Solta listeners, date picker e debounce pendente. */
    destroy() {
        clearTimeout(this._debouncePesquisa);
        this._debouncePesquisa = null;
        this._soltarListeners();
        if (this._lookup) {
            this._lookup.destroy();
            this._lookup = null;
        }
        if (this._datePicker) {
            this._datePicker.destroy();
            this._datePicker = null;
        }
        this._containerEl = null;
    }
}

FilterPanel.DEFAULT_TEXTS = DEFAULT_TEXTS;

export default FilterPanel;
