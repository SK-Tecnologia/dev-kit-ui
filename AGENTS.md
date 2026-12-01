# AGENTS.md — instruções para assistentes de IA

Este arquivo é para Claude, Copilot, Cursor e afins. Vale tanto para **usar** a lib num projeto quanto para **contribuir** com ela. Humanos também podem ler.

## O que é

`dev-kit-ui` é uma biblioteca de componentes de UI em **JavaScript vanilla, sem dependências de runtime**, com wrappers React. Nasceu dos componentes de um addon Sankhya e foi generalizada: nenhum componente conhece regra de negócio, ERP ou backend.

| Pacote | Uso |
| --- | --- |
| `@sk-tecnologia/dev-kit-ui` | Core: componentes, tokens CSS, ícones. ESM, CJS, IIFE e `.d.ts`. |
| `@sk-tecnologia/dev-kit-ui-react` | Um wrapper React (componente ou hook) para **cada** componente do core. |

## Antes de escrever código com a lib

1. **Leia a referência do componente** em `docs/api/<kebab>.md` (no pacote instalado: `node_modules/@sk-tecnologia/dev-kit-ui/docs/<kebab>.md`). Tudo num arquivo só: `llms-full.txt`.
2. **Não invente opção.** Os nomes estão em inglês e seguem `docs/CONVENCOES.md`. Se a opção não está na referência, ela não existe.
3. **Importe o CSS uma vez:** `import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css'` (ou o `<link>` do CDN).

## Os três jeitos de consumir

```js
// 1. ESM (Vite, webpack, Next...)
import {DataGrid, Toast} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
```

```jsx
// 2. React
import {DataGrid, useToast} from '@sk-tecnologia/dev-kit-ui-react';
```

```html
<!-- 3. Script clássico (addon Sankhya, HTML estático): CDN ou cópia local do dist -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>new window.DataGrid({columns, rows}).mount(document.getElementById('grade'));</script>
```

O GitHub Packages exige token **até para instalar**: o projeto consumidor precisa de um `.npmrc` (modelo em `.npmrc.example`) e de `GITHUB_TOKEN` com `read:packages`.

## Tela de cadastro: comece pelo CrudScreen

Para uma tela "listagem + cadastro" (o padrão dos addons) use `CrudScreen` (`docs/api/crud-screen.md`) em vez de montar DataGrid + FilterPanel + FormToolbar + DynamicPanel à mão. Ele já traz:
- listagem com filtros (botão com contador), grade, paginação e duplo clique para abrir;
- cadastro com formulário dinâmico (`loadSchema` → campos do servidor fundidos com o layout salvo, ver `docs/api/field-schema.md`), navegação, incluir/duplicar/excluir/salvar com validação de obrigatórios;
- abas de vínculo (`linkedTabs` → `LinkedTabs`, `docs/api/linked-tabs.md`) com CRUD por aba;
- as três configurações (colunas, formulário, abas) persistidas num `store` `{get, set}` (padrão: localStorage).

Backend Sankhya: os adaptadores do formato do ERP ficam em `@sk-tecnologia/dev-kit-ui-sankhya` (`docs/api/sankhya-adapters.md`).

**Passo a passo completo (front + backend Sankhya, campos dinâmicos, preferências): `docs/GUIA-TELAS.md`.**

Backend: a configuração da tela fica só na `MTL_TELACONFIG` (XML em `backend-sankhya/datadictionary/screens/`); **não** crie `MTL_TELA`/`MTL_TELAABA`/`MTL_TELACAMPO`. Do motor de telas (jar em `backend-sankhya/libs/`) usamos metadata, CRUD por Jape e botões nativos; o layout não. Ver `docs/BACKEND-SANKHYA.md`.

## Padrões que todo componente segue

