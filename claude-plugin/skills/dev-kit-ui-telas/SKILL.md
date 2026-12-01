---
name: dev-kit-ui-telas
description: Cria ou migra uma tela de cadastro (listagem + cadastro + abas de vínculo) com a @sk-tecnologia/dev-kit-ui — CrudScreen, LinkedTabs, campos dinâmicos vindos do dicionário Sankhya (TDDCAM/TDDPCO/TDDLGC), preferências por usuário na MTL_TELACONFIG e o backend Java do addon (CamposDinamicosControllerSP, PreferenciaTelaControllerSP). Use quando pedirem para montar, migrar, ajustar ou revisar uma tela HTML5 de addon Sankhya ou um front React/ESM com a dev-kit-ui, ou para liberar uma tabela para campos dinâmicos.
---

# Telas com a dev-kit-ui (CrudScreen)

Guia completo: `references/GUIA-TELAS.md` (leia antes de escrever código). Referência de cada componente em `references/api/` — **se uma opção não está na referência, ela não existe**.

## Princípio

A tela só declara **dados, regras e chamadas de rede**. Layout, faixa de ações, navegação, validação de obrigatórios, lupa, confirmação, toasts e as três configurações (colunas, formulário, abas) são do `CrudScreen`. Campos vêm do **dicionário** (esquema do backend); a tela só diz o que esconder, travar e formatar.

## Fluxo de trabalho

1. **Levante a tela atual** (se for migração): colunas, filtros, endpoints do ApiService, campos de cada aba, regras de negócio (validações, campos travados, cálculos), abas fixas e genéricas. Anote o que é apresentação × regra.
2. **Front** (passos 1–9 do guia):
   - launchers com `<ignored>`; CSS no `.include`; `dev-kit-ui.global.js` + `dev-kit-ui-sankhya.global.js` antes dos scripts da tela;
   - HTML com um container só;
   - **proxy serializado** do `ServiceProxy` (ele recusa chamadas simultâneas) e o mesmo proxy em tudo;
   - `columns` + `filters` + `loadList` → `{rows, total}`; `getRowKey` se a chave não for `id`;
   - cadastro: `loadRecord` + `renderHeader` e/ou `loadSchema` + `saveRecord`;
   - abas: `linkedTabs.tabs` (fixas), `loadTabs` (esquema + genéricas), `save`/`remove` para CRUD, `render` para corpo próprio;
   - `store: DevKitUISankhya.createServerStore({call, screen, fallback: DevKitUI.schema.createLocalStore(...)})`;
   - **lupas**: `lookups[CAMPO] = DevKitUISankhya.createLookupSource({call: campos, table, field, targetTable})` (autocomplete + lupa em cartões com até 8 campos da tabela vinculada) e `searchStore: DevKitUISankhya.createServerStore({call: prefs, screen: 'DK_PESQUISA'})` para a escolha dos campos valer em todas as telas. Sem `camposPesquisa` no backend, `cards: false`;
   - **padrão visual (seção 5 do guia)** — ver "Padrão de toda tela de cadastro" abaixo.
3. **Backend Java** — seção 3 do guia ("Do Java à tela"), na ordem: `metadados.xml` (dicionário) → repository (`NativeSql`, parâmetros nomeados) → DTOs (`{request}`, Bean Validation) → service `@Controller` (só endpoints públicos) → testes → conferir o `*SPBean` gerado → `menu.xml` → ApiService.js → funções do `CrudScreen` (tabela 3.9 liga cada endpoint à opção da tela).
   Peças genéricas (seção 4), se a tela usa campos dinâmicos:
   - dicionário completo no `metadados.xml` (dataType, required, readOnly, fieldOptions, targetInstance, UITabName);
   - tabela em `CamposDinamicosCatalogo.TABELAS_PERMITIDAS`;
   - lupa em cartões: `pesquisar` aceita `campos`/`limite` e devolve `valores`; `camposPesquisa({tabela, campo})` lista os campos da tabela vinculada (contrato em `references/api/sankhya-adapters.md`); `campos` sempre validados contra o TDDCAM da tabela alvo;
   - lupas especiais em `LookupDinamicoRegistry` (vários campos para a mesma tabela — a Sankhya guarda uma ligação por par de tabelas —, filtro fixo, descrição de outra tabela);
   - gravação filtrada por `colunasEditaveis(tabela)` + chave, com as regras de negócio no servidor (usuário da sessão, status, vínculos);
   - abas genéricas via `AbasGenericasConfig` (JSON na `MTL_TELACONFIG`), não `MTL_TELA*`.
   - XML da `MTL_TELACONFIG` e jar do motor de telas (metadata, CRUD por Jape, botões nativos; o `motor-layout` não é usado): `references/BACKEND-SANKHYA.md`.
4. **Testes**: Vitest/jsdom para lógica de front quando houver; JUnit + Mockito no padrão de `CamposDinamicosCatalogoTest`/`ApontamentoOsServiceTest`; `node --check` nos JS do addon; `npm run test:front`.
5. **Deploy e roteiro no navegador**: listar, filtrar, abrir; incluir/salvar/excluir em cada aba (apague o que criar em teste); lupas; as três engrenagens, conferindo a `MTL_TELACONFIG`.

## Padrão de toda tela de cadastro (seção 5 do guia)

