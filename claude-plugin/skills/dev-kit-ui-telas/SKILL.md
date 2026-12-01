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
   - `store: DevKitUISankhya.createServerStore({call, screen, fallback: DevKitUI.schema.createLocalStore(...)})`.
3. **Backend Java** — seção 3 do guia ("Do Java à tela"), na ordem: `metadados.xml` (dicionário) → repository (`NativeSql`, parâmetros nomeados) → DTOs (`{request}`, Bean Validation) → service `@Controller` (só endpoints públicos) → testes → conferir o `*SPBean` gerado → `menu.xml` → ApiService.js → funções do `CrudScreen` (tabela 3.9 liga cada endpoint à opção da tela).
   Peças genéricas (seção 4), se a tela usa campos dinâmicos:
   - dicionário completo no `metadados.xml` (dataType, required, readOnly, fieldOptions, targetInstance, UITabName);
   - tabela em `CamposDinamicosCatalogo.TABELAS_PERMITIDAS`;
   - lupas especiais em `LookupDinamicoRegistry` (vários campos para a mesma tabela — a Sankhya guarda uma ligação por par de tabelas —, filtro fixo, descrição de outra tabela);
   - gravação filtrada por `colunasEditaveis(tabela)` + chave, com as regras de negócio no servidor (usuário da sessão, status, vínculos);
   - abas genéricas via `AbasGenericasConfig` (JSON na `MTL_TELACONFIG`), não `MTL_TELA*`.
4. **Testes**: Vitest/jsdom para lógica de front quando houver; JUnit + Mockito no padrão de `CamposDinamicosCatalogoTest`/`ApontamentoOsServiceTest`; `node --check` nos JS do addon; `npm run test:front`.
5. **Deploy e roteiro no navegador**: listar, filtrar, abrir; incluir/salvar/excluir em cada aba (apague o que criar em teste); lupas; as três engrenagens, conferindo a `MTL_TELACONFIG`.

## Regras que não podem falhar

- **Add-on Studio: todo método não privado de `@Controller` vira endpoint.** Controller só com endpoints `public`; regras em `@Component`. Tipo aninhado em assinatura não privada de controller quebra a geração do `*SPBean`. Confira `grep "public void" model/ejbsrc/**/<Nome>ControllerSPBean.java`.
- O usuário vem sempre da sessão (`UsuarioSessao`), nunca do front. Configuração global (`ESCOPO = 'G'`) só com permissão.
- `CODUSU 0` é o usuário SUP: o global é `ESCOPO = 'G'`, não "CODUSU = 0".
- Nada de domínio no core da lib; o que for Sankhya vai para `@sk-tecnologia/dev-kit-ui-sankhya` ou para o addon.
- HTML montado por string: escape (`DevKitUI.dom.escapeHtml`/`escapeAttr`). Cores só por tokens `--dk-*`.
- Não invente opção de componente: confira `references/api/<componente>.md`.

## Arquivos de referência

- `references/GUIA-TELAS.md` — passo a passo do front (seção 2), do Java à tela (seção 3, com exemplo completo de uma tela nova), peças genéricas do backend (seção 4), checklist e problemas comuns.
- `references/api/crud-screen.md`, `linked-tabs.md`, `field-schema.md`, `sankhya-adapters.md`, `dynamic-panel.md`, `dynamic-fields.md`, `field-layout-editor.md`, `grid-column-config.md`, `data-grid.md`, `filter-panel.md`, `form-toolbar.md`.
- Implementação de referência: addon `modulo-manutecao-skms-all-addon-2`, tela `vc/src/main/webapp/html5/MMS_ApontamentoOs/MMS_ApontamentoOs.js` e `model/src/main/java/br/com/sktecnologia/mms/services/` (`CamposDinamicos*`, `PreferenciaTelaService`, `AbasGenericasConfig`).
