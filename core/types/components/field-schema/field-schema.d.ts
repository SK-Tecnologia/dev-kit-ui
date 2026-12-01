/** true para os formatos de flag aceitos (true, 'S', 'Y', 1...). */
export function isTruthyFlag(valor: any): boolean;
/**
 * @typedef {Object} SchemaField
 * @property {string} field
 * @property {string=} label
 * @property {string=} type tipo do DynamicFields ('text', 'lookup', 'list'...)
 * @property {boolean=} required obrigatorio na origem (o layout nao relaxa)
 * @property {boolean=} readOnly protegido na origem (o layout nao relaxa)
 * @property {{value, label?}[]=} options
 * @property {string=} group
 * @property {number=} order
 * @property {boolean=} visible visivel quando NAO ha layout salvo (default true)
 * @property {string=} tab id da aba de origem (default: primeira aba)
 * @property {*=} defaultValue
 */
/**
 * @typedef {Object} FieldSchema
 * @property {SchemaField[]} fields
 * @property {{id, title?, icon?, order?}[]=} tabs abas de origem
 */
/**
 * Normaliza o esquema: aceita `fields[]` ou `{fields, tabs}`; descarta campo
 * sem `field` e repetido (vale o primeiro).
 *
 * @param {FieldSchema|SchemaField[]|null|undefined} schema
 * @returns {{fields: SchemaField[], tabs: Object[]}}
 */
export function normalizeSchema(schema: FieldSchema | SchemaField[] | null | undefined): {
    fields: SchemaField[];
    tabs: any[];
};
/**
 * Junta esquema e layout salvo (ver regras no topo do arquivo).
 *
 * @param {FieldSchema|SchemaField[]} schema
 * @param {{tabs: Object[]}|Object[]|null=} saved layout salvo (saida de toLayoutOverrides ou do FieldLayoutEditor)
 * @param {{defaultTabId?: string, defaultTabTitle?: string}=} opts
 * @returns {{tabs: Object[]}} abas com TODOS os campos do esquema (os ocultos
 *   com `visible: false`), ordenadas por `order`
 */
export function mergeSchemaLayout(schema: FieldSchema | SchemaField[], saved?: ({
    tabs: any[];
} | any[] | null) | undefined, opts?: {
    defaultTabId?: string;
    defaultTabTitle?: string;
} | undefined): {
    tabs: any[];
};
/**
 * Reduz um layout (do FieldLayoutEditor/mergeSchemaLayout) ao que vale a pena
 * persistir: so apresentacao, sem `type`/`options` (que sempre vem do esquema).
 * Chaves extras da aba listadas em `keepTabKeys` sao mantidas (ex.: `source`).
 *
 * @param {{tabs: Object[]}|Object[]} layout
 * @param {{keepTabKeys?: string[], keepFieldKeys?: string[]}=} opts
 * @returns {{tabs: Object[]}}
 */
export function toLayoutOverrides(layout: {
    tabs: any[];
} | any[], opts?: {
    keepTabKeys?: string[];
    keepFieldKeys?: string[];
} | undefined): {
    tabs: any[];
};
/**
 * Aplica a configuracao salva das abas de vinculo (store 'linkedTabs',
 * `{tabs}` de toLayoutOverrides) sobre as abas da tela: titulo, icone, ordem,
 * visivel e - nas abas com `fields` - ordem/rotulo/visivel/grupo de cada
 * campo. Aba sem configuracao salva vai para o fim, na ordem original.
 * E' o que o CrudScreen faz em `getLinkedTabs`; exposto para telas que usam
 * LinkedTabs direto.
 *
 * @param {Object[]} tabs abas da tela (LinkedTab; funcoes preservadas)
 * @param {{tabs: Object[]}|Object[]|null=} saved
 * @param {{includeHidden?: boolean}=} opts `includeHidden` mantem as ocultas (para o editor)
 * @returns {Object[]} copias ordenadas
 */
export function mergeLinkedTabs(tabs: any[], saved?: ({
    tabs: any[];
} | any[] | null) | undefined, opts?: {
    includeHidden?: boolean;
} | undefined): any[];
/**
 * Abas de vinculo (saida de mergeLinkedTabs com `includeHidden`) no formato
 * do FieldLayoutEditor: sem funcoes, `hasFields` nas abas com campos.
 *
 * @param {Object[]} tabs
 * @returns {Object[]}
 */
