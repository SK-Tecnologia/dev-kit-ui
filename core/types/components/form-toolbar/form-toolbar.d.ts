/**
 * Botoes extras (`state.extraButtons`), com `data-action="extra"` e
 * `data-index` - o FormToolbar resolve o clique; quem usa so as funcoes puras
 * faz o mesmo na delegacao dele.
 * @param {FormToolbarState} state
 * @returns {string}
 */
export function renderExtraButtons(state: FormToolbarState, position: any): string;
/**
 * Botoes da esquerda: alternar modo + CRUD + navegacao. Com `readOnly`, so
 * Atualizar.
 * @param {FormToolbarState} opts
 * @returns {string}
 */
export function renderLeft(opts: FormToolbarState): string;
/**
 * Menu de acoes (reaproveita o menu compartilhado em internal/menu.js).
 * Aberto conforme `state.menuOpen`.
 * @param {FormToolbarState} state
 * @returns {string}
 */
export function renderActionsMenu(state: FormToolbarState): string;
/**
 * Botoes da direita: engrenagem + menu de acoes.
 * @param {FormToolbarState} opts
 * @returns {string}
 */
export function renderRight(opts: FormToolbarState): string;
export class FormToolbar {
    /** @param {FormToolbarOptions=} options */
    constructor(options?: FormToolbarOptions | undefined);
    /** @type {FormToolbarOptions} */
    options: FormToolbarOptions;
    _container: any;
    _onClick: (ev: any) => void;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    _wireEvents(containerEl: any): void;
    /** Solta o listener do container. */
    destroy(): void;
}
export default FormToolbar;
export type FormToolbarLabels = {
    /**
     * tooltip do toggleMode em modo formulario
     */
    toGrid?: string | undefined;
    /**
     * tooltip do toggleMode em modo grade
     */
    toForm?: string | undefined;
    add?: string | undefined;
    first?: string | undefined;
    previous?: string | undefined;
    next?: string | undefined;
    last?: string | undefined;
    delete?: string | undefined;
    duplicate?: string | undefined;
    save?: string | undefined;
    refresh?: string | undefined;
    config?: string | undefined;
    menu?: string | undefined;
    menuEmpty?: string | undefined;
};
export type FormToolbarState = {
    /**
     * aba somente leitura: esconde as acoes de
     * EDICAO e de percorrer o formulario (alternar modo, Adicionar, navegacao,
     * Excluir, Duplicar, Salvar) e MANTEM Atualizar. A engrenagem e o menu de
     * acoes nao sao afetados - eles tem controle proprio (`hideConfig`; menu
     * so com `hasForm`, itens em `menuItems`): se algum item do menu edita
     * dados, o host o tira de `menuItems` quando readOnly
     */
    readOnly?: boolean | undefined;
    /**
     * esconde Adicionar e Duplicar, mantendo o
     * resto - para aba cujos itens vem fechados de outra origem
     */
    hideAdd?: boolean | undefined;
    /**
     * esconde Excluir
     */
    hideDelete?: boolean | undefined;
    /**
     * a aba tem campos visiveis
     */
    hasForm?: boolean | undefined;
    /**
     * esta em modo formulario agora
     */
    formMode?: boolean | undefined;
    /**
     * ha registro de verdade carregado
     */
    hasRecord?: boolean | undefined;
    total?: number | undefined;
    /**
     * base 0; igual a `total` quando o
     * formulario esta num registro novo em branco
     */
    currentIndex?: number | undefined;
    /**
     * esconde a engrenagem
     */
    hideConfig?: boolean | undefined;
    /**
     * esconde Salvar (desde 0.2.0)
     */
    hideSave?: boolean | undefined;
    /**
     * esconde o menu "Ações" (desde 0.2.0)
     */
    hideMenu?: boolean | undefined;
    menuOpen?: boolean | undefined;
    menuItems?: Array<{
        id: string | number;
        label: string;
    }> | undefined;
    labels?: FormToolbarLabels | undefined;
    /**
     * botoes-icone extras,
     * depois de Atualizar (ou no inicio da faixa, com `position: 'start'`);
     * nao sao afetados por `readOnly` (o host decide)
     */
    extraButtons?: FormToolbarExtraButton[] | undefined;
    /**
     * troca icones por acao/estado
     */
    icons?: FormToolbarIcons | undefined;
};
export type FormToolbarExtraButton = {
    /**
     * nome do icone no registry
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
     * contador no canto do botao; 0/vazio esconde
     */
    badge?: (number | string) | undefined;
    /**
     * 'start' poe o botao no inicio da faixa
     * (antes do alternar); padrao 'end' (depois de Atualizar)
     */
    position?: ("start" | "end") | undefined;
    /**
     * estado ligado/pressionado (ex.: painel de
     * filtros aberto): classe `dk-toolbar-btn--active` + `aria-pressed`
     */
    active?: boolean | undefined;
};
export type FormToolbarIcons = {
    /**
     * icone do toggleMode em modo formulario
     * (o clique leva para a grade). Padrao 'arrow-left' (desde 0.2.0;
     * antes 'clipboard-list')
     */
    toGrid?: string | undefined;
    /**
     * icone do toggleMode em modo grade. Padrao
     * 'list' (desde 0.2.0; antes 'clipboard-list')
     */
    toForm?: string | undefined;
    /**
     * icone do Adicionar (padrao 'plus'); idem para as
     * demais acoes abaixo, pelo nome da acao
     */
    add?: string | undefined;
    first?: string | undefined;
    previous?: string | undefined;
    next?: string | undefined;
    last?: string | undefined;
    delete?: string | undefined;
    duplicate?: string | undefined;
    save?: string | undefined;
    refresh?: string | undefined;
    config?: string | undefined;
    /**
     * icone do botao que abre o menu de acoes
     */
    menu?: string | undefined;
};
export type FormToolbarActions = {
    toggleMode?: (() => void) | undefined;
    add?: (() => void) | undefined;
    first?: (() => void) | undefined;
    previous?: (() => void) | undefined;
    next?: (() => void) | undefined;
    last?: (() => void) | undefined;
    duplicate?: (() => void) | undefined;
    save?: (() => void) | undefined;
    delete?: (() => void) | undefined;
    refresh?: (() => void) | undefined;
    config?: (() => void) | undefined;
    toggleMenu?: (() => void) | undefined;
};
export type FormToolbarOptions = any;
