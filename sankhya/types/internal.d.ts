/** console.warn com prefixo; silencioso quando nao ha console. */
export function warn(...args: any[]): void;
/** Primeira chave nao nula de `o` entre as informadas. */
export function pick(o: any, ...chaves: any[]): any;
/** 'S' | true | 'true' | 1 | 'Y' -> true. */
export function flag(v: any): boolean;
/** false | 'N' | 'false' | 0 -> false; o resto (inclusive ausente) -> true. */
export function notFalse(v: any): boolean;
/** Ordenacao estavel por `ordem` (ausente = 0, como no addon). */
export function byOrdem(a: any, b: any): number;
/** Copia ordenada por `ordem` (nao muta a origem). */
export function sortedByOrdem(lista: any): any;
/** window.DevKitUI quando a lib foi carregada por <script>; senao null. */
export function globalDevKit(): any;
/** localStorage acessivel ou null (modo privado/bloqueado nao lanca). */
export function defaultStorage(): Storage;
