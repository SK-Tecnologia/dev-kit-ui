/**
 * field-schema.js
 * ----------------------------------------------------------------------------
 * Carregamento dinamico de campos: funcoes puras que juntam o ESQUEMA (o que
 * os campos SAO, vindo do servidor/dicionario: tipo, opcoes, obrigatoriedade
 * de origem) com o LAYOUT salvo (como o usuario quer VER: aba, ordem, rotulo,
 * grupo, visivel). O resultado e o layout que o DynamicPanel desenha e que o
 * FieldLayoutEditor edita.
 *
 *   const schema = await api.campos();          // {fields, tabs?} ou fields[]
 *   const salvo = await store.get('form');      // {tabs} ou null
 *   const layout = mergeSchemaLayout(schema, salvo);
 *   new DynamicPanel({layout, data}).mount(el);
 *   // depois do FieldLayoutEditor:
 *   store.set('form', toLayoutOverrides(layoutEditado));
 *
 * Regras da fusao (mesma ideia do "obter ou semear layout" do motor de telas):
 *   - campo do esquema que o layout nao conhece entra OCULTO na aba dele (vai
 *     para "Campos disponiveis" do editor) - so quando nao ha layout salvo ele
 *     entra com o `visible` do proprio esquema;
 *   - campo do layout que o esquema nao tem mais e descartado;
 *   - `type`, `options` e demais chaves do esquema sempre vencem; o layout so
 *     sobrescreve apresentacao (`label`, `order`, `visible`, `group`,
 *     `defaultValue`) e so APERTA `required`/`readOnly` (o que o esquema marca
 *     como obrigatorio/protegido continua assim).
 *
 * Tambem aqui: `createLocalStore` (persistencia padrao das configuracoes em
 * localStorage, com a mesma interface async que um store de servidor) e
 * `validateRequired` (o DynamicFields so marca o asterisco; quem valida e o
 * host - ou o CrudScreen/LinkedTabs, que usam esta funcao).
 */

/** Propriedades de apresentacao que o layout salvo pode sobrescrever. */
export const LAYOUT_FIELD_PROPERTIES = Object.freeze(['label', 'order', 'visible', 'group', 'defaultValue']);

const VERDADEIROS = new Set([true, 'true', 'S', 's', 'Y', 'y', 1, '1']);

/** true para os formatos de flag aceitos (true, 'S', 'Y', 1...). */
export function isTruthyFlag(valor) {
    return VERDADEIROS.has(valor);
}

function visivel(valor) {
    return !(valor === false || valor === 'false' || valor === 'N' || valor === 'n' || valor === 0 || valor === '0');
}

/**
 * @typedef {Object} SchemaField
 * @property {string} field
 * @property {string=} label
 * @property {string=} type tipo do DynamicFields ('text', 'lookup', 'list'...)
 * @property {boolean=} required obrigatorio na origem (o layout nao relaxa)
 * @property {boolean=} readOnly protegido na origem (o layout nao relaxa)
 * @property {{value, label?}[]=} options
 * @property {string=} group
 * @property {number=} order
 * @property {boolean=} visible visivel quando NAO ha layout salvo (default true)
 * @property {string=} tab id da aba de origem (default: primeira aba)
 * @property {*=} defaultValue
 */

/**
 * @typedef {Object} FieldSchema
 * @property {SchemaField[]} fields
 * @property {{id, title?, icon?, order?}[]=} tabs abas de origem
 */

/**
 * Normaliza o esquema: aceita `fields[]` ou `{fields, tabs}`; descarta campo
 * sem `field` e repetido (vale o primeiro).
 *
 * @param {FieldSchema|SchemaField[]|null|undefined} schema
 * @returns {{fields: SchemaField[], tabs: Object[]}}
 */
