/**
 * As condicoes disponiveis. `needsValue: false` esconde o campo de valor -
 * "Esta vazio" nao compara com nada.
 */
export const FILTER_CONDITIONS: {
    value: string;
    label: string;
    needsValue: boolean;
}[];
/**
 * @typedef {'contains'|'equals'|'notEquals'|'greaterThan'|'greaterThanOrEqual'|'lessThan'|'lessThanOrEqual'|'empty'|'notEmpty'} ColumnFilterCondition
 */
/**
 * @typedef {Object} ColumnFilterValue
 * @property {string} value valor cru, usado na comparacao
 * @property {string} label texto exibido ('' vira "(Em branco)")
 * @property {number=} count quantas linhas tem esse valor
 */
/**
 * @typedef {Object} ColumnFilterState
 * @property {ColumnFilterCondition} condition uma das FILTER_CONDITIONS
 * @property {string} conditionValue texto comparado
 * @property {string[]|null} selectedValues null = todos (sem filtro de lista)
 */
/**
 * @typedef {Object} ColumnFilterOptions
 * @property {HTMLElement} anchorEl elemento que abriu (o funil da coluna)
 * @property {string=} label nome da coluna, para o titulo
 * @property {ColumnFilterValue[]=} values distintos, ja ordenados pelo host
 * @property {ColumnFilterState|null=} currentState filtro ja aplicado
 * @property {(state: ColumnFilterState) => void=} onApply
 * @property {() => void=} onClear
 */
export class ColumnFilter {
    /** @type {ColumnFilterOptions} */
    options: ColumnFilterOptions;
    _el: HTMLDivElement;
    /** @type {ColumnFilterValue[]} */
    _valoresTodos: ColumnFilterValue[];
    /** @type {string[]} */
    _selecionadas: string[];
    _buscaValores: string;
    _condicao: string;
    _valorCondicao: string;
    _onDocMouseDown: (event: any) => void;
    _onKeyDown: (event: any) => void;
    _onScrollResize: () => void;
    /** @param {ColumnFilterOptions} options */
    open(options: ColumnFilterOptions): void;
    close(): void;
    /** Alias de close(), para simetria com os demais componentes. */
    destroy(): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    _criarEl(): void;
    _wireGlobais(): void;
    /**
     * Fixa o popover logo abaixo da ancora, alinhado pela direita; abre para
     * cima quando falta espaco embaixo (coluna perto do rodape da tela).
     */
    _posicionar(): void;
    /** @returns {ColumnFilterValue[]} */
    _valoresVisiveis(): ColumnFilterValue[];
    _todasMarcadas(): boolean;
    /**
     * "Nada para limpar": condicao no default e sem texto, e toda a lista
     * marcada. Mesmo criterio do atalho em `_aplicar()` — aplicar sem ter
     * mexido em nada vira `onClear`, e nao um filtro vazio guardado.
     */
    _semFiltroAtivo(): boolean;
    _render(): void;
    /** Só a lista — redesenhada sozinha na busca, sem refazer o popover. */
    _renderItens(): string;
    _textoContagem(): string;
    /** Repinta só a lista, o "selecionar todos", a contagem e o Limpar. */
    _atualizarLista(): void;
    /**
     * Delegação no popover: os listeners ficam no `_el`, que sobrevive ao
     * innerHTML ser refeito, então são ligados uma vez, quando o `_el` nasce
     * em `_criarEl()` — nunca por render nem por item.
     */
    _wireEventosLocais(): void;
    _limpar(): void;
    _aplicar(): void;
}
export default ColumnFilter;
export type ColumnFilterCondition = "contains" | "equals" | "notEquals" | "greaterThan" | "greaterThanOrEqual" | "lessThan" | "lessThanOrEqual" | "empty" | "notEmpty";
export type ColumnFilterValue = {
    /**
     * valor cru, usado na comparacao
     */
    value: string;
    /**
     * texto exibido ('' vira "(Em branco)")
     */
    label: string;
    /**
     * quantas linhas tem esse valor
     */
    count?: number | undefined;
};
export type ColumnFilterState = {
    /**
     * uma das FILTER_CONDITIONS
     */
    condition: ColumnFilterCondition;
    /**
     * texto comparado
     */
    conditionValue: string;
    /**
     * null = todos (sem filtro de lista)
     */
    selectedValues: string[] | null;
};
export type ColumnFilterOptions = {
    /**
     * elemento que abriu (o funil da coluna)
     */
    anchorEl: HTMLElement;
    /**
     * nome da coluna, para o titulo
     */
    label?: string | undefined;
    /**
     * distintos, ja ordenados pelo host
     */
    values?: ColumnFilterValue[] | undefined;
    /**
     * filtro ja aplicado
     */
    currentState?: (ColumnFilterState | null) | undefined;
    onApply?: ((state: ColumnFilterState) => void) | undefined;
    onClear?: (() => void) | undefined;
};
