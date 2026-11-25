/**
 * internal/dom.js
 * ----------------------------------------------------------------------------
 * Utilidades minimas compartilhadas pelos componentes. Cada componente do
 * addon carregava a sua propria copia de escapeHtml; aqui existe uma so.
 */

/**
 * Escapa texto para interpolacao segura em innerHTML.
 * @param {*} texto
 * @returns {string}
 */
export function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto == null ? '' : String(texto);
    return div.innerHTML;
}

/**
 * true quando ha um DOM utilizavel (evita quebrar em SSR / Next.js, que
 * importa o modulo no servidor antes de hidratar).
 * @returns {boolean}
 */
export function temDom() {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
}
