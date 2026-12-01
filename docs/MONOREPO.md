# Monorepo e o pacote de dicionário

Planejamento de duas coisas que andam juntas:

1. a **reestruturação** deste repositório em `dev-kit-ui`, com nomes em inglês e
   classes CSS padronizadas;
2. o **pacote novo** que vai renderizar campos automaticamente a partir do
   dicionário de dados, e que vive aqui dentro.

> Decisões tomadas em 2026-11-25: componentes **sem prefixo** (`DataGrid`,
> `Toast`), classes CSS com prefixo **`dui-`** em BEM, e a renomeação acontece
> **depois** de o catálogo estar inteiro portado.
>
> **O que foi feito de fato:** o repositório já é `dev-kit-ui` (pacotes
> `@sk-tecnologia/dev-kit-ui*`), os componentes perderam o prefixo `Sk`, os nomes em
> português viraram inglês (`Paginador` → `Pagination`, `FiltroColuna` →
> `ColumnFilter`, `FiltroLateral` → `FilterPanel`, `CamposDinamicos` →
> `DynamicFields`, `AgendaTecnicos` → `ResourceSchedule`, `TreeEstrutura` →
> `TreeStructure`), pastas e arquivos estão em kebab-case e **toda a API
> pública** (métodos, opções, callbacks, enums, ícones) foi traduzida. O prefixo
> CSS ficou **`dk-`** + nome do componente em kebab (`.dk-column-filter-*`), sem
> BEM, e os tokens continuam `--dk-*`; `packages/styles` não foi separado. As
> regras vigentes estão em [`CONVENCOES.md`](CONVENCOES.md) — onde este plano
> divergir delas, vale a convenção. O resto deste documento fica como registro
> do plano.

---

## 1. Para onde a estrutura vai

