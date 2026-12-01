export class LinkedTabs {
    /** @param {Object=} options */
    constructor(options?: any | undefined);
    options: any;
    _estado: Map<any, any>;
    _container: any;
    _onClick: (ev: any) => void;
    _ativa: string;
    _seq: number;
    _searchModal: SearchModal;
    _confirm: ConfirmDialog;
    /** Moldura (`card`) recolhida; null = ainda nao lida de `card.collapsed`. */
    _cardRecolhido: any;
    /** Moldura de cartao em volta da barra de abas (`card`, so no modo `tabs`). */
    _card(): any;
    _cardFechado(): any;
    /**
     * Recolhe/expande a moldura (`card`). Ao expandir, carrega a aba ativa.
     * @param {boolean=} collapsed sem valor, alterna
     * @returns {boolean} recolhida depois da chamada
     */
    setCardCollapsed(collapsed?: boolean | undefined): boolean;
    get texts(): any;
    /** Abas exibidas, ordenadas. */
    getTabs(): any;
    _aba(id: any): any;
    _st(id: any): any;
    _display(): "cards" | "tabs";
    _editavel(tab: any): boolean;
    _ctx(tab: any, extra: any): any;
    _chave(tab: any, row: any): string;
    _erro(msg: any): void;
    _sucesso(msg: any): void;
    _modal(): any;
    _confirmar(opts: any): any;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    _aberta(tab: any): any;
    _htmlContador(tab: any): string;
    _htmlAbas(abas: any): string;
    /** Envolve a barra de abas no cartao da moldura (`card`), com o mesmo cabecalho dos cards. */
    _moldura(html: any): any;
    _htmlCards(abas: any): string;
    _htmlSlots(): string;
    _painel(tab: any): any;
    /** Elementos cujo atributo e igual ao id (comparando o texto, sem montar seletor). */
    _porAttr(attr: any, id: any): any[];
    _descartarCorpo(st: any): void;
    _renderCorpo(tab: any): void;
    _estadoToolbar(tab: any): {
        hasForm: boolean;
        formMode: boolean;
        hasRecord: boolean;
        total: any;
        currentIndex: any;
        readOnly: boolean;
        hideDelete: boolean;
        hideAdd: boolean;
        hideConfig: boolean;
        hideMenu: boolean;
        menuItems: any;
        menuOpen: boolean;
        buttonsItems: any;
        buttonsMenuOpen: boolean;
        onButtonsItemClick: (item: any) => void;
        onMenuItemClick: (item: any) => void;
        labels: any;
        extraButtons: any;
        actions: {
            toggleMode: () => void;
            add: () => void;
            first: () => void;
            previous: () => void;
            next: () => void;
            last: () => void;
            duplicate: () => void;
            save: () => Promise<boolean>;
            delete: () => any;
            refresh: () => Promise<void>;
            config: () => any;
            toggleMenu: () => void;
            toggleButtonsMenu: () => void;
        };
    };
    /** Linhas que um botao da tabela recebe: o registro aberto, ou as marcadas/selecionada na grade. */
    _selecionadas(tab: any): any;
    /** Abre/fecha o menu "Botões adicionais"; carrega os botoes (tab.tableButtons.load) na primeira vez. */
    _alternarBotoesTabela(tab: any): void;
    _renderToolbar(tab: any, slot: any): void;
    _campos(tab: any): any;
    _renderGrade(tab: any, slot: any): void;
    /** Modo grade em mosaico (`tab.gallery`): selecao por clique, mesma faixa de acoes. */
    _renderGaleria(tab: any, slot: any): void;
    _renderForm(tab: any, slot: any): void;
    _setCount(tab: any, n: any): void;
    _carregar(tab: any): Promise<void>;
    /**
     * Invalida e recarrega. Sem id = todas (as fechadas carregam ao abrir).
     * @param {string|number=} id
     * @returns {Promise<void>}
     */
    reload(id?: (string | number) | undefined): Promise<void>;
    /**
     * Troca o registro pai: zera todas as abas (dados, modo, selecao, contadores)
     * e recarrega as abertas.
     * @param {*} context
     */
    setContext(context: any): void;
    _clique(ev: any): void;
    /**
     * Ativa uma aba (modo tabs) ou expande o card (modo cards).
     * @returns {boolean}
     */
    setActiveTab(id: any): boolean;
    /** @returns {string|null} */
    getActiveTab(): string | null;
    /** Linhas carregadas de uma aba. */
    getRows(id: any): any;
    /** Registro em edicao no formulario de uma aba (ou null). */
    getFormRow(id: any): any;
    _abrirForm(tab: any, row: any, isNovo: any): void;
    _alternar(tab: any): void;
    _novo(tab: any): void;
    _duplicar(tab: any): void;
    _navegar(tab: any, para: any): void;
    /**
     * Salva o formulario aberto da aba. Valida obrigatorios + `tab.validate`.
     * @returns {Promise<boolean>} true se salvou
     */
    save(id: any): Promise<boolean>;
    _valoresForm(st: any): {};
    _excluir(tab: any): any;
    _soltar(): void;
    destroy(): void;
}
export namespace LinkedTabs {
    export { DEFAULT_TEXTS };
}
export type LinkedTab = {
    id: string | number;
    title: string;
    subtitle?: string | undefined;
    /**
     * nome do registro de icones
     */
    icon?: string | undefined;
    /**
     * `false` esconde a aba
     */
    visible?: boolean | undefined;
    order?: number | undefined;
    /**
     * campos (formato do layout: DynamicField + order/visible/group)
     */
    fields?: any[] | undefined;
    /**
     * colunas da grade (senao, derivadas de `fields`)
     */
    columns?: any[] | undefined;
    load?: ((ctx: {
        context: any;
        tab: any;
        signal: any;
    }) => (any[] | {
        rows: any[];
        count?: number;
        columns?: any[];
    } | Promise<any>)) | undefined;
    save?: ((row: any, ctx: {
        isNew: boolean;
        context: any;
        tab: any;
    }) => (any | void | Promise<any>)) | undefined;
    remove?: ((rows: any[], ctx: {
        context: any;
        tab: any;
    }) => (void | Promise<any>)) | undefined;
    /**
     * valores iniciais de um registro novo
     */
    newRow?: ((ctx: {
        context: any;
        tab: any;
    }) => any) | undefined;
    /**
     * mensagem = invalido
     */
    validate?: ((row: any, ctx: {
        isNew: boolean;
        context: any;
        tab: any;
    }) => (string | null | void)) | undefined;
    /**
     * forca somente leitura mesmo com `save`
     */
    readOnly?: boolean | undefined;
    /**
     * corpo proprio
     */
    render?: ((el: HTMLElement, ctx: LinkedTabRenderContext) => ({
        destroy?: Function;
        reload?: Function;
    } | void)) | undefined;
    /**
     * default `row.id`
     */
    getRowKey?: ((row: any) => (string | number)) | undefined;
    /**
     * repassadas ao DataGrid desta aba
     */
    gridOptions?: any | undefined;
    /**
     * modo cards: aberto no primeiro mount
     */
    expanded?: boolean | undefined;
    /**
     * contador inicial (antes da carga)
     */
    count?: number | undefined;
    /**
     * modo grade desenhado como FileGallery
     * (mosaico de arquivos) em vez de DataGrid; faixa de acoes e formulario iguais
     */
    gallery?: LinkedTabGallery | undefined;
};
export type LinkedTabGallery = {
    /**
     * linha -> item do FileGallery
     */
    toItem: (row: any) => {
        id?: any;
        name?: any;
        type?: any;
        url?: any;
    };
    /**
     * texto sem itens (padrao: `tab.emptyText`/`texts.empty`)
     */
    emptyText?: string | undefined;
    /**
     * repassado ao FileGallery
     */
    iconByType?: any | undefined;
};
export type LinkedTabsCard = {
    /**
     * titulo da moldura (modo `tabs`)
     */
    title: string;
    subtitle?: string | undefined;
    /**
     * nome do registro de icones (padrao `layers`)
     */
    icon?: string | undefined;
    /**
     * comeca recolhida
     */
    collapsed?: boolean | undefined;
};
export type LinkedTabRenderContext = {
    context: any;
    tab: LinkedTab;
    setCount: (n: number | null) => void;
    reload: () => void;
};
import { SearchModal } from '../search-modal/search-modal.js';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog.js';
declare const DEFAULT_TEXTS: Readonly<{
    loading: "Carregando…";
    loadError: "Falha ao carregar os dados.";
    retry: "Tentar novamente";
    empty: "Nenhum registro";
    noTabs: "Nenhuma aba configurada.";
    saved: "Registro salvo com sucesso.";
    deleted: "Registro excluído.";
    saveError: "Não foi possível salvar.";
    deleteError: "Não foi possível excluir.";
    requiredFields: "Preencha os campos obrigatórios: {fields}.";
    deleteTitle: "Excluir registro";
    deleteMessage: "Deseja excluir o registro selecionado?";
    deleteManyMessage: "Deseja excluir os {count} registros selecionados?";
    deleteConfirm: "Excluir";
    configure: "Configurar abas";
    yes: "Sim";
    no: "Não";
}>;
export {};
