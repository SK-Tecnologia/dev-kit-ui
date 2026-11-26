# Catálogo de componentes da origem

Levantamento completo de `vc/src/main/webapp/components/` do `modulo-manutecao-skms-all-addon` em 2026-11-25: **31 pastas, 68 arquivos, ~15.100 linhas**. Destas, **23 estão vivas** (carregadas em algum `launcher/*.body`) e **8 são código morto**.

Coluna **Destino**: `core` = `@sk-ui/core`, `sankhya` = `@sk-ui/sankhya`, `descartar` = não vem.

---

## 1. Genéricos puros — portam quase 1:1

Sem dependência de global da tela, sem markup fixo exigido, sem contrato de backend.

| Componente | LOC (js+css) | Funcionalidades | Destino | Status |
| --- | --- | --- | --- | --- |
| **SkToast** | 128 + 135 | Toast no rodapé esquerdo; 4 tipos (success/error/warning/info); ícone em contorno; botão X; auto-fecha (3,6 s; 8 s para error/warning, que são "sticky"); ícone sobrescrevível por chamada; só um toast por vez | core | ✅ portado |
| **SkTooltip** | 144 + 34 | Substitui o `title` nativo via `data-sk-tooltip`; delegação global em `document`; aparece só após hover parado (1500 ms); segue o cursor; `position:fixed` em `body` (imune a `overflow:hidden`); clique/foco/scroll cancelam | core | ✅ portado (+ `atrasoMs` configurável, + `destruir()`) |
| **SkConfirmDialog** | 151 + 152 | Confirmação/alerta baseado em Promise; tipos danger/warning/info; `onlyOk` para bloqueio; textos de botão customizáveis; clique fora fecha | core | ✅ portado (+ fecha no Escape) |
| **SkPaginador** | 107 + 63 | "‹ anterior / X–Y de Z / próximo ›" + seletor 10/20/50/100 por página; some sozinho quando cabe em uma página; só dispara `onMudarPagina` | core | ✅ portado (+ delegação de eventos) |
| **SkInfoCard** | 48 + 58 | Card "ícone + título + corpo"; área de ações no header; estado vazio automático via `:empty::before` | core | ✅ portado (+ `children` JSX no wrapper React) |
| **SkCustomSelect** | 193 + 38 | Troca qualquer `<select>` por dropdown estilizado com check no item ativo; lista em `position:fixed` no `body` (nunca cortada por pai com overflow); abre para cima quando falta espaço abaixo; reentrante | core | ✅ portado (+ teclado, + escape de HTML) |
| **SkDatePicker** | 582 + 312 | Calendário popup para `<input type="text">`; três modos: `DATA` (dd/mm/aaaa), `DATA_HORA` (dd/mm/aaaa hh:mm) e `HORA` (hh:mm); máscara progressiva, tecla `h` = agora, e reposicionamento que foge de ancestral `overflow:hidden` | core | ✅ portado (+ idempotente, + `destruir()`, + Escape) |
| **SkSearchModal** | 147 + 10 | Modal de pesquisa "lupa" com lista código/descrição; filtro client-side; suporta busca server-side (re-chamar `open()`/`renderData()` a cada termo) | core | ✅ portado (+ constrói o próprio DOM — amarra #2; + escape; + Escape/Enter) |
| **SkFiltroColuna** | 323 + 186 | Popover "Filtrar: {coluna}" ancorado no funil do cabeçalho; condição + lista de valores com contagem e busca; "Selecionar todos"; Limpar/Aplicar; fecha em clique-fora/Escape; reposiciona no scroll/resize | core | ✅ portado (+ busca sem re-render do popover) |
| **SkFiltroLateral** | 341 + 193 | Painel lateral colapsável "Filtros rápidos"; dirigido por array de config (seções × campos); tipos texto/número/lista/data/período/pesquisa; accordion de seção única; "Aplicar" fixo no topo e botões de rodapé fixos | core | ✅ portado (+ corrige perda da descrição do lookup) |
| **SkDataGrid** | 996 + 424 | Grade de leitura com colunas configuráveis; redimensionar coluna com persistência em `localStorage`; edição inline de célula; ordenação por clique no cabeçalho; filtro por coluna (via SkFiltroColuna); seleção por clique e `onAbrirLinha` no duplo-clique; linha de totais em `<tfoot>`; modo `simples`; estado vazio | core | ✅ portado (+ 33 utilitárias Tailwind → CSS próprio; + delegação total) |
| **SkGridColumnConfig** | 675 + 404 | Modal "Configuração da grade" no padrão nativo Sankhya: duas listas (disponíveis/selecionadas), botões »/›/‹/« para mover, ⇈/↑/↓/⇊ para reordenar, Salvar/Cancelar/Restaurar padrão; overlay próprio | core | ✅ portado (+ ícones no lugar dos caracteres » › ‹ «) |
| **SkFileGallery** | 191 + 136 | Mosaico de cartões para documentos; imagem vira miniatura, demais tipos viram ícone colorido por extensão (PDF/DOC/XLS/XLSX/XML); download via `fetch`+Blob com fallback `window.open`; clique seleciona (não abre) | core | ✅ portado (+ delegação; + cor por token) |
| **SkGridToolbar** | 204 + 255 | Barra de ações estilo grid nativo: título/subtítulo, campo de pesquisa, e botões opcionais add/save/delete/duplicate/refresh/config/actions/imprimir/planoManutenção; menu "Ações" suspenso. Cada botão só renderiza se a callback for passada | core | ✅ portado (+ gating uniforme por callback) |
| **SkFormToolbar** | 190 + 68 | Faixa de botões de formulário: CRUD + navegação entre registros (primeiro/anterior/próximo/último) + engrenagem + menu de ações. Só renderiza HTML e liga eventos — o estado é de quem usa. Reaproveita as classes `.mms-toolbar-menu*` do SkGridToolbar | core | ✅ portado (+ virou classe mount/options) |
| **SkCamposDinamicos** | 219 | Builder de HTML + wiring para grupos de campos dinâmicos; um widget por tipo de campo (texto/lookup/data/lista/decimal/textarea); campos de pesquisa ganham widget de lupa (código + descrição) | core | pendente — ⚠️ amarra #3 |
| **SkTreeEstrutura** | 150 | Algoritmos puros sobre árvore em memória: montar hierarquia a partir de lista flat, ordenar irmãos, recalcular grau/sequência, localizar e mover nó. Sem DOM, sem framework — array in, array out | core | ✅ portado (11 testes unitários) |
| **SkTreeResizer** | 147 | Redimensiona um painel arrastando um trilho vertical; persiste a largura em `localStorage`; duplo clique restaura o padrão | core | ✅ portado (+ aceita elemento, + limites configuráveis, + `destruir()`, + CSS de arrasto) |

## 2. Genéricos presos a um global da tela — exigem refactor

O componente é genérico; o que o prende é o handler inline (`onclick=`, `ondragstart=`) chamando um objeto global que a *tela* publica. Correção: delegação de evento no container + callbacks em `options`.

| Componente | LOC | Global que o prende | Funcionalidades | Destino |
| --- | --- | --- | --- | --- |
| **SkTree** | 245 + 97 | `window.MmsArvoreAtivosCtrl`, `window.MmsArvoreAtivos.NivelIcones` | Árvore hierárquica via innerHTML (fora do digest do Angular); chevron de expansão; ícone por nível; badge de criticidade (A/B/C, com flag de exibição por nível); cor de texto por situação (INATIVO/REFORMA); drag and drop nativo | core |
| **SkTreeDragDrop** | 117 | callbacks (já desacoplado) | Decide se um nó pode ser movido (consulta SkTreeEstrutura) e avisa quem criou o controller | core |
| **SkPlanningTimeline** | 249 + 206 | `window.SkPlanningTimelineCtrl` | Metade direita de uma tela Gantt: grid "linhas × colunas de data" com barras arrastáveis; um único CSS Grid para cabeçalho + linhas (garante alinhamento de coluna); altura de linha recebida do host (para alinhar com uma árvore ao lado) | core |
| **SkPlanningTimelineDragDrop** | 99 | callbacks | Arrastar barra para outra célula/linha preservando a duração | core |
| **SkAgendaTecnicos** | 152 + 244 | `window.SkAgendaTecnicosCtrl` | Grid "linhas × colunas" com N cartões empilháveis por célula (vs. uma barra por intervalo no PlanningTimeline); não conhece domínio | core |
| **SkAgendaTecnicosDragDrop** | 70 | callbacks | "Cartão X foi solto na linha Y, coluna Z" | core |
| **SkTree/NivelIcones** | 142 | — | Catálogo de SVGs de ícone de nível (indústria, lista, cubo, chave inglesa, engrenagem); a chave vem de `MMS_TRDNIV.ICONE` | sankhya |

## 3. Acoplados ao produto Sankhya

Dependem do contrato de dados do ERP (`MTL_TELA` / `MTL_TELAABA` / `MTL_TELACAMPO`) ou de um `ApiService` específico do addon. São componentes de **produto**, não de UI genérica.

| Componente | LOC | Funcionalidades | Destino |
| --- | --- | --- | --- |
| **SkPainelDinamico** + `LayoutTelaHelper` | 217 + 70 | Motor de layout dinâmico: carrega abas/campos de `XxxControllerSP.renderizarTela` e renderiza em dois modos — `cartoes` (uma aba por vez, accordion, estado no controller Angular) ou `abas-fixas` (até 3 grupos simultâneos, stateless) | sankhya |
| **SkScreenConfigModal** | 1164 + 786 | Página inteira "Configuração da Tela" (não um modal): painel lateral com todos os campos ocultos de qualquer aba, corpo com as abas e os campos visíveis da aba ativa, reordenação, renomeação, agrupamento | sankhya |
| **SkVinculoConfigModal** | 1326 + 984 | Mesmo visual, domínio das abas de vínculo: cada aba lê de uma tabela diferente, então não há "mover campo entre abas" — só reordenar/ocultar/renomear/agrupar dentro da aba; "+" abre assistente de 3 passos para criar aba a partir de tabela ou view do dicionário | sankhya |
| **SkVinculoGenericoController** | 254 | Monta N cards recolhíveis (um por aba genérica configurada) com grade somente-leitura carregada sob demanda no primeiro expandir; host-agnóstico entre telas que exponham o mesmo contrato de `ApiService` | sankhya |

## 4. Código morto — leftovers do `modulo-dre-skms-addon`

Nunca carregados por nenhum launcher. São ES modules (`export default class`, `import … from`) copiados de um addon com bundler; neste addon, que é script clássico, jamais poderiam funcionar. Alguns referenciam custom elements (`<ds-select>`) que não existem aqui e uma família de ícones diferente.

| Componente | LOC | Observação |
| --- | --- | --- |
| **SkTable** | 458 + 12 | O que ele deveria fazer já é feito pelo `SkDataGrid`, melhor e em uso |
| **SkModalDialog** | 117 + 12 | Sobreposto por `SkConfirmDialog` + `SkSearchModal` |
| **SkAlert** | 101 + 12 | Sobreposto por `SkToast` |
| **SkFilterSelect** | 48 + 12 | Sobreposto por `SkCustomSelect` / `SkFiltroColuna` |
| **SkFilterMultiSelect** | 49 + 12 | idem |
| **SkColorPalette** | 72 + 12 | Decodifica cor em formato antigo ("1".."6") e novo (hex) do DRE; guarda "últimas cores" em `localStorage`. **Conceito aproveitável**, código não — é DRE-specific |
| **SkColorPickerPopover** | 280 + 12 | Seletor de cor livre completo (quadrado SB + slider de matiz + opacidade + hex + conta-gotas + últimas cores), sem lib externa. **Vale reescrever** como componente do core |
| **SkColorUtils** | 62 + 12 | Conversões puras hex ↔ rgba ↔ hsv. **Vale aproveitar** — é código puro, sem DOM |

> Recomendação: **apagar os 8 do addon** no mesmo commit em que a lib entrar, e abrir um item separado para reescrever `SkColorUtils` + `SkColorPickerPopover` direto no core (são úteis e não existem equivalentes vivos).

---

## Números

| | Vivos | Mortos | Total |
| --- | --- | --- | --- |
| Componentes (pastas) | 23 | 8 | 31 |
| Arquivos | 54 | 14 | 68 |
| Linhas | ~13.900 | ~1.200 | ~15.100 |

Destino: **18 → core** (17 já portados), **5 → sankhya**, **8 → descartar** (3 com conceito a reaproveitar).

> Portados em 2026-11-25 (ondas 0 a 3 parcial): SkToast, SkTooltip, SkConfirmDialog, SkPaginador,
> SkInfoCard, SkCustomSelect, SkDatePicker, SkTreeEstrutura, SkTreeResizer, SkSearchModal,
> SkFiltroColuna, SkFiltroLateral, SkGridColumnConfig, SkDataGrid, SkFileGallery, SkGridToolbar
> e SkFormToolbar. Falta ao core: **SkCamposDinamicos** (onda 3) e a família
> **SkTree/SkPlanningTimeline/SkAgendaTecnicos** (onda 4).
