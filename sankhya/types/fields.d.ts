/**
 * Tipo de data do dicionario -> tipo do DatePicker/DynamicFields.
 * 'DATA' | 'DATA_HORA' | 'HORA' (ou ja 'date' | 'datetime' | 'time') -> 'date' | 'datetime' | 'time'.
 * Desconhecido: avisa no console e devolve 'date'.
 * @param {string} tipo
 * @returns {'date'|'datetime'|'time'}
 */
export function mapDateType(tipo: string): "date" | "datetime" | "time";
/** 'date' | 'datetime' | 'time' -> 'DATA' | 'DATA_HORA' | 'HORA'. */
export function fromDateType(tipo: any): any;
/**
 * @typedef {Object} FieldTypeOptions
 * @property {string[]=} forceDatetime campos DATA no dicionario que carregam hora (viram 'datetime')
 * @property {string[]=} booleanFields campos S/N que devem virar checkbox ('boolean')
 */
/**
 * Tipo de um campo do dicionario / MTL_TELACAMPO -> `type` do DynamicFields.
 * Le `tipo` ou `dataType`; `pesquisa` verdadeiro forca 'lookup'. Desconhecido -> 'text'.
 * @param {Object} campo
 * @param {FieldTypeOptions=} opts
 */
export function mapFieldType(campo: any, opts?: FieldTypeOptions | undefined): any;
/**
 * Campo do dicionario / MTL_TELACAMPO -> DynamicField (+ order/visible/group/
 * defaultValue do DynamicPanel). O campo cru fica em `_source`. Campos
 * 'boolean' gravam 'S'/'N'.
 * @param {Object} c
 * @param {FieldTypeOptions=} opts
 */
export function toDynamicField(c: any, opts?: FieldTypeOptions | undefined): {
    field: any;
    label: any;
    type: any;
    required: boolean;
    readOnly: boolean;
    group: any;
    order: any;
    visible: boolean;
    _source: any;
};
/** Grupos `{titulo, campos}` -> `groups` `{title, fields}` do DynamicFields. */
export function toFieldGroups(grupos: any, opts: any): any;
/**
 * Resposta de `renderizarTela` (`{abas:[{codigo,titulo,ordem,ativo,icone,campos}]}`
 * ou o array de abas) -> `{layout: {tabs}, fieldsByName}`. `layout` serve
 * direto no DynamicPanel; `fieldsByName[nome]._source` e o campo cru.
 * Para o CrudScreen (esquema + layout salvo), prefira schemaFromRenderizarTela.
 * @param {Object|Object[]} tela
 * @param {FieldTypeOptions=} opts
 */
export function fromTelaLayout(tela: any | any[], opts?: FieldTypeOptions | undefined): {
    layout: {
        tabs: any;
    };
    fieldsByName: {};
};
/**
 * Convencao do dicionario: CODxxx -> DESCRxxx (onde a descricao de um campo
 * lookup chega na linha). Outros nomes -> null.
 * @param {string} field
 * @returns {string|null}
 */
export function descriptionFieldFor(field: string): string | null;
/** Tipo do dicionario (TipoCampo / MTL_TELACAMPO) -> type do DynamicFields. */
export const FIELD_TYPES: Readonly<{
    PESQUISA: "lookup";
    LISTA: "list";
    DATA: "date";
    DATA_HORA: "datetime";
    HORA: "time";
    INTEIRO: "integer";
    FLOAT: "decimal";
    DECIMAL: "decimal";
    NUMERO: "decimal";
    CLOB: "textarea";
    CAIXA_TEXTO: "textarea";
    TEXTO: "text";
    STRING: "text";
    CHECKBOX: "boolean";
    BOOLEANO: "boolean";
    BOOLEAN: "boolean";
    SIM_NAO: "boolean";
}>;
export type FieldTypeOptions = {
    /**
     * campos DATA no dicionario que carregam hora (viram 'datetime')
     */
    forceDatetime?: string[] | undefined;
    /**
     * campos S/N que devem virar checkbox ('boolean')
     */
    booleanFields?: string[] | undefined;
};
