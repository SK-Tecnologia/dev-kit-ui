import {useMontagem} from './useMontagem.js';

/**
 * Cola generica entre um componente imperativo do @sk-tecnologia/dev-kit-ui (construtor +
 * options + mount(el)) e o ciclo de vida do React.
 *
 * O core nao tem binding reativo de proposito: mount() refaz o innerHTML. Aqui
 * isso vira "re-mount sempre que as props mudarem", que e o contrato que um
 * componente React precisa oferecer. No unmount chama `destruir()` da
 * instance, quando existir.
 *
 * @template T
 * @param {() => T} criar roda uma unica vez - devolve a instance do core
 * @param {(inst: T, el: HTMLElement) => void} montar chamado a cada mudanca de deps
 * @param {unknown[]} deps
 * @returns {import('react').RefObject<HTMLDivElement>} ref do container
 */
export function useComponent(criar, montar, deps) {
    const [containerRef] = useMontagem(criar, montar, deps);
    return containerRef;
}
