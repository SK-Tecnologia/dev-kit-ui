# Plano: pesquisa com autocomplete e modal em cartões

Duas melhorias no fluxo de pesquisa (lupa) dos campos `lookup`, entregues na **0.3.0** dos três pacotes.

1. **Autocomplete:** ao digitar no campo de descrição, abre uma lista logo abaixo, com a largura do campo e o termo destacado (`1 - **EM**PRESA PADRAO`).
2. **Modal em cartões:** a lupa abre a pesquisa com campo + botão "Pesquisar", contador ("1 registro encontrado") e um cartão por registro: código + descrição no topo e **até 8 campos** da tabela vinculada em duas colunas (`Rótulo: valor`). Uma engrenagem no modal escolhe e ordena esses campos, e a escolha fica salva.

A tabela vinculada continua sendo resolvida pela ligação do dicionário (TDDLGC → chave primária da tabela alvo), como o endpoint `pesquisar` já faz. O core continua genérico: não conhece tabela, endpoint nem Sankhya.

## Como está hoje

| Peça | Situação |
| --- | --- |
| `SearchModal` | Tabela código/descrição, filtro client-side ou `onSearch`; sem debounce próprio, sem campos extras. |
| `DynamicFields` (lookup) | Lupa + input de código + input de descrição **readonly**. Lupa só chama `onLookupOpen(field)`. |
| `internal/record.js` → `openLookup` | Abre o `SearchModal` com debounce de 300 ms e grava `code`/`description` em `data`. Usado por `DynamicPanel` e `CrudScreen`. |
| `FilterPanel` (lookup) | Mesmo desenho, `search(term)` próprio. |
| Sankhya | `toSearchItems` (`{codigo, descricao, idOculto}` → item); backend `pesquisar({tabela, campo, termo})`. |

## Parte 1: autocomplete (`LookupSuggest`)

### Core: componente novo `lookup-suggest`
Controller sem UI própria no container: a lista é um popover no `body`, ancorado ao input (padrão do `ColumnFilter`).

```js
const s = new LookupSuggest({
    search: (term, ctx) => api.buscar(term),   // mesma assinatura do `search` dos campos
    minChars: 1, debounceMs: 250, limit: 10,
    formatItem: (item) => item.code + ' - ' + item.description, // padrão
    onSelect: (item) => { /* grava code + description */ },
    emptyText: 'Nenhum registro encontrado.'
});
s.connect(inputEl);   // liga input/keydown/blur por delegação; idempotente
s.disconnect(); s.destroy();
```

- Largura = `inputEl.getBoundingClientRect().width`; abre embaixo (ou em cima se não couber); reposiciona em scroll/resize.
- Destaque do termo com `<mark class="dk-lookup-suggest-mark">`, montado **depois** de `escapeHtml` (sem injetar HTML do servidor).
- Teclado: ↑/↓ navega, Enter escolhe, Escape fecha, Tab escolhe o item ativo se houver. `role="listbox"`, `aria-activedescendant`, `aria-expanded` no input.
- Só a resposta mais recente é desenhada (mesmo `isCurrent()` do `SearchModal`).
- Botão "×" de limpar no input (como na imagem), que limpa código e descrição.

### Integração
- `DynamicFields`: o input de descrição deixa de ser readonly quando o campo está em `lookupFields` e `autocomplete !== false`. Novo callback `onLookupType(field, inputEl)` para o dono ligar o `LookupSuggest`; o componente segue sem saber de endpoint.
- `DynamicPanel` e `CrudScreen`: ligam o `LookupSuggest` sozinhos para campos com `search` (como já fazem com a lupa). Opção de campo `autocomplete: false` desliga.
- Código digitado + Tab/Enter: chama `search(codigo)` e, com **um** resultado de código igual, preenche a descrição; senão abre a lupa já filtrada (comportamento do Sankhya). Opção `resolveCode` (padrão `true`).
- `FilterPanel` (lookup): mesma integração.
- Ao apagar a descrição, limpa o código (evita código órfão).

## Parte 2: modal em cartões com campos escolhidos

