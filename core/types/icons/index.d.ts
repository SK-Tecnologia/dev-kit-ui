/**
 * Registra (ou substitui) um iconSvg - deixa o consumidor acrescentar o glifo
 * dele sem fork da biblioteca.
 *
 * Com `opts.viewBox` o glifo e SOLIDO (preenchido, sem traco, classe
 * `dk-icon--solid`) e desenhado no viewBox dado - para SVG que nao e do traco
 * Lucide 24x24 (ex.: Font Awesome `0 0 512 512`).
 *
 * @param {string} nome
 * @param {string} conteudoSvg conteudo interno do <svg> (paths, circles, ...)
 * @param {{viewBox?: string}=} opts
 */
export function registerIcon(nome: string, conteudoSvg: string, opts?: {
    viewBox?: string;
} | undefined): void;
/**
 * Devolve o SVG do iconSvg como string, pronto pra concatenar em innerHTML.
 * Icone desconhecido devolve '' (nunca quebra o render de quem chamou).
 *
 * `className` e `size` sao escapados (entram em atributo). `size` numerico
 * vira px; texto com caractere que sairia da declaracao CSS (`;`, `:`,
 * chaves, aspas, `<>`) e ignorado. Os nomes antigos `classe`/`tamanho`
 * continuam aceitos como alias.
 *
 * @param {string} nome
 * @param {{className?: string, size?: string|number}=} opts
 * @returns {string}
 */
export function iconSvg(nome: string, opts?: {
    className?: string;
    size?: string | number;
} | undefined): string;
/**
 * Troca, dentro de uma raiz, todo elemento marcado com data-dk-icon="nome"
 * pelo SVG correspondente. Equivalente ao lucide.createIcons({nodes}) que os
 * componentes chamavam depois de cada innerHTML - util quando o HTML veio de
 * um template do consumidor em vez de iconSvg().
 *
 * Tambem aceita o markup legado <i data-lucide="nome"> e <ion-icon name="nome">
 * para facilitar a migracao de telas existentes.
 *
 * @param {ParentNode=} raiz default: document
 */
export function renderIcons(raiz?: ParentNode | undefined): void;
/** @type {Record<string, string>} conteudo interno do <svg> por nome de iconSvg */
export const ICONS: Record<string, string>;
declare namespace _default {
    export { ICONS };
    export { iconSvg };
    export { registerIcon };
    export { renderIcons };
}
export default _default;
