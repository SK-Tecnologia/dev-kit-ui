/** Utilitarios dos testes. */

/** Storage em memoria com a interface do localStorage (+ _dump). */
export function fakeStorage(inicial) {
    const mapa = new Map(Object.entries(inicial || {}));
    return {
        get length() {
            return mapa.size;
        },
        key: (i) => [...mapa.keys()][i] ?? null,
        getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
        setItem: (k, v) => {
            mapa.set(k, String(v));
        },
        removeItem: (k) => {
            mapa.delete(k);
        },
        _dump: () => Object.fromEntries(mapa)
    };
}

/** Remove funcoes e _source/raw para comparar so dados. */
export function dados(x) {
    return JSON.parse(JSON.stringify(x, (k, v) => (k === '_source' || k === 'raw' || k === '_row' ? undefined : v)));
}
