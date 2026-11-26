# Plano de migração

Como levar os 18 componentes genéricos de `modulo-manutecao-skms-all-addon/vc/src/main/webapp/components/` para o `@sk-ui/core` sem regredir as 7 telas que estão em produção.

## As 4 amarras

Todo o trabalho que não é cópia está em uma destas quatro categorias.

### #1 — Globais da tela em handlers inline

`SkTree`, `SkPlanningTimeline` e `SkAgendaTecnicos` geram markup com `onclick="window.MmsArvoreAtivosCtrl.algo(...)"`. O motivo original é legítimo: atributo HTML inline roda fora do escopo do controller Angular. Mas isso faz o componente exigir que a tela publique um objeto com nome específico.

**Correção:** trocar handler inline por delegação de evento no container, com `data-*` carregando a identidade da linha/nó, e callbacks em `options`:

```js
// antes (no HTML gerado)
'<div onclick="window.MmsArvoreAtivosCtrl.selecionarNo(' + n.id + ')">'

// depois
'<div data-sk-no="' + n.id + '">'
// e, uma vez só, no construtor:
container.addEventListener('click', (ev) => {
    const no = ev.target.closest('[data-sk-no]');
    if (no) this.options.onSelecionarNo?.(no.dataset.skNo);
});
```

O listener no container sobrevive ao `innerHTML` dos filhos ser refeito — mesma técnica que o `SkDataGrid` já usa para o resize de coluna, e que foi aplicada ao `SkPaginador` no porte.

Caso especial: `SkTree` lê `window.MmsArvoreAtivos.NivelIcones` para o ícone de nível. Vira `options.iconeNivel(nome) -> string`, e o catálogo em si vai para `@sk-ui/sankhya` (a chave dele é `MMS_TRDNIV.ICONE`).

### #2 — Markup fixo exigido na tela

`SkSearchModal` espera que a tela já tenha no HTML os ids `#modalPesquisa`, `#modalPesquisaTitle`, `#inputPesquisaModal`, `#modalPesquisaBody`, `#btnFecharModalPesquisa` — hoje duplicados em 5 arquivos `.html`.

**Correção aplicada:** o componente constrói o próprio DOM em `document.body` na primeira instanciação, como `SkConfirmDialog` já fazia. Os ids antigos foram mantidos nos elementos criados, para não quebrar `onclick` inline que ainda os referencie.

Junto saiu a função global `window.selecionarItemPesquisa`, que o construtor publicava e que duas instâncias na mesma tela sobrescreviam uma da outra — virou delegação de evento no `<tbody>`.

### #3 — CSS definido fora de `components/`

14 classes usadas no JS dos componentes mas definidas no CSS das telas:

| Classes | Componente |
| --- | --- |
| `.campo-grupo`, `.campo-grupo-campos`, `.campo-grupo-titulo`, `.campo-widget`, `.mms-lookup-cod-lupa`, `.mms-lookup-desc`, `.mms-lookup-desc-wrap` | `SkCamposDinamicos` |
| `.mms-os-card-chevron`, `.mms-os-card-corpo`, `.mms-os-card-subtitulo`, `.mms-os-card-titulo`, `.mms-os-card-titulo-textos`, `.mms-os-aba-indisponivel` | `SkVinculoGenericoController` |
| `.btn-custom` | diversos |

Somam-se `.form-input`, `.form-label`, `.custom-scrollbar` e `.checkbox-custom` — já resolvidas em `src/styles/base.css`.

**Correção:** mover a regra para o `.css` do próprio componente, renomeando para o vocabulário `sk-`, e manter o nome antigo como alias enquanto as telas não forem atualizadas.

### #4 — CDN em runtime e utilitárias Tailwind

Resolvida de forma centralizada: ícones inline em `src/icons/`, e **nenhum Tailwind no core** — ver [ARQUITETURA.md](ARQUITETURA.md) §5. Regra para todo porte:

- nada de `<script src="https://...">`, `<i data-lucide>` ou `<ion-icon>` → use `icone('nome')`;
- nada de utilitária Tailwind no markup (`class="hidden flex-1 bg-white"`) → CSS próprio no `.css` do componente, com classe prefixada. Emitir `.hidden`/`.flex-1` a partir de uma biblioteca atropela o CSS de quem a consome.

---

## Ordem de porte

### Onda 0 — fatia vertical ✅ concluída

`SkToast` · `SkTooltip` · `SkConfirmDialog` · `SkPaginador` · `SkInfoCard`

Objetivo era validar a esteira inteira — build ESM + IIFE + CSS + `.d.ts`, wrapper React, dois playgrounds — antes do volume. Feito.

### Onda 1 — formulário (sem amarra, alto reuso) ✅ concluída

`SkCustomSelect` · `SkDatePicker` · `SkTreeEstrutura` · `SkTreeResizer`

Porte quase literal, com o algoritmo de posicionamento do `SkDatePicker` preservado integralmente. `SkTreeEstrutura` ganhou 11 testes unitários (`node --test`, sem dependência nova).

Foi esta onda que derrubou a decisão de manter Tailwind no build — ver [ARQUITETURA.md](ARQUITETURA.md) §5. A amarra #4 passa a ser: **nenhuma utilitária Tailwind no markup**; cada componente traz o próprio CSS prefixado.

### Onda 2 — listagem ✅ concluída

`SkFiltroColuna` · `SkFiltroLateral` · `SkGridColumnConfig` · `SkDataGrid` · `SkFileGallery`

