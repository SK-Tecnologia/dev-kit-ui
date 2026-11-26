/**
 * SkFiltroLateral.js
 * ----------------------------------------------------------------------------
 * Painel lateral colapsavel de "Filtros rapidos", dirigido por configuracao:
 * secoes x campos, com accordion de secao unica, "Aplicar" fixo no topo e
 * botoes de rodape fixos embaixo.
 *
 *   const filtros = new SkFiltroLateral({
 *       secoes: [{
 *           titulo: 'Período',
 *           campos: [
 *               {codCampo: 'dtAbertura', label: 'Abertura', tipo: 'periodo'},
 *               {codCampo: 'situacao', label: 'Situação', tipo: 'lista',
 *                opcoes: [{valor: 'A', descricao: 'Aberta'}]}
 *           ]
 *       }],
 *       onAplicar: (valores) => recarregar(valores)
 *   });
 *   filtros.mount(document.getElementById('aside'));
 *
 * Tipos de campo: `texto` (default), `numero`, `lista`, `data`, `periodo`
 * (dois campos de data, `<cod>Inicio` e `<cod>Fim`) e `pesquisa` (lookup
 * codigo + descricao com lupa).
 *
 * O componente NAO guarda o que esta sendo digitado a cada tecla - `valores()`
 * sempre LE o DOM atual via `[data-campo]`. O cache interno existe so para
 * SOBREVIVER a um re-render proprio (toggle de secao, limpar()): antes de
 * redesenhar, o que esta no DOM e capturado para servir de seed do proximo
 * render.
 *
 * Portado de components/SkFiltroLateral/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #1: `window.SkCustomSelect`, `window.SkDatePicker` e
 *     `window.SkSearchModal` viraram IMPORTS. O componente deixou de depender
 *     de a tela ter carregado os outros three scripts antes dele - e, com
 *     isso, o `if (window.SkDatePicker)` que silenciosamente deixava o campo
 *     de data sem calendario sumiu;
 *   - AMARRA #3: `.form-input`, `.form-label`, `.input-cal-wrap`, `.btn-cal` e
 *     a familia `.mms-lookup-*` (que moravam no CSS da TELA) viraram
 *     `.sk-form-input`/`.sk-form-label` do pacote e `.sk-filtro-lateral-lookup-*`
 *     deste componente;
 *   - AMARRA #4: os `<ion-icon>` viraram icones inline;
 *   - BUG CORRIGIDO: a descricao de um campo `pesquisa` era perdida a cada
 *     re-render interno. `_capturarValores()` so le `[data-campo]`, e o input
 *     de descricao nao tinha esse atributo - entao abrir a lupa de um campo
 *     (que re-renderiza) apagava a descricao ja escolhida nos OUTROS campos de
 *     pesquisa, deixando o codigo sem o rotulo ao lado. Agora o input de
 *     descricao carrega `data-campo="<cod>_DESC"` e sobrevive ao ciclo;
 *   - o `escaparAttr` local (que nao escapava `>` nem `'`) virou `escapeAttr`
 *     do core;
 *   - eventos por delegacao no container, ligados uma vez - antes era um
 *     `addEventListener` por botao, religado a cada `_render()`, e `_render()`
 *     roda a cada toggle de secao;
 *   - `destruir()` solta os listeners, o date picker e o debounce pendente.
 */
import './SkFiltroLateral.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';
import {SkCustomSelect} from '../SkCustomSelect/SkCustomSelect.js';
import {SkDatePicker} from '../SkDatePicker/SkDatePicker.js';

let proximoId = 1;

const DEBOUNCE_PESQUISA_MS = 300;

/**
 * @typedef {Object} SkFiltroLateralCampo
 * @property {string} codCampo chave no objeto de valores
 * @property {string=} label
 * @property {'texto'|'numero'|'lista'|'data'|'periodo'|'pesquisa'=} tipo
 * @property {Array<{valor: *, descricao: string}>=} opcoes para tipo 'lista'
 * @property {boolean=} obrigatorio só marca o rótulo com *; não valida
 * @property {(termo: string) => Promise<{itens: Array<{codigo, descricao}>}>=} pesquisarFn
 *   obrigatório no tipo 'pesquisa'
 */

