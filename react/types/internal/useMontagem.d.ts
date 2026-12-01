/**
 * Peças internas compartilhadas pelos wrappers. Não são exportadas pelo
 * pacote: o contrato público é o de cada componente.
 */
/**
 * Ref que sempre aponta para o valor do último render. É o que permite
 * passar ao core callbacks ESTÁVEIS (criados uma vez) que mesmo assim chamam
 * a versão mais nova da prop - sem isso, toda função inline do pai mudaria a
 * identidade a cada render e forçaria um re-mount do componente imperativo.
 *
 * @template T
 * @param {T} valor
 * @returns {{current: T}}
 */
export function useUltimo<T>(valor: T): {
    current: T;
};
/**
 * Callbacks estáveis para as props-função listadas em `nomes`.
 *
 * Só entram no objeto as que o pai passou: vários componentes do core
 * decidem o que desenhar pela PRESENÇA da callback (o GridToolbar só mostra
 * o botão "Adicionar" se houver `add`). Por isso a identidade do objeto muda
 * quando o conjunto de callbacks presentes muda, e só nesse caso.
 *
 * @param {Object} props
 * @param {string[]} nomes
 * @returns {Object<string, Function>}
 */
export function useCallbacks(props: any, nomes: string[]): {
    [x: string]: Function;
};
/**
 * Re-renderizar via innerHTML derruba o foco: se o usuário está digitando
 * num campo do componente quando uma prop muda, o campo é recriado e o
 * cursor some. Aqui o foco (e a seleção) é devolvido ao campo equivalente
 * no DOM novo, achado pela mesma posição entre os campos do container.
 *
 * @param {HTMLElement} container
 * @param {() => void} redesenhar
 */
export function preservandoFoco(container: HTMLElement, redesenhar: () => void): void;
/**
 * Ciclo de vida de um componente imperativo do core (construtor + mount(el)
 * + destruir()) dentro do React.
 *
 * - a instância é criada no primeiro efeito, não no render, para o render
 *   continuar puro (StrictMode monta, desmonta e monta de novo);
 * - `montar` roda a cada mudança de `deps`;
 * - no unmount chama `destruir()` (solta listeners de document/window, fecha
 *   popovers) e limpa o DOM que o core escreveu no container.
 *
 * @template T
 * @param {() => T} criar
 * @param {(inst: T, el: HTMLElement, primeira: boolean) => void} montar
 * @param {unknown[]} deps
 * @returns {[{current: HTMLDivElement|null}, {current: T|null}]}
 */
export function useMontagem<T>(criar: () => T, montar: (inst: T, el: HTMLElement, primeira: boolean) => void, deps: unknown[]): [{
    current: HTMLDivElement | null;
}, {
    current: T | null;
}];
/**
 * Instância imperativa sem container (modais e popovers que se penduram no
 * document.body), criada sob demanda e destruída no unmount.
 *
 * @template T
 * @param {() => T} criar
 * @returns {() => T} getter - cria na primeira chamada
 */
export function useInstanciaSobDemanda<T>(criar: () => T): () => T;
