# Adaptadores Sankhya

> Funções puras que traduzem o formato da plataforma Sankhya (dicionário de dados, abas e campos de tela, `ServiceProxy` e respostas dos controllers dos addons) para as opções dos componentes do core — [CrudScreen](crud-screen.md), [LinkedTabs](linked-tabs.md), [DynamicPanel](dynamic-panel.md), [FieldLayoutEditor](field-layout-editor.md), [DataGrid](data-grid.md), [FilterPanel](filter-panel.md), [SearchModal](search-modal.md) — e de volta.

**Pacote:** `@sk-tecnologia/dev-kit-ui-sankhya` · **React:** — (funções puras; use direto) · **Global (addon/CDN):** `window.DevKitUISankhya`

## Quando usar
- Tela de addon Sankhya que monta um `CrudScreen` a partir de `renderizarTela` e das abas de vínculo configuradas.
- Chamar o backend do addon pelo `ServiceProxy` sem erro de chamada concorrente e com mensagem de erro de verdade.
- Migrar uma tela que usava os componentes `Sk*` do addon: converte opções em português (`colunas`, `secoes`, `onAplicar`…) e valores antigos (`{cod, desc}`, `<campo>Inicio`, `{valor, descricao}`).
- **Não use** em projeto sem Sankhya por trás: o core já recebe os dados no formato genérico.

## Uso rápido
### ESM
```js
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui';
import {
    createServiceCaller, schemaFromRenderizarTela, linkedTabsFromConfiguracao, toSearchItems, TAB_ICONS
} from '@sk-tecnologia/dev-kit-ui-sankhya';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const api = createServiceCaller(serviceProxy, 'meu-addon@PedidoControllerSP');

new CrudScreen({
    title: 'Pedidos', storageKey: 'pedidos',
    columns: [{field: 'NUNOTA', label: 'Nota'}, {field: 'CODPARC', label: 'Parceiro'}],
    loadList: ({page, pageSize, filters}) => api.request('listar', {page, pageSize, ...filters}),
    loadSchema: () => api.request('renderizarTela', {codigo: 'PEDIDO'}).then(schemaFromRenderizarTela),
    saveRecord: (data) => api.request('salvar', data, {ignorePopUpErrorMsgs: true}),
    lookups: {CODPARC: {search: (t) => api.request('pesquisarParceiro', {termo: t}).then(toSearchItems)}},
    linkedTabs: {
        loadTabs: () => api.request('obterConfiguracaoAbasVinculo', {codigo: 'PEDIDO'})
            .then((abas) => linkedTabsFromConfiguracao(abas, {
                handlers: (aba) => ({
                    load: ({context}) => api.request('listarVinculo', {aba: aba.codigo, nunota: context.NUNOTA}),
                    save: (row, {context}) => api.request('salvarVinculo', {aba: aba.codigo, nunota: context.NUNOTA, row})
                })
            })),
        editor: {tabIcons: TAB_ICONS}
    }
}).mount(document.getElementById('tela'));
```
### React
Não há wrapper: são funções puras. Use-as nas props do `<CrudScreen/>` de `@sk-tecnologia/dev-kit-ui-react` exatamente como no ESM.
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.js"></script>
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/sankhya/dev-kit-ui-sankhya.global.js"></script>
<script>
    var S = window.DevKitUISankhya;
    var api = S.createServiceCaller(serviceProxy, 'meu-addon@PedidoControllerSP');
    new CrudScreen({
        loadSchema: function () { return api.request('renderizarTela', {codigo: 'PEDIDO'}).then(S.schemaFromRenderizarTela); }
        /* ... */
    }).mount(document.getElementById('tela'));
