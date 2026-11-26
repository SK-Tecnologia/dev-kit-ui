# Monorepo e o pacote de dicionário

Planejamento de duas coisas que andam juntas:

1. a **reestruturação** deste repositório em `dev-ui-kit`, com nomes em inglês e
   classes CSS padronizadas;
2. o **pacote novo** que vai renderizar campos automaticamente a partir do
   dicionário de dados, e que vive aqui dentro.

> Decisões já tomadas (2026-11-25): componentes **sem prefixo** (`DataGrid`,
> `Toast`), classes CSS com prefixo **`dui-`** em BEM, e a renomeação acontece
> **depois** de o catálogo estar inteiro portado.

---

## 1. Para onde a estrutura vai

A referência de organização é o
[`chatscope/chat-ui-kit-react`](https://github.com/chatscope/chat-ui-kit-react):
uma pasta por componente, `index.js` de barril em cada uma, e o CSS num pacote
separado do JS.

**O nome de arquivo e de pasta é kebab-case**, como já é em `examples/src/paginas/`
hoje (`sk-data-grid.js`, `sk-tooltip.js`) — só perdendo o `sk-`. Vale para tudo:
pasta, `.js`, `.css` e teste. O chatscope usa PascalCase aqui; divergimos de
propósito, porque o repositório já tem a outra convenção estabelecida e um
projeto com duas regras de nome de arquivo é pior que qualquer uma das duas.

```
dev-ui-kit/
├── packages/
│   ├── core/                    @dev-ui-kit/core      — componentes vanilla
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
│   ├── styles/                  @dev-ui-kit/styles    — CSS, separado do JS
│   │   └── src/
│   │       ├── tokens.css
│   │       ├── base.css
│   │       ├── components/data-grid.css
│   │       └── themes/default.css
│   │
│   ├── react/                   @dev-ui-kit/react     — wrappers
│   │
│   ├── sankhya/                 @dev-ui-kit/sankhya   — o que conhece o ERP
│   │
│   └── data-dictionary/         @dev-ui-kit/data-dictionary  ← o pacote novo
│
├── examples/                    site de exemplos (já existe)
└── docs/
```

As três convenções, para não restar dúvida:

| O quê | Convenção | Exemplo |
| --- | --- | --- |
| Pasta, arquivo, teste | kebab-case | `components/data-grid/data-grid.js` |
| Classe/função exportada | PascalCase | `export class DataGrid` |
| Classe CSS | kebab-case com `dui-`, em BEM | `.dui-data-grid__cell` |

### Por que separar `@dev-ui-kit/styles`

Hoje cada componente importa o próprio `.css`, e o Vite concatena. Funciona, mas
amarra: quem quer só o JS (para aplicar o próprio design system) leva o CSS
junto, e quem quer trocar o tema precisa sobrescrever regra a regra.

Separado, o consumidor escolhe:

```js
import {DataGrid} from '@dev-ui-kit/core';
import '@dev-ui-kit/styles/default.css';     // ou o tema próprio dele
```

É o que o chatscope faz, e é a razão de eles conseguirem publicar temas sem
mexer no pacote de componentes.

### Mapa de renomeação

| Hoje | Depois |
| --- | --- |
| `SkToast` | `Toast` |
| `SkTooltip` | `Tooltip` |
| `SkConfirmDialog` | `ConfirmDialog` |
| `SkPaginador` | `Pagination` |
| `SkInfoCard` | `InfoCard` |
| `SkCustomSelect` | `Select` |
| `SkDatePicker` | `DatePicker` |
| `SkSearchModal` | `SearchModal` |
| `SkDataGrid` | `DataGrid` |
| `SkFiltroColuna` | `ColumnFilter` |
| `SkFiltroLateral` | `FilterPanel` |
| `SkGridColumnConfig` | `ColumnConfig` |
| `SkFileGallery` | `FileGallery` |
| `SkGridToolbar` | `GridToolbar` |
| `SkFormToolbar` | `FormToolbar` |
| `SkCamposDinamicos` | `DynamicFields` |
| `SkTree` | `Tree` |
| `SkTreeEstrutura` | `TreeStructure` |
| `SkTreeResizer` | `Resizer` |
| `SkTreeDragDrop` | `TreeDragDrop` |
| `SkPlanningTimeline` | `Timeline` |
| `SkAgendaTecnicos` | `Scheduler` |

Dentro do código, a API pública também vai para o inglês (`options.linhas` →
`rows`, `onSelecionarLinha` → `onRowSelect`). O comentário continua em
português: ele explica **por que** a decisão foi tomada, e o leitor é a equipe.

### Padrão de classe CSS

BEM com prefixo `dui-`, uma raiz por componente:

```css
.dui-data-grid                      /* bloco */
.dui-data-grid__header              /* elemento */
.dui-data-grid__cell
.dui-data-grid__cell--editable      /* modificador */
.dui-data-grid--simple
```

Regra: **o nome do bloco é o nome do componente em kebab-case**. Nada de
`.sk-tree-linha--selecionada` (que mistura português e inglês) nem
`.vinculos-grid-th` (que é o nome da tela de origem).

Tokens seguem o mesmo prefixo: `--dui-brand`, `--dui-radius`. Os `--sk-*` ficam
como alias por uma versão, do mesmo jeito que os `--mms-*` ficaram.

### Como a migração não quebra o addon

O addon consome o bundle IIFE e hoje chama `window.SkToast.success(...)`. A
renomeação mantém os globais antigos por uma versão:

```js
// global.js
window.DevUI = {Toast, DataGrid, …};

// Compatibilidade — remover na 0.3.0
window.SkToast = Toast;
window.SkDataGrid = DataGrid;
```

Assim o `git revert` continua sendo de um arquivo de launcher, que é a regra que
[`MIGRACAO.md`](MIGRACAO.md) estabeleceu.

---

## 2. `@dev-ui-kit/data-dictionary`

### O problema

Hoje, para pôr uma tabela na tela, alguém escreve à mão: as colunas do
`DataGrid`, os campos do `DynamicFields`, as seções do `FilterPanel`, o formato
de cada célula e as opções de cada lista. Tudo isso **já existe** no dicionário
de dados do Sankhya — `MTL_TELA`, `MTL_TELAABA`, `MTL_TELACAMPO` e os XML de
`datadictionary/`.

O pacote fecha essa lacuna: **dicionário entra, componente configurado sai.**

```js
import {DictionaryForm, DictionaryGrid} from '@dev-ui-kit/data-dictionary';

// Em vez de declarar 40 colunas à mão:
const grid = new DictionaryGrid({
    entidade: 'MMS_ORDEMSERVICO',
    fonte: apiDicionario,
    onAbrirLinha: (linha) => abrirFormulario(linha)
});
grid.mount(el);
```

### A fronteira, que é o ponto delicado

O `@dev-ui-kit/core` **não pode** saber o que é `MTL_TELACAMPO`. Essa é a
decisão §7 de [`ARQUITETURA.md`](ARQUITETURA.md), e é o que permite o core
servir um app React sem ERP nenhum atrás.

Então o pacote novo é um **tradutor**, não um componente:

```
dicionário (MTL_TELACAMPO)
        │
        ▼
  @dev-ui-kit/data-dictionary      ← conhece o ERP
        │  traduz para options
        ▼
  @dev-ui-kit/core                 ← não conhece nada
```

Ele depende do core. O core **nunca** depende dele.

### O que ele traduz

| Dicionário | Vira | Componente |
| --- | --- | --- |
| `MTL_TELACAMPO.DATATYPE` | `tipo` do campo | `DynamicFields` |
| `MTL_TELACAMPO.ORDEM` / `VISIVEL` | `ordem` / `visivel` da coluna | `DataGrid` |
| `MTL_TELAABA` | grupos de campos | `DynamicFields` |
| `<field dataType="LISTA">` + `<expression>` | `opcoesCombo` | `DynamicFields` |
| `PESQUISA` + a entidade alvo | `pesquisarFn` ligado ao lookup | `SearchModal` |
| `OBRIGATORIO` | `obrigatorio` | `DynamicFields` |
| `DECIMAL` + casas | `formatar` da coluna | `DataGrid` |
| `<filters>` do XML | seções do painel | `FilterPanel` |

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

1. **Não deixar o pacote virar o motor de tela do ERP.** O `SkPainelDinamico`
   do addon já faz algo parecido e é componente de *produto*, com modos
   `cartoes`/`abas-fixas` e estado no controller Angular. Este pacote é
   **tradução**, não orquestração: se uma função dele precisar saber em que aba
   o usuário está, ela está no lugar errado — pertence a `@dev-ui-kit/sankhya`.

2. **O lookup é assíncrono e o dicionário não.** Um campo `PESQUISA` sabe qual
   entidade consultar, mas quem consulta é o host. O adapter devolve a
   *configuração* do lookup; quem passa a `pesquisarFn` é o `DictionarySource`,
   injetado. Sem essa separação, o pacote precisaria de um cliente HTTP — e aí
   ele deixa de ser testável sem rede, que é o problema que o `FileGallery`
   deliberadamente evitou.

---

## 3. Sequência

```
┌─ feito ──────────────────────────────────────────┐
│ Ondas 0–4: 18 componentes genéricos no core      │
│ Site de exemplos, 781 testes                     │
└──────────────────────────────────────────────────┘
          │
          ▼  próximo
┌──────────────────────────────────────────────────┐
│ Onda 5: os 5 de @sk-ui/sankhya                   │
│ (PainelDinamico, ScreenConfig, VinculoConfig,    │
│  VinculoGenerico, NivelIcones)                   │
└──────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────┐
│ Rename para dev-ui-kit                           │
│ · pacotes, componentes, API em inglês            │
│ · arquivos e pastas em kebab-case                │
│ · classes para dui- em BEM                       │
│ · packages/styles separado                       │
│ · alias Sk* por uma versão                       │
└──────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────┐
│ @dev-ui-kit/data-dictionary, fases 0 a 5         │
└──────────────────────────────────────────────────┘
```

A renomeação vem **antes** do pacote de dicionário de propósito: ele vai nascer
já consumindo a API nova, em vez de nascer com os nomes antigos e ser renomeado
junto duas semanas depois.
