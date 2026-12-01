/**
 * Grade de leitura do core: colunas configuráveis, redimensionar/ordenar/
 * filtrar coluna, edição inline, seleção simples e múltipla, ações por linha,
 * totais e reordenação de coluna por arrasto.
 *
 * Todas as props de `DataGridOptions` do core são aceitas com o mesmo nome.
 * Mudar `columns`, `rows` ou qualquer outra prop de dados redesenha a grade;
 * as callbacks (`on*`) podem ser arrow inline sem custo de re-render.
 *
 *   <DataGrid columns={columns} rows={rows} storageKey="os"
 *             selectedRowKey={sel} onRowSelect={(row) => setSel(row?.id ?? null)} />
 *
 * O `ref` expõe `{instance}` (a instância do core).
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').DataGridOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const DataGrid: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").DataGridOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
}>>;
export default DataGrid;
