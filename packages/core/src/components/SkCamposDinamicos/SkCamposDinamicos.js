/**
 * SkCamposDinamicos.js
 * ----------------------------------------------------------------------------
 * Builder de HTML + wiring para grupos de campos dinamicos: um widget por tipo
 * de campo (texto, lookup, data, lista, decimal, textarea), montado a partir de
 * uma configuracao que normalmente vem do dicionario de dados.
 *
 *   const campos = new SkCamposDinamicos({
 *       grupos: [{titulo: 'Identificação', campos: [
 *           {nomeCampo: 'NUMOS', rotulo: 'Número', tipo: 'INTEIRO', somenteLeitura: true},
 *           {nomeCampo: 'CODMAP', rotulo: 'Equipamento', tipo: 'PESQUISA'}
 *       ]}],
 *       dados,                       // mutado no lugar a cada alteracao
 *       camposComLupa: ['CODMAP'],
 *       onCampoAlterado: (nome, valor) => marcarSujo(),
 *       aoAbrirLupa: (nome) => abrirPesquisa(nome)
 *   });
 *   campos.mount(document.getElementById('cabecalho'));
 *
 * Tipos reconhecidos: `PESQUISA` (ou `campo.pesquisa: true`), `LISTA`, `DATA`,
 * `DATA_HORA`, `HORA`, `INTEIRO`, `FLOAT`/`DECIMAL`, `CLOB`/`CAIXA_TEXTO`, e
 * texto como default.
 *
 * Portado de components/SkCamposDinamicos/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #3 RESOLVIDA. As 7 classes que o JS usava mas que eram definidas
 *     no CSS da TELA (`.campo-grupo`, `.campo-grupo-campos`,
 *     `.campo-grupo-titulo`, `.campo-widget`, `.mms-lookup-cod-lupa`,
 *     `.mms-lookup-desc`, `.mms-lookup-desc-wrap`) viraram
 *     `.sk-campos-dinamicos-*` com CSS proprio. Era o ultimo componente do
 *     core preso a essa amarra;
 *   - AMARRA #4: `<ion-icon>` -> icone inline; o `style=` inline gigante do
 *     textarea virou classe;
 *   - de objeto de funcoes soltas (`SkCamposDinamicos.montar(...)` +
 *     `.wire(container, dados, opts)`) para CLASSE com `options` +
 *     `mount(el)`, igual aos demais. `montar()` e `wire()` seguem exportadas
 *     como funcoes puras para quem ja monta o HTML por fora;
 *   - `window.SkCustomSelect(container)` no fim do wire virou import;
 *   - VOCABULARIO DA TELA SAIU. O mapa fixo `DESC_POR_CAMPO_PESQUISA`
 *     (CODMAP -> DESCRMAP, CODCHECK -> DESCRCHECK...) e o
 *     `PLACEHOLDER_SOMENTE_LEITURA` (NUMOS -> 'Gerado automaticamente ao
 *     salvar') eram nomes de campo da tela de Ordem de Servico dentro de um
 *     componente generico. Viraram `options.descricaoPorCampo` e
 *     `options.placeholders`, com o default derivando a descricao pela
 *     convencao `COD<X>` -> `DESCR<X>` - que e a regra que o mapa fixo
 *     codificava item a item;
 *   - o id do input de data era `'os_data_' + nome` ("os" de Ordem de
 *     Servico, fixo). Virou `options.prefixoId`, default `sk-campo-`;
 *   - o date picker e ligado pelo proprio componente. Na origem o HTML saia
 *     com `.input-cal-wrap` e `.btn-cal` e quem tinha de lembrar de chamar o
 *     `SkDatePicker` era a tela;
 *   - eventos por delegacao no container, ligados uma vez;
 *   - `escapeHtml`/`escapeAttr` no lugar do `escaparAttr` local, que nao
 *     escapava `>` nem `'` - e o `<textarea>` usava a versao de atributo para
 *     conteudo de TEXTO, deixando passar `</textarea>`.
 */
