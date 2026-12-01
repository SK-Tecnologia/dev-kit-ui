/**
 * Copia `antiga` para `nova` se `nova` ainda nao existe.
 * @param {string} antiga
 * @param {string} nova
 * @param {Storage=} storage padrao `localStorage`
 * @returns {boolean} true se copiou
 */
export function migrateStorageKey(antiga: string, nova: string, storage?: Storage | undefined): boolean;
/**
 * Larguras de coluna de uma grade antiga (`<legacyPrefix><storageKey>`, JSON
 * `{campo: px}`) -> chave do DataGrid (`dk-data-grid-col-widths-<storageKey>`).
 * @param {string} storageKey
 * @param {string} legacyPrefix prefixo que a grade antiga usava
 * @param {Storage=} storage
 */
export function migrateGridWidths(storageKey: string, legacyPrefix: string, storage?: Storage | undefined): boolean;
/**
 * Varre o storage uma vez e migra tudo o que encontrar:
 *  - toda chave que comeca com um dos `gridPrefixes` -> larguras do DataGrid;
 *  - cada par de `keys` (`{antiga: nova}` ou `[{legacy, key}]`).
 * Chamar uma vez no init da tela.
 *
 * @param {{gridPrefixes?: string[], keys?: Object<string,string>|{legacy: string, key: string}[], storage?: Storage}=} opts
 * @returns {string[]} chaves novas gravadas agora
 */
export function migrateLegacyStorage(opts?: {
    gridPrefixes?: string[];
    keys?: {
        [x: string]: string;
    } | {
        legacy: string;
        key: string;
    }[];
    storage?: Storage;
} | undefined): string[];
/**
 * Store com a MESMA interface e as MESMAS chaves do `createLocalStore` do
 * core (`dk-<namespace>:<chave>`, `get`/`set`/`remove` async) que, quando a
 * chave nova ainda nao existe, le uma chave antiga do localStorage, converte
 * com `transform` e grava no formato novo (a antiga fica intacta).
 *
 *   const store = createLocalStoreWithLegacy('ordens', {
 *       grid: {key: 'mms-os-colunas', transform: toColumnConfig}
 *   });
 *   new CrudScreen({store, ...});
 *
 * @param {string} namespace
 * @param {Object<string, string|{key: string, transform?: (valor: *) => *}>=} legacyKeys
 *   por chave do store ('grid' | 'form' | 'linkedTabs'...): a chave antiga
 * @param {{storage?: Storage}=} opts
 * @returns {{get(key: string): Promise<*>, set(key: string, value: *): Promise<void>, remove(key: string): Promise<void>}}
 */
export function createLocalStoreWithLegacy(namespace: string, legacyKeys?: {
    [x: string]: string | {
        key: string;
        transform?: (valor: any) => any;
    };
} | undefined, opts?: {
    storage?: Storage;
} | undefined): {
    get(key: string): Promise<any>;
    set(key: string, value: any): Promise<void>;
    remove(key: string): Promise<void>;
};
/** Prefixo das larguras de coluna do DataGrid (`storageKey` vira `<prefixo><storageKey>`). */
export const GRID_WIDTHS_PREFIX: "dk-data-grid-col-widths-";
