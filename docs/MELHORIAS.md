# Melhorias propostas

Levantamento feito ao aplicar a v0.1.0 no `modulo-manutecao-skms-all-addon` (7 telas migradas) e ao escrever a referência de cada componente. Ordenado por impacto. Itens marcados com ✅ já foram feitos.

## 1. Para usar a lib de forma genérica

| # | Melhoria | Por quê (onde apareceu) |
| --- | --- | --- |
| 1 | **FormToolbar: desenhar só um lado** (`sides: ['left']`) e **slot `rightPrepend`** | Checklist, Apontamento, Anexos e OS precisaram montar a faixa com as funções puras `renderFormToolbarLeft/Right` e ligar cliques à mão. |
| 2 | **Itens de menu com `disabled`, `title` e `icon`** (FormToolbar/GridToolbar) | O dropdown "Ações" da OS mostra ação bloqueada com o motivo; hoje fica fora da lib. |
| 3 | ✅ **`extraButtons` com estado `active`** (pressionado) — feito na 0.1.3 | Botão "Filtros" aberto/fechado foi resolvido com CSS da tela em 3 telas. |
| 4 | ✅ **SearchModal com debounce embutido** (`searchDebounceMs`) — feito na 0.3.0; a lupa dos campos (`openLookup`) já tinha debounce próprio | Todas as telas reimplementaram o mesmo debounce de 300 ms + `isCurrent()`. |
| 5 | **LazySections: estado informativo** além de erro (`loadSection` rejeita com `{message, variant: 'info'}`) | "Salve o registro" e "sem tabela vinculada" viraram erro vermelho com "Tentar novamente". |
| 6 | ✅ **Componente composto "seções configuráveis"** — feito na 0.2.0: `LinkedTabs` + `CrudScreen` (listagem, cadastro, abas e as três configurações) | O addon tem o mesmo `AbasGenericasController` duplicado em Apontamento e Nota. |
| 7 | ✅ **DataGrid: abrir com duplo clique independente da seleção** (0.1.1) e documentar o modo controlado de `selectedRowKey` | O duplo clique na OS não abriu num teste automatizado (alterna a seleção duas vezes antes do `dblclick`). Conferir com clique real. |
| 8 | ✅ **CustomSelect: investigar select vazio** (0.1.2) quando as `<option>` mudam depois do `CustomSelect(container)` | Select de "dias" da Programação apareceu sem valor. |
| 9 | **`renderDynamicFields` sem `document`** (renderização por string pura) | Hoje não dá para testar o HTML no Node (`node --test`). |
| 10 | **Textos globais / locale** (`setDefaultTexts({...})`) | Cada componente tem `texts`/`labels`/`emptyText`; um idioma novo exige passar opção em todo lugar. |
| 11 | **Tema escuro** (segundo conjunto de tokens `--dk-*`) e remoção futura do fallback `--mms-*` | Tokens já são a fonte única; falta só o conjunto alternativo. |
| 12 | ✅ **Mover a parte genérica dos adaptadores Sankhya** (0.2.0) do addon (`dev-kit-ui-adapters.js`) para `@sk-tecnologia/dev-kit-ui-sankhya` | Tipos do dicionário, `MTL_TELA*` ↔ layout, nós `codMap`, itens `{cod, desc}` servem a qualquer addon. |

## 2. Distribuição

| # | Melhoria | Por quê |
| --- | --- | --- |
| 13 | **Tornar os pacotes públicos no GitHub Packages** (feito pela interface: Package settings → Change visibility) | O GitHub cria os pacotes como privados e não permite mudar por API. |
| 14 | **Avaliar publicar também no npmjs.org** | O GitHub Packages exige token até para instalar pacote público; no npmjs o `npm install` funciona sem configuração e unpkg/jsDelivr servem direto do pacote. |
| 15 | **Changesets + CHANGELOG** e bump automático da dependência `react → core` | Hoje a versão é subida à mão nos dois `package.json`. |
| 16 | **Tipos mais ricos** (typedefs JSDoc exportados nos `.d.ts`, props tipadas no React) | Os wrappers React tipam as props como `Object` em vários casos. |

## 3. Para a lib ser lida e usada por IAs (Claude e outras)

Já existe: `AGENTS.md` (+ `CLAUDE.md`), `llms.txt`/`llms-full.txt` (gerados por `npm run docs:llms` e incluídos no pacote npm), referência por componente em `docs/api/` com seção "Armadilhas", e convenções em `docs/CONVENCOES.md`.

| # | Melhoria | Por quê |
| --- | --- | --- |
| 17 | **Esquema JSON das opções** gerado do JSDoc (`docs/api/<componente>.schema.json`) | Validação e autocompletar exatos; a IA não precisa inferir tipos da prosa. |
| 18 | **Exemplos da referência testados** (os blocos de código dos `.md` rodam no CI) | Garante que o exemplo que a IA copia funciona com a versão atual. |
| 19 | **`console.warn` em modo dev para opção desconhecida e ícone inexistente** | Erro de digitação de opção (`onRowSelected`) hoje passa calado; é o erro mais comum de código gerado. |
| 20 | **Receitas** (`docs/receitas/`): listagem com filtro + grade + paginação; cadastro mestre-detalhe; árvore + timeline | As telas reais combinam 4–6 componentes; o padrão de composição hoje só existe no código do addon. |
