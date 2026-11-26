/**
 * internal/dom.js
 * ----------------------------------------------------------------------------
 * Utilidades minimas compartilhadas pelos componentes. Cada componente do
 * addon carregava a sua propria copia de escapeHtml; aqui existe uma so.
 */

/**
 * Escapa texto para interpolacao segura em innerHTML, em posicao de TEXTO.
 *
 * ATENCAO: nao serve dentro de atributo. O truque de textContent -> innerHTML
 * escapa `&`, `<` e `>`, mas NAO escapa aspas - entao
 * `src="' + escapeHtml(url) + '"` com url = `" onerror="alert(1)` fecha o
 * atributo e injeta um handler. Em atributo, use escapeAttr().
 *
 * @param {*} texto
 * @returns {string}
 */
export function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto == null ? '' : String(texto);
    return div.innerHTML;
}

/**
 * Escapa para interpolacao dentro de um atributo HTML entre aspas duplas.
 *
 * Acrescenta ao escapeHtml o que falta para o contexto de atributo: aspa dupla
 * (fecharia o valor) e aspa simples (fecharia um valor delimitado por ').
 * E a funcao a usar em TODO `atributo="..."` montado por concatenacao.
 *
 * @param {*} valor
 * @returns {string}
 */
export function escapeAttr(valor) {
    return (valor == null ? '' : String(valor))
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * true quando ha um DOM utilizavel (evita quebrar em SSR / Next.js, que
 * importa o modulo no servidor antes de hidratar).
 * @returns {boolean}
 */
export function temDom() {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
}
