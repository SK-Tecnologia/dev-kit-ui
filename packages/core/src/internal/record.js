/**
 * internal/record.js
 * ----------------------------------------------------------------------------
 * Pecas compartilhadas pelos componentes compostos de cadastro (LinkedTabs e
 * CrudScreen): campos do layout -> colunas de grade, texto exibido de um
 * valor (lista, lookup, booleano), abertura da pesquisa (lupa) com debounce e
 * mensagem de erro amigavel. Nao e API publica.
 */
import {isTruthyFlag} from '../components/field-schema/field-schema.js';
import {defaultDescriptionField, formatDisplayDate} from '../components/dynamic-fields/dynamic-fields.js';

function visivel(valor) {
    return !(valor === false || valor === 'false' || valor === 'N' || valor === 0 || valor === '0');
}

/** Campos visiveis ordenados por `order` (sem order vao para o fim, estavel). */
export function visibleFields(fields) {
    return (fields || [])
        .map((f, i) => ({f, i}))
        .filter((x) => x.f && x.f.field != null && visivel(x.f.visible))
        .sort((a, b) => {
            const oa = a.f.order == null || !Number.isFinite(Number(a.f.order)) ? Infinity : Number(a.f.order);
            const ob = b.f.order == null || !Number.isFinite(Number(b.f.order)) ? Infinity : Number(b.f.order);
            return oa !== ob ? oa - ob : a.i - b.i;
        })
        .map((x) => ({...x.f, required: isTruthyFlag(x.f.required), readOnly: isTruthyFlag(x.f.readOnly)}));
}

/** Onde mora a descricao de um campo lookup. */
export function descriptionFieldOf(field, lookups) {
    const def = (lookups && lookups[field.field]) || {};
    return field.descriptionField || def.descriptionField || defaultDescriptionField(field.field);
}

/**
 * Texto exibido de um valor conforme o tipo do campo.
 * @param {Object} field
 * @param {Object} row
 * @param {Object=} lookups
 * @param {{yes?: string, no?: string}=} texts
 */
export function displayValue(field, row, lookups, texts) {
    const v = row ? row[field.field] : null;
    const tipo = String(field.type || 'text').toLowerCase();
    if (tipo === 'list') {
        const op = (field.options || []).find((o) => String(o.value) === String(v));
        return op ? (op.label != null ? String(op.label) : String(op.value)) : (v == null ? '' : String(v));
    }
    if (tipo === 'lookup') {
        const desc = row ? row[descriptionFieldOf(field, lookups)] : null;
        if (desc != null && desc !== '') {
            return v == null || v === '' ? String(desc) : String(v) + ' - ' + String(desc);
        }
        return v == null ? '' : String(v);
    }
    if (tipo === 'date' || tipo === 'datetime') {
        return v == null || v === '' ? '' : formatDisplayDate(v, tipo === 'datetime');
    }
    if (tipo === 'boolean') {
        if (v == null || v === '') {
            return '';
        }
        const verdadeiro = field.trueValue !== undefined ? String(v) === String(field.trueValue) : isTruthyFlag(v);
        return verdadeiro ? ((texts && texts.yes) || 'Sim') : ((texts && texts.no) || 'Não');
    }
    return v == null ? '' : String(v);
}

/**
 * Colunas do DataGrid a partir dos campos do layout (so os visiveis).
 * Coluna com `format` proprio no campo (ex.: badge) e respeitada.
 */
export function columnsFromFields(fields, lookups, texts) {
    return visibleFields(fields).map((f, i) => {
        const col = {field: f.field, label: f.label || f.field, order: i + 1};
        if (f.defaultWidth) {
            col.defaultWidth = f.defaultWidth;
        }
        if (typeof f.format === 'function') {
            col.format = f.format;
            col.html = !!f.html;
        } else {
            const tipo = String(f.type || 'text').toLowerCase();
            if (tipo === 'list' || tipo === 'lookup' || tipo === 'boolean' || tipo === 'date' || tipo === 'datetime') {
                col.format = (row) => displayValue(f, row, lookups, texts);
            }
        }
        return col;
    });
}

/** Mensagem de um erro qualquer (Error, string, {message}). */
export function errorMessage(erro, padrao) {
    if (erro == null) {
        return padrao;
    }
    if (typeof erro === 'string') {
        return erro || padrao;
    }
    return (erro && erro.message) || padrao;
}

/** Resposta de `search` (`Item[]` ou `{items}`) -> `[{code, description, hiddenId, values?}]`. */
export function itensDe(resposta) {
    const lista = Array.isArray(resposta) ? resposta : (resposta && Array.isArray(resposta.items) ? resposta.items : []);
    return lista.filter(Boolean).map((it) => {
        const item = {
            code: it.code != null ? it.code : it.value,
            description: it.description != null ? it.description : (it.label != null ? it.label : ''),
            hiddenId: it.hiddenId
        };
        if (it.values && typeof it.values === 'object') {
            item.values = it.values;
        }
        return item;
    });
}

/**
 * Campos da pesquisa em cartoes de um lookup: `searchFields`/`loadSearchFields`
 * do proprio campo ou da definicao (`lookups[field]`). Sem nenhum dos dois, a
 * pesquisa continua em tabela.
 * @returns {{fields?: Object[], loadFields?: Function, storeKey: string, maxDisplayFields?: number}|null}
 */
