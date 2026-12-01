/**
 * layout.js
 * ----------------------------------------------------------------------------
 * Layout de tela (formato abas/campos herdado das antigas MTL_TELA*; hoje vem
 * do dicionario + MTL_TELACONFIG) e
 * configuracao das abas de vinculo <-> `{tabs}` do FieldLayoutEditor /
 * DynamicPanel; abas genericas -> LazySections.
 *
 * O objeto cru fica em `_source` (aba e campo) - a lib preserva chaves
 * desconhecidas - e o caminho de volta (fromLayoutTabs) remescla, para nao
 * perder `tipoExibicao`, `origem`, `tabela`, `largura`...
 */
import {pick, flag, sortedByOrdem} from './internal.js';
import {mapIonIcon, toIonIcon, TAB_ICONS} from './icons.js';

/**
 * Aba "fixa" (o editor nao deixa excluir):
 *  - aba de vinculo (tem `origem`): `origem === 'FIXA'`;
 *  - aba de MTL_TELA (sem `origem`): toda aba cujo codigo NAO e `ABA_<numero>`
 *    (as nativas, ex. PRINCIPAL; as criadas pelo usuario sao ABA_<timestamp>).
 * @param {{origem?: string, codigo?: string}} aba
 */
export function isFixedTab(aba) {
    if (aba.origem != null) {
        return aba.origem === 'FIXA';
    }
    return !/^ABA_\d+$/.test(String(aba.codigo || ''));
}

/**
 * Abas da configuracao de tela (campos com `nomeCampo`) ou de vinculo
 * (campos com `codCampo`) -> `{tabs}` do FieldLayoutEditor/DynamicPanel.
 * `opts.isFixed(aba)` substitui isFixedTab.
 * @param {Object[]} abas
 * @param {{isFixed?: (aba: Object) => boolean}=} opts
 * @returns {{tabs: Object[]}}
 */
export function toLayoutTabs(abas, opts) {
    const fixa = (opts && opts.isFixed) || isFixedTab;
    return {
        tabs: sortedByOrdem(abas).map((a) => {
            const tab = {
                id: a.codigo, title: a.titulo, order: a.ordem, visible: a.ativo !== false,
                hasFields: a.temCampos !== false, removable: !fixa(a),
                fields: sortedByOrdem(a.campos).map((c) => {
                    const temFixo = c.tipoValorPadrao == null ? c.valorPadrao != null : c.tipoValorPadrao === 'FIXO';
                    return {
                        field: pick(c, 'nomeCampo', 'codCampo'), label: c.label || '', order: c.ordem,
                        visible: c.visivel !== false, group: c.grupo || null,
                        required: flag(c.obrigatorio), readOnly: flag(c.protegido),
                        defaultValue: temFixo && c.valorPadrao != null && c.valorPadrao !== '' ? String(c.valorPadrao) : null,
                        _source: c
                    };
                }),
                _source: a
            };
            if (a.icone) {
                tab.icon = mapIonIcon(a.icone);
            }
            return tab;
        })
    };
}

/**
 * `{tabs}` (FieldLayoutEditor.save / getLayout) -> abas no formato de origem.
 * Remescla `_source` e regrava a chave do campo que a origem usava
 * (`nomeCampo` ou `codCampo`). Aba nova do editor (`new-tab-*`, sem
 * `_source`) ganha codigo `ABA_<timestamp + indice>`.
 * @param {{tabs: Object[]}|Object[]} layout
 * @param {{fieldKey?: 'nomeCampo'|'codCampo', now?: () => number}=} opts
 *   `fieldKey` forca a chave dos campos novos; `now` para testes
 */
export function fromLayoutTabs(layout, opts) {
    const o = opts || {};
    const agora = o.now ? o.now() : Date.now();
    const tabs = Array.isArray(layout) ? layout : ((layout && layout.tabs) || []);
    let chavePadrao = o.fieldKey || null;
    if (!chavePadrao) {
        tabs.some((t) => (t.fields || []).some((f) => {
            if (f._source) {
                chavePadrao = f._source.nomeCampo != null ? 'nomeCampo' : 'codCampo';
                return true;
            }
            return false;
        }));
    }
    chavePadrao = chavePadrao || 'nomeCampo';
    return tabs.map((t, i) => {
        const a = {...(t._source || {})};
        a.codigo = t._source
            ? (a.codigo != null ? a.codigo : t.id)
            : (/^new-tab-/.test(String(t.id)) ? 'ABA_' + (agora + i) : t.id);
        a.titulo = t.title;
        a.ordem = t.order != null ? t.order : i + 1;
        a.ativo = t.visible !== false;
        if (t.icon != null) {
            a.icone = toIonIcon(t.icon);
        } else if ('icone' in a) {
            a.icone = null;
        }
        if (t.hasFields === false) {
            a.temCampos = false;
        }
        a.campos = (t.fields || []).map((f, j) => {
            const c = {...(f._source || {})};
            const chave = f._source ? (c.nomeCampo != null ? 'nomeCampo' : 'codCampo') : chavePadrao;
            c[chave] = f.field;
            c.label = f.label;
            c.ordem = f.order != null ? f.order : j + 1;
            c.visivel = f.visible !== false;
            c.grupo = f.group || null;
            c.obrigatorio = !!f.required;
            c.protegido = !!f.readOnly;
            const valor = f.defaultValue != null && f.defaultValue !== '' ? String(f.defaultValue) : null;
            c.tipoValorPadrao = valor != null ? 'FIXO' : 'NENHUM';
            c.valorPadrao = valor;
            return c;
        });
        return a;
    });
}

