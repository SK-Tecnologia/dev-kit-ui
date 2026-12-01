/**
 * grid.js
 * ----------------------------------------------------------------------------
 * Colunas e opcoes de grade (formato `{codCampo, label, ordem, visivel...}`
 * dos servicos e da grade antiga) <-> DataGrid / GridColumnConfig.
 */

/** getRowKey por nome de coluna: `rowKey('SEQUENCIA')` -> `r => r.SEQUENCIA`. */
export function rowKey(coluna) {
    return (r) => (r == null ? r : r[coluna]);
}

/**
 * Colunas `{codCampo,label,ordem,visivel,formatar,editavel,ordenavel,larguraPadrao}`
 * -> DataGrid `{field,label,order,visible,format,editable,sortable,defaultWidth,html}`.
 * `opts.html`: codCampo cujo `formatar` devolve HTML. Coluna ja no formato
 * novo (`field` sem `codCampo`) passa igual.
 * @param {Object[]} colunas
 * @param {{html?: string[]}=} opts
 */
export function toGridColumns(colunas, opts) {
    const html = (opts && opts.html) || [];
    return (colunas || []).map((c) => {
        if (c.field && !c.codCampo) {
            return c;
        }
        const col = {field: c.codCampo, label: c.label, order: c.ordem, visible: c.visivel !== false, editable: !!c.editavel};
        if (c.ordenavel != null) {
            col.sortable = c.ordenavel !== false;
        }
        if (c.larguraPadrao != null) {
            col.defaultWidth = c.larguraPadrao;
        }
        if (c.formatar) {
            col.format = c.formatar;
        }
        if (c.html || html.indexOf(c.codCampo) >= 0) {
            col.html = true;
        }
        return col;
    });
}

/** DataGrid columns -> colunas `{codCampo,label,ordem,visivel,editavel,formatar}`. */
export function fromGridColumns(columns) {
    return (columns || []).map((c) => {
        const col = {codCampo: c.field, label: c.label, ordem: c.order, visivel: c.visible !== false, editavel: !!c.editable};
        if (c.format) {
            col.formatar = c.format;
        }
        return col;
    });
}

const GRID_KEYS = {
    linhas: 'rows', vazio: 'emptyText', chaveArmazenamento: 'storageKey',
    linhaSelecionadaChave: 'selectedRowKey', onSelecionarLinha: 'onRowSelect', onAbrirLinha: 'onRowOpen',
    onEditarCelula: 'onCellEdit', simples: 'plain', redimensionavel: 'resizable',
    reordenavelColunas: 'reorderableColumns', onReordenarColuna: 'onColumnReorder', filtravel: 'filterable',
    selecaoMultipla: 'multiSelect', linhasSelecionadasChaves: 'selectedRowKeys',
    onAlterarSelecaoMultipla: 'onSelectionChange', totais: 'totals', ordenavel: 'sortable',
    onConfigurar: 'onConfigure'
};

/**
 * Opcoes da grade antiga (chaves em portugues) -> DataGrid. Chaves ja em
 * ingles passam. `chaveLinha` (funcao ou nome de coluna) vira `getRowKey`.
 * @param {Object} o
 * @param {{html?: string[]}=} opts repassado a toGridColumns
 */
export function toGridOptions(o, opts) {
    const out = {};
    Object.keys(o || {}).forEach((k) => {
        if (k === 'colunas' || k === 'columns') {
            out.columns = toGridColumns(o[k], opts);
        } else if (k === 'chaveLinha') {
            out.getRowKey = typeof o[k] === 'string' ? rowKey(o[k]) : o[k];
        } else {
            out[GRID_KEYS[k] || k] = o[k];
        }
    });
    return out;
}

function colunasConfig(cs) {
    return (cs || []).map((c) => ({field: c.codCampo, label: c.label, order: c.ordem, visible: c.visivel !== false}));
}

/**
 * Configuracao de colunas salva no servidor
 * `{colunas, colunasPadrao, mostrarSomenteSelecionadas}` -> `GridColumnConfig.load`
 * `{columns, defaultColumns?, showOnlySelected}` (tambem o valor da chave
 * 'grid' do store do CrudScreen).
 */
export function toColumnConfig(d) {
    const out = {columns: colunasConfig(d && d.colunas), showOnlySelected: !!(d && d.mostrarSomenteSelecionadas)};
    if (d && d.colunasPadrao) {
        out.defaultColumns = colunasConfig(d.colunasPadrao);
    }
    return out;
}

/** `{columns:[{field,order,visible,label?}], showOnlySelected}` -> `{colunas, mostrarSomenteSelecionadas}`. */
export function fromColumnConfig(d) {
    return {
        colunas: ((d && d.columns) || []).map((c) => {
            const col = {codCampo: c.field, ordem: c.order, visivel: c.visible !== false};
            if (c.label != null) {
                col.label = c.label;
            }
            return col;
        }),
        mostrarSomenteSelecionadas: !!(d && d.showOnlySelected)
    };
}
