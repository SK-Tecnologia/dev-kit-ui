export class SearchModal {
    overlay: HTMLDivElement;
    titleEl: Element;
    inputEl: Element;
    tbodyEl: Element;
    listEl: Element;
    countEl: Element;
    closeBtn: Element;
    searchBtn: Element;
    configBtn: Element;
    /** @type {SearchModalOptions} */
    options: SearchModalOptions;
    /** @type {SearchModalItem[]} lista completa do open() */
    allItems: SearchModalItem[];
    /** Lista atualmente na tela - e nela que o clique resolve o indice. */
    _dadosVisiveis: any[];
    _elementoAnterior: Element;
    /** Numero da busca remota mais recente (ver _buscarRemoto). */
    _buscaAtual: number;
    /** Numero do open() atual: descarta preparacao (campos/store) de um open anterior. */
    _abertura: number;
    /** @type {SearchModalField[]|null} */
    _campos: SearchModalField[] | null;
    /** @type {string[]|null} */
    _exibidos: string[] | null;
    _timer: number;
    _fieldConfig: GridColumnConfig;
    _ensureDom(): void;
    /** Layout efetivo do open() atual. */
    _cards(): boolean;
    _modoBotao(): boolean;
    _texto(chave: any): any;
    /**
     * Ligados UMA vez, no elemento que sobrevive ao innerHTML das linhas ser
     * refeito a cada render. Nada aqui publica funcao global.
     */
    _wireEvents(): void;
    _focarLinha(i: any): void;
    /** Busca do botao/Enter: servidor (`onSearch`) ou filtro local. */
    _executarBusca(): void;
    _ultimoTermo: any;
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
    /** Store efetivo (default localStorage quando ha `storeKey`). */
    _store(): {
        get: (key: string) => any;
        set: (key: string, value: any) => any;
    };
    /** @returns {Promise<SearchModalField[]>} */
    _carregarCampos(): Promise<SearchModalField[]>;
    _prepararCampos(abertura: any): Promise<void>;
    /** Padrao: os primeiros `maxDisplayFields` campos sem `visible: false`. */
    _exibidosPadrao(): any;
    _max(): number;
    /**
     * Campos exibidos agora, na ordem (escolha salva, `displayFields` ou o padrao).
     * @returns {string[]}
     */
    getDisplayFields(): string[];
    /**
     * Troca os campos exibidos: redesenha, grava no store (se houver
     * `storeKey`) e avisa `onDisplayFieldsChange`. Com `onSearch`, refaz a
     * ultima busca para o servidor devolver os campos novos.
     * @param {string[]} fields
     * @returns {Promise<void>}
     */
    setDisplayFields(fields: string[]): Promise<void>;
    /** Abre o seletor de campos (engrenagem). */
    openFieldConfig(): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    close(): void;
    _contador(texto: any): void;
    _limparLista(): void;
    /**
     * Redesenha a lista. E o ponto de entrada da busca server-side: quem usa
     * `onSearch` chama este metodo com o resultado de cada consulta.
     *
     * @param {SearchModalItem[]} items
     */
    renderData(items: SearchModalItem[]): void;
    _renderCartoes(lista: any): void;
    /** Texto de um valor do cartao conforme o tipo do campo. */
    _formatar(def: any, valor: any, item: any): any;
    /** Filtro client-side sobre `items` - code, description, hiddenId e os `values`. */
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
    /**
     * campos extras do registro, mostrados
     * no layout 'cards' conforme `displayFields`
     */
    values?: {
        [x: string]: any;
    } | undefined;
};
export type SearchModalField = {
    /**
     * chave em `item.values`
     */
    field: string;
    /**
     * default: o proprio `field`
     */
    label?: string | undefined;
    /**
     * 'text' (default), 'list', 'boolean', 'date',
     * 'datetime', 'integer', 'decimal' - so formata o valor
     */
    type?: string | undefined;
    /**
     * type 'list': valor -> rotulo
     */
    options?: Array<{
        value: any;
        label?: string;
    }> | undefined;
    /**
     * false: fora do padrao inicial (continua escolhivel)
     */
    visible?: boolean | undefined;
    /**
     * texto exibido
     */
    format?: ((value: any, item: SearchModalItem) => string) | undefined;
};
export type SearchModalSelection = {
    code: string | number;
    description: string;
    hiddenId: string | number | null;
    /**
     * o `options.context` do open(), ou null
     */
    context: any;
    /**
     * `item.values`, ou null
     */
    values: {
        [x: string]: any;
    } | null;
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
     * termo inicial do campo de busca (com `items`
     * locais, a lista ja abre filtrada; com `onSearch`, quem abre busca o termo)
     */
    term?: string | undefined;
    /**
     * devolvido junto no onSelect - e o que carregava
     * o par (tipo, nodeId) da versao antiga
     */
    context?: any | undefined;
    /**
     * default 'cards' com `fields`/`loadFields`
     */
    layout?: ("table" | "cards") | undefined;
    /**
     * campos que o cartao pode mostrar
     */
    fields?: SearchModalField[] | undefined;
    /**
     *   alternativa a `fields`, chamada ao abrir
     */
    loadFields?: (() => (SearchModalField[] | Promise<SearchModalField[]>)) | undefined;
    /**
     * campos exibidos, na ordem (vence o store)
     */
    displayFields?: string[] | undefined;
    /**
     * default 8
     */
    maxDisplayFields?: number | undefined;
    /**
     * false esconde a engrenagem (default true
     * no layout 'cards')
     */
    configurable?: boolean | undefined;
    /**
     *   onde a escolha de campos fica (default localStorage quando ha `storeKey`)
     */
    store?: {
        get: (key: string) => any;
        set: (key: string, value: any) => any;
    } | undefined;
    /**
     * chave da escolha no store; sem ela, a escolha
     * vale so ate fechar
     */
    storeKey?: string | undefined;
    onDisplayFieldsChange?: ((fields: string[]) => void) | undefined;
    /**
     * falha ao gravar a escolha de
     * campos no store (o seletor continua aberto para tentar de novo)
     */
    onError?: ((message: string) => void) | undefined;
    /**
     * 'button' busca so no Enter/botao
     * (default no layout 'cards'); 'typing' a cada tecla
     */
    searchMode?: ("typing" | "button") | undefined;
    /**
     * espera no modo 'typing' (default 0)
     */
    searchDebounceMs?: number | undefined;
    /**
     * faz a primeira busca sozinho (com
     * `onSearch`), depois de carregar os campos e a escolha salva
     */
    searchOnOpen?: boolean | undefined;
    /**
     * rotulo do botao de busca
     */
    searchText?: string | undefined;
    /**
     * contador durante a busca
     */
    loadingText?: string | undefined;
    /**
     * "N registros encontrados"
     */
    countText?: ((count: number) => string) | undefined;
    /**
     *   quando informado, substitui o filtro client-side. Se devolver uma lista
     *   (ou Promise de lista), o modal desenha o resultado SO se ainda for a busca
     *   mais recente - respostas fora de ordem sao descartadas. Quem prefere
     *   chamar renderData() por conta propria confere `search.isCurrent()` antes.
     */
    onSearch?: ((term: string, search: {
        isCurrent: () => boolean;
        fields: string[];
    }) => (void | SearchModalItem[] | Promise<SearchModalItem[] | void>)) | undefined;
    onSelect?: ((item: SearchModalSelection) => void) | undefined;
    onClose?: (() => void) | undefined;
};
import { GridColumnConfig } from '../grid-column-config/grid-column-config.js';
declare namespace DEFAULTS {
    let title: string;
    let placeholder: string;
    let codeLabel: string;
    let descriptionLabel: string;
    let emptyText: string;
    let selectText: string;
    let hiddenIdTooltip: string;
    let searchText: string;
    let loadingText: string;
    let configureText: string;
    let fieldsTitle: string;
    let yesText: string;
    let noText: string;
    let maxDisplayFields: number;
    function countText(n: number): string;
}
