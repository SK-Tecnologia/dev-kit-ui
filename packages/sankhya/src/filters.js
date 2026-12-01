/**
 * filters.js
 * ----------------------------------------------------------------------------
 * Filtro lateral no formato antigo (secoes/campos em portugues, valores
 * `<campo>Inicio/Fim/_DESC`) <-> FilterPanel (`<campo>Start/End/Description`).
 */
import {toListOptions, toSearchItems} from './lists.js';
import {mapIonIcon} from './icons.js';

const FILTER_TYPES = {lista: 'list', periodo: 'period', pesquisa: 'lookup', texto: 'text', numero: 'number', data: 'date'};

/** Tipo do filtro antigo ('lista', 'periodo', 'pesquisa'...) -> tipo do FilterPanel. Ja-traduzido passa. */
export function mapFilterType(tipo) {
    return FILTER_TYPES[tipo] || tipo || 'text';
}

/**
 * Secoes `[{titulo, campos:[{codCampo,label,tipo,opcoes,obrigatorio,pesquisarFn}]}]`
 * -> `sections` do FilterPanel. `pesquisarFn(termo)` (corpo `{itens}` ou
 * itens, sincrono ou Promise) vira `search(term) -> Promise<[{code,description,hiddenId}]>`.
 */
export function toFilterSections(secoes) {
    return (secoes || []).map((s) => ({
        title: s.titulo,
        fields: (s.campos || []).map((c) => {
            const f = {field: c.codCampo, label: c.label, type: mapFilterType(c.tipo)};
            if (c.obrigatorio) {
                f.required = true;
            }
            if (c.opcoes) {
                f.options = toListOptions(c.opcoes);
            }
            if (c.pesquisarFn) {
                f.search = (term) => Promise.resolve(c.pesquisarFn(term)).then(toSearchItems);
            }
            return f;
        })
    }));
}

const SUFIXO_ANTIGO = {Start: 'Inicio', End: 'Fim', Description: '_DESC'};
const SUFIXO_NOVO = {Inicio: 'Start', Fim: 'End', _DESC: 'Description'};

/** Valores do FilterPanel (`<campo>Start/End/Description`) -> chaves antigas (`<campo>Inicio/Fim/_DESC`). */
export function fromFilterValues(v) {
    const out = {};
    Object.keys(v || {}).forEach((k) => {
        const m = /^(.+?)(Start|End|Description)$/.exec(k);
        out[m ? m[1] + SUFIXO_ANTIGO[m[2]] : k] = v[k];
    });
    return out;
}

/** Chaves antigas (`<campo>Inicio/Fim/_DESC`) -> FilterPanel (`initialValues`). */
export function toFilterValues(v) {
    const out = {};
    Object.keys(v || {}).forEach((k) => {
        const m = /^(.+?)(Inicio|Fim|_DESC)$/.exec(k);
        out[m ? m[1] + SUFIXO_NOVO[m[2]] : k] = v[k];
    });
    return out;
}

/**
 * Opcoes inteiras do filtro antigo -> FilterPanel:
 * `{pesquisaLookup, secoes, onAplicar(valores), valoresIniciais, botoesRodape:[{label,icone,onClick}]}`.
 * `opts.legacyValues` (padrao true): o `onAplicar` recebe as chaves antigas.
 * @param {Object} o
 * @param {{legacyValues?: boolean}=} opts
 */
export function toFilterPanelOptions(o, opts) {
    const legado = !opts || opts.legacyValues !== false;
    const out = {sections: toFilterSections(o.secoes)};
    if (o.pesquisaLookup) {
        out.searchModal = o.pesquisaLookup;
    }
    if (o.valoresIniciais) {
        out.initialValues = toFilterValues(o.valoresIniciais);
    }
    if (o.botoesRodape) {
        out.footerButtons = o.botoesRodape.map((b) => ({label: b.label, icon: mapIonIcon(b.icone), onClick: b.onClick}));
    }
    if (o.onAplicar) {
        out.onApply = (values) => {
            o.onAplicar(legado ? fromFilterValues(values) : values);
        };
    }
    return out;
}
