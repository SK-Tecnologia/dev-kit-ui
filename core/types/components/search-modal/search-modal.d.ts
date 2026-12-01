/**
 * @typedef {Object} SearchModalItem
 * @property {string|number} code codigo exibido na primeira coluna
 * @property {string} description descricao exibida na segunda coluna
 * @property {string|number=} hiddenId identificador tecnico (ex.: conta
 *   reduzida); entra na busca e volta no onSelect
 */
/**
 * @typedef {Object} SearchModalSelection
 * @property {string|number} code
 * @property {string} description
 * @property {string|number|null} hiddenId
 * @property {*} context o `options.context` do open(), ou null
 */
/**
 * @typedef {Object} SearchModalOptions
 * @property {string=} title cabecalho do modal (default 'Pesquisa')
 * @property {SearchModalItem[]=} items lista inicial
 * @property {string=} placeholder do campo de busca
 * @property {string=} codeLabel cabecalho da coluna de codigo
 * @property {string=} descriptionLabel cabecalho da coluna de descricao
 * @property {string=} emptyText texto da lista vazia
 * @property {string=} selectText rotulo da acao em cada linha
 * @property {string=} hiddenIdTooltip tooltip do hiddenId
 * @property {*=} context devolvido junto no onSelect - e o que carregava
 *   o par (tipo, nodeId) da versao antiga
 * @property {(term: string, search: {isCurrent: () => boolean}) => (void|SearchModalItem[]|Promise<SearchModalItem[]|void>)=} onSearch
 *   quando informado, substitui o filtro client-side. Se devolver uma lista
 *   (ou Promise de lista), o modal desenha o resultado SO se ainda for a busca
 *   mais recente - respostas fora de ordem sao descartadas. Quem prefere
 *   chamar renderData() por conta propria confere `search.isCurrent()` antes.
 * @property {(item: SearchModalSelection) => void=} onSelect
 * @property {() => void=} onClose
 */
export class SearchModal {
    overlay: HTMLDivElement;
    titleEl: Element;
    inputEl: Element;
    tbodyEl: Element;
    closeBtn: Element;
    /** @type {SearchModalOptions} */
    options: SearchModalOptions;
    /** @type {SearchModalItem[]} lista completa do open() */
    allItems: SearchModalItem[];
    /** Lista atualmente na tela - e nela que o clique resolve o indice. */
    _dadosVisiveis: any[];
    _elementoAnterior: Element;
    /** Numero da busca remota mais recente (ver _buscarRemoto). */
    _buscaAtual: number;
    _ensureDom(): void;
    /**
     * Ligados UMA vez, no elemento que sobrevive ao innerHTML das linhas ser
     * refeito a cada render. Nada aqui publica funcao global.
     */
    _wireEvents(): void;
    /**
     * Chama onSearch e, se ele devolver lista/Promise, desenha so a resposta
     * da busca mais recente. Cada termo novo (e cada open/close) invalida as
     * buscas anteriores.
     *
     * @param {string} termo
     */
    _buscarRemoto(termo: string): void;
    /** @param {number} indice posicao na lista VISIVEL */
    _selecionar(indice: number): void;
    /** @param {SearchModalOptions=} options */
    open(options?: SearchModalOptions | undefined): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    close(): void;
    /**
     * Redesenha a lista. E o ponto de entrada da busca server-side: quem usa
     * `onSearch` chama este metodo com o resultado de cada consulta.
     *
     * @param {SearchModalItem[]} items
     */
    renderData(items: SearchModalItem[]): void;
    /** Filtro client-side sobre `items` - code, description e hiddenId. */
    filterData(): void;
    /** Remove o overlay DESTA instancia do DOM (as outras nao sao afetadas). */
    destroy(): void;
}
export namespace SearchModal {
    export { DEFAULTS };
}
export default SearchModal;
export type SearchModalItem = {
    /**
     * codigo exibido na primeira coluna
     */
    code: string | number;
    /**
     * descricao exibida na segunda coluna
     */
    description: string;
    /**
     * identificador tecnico (ex.: conta
     * reduzida); entra na busca e volta no onSelect
     */
    hiddenId?: (string | number) | undefined;
};
export type SearchModalSelection = {
    code: string | number;
    description: string;
    hiddenId: string | number | null;
    /**
     * o `options.context` do open(), ou null
     */
    context: any;
};
export type SearchModalOptions = {
    /**
     * cabecalho do modal (default 'Pesquisa')
     */
    title?: string | undefined;
    /**
     * lista inicial
     */
    items?: SearchModalItem[] | undefined;
    /**
     * do campo de busca
     */
    placeholder?: string | undefined;
    /**
     * cabecalho da coluna de codigo
     */
    codeLabel?: string | undefined;
    /**
     * cabecalho da coluna de descricao
     */
    descriptionLabel?: string | undefined;
    /**
     * texto da lista vazia
     */
    emptyText?: string | undefined;
    /**
     * rotulo da acao em cada linha
     */
    selectText?: string | undefined;
    /**
     * tooltip do hiddenId
     */
    hiddenIdTooltip?: string | undefined;
    /**
     * devolvido junto no onSelect - e o que carregava
     * o par (tipo, nodeId) da versao antiga
     */
    context?: any | undefined;
    /**
     *   quando informado, substitui o filtro client-side. Se devolver uma lista
     *   (ou Promise de lista), o modal desenha o resultado SO se ainda for a busca
     *   mais recente - respostas fora de ordem sao descartadas. Quem prefere
     *   chamar renderData() por conta propria confere `search.isCurrent()` antes.
     */
    onSearch?: ((term: string, search: {
        isCurrent: () => boolean;
    }) => (void | SearchModalItem[] | Promise<SearchModalItem[] | void>)) | undefined;
    onSelect?: ((item: SearchModalSelection) => void) | undefined;
    onClose?: (() => void) | undefined;
};
declare namespace DEFAULTS {
    let title: string;
    let placeholder: string;
    let codeLabel: string;
    let descriptionLabel: string;
    let emptyText: string;
    let selectText: string;
    let hiddenIdTooltip: string;
}