export function searchCardsOf(field, def) {
    const pega = (k) => (def && def[k] !== undefined ? def[k] : (field ? field[k] : undefined));
    const fields = pega('searchFields');
    const load = pega('loadSearchFields');
    if (!Array.isArray(fields) && typeof load !== 'function') {
        return null;
    }
    return {
        fields: Array.isArray(fields) ? fields : undefined,
        loadFields: Array.isArray(fields) ? undefined : load,
        storeKey: pega('searchStoreKey') || ('search.' + field.field),
        maxDisplayFields: pega('maxSearchFields')
    };
}

/**
 * Abre a pesquisa de um campo lookup. `def.search(term, ctx)` devolve
 * `Item[]`/`{items}`/Promise; o primeiro resultado (termo '') aparece ao
 * abrir, e a digitacao busca com debounce. Na escolha grava codigo e
 * descricao em `data` e chama `onDone`.
 *
 * Com `searchFields`/`loadSearchFields` (no campo ou em `def`), a pesquisa
 * abre em CARTOES: busca no botao/Enter, `ctx.fields` com os campos exibidos
 * (o servidor devolve `values` so deles), engrenagem para escolher ate 8 e a
 * escolha salva em `extra.store` sob `searchStoreKey` (default
 * `'search.<campo>'`; chave so com `[A-Za-z0-9_.-]`, que serve tambem a store no servidor).
 *
 * @param {{open: Function, renderData: Function, isOpen: Function}} searchModal
 * @param {Object} field campo do layout
 * @param {{search: Function, title?: string, descriptionField?: string, debounceMs?: number,
 *   searchFields?: Object[], loadSearchFields?: Function, searchStoreKey?: string, maxSearchFields?: number}} def
 * @param {Object} data
 * @param {Object} ctx repassado ao search
 * @param {() => void} onDone
 * @param {(msg: string) => void} onError
 * @param {(string|{term?: string, store?: Object})=} extra termo inicial (codigo
 *   digitado que nao achou registro unico) e store da escolha de campos
 */
export function openLookup(searchModal, field, def, data, ctx, onDone, onError, extra) {
    const x = typeof extra === 'string' ? {term: extra} : (extra || {});
    const descField = descriptionFieldOf(field, {[field.field]: def});
    const inicial = x.term == null ? '' : String(x.term);
    const titulo = def.title || ('Pesquisa: ' + (field.label || field.field));
    const onSelect = (item) => {
        data[field.field] = item.code == null ? '' : item.code;
        data[descField] = item.description == null ? '' : item.description;
        onDone(item);
    };
    const chamar = (termo, contexto) => {
        try {
            return Promise.resolve(def.search(termo, contexto));
        } catch (e) {
            return Promise.reject(e);
        }
    };

    const cards = searchCardsOf(field, def);
    if (cards) {
        // O modal faz a primeira busca sozinho (searchOnOpen), depois de ler os
        // campos e a escolha salva - assim ja pede os campos certos.
        searchModal.open({
            title: titulo,
            context: field.field,
            term: inicial,
            fields: cards.fields,
            loadFields: cards.loadFields,
            maxDisplayFields: cards.maxDisplayFields,
            storeKey: cards.storeKey,
            store: x.store,
            searchOnOpen: true,
            onError: (m) => onError(m),
            onSearch: (termo, busca) => chamar(termo, {...ctx, fields: busca.fields})
                .then((r) => itensDe(r), (e) => {
                    onError(errorMessage(e, 'Falha na pesquisa.'));
                    return undefined;
                }),
            onSelect
        });
        return;
    }

    const espera = def.debounceMs != null ? def.debounceMs : 300;
    let timer = null;
    const buscar = (termo, isCurrent) => chamar(termo, ctx).then((r) => {
        if (isCurrent() && searchModal.isOpen()) {
            searchModal.renderData(itensDe(r));
        }
    }, (e) => onError(errorMessage(e, 'Falha na pesquisa.')));
    let abertura = 0;
    searchModal.open({
        title: titulo,
        context: field.field,
        term: inicial,
        onSearch: (termo, busca) => {
            clearTimeout(timer);
            timer = setTimeout(() => buscar(termo, busca.isCurrent), espera);
        },
        onSelect,
        onClose: () => clearTimeout(timer)
    });
    const minha = ++abertura;
    buscar(inicial, () => minha === abertura);
}

/**
 * `lookupSearch` do DynamicFields/DynamicPanel para o autocomplete: a `search`
 * de cada campo (do proprio campo ou de `lookups[field]`) chamada com o
 * contexto do dono + `{limit, isCurrent}`. Campo sem busca, somente leitura
 * ou com `autocomplete: false` -> null.
 *
 * @param {Object[]} campos
 * @param {Object=} lookups
 * @param {(field: string) => Object} ctxDe contexto do dono (o mesmo da lupa)
 * @returns {(field: string) => Function|null}
 */
export function lookupSearchOf(campos, lookups, ctxDe) {
    return (field) => {
        const campo = (campos || []).find((f) => f.field === field);
        const def = campo && typeof campo.search === 'function' ? campo : (lookups || {})[field];
        if (!campo || !def || typeof def.search !== 'function' || campo.readOnly
                || campo.autocomplete === false || def.autocomplete === false) {
            return null;
        }
        return (term, s) => def.search(term, {...(ctxDe ? ctxDe(field) : {}), limit: s && s.limit,
            isCurrent: s && s.isCurrent});
    };
}

/** Atalho: resolve uma chamada do host (valor ou Promise ou excecao) como Promise. */
export function attempt(fn, ...args) {
    try {
        return Promise.resolve(fn(...args));
    } catch (e) {
        return Promise.reject(e);
    }
}
