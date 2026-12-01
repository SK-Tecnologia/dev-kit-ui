# Convenções de API

Regras que todo componente do `@sk-tecnologia/dev-kit-ui*` segue. Valem para o que já existe e para tudo que for portado daqui em diante.

## 1. Genérico antes de tudo

O core **não conhece domínio**: nada de Sankhya, ordem de serviço, ativo, técnico, `MTL_TELA`, `ApiService`, nome de coluna do ERP (`SEQUENCIA`, `CODMAP`, `DESCRICAO`…). O componente recebe dados prontos e devolve intenções por callback. Rede, endpoint e tradução do formato do ERP são do host — ou de um adaptador em `@sk-tecnologia/dev-kit-ui-sankhya`.

Quando a origem tinha uma regra de produto embutida (um botão `planoManutencao`, um mapa fixo de títulos, uma chave `linha.SEQUENCIA`), ela vira **configuração**: lista de botões extras, opção de texto, função `getRowKey`.

## 2. Tudo da API pública em inglês

Público = nome do componente, arquivo/pasta, métodos, opções, callbacks, campos dos objetos de entrada e de evento, valores de enum, typedefs, classes CSS, atributos `data-*` e exports auxiliares. Comentários, documentação e **textos exibidos ao usuário** continuam em português (estes últimos sempre sobrescrevíveis por opção).

Nomes privados (`_render`, variáveis locais) podem ficar como estão.

### Componentes e arquivos

| Antes | Depois |
| --- | --- |
| `Paginador` | `Pagination` |
| `FiltroColuna` | `ColumnFilter` |
| `FiltroLateral` | `FilterPanel` |
| `CamposDinamicos` | `DynamicFields` |
| `AgendaTecnicos` | `ResourceSchedule` |
| `TreeEstrutura` | `TreeStructure` |

Pasta e arquivo em kebab-case (`column-filter/column-filter.js`); componente React em PascalCase (`ColumnFilter.jsx`).

### Métodos

| Antes | Depois |
| --- | --- |
| `destruir()` | `destroy()` |
| `abrir()` / `fechar()` | `open()` / `close()` |
| `estaAberto()` | `isOpen()` |
| `iniciar()` | `init()` |
| `valores()` | `getValues()` |
| `limpar()` | `clear()` |
| `encontrarNo()` | `findNode()` |
| `ligarEm(x)` | `connect(x)` |
| `moverNo` / `moverBarra` / `moverCartao` | `moveNode` / `moveBar` / `moveCard` |

`mount(el)`, `render(...)` e `attachTo(...)` já estão em inglês e ficam.

### Opções e campos

Vocabulário comum — usar sempre o mesmo termo para a mesma ideia:

| Antes | Depois |
| --- | --- |
| `linhas` / `colunas` / `itens` | `rows` / `columns` / `items` |
| `titulo` / `subtitulo` / `rotulo` / `descricao` | `title` / `subtitle` / `label` / `description` |
| `iconSvg` / `cor` / `tipo` / `valor` / `opcoes` | `icon` / `color` / `type` / `value` / `options` |
| `dados` / `contexto` / `vazio` | `data` / `context` / `emptyText` |
| `codCampo` / `nomeCampo` | `field` |
| `campos` / `secoes` / `grupos` / `abas` | `fields` / `sections` / `groups` / `tabs` |
| `ordem` / `visivel` / `editavel` / `ordenavel` | `order` / `visible` / `editable` / `sortable` |
| `obrigatorio` / `somenteLeitura` / `arrastavel` | `required` / `readOnly` / `draggable` |
| `larguraPadrao` / `chaveArmazenamento` | `defaultWidth` / `storageKey` |
| `chaveLinha` / `linhaSelecionadaChave` | `getRowKey` / `selectedRowKey` |
| `valoresIniciais` / `estadoAtual` | `initialValues` / `currentState` |
| `pagina` / `tamanhoPagina` / `tamanhosPagina` / `total` | `page` / `pageSize` / `pageSizes` / `total` |
| `codMap` / `codMapPai` / `filhos` | `id` / `parentId` / `children` |

Chave padrão de linha/item é `id`.

### Callbacks

`on` + sujeito + verbo, no padrão React: `onRowSelect`, `onRowOpen`, `onCellEdit`, `onSort`, `onFilter`, `onSelectionChange`, `onColumnReorder`, `onPageChange`, `onApply`, `onClear`, `onClose`, `onSelect`, `onSearch`, `onNodeSelect`, `onNodeToggle`, `onNodeMove`, `onBarSelect`, `onBarMove`, `onCellClick`, `onCardSelect`, `onCardMove`, `onFieldChange`, `onLookupOpen`, `onDownload`, `onMenuItemClick`.

Funções que o host fornece para o componente **consultar** (não eventos) são verbos: `getRowKey`, `getNodes`, `load`, `save`, `search`, `validateTarget`.

### Enums

Minúsculos, em inglês: `'date' | 'datetime' | 'time'` (antes `DATA`, `DATA_HORA`, `HORA`); `'text' | 'number' | 'list' | 'date' | 'period' | 'lookup'`; `'success' | 'error' | 'warning' | 'info'`; `'danger' | 'warning' | 'info'`.

### CSS e atributos

Prefixo `dk-` + nome do componente em kebab: `.dk-column-filter-*`, `.dk-resource-schedule-*`. Atributos de delegação: `data-action`, `data-field`, `data-row`, `data-index`… As classes compartilhadas de `styles/base.css` (`dk-form-input`, `dk-form-label`, `dk-btn-cal`, `dk-input-cal-wrap`, `dk-scrollbar`, `dk-hidden`) e os tokens `--dk-*` são de todos e não mudam de nome por causa de um componente.

## 3. Ciclo de vida

- Componente que desenha num container: `new X(options)` + `mount(el)` (idempotente, re-mount no mesmo container não duplica listener) + `destroy()`.
- Modal/popover pendurado no `body`: `new X()` + `open(options)` + `close()` + `isOpen()` + `destroy()`.
- Controller sem UI: `new X(options)` + métodos + `connect(componente)`.
- Sem binding reativo: o host altera `.options` e chama `mount()` de novo.

## 4. React

Todo componente do core tem par no `@sk-tecnologia/dev-kit-ui-react` (mapa em `packages/react/src/cobertura.js`, cobrado por teste): componente React para o que desenha num container, hook (`useX`) para modal/popover/global/controller. Props com os mesmos nomes das opções do core.

## 5. Testes

Todo componente novo entra com teste unitário no core **e** no React, e com página no site de exemplos.
