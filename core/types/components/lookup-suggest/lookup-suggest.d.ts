/**
 * Texto escapado com cada ocorrencia do termo dentro de `<mark>`. Comparacao
 * sem diferenciar maiusculas nem acentos ("oleo" destaca "Óleo"). O texto e
 * escapado por PEDACO, entao nada vindo do servidor vira HTML.
 *
 * @param {string} texto
 * @param {string} termo
 * @returns {string}
 */
export function highlightTerm(texto: string, termo: string): string;
export class LookupSuggest {
    /** @param {LookupSuggestOptions} options */
    constructor(options: LookupSuggestOptions);
    /** @type {LookupSuggestOptions} */
    options: LookupSuggestOptions;
    /** @type {HTMLInputElement|null} */
    input: HTMLInputElement | null;
    /** @type {HTMLElement|null} popover (existe so enquanto aberto) */
    listEl: HTMLElement | null;
    /** @type {LookupSuggestItem[]} */
    items: LookupSuggestItem[];
    activeIndex: number;
    _id: string;
    _termo: string;
    _estado: string;
    _busca: number;
    _timer: number;
    _ariaOriginal: {};
    _onInput(): void;
    _onKeyDown(ev: any): void;
    _onBlur(): void;
    _onReposicionar: any;
    _onListaMouseDown: (ev: any) => any;
    _onListaClick(ev: any): void;
    _onListaMouseMove(ev: any): void;
    /**
     * Liga o autocomplete ao input. Idempotente: chamar de novo com o mesmo
     * input nao duplica listener; com outro input, solta o anterior.
     * @param {HTMLInputElement} inputEl
     * @returns {this}
     */
    connect(inputEl: HTMLInputElement): this;
    /** Solta o input (devolve os atributos que ele tinha) e fecha a lista. */
    disconnect(): void;
    /**
     * Pesquisa o termo (default: o valor do input) e abre a lista, sem debounce.
     * @param {string=} term
     * @returns {Promise<void>}
     */
    open(term?: string | undefined): Promise<void>;
    /** Fecha a lista e descarta buscas em andamento. */
    close(): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    /** Escolhe o item na posicao `index` da lista visivel. */
    select(index: any): void;
    destroy(): void;
    _pesquisar(termo: any): Promise<void>;
    _erro: any;
    _garantirLista(): HTMLElement;
    _render(): void;
    _ativar(i: any, rolar: any): void;
    _marcarAtivo(rolar: any): void;
    /** Logo abaixo do input, com a largura dele; abre para cima se faltar espaco. */
    _posicionar(): void;
}
export namespace LookupSuggest {
    export { DEFAULTS };
}
/**
 * lookup-suggest.js
 * ----------------------------------------------------------------------------
 * Autocomplete de campo de pesquisa: enquanto o usuario digita num input, abre
 * logo abaixo dele uma lista do MESMO tamanho do campo, com o termo destacado
 * (`1 - <mark>EM</mark>PRESA PADRAO`). Setas navegam, Enter/Tab escolhem,
 * Escape fecha.
 *
 *   const sugestao = new LookupSuggest({
 *       search: (term, {limit}) => api.buscar(term, limit), // lista ou Promise
 *       onSelect: (item) => { campoCodigo.value = item.code; }
 *   });
 *   sugestao.connect(document.getElementById('empresaDescricao'));
 *   // ...
 *   sugestao.destroy();
 *
 * Controller: nao desenha no container. A lista e um popover `position: fixed`
 * em `document.body` (mesmo esquema do ColumnFilter), entao funciona dentro de
 * modal ou de area com `overflow: hidden`. O componente nao conhece endpoint:
 * `search` e do host, com o mesmo contrato da `search` dos campos `lookup`
 * (devolve `Item[]` ou `{items}`, direto ou em Promise). So a resposta da
 * busca mais recente e desenhada.
 */
export type LookupSuggestItem = {
    code: string | number;
    description: string;
    hiddenId?: (string | number) | undefined;
};
export type LookupSuggestSearch = {
    /**
     * false assim que outro termo e digitado
     * ou a lista fecha
     */
    isCurrent: () => boolean;
    /**
     * quantos itens a lista mostra (para pedir so isso)
     */
    limit: number;
    /**
     * o `options.context`
     */
    context: any;
};
export type LookupSuggestOptions = {
    /**
     *   obrigatoria
     */
    search: (term: string, search: LookupSuggestSearch) => (LookupSuggestItem[] | {
        items: LookupSuggestItem[];
    } | Promise<LookupSuggestItem[] | {
        items: LookupSuggestItem[];
    }>);
    onSelect?: ((item: LookupSuggestItem, ctx: {
        context: any;
        input: HTMLInputElement;
    }) => void) | undefined;
    /**
     * falha da `search`
     */
    onError?: ((message: string) => void) | undefined;
    /**
     * default 1
     */
    minChars?: number | undefined;
    /**
     * default 250
     */
    debounceMs?: number | undefined;
    /**
     * default 10
     */
    limit?: number | undefined;
    /**
     * texto da linha
     * (default `code - description`); o destaque e aplicado sobre ele
     */
    formatItem?: ((item: LookupSuggestItem) => string) | undefined;
    /**
     * o que vai
     * para o input na escolha (default `description`); `null` nao mexe no input
     */
    inputValue?: (((item: LookupSuggestItem) => string) | null) | undefined;
    /**
     * destacar o termo (default true)
     */
    highlight?: boolean | undefined;
    /**
     * devolvido na `search` e no `onSelect`
     */
    context?: any | undefined;
    emptyText?: string | undefined;
    loadingText?: string | undefined;
    errorText?: string | undefined;
};
declare namespace DEFAULTS {
    let minChars: number;
    let debounceMs: number;
    let limit: number;
    let highlight: boolean;
    let emptyText: string;
    let loadingText: string;
    let errorText: string;
}
export {};
