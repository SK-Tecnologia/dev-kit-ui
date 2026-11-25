import {SkPaginador as SkPaginadorCore} from '@sk-ui/core';
import {useSkComponent} from './internal/useSkComponent.js';

/**
 * Paginador "< anterior / X-Y de Z / proximo >" + seletor de tamanho.
 * Controlado: `pagina`/`tamanhoPagina` vem do estado do consumidor e
 * `onMudarPagina` avisa a intencao de mudar.
 *
 * @param {Object} props
 * @param {number} props.pagina pagina atual, base 1
 * @param {number} props.tamanhoPagina
 * @param {number} props.total total de registros
 * @param {number[]=} props.tamanhosPagina
 * @param {(e: {pagina: number, tamanhoPagina: number}) => void} props.onMudarPagina
 * @param {string=} props.className
 */
export function SkPaginador({pagina, tamanhoPagina, total, tamanhosPagina, onMudarPagina, className}) {
    const ref = useSkComponent(
        () => new SkPaginadorCore({}),
        (inst, el) => {
            inst.options = {pagina, tamanhoPagina, total, tamanhosPagina, onMudarPagina};
            inst.mount(el);
        },
        [pagina, tamanhoPagina, total, tamanhosPagina, onMudarPagina]
    );

    return <div ref={ref} className={className} />;
}

export default SkPaginador;