import './SkCamposDinamicos.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';
import {SkCustomSelect} from '../SkCustomSelect/SkCustomSelect.js';
import {SkDatePicker} from '../SkDatePicker/SkDatePicker.js';

const PREFIXO_ID_PADRAO = 'sk-campo-';

/**
 * Convencao do dicionario: o campo de codigo `COD<X>` tem a descricao
 * enriquecida em `DESCR<X>`. Substitui o mapa fixo da origem, que listava
 * CODMAP/CODCHECK/CODPLN/CODUSUTEC/CODPARCTERC um a um - todos seguindo
 * exatamente esta regra.
 *
 * @param {string} nomeCampo
 * @returns {string|null}
 */
export function campoDescricaoPadrao(nomeCampo) {
    const nome = String(nomeCampo || '');
    return /^COD./.test(nome) ? 'DESCR' + nome.slice(3) : null;
}

/**
 * dd/mm/aaaa (+ hh:mm) a partir de qualquer coisa que `new Date()` entenda -
 * inclui o formato padrao do Gson para o valor cru que chega do backend sem
 * adapter ("Nov 12, 2026 8:08:42 AM"). Valor que nao parseia volta como veio,
 * em vez de virar "Invalid Date" na tela.
 *
 * @param {*} valor
 * @param {boolean=} comHora
 * @returns {string}
 */
export function formatarDataExibicao(valor, comHora) {
    if (valor == null || valor === '') {
        return '';
    }
    const data = new Date(valor);
    if (isNaN(data.getTime())) {
        return String(valor);
    }
    const p2 = (n) => String(n).padStart(2, '0');
    const base = p2(data.getDate()) + '/' + p2(data.getMonth() + 1) + '/' + data.getFullYear();
    return comHora ? base + ' ' + p2(data.getHours()) + ':' + p2(data.getMinutes()) : base;
}

/**
 * @typedef {Object} SkCampo
 * @property {string} nomeCampo chave no objeto de dados
 * @property {string=} rotulo (ou `descricao`/`label`)
 * @property {string=} tipo (ou `dataType`) PESQUISA, LISTA, DATA, DATA_HORA,
 *   HORA, INTEIRO, FLOAT, DECIMAL, CLOB, CAIXA_TEXTO
 * @property {boolean=} pesquisa equivale a tipo PESQUISA
 * @property {boolean=} obrigatorio só marca o rótulo com *; não valida
 * @property {boolean=} somenteLeitura
 * @property {Array<{valor, descricao}>=} opcoesCombo para tipo LISTA
 */

/**
 * @typedef {Object} SkCamposDinamicosOptions
 * @property {Array<{titulo?: string, campos: SkCampo[]}>=} grupos
 * @property {Object=} dados valores atuais; MUTADO no lugar a cada alteração
 * @property {string[]=} camposComLupa campos PESQUISA com busca de verdade
 * @property {string[]=} camposComHora campos DATA que exibem hora mesmo assim
 * @property {Object<string, string>|((nome: string) => string|null)=} descricaoPorCampo
 * @property {Object<string, string>=} placeholders por nome de campo
 * @property {string=} prefixoId default 'sk-campo-'
 * @property {string=} vazio texto quando não há grupos
 * @property {(nome: string, valor: *) => void=} onCampoAlterado
 * @property {(nome: string) => void=} aoAbrirLupa
 */

/* -------------------------------------------------------------------------
 * Funcoes puras de render
 * ---------------------------------------------------------------------- */

function resolverDescricao(nome, options) {
    const d = options.descricaoPorCampo;
    if (typeof d === 'function') {
        return d(nome);
    }
    if (d && typeof d === 'object') {
        return d[nome] || null;
    }
    return campoDescricaoPadrao(nome);
}

/**
 * HTML de um campo.
 * @param {SkCampo} campo
 * @param {Object} dados
 * @param {SkCamposDinamicosOptions=} opts
 * @returns {string}
 */