export function normalizeSchema(schema) {
    const bruto = Array.isArray(schema) ? {fields: schema} : (schema || {});
    const vistos = new Set();
    const fields = [];
    (bruto.fields || []).forEach((f) => {
        if (!f || f.field == null || String(f.field) === '') {
            return;
        }
        const chave = String(f.field);
        if (vistos.has(chave)) {
            return;
        }
        vistos.add(chave);
        fields.push({...f, field: chave});
    });
    const tabs = (bruto.tabs || []).filter((t) => t && t.id != null).map((t) => ({...t, id: String(t.id)}));
    return {fields, tabs};
}

function ordenar(lista) {
    return lista
        .map((item, indice) => ({item, indice}))
        .sort((a, b) => {
            const oa = Number.isFinite(Number(a.item.order)) && a.item.order != null ? Number(a.item.order) : Infinity;
            const ob = Number.isFinite(Number(b.item.order)) && b.item.order != null ? Number(b.item.order) : Infinity;
            return oa !== ob ? oa - ob : a.indice - b.indice;
        })
        .map((x) => x.item);
}

/**
 * Junta esquema e layout salvo (ver regras no topo do arquivo).
 *
 * @param {FieldSchema|SchemaField[]} schema
 * @param {{tabs: Object[]}|Object[]|null=} saved layout salvo (saida de toLayoutOverrides ou do FieldLayoutEditor)
 * @param {{defaultTabId?: string, defaultTabTitle?: string}=} opts
 * @returns {{tabs: Object[]}} abas com TODOS os campos do esquema (os ocultos
 *   com `visible: false`), ordenadas por `order`
 */
export function mergeSchemaLayout(schema, saved, opts) {
    const o = opts || {};
    const {fields, tabs: abasEsquema} = normalizeSchema(schema);
    const porCampo = new Map(fields.map((f) => [f.field, f]));
    const abasSalvas = Array.isArray(saved) ? saved : (saved && Array.isArray(saved.tabs) ? saved.tabs : null);
    const temSalvo = !!(abasSalvas && abasSalvas.length);

    let abas;
    if (temSalvo) {
        // Titulo/icone/etc. do esquema valem como padrao: o salvo so sobrescreve o que trouxer.
        const esquemaPorId = new Map(abasEsquema.map((t) => [String(t.id), t]));
        abas = ordenar(abasSalvas.filter((t) => t && t.id != null)).map((t) => {
            const definidos = {};
            Object.keys(t).forEach((k) => {
                if (t[k] !== undefined && t[k] !== null && t[k] !== '') {
                    definidos[k] = t[k];
                }
            });
            return {...(esquemaPorId.get(String(t.id)) || {}), ...definidos, id: String(t.id), fields: []};
        });
        abasEsquema.forEach((t) => {
            if (!abas.some((a) => a.id === t.id)) {
                abas.push({...t, fields: []});
            }
        });
    } else {
        abas = ordenar(abasEsquema).map((t) => ({...t, fields: []}));
    }
    if (!abas.length) {
        abas.push({id: o.defaultTabId || 'main', title: o.defaultTabTitle || 'Dados', fields: []});
    }
    const abaPorId = new Map(abas.map((a) => [a.id, a]));
    const colocados = new Set();

    if (temSalvo) {
        abasSalvas.forEach((t) => {
            if (!t || t.id == null) {
                return;
            }
            const aba = abaPorId.get(String(t.id));
            ordenar(t.fields || []).forEach((salvo) => {
                const chave = salvo && salvo.field != null ? String(salvo.field) : null;
                const base = chave != null ? porCampo.get(chave) : null;
                if (!base || colocados.has(chave)) {
                    return;
                }
                colocados.add(chave);
                const campo = {...base};
                LAYOUT_FIELD_PROPERTIES.forEach((p) => {
                    if (salvo[p] !== undefined) {
                        campo[p] = salvo[p];
                    }
                });
                campo.visible = visivel(salvo.visible);
                campo.required = isTruthyFlag(base.required) || isTruthyFlag(salvo.required);
                campo.readOnly = isTruthyFlag(base.readOnly) || isTruthyFlag(salvo.readOnly);
                delete campo.tab;
                aba.fields.push(campo);
            });
        });
    }

    ordenar(fields).forEach((base) => {
        if (colocados.has(base.field)) {
            return;
        }
        const aba = (base.tab != null && abaPorId.get(String(base.tab))) || abas[0];
        const campo = {...base};
        delete campo.tab;
        campo.required = isTruthyFlag(base.required);
        campo.readOnly = isTruthyFlag(base.readOnly);
        campo.visible = temSalvo ? false : visivel(base.visible);
        aba.fields.push(campo);
    });

    abas.forEach((aba, i) => {
        aba.order = i + 1;
        let n = 0;
        aba.fields.forEach((f) => {
            if (f.visible) {
                n += 1;
                f.order = n;
            } else {
                f.order = null;
            }
        });
        aba.fields = aba.fields.filter((f) => f.visible).concat(aba.fields.filter((f) => !f.visible));
    });
    return {tabs: abas};
}

