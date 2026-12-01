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

function itensDe(resposta) {
    const lista = Array.isArray(resposta) ? resposta : (resposta && Array.isArray(resposta.items) ? resposta.items : []);
    return lista.filter(Boolean).map((it) => ({
        code: it.code != null ? it.code : it.value,
        description: it.description != null ? it.description : (it.label != null ? it.label : ''),
        hiddenId: it.hiddenId
    }));
}

/**
 * Abre a pesquisa de um campo lookup. `def.search(term, ctx)` devolve
 * `Item[]`/`{items}`/Promise; o primeiro resultado (termo '') aparece ao
 * abrir, e a digitacao busca com debounce. Na escolha grava codigo e
 * descricao em `data` e chama `onDone`.
 *
 * @param {{open: Function, renderData: Function, isOpen: Function}} searchModal
 * @param {Object} field campo do layout
 * @param {{search: Function, title?: string, descriptionField?: string, debounceMs?: number}} def
 * @param {Object} data
 * @param {Object} ctx repassado ao search
 * @param {() => void} onDone
 * @param {(msg: string) => void} onError
 */
export function openLookup(searchModal, field, def, data, ctx, onDone, onError) {
    const descField = descriptionFieldOf(field, {[field.field]: def});
    const espera = def.debounceMs != null ? def.debounceMs : 300;
    let timer = null;
    const buscar = (termo, isCurrent) => {
        let p;
        try {
            p = Promise.resolve(def.search(termo, ctx));
        } catch (e) {
            p = Promise.reject(e);
        }
        return p.then((r) => {
            if (isCurrent() && searchModal.isOpen()) {
                searchModal.renderData(itensDe(r));
            }
        }, (e) => onError(errorMessage(e, 'Falha na pesquisa.')));
    };
    let abertura = 0;
    searchModal.open({
        title: def.title || ('Pesquisa: ' + (field.label || field.field)),
        context: field.field,
        onSearch: (termo, busca) => {
            clearTimeout(timer);
            timer = setTimeout(() => buscar(termo, busca.isCurrent), espera);
        },
        onSelect: (item) => {
            data[field.field] = item.code == null ? '' : item.code;
            data[descField] = item.description == null ? '' : item.description;
            onDone(item);
        },
        onClose: () => clearTimeout(timer)
    });
    const minha = ++abertura;
    buscar('', () => minha === abertura);
}

/** Atalho: resolve uma chamada do host (valor ou Promise ou excecao) como Promise. */
export function attempt(fn, ...args) {
    try {
        return Promise.resolve(fn(...args));
    } catch (e) {
        return Promise.reject(e);
    }
}
