# @sk-tecnologia/dev-kit-ui-sankhya

Adaptadores entre a plataforma **Sankhya** e o [`@sk-tecnologia/dev-kit-ui`](../core). O core não conhece ERP nenhum; este pacote é onde mora o que conhece: dicionário de dados, formato de abas e campos de tela, `ServiceProxy` e o formato das respostas dos controllers dos addons.

São **funções puras, sem dependência de runtime** (nem do core): o pacote funciona com bundler (ESM/CJS) e por `<script>` (IIFE que publica `window.DevKitUISankhya`), sem carregar nada além dele.

Referência completa: [`docs/api/sankhya-adapters.md`](../../docs/api/sankhya-adapters.md) (no pacote instalado: `node_modules/@sk-tecnologia/dev-kit-ui-sankhya/docs/sankhya-adapters.md`).

## O que tem

| Grupo | Funções |
| --- | --- |
| Motor de telas → componentes novos | `schemaFromRenderizarTela`, `schemaFromConfiguracao`, `linkedTabsFromConfiguracao` |
| Backend | `createServiceCaller` (fila de chamadas, `responseBody.body`, `Error(message)`), `toServiceError`, `unwrapResponse` |
| Dicionário e campos | `mapFieldType` / `FIELD_TYPES`, `mapDateType` / `fromDateType`, `toDynamicField`, `toFieldGroups`, `fromTelaLayout`, `descriptionFieldFor` |
| Layout e editor de abas | `toLayoutTabs` / `fromLayoutTabs`, `isFixedTab`, `toFieldLayoutEditorOptions`, `toSourceItem`, `toSourceField`, `fromCreateTabData`, `toLazySections` |
| Pesquisa e listas | `toSearchItems` / `fromSearchItems`, `toSearchModalOptions`, `toListOptions` / `fromListOptions` |
| Grade e filtros | `toGridColumns`, `toGridOptions`, `toColumnConfig` / `fromColumnConfig`, `toFilterPanelOptions`, `fromFilterValues` / `toFilterValues` |
| Ícones | `mapIonIcon` / `toIonIcon` (Ionicons ↔ lib), `TAB_ICONS`, `registerIcons`, `LEVEL_ICONS` / `mapLevelIcon` (ícone de nível da árvore) |
| localStorage | `createLocalStoreWithLegacy`, `migrateStorageKey`, `migrateGridWidths`, `migrateLegacyStorage` |

| Formato Sankhya | Formato do core |
| --- | --- |
| tipos do dicionário (`PESQUISA`, `LISTA`, `INTEIRO`, `FLOAT`, `DATA_HORA`, `CLOB`, `SIM_NAO`…) | `type: 'lookup' \| 'list' \| 'integer' \| 'decimal' \| 'datetime' \| 'textarea' \| 'boolean'…` |
| `RenderizarTelaResponse` | esquema `{fields, tabs}` do `loadSchema` do `CrudScreen` |
| `AbaVinculoConfiguracaoResponse[]` | abas do `LinkedTabs` (`linkedTabs.loadTabs`) |
| abas/campos de tela (`nomeCampo`, `ABA_<n>`) | `{tabs}` do `FieldLayoutEditor` (e volta, com `ABA_<timestamp>`) |
| item de pesquisa `{cod, desc, id_oculto}` | `{code, description, hiddenId}` |
| opção `{valor, descricao}` | `{value, label}` |
| ícone Ionicons (`cube-outline`) | ícone da lib (`box`) |
| ícone de nível `MMS_TRDNIV.ICONE` (`factory`, `fa-gear`…) | ícone sólido da lib `level-*` (`mapLevelIcon`) |

## Instalação

```bash
npm install @sk-tecnologia/dev-kit-ui @sk-tecnologia/dev-kit-ui-sankhya
```

Os pacotes estão no GitHub Packages: o projeto precisa de um `.npmrc` (modelo em [`.npmrc.example`](../../.npmrc.example)) e de `GITHUB_TOKEN` com `read:packages`.

## Uso (ESM)

```js
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui';
import {createServiceCaller, schemaFromRenderizarTela, linkedTabsFromConfiguracao, toSearchItems} from '@sk-tecnologia/dev-kit-ui-sankhya';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const api = createServiceCaller(serviceProxy, 'meu-addon@PedidoControllerSP');

new CrudScreen({
    title: 'Pedidos', storageKey: 'pedidos',
    columns: [{field: 'NUNOTA', label: 'Nota'}],
    loadList: ({page, pageSize, filters}) => api.request('listar', {page, pageSize, ...filters}),
    loadSchema: () => api.request('renderizarTela', {codigo: 'PEDIDO'}).then(schemaFromRenderizarTela),
    lookups: {CODPARC: {search: (t) => api.request('pesquisarParceiro', {termo: t}).then(toSearchItems)}},
    linkedTabs: {
        loadTabs: () => api.request('obterConfiguracaoAbasVinculo', {codigo: 'PEDIDO'}).then((abas) =>
            linkedTabsFromConfiguracao(abas, {
                handlers: (aba) => ({load: ({context}) => api.request('listarVinculo', {aba: aba.codigo, nunota: context.NUNOTA})})
            }))
    }
}).mount(document.getElementById('tela'));
```

`api.request(metodo, request)` é `api(metodo, {request})` — o envelope dos controllers dos addons. As chamadas saem **uma por vez** (o `ServiceProxy` rejeita `callService` concorrente na mesma tela), o retorno já é o `responseBody.body` e o erro chega como `Error` com a mensagem do servidor.

## Uso (`<script>`, addon Sankhya / CDN)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.js"></script>
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/sankhya/dev-kit-ui-sankhya.global.js"></script>
<script>
    var S = window.DevKitUISankhya;
    var api = S.createServiceCaller(serviceProxy, 'meu-addon@PedidoControllerSP');
    new CrudScreen({
        loadSchema: function () {
            return api.request('renderizarTela', {codigo: 'PEDIDO'}).then(S.schemaFromRenderizarTela);
        }
        /* ... */
    }).mount(document.getElementById('tela'));
</script>
```

Ou copie `node_modules/@sk-tecnologia/dev-kit-ui-sankhya/dist/dev-kit-ui-sankhya.global.js` para o addon. Carregado **depois** do `dev-kit-ui.global.js`, ele registra sozinho os ícones que faltam na lib para a galeria de abas (`TAB_ICONS`).

## Configurações salvas antes da lib

O `CrudScreen` persiste grade/formulário/abas num `store` (`get`/`set` async). Para reaproveitar o que uma tela antiga guardava em localStorage, use `createLocalStoreWithLegacy` — mesmas chaves do `createLocalStore` do core, com leitura (uma vez) da chave antiga:

```js
import {createLocalStoreWithLegacy, toColumnConfig} from '@sk-tecnologia/dev-kit-ui-sankhya';

const store = createLocalStoreWithLegacy('pedidos', {
    grid: {key: 'meu-addon-pedidos-colunas', transform: toColumnConfig}
});
new CrudScreen({store, /* ... */});
```

Sem legado nenhum, use direto o `createLocalStore('pedidos')` do core (é o padrão do `CrudScreen` com `storageKey`).

## Por que fora do core

O core precisa servir um projeto React sem Sankhya por trás. Um adaptador que só faz sentido se existir `MTL_TELACAMPO` do outro lado não é UI genérica. Este pacote depende do core (para o consumidor instalar as duas versões casadas); o core nunca depende dele.

## Desenvolvimento

```bash
npx vitest run --root packages/sankhya   # testes
npm run build -w packages/sankhya        # dist/ (ESM, CJS, IIFE, .d.ts)
```
