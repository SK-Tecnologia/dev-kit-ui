# CrudScreen

> Tela de cadastro completa num componente: listagem (filtros laterais, faixa de ações, grade, paginação) e cadastro (resumo, formulário dinâmico, abas de vínculo) no mesmo card, com as configurações de grade, formulário e abas prontas e persistidas.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<CrudScreen/>` · **Global (addon/CDN):** `window.CrudScreen` (também `window.DevKitUI.CrudScreen`)

Compõe: [DataGrid](data-grid.md), [Pagination](pagination.md), [FilterPanel](filter-panel.md), [FormToolbar](form-toolbar.md), [DynamicPanel](dynamic-panel.md), [LinkedTabs](linked-tabs.md), [GridColumnConfig](grid-column-config.md), [FieldLayoutEditor](field-layout-editor.md), [SearchModal](search-modal.md), [ConfirmDialog](confirm-dialog.md) e [Toast](toast.md). O carregamento dinâmico dos campos usa [field-schema](field-schema.md).

## Quando usar
- Toda tela "listagem + cadastro" (o padrão das telas de addon): o componente já entrega navegação entre registros, incluir/duplicar/excluir/salvar, filtros com contador, paginação e as três engrenagens.
- Campos vindos do servidor (dicionário de dados): passe `loadSchema` e o formulário se monta sozinho, respeitando o layout que o usuário configurou.
- **Não use** quando a tela não tem listagem (ex.: árvore + formulário): componha [DynamicPanel](dynamic-panel.md) + [LinkedTabs](linked-tabs.md) direto.

## Uso rápido
### ESM
```js
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const tela = new CrudScreen({
    title: 'Pedidos',
    subtitle: 'Pedidos de venda',
    storageKey: 'pedidos',                         // configurações em localStorage: dk-pedidos:grid|form|linkedTabs
    columns: [{field: 'id', label: 'Número'}, {field: 'clienteNome', label: 'Cliente'}],
    filters: [{title: 'Filtros', fields: [{field: 'status', label: 'Status', type: 'list', options: STATUS}]}],
    loadList: ({page, pageSize, filters, signal}) => api.listar({page, pageSize, ...filters}),   // {rows, total}
    loadSchema: () => api.campos(),                // {fields, tabs?} - carregamento dinâmico
    newRecord: () => ({status: 'A'}),
    saveRecord: (data, {isNew}) => api.salvar(data),           // devolve o registro salvo
    deleteRecords: (rows) => api.excluir(rows.map((r) => r.id)),
    lookups: {cliente: {search: (term) => api.clientes(term), descriptionField: 'clienteNome'}},
    recordTitle: (r, {isNew}) => (isNew ? 'Novo pedido' : 'Pedido ' + r.id),
    linkedTabs: {
        tabs: [{id: 'itens', title: 'Itens', icon: 'layers', fields: CAMPOS_ITEM,
            load: ({context}) => api.itens(context.id),
            save: (row, {context, isNew}) => api.salvarItem(context.id, row),
            remove: (rows, {context}) => api.excluirItens(context.id, rows)}]
    }
});
tela.mount(document.getElementById('tela'));
```
### React
```jsx
import {useMemo, useRef} from 'react';
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Pedidos() {
    const tela = useRef(null);
    const abas = useMemo(() => ({tabs: [{id: 'itens', title: 'Itens', fields: CAMPOS_ITEM, load, save, remove}]}), []);
    return <CrudScreen ref={tela} title="Pedidos" storageKey="pedidos" columns={COLUNAS}
                       loadList={api.listar} loadSchema={api.campos} saveRecord={api.salvar}
                       linkedTabs={abas} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.js"></script>
<div id="tela"></div>
<script>
    new CrudScreen({
        title: 'Pedidos', storageKey: 'pedidos', columns: COLUNAS,
        loadList: function (q) { return api.listar(q); },
        schema: {fields: [{field: 'cliente', label: 'Cliente', required: true}]},
        saveRecord: function (data) { return api.salvar(data); }
    }).mount(document.getElementById('tela'));
</script>
```

## Opções
### Geral
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` / `subtitle` | `string` | — | Cabeçalho da listagem. |
| `storageKey` | `string` | `'crud-screen'` | Namespace do store padrão e prefixo da largura das colunas (`<storageKey>-list`). |
| `store` | `{get(key), set(key, value)}` | `createLocalStore(storageKey)` | Onde as configurações ficam. Métodos devolvem valor ou Promise. Chaves: `'grid'`, `'form'`, `'linkedTabs'`. |
| `getRowKey` | `(row) => string\|number` | `row.id` | Chave do registro (comparada como texto). |
| `keyFields` | `string[]` | `['id']` | Campos apagados ao duplicar. |
| `texts` | `Object` | `CrudScreen.DEFAULT_TEXTS` | Textos (mensagens, títulos das configurações). |
| `searchModal` / `confirmDialog` | instância | criadas sob demanda | Compartilhe as da tela, se já existirem. |
| `onError` / `onSuccess` | `(message) => void` | `Toast.error` / `Toast.success` | Como avisar o usuário. |

### Listagem
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `columns` | `DataGridColumn[]` | `[]` | Colunas padrão (a configuração salva reordena/oculta). |
| `loadList` | `({page, pageSize, filters, signal}) => {rows, total} \| rows[] \| Promise` | — | Carga paginada. Resposta atrasada é descartada. Sem ela, usa `rows`. |
| `rows` | `Object[]` | — | Linhas fixas (sem `loadList`). |
| `pageSize` / `pageSizes` | `number` / `number[]` | `20` / padrão do Pagination | Com `pagination: false`, o padrão vira `1000`. |
| `pagination` | `boolean` | `true` | `false` tira a paginação: a listagem vem numa carga só (`page: 1`, `pageSize`). |
| `tableButtons` | `{load(ctx) => items \| Promise, onClick(item, ctx)}` | — | Botões adicionais da tabela: liga o menu "Botões adicionais" (raio, depois da engrenagem). `load` roda na primeira abertura; `items` no formato do menu (`{id, label, icon?, disabled?, title?}`). `ctx.rows` no `onClick` = registro aberto, ou as linhas marcadas/selecionada da listagem. |
| `filters` | `{title, fields}[]` | — | Seções do [FilterPanel](filter-panel.md). Liga a lateral e o botão de filtros (início da faixa, com contador). |
| `initialFilters` / `filtersOpen` | `Object` / `boolean` | `{}` / `false` | |
| `multiSelect` | `boolean` | `false` | Checkbox por linha; Excluir age nos marcados. |
| `gridOptions` | `DataGridOptions` | — | Repassadas à grade (ex.: `rowActions`, `totals`). |
| `configureGrid` | `boolean` | `true` | `false` esconde a engrenagem da listagem. |
| `allowGridSharing` | `boolean \| (ctx) => boolean \| Promise` | `store.canShare()` ou `false` | Habilita o checkbox "Mostrar apenas as colunas selecionadas para os demais usuários". Marcado, grava também `store.set("grid", cfg, {scope: "global"})`. |

### Cadastro
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `loadSchema` | `(ctx) => FieldSchema \| Promise` | — | Campos dinâmicos. Chamado **uma vez** (no primeiro cadastro aberto) e fundido com o layout salvo ([mergeSchemaLayout](field-schema.md)). |
| `schema` | `FieldSchema` | — | Esquema fixo (sem `loadSchema`). |
| `layout` | `{tabs}` | — | Layout pronto (vira esquema; o usuário ainda pode configurar). |
| `formMode` | `'sections' \| 'tabs'` | `'sections'` | Modo do [DynamicPanel](dynamic-panel.md). |
| `loadRecord` | `(row, ctx) => Object \| Promise` | cópia da linha | Busca o registro completo ao abrir. |
| `newRecord` | `(ctx) => Object \| Promise` | `{}` | Valores iniciais de um registro novo. |
| `saveRecord` | `(data, ctx) => Object \| void \| Promise` | — | Sem ela, não há Adicionar. O objeto devolvido vira o registro aberto. `ctx.isNew` diz se é inclusão. |
| `deleteRecords` | `(rows, ctx) => void \| Promise` | — | Sem ela, não há Excluir. Sempre pede confirmação. |
| `validate` | `(data, ctx) => string \| null` | — | Mensagem = inválido (depois da checagem de obrigatórios). |
| `lookups` | `{[field]: {search(term, ctx), descriptionField?, title?, debounceMs?, autocomplete?, searchFields?, loadSearchFields?, searchStoreKey?, maxSearchFields?}}` | — | Pesquisa dos campos `lookup` (formulário e abas). `search` devolve `{code, description}[]` (ou `{value, label}`). O campo do esquema também pode trazer `search` próprio. A mesma `search` alimenta o **autocomplete** da descrição ([LookupSuggest](lookup-suggest.md)), chamada com o contexto da tela + `{limit, isCurrent}`; `autocomplete: false` no lookup ou no campo desliga. **Pesquisa em cartões:** com `searchFields` (ou `loadSearchFields: () => Promise<campos>`) no lookup, a lupa abre a [SearchModal](search-modal.md) em cartões com até 8 campos da tabela vinculada (`maxSearchFields`), engrenagem para escolher e a escolha salva sob `searchStoreKey` (padrão `'search.<campo>'`; use uma chave por tabela, ex. `'pesquisa.TSIEMP'`). A `search` recebe `ctx.fields` (campos exibidos) e devolve itens com `values`. A escolha vai para o `store` da tela. |
| `autocomplete` | `boolean` | `true` | `false` desliga o autocomplete dos lookups no formulário e nas abas (a lupa continua). |
| `searchStore` | `{get, set}` | o `store` da tela | Onde a lupa em cartões guarda os campos escolhidos. Para a escolha valer em **todas as telas** (por tabela vinculada), passe um store compartilhado, ex.: `createServerStore({call, screen: 'DK_PESQUISA'})` do pacote Sankhya. |
| `onFieldChange` | `(field, value, ctx) => boolean \| void` | — | Devolver `true` redesenha o formulário (campo dependente). |
| `renderHeader` | `(el, ctx) => {destroy?} \| void` | — | Resumo do registro no topo do cadastro (ex.: título + badges). |
| `recordTitle` | `(record, ctx) => string` | — | Alternativa simples ao `renderHeader`. |
| `configureForm` | `boolean` | `true` | `false` esconde a engrenagem do cadastro. |
| `formEditor` | `{tabIcons?, properties?, texts?, save?}` | — | Repassado ao FieldLayoutEditor do formulário. `save(tabs, ctx)` substitui o `store.set('form')` (mesmo contrato do `linkedTabs.editor.save`). |
| `allowAdd` | `boolean` | `true` | `false` esconde Adicionar/Duplicar. |
| `menuItems` / `onMenuItemClick` | `{id, label, icon?, disabled?, title?}[] \| (ctx) => []` / `(item, ctx)` | — | Menu "Ações" (só aparece com `menuItems`). Item `disabled` aparece apagado, sem clique, com `title` no tooltip. |
| `extraButtons` | `Array \| (ctx) => Array` | — | Botões extras da faixa (formato do FormToolbar). |
| `onRecordOpen` / `onModeChange` / `onRowSelect` / `onFiltersApply` | callbacks | — | Ver Eventos. |

### Abas de vínculo (`linkedTabs`)
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `tabs` | `LinkedTab[]` | Abas fixas (ver [LinkedTabs](linked-tabs.md)). O registro aberto chega como `context`. |
| `loadTabs` | `(ctx) => LinkedTab[] \| Promise` | Abas dinâmicas (ex.: abas genéricas configuradas no servidor), somadas às fixas a cada registro aberto. |
| `display` | `'tabs' \| 'cards'` | Visual (padrão `'tabs'`). |
| `showOnNew` | `boolean` | Mostrar as abas num registro ainda não salvo (padrão `false`). |
| `configure` | `boolean` | `false` esconde a engrenagem das abas. |
| `configureIn` | `'toolbar' \| 'tabs'` | Onde fica a engrenagem das abas: `'toolbar'` (padrão) = na faixa principal do cadastro (com formulário configurável também, ela abre **um editor só** com as seções do formulário e as abas, ver `openRecordConfig`); `'tabs'` = em cada aba. |
| `editor` | `{tabIcons?, onCreateTab?, searchSources?, listSourceFields?, allowCreateWithoutSource?, save?, onSave?}` | Repassado ao FieldLayoutEditor `perTab` (criar aba a partir de uma origem). `save(tabs, ctx)` substitui o `store.set('linkedTabs')`: recebe as abas **completas** do editor (chaves do host como `_source` preservadas) e `ctx.overrides`; use para gravar no servidor. Depois dele, `loadTabs` roda de novo. |
| `lookups`, `autocomplete`, `getRowKey`, `gridOptions`, `readOnly`, `texts`, `onTabChange`, `onCountChange`, `onRowOpen` | | Repassados ao LinkedTabs. |

## Configurações (as três engrenagens)
| Onde | Abre | Salva em | Formato |
| --- | --- | --- | --- |
| Listagem | GridColumnConfig | `store.set('grid')` | `{columns: [{field, order, visible}], showOnlySelected}`. Arrastar cabeçalho também grava. |
| Cadastro | FieldLayoutEditor `shared` | `store.set('form')` | `toLayoutOverrides(layout)`: abas e campos só com apresentação. |
| Abas de vínculo | FieldLayoutEditor `perTab` | `store.set('linkedTabs')` | `{tabs: [{id, title, icon, order, visible, fields}]}`. Aba com `render` entra sem editor de campos (só título, ícone, ocultar). |
| Cadastro com formulário **e** abas | FieldLayoutEditor `mixed` (um editor só) | as duas acima | Seções do formulário (`sharedFields`, trocam campos entre si) e abas de vínculo (campos próprios) juntas. Ao salvar, cada parte vai para o seu destino (`formEditor.save`/`'form'` e `linkedTabs.editor.save`/`'linkedTabs'`). |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `mount(el)` | `void` | Monta; na primeira vez lê o store e carrega a listagem. Repetir só redesenha. |
| `reload()` | `Promise<void>` | Recarrega a listagem. No cadastro, marca para recarregar ao voltar. |
| `openRecord(row)` | `Promise<boolean>` | Abre o cadastro (chama `loadRecord` e, na primeira vez, `loadSchema`). |
| `newRecord()` | `Promise<boolean>` | Cadastro em branco. |
| `save()` | `Promise<boolean>` | Lê o formulário, valida e chama `saveRecord`. |
| `deleteSelected()` | `Promise<boolean>` | Exclui o aberto (cadastro) ou os selecionados (listagem), com confirmação. |
| `backToList()` | `Promise<void>` | Volta para a listagem. |
| `applyFilters(values)` / `getFilters()` / `toggleFilters(open?)` | | Filtros. |
| `openGridConfig()` / `openFormConfig()` / `openLinkedTabsConfig()` / `openRecordConfig()` | | As configurações. `openRecordConfig` = formulário + abas num editor só (o que a engrenagem do cadastro abre quando há os dois). |
| `getMode()` | `'list' \| 'form'` | |
| `getRecord()` / `getValues()` / `isNewRecord()` | | Registro aberto (objeto mutado), valores lidos agora, inclusão? |
| `getColumns()` / `getLayout()` / `getLinkedTabs(incluirOcultas?)` | | Configuração em uso. |
| `linkedTabs` | `LinkedTabs \| null` | Instância das abas (ex.: `tela.linkedTabs.reload('itens')`). |
| `store` | store | O store em uso. |
| `destroy()` | `void` | Desmonta tudo e limpa o container. |

`ctx` (último argumento dos callbacks): `{screen, record, isNew, mode, filters}`.

## Eventos (callbacks)
| Callback | Argumentos | Quando |
| --- | --- | --- |
| `onModeChange` | `('list' \| 'form', ctx)` | Troca entre listagem e cadastro. |
| `onRecordOpen` | `(record, ctx)` | Registro aberto (não dispara em `newRecord`). |
| `onRowSelect` | `(row \| null, ctx)` | Clique numa linha. |
| `onFiltersApply` | `(values)` | "Aplicar" nos filtros. |
| `onError` / `onSuccess` | `(message)` | Falhas e confirmações (salvar, excluir, carga). |

## React
- Props = opções. Funções (`loadList`, `saveRecord`, `renderHeader`...) são estáveis: arrow inline não recarrega nada.
- Objetos com funções dentro (`linkedTabs`, `lookups`, `filters`, `columns` com `format`) são **dados**: memoize-os (`useMemo`) para não redesenhar a cada render.
- `ref` expõe `{instance, reload, openRecord, newRecord, backToList, save, getRecord, getMode, getValues}`.

## CSS
- Raiz `.dk-crud-screen` (`data-mode="list|form"`, `--filters-open`); `.dk-crud-screen-filters`, `-main`, `-header`, `-title`, `-subtitle`, `-card`, `-toolbar`, `-list`, `-form`, `-record-header`, `-record-title`, `-panel`, `-linked`, `-pagination`.
- Variável: `--dk-crud-screen-filters-w` (largura da lateral, padrão 360px). Abaixo de 900px a lateral empilha.

## Armadilhas
- O registro aberto (`getRecord()`) é **mutado** pelo formulário (contrato do DynamicFields): campos de data viram texto `dd/mm/aaaa`.
- `loadSchema` roda uma vez por instância; para recarregar o esquema, crie outra instância.
- Só a configuração de **apresentação** é salva: tipo, opções e obrigatoriedade de origem vêm sempre do esquema. O usuário pode tornar um campo obrigatório, nunca o contrário.
- As abas de vínculo não aparecem em registro novo (o pai ainda não tem chave), salvo `showOnNew`.
- Sem `saveRecord` o cadastro é somente leitura: a faixa mantém navegação e Atualizar, sem Adicionar/Salvar.
- `store.get` que rejeita é tratado como "sem configuração"; `store.set` que rejeita mantém o editor aberto com a mensagem.
