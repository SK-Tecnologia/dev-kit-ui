# Plano de migração

Como levar os componentes de `modulo-manutecao-skms-all-addon/vc/src/main/webapp/components/` para o `@sk-tecnologia/dev-kit-ui` sem regredir as 7 telas que estão em produção.

> **Estado:** as ondas 0 a 5 estão entregues. Os 18 genéricos previstos foram portados, e os 4 que o levantamento chamava de "produto Sankhya" (mais 4 do código morto) viraram 5 componentes genéricos novos — `DynamicPanel`, `FieldLayoutEditor`, `LazySections`, `MultiSelect` e `ColorPicker`. Falta só `NivelIcones` e os adaptadores do formato do ERP, em `@sk-tecnologia/dev-kit-ui-sankhya`.
>
> **A API pública foi traduzida para inglês** depois do porte: nomes de componente (`Paginador` → `Pagination`, `FiltroColuna` → `ColumnFilter`, `FiltroLateral` → `FilterPanel`, `CamposDinamicos` → `DynamicFields`, `AgendaTecnicos` → `ResourceSchedule`, `TreeEstrutura` → `TreeStructure`), arquivos em kebab-case (`column-filter/column-filter.js`), métodos (`destruir` → `destroy`, `abrir`/`fechar` → `open`/`close`, `iniciar` → `init`), opções, callbacks `on*`, enums e classes CSS. As regras e as tabelas completas estão em [`CONVENCOES.md`](CONVENCOES.md). Os nomes em português que aparecem abaixo em trechos de **origem** são do addon; os da lib são os atuais.

## As 4 amarras

Todo o trabalho que não é cópia está em uma destas quatro categorias.

### #1 — Globais da tela em handlers inline

`Tree`, `PlanningTimeline` e `ResourceSchedule` geram markup com `onclick="window.MmsArvoreAtivosCtrl.algo(...)"`. O motivo original é legítimo: atributo HTML inline roda fora do escopo do controller Angular. Mas isso faz o componente exigir que a tela publique um objeto com nome específico.

**Correção:** trocar handler inline por delegação de evento no container, com `data-*` carregando a identidade da linha/nó, e callbacks em `options`:

```js
// antes (no HTML gerado)
'<div onclick="window.MmsArvoreAtivosCtrl.selecionarNo(' + n.id + ')">'

// depois (como ficou em components/tree/tree.js)
'<div data-node-id="' + n.id + '">'
// e, uma vez só, no mount:
container.addEventListener('click', (ev) => {
    const linha = ev.target.closest('[data-node-id]');
    if (linha) this.options.onNodeSelect?.(linha.dataset.nodeId);
});
```

O listener no container sobrevive ao `innerHTML` dos filhos ser refeito — mesma técnica que o `DataGrid` já usa para o resize de coluna, e que foi aplicada ao `Pagination` no porte.

Caso especial: `Tree` lia `window.MmsArvoreAtivos.NivelIcones` para o ícone de nível. Virou `options.getIcon(node) -> string`, e o catálogo em si vai para `@sk-tecnologia/dev-kit-ui-sankhya` (a chave dele é `MMS_TRDNIV.ICONE`).

### #2 — Markup fixo exigido na tela

`SearchModal` espera que a tela já tenha no HTML os ids `#modalPesquisa`, `#modalPesquisaTitle`, `#inputPesquisaModal`, `#modalPesquisaBody`, `#btnFecharModalPesquisa` — hoje duplicados em 5 arquivos `.html`.

**Correção aplicada:** o componente constrói o próprio DOM em `document.body` na primeira instanciação, como `ConfirmDialog` já fazia. Os ids antigos foram mantidos nos elementos criados, para não quebrar `onclick` inline que ainda os referencie.

Junto saiu a função global `window.selecionarItemPesquisa`, que o construtor publicava e que duas instâncias na mesma tela sobrescreviam uma da outra — virou delegação de evento no `<tbody>`.

### #3 — CSS definido fora de `components/`

14 classes usadas no JS dos componentes mas definidas no CSS das telas:

| Classes | Componente |
| --- | --- |
| `.campo-grupo`, `.campo-grupo-campos`, `.campo-grupo-titulo`, `.campo-widget`, `.mms-lookup-cod-lupa`, `.mms-lookup-desc`, `.mms-lookup-desc-wrap` | `DynamicFields` |
| `.mms-os-card-chevron`, `.mms-os-card-corpo`, `.mms-os-card-subtitulo`, `.mms-os-card-titulo`, `.mms-os-card-titulo-textos`, `.mms-os-aba-indisponivel` | `VinculoGenericoController` (hoje `LazySections`, com CSS `.dk-lazy-sections-*` próprio) |
| `.btn-custom` | diversos |

Somam-se `.form-input`, `.form-label`, `.custom-scrollbar` e `.checkbox-custom` — já resolvidas em `src/styles/base.css`.

**Correção aplicada:** a regra foi para o `.css` do próprio componente, renomeada para o vocabulário `dk-` + nome do componente em kebab (`.dk-dynamic-fields-*`, `.dk-lazy-sections-*`). As classes compartilhadas ficaram em `base.css` (`dk-form-input`, `dk-form-label`, `dk-scrollbar`…).

### #4 — CDN em runtime e utilitárias Tailwind

Resolvida de forma centralizada: ícones inline em `src/icons/`, e **nenhum Tailwind no core** — ver [ARQUITETURA.md](ARQUITETURA.md) §5. Regra para todo porte:

- nada de `<script src="https://...">`, `<i data-lucide>` ou `<ion-icon>` → use `iconSvg('nome')`;
- nada de utilitária Tailwind no markup (`class="hidden flex-1 bg-white"`) → CSS próprio no `.css` do componente, com classe prefixada. Emitir `.hidden`/`.flex-1` a partir de uma biblioteca atropela o CSS de quem a consome.

---

## Ordem de porte

### Onda 0 — fatia vertical ✅ concluída

`Toast` · `Tooltip` · `ConfirmDialog` · `Pagination` · `InfoCard`

Objetivo era validar a esteira inteira — build ESM + IIFE + CSS + `.d.ts`, wrapper React, dois playgrounds — antes do volume. Feito.

### Onda 1 — formulário (sem amarra, alto reuso) ✅ concluída

`CustomSelect` · `DatePicker` · `TreeStructure` · `TreeResizer`

Porte quase literal, com o algoritmo de posicionamento do `DatePicker` preservado integralmente. `TreeStructure` ganhou 11 testes unitários (`node --test`, sem dependência nova).

Foi esta onda que derrubou a decisão de manter Tailwind no build — ver [ARQUITETURA.md](ARQUITETURA.md) §5. A amarra #4 passa a ser: **nenhuma utilitária Tailwind no markup**; cada componente traz o próprio CSS prefixado.

### Onda 2 — listagem ✅ concluída

`ColumnFilter` · `FilterPanel` · `GridColumnConfig` · `DataGrid` · `FileGallery`

Os três que o `DataGrid` consome entraram antes dele, como planejado. O grid era o item mais caro da migração (996 + 424 linhas, 33 utilitárias Tailwind) e foi o que mais mudou por dentro: **todos** os eventos viraram delegação no container, e os dois listeners permanentes em `document` do resize passaram a existir só durante o arrasto.

`FileGallery` continua sendo o único que faz rede (`fetch` + Blob): o core recebe a URL pronta e nunca monta endpoint.

Entrou junto, fora de ordem, o `SearchModal` — o `FilterPanel` depende dele para o campo `type: 'lookup'` (na origem, `tipo: 'pesquisa'`), então a amarra #2 foi desatada aqui em vez da onda 4.

### Onda 3 — toolbars e campos ✅ concluída

`GridToolbar` ✅ · `FormToolbar` ✅ · `DynamicFields` ✅

As duas toolbars entraram, e o menu de ações foi unificado em `src/internal/menu.js` + `menu.css`, compartilhado pelas duas — resolvendo a dependência não declarada em que o menu do `FormToolbar` só ficava estilizado se a tela também carregasse o CSS do `GridToolbar`. O botão-ícone e o botão de texto foram junto.

O `DynamicFields` desatou a amarra #3: as 7 classes que viviam no CSS das telas vieram para o CSS dele.