const CHAVES_ABA = ['id', 'title', 'icon', 'order', 'visible'];
const CHAVES_CAMPO = ['field', 'label', 'order', 'visible', 'group', 'required', 'readOnly', 'defaultValue'];

/**
 * Reduz um layout (do FieldLayoutEditor/mergeSchemaLayout) ao que vale a pena
 * persistir: so apresentacao, sem `type`/`options` (que sempre vem do esquema).
 * Chaves extras da aba listadas em `keepTabKeys` sao mantidas (ex.: `source`).
 *
 * @param {{tabs: Object[]}|Object[]} layout
 * @param {{keepTabKeys?: string[], keepFieldKeys?: string[]}=} opts
 * @returns {{tabs: Object[]}}
 */
export function toLayoutOverrides(layout, opts) {
    const o = opts || {};
    const chavesAba = CHAVES_ABA.concat(o.keepTabKeys || []);
    const chavesCampo = CHAVES_CAMPO.concat(o.keepFieldKeys || []);
    const abas = Array.isArray(layout) ? layout : ((layout && layout.tabs) || []);
    return {
        tabs: abas.map((aba, i) => {
            const saida = {};
            chavesAba.forEach((k) => {
                if (aba[k] !== undefined) {
                    saida[k] = aba[k];
                }
            });
            saida.id = String(aba.id);
            if (saida.order == null) {
                saida.order = i + 1;
            }
            saida.fields = (aba.fields || []).map((f) => {
                const c = {};
                chavesCampo.forEach((k) => {
                    if (f[k] !== undefined) {
                        c[k] = f[k];
                    }
                });
                return c;
            });
            return saida;
        })
    };
}

/**
 * Aplica a configuracao salva das abas de vinculo (store 'linkedTabs',
 * `{tabs}` de toLayoutOverrides) sobre as abas da tela: titulo, icone, ordem,
 * visivel e - nas abas com `fields` - ordem/rotulo/visivel/grupo de cada
 * campo. Aba sem configuracao salva vai para o fim, na ordem original.
 * E' o que o CrudScreen faz em `getLinkedTabs`; exposto para telas que usam
 * LinkedTabs direto.
 *
 * @param {Object[]} tabs abas da tela (LinkedTab; funcoes preservadas)
 * @param {{tabs: Object[]}|Object[]|null=} saved
 * @param {{includeHidden?: boolean}=} opts `includeHidden` mantem as ocultas (para o editor)
 * @returns {Object[]} copias ordenadas
 */
