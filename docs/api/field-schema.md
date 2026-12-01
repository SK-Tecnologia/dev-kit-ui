# field-schema

> Carregamento dinâmico de campos: funções puras que juntam o esquema (o que os campos são, vindo do servidor) com o layout salvo (como o usuário quer ver), mais o store padrão das configurações e a validação de obrigatórios.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** reexportadas pelo pacote React · **Global (addon/CDN):** `window.DevKitUI.schema.*` (não ficam soltas em `window`)

Exports: `mergeSchemaLayout`, `normalizeSchema`, `toLayoutOverrides`, `validateRequired`, `createLocalStore`, `isTruthyFlag`, `LAYOUT_FIELD_PROPERTIES`, `mergeLinkedTabs`, `toLinkedTabsEditorTabs` (global: `DevKitUI.schema.*`).

## Quando usar
- Montar um [DynamicPanel](dynamic-panel.md) com campos que vêm do dicionário de dados e um layout que o usuário edita no [FieldLayoutEditor](field-layout-editor.md).
- Guardar configuração de tela (colunas, layout, abas) com a mesma interface, local ou no servidor.
- O [CrudScreen](crud-screen.md) já usa tudo isto; use direto ao compor a tela à mão.

## Uso rápido
```js
import {mergeSchemaLayout, toLayoutOverrides, createLocalStore, DynamicPanel, FieldLayoutEditor}
    from '@sk-tecnologia/dev-kit-ui';

const store = createLocalStore('pedidos');
const schema = await api.campos();                 // {fields, tabs?}
let layout = mergeSchemaLayout(schema, await store.get('form'));
const painel = new DynamicPanel({layout, data});
painel.mount(el);

new FieldLayoutEditor().open({
    load: (done) => done(layout.tabs),
    save: async (novo, ok) => {
        await store.set('form', toLayoutOverrides(novo));
        layout = mergeSchemaLayout(schema, await store.get('form'));
        painel.options.layout = layout;
        painel.mount(el);
        ok();
    }
});
```
No script clássico: `DevKitUI.schema.mergeSchemaLayout(...)`.

## Funções
| Função | Retorno | Descrição |
| --- | --- | --- |
| `mergeSchemaLayout(schema, saved?, opts?)` | `{tabs}` | Ver regras abaixo. `opts`: `{defaultTabId?: 'main', defaultTabTitle?: 'Dados'}`. Não muta as entradas. |
| `normalizeSchema(schema)` | `{fields, tabs}` | Aceita `fields[]` ou `{fields, tabs}`; descarta campo sem `field` e repetido (vale o primeiro); ids viram texto. |
| `toLayoutOverrides(layout, opts?)` | `{tabs}` | Reduz ao que vale persistir: aba `{id, title, icon, order, visible}` e campo `{field, label, order, visible, group, required, readOnly, defaultValue}`. `opts.keepTabKeys` / `keepFieldKeys` mantêm chaves extras. |
| `validateRequired(fields, data)` | `{field, label}[]` | Obrigatórios vazios (`null`, `undefined`, texto em branco), ignorando ocultos e somente leitura. |
| `mergeLinkedTabs(tabs, saved, opts?)` | `LinkedTab[]` | Aplica a preferência `'linkedTabs'` (`{tabs}` de `toLayoutOverrides`) às abas de vínculo: título, ícone, ordem, visível e, nas abas com `fields`, ordem/rótulo/visível/grupo dos campos (campo fora do salvo fica oculto). Funções (`load`, `save`...) preservadas; aba sem configuração vai para o fim. `opts.includeHidden` mantém as ocultas (para o editor). É o `getLinkedTabs` do CrudScreen, para telas que usam LinkedTabs direto. |
| `toLinkedTabsEditorTabs(tabs)` | `Object[]` | Abas (saída de `mergeLinkedTabs` com `includeHidden`) no formato do FieldLayoutEditor: sem funções, `hasFields` nas abas com campos. Para montar a "Configuração do cadastro" (`fieldScope: 'mixed'`) fora do CrudScreen. |
| `createLocalStore(namespace)` | `{get, set, remove}` | localStorage em `dk-<namespace>:<chave>`, JSON, métodos async. Falha de storage nunca lança (`get` → `null`). |
| `isTruthyFlag(value)` | `boolean` | `true`, `'S'`, `'Y'`, `1`, `'1'`, `'true'`. |
| `LAYOUT_FIELD_PROPERTIES` | `string[]` | `['label', 'order', 'visible', 'group', 'defaultValue']`: o que o layout sobrescreve. |

### `FieldSchema`
```js
{
    tabs: [{id, title?, icon?, order?}],            // opcional
    fields: [{
        field, label?, type?,                         // tipo do DynamicFields
        required?, readOnly?,                         // de origem (o layout não relaxa)
        options?, group?, order?, defaultValue?,
        visible?,                                     // só quando NÃO há layout salvo
        tab?,                                         // aba de origem (padrão: a primeira)
        descriptionField?, search?                    // lookup
    }]
}
```

## Regras da fusão (`mergeSchemaLayout`)
1. **Sem layout salvo:** abas do esquema (ou uma aba padrão); cada campo na sua `tab`, com o `visible` do esquema.
2. **Com layout salvo:** abas e ordem do layout; aba nova do esquema vai para o fim.
3. Campo do esquema que o layout não conhece entra **oculto** na aba de origem (aparece em "Campos disponíveis").
4. Campo do layout que saiu do esquema é **descartado**.
5. `type`, `options` e demais chaves vêm sempre do esquema; o layout sobrescreve só `LAYOUT_FIELD_PROPERTIES`.
6. `required`/`readOnly` = esquema **ou** layout (o layout só aperta).
7. `order` é renumerado (base 1) entre os visíveis de cada aba; ocultos ficam com `order: null`, no fim.

## Armadilhas
- O layout salvo é o que o usuário vê; esquema que muda de tipo no servidor muda na tela na hora (o tipo nunca é salvo).
- `createLocalStore` guarda por navegador. Para configuração por usuário/global, implemente `{get, set}` sobre o servidor ([adaptador Sankhya](sankhya-adapters.md)).
