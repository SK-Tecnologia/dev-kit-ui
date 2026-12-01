import {Pagination as PaginationCore} from '@sk-tecnologia/dev-kit-ui';
import {useComponent} from './internal/useComponent.js';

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
export function Pagination({page, pageSize, total, pageSizes, onPageChange, className}) {
    const ref = useComponent(
        () => new PaginationCore({}),
        (inst, el) => {
            inst.options = {page, pageSize, total, pageSizes, onPageChange};
            inst.mount(el);
        },
        [page, pageSize, total, pageSizes, onPageChange]
    );

    return <div ref={ref} className={className} />;
}

export default Pagination;
