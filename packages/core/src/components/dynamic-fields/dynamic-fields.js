/**
 * dynamic-fields.js
 * ----------------------------------------------------------------------------
 * Builder de HTML + wiring para grupos de campos dinamicos: um widget por tipo
 * de campo (texto, lookup, data, lista, decimal, textarea), montado a partir de
 * uma configuracao que normalmente vem do dicionario de dados.
 *
 *   const campos = new DynamicFields({
 *       groups: [{title: 'Identificação', fields: [
 *           {field: 'number', label: 'Número', type: 'integer', readOnly: true},
 *           {field: 'equipment', label: 'Equipamento', type: 'lookup'}
 *       ]}],
 *       data,                        // mutado no lugar a cada alteracao
 *       lookupFields: ['equipment'],
 *       onFieldChange: (field, value) => marcarSujo(),
 *       onLookupOpen: (field) => abrirPesquisa(field)
 *   });
 *   campos.mount(document.getElementById('cabecalho'));
 *
 * Tipos (`field.type`): `text` (default), `lookup`, `list`, `date`,
 * `datetime`, `time`, `integer`, `decimal`, `textarea` e `boolean`
 * (checkbox; grava `trueValue`/`falseValue`, padrao true/false - para o
 * 'S'/'N' do dicionario, `trueValue: 'S', falseValue: 'N'` no campo ou em
 * `options.booleanValues`). Os tipos do
 * dicionario de dados (PESQUISA, LISTA, INTEIRO, FLOAT, CLOB...) NAO sao
 * reconhecidos aqui: traduzi-los e trabalho do adaptador do host.
 *
 * Portado de components/SkCamposDinamicos/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #3 RESOLVIDA. As 7 classes que o JS usava mas que eram definidas
 *     no CSS da TELA (`.campo-grupo`, `.campo-grupo-campos`,
 *     `.campo-grupo-titulo`, `.campo-widget`, `.mms-lookup-cod-lupa`,
 *     `.mms-lookup-desc`, `.mms-lookup-desc-wrap`) viraram
 *     `.dk-dynamic-fields-*` com CSS proprio. Era o ultimo componente do
 *     core preso a essa amarra;
 *   - AMARRA #4: `<ion-icon>` -> iconSvg inline; o `style=` inline gigante do
 *     textarea virou classe;
 *   - de objeto de funcoes soltas (`DynamicFields.montar(...)` +
 *     `.wire(container, dados, opts)`) para CLASSE com `options` +
 *     `mount(el)`, igual aos demais. `renderFields()` e `wire()` seguem exportadas
 *     como funcoes puras para quem ja monta o HTML por fora;
 *   - `window.CustomSelect(container)` no fim do wire virou import;
 *   - VOCABULARIO DA TELA SAIU. O mapa fixo `DESC_POR_CAMPO_PESQUISA`
 *     (CODMAP -> DESCRMAP, CODCHECK -> DESCRCHECK...) e o
 *     `PLACEHOLDER_SOMENTE_LEITURA` (NUMOS -> 'Gerado automaticamente ao
 *     salvar') eram nomes de campo da tela de Ordem de Servico dentro de um
 *     componente generico. Viraram `options.descriptionField` e
 *     `options.placeholders`. O default deriva `<field>Description`; a
 *     convencao do dicionario (`COD<X>` -> `DESCR<X>`) passa a ser uma funcao
 *     que o adaptador do host entrega em `descriptionField`;
 *   - o id do input de data era `'os_data_' + nome` ("os" de Ordem de
 *     Servico, fixo). Virou `options.idPrefix`, default `dk-field-`;
 *   - o date picker e ligado pelo proprio componente. Na origem o HTML saia
 *     com `.input-cal-wrap` e `.btn-cal` e quem tinha de lembrar de chamar o
 *     `DatePicker` era a tela;
 *   - eventos por delegacao no container, ligados uma vez;
 *   - `escapeHtml`/`escapeAttr` no lugar do `escaparAttr` local, que nao
 *     escapava `>` nem `'` - e o `<textarea>` usava a versao de atributo para
 *     conteudo de TEXTO, deixando passar `</textarea>`;
 *   - API em ingles (CONVENCOES.md): `groups`/`fields`/`field`/`label`/
 *     `type`/`required`/`readOnly`/`options`/`data`/`lookupFields`/
 *     `idPrefix`/`emptyText`/`texts`; callbacks `onFieldChange`/
 *     `onLookupOpen`; `getValues()`/`destroy()`; exports `renderField`,
 *     `renderFields`, `wire`, `defaultDescriptionField`, `formatDisplayDate`.
 *     Saiu `camposComHora` (campo "DATA" que guarda hora): o host declara
 *     `type: 'datetime'`.
 */
