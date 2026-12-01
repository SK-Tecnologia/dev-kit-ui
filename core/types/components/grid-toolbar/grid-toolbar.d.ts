/**
 * @typedef {Object} GridToolbarSearch
 * @property {string=} value
 * @property {string=} placeholder
 * @property {number=} debounceMs default 200
 * @property {(term: string) => void=} onChange
 * @property {() => void=} onClear sem isto, limpar chama onChange('')
 */
/**
 * @typedef {Object} GridToolbarExtraButton
 * @property {string} icon nome do iconSvg no registry
 * @property {string} title tooltip e aria-label
 * @property {() => void} onClick
 * @property {'primary'|'primary-dark'|'danger'=} variant
 * @property {boolean=} disabled
 * @property {number|string=} badge contador no canto do botao (ex.: filtros
 *   ativos); 0/vazio esconde, acima de 99 vira "99+"
 */
/**
 * @typedef {Object} GridToolbarTableButtons
 * @property {(ctx: {rows: Object[]}) => (Object[]|Promise<Object[]>)} load itens do menu
 *   ({id, label, icon?, disabled?, title?}); chamado na primeira abertura (de novo so
 *   depois de `reloadTableButtons()`)
 * @property {(item: Object, ctx: {rows: Object[]}) => void} onClick clique num item habilitado
 * @property {() => Object[]=} getRows registros que o botao recebe (ex.: o item
 *   selecionado). Sem isto, `ctx.rows` e vazio.
 * @property {(message: string) => void=} onError falha do `load`
 */
/**
 * @typedef {Object} GridToolbarLabels
 * @property {string=} add
 * @property {string=} print
 * @property {string=} delete
 * @property {string=} duplicate
 * @property {string=} refresh
 * @property {string=} config
 * @property {string=} menu
 * @property {string=} menuEmpty
 * @property {string=} save
 * @property {string=} clearSearch
 * @property {string=} searchPlaceholder
 */
/**
 * @typedef {Object} GridToolbarOptions
 * @property {string=} title
 * @property {string=} subtitle
 * @property {GridToolbarSearch=} search
 * @property {boolean=} menuOpen
 * @property {Array<{id: string|number, label: string}>=} menuItems
 * @property {(item: {id: string|number, label: string}) => void=} onMenuItemClick
 * @property {Array<{id: string|number, label: string}>=} buttonsItems menu
 *   "Botões adicionais" (raio), depois do menu de acoes: botoes adicionais da
 *   tabela. Com o array (mesmo vazio) o botao aparece.
 * @property {boolean=} buttonsMenuOpen
 * @property {() => void=} toggleButtonsMenu abre/fecha o menu "Botões adicionais"
 * @property {(item: {id: string|number, label: string}) => void=} onButtonsItemClick
 * @property {GridToolbarTableButtons=} tableButtons menu "Botões adicionais"
 *   gerido pela barra (mesmo contrato do CrudScreen/LinkedTabs): carrega os
 *   itens na primeira abertura, guarda aberto/fechado e fecha ao clicar fora.
 *   Ignorado quando `buttonsItems` e passado.
 * @property {() => void=} add
 * @property {() => void=} save
 * @property {() => void=} delete
 * @property {() => void=} duplicate
 * @property {() => void=} refresh
 * @property {() => void=} config
 * @property {() => void=} print
 * @property {() => void=} toggleMenu abre/fecha o menu (o host alterna menuOpen)
 * @property {GridToolbarExtraButton[]=} extraButtons botoes-iconSvg extras,
 *   depois de `config`
 * @property {GridToolbarLabels=} labels
 */
