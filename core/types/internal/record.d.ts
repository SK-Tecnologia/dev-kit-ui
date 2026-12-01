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
export function openLookup(searchModal: {
    open: Function;
    renderData: Function;
    isOpen: Function;
}, field: any, def: {
    search: Function;
    title?: string;
    descriptionField?: string;
    debounceMs?: number;
}, data: any, ctx: any, onDone: () => void, onError: (msg: string) => void): void;
/** Atalho: resolve uma chamada do host (valor ou Promise ou excecao) como Promise. */
export function attempt(fn: any, ...args: any[]): Promise<any>;