import './dynamic-fields.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {CustomSelect} from '../custom-select/custom-select.js';
import {DatePicker} from '../date-picker/date-picker.js';
import {LookupAutocomplete} from '../../internal/lookup-autocomplete.js';

const DEFAULT_ID_PREFIX = 'dk-field-';

/** @type {Required<DynamicFieldsTexts>} */
const DEFAULT_TEXTS = {
    empty: 'Nenhum campo configurado nesta aba.',
    search: 'Pesquisar',
    searchUnavailable: 'Pesquisa por código não disponível neste campo',
    codePlaceholder: 'Cód.',
    descriptionPlaceholder: '(sem descrição)',
    typeToSearch: 'Digite para pesquisar...',
    clear: 'Limpar',
    selectPlaceholder: 'Selecione...',
    openCalendar: 'Abrir calendário',
    datePlaceholder: 'dd/mm/aaaa',
    datetimePlaceholder: 'dd/mm/aaaa hh:mm',
    timePlaceholder: 'hh:mm'
};

/**
 * Campo que guarda a descricao de um lookup, por padrao: `<field>Description`.
 * Convencoes de dominio (ex.: `COD<X>` -> `DESCR<X>` do dicionario do ERP)
 * entram por `options.descriptionField`.
 *
 * @param {string} field
 * @returns {string|null}
 */
export function defaultDescriptionField(field) {
    const nome = String(field == null ? '' : field);
    return nome ? nome + 'Description' : null;
}

const MESES_GSON = {jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12};