Os três que o `SkDataGrid` consome entraram antes dele, como planejado. O grid era o item mais caro da migração (996 + 424 linhas, 33 utilitárias Tailwind) e foi o que mais mudou por dentro: **todos** os eventos viraram delegação no container, e os dois listeners permanentes em `document` do resize passaram a existir só durante o arrasto.

`SkFileGallery` continua sendo o único que faz rede (`fetch` + Blob): o core recebe a URL pronta e nunca monta endpoint.

Entrou junto, fora de ordem, o `SkSearchModal` — o `SkFiltroLateral` depende dele para o campo `tipo: 'pesquisa'`, então a amarra #2 foi desatada aqui em vez da onda 4.

### Onda 3 — toolbars e campos — parcial

`SkGridToolbar` ✅ · `SkFormToolbar` ✅ · `SkCamposDinamicos` ⏳

As duas toolbars entraram, e o menu de ações foi unificado em `src/internal/menu.js` + `menu.css`, compartilhado pelas duas — resolvendo a dependência não declarada em que o menu do `SkFormToolbar` só ficava estilizado se a tela também carregasse o CSS do `SkGridToolbar`. O botão-ícone e o botão de texto foram junto.

Falta o `SkCamposDinamicos`, que carrega a amarra #3 (7 classes no CSS das telas).

### Onda 4 — os que exigem refactor (amarra #1)

~~`SkSearchModal`~~ (antecipado para a onda 2) · `SkTree` + `SkTreeDragDrop` · `SkPlanningTimeline` + DragDrop · `SkAgendaTecnicos` + DragDrop

Última onda de propósito: é a única que muda comportamento interno, então entra quando a esteira já está rodada e as telas já consomem a lib para o resto.

A amarra #2 já está desatada (`SkSearchModal`). O que sobra aqui é a #1: os três componentes que geram `onclick="window.XxxCtrl.algo(...)"` no markup.

### Onda 5 — `@sk-ui/sankhya`

`SkPainelDinamico` + `LayoutTelaHelper` · `SkScreenConfigModal` · `SkVinculoConfigModal` · `SkVinculoGenericoController` · `NivelIcones`

### Faxina (pode rodar a qualquer momento, em paralelo)

Apagar do addon os 8 componentes mortos (`SkTable`, `SkModalDialog`, `SkAlert`, `SkFilterSelect`, `SkFilterMultiSelect`, `SkColorPalette`, `SkColorPickerPopover`, `SkColorUtils`) e abrir item para reescrever `SkColorUtils` + `SkColorPickerPopover` direto no core — são úteis e não têm equivalente vivo.

---

## Checklist por componente

Para cada componente portado:

- [ ] `src/components/SkX/SkX.js` + `SkX.css`, com o cabeçalho de doc da origem preservado (ele carrega o histórico de decisão de produto — "pedido 2026-11-11", etc.) e uma nota do que mudou no porte.
- [ ] Cores literais → `var(--sk-*)`; token novo, se necessário, entra em `tokens.css`.
- [ ] `<i data-lucide>` / `<ion-icon>` → `icone('nome')`; glifo que falte entra em `src/icons/index.js`.
- [ ] Classe de chassi vinda do CSS da tela → movida para o `.css` do componente ou para `base.css`.
- [ ] Global da tela → callback em `options` (amarra #1).
- [ ] Markup fixo exigido → componente cria o próprio DOM (amarra #2).
- [ ] Listeners por delegação no container, ligados uma vez.
- [ ] Utilitárias Tailwind do markup → CSS próprio prefixado (amarra #4).
- [ ] Teste em `packages/core/test/SkX.test.js` (Vitest + jsdom): render, interação,
      caminhos de erro e desmontagem. A cobertura do pacote não pode cair dos
      thresholds em `vitest.config.js`.
- [ ] Export em `src/index.js` **e** global em `src/global.js`.
- [ ] Wrapper em `@sk-ui/react`, quando fizer sentido como componente/hook — com
      teste em `packages/react/test/` cobrindo prop controlada, re-render sem
      duplicação e limpeza no unmount.
- [ ] Demo nos dois playgrounds.
- [ ] Linha atualizada em `docs/CATALOGO.md`.

## Como cortar sobre o addon

Migrar **uma tela por vez**, não um componente por vez — assim a reversão é um `git revert` de um arquivo de launcher.

1. Copiar `packages/core/dist/` para `vc/src/main/webapp/components/sk-ui/`.
2. No launcher da tela, trocar os `<script>`/`<link>` dos componentes já portados por `sk-ui.global.js` + `sk-ui.css`, **mantendo** os `<script>` dos ainda não portados.
3. Remover as tags de CDN (Lucide/Ionicons) só quando nenhum componente não-portado da tela depender delas.
4. Validar a tela no ambiente; só então passar para a próxima.

Enquanto houver componentes nos dois lugares, vale a regra: **o global vence** — quem carregar por último ganha `window.SkX`. Carregue `sk-ui.global.js` **depois** dos scripts antigos para que a versão da lib seja a efetiva, ou (melhor) remova o script antigo no mesmo commit.

## Distribuição

Publicação no registry npm privado (`artifacts-partners.sankhya.com.br`), versionada. O addon consome um `dist/` versionado copiado para dentro do repositório — não há `npm install` no build do Add-on Studio. Vale um script `tools/sync-addon.sh <caminho-do-addon>` para copiar `dist/` e evitar divergência manual.