export function montarCampo(campo, dados, opts) {
    const o = opts || {};
    const nome = campo.nomeCampo;
    const nomeAttr = escapeAttr(nome);
    const rotulo = campo.rotulo || campo.descricao || campo.label || nome;
    const somenteLeitura = !!campo.somenteLeitura;
    const tipo = String(campo.tipo || campo.dataType || '').toUpperCase();
    const ehPesquisa = !!campo.pesquisa || tipo === 'PESQUISA';
    const valor = (dados || {})[nome];

    let corpo;

    if (ehPesquisa) {
        const campoDesc = resolverDescricao(nome, o);
        const desc = campoDesc ? (dados || {})[campoDesc] : null;
        // A lupa so fica funcional para os campos que o CONSUMIDOR declarou:
        // o componente nao sabe de endpoint nenhum, so decide se desenha o
        // botao habilitado e dispara o callback.
        const temLupa = !!(o.camposComLupa && o.camposComLupa.indexOf(nome) !== -1);
        const lupaAtiva = temLupa && !somenteLeitura;

        corpo = '<div class="sk-campos-dinamicos-lookup'
                + (somenteLeitura ? ' sk-campos-dinamicos-lookup--bloqueado' : '') + '">'
            + '<div class="sk-campos-dinamicos-lookup-cod">'
                + '<button type="button" class="sk-campos-dinamicos-lookup-lupa" '
                    + 'data-campo-lupa="' + nomeAttr + '"' + (lupaAtiva ? '' : ' disabled')
                    + ' aria-label="Pesquisar" data-sk-tooltip="'
                    + (temLupa ? 'Pesquisar' : 'Pesquisa por código não disponível neste campo') + '">'
                    + icone('search') + '</button>'
                + '<input type="text" class="sk-form-input" placeholder="Cód." '
                    + 'data-campo="' + nomeAttr + '" value="' + escapeAttr(valor) + '"'
                    + (somenteLeitura ? ' readonly' : '') + '>'
            + '</div>'
            // data-campo tambem na descricao: e o que a faz sobreviver a um
            // re-render (mesmo cuidado do SkFiltroLateral).
            + '<input type="text" class="sk-form-input sk-campos-dinamicos-lookup-desc" readonly '
                + 'placeholder="(sem descrição)" value="' + escapeAttr(desc) + '"'
                + (campoDesc ? ' data-campo="' + escapeAttr(campoDesc) + '"' : '') + ' tabindex="-1">'
            + '</div>';

    } else if (tipo === 'LISTA') {
        const opcoes = '<option value="">Selecione...</option>'
            + (campo.opcoesCombo || campo.opcoes || []).map((op) => {
                const ov = op.valor != null ? op.valor : op.value;
                const od = op.descricao != null ? op.descricao : op.label;
                return '<option value="' + escapeAttr(ov) + '"'
                    + (ov === valor ? ' selected' : '') + '>'
                    + escapeHtml(od || ov) + '</option>';
            }).join('');
        corpo = '<select class="sk-form-input" data-campo="' + nomeAttr + '"'
            + (somenteLeitura ? ' disabled' : '') + '>' + opcoes + '</select>';

    } else if (tipo === 'DATA' || tipo === 'DATA_HORA' || tipo === 'HORA') {
        // Campo DATA no dicionário que na prática guarda a hora (ex. a abertura
        // da OS) é declarado pelo host em camposComHora, não adivinhado aqui.
        const forcarHora = !!(o.camposComHora && o.camposComHora.indexOf(nome) !== -1);
        const comHora = tipo === 'DATA_HORA' || forcarHora;
        const placeholder = tipo === 'HORA' ? 'hh:mm' : (comHora ? 'dd/mm/aaaa hh:mm' : 'dd/mm/aaaa');
        const exibido = tipo === 'HORA' ? valor : formatarDataExibicao(valor, comHora);
        const id = (o.prefixoId || PREFIXO_ID_PADRAO) + nome;
        const tipoPicker = tipo === 'HORA' ? 'HORA' : (comHora ? 'DATA_HORA' : 'DATA');

        corpo = '<div class="sk-input-cal-wrap'
                + (somenteLeitura ? ' sk-campos-dinamicos-bloqueado' : '') + '" '
                + 'data-input-data="' + escapeAttr(id) + '" data-tipo-data="' + tipoPicker + '">'
            + '<input type="text" id="' + escapeAttr(id) + '" placeholder="' + placeholder + '" '
                + 'data-campo="' + nomeAttr + '" value="' + escapeAttr(exibido) + '"'
                + (somenteLeitura ? ' disabled' : '') + '>'
            + '<button type="button" class="sk-btn-cal" tabindex="-1"'
                + (somenteLeitura ? ' disabled' : '') + ' aria-label="Abrir calendário">'
                + icone(tipo === 'HORA' ? 'clock' : 'calendar') + '</button>'
            + '</div>';

    } else if (tipo === 'INTEIRO' || tipo === 'FLOAT' || tipo === 'DECIMAL') {
        const ph = (o.placeholders && o.placeholders[nome]) || '';
        corpo = '<input type="number" class="sk-form-input"'
            + (tipo !== 'INTEIRO' ? ' step="0.01"' : '')
            + ' placeholder="' + escapeAttr(ph) + '" data-campo="' + nomeAttr + '" '
            + 'value="' + escapeAttr(valor) + '"' + (somenteLeitura ? ' readonly' : '') + '>';

    } else if (tipo === 'CLOB' || tipo === 'CAIXA_TEXTO') {
        // Conteudo de <textarea> e TEXTO, nao atributo: escapeHtml. A origem
        // usava a funcao de atributo aqui, e `</textarea>` no valor fechava a
        // tag e derramava o resto como markup.
        corpo = '<textarea class="sk-form-input sk-campos-dinamicos-textarea" '
            + 'data-campo="' + nomeAttr + '"' + (somenteLeitura ? ' readonly' : '') + '>'
            + escapeHtml(valor == null ? '' : valor) + '</textarea>';

    } else {
        const ph = (o.placeholders && o.placeholders[nome]) || '';
        corpo = '<input type="text" class="sk-form-input" data-campo="' + nomeAttr + '" '
            + 'placeholder="' + escapeAttr(ph) + '" value="' + escapeAttr(valor) + '"'
            + (somenteLeitura ? ' readonly' : '') + '>';
    }

    return '<div class="sk-campos-dinamicos-campo" data-nome-campo="' + nomeAttr + '">'
        + '<label class="sk-form-label">' + escapeHtml(rotulo)
            + (campo.obrigatorio ? ' <span class="sk-campos-dinamicos-obrigatorio">*</span>' : '')
        + '</label>'
        + corpo
        + '</div>';
}

