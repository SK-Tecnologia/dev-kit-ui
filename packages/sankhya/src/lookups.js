/**
 * lookups.js
 * ----------------------------------------------------------------------------
 * Pesquisa dos campos `lookup` ligada ao backend de campos dinamicos do addon
 * (CamposDinamicosControllerSP): autocomplete, lupa em cartoes com os campos
 * da tabela vinculada e a escolha desses campos.
 *
 *   const campos = createServiceCaller(ServiceProxy, 'meu-addon@CamposDinamicosControllerSP');
 *   lookups: {CODEMP: createLookupSource({call: campos, table: 'TGFCAB', field: 'CODEMP', targetTable: 'TSIEMP'})}
 *
 * Contrato do backend (via `call.request`):
 *   pesquisar({tabela, campo, termo, campos?, limite?})
 *     -> {itens: [{codigo, descricao, idOculto?, valores?: {CAMPO: valor}}]}
 *   camposPesquisa({tabela, campo})
 *     -> {tabelaAlvo, campos: [{nome, descricao, tipo, opcoes?: [{valor, descricao}], apresentacao?}]}
 *
 * A tabela vinculada e resolvida no servidor pela ligacao do dicionario
 * (TDDLGC -> chave primaria da tabela alvo); o front so conhece tabela + campo.
 */
import {pick, flag} from './internal.js';
import {mapFieldType} from './fields.js';
import {toListOptions, toSearchItems} from './lists.js';

/**
 * Campos da tabela vinculada (resposta de `camposPesquisa`) -> `SearchModalField[]`.
 * Aceita `{campos}` ou o array. `apresentacao` (quando o backend manda) vira
 * `visible`: so os de apresentacao entram no padrao inicial dos cartoes.
 *
 * @param {Object[]|{campos?: Object[], fields?: Object[]}|null} corpoOuLista
 * @returns {{field: string, label: string, type: string, options?: Object[], visible?: boolean}[]}
 */
export function toSearchFields(corpoOuLista) {
    const lista = Array.isArray(corpoOuLista)
        ? corpoOuLista
        : ((corpoOuLista && (corpoOuLista.campos || corpoOuLista.fields)) || []);
    return lista.filter(Boolean).map((c) => {
        const tipo = mapFieldType({...c, pesquisa: false});
        const f = {
            field: pick(c, 'field', 'nome', 'nomeCampo', 'codCampo'),
            label: pick(c, 'label', 'descricao', 'rotulo') || pick(c, 'field', 'nome', 'nomeCampo', 'codCampo'),
            type: tipo === 'lookup' || tipo === 'textarea' ? 'text' : tipo
        };
        const opcoes = c.options || c.opcoes;
        if (opcoes && opcoes.length) {
            f.options = toListOptions(opcoes);
            if (f.type === 'text') {
                f.type = 'list';
            }
        }
        const apresentacao = c.visible !== undefined ? c.visible : c.apresentacao;
        if (apresentacao !== undefined && apresentacao !== null) {
            f.visible = flag(apresentacao);
        }
        return f;
    }).filter((f) => f.field);
}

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
export function createLookupSource(opts) {
    const o = opts || {};
    if (!o.call || typeof o.call.request !== 'function') {
        throw new Error('createLookupSource: informe `call` (createServiceCaller).');
    }
    if (!o.table || !o.field) {
        throw new Error('createLookupSource: informe `table` e `field`.');
    }
    const m = {search: 'pesquisar', fields: 'camposPesquisa', ...(o.methods || {})};
    const def = {
        search(term, ctx) {
            const c = ctx || {};
            const req = {tabela: o.table, campo: o.field, termo: term == null ? '' : String(term)};
            if (Array.isArray(c.fields)) {
                req.campos = c.fields;
            }
            if (c.limit > 0) {
                req.limite = c.limit;
            }
            return Promise.resolve(o.call.request(m.search, req)).then(toSearchItems);
        },
        searchStoreKey: o.targetTable || (o.table + '.' + o.field)
    };
    if (o.title) {
        def.title = o.title;
    }
    if (o.cards !== false) {
        let cache = null;
        def.loadSearchFields = () => {
            if (!cache) {
                cache = Promise.resolve(o.call.request(m.fields, {tabela: o.table, campo: o.field}))
                    .then(toSearchFields, (e) => {
                        cache = null; // tenta de novo no proximo open
                        throw e;
                    });
            }
            return cache;
        };
    }
    return def;
}