export function mergeLinkedTabs(tabs, saved, opts) {
    const o = opts || {};
    const salvo = Array.isArray(saved) ? saved : (saved && Array.isArray(saved.tabs) ? saved.tabs : []);
    const porId = new Map(salvo.map((t) => [String(t.id), t]));
    const fim = salvo.length;
    const abas = (tabs || []).map((t, i) => {
        const s = porId.get(String(t.id));
        const aba = {...t};
        if (s) {
            ['title', 'icon', 'order'].forEach((k) => {
                if (s[k] != null && s[k] !== '') {
                    aba[k] = s[k];
                }
            });
            aba.visible = s.visible !== false && visivel(t.visible);
        } else if (aba.order == null) {
            aba.order = fim + i + 1;
        }
        if (Array.isArray(t.fields) && t.fields.length && typeof t.render !== 'function') {
            const merged = mergeSchemaLayout({fields: t.fields}, s && s.fields ? [{id: 'x', fields: s.fields}] : null);
            aba.fields = merged.tabs[0].fields;
        }
        return aba;
    });
    const ordenadas = abas.map((t, i) => ({t, i})).sort((x, y) => {
        const ox = x.t.order == null ? Infinity : Number(x.t.order);
        const oy = y.t.order == null ? Infinity : Number(y.t.order);
        return ox !== oy ? ox - oy : x.i - y.i;
    }).map((x) => x.t);
    return o.includeHidden ? ordenadas : ordenadas.filter((t) => visivel(t.visible));
}

/**
 * Abas de vinculo (saida de mergeLinkedTabs com `includeHidden`) no formato
 * do FieldLayoutEditor: sem funcoes, `hasFields` nas abas com campos.
 *
 * @param {Object[]} tabs
 * @returns {Object[]}
 */
export function toLinkedTabsEditorTabs(tabs) {
    const semFuncoes = (obj, extra) => {
        const c = {};
        Object.keys(obj).forEach((k) => {
            if (typeof obj[k] !== 'function' && (!extra || extra.indexOf(k) === -1)) {
                c[k] = obj[k];
            }
        });
        return c;
    };
    return (tabs || []).map((t) => ({
        ...semFuncoes(t, ['fields', 'columns']),
        id: String(t.id),
        title: t.title,
        icon: t.icon,
        visible: visivel(t.visible),
        removable: t.removable === true,
        hasFields: typeof t.render !== 'function' && Array.isArray(t.fields) && t.fields.length > 0,
        fields: (t.fields || []).map((f) => semFuncoes(f))
    }));
}

/**
 * Campos obrigatorios sem valor. Considera so os visiveis e editaveis.
 *
 * @param {Object[]} fields campos (de uma aba, de `normalizeLayout().fields` ou de groups)
 * @param {Object} data
 * @returns {{field: string, label: string}[]}
 */
export function validateRequired(fields, data) {
    const d = data || {};
    return (fields || []).filter((f) => f && visivel(f.visible) && isTruthyFlag(f.required) && !isTruthyFlag(f.readOnly))
        .filter((f) => {
            const v = d[f.field];
            return v == null || (typeof v === 'string' && v.trim() === '');
        })
        .map((f) => ({field: String(f.field), label: f.label || String(f.field)}));
}

/**
 * Store padrao das configuracoes de tela (colunas, layout do formulario,
 * abas): localStorage sob `<namespace>:<chave>`, com a interface async que um
 * store de servidor teria. Falha de storage (modo privado, cota) nunca lanca:
 * `get` devolve null e `set` ignora.
 *
 * @param {string} namespace
 * @returns {{get(key: string): Promise<*>, set(key: string, value: *): Promise<void>, remove(key: string): Promise<void>}}
 */
export function createLocalStore(namespace) {
    const prefixo = 'dk-' + (namespace || 'screen') + ':';
    const ls = () => (typeof window !== 'undefined' && window.localStorage) || null;
    return {
        get(key) {
            try {
                const bruto = ls() && ls().getItem(prefixo + key);
                return Promise.resolve(bruto ? JSON.parse(bruto) : null);
            } catch (e) {
                return Promise.resolve(null);
            }
        },
        set(key, value) {
            try {
                if (ls()) {
                    ls().setItem(prefixo + key, JSON.stringify(value));
                }
            } catch (e) {
                // sem storage: a configuracao vale so nesta sessao
            }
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
