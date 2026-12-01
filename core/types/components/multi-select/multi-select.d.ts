export class MultiSelect {
    /** @param {MultiSelectOptions=} options */
    constructor(options?: MultiSelectOptions | undefined);
    options: MultiSelectOptions;
    _values: any[];
    _container: any;
    _containerLigado: any;
    _dropdown: HTMLDivElement;
    _busca: string;
    _foco: number;
    _aberto: boolean;
    _onDocClick(ev: any): void;
    /** Rolar a pagina fecha (como no CustomSelect); rolar a propria lista nao. */
    _onScroll(ev: any): void;
    _onResize: () => void;
    _onKeydown(ev: any): void;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    /** @returns {Array} copia dos valores selecionados, na ordem de `options` */
    getValues(): any[];
    /** @returns {boolean} */
    isOpen(): boolean;
    open(): void;
    close(): void;
    destroy(): void;
    /**
     * Alias de destroy() para o useMontagem do @sk-tecnologia/dev-kit-ui-react, que ainda
     * chama `destruir()` no unmount. Nao faz parte da API documentada.
     */
    destruir(): void;
    _itens(): MultiSelectOption[];
    /** Mantem so valores que existem nas opcoes, na ordem das opcoes. */
    _normalizarValores(valores: any): any[];
    _selecionado(valor: any): boolean;
    _visiveis(): MultiSelectOption[];
    _mostrarTodos(): boolean;
    /**
     * Linhas navegaveis por teclado, na ordem da tela: o "Selecionar todos"
     * (quando visivel) e depois cada item filtrado.
     */
    _linhas(): {
        todos: boolean;
    }[];
    _definir(novos: any): void;
    _alternar(valor: any): void;
    /**
     * "Selecionar todos" age sobre os itens VISIVEIS: com busca ativa marca
     * ou desmarca so o que a busca achou, sem mexer no resto da selecao.
     */
    _alternarTodos(): void;
    _trigger(): any;
    _renderTrigger(): string;
    _renderResumo(): string;
    _atualizarTrigger(): void;
    _garantirDropdown(): HTMLDivElement;
    _renderLista(): void;
    /** @param {'none'|'some'|'all'} estado */
    _checkbox(estado: "none" | "some" | "all"): string;
    _posicionar(): void;
    /**
     * Delegacao no container, ligada uma vez por container: o innerHTML dos
     * filhos e refeito a cada mount, o container sobrevive.
     */
    _wireContainer(containerEl: any): void;
    _onContainerClick: (ev: any) => void;
    _moverFoco(indice: any, rolar: any): void;
    _acionarFoco(): void;
}
export default MultiSelect;
export type MultiSelectOption = {
    value: any;
    label: string;
};
export type MultiSelectOptions = {
    /**
     * itens da lista
     */
    options?: MultiSelectOption[] | undefined;
    /**
     * valores selecionados (default [])
     */
    value?: any[] | undefined;
    /**
     * texto com nada selecionado (default 'Selecione...')
     */
    placeholder?: string | undefined;
    /**
     * texto no gatilho com tudo selecionado (default 'Todos'); '' desliga
     */
    allLabel?: string | undefined;
    /**
     * rotulo do item "Selecionar todos" (default 'Selecionar todos')
     */
    selectAllLabel?: string | undefined;
    /**
     * mostra o item "Selecionar todos" (default true)
     */
    showSelectAll?: boolean | undefined;
    /**
     * resumo com 2+ itens; `{count}` vira a quantidade (default '{count} selecionados')
     */
    selectedText?: string | undefined;
    /**
     * mostra campo de busca na lista (default false)
     */
    searchable?: boolean | undefined;
    /**
     * (default 'Buscar...')
     */
    searchPlaceholder?: string | undefined;
    /**
     * texto quando a busca nao acha nada (default 'Nenhuma opção encontrada')
     */
    emptyText?: string | undefined;
    /**
     * se definido, o gatilho mostra chips (ate N) + "+X"
     */
    maxTagCount?: number | undefined;
    disabled?: boolean | undefined;
    onChange?: ((values: any[]) => void) | undefined;
};
