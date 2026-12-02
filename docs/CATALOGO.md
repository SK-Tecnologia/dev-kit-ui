# Catálogo de componentes da origem

Levantamento completo de `vc/src/main/webapp/components/` do `modulo-manutecao-skms-all-addon` em 2026-11-25: **31 pastas, 68 arquivos, ~15.100 linhas**. Destas, **23 estão vivas** (carregadas em algum `launcher/*.body`) e **8 são código morto**.

Este documento é o levantamento da **origem**: os nomes (`PainelDinamico`, `ColorPickerPopover`, os `Sk*` do addon…) e as descrições de funcionalidade são os de lá, e ficam como registro histórico. As colunas **Destino** e **Status** refletem o que existe hoje na lib, com os nomes atuais — a API pública foi toda traduzida para inglês (ver [`CONVENCOES.md`](CONVENCOES.md)), então um nome de opção citado na descrição de origem (`onMudarPagina`, `atrasoMs`…) não é o nome de hoje.

Coluna **Destino**: `core` = `@sk-tecnologia/dev-kit-ui`, `sankhya` = `@sk-tecnologia/dev-kit-ui-sankhya`, `descartar` = não vem.

---

## 1. Genéricos puros — portam quase 1:1

Sem dependência de global da tela, sem markup fixo exigido, sem contrato de backend.