</script>
```
Carregado depois do `dev-kit-ui.global.js`, o bundle registra sozinho os ícones de `ICON_GLYPHS` no `window.DevKitUI.icons`.

## Opções
Não é componente: cada função recebe o dado de origem e, quando faz sentido, um `opts`. As opções comuns:

| Opção | Tipo | Padrão | Onde | Descrição |
| --- | --- | --- | --- | --- |
| `forceDatetime` | `string[]` | — | `mapFieldType`, `toDynamicField`, `schemaFrom*`, `linkedTabsFromConfiguracao` | Campos `DATA` no dicionário que carregam hora: viram `'datetime'`. |
| `booleanFields` | `string[]` | — | idem | Campos S/N que viram `'boolean'` (checkbox gravando `'S'`/`'N'`). |
| `descriptionField` | `(field) => string \| null` | `descriptionFieldFor` (`CODxxx` → `DESCRxxx`) | `schemaFrom*`, `linkedTabsFromConfiguracao` | Onde mora a descrição de um campo `lookup`. `null` = padrão do core (`<campo>Description`). |
| `keepSource` | `boolean` | `true` | `schemaFrom*`, `linkedTabsFromConfiguracao` | `false` não grava `_source` (objeto cru) em campos e abas. |
| `handlers` | `(aba) => Object` | — | `linkedTabsFromConfiguracao` | O que entra em cada aba: `load`, `save`, `remove`, `newRow`, `render`… |
| `isFixed` | `(aba) => boolean` | `isFixedTab` | `toLayoutTabs`, `toFieldLayoutEditorOptions` | Aba que o editor não deixa excluir (`removable: false`). |
| `fieldKey` | `'nomeCampo' \| 'codCampo'` | detectado pelo `_source` | `fromLayoutTabs` | Chave dos campos novos ao gravar. |
| `now` | `() => number` | `Date.now` | `fromLayoutTabs` | Relógio do código `ABA_<timestamp>` (testes). |
| `legacyValues` | `boolean` | `true` | `toFilterPanelOptions` | `onAplicar` recebe `<campo>Inicio/Fim/_DESC`. |
| `html` | `string[]` | — | `toGridColumns`, `toGridOptions` | Colunas cujo `formatar` devolve HTML (`html: true`). |
| `callOptions` | `Object` | — | `createServiceCaller` | 3º argumento padrão do `callService` (ex.: `{ignorePopUpErrorMsgs: true}`). |
| `errorMessage` | `string` | `'Falha na comunicação com o servidor.'` | `createServiceCaller`, `toServiceError` | Mensagem quando o servidor não manda nenhuma. |
| `unwrap` | `(response) => *` | `unwrapResponse` | `createServiceCaller` | Como extrair o corpo da resposta. |

### Mapeamento de tipos (`FIELD_TYPES`)
| Dicionário | `type` do core |
| --- | --- |
| `PESQUISA` (ou `pesquisa: true`) | `'lookup'` |
| `LISTA` | `'list'` |
| `DATA` / `DATA_HORA` / `HORA` | `'date'` / `'datetime'` / `'time'` |
| `INTEIRO` | `'integer'` |
| `FLOAT` / `DECIMAL` / `NUMERO` | `'decimal'` |
| `CLOB` / `CAIXA_TEXTO` | `'textarea'` |
| `SIM_NAO` / `CHECKBOX` / `BOOLEANO` / `BOOLEAN` | `'boolean'` (`trueValue: 'S'`, `falseValue: 'N'`) |
| `TEXTO` / `STRING` / desconhecido | `'text'` |

## Métodos
### Esquema de tela → componentes novos do core
O formato `abas`/`campos` (`nomeCampo`, `ABA_<número>`) é o mesmo das antigas `MTL_TELA*`; hoje ele vem do dicionário (`CamposDinamicosControllerSP`) e da `MTL_TELACONFIG` (ver [backend Sankhya](../BACKEND-SANKHYA.md)).

| Função | Descrição |
| --- | --- |
| `schemaFromRenderizarTela(resp, opts?)` | `RenderizarTelaResponse` (ou o array `abas`) → esquema `{fields, tabs}` do `loadSchema` do CrudScreen. Campo: `{field, label, type, required, readOnly, options?, group, order, visible, tab, defaultValue?, descriptionField?}`; aba: `{id, title, icon?, order, display (tipoExibicao), removable}`. |
| `schemaFromConfiguracao(abas, opts?)` | Abas da configuração de tela (`CampoConfiguracaoResponse`: `protegido` → `readOnly`, `visivel` → `visible`, valor padrão `FIXO`) → o mesmo esquema. Sem `tipo` na origem, o campo sai `'text'`. |
| `linkedTabsFromConfiguracao(abas, opts?)` | `AbaVinculoConfiguracaoResponse[]` → abas do LinkedTabs: `{id, title, icon, visible (ativo), order, readOnly (somenteLeitura), removable (origem ≠ FIXA), fields, _source}`. `temCampos: false` sai sem `fields`. |
| `createServiceCaller(serviceProxy, serviceName?, opts?)` | Devolve `call(method, body?, callOptions?) → Promise<body>` e `call.request(method, request?, callOptions?)` (= `call(method, {request})`). Serializa as chamadas por `ServiceProxy`, devolve `responseBody.body` (ou `{}`), rejeita com `Error(message)` (+ `code`, `response`). |
| `toServiceError(e, fallback?)` | Qualquer rejeição/resposta de erro do ServiceProxy → `Error`. |
| `unwrapResponse(r)` | `responseBody.body` (vazio → `{}`). |

### Dicionário e campos
| Função | Descrição |
| --- | --- |
| `mapDateType(tipo)` / `fromDateType(type)` | `'DATA' \| 'DATA_HORA' \| 'HORA'` ↔ `'date' \| 'datetime' \| 'time'`. Desconhecido avisa e vira `'date'`. |
| `mapFieldType(campo, opts?)` | Campo do dicionário → `type` (tabela acima). |
| `toDynamicField(campo, opts?)` | Campo do dicionário → DynamicField (+ `order`, `visible`, `group`, `defaultValue`, `_source`). |
| `toFieldGroups(grupos, opts?)` | `[{titulo, campos}]` → `groups` `[{title, fields}]`. |
| `fromTelaLayout(tela, opts?)` | `renderizarTela` → `{layout: {tabs}, fieldsByName}` para o DynamicPanel (sem fusão com layout salvo). |
| `descriptionFieldFor(field)` | `CODxxx` → `DESCRxxx`; outros → `null`. |

### Layout de tela e abas (FieldLayoutEditor)
| Função | Descrição |
| --- | --- |
| `isFixedTab(aba)` | Vínculo: `origem === 'FIXA'`; aba de tela: código que não é `ABA_<número>`. |
| `toLayoutTabs(abas, opts?)` | Abas de tela (`nomeCampo`) ou de vínculo (`codCampo`) → `{tabs}` com `removable`, `hasFields`, ícone traduzido e `_source`. |
| `fromLayoutTabs(layout, opts?)` | Caminho de volta: remescla `_source`, mantém `nomeCampo`/`codCampo`, aba `new-tab-*` → `ABA_<timestamp + índice>`, ícone → Ionicons. |
| `toFieldLayoutEditorOptions(o, opts?)` | Opções do modal antigo (`carregar`, `salvar`, `pesquisarTabelas`, `listarCamposTabela`, `criarAba`, `colChavePadrao`, `permiteSemTabela`) → `FieldLayoutEditor.open`. |
| `toSourceItem(t)` / `toSourceField(c)` / `fromCreateTabData(d)` | Tabela `{codigo, descricao}` → `{id, label, description}`; campo → `{field, label}`; `onCreateTab` → `{titulo, tabela, colChave, icone}`. |
| `toLazySection(aba, opts?)` / `toLazySections(abas, opts?)` / `toLazyColumns(campos)` | Abas genéricas → LazySections (só ativas, por ordem); campos → colunas visíveis. |

### Pesquisa, listas, grade, filtros, toolbar
| Função | Descrição |
| --- | --- |
| `toSearchItems(corpoOuLista)` / `fromSearchItem(s)` | `{itens}` / `{cod, desc, id_oculto}` / `{codigo, descricao}` ↔ `{code, description, hiddenId}`. `valores` (campos extras do registro) vira `values` (pesquisa em cartões). |
| `toSearchFields(corpoOuLista)` | Resposta de `camposPesquisa` (`{tabelaAlvo, campos: [{nome, descricao, tipo, opcoes?, apresentacao?}]}`) → `SearchModalField[]` (`{field, label, type, options?, visible?}`). Campo com opções vira `list`; `apresentacao` vira `visible` (só os de apresentação entram no padrão inicial). |
| `createLookupSource({call, table, field, targetTable?, cards?, title?, methods?})` | Definição pronta para `lookups[field]`: `search` (lupa e autocomplete; manda `campos`/`limite`), `loadSearchFields` (cartões; uma chamada, em cache) e `searchStoreKey` (`'<targetTable>'` ou `'<table>.<field>'`: chave curta e sem `:`, como a `MTL_TELACONFIG` exige). Ver "Pesquisa com campos da tabela vinculada". |
| `toSearchModalOptions(o)` | `{itens, onSelect(cod, desc, idOculto, ctx), onSearch}` → `SearchModal.open`. |
| `toListOptions` / `fromListOptions` / `mapToListOptions` | `{valor, descricao}` ↔ `{value, label}`; `{valor: descricao}` → opções. |
| `toMenuItems(botoes)` | `[{id, descricao}]` → `menuItems` (preserva o original). |
| `rowKey(coluna)` | `getRowKey` por nome de coluna (`rowKey('SEQUENCIA')`). |
| `toGridColumns` / `fromGridColumns` / `toGridOptions` | Colunas/opções da grade antiga (`codCampo`, `ordem`, `chaveLinha`…) ↔ DataGrid. |
| `toColumnConfig` / `fromColumnConfig` | `{colunas, colunasPadrao, mostrarSomenteSelecionadas}` ↔ `{columns, defaultColumns, showOnlySelected}` (chave `'grid'` do store do CrudScreen). |
| `mapFilterType` / `toFilterSections` / `toFilterPanelOptions` | Filtro lateral antigo → FilterPanel. |
| `fromFilterValues` / `toFilterValues` | `<campo>Start/End/Description` ↔ `<campo>Inicio/Fim/_DESC`. |
| `TOOLBAR_ACTIONS` / `toFormToolbarActions` / `toFormToolbarState` | Ações e estado da toolbar antiga → FormToolbar. |
| `toPaginationOptions(o)` | `{pagina, tamanhoPagina, total, tamanhos, onMudarPagina}` → Pagination. |

### Ícones
| Função / constante | Descrição |
| --- | --- |
| `mapIonIcon(nome)` / `toIonIcon(nome)` | Ionicons (`'cube-outline'`) ↔ nome da lib (`'box'`). Desconhecido passa igual (com `window.DevKitUI` carregado, avisa quando a lib não desenha). |
| `ION_TO_DK` | O mapa completo. |
| `TAB_ICONS` | Galeria de ícones de aba (20) já no nome da lib — `linkedTabs.editor.tabIcons`. |
| `LEVEL_ICONS` / `mapLevelIcon(code)` | Catálogo de ícones de nível da árvore (`{code, label, icon}`: `factory`, `list`, `cube`, `construct`, `settings`) e a tradução do código gravado (`MMS_TRDNIV.ICONE`, inclusive os legados Ionicons/Font Awesome) para o nome da lib (`level-<code>`, o SVG sólido original), pronto para `TreeNode.icon`. Desconhecido ou vazio → `'level-factory'`. Substitui o `NivelIcones.js` do addon. |
| `ICON_GLYPHS` / `registerIcons(registry?)` | Glifos que faltam na lib; registra sem sobrescrever (`registerIcons(icons)` do core ou, sem argumento, `window.DevKitUI.icons`). Devolve os nomes registrados. |

### localStorage
| Função | Descrição |
| --- | --- |
| `createLocalStoreWithLegacy(namespace, legacyKeys?, opts?)` | Mesmo formato e chaves do `createLocalStore` do core (`dk-<namespace>:<chave>`); se a chave nova não existe, lê a antiga (`legacyKeys[chave]`: string ou `{key, transform}`), converte e grava no formato novo. |
| `migrateStorageKey(antiga, nova, storage?)` | Copia se a nova não existe; nunca apaga a antiga. |
| `migrateGridWidths(storageKey, legacyPrefix, storage?)` | Larguras de coluna antigas → `dk-data-grid-col-widths-<storageKey>` (`GRID_WIDTHS_PREFIX`). |
| `migrateLegacyStorage({gridPrefixes?, keys?, storage?})` | Varre tudo uma vez; devolve as chaves novas gravadas. |

## Eventos (callbacks)
Não emite eventos. As funções que recebem callbacks antigos (`onSelect`, `onAplicar`, `onMudarPagina`, `carregar`…) devolvem os callbacks do core já adaptados.

## React
Sem wrapper: importe as funções e use nas props dos componentes de `@sk-tecnologia/dev-kit-ui-react`. O `createServiceCaller` deve ser criado uma vez por tela (ex.: `useMemo`), não a cada render.

## CSS
Nenhum. O pacote não tem estilo próprio.

## Acessibilidade e teclado
Não se aplica (sem UI).

## Armadilhas
- **Uma chamada por vez:** o `ServiceProxy` rejeita `callService` concorrente na mesma tela. Use um `createServiceCaller` (a fila é por `ServiceProxy`, compartilhada entre callers) em vez de chamar `serviceProxy.callService` direto em paralelo.
- `createServiceCaller` **rejeita**, nunca lança: `throw` dentro de callback do `$q` abre o popup nativo de erro do Sankhya além do toast.
- `schemaFromConfiguracao` não conhece o tipo (`CampoConfiguracaoResponse` não tem `tipo`): para o formulário, o esquema vem de `renderizarTela`; a configuração é catálogo do editor.
- `_source` guarda o objeto cru; é ele que `fromLayoutTabs` usa para não perder `tipoExibicao`, `origem`, `tabela`, `largura`. Não remova `_source` (nem passe `keepSource: false`) se for gravar de volta.
- Ids de aba saem como **texto** (`String(codigo)`).
- `createLocalStoreWithLegacy` nunca apaga a chave antiga; a nova vence assim que existir.

## Pesquisa com campos da tabela vinculada (`createLookupSource`)

```js
var campos = DevKitUISankhya.createServiceCaller(ServiceProxy, 'meu-addon@CamposDinamicosControllerSP');
var prefs = DevKitUISankhya.createServiceCaller(ServiceProxy, 'meu-addon@PreferenciaTelaControllerSP');