export function toLinkedTabsEditorTabs(tabs: any[]): any[];
/**
 * Campos obrigatorios sem valor. Considera so os visiveis e editaveis.
 *
 * @param {Object[]} fields campos (de uma aba, de `normalizeLayout().fields` ou de groups)
 * @param {Object} data
 * @returns {{field: string, label: string}[]}
 */
export function validateRequired(fields: any[], data: any): {
    field: string;
    label: string;
}[];
/**
 * Store padrao das configuracoes de tela (colunas, layout do formulario,
 * abas): localStorage sob `<namespace>:<chave>`, com a interface async que um
 * store de servidor teria. Falha de storage (modo privado, cota) nunca lanca:
 * `get` devolve null e `set` ignora.
 *
 * @param {string} namespace
 * @returns {{get(key: string): Promise<*>, set(key: string, value: *): Promise<void>, remove(key: string): Promise<void>}}
 */
export function createLocalStore(namespace: string): {
    get(key: string): Promise<any>;
    set(key: string, value: any): Promise<void>;
    remove(key: string): Promise<void>;
};
/**
 * field-schema.js
 * ----------------------------------------------------------------------------
 * Carregamento dinamico de campos: funcoes puras que juntam o ESQUEMA (o que
 * os campos SAO, vindo do servidor/dicionario: tipo, opcoes, obrigatoriedade
 * de origem) com o LAYOUT salvo (como o usuario quer VER: aba, ordem, rotulo,
 * grupo, visivel). O resultado e o layout que o DynamicPanel desenha e que o
 * FieldLayoutEditor edita.
 *
 *   const schema = await api.campos();          // {fields, tabs?} ou fields[]
 *   const salvo = await store.get('form');      // {tabs} ou null
 *   const layout = mergeSchemaLayout(schema, salvo);
 *   new DynamicPanel({layout, data}).mount(el);
 *   // depois do FieldLayoutEditor:
 *   store.set('form', toLayoutOverrides(layoutEditado));
 *
 * Regras da fusao (mesma ideia do "obter ou semear layout" do motor de telas):
 *   - campo do esquema que o layout nao conhece entra OCULTO na aba dele (vai
 *     para "Campos disponiveis" do editor) - so quando nao ha layout salvo ele
 *     entra com o `visible` do proprio esquema;
 *   - campo do layout que o esquema nao tem mais e descartado;
 *   - `type`, `options` e demais chaves do esquema sempre vencem; o layout so
 *     sobrescreve apresentacao (`label`, `order`, `visible`, `group`,
 *     `defaultValue`) e so APERTA `required`/`readOnly` (o que o esquema marca
 *     como obrigatorio/protegido continua assim).
 *
 * Tambem aqui: `createLocalStore` (persistencia padrao das configuracoes em
 * localStorage, com a mesma interface async que um store de servidor) e
 * `validateRequired` (o DynamicFields so marca o asterisco; quem valida e o
 * host - ou o CrudScreen/LinkedTabs, que usam esta funcao).
 */
/** Propriedades de apresentacao que o layout salvo pode sobrescrever. */
export const LAYOUT_FIELD_PROPERTIES: readonly string[];
export type SchemaField = {
    field: string;
    label?: string | undefined;
    /**
     * tipo do DynamicFields ('text', 'lookup', 'list'...)
     */
    type?: string | undefined;
    /**
     * obrigatorio na origem (o layout nao relaxa)
     */
    required?: boolean | undefined;
    /**
     * protegido na origem (o layout nao relaxa)
     */
    readOnly?: boolean | undefined;
    options?: {
        value: any;
        label?: any;
    }[] | undefined;
    group?: string | undefined;
    order?: number | undefined;
    /**
     * visivel quando NAO ha layout salvo (default true)
     */
    visible?: boolean | undefined;
    /**
     * id da aba de origem (default: primeira aba)
     */
    tab?: string | undefined;
    defaultValue?: any | undefined;
};
export type FieldSchema = {
    fields: SchemaField[];
    /**
     * abas de origem
     */
    tabs?: {
        id: any;
        title?: any;
        icon?: any;
        order?: any;
    }[] | undefined;
};
