/**
 * @typedef {Object} PaginationOptions
 * @property {number=} page pagina atual, base 1 (default 1)
 * @property {number=} pageSize (default 20)
 * @property {number=} total total de registros (default 0)
 * @property {number[]=} pageSizes opcoes do seletor (default [10,20,50,100]);
 *   com uma pagina so, o seletor continua visivel enquanto total > menor
 *   tamanho da lista
 * @property {(e: {page: number, pageSize: number}) => void=} onPageChange
 */
export class Pagination {
    /** @param {PaginationOptions=} options */
    constructor(options?: PaginationOptions | undefined);
    options: PaginationOptions;
    _containerLigado: any;
    _onClick: (ev: any) => void;
    _onChange: (ev: any) => void;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    _tamanhos(): number[];
    _menorTamanho(): number;
    _pagina(): number;
    _pageSize(): number;
    _total(): number;
    _totalPaginas(): number;
    _renderHTML(): string;
    /**
     * Delegacao no container: os listeners ficam no proprio container (que
     * sobrevive ao innerHTML dos filhos ser refeito a cada mount), por isso
     * sao ligados uma unica vez.
     */
    _wireEvents(containerEl: any): void;
    /** Solta os listeners do container. Idempotente. */
    destroy(): void;
    _disparar(page: any, pageSize: any): void;
}
export default Pagination;
export type PaginationOptions = {
    /**
     * pagina atual, base 1 (default 1)
     */
    page?: number | undefined;
    /**
     * (default 20)
     */
    pageSize?: number | undefined;
    /**
     * total de registros (default 0)
     */
    total?: number | undefined;
    /**
     * opcoes do seletor (default [10,20,50,100]);
     * com uma pagina so, o seletor continua visivel enquanto total > menor
     * tamanho da lista
     */
    pageSizes?: number[] | undefined;
    onPageChange?: ((e: {
        page: number;
        pageSize: number;
    }) => void) | undefined;
};
