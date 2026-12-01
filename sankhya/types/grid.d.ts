/**
 * grid.js
 * ----------------------------------------------------------------------------
 * Colunas e opcoes de grade (formato `{codCampo, label, ordem, visivel...}`
 * dos servicos e da grade antiga) <-> DataGrid / GridColumnConfig.
 */
/** getRowKey por nome de coluna: `rowKey('SEQUENCIA')` -> `r => r.SEQUENCIA`. */
export function rowKey(coluna: any): (r: any) => any;
/**
 * Colunas `{codCampo,label,ordem,visivel,formatar,editavel,ordenavel,larguraPadrao}`
 * -> DataGrid `{field,label,order,visible,format,editable,sortable,defaultWidth,html}`.
 * `opts.html`: codCampo cujo `formatar` devolve HTML. Coluna ja no formato
 * novo (`field` sem `codCampo`) passa igual.
 * @param {Object[]} colunas
 * @param {{html?: string[]}=} opts
 */
export function toGridColumns(colunas: any[], opts?: {
    html?: string[];
} | undefined): any[];
/** DataGrid columns -> colunas `{codCampo,label,ordem,visivel,editavel,formatar}`. */
export function fromGridColumns(columns: any): any;
/**
 * Opcoes da grade antiga (chaves em portugues) -> DataGrid. Chaves ja em
 * ingles passam. `chaveLinha` (funcao ou nome de coluna) vira `getRowKey`.
 * @param {Object} o
 * @param {{html?: string[]}=} opts repassado a toGridColumns
 */
export function toGridOptions(o: any, opts?: {
    html?: string[];
} | undefined): {};
/**
 * Configuracao de colunas salva no servidor
 * `{colunas, colunasPadrao, mostrarSomenteSelecionadas}` -> `GridColumnConfig.load`
 * `{columns, defaultColumns?, showOnlySelected}` (tambem o valor da chave
 * 'grid' do store do CrudScreen).
 */
export function toColumnConfig(d: any): {
    columns: any;
    showOnlySelected: boolean;
};
/** `{columns:[{field,order,visible,label?}], showOnlySelected}` -> `{colunas, mostrarSomenteSelecionadas}`. */
export function fromColumnConfig(d: any): {
    colunas: any;
    mostrarSomenteSelecionadas: boolean;
};
