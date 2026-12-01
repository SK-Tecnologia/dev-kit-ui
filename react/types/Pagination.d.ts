/**
 * Pagination "< anterior / X-Y de Z / proximo >" + seletor de tamanho.
 * Controlado: `page`/`pageSize` vem do estado do consumidor e
 * `onPageChange` avisa a intencao de mudar.
 *
 * @param {Object} props
 * @param {number} props.page pagina atual, base 1
 * @param {number} props.pageSize
 * @param {number} props.total total de registros
 * @param {number[]=} props.pageSizes
 * @param {(e: {page: number, pageSize: number}) => void} props.onPageChange
 * @param {string=} props.className
 */
export function Pagination({ page, pageSize, total, pageSizes, onPageChange, className }: {
    page: number;
    pageSize: number;
    total: number;
    pageSizes?: number[] | undefined;
    onPageChange: (e: {
        page: number;
        pageSize: number;
    }) => void;
    className?: string | undefined;
}): import("react").JSX.Element;
export default Pagination;
