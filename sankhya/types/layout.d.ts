/**
 * Aba "fixa" (o editor nao deixa excluir):
 *  - aba de vinculo (tem `origem`): `origem === 'FIXA'`;
 *  - aba de MTL_TELA (sem `origem`): toda aba cujo codigo NAO e `ABA_<numero>`
 *    (as nativas, ex. PRINCIPAL; as criadas pelo usuario sao ABA_<timestamp>).
 * @param {{origem?: string, codigo?: string}} aba
 */
export function isFixedTab(aba: {
    origem?: string;
    codigo?: string;
}): boolean;
/**
 * Abas da configuracao de tela (campos com `nomeCampo`) ou de vinculo
 * (campos com `codCampo`) -> `{tabs}` do FieldLayoutEditor/DynamicPanel.
 * `opts.isFixed(aba)` substitui isFixedTab.
 * @param {Object[]} abas
 * @param {{isFixed?: (aba: Object) => boolean}=} opts
 * @returns {{tabs: Object[]}}
 */
export function toLayoutTabs(abas: any[], opts?: {
    isFixed?: (aba: any) => boolean;
} | undefined): {
    tabs: any[];
};
/**
 * `{tabs}` (FieldLayoutEditor.save / getLayout) -> abas no formato de origem.
 * Remescla `_source` e regrava a chave do campo que a origem usava
 * (`nomeCampo` ou `codCampo`). Aba nova do editor (`new-tab-*`, sem
 * `_source`) ganha codigo `ABA_<timestamp + indice>`.
 * @param {{tabs: Object[]}|Object[]} layout
 * @param {{fieldKey?: 'nomeCampo'|'codCampo', now?: () => number}=} opts
 *   `fieldKey` forca a chave dos campos novos; `now` para testes
 */
export function fromLayoutTabs(layout: {
    tabs: any[];
} | any[], opts?: {
    fieldKey?: "nomeCampo" | "codCampo";
    now?: () => number;
} | undefined): any[];
/** Tabela do dicionario `{codigo, descricao}` -> Source `{id, label, description}` (FieldLayoutEditor.searchSources). */
export function toSourceItem(t: any): {
    id: any;
    label: any;
    description: any;
};
/** Campo de tabela `{codigo, descricao}` -> `{field, label}` (FieldLayoutEditor.listSourceFields). */
export function toSourceField(c: any): {
    field: any;
    label: any;
};
/** `onCreateTab` data `{title, icon, source, keyField}` -> `{titulo, tabela, colChave, icone}` (criar aba no servidor). */
export function fromCreateTabData(d: any): {
    titulo: any;
    tabela: any;
    colChave: any;
    icone: any;
};
/**
 * Opcoes do modal de configuracao antigo (callbacks em portugues) ->
 * `FieldLayoutEditor.open`:
 * `{titulo, carregar(done(abas, erro)), salvar(abas, ok, fail), pesquisarTabelas(termo, done),
 *   listarCamposTabela(tabela, done), criarAba(dados, ok, fail), colChavePadrao, permiteSemTabela}`.
 * Com `pesquisarTabelas`/`criarAba` (ou `opts.fieldScope`) o escopo e 'perTab'.
 * @param {Object} o
 * @param {{fieldScope?: 'shared'|'perTab', isFixed?: Function, fieldKey?: string, now?: Function}=} opts
 */
export function toFieldLayoutEditorOptions(o: any, opts?: {
    fieldScope?: "shared" | "perTab";
    isFixed?: Function;
    fieldKey?: string;
    now?: Function;
} | undefined): {
    title: any;
    fieldScope: "shared" | "perTab";
};
/**
 * Aba de vinculo generica `{codigo, titulo, tabela, icone}` -> LazySection.
 * @param {Object} aba
 * @param {{texts?: {withSource?: string, withoutSource?: string}, defaultIcon?: string}=} opts
 */
export function toLazySection(aba: any, opts?: {
    texts?: {
        withSource?: string;
        withoutSource?: string;
    };
    defaultIcon?: string;
} | undefined): {
    id: any;
    title: any;
    subtitle: string;
    icon: any;
    _source: any;
};
/** Abas ativas, ordenadas -> LazySection[]. */
export function toLazySections(abas: any, opts: any): any;
/** Campos da aba `{codCampo|nomeCampo, label, ordem, visivel}` -> colunas do DataGrid (so visiveis, por ordem). */
export function toLazyColumns(campos: any): any;