const RE_BR = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;
const RE_ISO = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const RE_GSON = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4}),? (\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/;

function dataValida(y, m, d) {
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/**
 * Le as partes de uma data em formato conhecido, sem `new Date(string)` (que
 * le dd/mm como mm/dd e 'aaaa-mm-dd' como UTC - um dia antes no Brasil).
 * @returns {{y: number, m: number, d: number, h: number, mi: number}|null}
 */
function partesData(value) {
    if (value instanceof Date || typeof value === 'number') {
        const dt = value instanceof Date ? value : new Date(value);
        if (isNaN(dt.getTime())) {
            return null;
        }
        return {y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate(), h: dt.getHours(), mi: dt.getMinutes()};
    }
    const s = String(value).trim();
    let r;
    if ((r = RE_BR.exec(s))) {
        const p = {y: +r[3], m: +r[2], d: +r[1], h: +(r[4] || 0), mi: +(r[5] || 0)};
        return dataValida(p.y, p.m, p.d) && p.h < 24 && p.mi < 60 ? p : null;
    }
    if ((r = RE_ISO.exec(s))) {
        const p = {y: +r[1], m: +r[2], d: +r[3], h: +(r[4] || 0), mi: +(r[5] || 0)};
        if (!dataValida(p.y, p.m, p.d) || p.h > 23 || p.mi > 59) {
            return null;
        }
        if (r[7]) {
            // Instante com fuso explicito: converte para o horario local.
            let offMin = 0;
            if (r[7] !== 'Z') {
                const sinal = r[7][0] === '-' ? -1 : 1;
                const hhmm = r[7].slice(1).replace(':', '');
                offMin = sinal * (+hhmm.slice(0, 2) * 60 + +hhmm.slice(2, 4));
            }
            const ms = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, +(r[6] || 0)) - offMin * 60000;
            return partesData(new Date(ms));
        }
        return p;
    }
    if ((r = RE_GSON.exec(s))) {
        const m = MESES_GSON[r[1].toLowerCase()];
        let h = +r[4];
        if (r[7]) {
            const pm = r[7].toLowerCase() === 'pm';
            h = (h % 12) + (pm ? 12 : 0);
        }
        const p = {y: +r[3], m, d: +r[2], h, mi: +r[5]};
        return m && dataValida(p.y, p.m, p.d) && p.h < 24 && p.mi < 60 ? p : null;
    }
    return null;
}

/**
 * dd/mm/aaaa (+ hh:mm) a partir dos formatos aceitos, lidos explicitamente
 * (sem `new Date(string)`):
 *   - `dd/mm/aaaa` e `dd/mm/aaaa hh:mm[:ss]` (ja no formato de exibicao);
 *   - ISO `aaaa-mm-dd`, `aaaa-mm-ddThh:mm[:ss[.sss]]` - lido como horario
 *     LOCAL; so com fuso explicito (`Z`, `-03:00`) e convertido;
 *   - formato padrao do Gson sem adapter (`Nov 12, 2026 8:08:42 AM`);
 *   - `Date` e timestamp numerico.
 * Valor que nao parseia volta como veio, em vez de virar "Invalid Date".
 *
 * @param {*} value
 * @param {boolean=} withTime
 * @returns {string}
 */
export function formatDisplayDate(value, withTime) {
    if (value == null || value === '') {
        return '';
    }
    const p = partesData(value);
    if (!p) {
        return String(value);
    }
    const p2 = (n) => String(n).padStart(2, '0');
    const base = p2(p.d) + '/' + p2(p.m) + '/' + p.y;
    return withTime ? base + ' ' + p2(p.h) + ':' + p2(p.mi) : base;
}

/**
 * @typedef {'text'|'lookup'|'list'|'date'|'datetime'|'time'|'integer'|'decimal'|'textarea'|'boolean'} DynamicFieldType
 */

/**
 * @typedef {Object} DynamicField
 * @property {string} field chave no objeto de dados
 * @property {string=} label default: o proprio `field`
 * @property {DynamicFieldType=} type default 'text'
 * @property {boolean=} required só marca o rótulo com *; não valida
 * @property {boolean=} readOnly
 * @property {Array<{value: *, label?: string}>=} options para type 'list'
 * @property {*=} trueValue type 'boolean': valor gravado marcado (default
 *   `options.booleanValues.trueValue`, senao `true`)
 * @property {*=} falseValue type 'boolean': valor gravado desmarcado
 *   (default `options.booleanValues.falseValue`, senao `false`)
 */

/**
 * @typedef {Object} DynamicFieldsTexts
 * @property {string=} empty texto quando não há grupos
 * @property {string=} search tooltip/aria-label da lupa
 * @property {string=} searchUnavailable tooltip da lupa fora de `lookupFields`
 * @property {string=} codePlaceholder
 * @property {string=} descriptionPlaceholder
 * @property {string=} typeToSearch placeholder da descricao com autocomplete
 * @property {string=} clear aria-label do botao de limpar do lookup
 * @property {string=} selectPlaceholder primeira opcao das listas
 * @property {string=} openCalendar aria-label do botao do calendario
 * @property {string=} datePlaceholder
 * @property {string=} datetimePlaceholder
 * @property {string=} timePlaceholder
 */

/**
 * @typedef {Object} DynamicFieldsOptions
 * @property {Array<{title?: string, fields: DynamicField[]}>=} groups
 * @property {Object=} data valores atuais; MUTADO no lugar a cada alteração
 * @property {string[]=} lookupFields campos 'lookup' com busca de verdade
 * @property {Object<string, string>|((field: string) => string|null)=} descriptionField
 *   onde fica a descricao de cada lookup (default `<field>Description`)
 * @property {Object<string, string>=} placeholders por campo
 * @property {string=} idPrefix default 'dk-field-'
 * @property {string=} emptyText texto quando não há grupos (atalho de texts.empty)
 * @property {DynamicFieldsTexts=} texts
 * @property {{trueValue?: *, falseValue?: *}=} booleanValues padrao dos
 *   campos 'boolean' que nao declaram os proprios (ex.: `{trueValue: 'S',
 *   falseValue: 'N'}`)
 * @property {Object<string, Function>|((field: string) => Function|null)=} lookupSearch
 *   busca de cada lookup para o AUTOCOMPLETE: `(term, {limit, isCurrent}) =>
 *   Item[] | {items} | Promise`. Campo em `lookupFields` com busca aqui ganha
 *   descricao editavel com sugestoes (LookupSuggest), botao limpar e
 *   resolucao do codigo digitado.
 * @property {boolean=} autocomplete false desliga o autocomplete de todos
 *   os campos (default true); por campo, `field.autocomplete: false`
 * @property {boolean=} resolveCode codigo digitado busca a descricao e, sem
 *   registro unico, abre a lupa filtrada (default true)
 * @property {Object=} suggestOptions repasse ao LookupSuggest (`minChars`,
 *   `debounceMs`, `limit`, `emptyText`...)
 * @property {(message: string) => void=} onLookupError falha da busca do
 *   autocomplete ao resolver um codigo digitado
 * @property {(field: string, value: *) => void=} onFieldChange
 * @property {(field: string, extra: {term?: string}) => void=} onLookupOpen
 *   lupa clicada (`extra` vazio) ou codigo digitado sem registro unico
 *   (`extra.term` = o codigo)
 */

/* -------------------------------------------------------------------------
 * Funcoes puras de render
 * ---------------------------------------------------------------------- */

function resolverDescricao(nome, options) {
    const d = options.descriptionField;
    if (typeof d === 'function') {
        return d(nome);
    }
    if (d && typeof d === 'object') {
        return d[nome] || null;
    }
    return defaultDescriptionField(nome);
}

/** Busca do autocomplete de um campo, ou null. */
function buscaDoCampo(nome, options) {
    const b = options && options.lookupSearch;
    const fn = typeof b === 'function' ? b(nome) : (b && b[nome]);
    return typeof fn === 'function' ? fn : null;
}

function textos(options) {
    return Object.assign({}, DEFAULT_TEXTS, (options && options.texts) || {});
}

/** Par {trueValue, falseValue} de um campo 'boolean'. */
function valoresBooleanos(campo, options) {
    const padrao = (options && options.booleanValues) || {};
    return {
        trueValue: campo.trueValue !== undefined ? campo.trueValue
            : (padrao.trueValue !== undefined ? padrao.trueValue : true),
        falseValue: campo.falseValue !== undefined ? campo.falseValue
            : (padrao.falseValue !== undefined ? padrao.falseValue : false)
    };
}

/**
 * Valor de um elemento `[data-field]`. Checkbox devolve o trueValue/falseValue
 * guardados em JSON nos atributos (preserva o tipo: `true` continua booleano,
 * 'S' continua texto); os demais, `el.value`.
 * @param {HTMLElement} el
 * @returns {*}
 */
function valorDoElemento(el) {
    if (el.type === 'checkbox') {
        const attr = el.checked ? 'data-true-value' : 'data-false-value';
        try {
            return JSON.parse(el.getAttribute(attr));
        } catch (e) {
            return el.checked;
        }
    }
    return el.value;
}

/**
 * HTML de um campo.
 * @param {DynamicField} campo
 * @param {Object} data
 * @param {DynamicFieldsOptions=} opts
 * @returns {string}
 */
export function renderField(campo, data, opts) {
    const o = opts || {};
    const t = textos(o);
    const nome = campo.field;
    const nomeAttr = escapeAttr(nome);
    const rotulo = campo.label || nome;
    const somenteLeitura = !!campo.readOnly;
    const tipo = String(campo.type || 'text').toLowerCase();
    const valor = (data || {})[nome];

    let corpo;

    if (tipo === 'lookup') {
        const campoDesc = resolverDescricao(nome, o);
        const desc = campoDesc ? (data || {})[campoDesc] : null;
        // A lupa so fica funcional para os campos que o CONSUMIDOR declarou:
        // o componente nao sabe de endpoint nenhum, so decide se desenha o
        // botao habilitado e dispara o callback.
        const temLupa = !!(o.lookupFields && o.lookupFields.indexOf(nome) !== -1);
        const lupaAtiva = temLupa && !somenteLeitura;
        const sugere = lupaAtiva && o.autocomplete !== false && campo.autocomplete !== false
            && !!buscaDoCampo(nome, o);

        corpo = '<div class="dk-dynamic-fields-lookup'
                + (somenteLeitura ? ' dk-dynamic-fields-lookup--readonly' : '') + '"'
                + (sugere ? ' data-lookup-wrap="' + nomeAttr + '"' : '') + '>'
            + '<div class="dk-dynamic-fields-lookup-code">'
                + '<button type="button" class="dk-dynamic-fields-lookup-btn" '
                    + 'data-lookup="' + nomeAttr + '"' + (lupaAtiva ? '' : ' disabled')
                    + ' aria-label="' + escapeAttr(t.search) + '" data-dk-tooltip="'
                    + escapeAttr(temLupa ? t.search : t.searchUnavailable) + '">'
                    + iconSvg('search') + '</button>'
                + '<input type="text" class="dk-form-input" placeholder="' + escapeAttr(t.codePlaceholder) + '" '
                    + 'data-field="' + nomeAttr + '" value="' + escapeAttr(valor) + '"'
                    + (sugere ? ' data-lookup-code="' + nomeAttr + '"' : '')
                    + (somenteLeitura ? ' readonly' : '') + '>'
            + '</div>'
            // data-field tambem na descricao: e o que a faz sobreviver a um
            // re-render (mesmo cuidado do FilterPanel). Com autocomplete ela
            // e editavel (data-lookup-suggest) e o `value` do HTML guarda a
            // descricao gravada (ver internal/lookup-autocomplete.js).
            + (sugere
                ? '<div class="dk-lookup-desc">'
                    + '<input type="text" class="dk-form-input dk-dynamic-fields-lookup-description" '
                        + 'placeholder="' + escapeAttr(t.typeToSearch) + '" value="' + escapeAttr(desc) + '" '
                        + 'data-lookup-suggest="' + nomeAttr + '"'
                        + (campoDesc ? ' data-field="' + escapeAttr(campoDesc) + '"' : '') + '>'
                    + '<button type="button" class="dk-lookup-clear" data-lookup-clear="' + nomeAttr + '" '
                        + 'tabindex="-1" aria-label="' + escapeAttr(t.clear) + '">' + iconSvg('x') + '</button>'
                + '</div>'
                : '<input type="text" class="dk-form-input dk-dynamic-fields-lookup-description" readonly '
                    + 'placeholder="' + escapeAttr(t.descriptionPlaceholder) + '" value="' + escapeAttr(desc) + '"'
                    + (campoDesc ? ' data-field="' + escapeAttr(campoDesc) + '"' : '') + ' tabindex="-1">')
            + '</div>';

    } else if (tipo === 'list') {
        const opcoes = '<option value="">' + escapeHtml(t.selectPlaceholder) + '</option>'
            + (campo.options || []).map((op) => {
                const ov = op.value;
                const od = op.label;
                // Compara como texto: data[field] vira string depois do
                // primeiro `change` (mesma regra do FilterPanel).
                const sel = valor != null && String(ov) === String(valor);
                // So label ausente (null/undefined) cai no value; 0 e '' sao rotulos.
                const texto = od == null ? ov : od;
                return '<option value="' + escapeAttr(ov) + '"'
                    + (sel ? ' selected' : '') + '>'
                    + escapeHtml(texto) + '</option>';
            }).join('');
        corpo = '<select class="dk-form-input" data-field="' + nomeAttr + '"'
            + (somenteLeitura ? ' disabled' : '') + '>' + opcoes + '</select>';

    } else if (tipo === 'date' || tipo === 'datetime' || tipo === 'time') {
        const comHora = tipo === 'datetime';
        const placeholder = tipo === 'time' ? t.timePlaceholder
            : (comHora ? t.datetimePlaceholder : t.datePlaceholder);
        const exibido = tipo === 'time' ? valor : formatDisplayDate(valor, comHora);
        const id = (o.idPrefix || DEFAULT_ID_PREFIX) + nome;

        corpo = '<div class="dk-input-cal-wrap'
                + (somenteLeitura ? ' dk-dynamic-fields-readonly' : '') + '" '
                + 'data-date-input="' + escapeAttr(id) + '" data-date-type="' + tipo + '">'
            + '<input type="text" id="' + escapeAttr(id) + '" placeholder="' + escapeAttr(placeholder) + '" '
                + 'data-field="' + nomeAttr + '" value="' + escapeAttr(exibido) + '"'
                + (somenteLeitura ? ' disabled' : '') + '>'
            + '<button type="button" class="dk-btn-cal" tabindex="-1"'
                + (somenteLeitura ? ' disabled' : '') + ' aria-label="' + escapeAttr(t.openCalendar) + '">'
                + iconSvg(tipo === 'time' ? 'clock' : 'calendar') + '</button>'
            + '</div>';

    } else if (tipo === 'integer' || tipo === 'decimal') {
        const ph = (o.placeholders && o.placeholders[nome]) || '';
        corpo = '<input type="number" class="dk-form-input"'
            + (tipo === 'decimal' ? ' step="0.01"' : '')
            + ' placeholder="' + escapeAttr(ph) + '" data-field="' + nomeAttr + '" '
            + 'value="' + escapeAttr(valor) + '"' + (somenteLeitura ? ' readonly' : '') + '>';

    } else if (tipo === 'boolean') {
        const {trueValue, falseValue} = valoresBooleanos(campo, o);
        // Compara como texto (o mesmo criterio da lista): 'S' === 'S', true === 'true'.
        const marcado = valor != null && String(valor) === String(trueValue);
        corpo = '<label class="dk-dynamic-fields-checkbox'
                + (somenteLeitura ? ' dk-dynamic-fields-readonly' : '') + '">'
            // mesmo checkbox da grade (.dk-checkbox, styles/base.css)
            + '<input type="checkbox" class="dk-checkbox" data-field="' + nomeAttr + '" '
                + 'data-true-value="' + escapeAttr(JSON.stringify(trueValue)) + '" '
                + 'data-false-value="' + escapeAttr(JSON.stringify(falseValue)) + '" '
                + 'aria-label="' + escapeAttr(rotulo) + '"'
                + (marcado ? ' checked' : '')
                // checkbox ignora readonly: so disabled impede marcar.
                + (somenteLeitura ? ' disabled' : '') + '>'
            + '</label>';

    } else if (tipo === 'textarea') {
        // Conteudo de <textarea> e TEXTO, nao atributo: escapeHtml. A origem
        // usava a funcao de atributo aqui, e `</textarea>` no valor fechava a
        // tag e derramava o resto como markup.
        corpo = '<textarea class="dk-form-input dk-dynamic-fields-textarea" '
            + 'data-field="' + nomeAttr + '"' + (somenteLeitura ? ' readonly' : '') + '>'
            + escapeHtml(valor == null ? '' : valor) + '</textarea>';

    } else {
        const ph = (o.placeholders && o.placeholders[nome]) || '';
        corpo = '<input type="text" class="dk-form-input" data-field="' + nomeAttr + '" '
            + 'placeholder="' + escapeAttr(ph) + '" value="' + escapeAttr(valor) + '"'
            + (somenteLeitura ? ' readonly' : '') + '>';
    }

    return '<div class="dk-dynamic-fields-field" data-field-name="' + nomeAttr + '">'
        + '<label class="dk-form-label">' + escapeHtml(rotulo)
            + (campo.required ? ' <span class="dk-dynamic-fields-required">*</span>' : '')
        + '</label>'
        + corpo
        + '</div>';
}

/**
 * HTML dos grupos inteiros.
 * @param {Array<{title?: string, fields: DynamicField[]}>} groups
 * @param {Object=} data
 * @param {DynamicFieldsOptions=} opts
 * @returns {string}
 */
export function renderFields(groups, data, opts) {
    const o = opts || {};
    if (!groups || !groups.length) {
        return '<p class="dk-dynamic-fields-empty">'
            + escapeHtml(o.emptyText || textos(o).empty) + '</p>';
    }
    return groups.map((grupo) =>
        '<div class="dk-dynamic-fields-group">'
        + (grupo.title
            ? '<div class="dk-dynamic-fields-group-title">' + escapeHtml(grupo.title) + '</div>'
            : '')
        + '<div class="dk-dynamic-fields-group-fields">'
            + (grupo.fields || []).map((c) => renderField(c, data || {}, o)).join('')
        + '</div></div>'
    ).join('');
}

export class DynamicFields {
    /** @param {DynamicFieldsOptions=} options */
    constructor(options) {
        /** @type {DynamicFieldsOptions} */
        this.options = options || {};
        this._container = null;
        this._datePicker = null;
        this._onChange = null;
        this._onClick = null;
        this._lookup = null;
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

        containerEl.innerHTML = renderFields(
            this.options.groups,
            this.options.data,
            this.options
        );

        // Os dois são idempotentes e precisam rodar depois do innerHTML.
        CustomSelect(containerEl);
        this._wireDatePickers(containerEl);
        this._wireLookups(containerEl);
    }

    /** Autocomplete dos lookups (so quando algum campo tem `lookupSearch`). */
    _wireLookups(containerEl) {
        if (!this._lookup && !containerEl.querySelector('[data-lookup-suggest]')) {
            return;
        }
        if (!this._lookup) {
            this._lookup = new LookupAutocomplete({
                getSearch: (field) => buscaDoCampo(field, this.options),
                onPick: (field, item, campoDesc) => {
                    const valor = item ? item.code : '';
                    if (this.options.data) {
                        this.options.data[field] = valor;
                        if (campoDesc) {
                            this.options.data[campoDesc] = item ? item.description : '';
                        }
                    }
                    if (typeof this.options.onFieldChange === 'function') {
                        this.options.onFieldChange(field, valor);
                    }
                },
                onOpenLookup: (field, term) => {
                    if (typeof this.options.onLookupOpen === 'function') {
                        this.options.onLookupOpen(field, {term});
                    }
                },
                onError: (m) => {
                    if (typeof this.options.onLookupError === 'function') {
                        this.options.onLookupError(m);
                    }
                },
                resolveCode: () => this.options.resolveCode !== false,
                suggestOptions: () => this.options.suggestOptions
            });
        }
        this._lookup.refresh(containerEl);
    }

    /**
     * Delegacao no container, ligada uma vez. A origem percorria
     * cada campo e cada lupa dando addEventListener em cada, a cada render.
     */
    _wireEvents(containerEl) {
        this._onChange = (ev) => {
            const el = ev.target.closest('[data-field]');
            if (!el || el.readOnly || el.disabled) {
                return;
            }
            // Lookup com autocomplete: a descricao digitada nao e valor, e o
            // codigo digitado e resolvido (e gravado) pelo LookupAutocomplete.
            if (el.hasAttribute('data-lookup-suggest')
                    || (el.hasAttribute('data-lookup-code') && this.options.resolveCode !== false)) {
                return;
            }
            const nome = el.getAttribute('data-field');
            const valor = valorDoElemento(el);
            if (this.options.data) {
                this.options.data[nome] = valor;
            }
            if (typeof this.options.onFieldChange === 'function') {
                this.options.onFieldChange(nome, valor);
            }
        };

        this._onClick = (ev) => {
            const lupa = ev.target.closest('[data-lookup]');
            if (!lupa || lupa.disabled) {
                return;
            }
            if (typeof this.options.onLookupOpen === 'function') {
                this.options.onLookupOpen(lupa.getAttribute('data-lookup'), {});
            }
        };

        containerEl.addEventListener('change', this._onChange);
        containerEl.addEventListener('click', this._onClick);
    }

    /**
     * Liga o calendario nos campos de data. Na origem o HTML saia com o
     * markup do picker mas quem precisava lembrar de instanciar o
     * DatePicker era a tela.
     */
    _wireDatePickers(containerEl) {
        const wraps = containerEl.querySelectorAll('[data-date-input]');
        if (!wraps.length) {
            return;
        }
        if (!this._datePicker) {
            this._datePicker = new DatePicker();
        }
        wraps.forEach((wrap) => {
            if (wrap.querySelector('input[disabled]')) {
                return;
            }
            this._datePicker.attachTo(
                wrap.getAttribute('data-date-input'),
                wrap.getAttribute('data-date-type') || 'date'
            );
        });
    }

    /**
     * Valores atuais lidos do DOM - inclusive digitacao ainda nao commitada
     * por `change`.
     * @returns {Object}
     */
    getValues() {
        const valores = {};
        if (!this._container) {
            return valores;
        }
        this._container.querySelectorAll('[data-field]').forEach((el) => {
            // Descricao com autocomplete: vale a gravada, nao o texto em digitacao.
            valores[el.getAttribute('data-field')] = el.hasAttribute('data-lookup-suggest')
                ? el.defaultValue : valorDoElemento(el);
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
    destroy() {
        this._soltarListeners();
        if (this._lookup) {
            this._lookup.destroy();
            this._lookup = null;
        }
        if (this._datePicker) {
            this._datePicker.destroy();
            this._datePicker = null;
        }
        this._container = null;
    }
}

DynamicFields.DEFAULT_TEXTS = DEFAULT_TEXTS;

/**
 * Forma funcional, para quem ja monta o HTML por fora com `renderFields()`.
 *
 * @param {HTMLElement} container
 * @param {Object} data mutado no lugar
 * @param {{onFieldChange?: Function, onLookupOpen?: Function}=} opts
 * @returns {DynamicFields}
 */
export function wire(container, data, opts) {
    const o = opts || {};
    const instancia = new DynamicFields({
        data,
        onFieldChange: o.onFieldChange,
        onLookupOpen: o.onLookupOpen
    });
    instancia._container = container;
    instancia._wireEvents(container);
    // Mesma sequencia do mount(): lista estilizada e calendario.
    CustomSelect(container);
    instancia._wireDatePickers(container);
    return instancia;
}

export default DynamicFields;