/**
 * HTML dos grupos inteiros.
 * @param {Array<{titulo?: string, campos: SkCampo[]}>} grupos
 * @param {Object=} dados
 * @param {SkCamposDinamicosOptions=} opts
 * @returns {string}
 */
export function montar(grupos, dados, opts) {
    const o = opts || {};
    if (!grupos || !grupos.length) {
        return '<p class="sk-campos-dinamicos-vazio">'
            + escapeHtml(o.vazio || 'Nenhum campo configurado nesta aba.') + '</p>';
    }
    return grupos.map((grupo) =>
        '<div class="sk-campos-dinamicos-grupo">'
        + (grupo.titulo
            ? '<div class="sk-campos-dinamicos-grupo-titulo">' + escapeHtml(grupo.titulo) + '</div>'
            : '')
        + '<div class="sk-campos-dinamicos-grupo-campos">'
            + (grupo.campos || []).map((c) => montarCampo(c, dados || {}, o)).join('')
        + '</div></div>'
    ).join('');
}

export class SkCamposDinamicos {
    /** @param {SkCamposDinamicosOptions=} options */
    constructor(options) {
        /** @type {SkCamposDinamicosOptions} */
        this.options = options || {};
        this._container = null;
        this._datePicker = null;
        this._onChange = null;
        this._onClick = null;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this._soltarListeners();
            this._container = containerEl;
            this._wireEvents(containerEl);
        }