- **Barra:** `[filtros][alternar][+][navegação][excluir][duplicar][✓][atualizar] … [extras right][⋮ ▾ Ações][⚙][⚡]`.
  - Salvar é só o ✓ da barra (sem botão "Salvar" no formulário).
  - Ações do registro aberto (ex.: aprovar/recusar) = `extraButtons` com `position: 'right'`.
  - Menu **⋮ ▾ Ações** = `menuItems` (pode ser `(ctx) => []`) com `icon`, `disabled` e `title` (motivo do bloqueio) + `onMenuItemClick`.
  - **⚡ Botões adicionais em toda barra ligada a tabela** (listagem, cadastro e cada aba de tabela): `tableButtons: {load, onClick}`. No addon, `window.MmsBotoesTabela.criar({proxy, tabela, chaves, aposExecutar})` + backend `BotoesTabelaControllerSP` (TSIBTA); libere a tabela em `BotoesTabelaCatalogo.TABELAS_PERMITIDAS`.
  - Menus fecham ao clicar fora (já é da lib).
- **Listagem:** `multiSelect: true`; filtros como preferência (`store.get('filters')` → `initialFilters`, `onFiltersApply` → `store.set('filters')`); `pagination: false` quando a tela pede carga única; totais em `gridOptions.totals` (rodapé fica na base); badges do addon (`renderStatusBadge`, `renderCriticidadeBadge`, `renderSimNaoBadge`) iguais em todas as telas.
- **Lupas:** descrição com autocomplete (digitar sugere; código digitado resolve a descrição ou abre a lupa filtrada); lupa em cartões com engrenagem de campos. Não reimplemente pesquisa na tela: use `createLookupSource`.
- **Cadastro:** resumo em `renderHeader`; formulário alinhado (`.dk-dynamic-fields--aligned` no `.dk-crud-screen-panel` depois do `mount`); cada seção do esquema com `icon` **e** `subtitle`; S/N como `boolean` (`'S'`/`'N'`); registro bloqueado por status = `readOnly` no layout em `renderHeader` + `saveRecord` recusando.
- **Abas:** `display: 'cards'`, cada aba com `icon` + `subtitle` (+ `tableButtons` se for de tabela). Seções do formulário e cartões de aba têm o mesmo cabeçalho (padrão da Árvore de Ativos) — não sobrescreva esse CSS na tela.
- **Engrenagem do cadastro** com formulário e abas abre um editor só ("Configuração do cadastro"); grave abas genéricas no servidor com `linkedTabs.editor.save`.

## Tela sem listagem (árvore + formulário)

Sem listagem não há CrudScreen: `GridToolbar` (com `tableButtons`) + `DynamicPanel` (`mode: 'sections'`, lupa por `field.search`) + `LinkedTabs` (`display: 'tabs'` com `card` para o cartão de vínculos; `gallery` para arquivos) + `FieldLayoutEditor` `mixed`. Preferências com `DevKitUI.schema.mergeSchemaLayout`/`mergeLinkedTabs`/`toLinkedTabsEditorTabs`. Guia seção 5 ("Tela sem listagem") e `html5/MMS_ArvoreAtivos/` no addon.

## Regras que não podem falhar

- **Add-on Studio: todo método não privado de `@Controller` vira endpoint.** Controller só com endpoints `public`; regras em `@Component`. Tipo aninhado em assinatura não privada de controller quebra a geração do `*SPBean`. Confira `grep "public void" model/ejbsrc/**/<Nome>ControllerSPBean.java`.
- O usuário vem sempre da sessão (`UsuarioSessao`), nunca do front. Configuração global (`ESCOPO = 'G'`) só com permissão.
- `CODUSU 0` é o usuário SUP: o global é `ESCOPO = 'G'`, não "CODUSU = 0".
- Nada de domínio no core da lib; o que for Sankhya vai para `@sk-tecnologia/dev-kit-ui-sankhya` ou para o addon.
- HTML montado por string: escape (`DevKitUI.dom.escapeHtml`/`escapeAttr`). Cores só por tokens `--dk-*`.
- Não invente opção de componente: confira `references/api/<componente>.md`.
- Ajuste visual que vale para todas as telas vai **na lib** (core), nunca só no CSS de uma tela; documente em `docs/api/` e rode `npm run docs:llms`.
- Literal com acento em Java do addon: use escape Unicode (`\u00e7`) — o build do Add-on Studio não compila os fontes como UTF-8.

## Arquivos de referência

- `references/GUIA-TELAS.md` — passo a passo do front (seção 2), do Java à tela (seção 3, com exemplo completo de uma tela nova), peças genéricas do backend (seção 4), **padrão visual: barras, botões, abas e preferências (seção 5)**, checklist e problemas comuns.
- `references/BACKEND-SANKHYA.md` — `MTL_TELACONFIG` e jar do motor de telas: o que usamos, por que `MTL_TELA*` saiu, instalação.
- `references/api/crud-screen.md`, `grid-toolbar.md`, `linked-tabs.md`, `field-schema.md`, `sankhya-adapters.md`, `dynamic-panel.md`, `dynamic-fields.md`, `field-layout-editor.md`, `grid-column-config.md`, `data-grid.md`, `filter-panel.md`, `form-toolbar.md`, `search-modal.md`, `lookup-suggest.md`.
- Implementação de referência: addon `modulo-manutecao-skms-all-addon-2`:
  - `html5/MMS_OrdemServico/MMS_OrdemServico.js` (a mais completa: menu de ações com bloqueio por status, abas de tabela pelo dicionário, ⚡, sem paginação, totais);
  - `html5/MMS_NotaManutencao/MMS_NotaManutencao.js` (workflow com `extraButtons` à direita, registro bloqueado por status);
  - `html5/MMS_ApontamentoOs/MMS_ApontamentoOs.js` (tela simples, só resumo + abas);
  - `html5/MMS_ArvoreAtivos/` (sem listagem: árvore + DynamicPanel + LinkedTabs com moldura, engrenagem `mixed`);
  - `components/mms/BotoesTabela.js` (⚡) e `model/src/main/java/br/com/sktecnologia/mms/services/` (`CamposDinamicos*`, `PreferenciaTelaService`, `AbasGenericasConfig`, `BotoesTabela*`).