| Tipo | Ciclo de vida | Exemplos |
| --- | --- | --- |
| Desenha num container | `const c = new X(options); c.mount(el); ...; c.destroy()` | DataGrid, Tree, FilterPanel, Pagination, LinkedTabs, CrudScreen |
| Modal/popover no `body` | `const m = new X(); m.open(options); m.close(); m.isOpen(); m.destroy()` | SearchModal, ColumnFilter, GridColumnConfig, FieldLayoutEditor, ColorPicker |
| Controller sem UI | `new X(options)` + métodos + `connect(componente)` | TreeDragDrop, PlanningTimelineDragDrop, LookupSuggest (`connect(input)`) |
| Objeto global | métodos estáticos | `Toast.success(title, msg)`, `Tooltip.init()` |

- **Sem binding reativo.** Para refletir dados novos: altere `c.options` e chame `c.mount(el)` de novo. `mount` é idempotente (não duplica listener).
- **Callbacks** seguem `on` + sujeito + verbo: `onRowSelect`, `onPageChange`, `onNodeMove`. Funções que o host fornece para consulta são verbos: `getRowKey`, `load`, `save`.
- **Chave padrão de linha/item é `id`.** Ids são comparados como texto (`3` e `'3'` são o mesmo).
- **Textos exibidos** estão em português e podem ser trocados por opção (`texts`, `labels`, `emptyText`).

### React

- Props = opções do core, com os mesmos nomes. Callbacks podem ser arrow inline: o wrapper as estabiliza e só redesenha quando uma prop de **dados** muda.
- O `ref` de um componente expõe `instance` (a instância do core) e os métodos úteis (`getValues`, `reload`…).
- Modais e controllers viram hooks: `useSearchModal()`, `useConfirm()`, `useTreeDragDrop(opts)`, `useLookupSuggest(inputRef, opts)`.

## Armadilhas comuns

- `DynamicFields`/`DynamicPanel` **mutam** o objeto `data` no lugar; trocar a referência redesenha, mutar não.
- `FilterPanel` é não controlado (como `<form>`): leia com `getValues()` ou no `onApply`.
- `GridToolbar` só desenha o botão cuja callback foi passada (`add`, `save`, `delete`...).
- Lookup com `search` já tem autocomplete na descrição e resolução do código; com `searchFields`/`loadSearchFields` a lupa abre em cartões. Não monte pesquisa à mão (no Sankhya: `createLookupSource`).
- Ícones são SVG inline do registro (`iconSvg('check')`); não há fonte de ícones. Nome inexistente devolve `''`.
- Cores vêm de tokens `--dk-*` (`packages/core/src/styles/tokens.css`). Para tematizar, redefina os tokens; não sobrescreva cor literal.

## Contribuindo

Comandos (na raiz):

```bash
npm install
npm run check          # build + todos os testes + smoke do bundle IIFE
npm run dev:examples   # site de documentação em http://localhost:5182
```

### Checklist de componente novo

Um componente só está pronto com **todos** os itens abaixo; os testes de contrato falham se faltar algum:

1. `packages/core/src/components/<kebab>/<kebab>.js` + `.css` — genérico, API em inglês (ver `docs/CONVENCOES.md`), JSDoc no topo com exemplo e `@typedef` das opções.
2. `packages/core/test/<kebab>.test.js`.
3. Export em `packages/core/src/index.js`, publicação em `packages/core/src/global.js` e na lista de `packages/core/test/entrypoints.test.js`.
4. Wrapper React em `packages/react/src/<Nome>.jsx` (use `internal/useWrapper.js`) **ou** hook em `hooks.js`; teste em `packages/react/test/`; entrada em `packages/react/src/cobertura.js` e em `packages/react/test/index.test.jsx`.
5. Página `examples/src/paginas/<kebab>.js` registrada em `examples/src/registry.js`.
6. Referência `docs/api/<kebab>.md` (formato dos arquivos existentes) e `npm run docs:llms`.

### Regras

- Nada de domínio no core: nenhuma coluna do ERP, endpoint, `ApiService` ou regra de produto. O que for específico vira opção ou vai para um adaptador fora do core.
- Nenhuma cor literal em CSS: sempre `var(--dk-*)`. Classes com prefixo `dk-<componente>-`.
- Todo HTML montado por string passa por `escapeHtml`/`escapeAttr` (`internal/dom.js`).
- Eventos por delegação no container, ligados uma vez.
- Comentários e documentação em português; API em inglês.