### Core: evolução do `SearchModal` (compatível)
Sem `fields`, o modal continua igual (tabela código/descrição). Com `fields`, troca para o layout de cartões.

Opções novas em `open()`:

| Opção | Tipo | Descrição |
| --- | --- | --- |
| `layout` | `'table' \| 'cards'` | Padrão `'cards'` quando há `fields`, senão `'table'`. |
| `fields` | `SearchField[]` | Campos disponíveis `{field, label, type?}` (o que a engrenagem lista). |
| `loadFields` | `() => Promise<SearchField[]>` | Alternativa a `fields`, carregada ao abrir a engrenagem (ou ao abrir o modal, se não houver escolha salva). |
| `displayFields` | `string[]` | Campos mostrados no cartão, na ordem. |
| `maxDisplayFields` | `number` | Padrão `8`. |
| `store` + `storeKey` | `{get,set}` + `string` | Persistência da escolha (mesmo contrato do `CrudScreen`; padrão localStorage). |
| `onDisplayFieldsChange` | `(fields: string[]) => void` | Disparada ao salvar a escolha. |
| `searchMode` | `'typing' \| 'button'` | `'button'` = busca no Enter/"Pesquisar" (imagem); `'typing'` = atual. Padrão `'button'` no layout cartões. |
| `searchDebounceMs` | `number` | Debounce embutido (item 4 do `MELHORIAS.md`). |
| `countText` | `(n) => string` | "1 registro encontrado" / "N registros encontrados". |

- `SearchModalItem` ganha `values: {[field]: any}`; o cartão mostra `label: values[field]` para cada `displayFields`. Valores formatados por `type` (data, decimal, lista → rótulo da opção) com as funções que o `DataGrid` já usa.
- `onSearch(term, {isCurrent, fields})` recebe os campos visíveis, para o host pedir só eles ao servidor.
- Engrenagem no cabeçalho: abre o seletor (reuso do `GridColumnConfig` com nova opção `maxVisible`), marca/ordena até 8, salva no `store`, redesenha e refaz a busca.
- Teclado: ↑/↓ entre cartões, Enter seleciona. Foco preso no modal (fecha o "não há trap de foco" de hoje).

### `openLookup` / `DynamicPanel` / `CrudScreen`
- Definição do campo lookup ganha `searchFields` (ou `loadSearchFields`) e `searchStoreKey`; `openLookup` repassa ao `SearchModal` e manda os campos visíveis no `search(term, ctx)` (`ctx.fields`).
- `CrudScreen` repassa seu `store` para a pesquisa, então a escolha vai para a mesma `MTL_TELACONFIG`.

## Parte 3: pacote Sankhya e backend

### `@sk-tecnologia/dev-kit-ui-sankhya`
- `toSearchItems`: aceita `valores`/`values` por item.
- `toSearchFields(corpo)`: `[{nome, descricao, tipo, opcoes}]` → `SearchField[]` (tipos com `mapFieldType`).
- `createLookupSource({call, table, field, targetTable?})` (nome final; no rascunho era `lookupFromSchema`): devolve `{search, loadSearchFields, searchStoreKey}` prontos para o campo.

### Backend do addon (`CamposDinamicosControllerSP`)
| Endpoint | Mudança |
| --- | --- |
| `pesquisar({tabela, campo, termo, campos?, limite?})` | Resolve a tabela alvo pela ligação (TDDLGC/PK) como hoje. Com `campos`, devolve `valores` desses campos por item. `limite` atende o autocomplete (10). Ordena: código igual > descrição começando com o termo > contém. |
| `camposPesquisa({tabela, campo})` **novo** | Campos da **tabela alvo** (TDDCAM + TDDOPC), sem BLOB/CLOB e sem campos invisíveis. Alimenta a engrenagem. |

- Segurança: `campos` validados contra o TDDCAM da tabela alvo (lista branca) antes de entrar no SELECT; máximo 8; termo sempre por parâmetro.
- Campos de lista devolvem o rótulo da opção (`Cooperativa: Não`), não o código.
- Testes JUnit no padrão do `CamposDinamicosCatalogoTest`.

