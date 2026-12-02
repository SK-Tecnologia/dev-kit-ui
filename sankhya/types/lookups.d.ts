/**
 * Campos da tabela vinculada (resposta de `camposPesquisa`) -> `SearchModalField[]`.
 * Aceita `{campos}` ou o array. `apresentacao` (quando o backend manda) vira
 * `visible`: so os de apresentacao entram no padrao inicial dos cartoes.
 *
 * @param {Object[]|{campos?: Object[], fields?: Object[]}|null} corpoOuLista
 * @returns {{field: string, label: string, type: string, options?: Object[], visible?: boolean}[]}
 */
export function toSearchFields(corpoOuLista: any[] | {
    campos?: any[];
    fields?: any[];
} | null): {
    field: string;
    label: string;
    type: string;
    options?: any[];
    visible?: boolean;
}[];
/**
 * @typedef {Object} LookupSourceOptions
 * @property {Function & {request: Function}} call `createServiceCaller` do controller de campos dinamicos
 * @property {string} table tabela da tela (a que tem o campo)
 * @property {string} field campo lookup (ex.: 'CODEMP')
 * @property {string=} targetTable tabela vinculada, se ja conhecida: a escolha
 *   de campos fica sob a chave `'<targetTable>'` (igual para todo campo que
 *   pesquisa essa tabela). Sem ela: `'<table>.<field>'`. Sem `:` e curta de
 *   proposito: a chave da MTL_TELACONFIG aceita so `[A-Za-z0-9_.-]`, ate 40;
 *   use com um store proprio das pesquisas (ex.: `screen: 'DK_PESQUISA'`)
 * @property {boolean=} cards false: sem lupa em cartoes (so autocomplete e tabela)
 * @property {string=} title titulo da pesquisa
 * @property {{search?: string, fields?: string}=} methods nomes dos metodos
 *   (default `pesquisar` / `camposPesquisa`)
 */
/**
 * Definicao de lookup pronta para `lookups[field]` do CrudScreen/LinkedTabs
 * (ou para espalhar num campo do DynamicPanel): `search` (lupa e
 * autocomplete, com `campos`/`limite`), `loadSearchFields` (cartoes, chamado
 * uma vez e guardado) e `searchStoreKey`.
 *
 * @param {LookupSourceOptions} opts
 * @returns {{search: (term: string, ctx?: {fields?: string[], limit?: number}) => Promise<Object[]>,
 *   loadSearchFields?: () => Promise<Object[]>, searchStoreKey: string, title?: string}}
 */
export function createLookupSource(opts: LookupSourceOptions): {
    search: (term: string, ctx?: {
        fields?: string[];
        limit?: number;
    }) => Promise<any[]>;
    loadSearchFields?: () => Promise<any[]>;
    searchStoreKey: string;
    title?: string;
};
export type LookupSourceOptions = {
    /**
     * `createServiceCaller` do controller de campos dinamicos
     */
    call: Function & {
        request: Function;
    };
    /**
     * tabela da tela (a que tem o campo)
     */
    table: string;
    /**
     * campo lookup (ex.: 'CODEMP')
     */
    field: string;
    /**
     * tabela vinculada, se ja conhecida: a escolha
     * de campos fica sob a chave `'<targetTable>'` (igual para todo campo que
     * pesquisa essa tabela). Sem ela: `'<table>.<field>'`. Sem `:` e curta de
     * proposito: a chave da MTL_TELACONFIG aceita so `[A-Za-z0-9_.-]`, ate 40;
     * use com um store proprio das pesquisas (ex.: `screen: 'DK_PESQUISA'`)
     */
    targetTable?: string | undefined;
    /**
     * false: sem lupa em cartoes (so autocomplete e tabela)
     */
    cards?: boolean | undefined;
    /**
     * titulo da pesquisa
     */
    title?: string | undefined;
    /**
     * nomes dos metodos
     * (default `pesquisar` / `camposPesquisa`)
     */
    methods?: {
        search?: string;
        fields?: string;
    } | undefined;
};