        containerEl.innerHTML = montar(
            this.options.grupos,
            this.options.dados,
            this.options
        );

        // Os dois são idempotentes e precisam rodar depois do innerHTML.
        SkCustomSelect(containerEl);
        this._wireDatePickers(containerEl);
    }

    /**
     * Delegacao no container, ligada uma vez. A origem percorria
     * `[data-campo]` e `[data-campo-lupa]` dando addEventListener em cada, a
     * cada render.
     */
    _wireEvents(containerEl) {
        this._onChange = (ev) => {
            const el = ev.target.closest('[data-campo]');
            if (!el || el.readOnly || el.disabled) {
                return;
            }
            const nome = el.getAttribute('data-campo');
            if (this.options.dados) {
                this.options.dados[nome] = el.value;
            }
            if (typeof this.options.onCampoAlterado === 'function') {
                this.options.onCampoAlterado(nome, el.value);
            }
        };

        this._onClick = (ev) => {
            const lupa = ev.target.closest('[data-campo-lupa]');
            if (!lupa || lupa.disabled) {
                return;
            }
            if (typeof this.options.aoAbrirLupa === 'function') {
                this.options.aoAbrirLupa(lupa.getAttribute('data-campo-lupa'));
            }
        };

        containerEl.addEventListener('change', this._onChange);
        containerEl.addEventListener('click', this._onClick);
    }

    /**
     * Liga o calendario nos campos de data. Na origem o HTML saia com o
     * markup do picker mas quem precisava lembrar de instanciar o
     * SkDatePicker era a tela.
     */
    _wireDatePickers(containerEl) {
        const wraps = containerEl.querySelectorAll('[data-input-data]');
        if (!wraps.length) {
            return;
        }
        if (!this._datePicker) {
            this._datePicker = new SkDatePicker();
        }
        wraps.forEach((wrap) => {
            if (wrap.querySelector('input[disabled]')) {
                return;
            }
            this._datePicker.attachTo(
                wrap.getAttribute('data-input-data'),
                wrap.getAttribute('data-tipo-data') || 'DATA'
            );
        });
    }

    /**
     * Valores atuais lidos do DOM - inclusive digitacao ainda nao commitada
     * por `change`.
     * @returns {Object}
     */
    valores() {
        const valores = {};
        if (!this._container) {
            return valores;
        }
        this._container.querySelectorAll('[data-campo]').forEach((el) => {
            valores[el.getAttribute('data-campo')] = el.value;
        });
        return valores;
    }

    _soltarListeners() {
        if (this._container) {
            this._container.removeEventListener('change', this._onChange);
            this._container.removeEventListener('click', this._onClick);
        }
        this._onChange = null;
        this._onClick = null;
    }

    /** Solta listeners e o date picker. */
    destruir() {
        this._soltarListeners();
        if (this._datePicker) {
            this._datePicker.destruir();
            this._datePicker = null;
        }
        this._container = null;
    }
}

/**
 * Forma funcional, para quem ja monta o HTML por fora com `montar()`.
 *
 * @param {HTMLElement} container
 * @param {Object} dados mutado no lugar
 * @param {{onCampoAlterado?: Function, aoAbrirLupa?: Function}=} opts
 */
export function wire(container, dados, opts) {
    const o = opts || {};
    const instancia = new SkCamposDinamicos({
        dados,
        onCampoAlterado: o.onCampoAlterado,
        aoAbrirLupa: o.aoAbrirLupa
    });
    instancia._container = container;
    instancia._wireEvents(container);
    SkCustomSelect(container);
    return instancia;
}

export default SkCamposDinamicos;
