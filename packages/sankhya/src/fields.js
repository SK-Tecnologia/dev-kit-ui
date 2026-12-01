/**
 * fields.js
 * ----------------------------------------------------------------------------
 * Tipos do dicionario de dados do Sankhya -> `type` do DynamicFields, e campo
 * do dicionario / MTL_TELACAMPO -> DynamicField.
 */
import {pick, flag, sortedByOrdem, warn} from './internal.js';
import {toListOptions} from './lists.js';
import {mapIonIcon} from './icons.js';

const DATE_TYPES = {
    DATA: 'date', DATA_HORA: 'datetime', HORA: 'time',
    date: 'date', datetime: 'datetime', time: 'time'
};
const DATE_TYPES_BACK = {date: 'DATA', datetime: 'DATA_HORA', time: 'HORA'};

/**
 * Tipo de data do dicionario -> tipo do DatePicker/DynamicFields.
 * 'DATA' | 'DATA_HORA' | 'HORA' (ou ja 'date' | 'datetime' | 'time') -> 'date' | 'datetime' | 'time'.
 * Desconhecido: avisa no console e devolve 'date'.
 * @param {string} tipo
 * @returns {'date'|'datetime'|'time'}
 */
export function mapDateType(tipo) {
    const t = DATE_TYPES[tipo] || DATE_TYPES[String(tipo || '').toUpperCase()];
    if (!t) {
        warn('tipo de data desconhecido:', tipo);
        return 'date';
    }
    return t;
}

/** 'date' | 'datetime' | 'time' -> 'DATA' | 'DATA_HORA' | 'HORA'. */
export function fromDateType(tipo) {
    return DATE_TYPES_BACK[tipo] || DATE_TYPES_BACK[mapDateType(tipo)];
}

/** Tipo do dicionario (TipoCampo / MTL_TELACAMPO) -> type do DynamicFields. */
export const FIELD_TYPES = Object.freeze({
    PESQUISA: 'lookup', LISTA: 'list',
    DATA: 'date', DATA_HORA: 'datetime', HORA: 'time',
    INTEIRO: 'integer', FLOAT: 'decimal', DECIMAL: 'decimal', NUMERO: 'decimal',
    CLOB: 'textarea', CAIXA_TEXTO: 'textarea',
    TEXTO: 'text', STRING: 'text',
    CHECKBOX: 'boolean', BOOLEANO: 'boolean', BOOLEAN: 'boolean', SIM_NAO: 'boolean'
});

/**
 * @typedef {Object} FieldTypeOptions
 * @property {string[]=} forceDatetime campos DATA no dicionario que carregam hora (viram 'datetime')
 * @property {string[]=} booleanFields campos S/N que devem virar checkbox ('boolean')
 */

/**
 * Tipo de um campo do dicionario / MTL_TELACAMPO -> `type` do DynamicFields.
 * Le `tipo` ou `dataType`; `pesquisa` verdadeiro forca 'lookup'. Desconhecido -> 'text'.
 * @param {Object} campo
 * @param {FieldTypeOptions=} opts
 */
export function mapFieldType(campo, opts) {
    const nome = pick(campo, 'nomeCampo', 'codCampo', 'field');
    const o = opts || {};
    if (o.forceDatetime && o.forceDatetime.indexOf(nome) >= 0) {
        return 'datetime';
    }
    if (o.booleanFields && o.booleanFields.indexOf(nome) >= 0) {
        return 'boolean';
    }
    if (campo.pesquisa) {
        return 'lookup';
    }
    const tipo = String(campo.tipo || campo.dataType || '').toUpperCase();
    return FIELD_TYPES[tipo] || 'text';
}

/**
 * Campo do dicionario / MTL_TELACAMPO -> DynamicField (+ order/visible/group/
 * defaultValue do DynamicPanel). O campo cru fica em `_source`. Campos
 * 'boolean' gravam 'S'/'N'.
 * @param {Object} c
 * @param {FieldTypeOptions=} opts
 */
export function toDynamicField(c, opts) {
    const type = mapFieldType(c, opts);
    const f = {
        field: pick(c, 'nomeCampo', 'codCampo', 'field'),
        label: pick(c, 'rotulo', 'label', 'descricao'),
        type,
        required: flag(c.obrigatorio),
        readOnly: flag(c.somenteLeitura) || flag(c.protegido),
        group: c.grupo || null,
        order: c.ordem,
        visible: c.visivel !== false && c.visivel !== 'N',
        _source: c
    };
    if (c.valorPadrao != null && c.tipoValorPadrao !== 'NENHUM') {
        f.defaultValue = c.valorPadrao;
    }
    const opcoes = c.opcoesCombo || c.opcoes;
    if (opcoes) {
        f.options = toListOptions(opcoes);
    }
    if (type === 'boolean') {
        f.trueValue = 'S';
        f.falseValue = 'N';
    }
    return f;
}

/** Grupos `{titulo, campos}` -> `groups` `{title, fields}` do DynamicFields. */
export function toFieldGroups(grupos, opts) {
    return (grupos || []).map((g) => ({
        title: g.titulo || undefined,
        fields: (g.campos || []).map((c) => toDynamicField(c, opts))
    }));
}

/**
 * Resposta de `renderizarTela` (`{abas:[{codigo,titulo,ordem,ativo,icone,campos}]}`
 * ou o array de abas) -> `{layout: {tabs}, fieldsByName}`. `layout` serve
 * direto no DynamicPanel; `fieldsByName[nome]._source` e o campo cru.
 * Para o CrudScreen (esquema + layout salvo), prefira schemaFromRenderizarTela.
 * @param {Object|Object[]} tela
 * @param {FieldTypeOptions=} opts
 */
export function fromTelaLayout(tela, opts) {
    const fieldsByName = {};
    const abas = Array.isArray(tela) ? tela : ((tela && tela.abas) || []);
    const tabs = abas.map((a) => {
        const fields = sortedByOrdem(a.campos).map((c) => {
            const f = toDynamicField(c, opts);
            fieldsByName[f.field] = f;
            return f;
        });
        return {
            id: a.codigo, title: a.titulo, order: a.ordem, visible: a.ativo !== false,
            icon: mapIonIcon(a.icone), fields, _source: a
        };
    });
    return {layout: {tabs}, fieldsByName};
}

/**
 * Convencao do dicionario: CODxxx -> DESCRxxx (onde a descricao de um campo
 * lookup chega na linha). Outros nomes -> null.
 * @param {string} field
 * @returns {string|null}
 */
export function descriptionFieldFor(field) {
    return /^COD./.test(field || '') ? 'DESCR' + field.slice(3) : null;
}
