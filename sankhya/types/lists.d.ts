/**
 * Corpo do ServiceProxy `{itens:[...]}` ou array de `{cod,desc,id_oculto}` /
 * `{codigo,descricao}` (+ `valores`) -> `[{code, description, hiddenId, values}]` (SearchModal.items,
 * `search` de FilterPanel/lookups, onSearch). Ja-traduzidos passam.
 * @param {Object[]|{itens?: Object[], items?: Object[]}|null} corpoOuLista
 * @returns {{code, description, hiddenId?, values?}[]}
 */
export function toSearchItems(corpoOuLista: any[] | {
    itens?: any[];
    items?: any[];
} | null): {
    code: any;
    description: any;
    hiddenId?: any;
    values?: any;
}[];
/** `{code,description,hiddenId}` -> `{cod, desc, id_oculto}` (formato dos servicos). */
export function fromSearchItem(item: any): {
    cod: any;
    desc: any;
};
/** Lista de fromSearchItem. */
export function fromSearchItems(items: any): any;
/**
 * Opcoes do `SearchModal.open` a partir do formato antigo:
 * `{title, itens|items, onSelect(cod, desc, idOculto, context), onSearch(term) -> itens|Promise<corpo|itens>, ...}`.
 * Chaves desconhecidas passam. `onSearch` devolve os itens ja convertidos.
 * @param {Object} o
 */
export function toSearchModalOptions(o: any): any;
/** `[{valor,descricao}]` (OpcaoComboResponse) -> `[{value,label}]`. Ja-traduzidas passam. */
export function toListOptions(opcoes: any): any;
/** `[{value,label}]` -> `[{valor,descricao}]`. */
export function fromListOptions(options: any): any;
/** Mapa `{valor: descricao}` -> `[{value,label}]`. */
export function mapToListOptions(mapa: any): {
    value: string;
    label: any;
}[];
/** Botoes de acao `[{id,descricao}]` -> `menuItems` `[{...original, id, label}]` (o original volta no onMenuItemClick). */
export function toMenuItems(botoes: any): any;
/** Objeto de acoes da toolbar antiga (`{alternarModo, novoRegistro, ...}`) -> `FormToolbar.actions`. Nao-funcoes sao ignoradas. */
export function toFormToolbarActions(acoes: any): {};
/**
 * Contexto da toolbar antiga -> opcoes de estado do FormToolbar (sem actions).
 * `ctx = {aba:{somenteLeitura,bloqueiaNovo,bloqueiaExcluir}, temFormulario, emFormulario,
 *  temRegistroSelecionado, menuAberto, semEngrenagem, estado:{itens,indiceAtual}, botoesAcao}`
 */
export function toFormToolbarState(ctx: any): {
    readOnly: boolean;
    hideAdd: boolean;
    hideDelete: boolean;
    hasForm: boolean;
    formMode: boolean;
    hasRecord: boolean;
    total: any;
    currentIndex: any;
    menuOpen: boolean;
    hideConfig: boolean;
    menuItems: any;
};
/** `{pagina,tamanhoPagina,total,tamanhos,onMudarPagina(pagina,tamanho)}` -> opcoes do Pagination. */
export function toPaginationOptions(o: any): {
    page: any;
    pageSize: any;
    total: any;
};
/** Nomes das acoes da toolbar antiga -> chaves de `FormToolbar.actions`. */
export const TOOLBAR_ACTIONS: Readonly<{
    alternarModo: "toggleMode";
    novoRegistro: "add";
    primeiro: "first";
    anterior: "previous";
    proximo: "next";
    ultimo: "last";
    duplicarRegistro: "duplicate";
    salvarFormularioToolbar: "save";
    excluir: "delete";
    atualizar: "refresh";
    configurarAbas: "config";
    alternarMenuBotoes: "toggleMenu";
}>;
