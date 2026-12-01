/**
 * @typedef {Object} BadgeOptions
 * @property {string|number} text texto exibido (escapado)
 * @property {'neutral'|'info'|'success'|'warning'|'danger'|'brand'=} variant
 *   default 'neutral'; valor fora da lista cai em 'neutral'
 * @property {string=} color cor do texto/borda (vira `--dk-badge-color`
 *   inline); valores com `;`, `:`, chaves, aspas ou `<>` sao ignorados
 * @property {string=} background cor de fundo (vira `--dk-badge-bg` inline)
 * @property {string=} title tooltip nativo (atributo title)
 * @property {string=} className classe(s) extra(s)
 */
/**
 * HTML de uma badge. Texto, titulo e classe sao escapados (com escapeAttr,
 * que nao depende do DOM: a funcao roda tambem em Node/SSR).
 *
 * @param {BadgeOptions|string} opts objeto de opcoes, ou so o texto
 * @returns {string} '' quando nao ha texto
 */
export function renderBadge(opts: BadgeOptions | string): string;
/** Variantes com estilo pronto em badge.css. */
export const BADGE_VARIANTS: readonly string[];
export default renderBadge;
export type BadgeOptions = {
    /**
     * texto exibido (escapado)
     */
    text: string | number;
    /**
     *   default 'neutral'; valor fora da lista cai em 'neutral'
     */
    variant?: ("neutral" | "info" | "success" | "warning" | "danger" | "brand") | undefined;
    /**
     * cor do texto/borda (vira `--dk-badge-color`
     * inline); valores com `;`, `:`, chaves, aspas ou `<>` sao ignorados
     */
    color?: string | undefined;
    /**
     * cor de fundo (vira `--dk-badge-bg` inline)
     */
    background?: string | undefined;
    /**
     * tooltip nativo (atributo title)
     */
    title?: string | undefined;
    /**
     * classe(s) extra(s)
     */
    className?: string | undefined;
};
