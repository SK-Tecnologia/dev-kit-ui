import {useEffect, useRef} from 'react';

/**
 * Cola generica entre um componente imperativo do @sk-ui/core (construtor +
 * options + mount(el)) e o ciclo de vida do React.
 *
 * O core nao tem binding reativo de proposito: mount() refaz o innerHTML. Aqui
 * isso vira "re-mount sempre que as props mudarem", que e o contrato que um
 * componente React precisa oferecer.
 *
 * @template T
 * @param {() => T} criar roda uma unica vez - devolve a instancia do core
 * @param {(inst: T, el: HTMLElement) => void} montar chamado a cada mudanca de deps
 * @param {unknown[]} deps
 * @returns {import('react').RefObject<HTMLDivElement>} ref do container
 */
export function useSkComponent(criar, montar, deps) {
    const containerRef = useRef(null);
    const instanciaRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) {
            return;
        }
        if (!instanciaRef.current) {
            instanciaRef.current = criar();
        }
        montar(instanciaRef.current, containerRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    useEffect(() => () => {
        if (containerRef.current) {
            containerRef.current.innerHTML = '';
        }
        instanciaRef.current = null;
    }, []);

    return containerRef;
}