export class GridToolbar {
    /** @param {GridToolbarOptions=} options */
    constructor(options?: GridToolbarOptions | undefined);
    /** @type {GridToolbarOptions} */
    options: GridToolbarOptions;
    _container: any;
    _debounce: number;
    _onClick: (ev: any) => void;
    _onInput: (ev: any) => void;
    _onKeydown: (ev: any) => void;
    /** Menu "Botões adicionais" gerido pela barra (`tableButtons`). */
    _tbOpen: boolean;
    _tbItems: any[];
    /** `tableButtons` em uso (sem `buttonsItems` do host). */
    _tbGerido(): boolean;
    _tbCtx(): {
        rows: any[];
    };
    /** Itens e estado do menu "Botões adicionais" (do host ou da propria barra). */
    _menuBotoes(): {
        items: any[];
        open: boolean;
    };
    /** Abre/fecha o menu gerido; carrega os itens (`tableButtons.load`) na primeira abertura. */
    _alternarBotoes(): void;
    _redesenhar(): void;
    /** Descarta os itens carregados do `tableButtons`: a proxima abertura chama `load` de novo. */
    reloadTableButtons(): void;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    _temAcao(nome: any): boolean;
    _labels(): {
        add: string;
        print: string;
        delete: string;
        duplicate: string;
        refresh: string;
        config: string;
        menu: string;
        menuEmpty: string;
        buttons: string;
        buttonsEmpty: string;
        save: string;
        clearSearch: string;
        searchPlaceholder: string;
    } & GridToolbarLabels;
    _renderHTML(): string;
    _renderBotao(action: any, icon: any, title: any, variant: any, extraAttrs: any): string;
    _renderExtras(): string;
    _renderSearch(labels: any): string;
    _renderButtonsMenu(labels: any): string;
    _renderMenu(labels: any): string;
    /**
     * Delegacao no container, que sobrevive ao innerHTML dos filhos ser
     * refeito a cada mount(). Ligado uma vez por container.
     */
    _wireEvents(containerEl: any): void;
    _clearSearch(): void;
    /** Solta os listeners e cancela o debounce pendente. */
    destroy(): void;
}
export default GridToolbar;
export type GridToolbarSearch = {
    value?: string | undefined;
    placeholder?: string | undefined;
    /**
     * default 200
     */
    debounceMs?: number | undefined;
    onChange?: ((term: string) => void) | undefined;
    /**
     * sem isto, limpar chama onChange('')
     */
    onClear?: (() => void) | undefined;
};
export type GridToolbarExtraButton = {
    /**
     * nome do iconSvg no registry
     */
    icon: string;
    /**
     * tooltip e aria-label
     */
    title: string;
    onClick: () => void;
    variant?: ("primary" | "primary-dark" | "danger") | undefined;
    disabled?: boolean | undefined;
    /**
     * contador no canto do botao (ex.: filtros
     * ativos); 0/vazio esconde, acima de 99 vira "99+"
     */
    badge?: (number | string) | undefined;
};
export type GridToolbarTableButtons = {
    /**
     * itens do menu
     * ({id, label, icon?, disabled?, title?}); chamado na primeira abertura (de novo so
     * depois de `reloadTableButtons()`)
     */
    load: (ctx: {
        rows: any[];
    }) => (any[] | Promise<any[]>);
    /**
     * clique num item habilitado
     */
    onClick: (item: any, ctx: {
        rows: any[];
    }) => void;
    /**
     * registros que o botao recebe (ex.: o item
     * selecionado). Sem isto, `ctx.rows` e vazio.
     */
    getRows?: (() => any[]) | undefined;
    /**
     * falha do `load`
     */
    onError?: ((message: string) => void) | undefined;
};
export type GridToolbarLabels = {
    add?: string | undefined;
    print?: string | undefined;
    delete?: string | undefined;
    duplicate?: string | undefined;
    refresh?: string | undefined;
    config?: string | undefined;
    menu?: string | undefined;
    menuEmpty?: string | undefined;
    save?: string | undefined;
    clearSearch?: string | undefined;
    searchPlaceholder?: string | undefined;
};
export type GridToolbarOptions = {
    title?: string | undefined;
    subtitle?: string | undefined;
    search?: GridToolbarSearch | undefined;
    menuOpen?: boolean | undefined;
    menuItems?: Array<{
        id: string | number;
        label: string;
    }> | undefined;
    onMenuItemClick?: ((item: {
        id: string | number;
        label: string;
    }) => void) | undefined;
    /**
     * menu
     * "Botões adicionais" (raio), depois do menu de acoes: botoes adicionais da
     * tabela. Com o array (mesmo vazio) o botao aparece.
     */
    buttonsItems?: Array<{
        id: string | number;
        label: string;
    }> | undefined;
    buttonsMenuOpen?: boolean | undefined;
    /**
     * abre/fecha o menu "Botões adicionais"
     */
    toggleButtonsMenu?: (() => void) | undefined;
    onButtonsItemClick?: ((item: {
        id: string | number;
        label: string;
    }) => void) | undefined;
    /**
     * menu "Botões adicionais"
     * gerido pela barra (mesmo contrato do CrudScreen/LinkedTabs): carrega os
     * itens na primeira abertura, guarda aberto/fechado e fecha ao clicar fora.
     * Ignorado quando `buttonsItems` e passado.
     */
    tableButtons?: GridToolbarTableButtons | undefined;
    add?: (() => void) | undefined;
    save?: (() => void) | undefined;
    delete?: (() => void) | undefined;
    duplicate?: (() => void) | undefined;
    refresh?: (() => void) | undefined;
    config?: (() => void) | undefined;
    print?: (() => void) | undefined;
    /**
     * abre/fecha o menu (o host alterna menuOpen)
     */
    toggleMenu?: (() => void) | undefined;
    /**
     * botoes-iconSvg extras,
     * depois de `config`
     */
    extraButtons?: GridToolbarExtraButton[] | undefined;
    labels?: GridToolbarLabels | undefined;
};