/** Tabela do dicionario `{codigo, descricao}` -> Source `{id, label, description}` (FieldLayoutEditor.searchSources). */
export function toSourceItem(t) {
    return {id: t.codigo, label: t.codigo, description: t.descricao};
}

/** Campo de tabela `{codigo, descricao}` -> `{field, label}` (FieldLayoutEditor.listSourceFields). */
export function toSourceField(c) {
    return {field: c.codigo, label: c.descricao || c.codigo};
}

/** `onCreateTab` data `{title, icon, source, keyField}` -> `{titulo, tabela, colChave, icone}` (criar aba no servidor). */
export function fromCreateTabData(d) {
    return {
        titulo: d.title,
        tabela: d.source ? d.source.id : null,
        colChave: d.keyField || null,
        icone: toIonIcon(d.icon) || null
    };
}

/**
 * Opcoes do modal de configuracao antigo (callbacks em portugues) ->
 * `FieldLayoutEditor.open`:
 * `{titulo, carregar(done(abas, erro)), salvar(abas, ok, fail), pesquisarTabelas(termo, done),
 *   listarCamposTabela(tabela, done), criarAba(dados, ok, fail), colChavePadrao, permiteSemTabela}`.
 * Com `pesquisarTabelas`/`criarAba` (ou `opts.fieldScope`) o escopo e 'perTab'.
 * @param {Object} o
 * @param {{fieldScope?: 'shared'|'perTab', isFixed?: Function, fieldKey?: string, now?: Function}=} opts
 */
export function toFieldLayoutEditorOptions(o, opts) {
    const x = opts || {};
    const out = {
        title: o.titulo,
        fieldScope: x.fieldScope || (o.pesquisarTabelas || o.criarAba ? 'perTab' : 'shared')
    };
    if (out.fieldScope === 'perTab') {
        out.tabIcons = TAB_ICONS.slice();
    }
    if (o.colChavePadrao) {
        out.defaultKeyField = o.colChavePadrao;
    }
    if (o.permiteSemTabela) {
        out.allowCreateWithoutSource = true;
    }
    if (o.carregar) {
        out.load = (done) => {
            o.carregar((abas, erro) => {
                if (abas == null) {
                    done(null, erro);
                } else {
                    done(toLayoutTabs(abas, x));
                }
            });
        };
    }
    if (o.salvar) {
        out.save = (layout, ok, fail) => {
            o.salvar(fromLayoutTabs(layout, x), ok, fail);
        };
    }
    if (o.pesquisarTabelas) {
        out.searchSources = (term, done) => {
            o.pesquisarTabelas(term, (itens) => {
                done((itens || []).map(toSourceItem));
            });
        };
    }
    if (o.listarCamposTabela) {
        out.listSourceFields = (source, done) => {
            o.listarCamposTabela(source && source.id != null ? source.id : source, (itens) => {
                done((itens || []).map(toSourceField));
            });
        };
    }
    if (o.criarAba) {
        out.onCreateTab = (data, ok, fail) => {
            o.criarAba(fromCreateTabData(data), () => {
                ok();
            }, fail);
        };
    }
    return out;
}

const LAZY_TEXTS = {
    withSource: 'Aba personalizada - {source}',
    withoutSource: 'Aba personalizada - sem tabela vinculada ainda'
};

/**
 * Aba de vinculo generica `{codigo, titulo, tabela, icone}` -> LazySection.
 * @param {Object} aba
 * @param {{texts?: {withSource?: string, withoutSource?: string}, defaultIcon?: string}=} opts
 */
export function toLazySection(aba, opts) {
    const t = {...LAZY_TEXTS, ...((opts && opts.texts) || {})};
    return {
        id: aba.codigo, title: aba.titulo,
        subtitle: aba.tabela ? t.withSource.replace('{source}', aba.tabela) : t.withoutSource,
        icon: mapIonIcon(aba.icone) || (opts && opts.defaultIcon) || 'table',
        _source: aba
    };
}

/** Abas ativas, ordenadas -> LazySection[]. */
export function toLazySections(abas, opts) {
    return sortedByOrdem((abas || []).filter((a) => a.ativo !== false)).map((a) => toLazySection(a, opts));
}

/** Campos da aba `{codCampo|nomeCampo, label, ordem, visivel}` -> colunas do DataGrid (so visiveis, por ordem). */
export function toLazyColumns(campos) {
    return sortedByOrdem((campos || []).filter((c) => c.visivel !== false))
        .map((c, i) => ({field: c.codCampo || c.nomeCampo, label: c.label, order: i + 1}));
}
