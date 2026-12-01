/**
 * preferences.js
 * ----------------------------------------------------------------------------
 * Store de preferencias no servidor para o CrudScreen (`options.store`):
 * mesma interface do `createLocalStore` do core (`get`/`set`/`remove`,
 * async), gravando por usuario no backend do addon (tabela de preferencias,
 * ex.: MTL_TELACONFIG via PreferenciaTelaControllerSP).
 *
 *   const call = createServiceCaller(ServiceProxy, 'meu-addon@PreferenciaTelaControllerSP');
 *   new CrudScreen({..., store: createServerStore({call, screen: 'MMS_ApontamentoOs',
 *       fallback: DevKitUI.schema.createLocalStore('mms-apontamentoos')})});
 *
 * Contrato do backend (metodos via `call.request`):
 *   obterPreferencias({tela})                    -> {valores: {chave: json}, origem: {chave: 'U'|'G'}, podeGlobal}
 *   salvarPreferencia({tela, chave, valor, escopo: 'U'|'G'})
 *   restaurarPreferencia({tela, chave, escopo: 'U'|'G'})
 *
 * - `get` carrega tudo numa chamada so (cache por instancia); `reload()` limpa.
 * - `fallback` migra o que ja estava no navegador: chave sem valor no
 *   servidor mas com valor no fallback e' devolvida e enviada ao servidor.
 * - `set(key, value, {scope: 'global'})` grava o padrao de todos os usuarios
 *   (o backend exige permissao); `canShare()` diz se o usuario pode.
 */

function parse(json) {
    if (json == null || json === '') {
        return null;
    }
    if (typeof json !== 'string') {
        return json;
    }
    try {
        return JSON.parse(json);
    } catch (e) {
        return null;
    }
}

/**
 * @param {{call: Function & {request: Function}, screen: string,
 *   fallback?: {get(key): *, set?(key, value): *}, methods?: {load?: string, save?: string, restore?: string}}} opts
 * @returns {{get(key: string): Promise<*>, set(key: string, value: *, opts?: {scope?: 'user'|'global'}): Promise<void>,
 *   remove(key: string, opts?: {scope?: 'user'|'global'}): Promise<void>, canShare(): Promise<boolean>,
 *   origin(key: string): Promise<'U'|'G'|null>, reload(): void}}
 */
export function createServerStore(opts) {
    const o = opts || {};
    if (!o.call || typeof o.call.request !== 'function') {
        throw new Error('createServerStore: informe `call` (createServiceCaller).');
    }
    if (!o.screen) {
        throw new Error('createServerStore: informe `screen` (codigo da tela).');
    }
    const m = {load: 'obterPreferencias', save: 'salvarPreferencia', restore: 'restaurarPreferencia', ...(o.methods || {})};
    let cache = null;

    function carregar() {
        if (!cache) {
            cache = o.call.request(m.load, {tela: o.screen}).then((r) => ({
                valores: {...((r && r.valores) || {})},
                origem: {...((r && r.origem) || {})},
                podeGlobal: !!(r && r.podeGlobal)
            }), (e) => {
                cache = null;
                throw e;
            });
        }
        return cache;
    }

    const escopo = (opcoes) => (opcoes && opcoes.scope === 'global' ? 'G' : 'U');

    const store = {
        get(key) {
            return carregar().then((p) => {
                const valor = parse(p.valores[key]);
                if (valor != null || !o.fallback || typeof o.fallback.get !== 'function') {
                    return valor;
                }
                return Promise.resolve(o.fallback.get(key)).then((local) => {
                    if (local == null) {
                        return null;
                    }
                    // migra o que estava no navegador; falha de rede nao impede a tela de usar o valor
                    return store.set(key, local).then(() => local, () => local);
                }, () => null);
            });
        },
        set(key, value, opcoes) {
            const valor = JSON.stringify(value == null ? {} : value);
            const e = escopo(opcoes);
            return o.call.request(m.save, {tela: o.screen, chave: key, valor, escopo: e}).then(() => {
                if (cache) {
                    return cache.then((p) => {
                        if (e === 'U' || p.origem[key] !== 'U') {
                            p.valores[key] = valor;
                            p.origem[key] = e;
                        }
                    }, () => undefined);
                }
                return undefined;
            });
        },
        remove(key, opcoes) {
            const e = escopo(opcoes);
            return o.call.request(m.restore, {tela: o.screen, chave: key, escopo: e}).then(() => {
                cache = null;
            });
        },
        canShare() {
            return carregar().then((p) => p.podeGlobal, () => false);
        },
        origin(key) {
            return carregar().then((p) => p.origem[key] || null, () => null);
        },
        reload() {
            cache = null;
        }
    };
    return store;
}
