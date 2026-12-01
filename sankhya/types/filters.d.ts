/** Tipo do filtro antigo ('lista', 'periodo', 'pesquisa'...) -> tipo do FilterPanel. Ja-traduzido passa. */
export function mapFilterType(tipo: any): any;
/**
 * Secoes `[{titulo, campos:[{codCampo,label,tipo,opcoes,obrigatorio,pesquisarFn}]}]`
 * -> `sections` do FilterPanel. `pesquisarFn(termo)` (corpo `{itens}` ou
 * itens, sincrono ou Promise) vira `search(term) -> Promise<[{code,description,hiddenId}]>`.
 */
export function toFilterSections(secoes: any): any;
/** Valores do FilterPanel (`<campo>Start/End/Description`) -> chaves antigas (`<campo>Inicio/Fim/_DESC`). */
export function fromFilterValues(v: any): {};
/** Chaves antigas (`<campo>Inicio/Fim/_DESC`) -> FilterPanel (`initialValues`). */
export function toFilterValues(v: any): {};
/**
 * Opcoes inteiras do filtro antigo -> FilterPanel:
 * `{pesquisaLookup, secoes, onAplicar(valores), valoresIniciais, botoesRodape:[{label,icone,onClick}]}`.
 * `opts.legacyValues` (padrao true): o `onAplicar` recebe as chaves antigas.
 * @param {Object} o
 * @param {{legacyValues?: boolean}=} opts
 */
export function toFilterPanelOptions(o: any, opts?: {
    legacyValues?: boolean;
} | undefined): {
    sections: any;
};