## Checklist de entrega (igual aos demais componentes)

1. `packages/core/src/components/lookup-suggest/` (`.js` + `.css`, JSDoc, só tokens `--dk-*`, `escapeHtml`).
2. Alterações em `search-modal`, `dynamic-fields`, `dynamic-panel`, `crud-screen`, `filter-panel`, `grid-column-config` (`maxVisible`), `internal/record.js`.
3. Testes: `lookup-suggest.test.js` novo; casos novos em `search-modal`, `dynamic-fields`, `dynamic-panel`, `crud-screen`, `filter-panel`.
4. Export em `index.js`, `global.js` e `entrypoints.test.js`.
5. React: `<LookupSuggest>`/`useLookupSuggest()` e props novas no `useSearchModal`; `cobertura.js`, `index.test.jsx`.
6. Sankhya: `toSearchItems`, `toSearchFields`, `lookupFromSchema` + testes.
7. Exemplos: página `lookup-suggest`, e `search-modal` com o modo cartões e a engrenagem; `crud-screen` usando os dois.
8. Docs: `docs/api/lookup-suggest.md` (novo), `search-modal.md`, `dynamic-fields.md`, `dynamic-panel.md`, `crud-screen.md`, `filter-panel.md`, `sankhya-adapters.md`; `GUIA-TELAS.md` (passo 7 e seção 3.9 com `camposPesquisa`); `npm run docs:llms`; sincronizar `claude-plugin/skills/dev-kit-ui-telas/references`.
9. `MELHORIAS.md`: marcar o item 4 (debounce) como feito.
10. `npm run check`, conferência no site de exemplos (`npm run dev:examples`), bump 0.3.0 nos três pacotes, publicação e tag `cdn-0.3.0`.
11. Addon de referência: endpoints Java + testes, e aplicar numa tela real (ex.: campo Empresa).

## Ordem de execução

| Fase | Entrega | Depende de |
| --- | --- | --- |
| 1 ✅ | `LookupSuggest` isolado + testes + exemplo + React (`useLookupSuggest`) + `docs/api/lookup-suggest.md` | — |
| 2 ✅ | Integração em `DynamicFields`/`DynamicPanel`/`CrudScreen`/`LinkedTabs`/`FilterPanel` (helper `internal/lookup-autocomplete.js`; `SearchModal.term`) | 1 |
| 3 ✅ | `SearchModal` cartões + engrenagem (`GridColumnConfig.maxVisible`/`texts`/`showSharing`) + testes + exemplo + docs | — (paralela à 1) |
| 4 ✅ | `openLookup` com `searchFields`/`loadSearchFields`/`searchStoreKey` + `searchStore` (DynamicPanel, CrudScreen, LinkedTabs, FilterPanel) | 3 |
| 5 ✅ | Pacote Sankhya: `toSearchItems` com `valores`, `toSearchFields`, `createLookupSource`; `CrudScreen.searchStore` | 3 |
| 6 ✅ | React, docs, llms, skill do plugin (refs `search-modal` e `lookup-suggest`), README, CATALOGO, MELHORIAS, AGENTS, exemplos | 2, 4, 5 |
| 7 ✅ | Backend Java (`pesquisar` com `campos`/`limite`/`valores`, `camposPesquisa`, 6 testes JUnit) + OS usando cartões e `searchStore` `DK_PESQUISA` | 5 |
| 8 | `npm run check`, release 0.3.0, CDN | tudo |

## Decisões em aberto

1. **Escopo da escolha dos 8 campos:** por tabela alvo (a pesquisa de Empresa fica igual em todas as telas) ou por tela + campo. Recomendado: **por tabela alvo**, chave `pesquisa:<TABELA>`.
2. **Padrão global:** supervisor pode gravar a escolha como padrão (escopo G), como nas demais preferências? Recomendado: sim, reaproveitando o `createServerStore`.
3. **Primeiro uso sem escolha salva:** mostrar os 8 primeiros campos do dicionário ou só código/descrição? Recomendado: os campos marcados como "apresentação" no dicionário, senão os 8 primeiros.