A referência de organização é o
[`chatscope/chat-ui-kit-react`](https://github.com/chatscope/chat-ui-kit-react):
uma pasta por componente, `index.js` de barril em cada uma, e o CSS num pacote
separado do JS.

**O nome de arquivo e de pasta é kebab-case**, como já é em `examples/src/paginas/`
(`data-grid.js`, `tooltip.js`) e em `packages/core/src/components/`
(`column-filter/column-filter.js`). Vale para tudo:
pasta, `.js`, `.css` e teste. O chatscope usa PascalCase aqui; divergimos de
propósito, porque o repositório já tem a outra convenção estabelecida e um
projeto com duas regras de nome de arquivo é pior que qualquer uma das duas.

```
dev-kit-ui/
├── packages/
│   ├── core/                    @sk-tecnologia/dev-kit-ui      — componentes vanilla
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── data-grid/
│   │   │   │   │   ├── data-grid.js
│   │   │   │   │   ├── data-grid.d.ts
│   │   │   │   │   └── index.js         ← barril
│   │   │   │   ├── tree/
│   │   │   │   │   ├── tree.js
│   │   │   │   │   ├── tree-drag-drop.js
│   │   │   │   │   ├── tree-structure.js
│   │   │   │   │   └── index.js
│   │   │   │   └── …
│   │   │   ├── internal/        dom.js, menu.js — peças compartilhadas
│   │   │   ├── icons/
│   │   │   └── index.js
│   │   └── test/
│   │       ├── data-grid.test.js
│   │       └── tree.test.js
│   │
│   ├── styles/                  @sk-tecnologia/dev-kit-ui-styles    — CSS, separado do JS
│   │   └── src/
│   │       ├── tokens.css
│   │       ├── base.css
│   │       ├── components/data-grid.css
│   │       └── themes/default.css
│   │
│   ├── react/                   @sk-tecnologia/dev-kit-ui-react     — wrappers
│   │
│   ├── sankhya/                 @sk-tecnologia/dev-kit-ui-sankhya   — o que conhece o ERP
│   │
│   └── data-dictionary/         @sk-tecnologia/dev-kit-ui-data-dictionary  ← o pacote novo
│
├── examples/                    site de exemplos (já existe)
└── docs/
```

As três convenções, para não restar dúvida:

| O quê | Convenção | Exemplo |
| --- | --- | --- |
| Pasta, arquivo, teste | kebab-case | `components/data-grid/data-grid.js` |
| Classe/função exportada | PascalCase | `export class DataGrid` |
| Classe CSS | kebab-case com `dk-` + componente (adotado; o plano era `dui-` em BEM) | `.dk-data-grid-cell` |

### Por que separar `@sk-tecnologia/dev-kit-ui-styles`

Hoje cada componente importa o próprio `.css`, e o Vite concatena. Funciona, mas
amarra: quem quer só o JS (para aplicar o próprio design system) leva o CSS
junto, e quem quer trocar o tema precisa sobrescrever regra a regra.

Separado, o consumidor escolhe:

```js
import {DataGrid} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui-styles/default.css';     // ou o tema próprio dele
```

É o que o chatscope faz, e é a razão de eles conseguirem publicar temas sem
mexer no pacote de componentes.

### Mapa de renomeação (proposta não adotada)

A coluna da esquerda é o nome **atual** do export no core. A da direita era uma
proposta de encurtar nomes que **não foi adotada** — o rename que aconteceu foi
o de português → inglês listado em [`CONVENCOES.md`](CONVENCOES.md). Do lado
React, o `CustomSelect` já é exposto como `<Select/>` e o `DatePicker` como
`<DateInput/>`.

| Nome atual | Proposta original |
| --- | --- |
| `Toast` | `Toast` |
| `Tooltip` | `Tooltip` |
| `ConfirmDialog` | `ConfirmDialog` |
| `Pagination` | `Pagination` |
| `InfoCard` | `InfoCard` |
| `CustomSelect` | `Select` |
| `DatePicker` | `DatePicker` |
| `SearchModal` | `SearchModal` |
| `DataGrid` | `DataGrid` |
| `ColumnFilter` | `ColumnFilter` |
| `FilterPanel` | `FilterPanel` |
| `GridColumnConfig` | `ColumnConfig` |
| `FileGallery` | `FileGallery` |
| `GridToolbar` | `GridToolbar` |
| `FormToolbar` | `FormToolbar` |
| `DynamicFields` | `DynamicFields` |
| `Tree` | `Tree` |
| `TreeStructure` | `TreeStructure` |
| `TreeResizer` | `Resizer` |
| `TreeDragDrop` | `TreeDragDrop` |
| `PlanningTimeline` | `Timeline` |
| `ResourceSchedule` | `Scheduler` |
| `MultiSelect` | `MultiSelect` (novo) |
| `ColorPicker` | `ColorPicker` (novo) |
| `FieldLayoutEditor` | `FieldLayoutEditor` (novo) |
| `LazySections` | `LazySections` (novo) |
| `DynamicPanel` | `DynamicPanel` (novo) |

Dentro do código, a API pública **foi** para o inglês (`options.linhas` →
`rows`, `onSelecionarLinha` → `onRowSelect`, `destruir()` → `destroy()`) — ver
[`CONVENCOES.md`](CONVENCOES.md). O comentário continua em
português: ele explica **por que** a decisão foi tomada, e o leitor é a equipe.

### Padrão de classe CSS (proposta não adotada)

> Adotado: prefixo `dk-` + nome do componente em kebab, sem BEM
> (`.dk-data-grid-*`, `.dk-column-filter-*`), e tokens `--dk-*`. A proposta
> abaixo fica como registro.

BEM com prefixo `dui-`, uma raiz por componente:

```css
.dui-data-grid                      /* bloco */
.dui-data-grid__header              /* elemento */
.dui-data-grid__cell
.dui-data-grid__cell--editable      /* modificador */
.dui-data-grid--simple
```

Regra: **o nome do bloco é o nome do componente em kebab-case**. Nada de
`.dk-tree-linha--selecionada` (que mistura português e inglês) nem
`.vinculos-grid-th` (que é o nome da tela de origem).

Tokens seguem o mesmo prefixo: `--dui-brand`, `--dui-radius`. Os `--dk-*` ficam
como alias por uma versão, do mesmo jeito que os `--mms-*` ficaram.

### Como a migração não quebra o addon

O addon consome o bundle IIFE e hoje chama `window.SkToast.success(...)`.
Decisão tomada no rename para `dev-kit-ui`: o prefixo `Sk` saiu dos componentes
(`SkToast` → `Toast`) e das classes/variáveis CSS (`.sk-*`/`--sk-*` →
`.dk-*`/`--dk-*`), **sem apelidos** para os nomes antigos. Como a API também
foi traduzida, cada tela atualiza nos controllers, no mesmo commit em que troca
os `<script>`, os nomes de global **e** de método/opção (`Tooltip.iniciar()` →
`Tooltip.init()`, `ConfirmDialog.show()` → `open()`, `linhas` → `rows`) — ver
[`MIGRACAO.md`](MIGRACAO.md):

```js
// global.js
window.DevKitUI = {Toast, DataGrid, …, icons: {iconSvg, ICONS, registerIcon, renderIcons}};
window.Toast = Toast;
window.DataGrid = DataGrid;
```

Assim o `git revert` continua sendo de um arquivo de launcher, que é a regra que
[`MIGRACAO.md`](MIGRACAO.md) estabeleceu.

---

## 2. `@sk-tecnologia/dev-kit-ui-data-dictionary`

### O problema

Hoje, para pôr uma tabela na tela, alguém escreve à mão: as colunas do
`DataGrid`, os campos do `DynamicFields`, as seções do `FilterPanel`, o formato
de cada célula e as opções de cada lista. Tudo isso **já existe** no dicionário
de dados do Sankhya — `MTL_TELA`, `MTL_TELAABA`, `MTL_TELACAMPO` e os XML de
`datadictionary/`.

O pacote fecha essa lacuna: **dicionário entra, componente configurado sai.**

```js
import {DictionaryForm, DictionaryGrid} from '@sk-tecnologia/dev-kit-ui-data-dictionary';

// Em vez de declarar 40 colunas à mão:
const grid = new DictionaryGrid({
    entity: 'MMS_ORDEMSERVICO',
    source: apiDicionario,
    onRowOpen: (row) => abrirFormulario(row)
});
grid.mount(el);
```

### A fronteira, que é o ponto delicado

O `@sk-tecnologia/dev-kit-ui` **não pode** saber o que é `MTL_TELACAMPO`. Essa é a
decisão §7 de [`ARQUITETURA.md`](ARQUITETURA.md), e é o que permite o core
servir um app React sem ERP nenhum atrás.

Então o pacote novo é um **tradutor**, não um componente:

```
dicionário (MTL_TELACAMPO)
        │
        ▼
  @sk-tecnologia/dev-kit-ui-data-dictionary      ← conhece o ERP
        │  traduz para options
        ▼
  @sk-tecnologia/dev-kit-ui                 ← não conhece nada
```

Ele depende do core. O core **nunca** depende dele.

### O que ele traduz

| Dicionário | Vira | Componente |
| --- | --- | --- |
| `MTL_TELACAMPO.DATATYPE` (`PESQUISA`, `INTEIRO`, `LISTA`…) | `type` do campo (`'lookup'`, `'integer'`, `'list'`…) | `DynamicFields` |
| `MTL_TELACAMPO.ORDEM` / `VISIVEL` | `order` / `visible` da coluna | `DataGrid` |
| `MTL_TELA` / `MTL_TELAABA` / `MTL_TELACAMPO` | `layout: {tabs: [{id, title, fields}]}` | `DynamicPanel`, `FieldLayoutEditor` |
| `<field dataType="LISTA">` + `<expression>` | `options: [{value, label}]` | `DynamicFields` |
| `PESQUISA` + a entidade alvo | `lookupFields` + `onLookupOpen` → `SearchModal` com itens `{code, description}` | `DynamicFields`, `SearchModal` |
| `OBRIGATORIO` | `required` | `DynamicFields` |
| `DECIMAL` + casas | `format` da coluna | `DataGrid` |
| `<filters>` do XML | `sections` do painel | `FilterPanel` |
| `SEQUENCIA` / `codMap` como chave | `getRowKey` / `{id, parentId}` | `DataGrid`, `TreeStructure` |

### Módulos

```
packages/data-dictionary/src/
├── schema/
│   ├── parse-dictionary.js    XML de datadictionary/ → modelo normalizado
│   ├── parse-screen.js        MTL_TELA/ABA/CAMPO     → mesmo modelo
│   └── types.d.ts             o modelo normalizado, uma definição só
├── adapters/
│   ├── to-grid-columns.js     modelo → options do DataGrid
│   ├── to-field-groups.js     modelo → options do DynamicFields
│   ├── to-filter-sections.js  modelo → options do FilterPanel
│   └── to-formatter.js        DATATYPE → função formatar
├── components/
│   ├── dictionary-grid/       DataGrid + carregamento + config de coluna
│   ├── dictionary-form/       DynamicFields + navegação + salvar
│   └── dictionary-screen/     os dois, no layout grade↔formulário
├── data/
│   └── DictionarySource.js    interface de busca (REST, mock, cache)
└── index.js
```

**A peça central é `schema/types.d.ts`.** O modelo normalizado é o contrato: os
dois parsers escrevem nele, e todos os adapters leem dele. Com isso, trocar a
origem (XML hoje, endpoint amanhã) não toca em adapter nenhum.

```js
/** @typedef {Object} DictionaryField */
// { name, label, type, required, readOnly, order, visible,
//   options?, lookup?: {entity, keyField, labelField}, decimals? }
```

### Ordem de construção

| Fase | Entrega | Depende de |
| --- | --- | --- |
| 0 | `schema/types.d.ts` + `parse-dictionary` (XML) com testes | — |
| 1 | `to-grid-columns` + `DictionaryGrid` | `DataGrid` ✅ |
| 2 | `to-field-groups` + `DictionaryForm` | `DynamicFields` ✅, `FormToolbar` ✅ |
| 3 | `to-filter-sections` | `FilterPanel` ✅ |
| 4 | `parse-screen` (MTL_TELA) + `dictionary-source` REST | fase 0 |
| 5 | `DictionaryScreen` — a tela inteira | fases 1 a 4 |

As fases 1 a 3 só dependem de componentes **que já estão prontos**. Dá para
começar assim que a renomeação assentar.

### Duas armadilhas conhecidas

1. **Não deixar o pacote virar o motor de tela do ERP.** O motor já existe e é
   genérico: o `PainelDinamico` do addon virou o `DynamicPanel` do core (modos
   `'tabs'`/`'sections'`, estado da aba ativa na instância), que recebe um
   `layout` pronto. Este pacote é **tradução**, não orquestração: ele produz o
   `layout`; se uma função dele precisar saber em que aba o usuário está, ela
   está no lugar errado.

2. **O lookup é assíncrono e o dicionário não.** Um campo `PESQUISA` sabe qual
   entidade consultar, mas quem consulta é o host. O adapter devolve a
   *configuração* do lookup; quem responde ao `onLookupOpen` (ou à `search` do
   `FilterPanel`) é o `DictionarySource`, injetado. Sem essa separação, o pacote precisaria de um cliente HTTP — e aí
   ele deixa de ser testável sem rede, que é o problema que o `FileGallery`
   deliberadamente evitou.

---

## 3. Sequência

```
┌─ feito ──────────────────────────────────────────┐
│ Ondas 0–4: os 18 genéricos no core               │
│ Onda 5: PainelDinamico, ScreenConfig,            │
│  VinculoConfig e VinculoGenerico generalizados   │
│  no core (DynamicPanel, FieldLayoutEditor,       │
│  LazySections) + MultiSelect e ColorPicker       │
│ Rename para dev-kit-ui                           │
│ · pacotes @sk-tecnologia/dev-kit-ui*, sem prefixo Sk          │
│ · API pública em inglês (CONVENCOES.md)          │
│ · arquivos e pastas em kebab-case                │
│ · classes .dk-<componente>-*                     │
│ Site de exemplos, ~1.300 testes                  │
└──────────────────────────────────────────────────┘
          │
          ▼  próximo
┌──────────────────────────────────────────────────┐
│ @sk-tecnologia/dev-kit-ui-sankhya: adaptadores do formato do   │
│ ERP (codMap, tipos do dicionário, {cod, desc},   │
│ SEQUENCIA) + NivelIcones                         │
└──────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────┐
│ @sk-tecnologia/dev-kit-ui-data-dictionary, fases 0 a 5         │
└──────────────────────────────────────────────────┘
```

Não entraram (e podem nunca entrar): `packages/styles` separado, classes `dui-`
em BEM e o encurtamento de nomes do mapa acima.

A renomeação veio **antes** do pacote de dicionário de propósito: ele vai nascer
já consumindo a API nova, em vez de nascer com os nomes antigos e ser renomeado
junto duas semanas depois.
