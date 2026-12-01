/**
 * @typedef {Object} LazySection
 * @property {string|number} id
 * @property {string} title
 * @property {string=} subtitle
 * @property {string=} icon nome do iconSvg do registry (default 'table')
 * @property {import('../data-grid/data-grid.js').DataGridColumn[]=} columns
 *   colunas padrao; `columns` devolvido pelo loadSection tem precedencia
 * @property {boolean=} expanded aberta no primeiro mount (dispara a carga)
 */
/**
 * @typedef {Object} LazySectionResult
 * @property {import('../data-grid/data-grid.js').DataGridColumn[]=} columns
 * @property {Object[]} rows
 */
/**
 * @typedef {'idle'|'loading'|'loaded'|'error'} LazySectionStatus
 */
/**
 * @typedef {Object} LazySectionsOptions
 * @property {LazySection[]=} sections
 * @property {(section: LazySection, ctx: {signal: AbortSignal|undefined}) =>
 *   Promise<LazySectionResult|Object[]>|LazySectionResult|Object[]} loadSection
 *   um array puro e tratado como `rows`
 * @property {string=} emptyText repassado ao DataGrid. Default 'Nenhum registro'
 * @property {string|((error: *, section: LazySection) => string)=} errorText
 *   default 'Falha ao carregar os dados.'
 * @property {string=} loadingText default 'Carregando…'
 * @property {string=} retryText default 'Tentar novamente'
 * @property {Object=} gridOptions repassadas ao DataGrid de cada secao
 *   (plain, sortable, getRowKey...). `storageKey` ganha o sufixo `-<id>`
 * @property {(sectionId: string|number, expanded: boolean) => void=} onToggle
 * @property {(row: Object|null, section: LazySection) => void=} onRowSelect
 * @property {(row: Object, section: LazySection) => void=} onRowOpen
 * @property {(sectionId: string|number, status: LazySectionStatus) => void=} onStatusChange
 * @property {string=} className classe(s) extra(s) na raiz `.dk-lazy-sections`
 *   (para o host alinhar ao visual proprio, ex.: os cards fixos da tela)
 * @property {string|((section: LazySection) => string)=} sectionClassName
 *   classe(s) extra(s) em cada `.dk-lazy-sections-item`
 * @property {string=} headerClassName classe(s) extra(s) no cabecalho
 *   (`.dk-lazy-sections-header`, um <button>)
 * @property {(section: LazySection) => string=} renderTitle HTML do bloco de
 *   titulo (no lugar de titulo + subtitulo; icone e chevron continuam). E
 *   HTML CRU: escape voce mesmo o que vier de dado. Fica dentro do <button>
 *   do cabecalho: nada de elemento interativo (link, botao, input)
 */
export class LazySections {
    /** @param {LazySectionsOptions=} options */
    constructor(options?: LazySectionsOptions | undefined);
    /** @type {LazySectionsOptions} */
    options: LazySectionsOptions;
    /** Estado por id (String(id)). */
    _estado: Map<any, any>;
    _containerEl: any;
    _onClick: (ev: any) => void;
    _rootEl: any;
    _seq: number;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /**
     * Invalida o cache e recarrega as secoes expandidas. As recolhidas voltam
     * para `idle` e carregam no proximo expandir.
     * @param {string|number=} sectionId omitido = todas
     */
    reload(sectionId?: (string | number) | undefined): void;
    /** @param {string|number} sectionId */
    expand(sectionId: string | number): void;
    /** @param {string|number} sectionId */
    collapse(sectionId: string | number): void;
    /**
     * @param {string|number} sectionId
     * @returns {boolean}
     */
    isExpanded(sectionId: string | number): boolean;
    /**
     * @param {string|number} sectionId
     * @returns {LazySectionStatus|null}
     */
    getStatus(sectionId: string | number): LazySectionStatus | null;
    /** Descarta cargas pendentes, destroi as grades e solta o listener. */
    destroy(): void;
    _secoes(): LazySection[];
    _secaoPorId(id: any): LazySection;
    /** Cria estado para secoes novas e descarta o das que sumiram. */
    _sincronizarEstado(): void;
    /** Descarta a carga em curso (se houver) e o cache. */
    _invalidar(st: any): void;
    _mudarStatus(secao: any, st: any, status: any): void;
    _alternar(sectionId: any, expandir: any): void;
    _carregar(secao: any): void;
    _render(): void;
    _renderSecaoHTML(secao: any): string;
    _uid(): any;
    _id: any;
    _aplicarExpandido(st: any): void;
    _renderCorpo(secao: any): void;
    _opcoesGrade(secao: any, st: any): any;
    _montarGrade(secao: any, st: any, el: any): void;
    _aoClicar(ev: any): void;
    _idDoElemento(el: any): any;
    _soltarListener(): void;
}
export default LazySections;
export type LazySection = {
    id: string | number;
    title: string;
    subtitle?: string | undefined;
    /**
     * nome do iconSvg do registry (default 'table')
     */
    icon?: string | undefined;
    /**
     *   colunas padrao; `columns` devolvido pelo loadSection tem precedencia
     */
    columns?: import("../data-grid/data-grid.js").DataGridColumn[] | undefined;
    /**
     * aberta no primeiro mount (dispara a carga)
     */
    expanded?: boolean | undefined;
};
export type LazySectionResult = {
    columns?: import("../data-grid/data-grid.js").DataGridColumn[] | undefined;
    rows: any[];
};
export type LazySectionStatus = "idle" | "loading" | "loaded" | "error";
export type LazySectionsOptions = {
    sections?: LazySection[] | undefined;
    /**
     *   um array puro e tratado como `rows`
     */
    loadSection: (section: LazySection, ctx: {
        signal: AbortSignal | undefined;
    }) => Promise<LazySectionResult | any[]> | LazySectionResult | any[];
    /**
     * repassado ao DataGrid. Default 'Nenhum registro'
     */
    emptyText?: string | undefined;
    /**
     *   default 'Falha ao carregar os dados.'
     */
    errorText?: (string | ((error: any, section: LazySection) => string)) | undefined;
    /**
     * default 'Carregando…'
     */
    loadingText?: string | undefined;
    /**
     * default 'Tentar novamente'
     */
    retryText?: string | undefined;
    /**
     * repassadas ao DataGrid de cada secao
     * (plain, sortable, getRowKey...). `storageKey` ganha o sufixo `-<id>`
     */
    gridOptions?: any | undefined;
    onToggle?: ((sectionId: string | number, expanded: boolean) => void) | undefined;
    onRowSelect?: ((row: any | null, section: LazySection) => void) | undefined;
    onRowOpen?: ((row: any, section: LazySection) => void) | undefined;
    onStatusChange?: ((sectionId: string | number, status: LazySectionStatus) => void) | undefined;
    /**
     * classe(s) extra(s) na raiz `.dk-lazy-sections`
     * (para o host alinhar ao visual proprio, ex.: os cards fixos da tela)
     */
    className?: string | undefined;
    /**
     *   classe(s) extra(s) em cada `.dk-lazy-sections-item`
     */
    sectionClassName?: (string | ((section: LazySection) => string)) | undefined;
    /**
     * classe(s) extra(s) no cabecalho
     * (`.dk-lazy-sections-header`, um <button>)
     */
    headerClassName?: string | undefined;
    /**
     * HTML do bloco de
     * titulo (no lugar de titulo + subtitulo; icone e chevron continuam). E
     * HTML CRU: escape voce mesmo o que vier de dado. Fica dentro do <button>
     * do cabecalho: nada de elemento interativo (link, botao, input)
     */
    renderTitle?: ((section: LazySection) => string) | undefined;
};
