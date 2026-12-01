/**
 * storage.js
 * ----------------------------------------------------------------------------
 * Migracao de configuracoes salvas em localStorage por telas antigas para as
 * chaves que a lib usa, sem perder o que o usuario ja tinha ajustado.
 *
 * Regra de todas as funcoes: COPIA a chave antiga para a nova so quando a
 * nova ainda nao existe, e nunca apaga a antiga (voltar a tela anterior por
 * git revert continua funcionando). Storage bloqueado/cheio nunca lanca.
 */
import {defaultStorage} from './internal.js';

/** Prefixo das larguras de coluna do DataGrid (`storageKey` vira `<prefixo><storageKey>`). */
export const GRID_WIDTHS_PREFIX = 'dk-data-grid-col-widths-';

/** Prefixo do createLocalStore do core: `dk-<namespace>:<chave>`. */
const STORE_PREFIX = 'dk-';

/**
 * Copia `antiga` para `nova` se `nova` ainda nao existe.
 * @param {string} antiga
 * @param {string} nova
 * @param {Storage=} storage padrao `localStorage`
 * @returns {boolean} true se copiou
 */
export function migrateStorageKey(antiga, nova, storage) {
    const ls = storage || defaultStorage();
    if (!ls) {
        return false;
    }
    try {
        const v = ls.getItem(antiga);
        if (v != null && ls.getItem(nova) == null) {
            ls.setItem(nova, v);
            return true;
        }
    } catch (e) {
        // storage bloqueado / cota: segue com o padrao.
    }
    return false;
}

/**
 * Larguras de coluna de uma grade antiga (`<legacyPrefix><storageKey>`, JSON
 * `{campo: px}`) -> chave do DataGrid (`dk-data-grid-col-widths-<storageKey>`).
 * @param {string} storageKey
 * @param {string} legacyPrefix prefixo que a grade antiga usava
 * @param {Storage=} storage
 */
export function migrateGridWidths(storageKey, legacyPrefix, storage) {
    if (!legacyPrefix) {
        return false;
    }
    return migrateStorageKey(legacyPrefix + storageKey, GRID_WIDTHS_PREFIX + storageKey, storage);
}

/**
 * Varre o storage uma vez e migra tudo o que encontrar:
 *  - toda chave que comeca com um dos `gridPrefixes` -> larguras do DataGrid;
 *  - cada par de `keys` (`{antiga: nova}` ou `[{legacy, key}]`).
 * Chamar uma vez no init da tela.
 *
 * @param {{gridPrefixes?: string[], keys?: Object<string,string>|{legacy: string, key: string}[], storage?: Storage}=} opts
 * @returns {string[]} chaves novas gravadas agora
 */
export function migrateLegacyStorage(opts) {
    const o = opts || {};
    const ls = o.storage || defaultStorage();
    const migradas = [];
    if (!ls) {
        return migradas;
    }
    const chaves = [];
    try {
        for (let i = 0; i < ls.length; i++) {
            chaves.push(ls.key(i));
        }
    } catch (e) {
        return migradas;
    }
    (o.gridPrefixes || []).forEach((prefixo) => {
        chaves.forEach((k) => {
            if (k && prefixo && k.indexOf(prefixo) === 0) {
                const sufixo = k.slice(prefixo.length);
                if (migrateGridWidths(sufixo, prefixo, ls)) {
                    migradas.push(GRID_WIDTHS_PREFIX + sufixo);
                }
            }
        });
    });
    const pares = Array.isArray(o.keys)
        ? o.keys
        : Object.keys(o.keys || {}).map((legacy) => ({legacy, key: o.keys[legacy]}));
    pares.forEach((p) => {
        if (p && migrateStorageKey(p.legacy, p.key, ls)) {
            migradas.push(p.key);
        }
    });
    return migradas;
}

function lerJson(bruto) {
    try {
        return JSON.parse(bruto);
    } catch (e) {
        return bruto;
    }
}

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
export function createLocalStoreWithLegacy(namespace, legacyKeys, opts) {
    const prefixo = STORE_PREFIX + (namespace || 'screen') + ':';
    const legados = legacyKeys || {};
    const ls = () => (opts && opts.storage) || defaultStorage();
    const gravar = (key, value) => {
        try {
            if (ls()) {
                ls().setItem(prefixo + key, JSON.stringify(value));
            }
        } catch (e) {
            // sem storage: vale so nesta sessao
        }
    };
    return {
        get(key) {
            try {
                const s = ls();
                if (!s) {
                    return Promise.resolve(null);
                }
                const bruto = s.getItem(prefixo + key);
                if (bruto != null) {
                    return Promise.resolve(lerJson(bruto));
                }
                const def = legados[key];
                const antiga = typeof def === 'string' ? def : (def && def.key);
                const antigo = antiga ? s.getItem(antiga) : null;
                if (antigo == null) {
                    return Promise.resolve(null);
                }
                const valor = def && typeof def.transform === 'function' ? def.transform(lerJson(antigo)) : lerJson(antigo);
                if (valor != null) {
                    gravar(key, valor);
                }
                return Promise.resolve(valor == null ? null : valor);
            } catch (e) {
                return Promise.resolve(null);
            }
        },
        set(key, value) {
            gravar(key, value);
            return Promise.resolve();
        },
        remove(key) {
            try {
                if (ls()) {
                    ls().removeItem(prefixo + key);
                }
            } catch (e) {
                // idem
            }
            return Promise.resolve();
        }
    };
}
