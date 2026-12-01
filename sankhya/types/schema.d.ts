/**
 * RenderizarTelaResponse `{codigo, abas:[{codigo, titulo, tipoExibicao, icone?,
 * campos:[{nomeCampo, label, tipo, obrigatorio, somenteLeitura, opcoesCombo,
 * grupo, ordem, valorPadrao, tipoValorPadrao, pesquisa}]}]}` (ou o array de
 * abas) -> esquema do core `{fields, tabs}`.
 *
 * Cada campo vira `{field, label, type, required, readOnly, options?, group,
 * order, visible, tab, defaultValue?, descriptionField?, trueValue/falseValue?}`;
 * cada aba `{id, title, icon?, order, display?, removable, visible?}`.
 *
 * @param {Object|Object[]} resp
 * @param {SchemaOptions=} opts
 * @returns {{fields: Object[], tabs: Object[]}}
 */
export function schemaFromRenderizarTela(resp: any | any[], opts?: SchemaOptions | undefined): {
    fields: any[];
    tabs: any[];
};
/**
 * Abas da configuracao de tela (`[{codigo, titulo, ordem, ativo?, icone?,
 * campos: CampoConfiguracaoResponse[]}]`, campos `{nomeCampo, label, ordem,
 * visivel, grupo, obrigatorio, protegido, tipoValorPadrao, valorPadrao}`) ->
 * esquema do core. `protegido` vira `readOnly`, `visivel` vira `visible`.
 * Sem `tipo` na origem, o campo sai 'text' (passe `booleanFields`/
 * `forceDatetime` ou complete com o esquema de renderizarTela).
 *
 * @param {Object[]|{abas: Object[]}} abas
 * @param {SchemaOptions=} opts
 * @returns {{fields: Object[], tabs: Object[]}}
 */
export function schemaFromConfiguracao(abas: any[] | {
    abas: any[];
}, opts?: SchemaOptions | undefined): {
    fields: any[];
    tabs: any[];
};
/**
 * AbaVinculoConfiguracaoResponse[] (`{codigo, titulo, ordem, tabela,
 * somenteLeitura, origem: 'FIXA'|'GENERICA', icone, ativo, temCampos,
 * campos:[{codCampo, label, ordem, visivel, grupo, obrigatorio, protegido,
 * tipo, pesquisa, opcoesCombo}]}`) -> abas do LinkedTabs/CrudScreen:
 * `{id, title, icon, visible, order, readOnly, removable, fields, _source}`.
 *
 * Aba com `temCampos: false` sai sem `fields` (o host da `render`). Para
 * ligar a rede, `opts.handlers(aba)` devolve o que entra na aba
 * (`load`, `save`, `remove`, `newRow`, `render`...).
 *
 * @param {Object[]|{abas: Object[]}} abas
 * @param {SchemaOptions & {handlers?: (aba: Object) => Object}=} opts
 * @returns {Object[]}
 */
export function linkedTabsFromConfiguracao(abas: any[] | {
    abas: any[];
}, opts?: (SchemaOptions & {
    handlers?: (aba: any) => any;
}) | undefined): any[];
export type SchemaOptions = {
    /**
     * campos DATA que carregam hora
     */
    forceDatetime?: string[] | undefined;
    /**
     * campos S/N que viram checkbox
     */
    booleanFields?: string[] | undefined;
    /**
     * onde mora a
     * descricao de um campo lookup (padrao: descriptionFieldFor, CODxxx -> DESCRxxx;
     * null = usa o padrao do core, `<campo>Description`)
     */
    descriptionField?: ((field: string) => (string | null)) | undefined;
    /**
     * false descarta `_source` (padrao: mantem)
     */
    keepSource?: boolean | undefined;
};
