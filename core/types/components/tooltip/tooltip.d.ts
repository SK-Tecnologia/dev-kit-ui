/**
 * Liga os listeners globais (delegados em document). Seguro chamar mais de
 * uma vez: nao duplica listener, so atualiza o `delayMs` informado.
 * Nao ha contagem de referencia aqui - um unico destroy() desliga tudo. O hook
 * React `useTooltip` conta quantos componentes montados o usam e so chama
 * destroy() quando o ultimo desmonta.
 * @param {{delayMs?: number}=} opts
 */
export function init(opts?: {
    delayMs?: number;
} | undefined): void;
/** Desliga os listeners e remove o balao do DOM. */
export function destroy(): void;
export namespace Tooltip {
    export { init };
    export { destroy };
}
export default Tooltip;