/**
 * @typedef {Object} SkFiltroLateralOptions
 * @property {Array<{titulo: string, campos: SkFiltroLateralCampo[]}>=} secoes
 * @property {Object<string, *>=} valoresIniciais
 * @property {(valores: Object<string, *>) => void=} onAplicar só no clique em "Aplicar"
 * @property {Array<{label: string, icone?: string, onClick?: Function}>=} botoesRodape
 * @property {Object=} pesquisaLookup instância de SkSearchModal compartilhada
 *   com o resto da tela; obrigatória se houver campo tipo 'pesquisa'
 * @property {number=} secaoAberta índice da seção aberta (default 0)
 */

export class SkFiltroLateral {
    /** @param {SkFiltroLateralOptions=} options */
    constructor(options) {
        /** @type {SkFiltroLateralOptions} */
        this.options = options || {};
        this._id = proximoId++;
        this._secaoAberta = this.options.secaoAberta != null ? this.options.secaoAberta : 0;
        this._valores = Object.assign({}, this.options.valoresIniciais || {});
        this._containerEl = null;
        this._datePicker = null;
        this._debouncePesquisa = null;
        this._onClick = null;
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
        }
        this._render();
    }

    /**
     * Valores atuais de TODOS os campos renderizados, lidos direto do DOM -
     * reflete digitacao em andamento, aplicada ou nao.
     * @returns {Object<string, *>}
     */
    valores() {
        this._capturarValores();
        return Object.assign({}, this._valores);
    }

    /** Reseta todos os campos (inclusive os dois lados de um 'periodo'). */
    limpar() {
        this._valores = {};
        this._render();
    }

    /** @param {number} indice -1 fecha todas */
    abrirSecao(indice) {
        this._capturarValores();
        this._secaoAberta = indice;
        this._render();
    }

    /**
     * Captura o que esta no DOM para servir de seed do proximo render. Le todo
     * `[data-campo]`, o que inclui o input de descricao dos lookups (que
     * carrega `data-campo="<cod>_DESC"`).
     */
    _capturarValores() {
        if (!this._containerEl) {
            return;
        }
        const valores = {};
        this._containerEl.querySelectorAll('[data-campo]').forEach((el) => {
            valores[el.getAttribute('data-campo')] = el.value;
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
        SkCustomSelect(this._containerEl);
        this._wireDatePickers(this._containerEl);
    }

    _renderHTML() {
        const secoes = this.options.secoes || [];
        const rodape = this._renderRodape();

        return '' +
            '<div class="sk-filtro-lateral">' +
                '<button type="button" class="sk-filtro-lateral-aplicar" data-acao="aplicar">Aplicar</button>' +
                '<div class="sk-filtro-lateral-corpo sk-scrollbar">' +
                    secoes.map((s, i) => this._renderSecao(s, i)).join('') +
                '</div>' +
                (rodape ? '<div class="sk-filtro-lateral-rodape">' + rodape + '</div>' : '') +
            '</div>';
    }

    _renderSecao(secao, indice) {
        const recolhida = this._secaoAberta !== indice;
        return '' +
            '<div class="sk-filtro-lateral-secao'
                + (recolhida ? ' sk-filtro-lateral-secao--recolhida' : '') + '">' +
                '<button type="button" class="sk-filtro-lateral-secao-header" '
                    + 'data-secao="' + indice + '" aria-expanded="' + (!recolhida) + '">' +
                    '<span class="sk-filtro-lateral-secao-titulo">'
                        + escapeHtml(secao.titulo || '') + '</span>' +
                    '<span class="sk-filtro-lateral-secao-chevron" aria-hidden="true">'
                        + icone('chevron-down') + '</span>' +
                '</button>' +
                '<div class="sk-filtro-lateral-secao-corpo">' +
                    (secao.campos || []).map((c) => this._renderCampo(c)).join('') +
                '</div>' +
            '</div>';
    }

    _renderRodape() {
        const botoes = this.options.botoesRodape || [];
        if (!botoes.length) {
            return '';
        }
        return botoes.map((botao, indice) =>
            '<button type="button" class="sk-filtro-lateral-btn-rodape" data-rodape="' + indice + '">'
            + (botao.icone ? icone(botao.icone) : '')
            + '<span>' + escapeHtml(botao.label || '') + '</span>'
            + '</button>'
        ).join('');
    }

    _renderCampo(campo) {
        if ((campo.tipo || 'texto') === 'periodo') {
            // Dois campos de data independentes: cada um carrega o proprio
            // data-campo, entao valores() os le sem tratamento especial.
            return '' +
                '<div class="sk-filtro-lateral-campo sk-filtro-lateral-campo--periodo">' +
                    this._renderCampoData(campo.codCampo + 'Inicio', 'Dt. Inicial', campo.obrigatorio) +
                    this._renderCampoData(campo.codCampo + 'Fim', 'Dt. Final', campo.obrigatorio) +
                '</div>';
        }
        return '<div class="sk-filtro-lateral-campo">' + this._renderCampoSimples(campo) + '</div>';
    }

    _renderLabel(label, obrigatorio) {
        return '<label class="sk-form-label">' + escapeHtml(label || '')
            + (obrigatorio ? ' <span class="sk-filtro-lateral-obrigatorio">*</span>' : '')
            + '</label>';
    }

    _renderCampoSimples(campo) {
        const tipo = campo.tipo || 'texto';
        const valor = this._valores[campo.codCampo];
        const cod = escapeAttr(campo.codCampo);
        const label = this._renderLabel(campo.label, campo.obrigatorio);

        if (tipo === 'lista') {
            const opcoes = '<option value="">Todos</option>' + (campo.opcoes || []).map((opcao) => {
                const ov = opcao.valor != null ? opcao.valor : opcao.value;
                const od = opcao.descricao != null ? opcao.descricao : opcao.label;
                const sel = String(ov) === String(valor) ? ' selected' : '';
                return '<option value="' + escapeAttr(ov) + '"' + sel + '>'
                    + escapeHtml(od != null ? od : ov) + '</option>';
            }).join('');
            return label + '<select class="sk-form-input" data-campo="' + cod + '">' + opcoes + '</select>';
        }

        if (tipo === 'numero') {
            return label + '<input type="number" class="sk-form-input" data-campo="' + cod + '" '
                + 'value="' + escapeAttr(valor) + '">';
        }

        if (tipo === 'data') {
            return label + this._htmlCampoData(campo.codCampo, valor);
        }

        if (tipo === 'pesquisa') {
            const desc = this._valores[campo.codCampo + '_DESC'];
            return label +
                '<div class="sk-filtro-lateral-lookup">' +
                    '<div class="sk-filtro-lateral-lookup-cod">' +
                        '<button type="button" class="sk-filtro-lateral-lookup-lupa" '
                            + 'data-pesquisa="' + cod + '" data-sk-tooltip="Pesquisar" '
                            + 'aria-label="Pesquisar">' + icone('search') + '</button>' +
                        '<input type="text" class="sk-form-input" placeholder="Cód." '
                            + 'data-campo="' + cod + '" value="' + escapeAttr(valor) + '">' +
                    '</div>' +
                    // data-campo no input de descricao: e o que faz a descricao
                    // sobreviver a um re-render interno (bug da origem).
                    '<input type="text" class="sk-form-input sk-filtro-lateral-lookup-desc" readonly '
                        + 'placeholder="(todos)" data-campo="' + cod + '_DESC" '
                        + 'value="' + escapeAttr(desc) + '" tabindex="-1">' +
                '</div>';
        }

        return label + '<input type="text" class="sk-form-input" data-campo="' + cod + '" '
            + 'value="' + escapeAttr(valor) + '">';
    }

    _renderCampoData(codCampo, label, obrigatorio) {
        return '<div class="sk-filtro-lateral-campo-data">'
            + this._renderLabel(label, obrigatorio)
            + this._htmlCampoData(codCampo, this._valores[codCampo])
            + '</div>';
    }

    _htmlCampoData(codCampo, valor) {
        const inputId = 'sk-fl-' + this._id + '-' + codCampo;
        return '<div class="sk-input-cal-wrap" data-input-data="' + escapeAttr(inputId) + '">'
            + '<input type="text" id="' + escapeAttr(inputId) + '" placeholder="dd/mm/aaaa" '
                + 'data-campo="' + escapeAttr(codCampo) + '" value="' + escapeAttr(valor) + '">'
            + '<button type="button" class="sk-btn-cal" tabindex="-1" aria-label="Abrir calendário">'
                + icone('calendar') + '</button>'
            + '</div>';
    }

    /* -------------------------------------------------------------- eventos */

    /**
     * UM listener no container, que sobrevive ao innerHTML ser refeito a cada
     * toggle de secao.
     */
    _wireEvents(containerEl) {
        this._onClick = (ev) => {
            const header = ev.target.closest('[data-secao]');
            if (header) {
                const indice = Number(header.getAttribute('data-secao'));
                this.abrirSecao(this._secaoAberta === indice ? -1 : indice);
                return;
            }

            const lupa = ev.target.closest('[data-pesquisa]');
            if (lupa) {
                this._abrirPesquisa(lupa.getAttribute('data-pesquisa'));
                return;
            }

            const rodape = ev.target.closest('[data-rodape]');
            if (rodape) {
                const cfg = (this.options.botoesRodape || [])[Number(rodape.getAttribute('data-rodape'))];
                if (cfg && typeof cfg.onClick === 'function') {
                    cfg.onClick();
                }
                return;
            }

            if (ev.target.closest('[data-acao="aplicar"]')) {
                if (typeof this.options.onAplicar === 'function') {
                    this.options.onAplicar(this.valores());
                }
            }
        };
        containerEl.addEventListener('click', this._onClick);
    }

    _wireDatePickers(containerEl) {
        if (!this._datePicker) {
            this._datePicker = new SkDatePicker();
        }
        containerEl.querySelectorAll('[data-input-data]').forEach((wrap) => {
            this._datePicker.attachTo(wrap.getAttribute('data-input-data'), 'DATA');
        });
    }

    /** @returns {SkFiltroLateralCampo|null} */
    _campoPorCodigo(codCampo) {
        let encontrado = null;
        (this.options.secoes || []).forEach((secao) => {
            (secao.campos || []).forEach((campo) => {
                if (campo.codCampo === codCampo) {
                    encontrado = campo;
                }
            });
        });
        return encontrado;
    }

    /**
     * Abre o SkSearchModal compartilhado (`options.pesquisaLookup`) chamando
     * `campo.pesquisarFn(termo)`.
     */
    _abrirPesquisa(codCampo) {
        const campo = this._campoPorCodigo(codCampo);
        const modal = this.options.pesquisaLookup;
        if (!campo || typeof campo.pesquisarFn !== 'function' || !modal) {
            return;
        }

        const mapear = (corpo) => ((corpo && corpo.itens) || []).map((p) => ({
            cod: p.codigo != null ? p.codigo : '',
            desc: p.descricao || ''
        }));

        const aoPesquisar = (termo) => {
            clearTimeout(this._debouncePesquisa);
            this._debouncePesquisa = setTimeout(() => {
                Promise.resolve(campo.pesquisarFn(termo))
                    .then((corpo) => modal.renderData(mapear(corpo)));
            }, DEBOUNCE_PESQUISA_MS);
        };

        const onSelecionar = ({cod, desc}) => {
            this._capturarValores();
            this._valores[codCampo] = cod;
            this._valores[codCampo + '_DESC'] = desc;
            this._render();
        };

        return Promise.resolve(campo.pesquisarFn('')).then((corpo) => {
            modal.open({
                titulo: campo.label ? 'Pesquisa: ' + campo.label : 'Pesquisa',
                dados: mapear(corpo),
                contexto: codCampo,
                onPesquisar: aoPesquisar,
                onSelecionar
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
    destruir() {
        clearTimeout(this._debouncePesquisa);
        this._debouncePesquisa = null;
        this._soltarListeners();
        if (this._datePicker) {
            this._datePicker.destruir();
            this._datePicker = null;
        }
        this._containerEl = null;
    }
}

export default SkFiltroLateral;
