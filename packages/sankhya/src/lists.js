/**
 * lists.js
 * ----------------------------------------------------------------------------
 * Pesquisa (SearchModal), listas de opcoes, itens de menu, FormToolbar e
 * Pagination: formato dos servicos/componentes Sankhya <-> formato do core.
 */
import {pick} from './internal.js';

/**
 * Corpo do ServiceProxy `{itens:[...]}` ou array de `{cod,desc,id_oculto}` /
 * `{codigo,descricao}` (+ `valores`) -> `[{code, description, hiddenId, values}]` (SearchModal.items,
 * `search` de FilterPanel/lookups, onSearch). Ja-traduzidos passam.
 * @param {Object[]|{itens?: Object[], items?: Object[]}|null} corpoOuLista
 * @returns {{code, description, hiddenId?, values?}[]}
 */
export function toSearchItems(corpoOuLista) {
    const lista = Array.isArray(corpoOuLista)
        ? corpoOuLista
        : ((corpoOuLista && (corpoOuLista.itens || corpoOuLista.items)) || []);
    return lista.map((i) => {
        const item = {code: pick(i, 'code', 'cod', 'codigo'), description: pick(i, 'description', 'desc', 'descricao')};
        const oculto = pick(i, 'hiddenId', 'id_oculto', 'idOculto');
        if (oculto != null) {
            item.hiddenId = oculto;
        }
        // Campos extras do registro (pesquisa em cartoes da SearchModal).
        const valores = pick(i, 'values', 'valores');
        if (valores && typeof valores === 'object') {
            item.values = valores;
        }
        return item;
    });
}

/** `{code,description,hiddenId}` -> `{cod, desc, id_oculto}` (formato dos servicos). */
export function fromSearchItem(item) {
    const out = {cod: item.code, desc: item.description};
    if (item.hiddenId != null) {
        out.id_oculto = item.hiddenId;
    }
    return out;
}

/** Lista de fromSearchItem. */
export function fromSearchItems(items) {
    return (items || []).map(fromSearchItem);
}

/**
 * Opcoes do `SearchModal.open` a partir do formato antigo:
 * `{title, itens|items, onSelect(cod, desc, idOculto, context), onSearch(term) -> itens|Promise<corpo|itens>, ...}`.
 * Chaves desconhecidas passam. `onSearch` devolve os itens ja convertidos.
 * @param {Object} o
 */
export function toSearchModalOptions(o) {
    const out = {...o};
    delete out.itens;
    delete out.onSelect;
    delete out.onSearch;
    out.items = toSearchItems(o.items || o.itens || []);
    if (o.onSelect) {
        out.onSelect = (sel) => {
            o.onSelect(sel.code, sel.description, sel.hiddenId, sel.context);
        };
    }
    if (o.onSearch) {
        out.onSearch = (term, search) => {
            const r = o.onSearch(term, search);
            if (r && typeof r.then === 'function') {
                return r.then((v) => (v == null ? v : toSearchItems(v)));
            }
            return r == null ? r : toSearchItems(r);
        };
    }
    return out;
}

/** `[{valor,descricao}]` (OpcaoComboResponse) -> `[{value,label}]`. Ja-traduzidas passam. */
export function toListOptions(opcoes) {
    return (opcoes || []).map((o) => ({value: pick(o, 'value', 'valor'), label: pick(o, 'label', 'descricao')}));
}

/** `[{value,label}]` -> `[{valor,descricao}]`. */
export function fromListOptions(options) {
    return (options || []).map((o) => ({valor: o.value, descricao: o.label}));
}

/** Mapa `{valor: descricao}` -> `[{value,label}]`. */
export function mapToListOptions(mapa) {
    return Object.keys(mapa || {}).map((k) => ({value: k, label: mapa[k]}));
}

/** Botoes de acao `[{id,descricao}]` -> `menuItems` `[{...original, id, label}]` (o original volta no onMenuItemClick). */
export function toMenuItems(botoes) {
    return (botoes || []).map((b) => ({...b, id: b.id, label: pick(b, 'label', 'descricao', 'titulo')}));
}

/** Nomes das acoes da toolbar antiga -> chaves de `FormToolbar.actions`. */
export const TOOLBAR_ACTIONS = Object.freeze({
    alternarModo: 'toggleMode', novoRegistro: 'add', primeiro: 'first', anterior: 'previous',
    proximo: 'next', ultimo: 'last', duplicarRegistro: 'duplicate', salvarFormularioToolbar: 'save',
    excluir: 'delete', atualizar: 'refresh', configurarAbas: 'config', alternarMenuBotoes: 'toggleMenu'
});

/** Objeto de acoes da toolbar antiga (`{alternarModo, novoRegistro, ...}`) -> `FormToolbar.actions`. Nao-funcoes sao ignoradas. */
export function toFormToolbarActions(acoes) {
    const out = {};
    Object.keys(acoes || {}).forEach((k) => {
        if (typeof acoes[k] === 'function') {
            out[TOOLBAR_ACTIONS[k] || k] = acoes[k];
        }
    });
    return out;
}

/**
 * Contexto da toolbar antiga -> opcoes de estado do FormToolbar (sem actions).
 * `ctx = {aba:{somenteLeitura,bloqueiaNovo,bloqueiaExcluir}, temFormulario, emFormulario,
 *  temRegistroSelecionado, menuAberto, semEngrenagem, estado:{itens,indiceAtual}, botoesAcao}`
 */
export function toFormToolbarState(ctx) {
    const aba = ctx.aba || {};
    const estado = ctx.estado || {};
    return {
        readOnly: !!aba.somenteLeitura,
        hideAdd: !!aba.bloqueiaNovo,
        hideDelete: !!aba.bloqueiaExcluir,
        hasForm: !!ctx.temFormulario,
        formMode: !!ctx.emFormulario,
        hasRecord: !!ctx.temRegistroSelecionado,
        total: (estado.itens || []).length,
        currentIndex: estado.indiceAtual || 0,
        menuOpen: !!ctx.menuAberto,
        hideConfig: ctx.semEngrenagem === true,
        menuItems: toMenuItems(ctx.botoesAcao)
    };
}

/** `{pagina,tamanhoPagina,total,tamanhos,onMudarPagina(pagina,tamanho)}` -> opcoes do Pagination. */
export function toPaginationOptions(o) {
    const out = {page: o.pagina, pageSize: o.tamanhoPagina, total: o.total};
    if (o.tamanhos) {
        out.pageSizes = o.tamanhos;
    }
    if (o.onMudarPagina) {
        out.onPageChange = (e) => {
            o.onMudarPagina(e.page, e.pageSize);
        };
    }
    return out;
}