| Componente | LOC (js+css) | Funcionalidades | Destino | Status |
| --- | --- | --- | --- | --- |
| **Toast** | 128 + 135 | Toast no rodapé esquerdo; 4 tipos (success/error/warning/info); ícone em contorno; botão X; auto-fecha (3,6 s; 8 s para error/warning, que são "sticky"); ícone sobrescrevível por chamada; só um toast por vez | core | ✅ portado |
| **Tooltip** | 144 + 34 | Substitui o `title` nativo via `data-dk-tooltip`; delegação global em `document`; aparece só após hover parado (1500 ms); segue o cursor; `position:fixed` em `body` (imune a `overflow:hidden`); clique/foco/scroll cancelam | core | ✅ portado (+ `delayMs` configurável, + `destroy()`) |
| **ConfirmDialog** | 151 + 152 | Confirmação/alerta baseado em Promise; tipos danger/warning/info; `onlyOk` para bloqueio; textos de botão customizáveis; clique fora fecha | core | ✅ portado (+ fecha no Escape) |
| **Pagination** | 107 + 63 | "‹ anterior / X–Y de Z / próximo ›" + seletor 10/20/50/100 por página; some sozinho quando cabe em uma página; só dispara `onMudarPagina` | core | ✅ portado como `Pagination` (+ delegação de eventos; callback `onPageChange`) |
| **InfoCard** | 48 + 58 | Card "ícone + título + corpo"; área de ações no header; estado vazio automático via `:empty::before` | core | ✅ portado (+ `children` JSX no wrapper React) |
| **CustomSelect** | 193 + 38 | Troca qualquer `<select>` por dropdown estilizado com check no item ativo; lista em `position:fixed` no `body` (nunca cortada por pai com overflow); abre para cima quando falta espaço abaixo; reentrante | core | ✅ portado (+ teclado, + escape de HTML) |
| **DatePicker** | 582 + 312 | Calendário popup para `<input type="text">`; três modos: `DATA` (dd/mm/aaaa), `DATA_HORA` (dd/mm/aaaa hh:mm) e `HORA` (hh:mm); máscara progressiva, tecla `h` = agora, e reposicionamento que foge de ancestral `overflow:hidden` | core | ✅ portado (+ idempotente, + `destroy()`, + Escape; modos `'date'`/`'datetime'`/`'time'`) |
| **SearchModal** | 147 + 10 | Modal de pesquisa "lupa" com lista código/descrição; filtro client-side; suporta busca server-side (re-chamar `open()`/`renderData()` a cada termo) | core | ✅ portado (+ constrói o próprio DOM — amarra #2; + escape; + Escape/Enter; 0.3.0: layout em cartões com campos da tabela vinculada e engrenagem; autocomplete nos campos via `LookupSuggest`, componente novo) |
| **ColumnFilter** | 323 + 186 | Popover "Filtrar: {coluna}" ancorado no funil do cabeçalho; condição + lista de valores com contagem e busca; "Selecionar todos"; Limpar/Aplicar; fecha em clique-fora/Escape; reposiciona no scroll/resize | core | ✅ portado como `ColumnFilter` (+ busca sem re-render do popover) |
| **FilterPanel** | 341 + 193 | Painel lateral colapsável "Filtros rápidos"; dirigido por array de config (seções × campos); tipos texto/número/lista/data/período/pesquisa; accordion de seção única; "Aplicar" fixo no topo e botões de rodapé fixos | core | ✅ portado como `FilterPanel` (+ corrige perda da descrição do lookup) |
| **DataGrid** | 996 + 424 | Grade de leitura com colunas configuráveis; redimensionar coluna com persistência em `localStorage`; edição inline de célula; ordenação por clique no cabeçalho; filtro por coluna (via ColumnFilter); seleção por clique e `onAbrirLinha` no duplo-clique; linha de totais em `<tfoot>`; modo `simples`; estado vazio | core | ✅ portado (+ 33 utilitárias Tailwind → CSS próprio; + delegação total; `onRowOpen`, `plain`) |
| **GridColumnConfig** | 675 + 404 | Modal "Configuração da grade" no padrão nativo Sankhya: duas listas (disponíveis/selecionadas), botões »/›/‹/« para mover, ⇈/↑/↓/⇊ para reordenar, Salvar/Cancelar/Restaurar padrão; overlay próprio | core | ✅ portado (+ ícones no lugar dos caracteres » › ‹ «) |
| **FileGallery** | 191 + 136 | Mosaico de cartões para documentos; imagem vira miniatura, demais tipos viram ícone colorido por extensão (PDF/DOC/XLS/XLSX/XML); download via `fetch`+Blob com fallback `window.open`; clique seleciona (não abre) | core | ✅ portado (+ delegação; + cor por token) |
| **GridToolbar** | 204 + 255 | Barra de ações estilo grid nativo: título/subtítulo, campo de pesquisa, e botões opcionais add/save/delete/duplicate/refresh/config/actions/imprimir/planoManutenção; menu "Ações" suspenso. Cada botão só renderiza se a callback for passada | core | ✅ portado (+ gating uniforme por callback) |
| **FormToolbar** | 190 + 68 | Faixa de botões de formulário: CRUD + navegação entre registros (primeiro/anterior/próximo/último) + engrenagem + menu de ações. Só renderiza HTML e liga eventos — o estado é de quem usa. Reaproveita as classes `.mms-toolbar-menu*` do GridToolbar | core | ✅ portado (+ virou classe mount/options) |
| **DynamicFields** | 219 | Builder de HTML + wiring para grupos de campos dinâmicos; um widget por tipo de campo (texto/lookup/data/lista/decimal/textarea); campos de pesquisa ganham widget de lupa (código + descrição) | core | ✅ portado como `DynamicFields` (amarra #3 desatada) |
| **TreeStructure** | 150 | Algoritmos puros sobre árvore em memória: montar hierarquia a partir de lista flat, ordenar irmãos, recalcular grau/sequência, localizar e mover nó. Sem DOM, sem framework — array in, array out | core | ✅ portado como `TreeStructure` (`{id, parentId, children}`) |
| **TreeResizer** | 147 | Redimensiona um painel arrastando um trilho vertical; persiste a largura em `localStorage`; duplo clique restaura o padrão | core | ✅ portado (+ aceita elemento, + limites configuráveis, + `destroy()`, + CSS de arrasto) |

## 2. Genéricos presos a um global da tela — exigem refactor

O componente é genérico; o que o prende é o handler inline (`onclick=`, `ondragstart=`) chamando um objeto global que a *tela* publica. Correção: delegação de evento no container + callbacks em `options`.

| Componente | LOC | Global que o prende | Funcionalidades | Destino | Status |
| --- | --- | --- | --- | --- | --- |
| **Tree** | 245 + 97 | `window.MmsArvoreAtivosCtrl`, `window.MmsArvoreAtivos.NivelIcones` | Árvore hierárquica via innerHTML (fora do digest do Angular); chevron de expansão; ícone por nível; badge de criticidade (A/B/C, com flag de exibição por nível); cor de texto por situação (INATIVO/REFORMA); drag and drop nativo | core | ✅ portado (amarra #1 desatada) |
| **TreeDragDrop** | 117 | callbacks (já desacoplado) | Decide se um nó pode ser movido (consulta TreeStructure) e avisa quem criou o controller | core | ✅ portado |
| **PlanningTimeline** | 249 + 206 | `window.PlanningTimelineCtrl` | Metade direita de uma tela Gantt: grid "linhas × colunas de data" com barras arrastáveis; um único CSS Grid para cabeçalho + linhas (garante alinhamento de coluna); altura de linha recebida do host (para alinhar com uma árvore ao lado) | core | ✅ portado |
| **PlanningTimelineDragDrop** | 99 | callbacks | Arrastar barra para outra célula/linha preservando a duração | core | ✅ portado |
| **ResourceSchedule** | 152 + 244 | `window.ResourceScheduleCtrl` | Grid "linhas × colunas" com N cartões empilháveis por célula (vs. uma barra por intervalo no PlanningTimeline); não conhece domínio | core | ✅ portado como `ResourceSchedule` |
| **ResourceScheduleDragDrop** | 70 | callbacks | "Cartão X foi solto na linha Y, coluna Z" | core | ✅ portado como `ResourceScheduleDragDrop` |
| **Tree/NivelIcones** | 142 | — | Catálogo de SVGs de ícone de nível (indústria, lista, cubo, chave inglesa, engrenagem); a chave vem de `MMS_TRDNIV.ICONE` | sankhya | ✅ portado: o mesmo SVG sólido no registro do core (`level-factory`, `level-list`, `level-cube`, `level-construct`, `level-settings`, classe `dk-icon--solid`); catálogo e legado em `LEVEL_ICONS`/`mapLevelIcon` do `@sk-tecnologia/dev-kit-ui-sankhya` |

## 3. Eram "produto Sankhya" — viraram genéricos no core

O levantamento classificou estes quatro como componentes de **produto**: dependiam do contrato de dados do ERP (`MTL_TELA` / `MTL_TELAABA` / `MTL_TELACAMPO`) ou de um `ApiService` específico do addon. No porte, o acoplamento saiu e o que sobrou era UI genérica: o host entrega o layout/as seções prontas (ou uma função `load`/`loadSection`) e recebe intenções por callback. Traduzir o formato do ERP para essas opções fica para adaptadores em `@sk-tecnologia/dev-kit-ui-sankhya`.

| Componente da origem | LOC | Funcionalidades (na origem) | Destino | Status |
| --- | --- | --- | --- | --- |
| **PainelDinamico** + `LayoutTelaHelper` | 217 + 70 | Motor de layout dinâmico: carrega abas/campos de `XxxControllerSP.renderizarTela` e renderiza em dois modos — `cartoes` (uma aba por vez, accordion, estado no controller Angular) ou `abas-fixas` (até 3 grupos simultâneos, stateless) | core | ✅ portado como `DynamicPanel` (modos `'tabs'`/`'sections'`, estado na instância; `normalizeLayout`/`groupFields` exportados) |
| **ScreenConfigModal** | 1164 + 786 | Página inteira "Configuração da Tela" (não um modal): painel lateral com todos os campos ocultos de qualquer aba, corpo com as abas e os campos visíveis da aba ativa, reordenação, renomeação, agrupamento | core | ✅ portado como `FieldLayoutEditor` (`fieldScope: 'shared'`) |
| **VinculoConfigModal** | 1326 + 984 | Mesmo visual, domínio das abas de vínculo: cada aba lê de uma tabela diferente, então não há "mover campo entre abas" — só reordenar/ocultar/renomear/agrupar dentro da aba; "+" abre assistente de 3 passos para criar aba a partir de tabela ou view do dicionário | core | ✅ fundido no `FieldLayoutEditor` (`fieldScope: 'perTab'`; o assistente virou `onCreateTab` + `searchSources` + `listSourceFields`) |
| **VinculoGenericoController** | 254 | Monta N cards recolhíveis (um por aba genérica configurada) com grade somente-leitura carregada sob demanda no primeiro expandir; host-agnóstico entre telas que exponham o mesmo contrato de `ApiService` | core | ✅ portado como `LazySections` (`sections` + `loadSection`) |

## 4. Código morto — leftovers do `modulo-dre-skms-addon`

Nunca carregados por nenhum launcher. São ES modules (`export default class`, `import … from`) copiados de um addon com bundler; neste addon, que é script clássico, jamais poderiam funcionar. Alguns referenciam custom elements (`<ds-select>`) que não existem aqui e uma família de ícones diferente.

O código não veio, mas metade deles tinha uma ideia que faltava na lib — essa metade foi **reescrita** como componente genérico do core. A outra metade (`Table`, `ModalDialog`, `Alert`, `FilterSelect`) era sobreposta por componente vivo (`DataGrid`, `ConfirmDialog`/`SearchModal`, `Toast`, `CustomSelect`/`ColumnFilter`) e foi **descartada**: não tem página nem entra na lib.

| Componente | LOC | Observação | Destino | Status |
| --- | --- | --- | --- | --- |
| **FilterMultiSelect** | 49 + 12 | Label + "Todos" + `onChange(values[])`, sobre um `<ds-multi-select>` que nunca existiu | core | ✅ reescrito como `MultiSelect` |
| **ColorPalette** | 72 + 12 | Decodifica cor em formato antigo ("1".."6") e novo (hex) do DRE; guarda "últimas cores" em `localStorage` | core | ✅ o conceito virou `getRecentColors`/`addRecentColor`/`clearRecentColors` + `DEFAULT_COLOR_PALETTE` (sem o formato do DRE) |
| **ColorPickerPopover** | 280 + 12 | Seletor de cor livre completo (quadrado SB + slider de matiz + opacidade + hex + conta-gotas + últimas cores), sem lib externa | core | ✅ reescrito como `ColorPicker` (React: `<ColorInput/>`, `useColorPicker`) |
| **ColorUtils** | 62 + 12 | Conversões puras hex ↔ rgba ↔ hsv | core | ✅ portado como funções soltas (`isValidHex`, `normalizeHex`, `hexToRgba`, `rgbaToHex`, `rgbToHsv`, `hsvToRgb`, `hexToHsv`, `hsvToHex`; no addon, `DevKitUI.colorUtils`) |

> Recomendação: **apagar os 8 do addon** no mesmo commit em que a lib entrar. Os 4 reaproveitáveis já têm equivalente no core.

---

## Números

| | Vivos | Mortos | Total |
| --- | --- | --- | --- |
| Componentes (pastas) | 23 | 8 | 31 |
| Arquivos | 54 | 14 | 68 |
| Linhas | ~13.900 | ~1.200 | ~15.100 |

Destino, contando pela origem: **26 → core** (todos portados: os 18 genéricos previstos, os 4 que eram "produto Sankhya" e 4 dos mortos), **1 → sankhya** (`NivelIcones`, portado como `LEVEL_ICONS`/`mapLevelIcon` + glifos no core), **4 descartados** (`Table`, `ModalDialog`, `Alert`, `FilterSelect` — sobrepostos).

Na lib, esses 26 itens da origem viraram **23 componentes** no `@sk-tecnologia/dev-kit-ui`: os 18 previstos mais 5 novos — `MultiSelect`, `ColorPicker` (+ funções de cor), `FieldLayoutEditor` (funde dois), `LazySections` e `DynamicPanel`.
