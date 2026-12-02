/** Campos visiveis ordenados por `order` (sem order vao para o fim, estavel). */
export function visibleFields(fields: any): any;
/** Onde mora a descricao de um campo lookup. */
export function descriptionFieldOf(field: any, lookups: any): any;
/**
 * Texto exibido de um valor conforme o tipo do campo.
 * @param {Object} field
 * @param {Object} row
 * @param {Object=} lookups
 * @param {{yes?: string, no?: string}=} texts
 */
export function displayValue(field: any, row: any, lookups?: any | undefined, texts?: {
    yes?: string;
    no?: string;
} | undefined): string;
/**
 * Colunas do DataGrid a partir dos campos do layout (so os visiveis).
 * Coluna com `format` proprio no campo (ex.: badge) e respeitada.
 */
export function columnsFromFields(fields: any, lookups: any, texts: any): any;
/** Mensagem de um erro qualquer (Error, string, {message}). */
export function errorMessage(erro: any, padrao: any): any;
/** Resposta de `search` (`Item[]` ou `{items}`) -> `[{code, description, hiddenId, values?}]`. */
export function itensDe(resposta: any): any;
/**
 * Campos da pesquisa em cartoes de um lookup: `searchFields`/`loadSearchFields`
 * do proprio campo ou da definicao (`lookups[field]`). Sem nenhum dos dois, a
 * pesquisa continua em tabela.
 * @returns {{fields?: Object[], loadFields?: Function, storeKey: string, maxDisplayFields?: number}|null}
 */
export function searchCardsOf(field: any, def: any): {
    fields?: any[];
    loadFields?: Function;
    storeKey: string;
    maxDisplayFields?: number;
} | null;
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
export function openLookup(searchModal: {
    open: Function;
    renderData: Function;
    isOpen: Function;
}, field: any, def: {
    search: Function;
    title?: string;
    descriptionField?: string;
    debounceMs?: number;
    searchFields?: any[];
    loadSearchFields?: Function;
    searchStoreKey?: string;
    maxSearchFields?: number;
}, data: any, ctx: any, onDone: () => void, onError: (msg: string) => void, extra?: (string | {
    term?: string;
    store?: any;
}) | undefined): void;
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
export function lookupSearchOf(campos: any[], lookups?: any | undefined, ctxDe: (field: string) => any): (field: string) => Function | null;
/** Atalho: resolve uma chamada do host (valor ou Promise ou excecao) como Promise. */
export function attempt(fn: any, ...args: any[]): Promise<any>;