new CrudScreen({
    // ...
    lookups: {
        CODEMP: DevKitUISankhya.createLookupSource({call: campos, table: 'TGFCAB', field: 'CODEMP', targetTable: 'TSIEMP'})
    },
    // escolha dos campos da pesquisa igual em todas as telas (por tabela vinculada)
    searchStore: DevKitUISankhya.createServerStore({call: prefs, screen: 'DK_PESQUISA'})
});
```

O campo ganha autocomplete na descrição, a lupa abre em cartões com até 8 campos da tabela vinculada e a engrenagem grava a escolha. Contrato do backend (`call.request`):

| Método | Request | Response |
| --- | --- | --- |
| `pesquisar` | `{tabela, campo, termo, campos?, limite?}` | `{itens: [{codigo, descricao, idOculto?, valores?: {CAMPO: valor}}]}` — `valores` só dos `campos` pedidos. |
| `camposPesquisa` | `{tabela, campo}` | `{tabelaAlvo, campos: [{nome, descricao, tipo, opcoes?: [{valor, descricao}], apresentacao?: 'S'\|'N'}]}` |

A tabela vinculada é resolvida no servidor pela ligação do dicionário (TDDLGC → chave primária da tabela alvo). O servidor valida `campos` contra o TDDCAM da tabela alvo antes de montar o SELECT.

**Antes de o addon ter `camposPesquisa`**, use `cards: false`: sem ele, a lupa abre em cartões sem campos (a falha de `camposPesquisa` vira lista vazia, com erro no console).

## Preferências no servidor (`createServerStore`)

Store do [CrudScreen](crud-screen.md) (`options.store`) que grava as configurações da tela (colunas, layout do formulário, abas de vínculo) **por usuário no banco**, com a mesma interface do `createLocalStore` do core.

```js
const call = DevKitUISankhya.createServiceCaller(ServiceProxy, 'meu-addon@PreferenciaTelaControllerSP');
new CrudScreen({
    ...,
    store: DevKitUISankhya.createServerStore({
        call,
        screen: 'MMS_ApontamentoOs',
        fallback: DevKitUI.schema.createLocalStore('mms-apontamentoos')   // migra o que estava no navegador
    })
});
```

| Método | Descrição |
| --- | --- |
| `get(key)` | Lê do cache (uma chamada `obterPreferencias` por instância). Sem valor no servidor e com valor no `fallback`: devolve o local e o envia ao servidor. JSON inválido vira `null`. |
| `set(key, value, {scope?})` | `salvarPreferencia` com `escopo: 'U'` (padrão) ou `'G'` (`scope: 'global'`, padrão de todos os usuários; o backend exige permissão). |
| `remove(key, {scope?})` | `restaurarPreferencia` ("Restaurar padrão"). |
| `canShare()` | `podeGlobal` do servidor: o `CrudScreen` usa para habilitar "Mostrar apenas as colunas selecionadas para os demais usuários". |
| `origin(key)` | `'U'`, `'G'` ou `null`: de onde veio o valor. |
| `reload()` | Descarta o cache. |

Contrato do backend (envelope `{request}`): `obterPreferencias({tela})` → `{valores: {chave: json}, origem: {chave: 'U'|'G'}, podeGlobal}`; `salvarPreferencia({tela, chave, valor, escopo})`; `restaurarPreferencia({tela, chave, escopo})`. Os nomes dos métodos mudam com `methods: {load, save, restore}`. Referência de implementação: `PreferenciaTelaService` + tabela `MTL_TELACONFIG` do addon de manutenção.