### Onda 4 — os que exigem refactor (amarra #1) ✅ concluída

~~`SearchModal`~~ (antecipado para a onda 2) · `Tree` + `TreeDragDrop` · `PlanningTimeline` + DragDrop · `ResourceSchedule` + DragDrop

Última onda de propósito: é a única que muda comportamento interno, então entra quando a esteira já está rodada e as telas já consomem a lib para o resto.

A amarra #1 caiu: nenhum dos três gera mais `onclick="window.XxxCtrl.algo(...)"` no markup — tudo é delegação no container, e os `*DragDrop` ficaram só com a decisão, sem DOM.

### Onda 5 — o que era "produto Sankhya" ✅ entregue como genérico

O plano era levar `PainelDinamico` + `LayoutTelaHelper`, `ScreenConfigModal`, `VinculoConfigModal` e `VinculoGenericoController` para `@sk-tecnologia/dev-kit-ui-sankhya`. No porte ficou claro que o acoplamento era só a ponta (o `ApiService` e o formato `MTL_TELA*`); o resto era UI genérica. Então eles entraram **no core**, sem nada de ERP:

| Origem | Hoje no core | O que saiu |
| --- | --- | --- |
| `PainelDinamico` + `LayoutTelaHelper` | `DynamicPanel` (+ `normalizeLayout`, `groupFields`) | `renderizarTela`, formato `MTL_TELA*`, estado no controller Angular |
| `ScreenConfigModal` + `VinculoConfigModal` | `FieldLayoutEditor` (`fieldScope: 'shared'` / `'perTab'`) | ~90% de código duplicado; assistente de tabela/view do dicionário virou `onCreateTab` + `searchSources` + `listSourceFields` |
| `VinculoGenericoController` | `LazySections` | `ApiService`, `obterChave()`, textos de "sem tabela vinculada" |

Pendente em `@sk-tecnologia/dev-kit-ui-sankhya`: `NivelIcones` e os **adaptadores** que traduzem o formato do ERP para as opções desses componentes.

### Faxina (pode rodar a qualquer momento, em paralelo)

Apagar do addon os 8 componentes mortos (`Table`, `ModalDialog`, `Alert`, `FilterSelect`, `FilterMultiSelect`, `ColorPalette`, `ColorPickerPopover`, `ColorUtils`). Os reaproveitáveis já foram reescritos no core: `MultiSelect` (de `FilterMultiSelect`), `ColorPicker` + funções de cor `isValidHex`/`hexToRgba`/`hexToHsv`/… e `getRecentColors`/`addRecentColor` (de `ColorPickerPopover`, `ColorUtils` e `ColorPalette`).

---

## Checklist por componente

Para cada componente portado:

- [ ] API pública em inglês, seguindo [`CONVENCOES.md`](CONVENCOES.md) (nome, opções, callbacks `on*`, enums, classes `.dk-x-*`).
- [ ] `src/components/x/x.js` + `x.css` (kebab-case), com o cabeçalho de doc da origem preservado (ele carrega o histórico de decisão de produto — "pedido 2026-11-11", etc.) e uma nota do que mudou no porte.
- [ ] Cores literais → `var(--dk-*)`; token novo, se necessário, entra em `tokens.css`.
- [ ] `<i data-lucide>` / `<ion-icon>` → `iconSvg('nome')`; glifo que falte entra em `src/icons/index.js`.
- [ ] Classe de chassi vinda do CSS da tela → movida para o `.css` do componente ou para `base.css`.
- [ ] Global da tela → callback em `options` (amarra #1).
- [ ] Markup fixo exigido → componente cria o próprio DOM (amarra #2).
- [ ] Listeners por delegação no container, ligados uma vez.
- [ ] Utilitárias Tailwind do markup → CSS próprio prefixado (amarra #4).
- [ ] Teste em `packages/core/test/x.test.js` (Vitest + jsdom): render, interação,
      caminhos de erro e desmontagem. A cobertura do pacote não pode cair dos
      thresholds em `vitest.config.js`.
- [ ] Export em `src/index.js` **e** global em `src/global.js`.
- [ ] Wrapper em `@sk-tecnologia/dev-kit-ui-react`, quando fizer sentido como componente/hook — com
      teste em `packages/react/test/` cobrindo prop controlada, re-render sem
      duplicação e limpeza no unmount.
- [ ] Página no site de exemplos (`examples/src/paginas/x.js`) e demo nos dois playgrounds.
- [ ] Linha atualizada em `docs/CATALOGO.md`.

## Como cortar sobre o addon

Migrar **uma tela por vez**, não um componente por vez — assim a reversão é um `git revert` de um arquivo de launcher.

1. Copiar `packages/core/dist/` para `vc/src/main/webapp/components/dev-kit-ui/`.
2. No launcher da tela, trocar os `<script>`/`<link>` dos componentes já portados por `dev-kit-ui.global.js` + `dev-kit-ui.css`, **mantendo** os `<script>` dos ainda não portados.
3. Remover as tags de CDN (Lucide/Ionicons) só quando nenhum componente não-portado da tela depender delas.
4. Validar a tela no ambiente; só então passar para a próxima.

Os nomes da lib não têm o prefixo `Sk` (`window.SkToast` → `window.Toast`, `.sk-*` → `.dk-*`), então script antigo e lib convivem sem se sobrescrever. Em compensação, **nada migra sozinho**, e não é só o nome do global: a API inteira foi traduzida. No mesmo commit em que remove o script antigo, troque nos controllers da tela:

| O quê | Exemplo (addon → lib) |
| --- | --- |
| Global | `window.SkToast` → `window.Toast`; `new window.SkConfirmDialog()` → `new window.ConfirmDialog()`; `window.SkPaginador` → `window.Pagination` |
| Método | `Tooltip.iniciar()` → `Tooltip.init()`; `ConfirmDialog.show()` → `open()`; `destruir()` → `destroy()`; `abrir()`/`fechar()` → `open()`/`close()` |
| Opção / callback | `linhas`/`colunas` → `rows`/`columns`; `titulo` → `title`; `onSelecionarLinha` → `onRowSelect`; `onMudarPagina` → `onPageChange` |
| Enum | `'DATA'`/`'DATA_HORA'`/`'HORA'` → `'date'`/`'datetime'`/`'time'` |
| CSS | `.sk-*`/`--sk-*` → `.dk-*`/`--dk-*` |
| Ícones | `iconSvg`, `ICONS`, `registerIcon`, `renderIcons` ficam em `window.DevKitUI.icons` |

A tabela completa de nomes está em [`CONVENCOES.md`](CONVENCOES.md).

### O formato do ERP não entra no core

O core recebe dados no formato genérico dele; o formato que o Sankhya devolve precisa ser traduzido antes:

| Formato Sankhya | Formato do core |
| --- | --- |
| nó `{codMap, codMapPai, filhos}` | `{id, parentId, children}` (`TreeStructure`, `Tree`) |
| tipos do dicionário (`PESQUISA`, `INTEIRO`, `DECIMAL`, `LISTA`…) | `'lookup'`, `'integer'`, `'decimal'`, `'list'`… (`DynamicFields`, `DynamicPanel`) |
| item de pesquisa `{cod, desc}` | `{code, description}` (`SearchModal`) |
| `linha.SEQUENCIA` como chave | `getRowKey: (row) => row.SEQUENCIA` (padrão é `id`) |
| `MTL_TELA` / `MTL_TELAABA` / `MTL_TELACAMPO` | `layout: {tabs: [{id, title, fields}]}` (`DynamicPanel`, `FieldLayoutEditor`) |

Essa tradução é trabalho de **adaptadores** em `@sk-tecnologia/dev-kit-ui-sankhya` (ainda a escrever). Até eles existirem, cada tela faz a conversão no próprio controller, no ponto em que recebe a resposta do `ServiceProxy`.

## Distribuição

Publicação no registry npm privado (`artifacts-partners.sankhya.com.br`), versionada. O addon consome um `dist/` versionado copiado para dentro do repositório — não há `npm install` no build do Add-on Studio. Vale um script `tools/sync-addon.sh <caminho-do-addon>` para copiar `dist/` e evitar divergência manual.
