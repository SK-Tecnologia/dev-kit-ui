# PlanningTimeline

> Grid "linhas × colunas de data" com barras arrastáveis (a metade direita de uma tela de planejamento/Gantt), num único CSS Grid; acompanha o controller `PlanningTimelineDragDrop` (move a barra preservando a duração) e os utilitários de data `diffDays`/`addDays`.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (`PlanningTimeline`, `PlanningTimelineDragDrop`, `diffDays`, `addDays`) · **React:** `<PlanningTimeline/>` e `usePlanningTimelineDragDrop()` · **Global (addon/CDN):** `window.PlanningTimeline`, `window.PlanningTimelineDragDrop` (também em `window.DevKitUI`; `diffDays`/`addDays` em `DevKitUI.dates`)

## Quando usar
- Barras de intervalo de datas (agendamentos, paradas, manutenções) por linha, alinhadas a um [Tree](tree.md) à esquerda.
- Uma barra por intervalo; várias barras de **um dia** no mesmo dia/linha são postas lado a lado automaticamente.
- **Não use** quando o modelo é "N cartões soltos por célula" (vários itens por recurso/dia, com backlog): use [ResourceSchedule](resource-schedule.md).
- **Não use** como calendário mensal com intervalos sobrepostos complexos: barras de vários dias que se cruzam se sobrepõem.

## Uso rápido
### ESM
```js
import {PlanningTimeline, PlanningTimelineDragDrop} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const rows = [{id: 'a', heightPx: 44}, {id: 'b', heightPx: 44}];
const columns = [
    {date: '2026-03-02', topLabel: 'SEG', dayLabel: '02'},
    {date: '2026-03-03', topLabel: 'TER', dayLabel: '03', today: true},
    {date: '2026-03-04', topLabel: 'QUA', dayLabel: '04'}
];
const bars = [{id: 1, rowId: 'a', start: '2026-03-02', end: '2026-03-03', label: 'Parada', color: '#2563eb'}];

const timeline = new PlanningTimeline({
    onBarSelect: (barId) => console.log('barra', barId),
    onCellClick: (rowId, date) => console.log('novo em', rowId, date)
});
new PlanningTimelineDragDrop({
    getBars: () => bars,
    onBarMove: ({bar, rowId, start, end}) => {
        Object.assign(bar, {rowId, start, end});   // o controller não muta nada
        timeline.render(rows, columns, bars);
    }
}).connect(timeline);

timeline.mount(document.getElementById('timeline'));
timeline.render(rows, columns, bars, {selectedId: 1});
```
### React
```jsx
import {useState} from 'react';
import {PlanningTimeline, usePlanningTimelineDragDrop} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Plano({rows, columns, initialBars}) {
    const [bars, setBars] = useState(initialBars);
    const dd = usePlanningTimelineDragDrop({
        getBars: () => bars,
        onBarMove: ({barId, rowId, start, end}) => setBars((bs) => bs.map((b) =>
            String(b.id) === String(barId) ? {...b, rowId, start, end} : b))
    });
    return <PlanningTimeline rows={rows} columns={columns} bars={bars} dragDrop={dd}
                             onBarSelect={(id) => console.log(id)} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="timeline" style="overflow:auto"></div>
<script>
    const timeline = new PlanningTimeline({onBarSelect: (id) => abrir(id)});
    timeline.mount(document.getElementById('timeline'));
    timeline.render(rows, columns, bars);
</script>
```

## Opções
### `PlanningTimelineOptions` (construtor)
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `onBarSelect` | `(barId: string) => void` | — | Ver Eventos. |
| `onCellClick` | `(rowId: string, date: string) => void` | — | Ver Eventos. |
| `onBarMove` | `({barId, rowId, date}) => void` | — | Ver Eventos. Com `PlanningTimelineDragDrop.connect`, é substituída. |
| `warningTooltip` | `string` | `'Pendência'` | Tooltip do ícone de alerta (`bar.warning`). |

### `render(rows, columns, bars, context?)`
`TimelineRow`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Mesmo id da linha correspondente na árvore ao lado. |
| `heightPx` | `number` | `44` | Altura da linha em px — meça do DOM da árvore para alinhar. |
| `highlighted` | `boolean` | `false` | Realça as células da linha. |

`TimelineColumn`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `date` | `string` | `'YYYY-MM-DD'`. Obrigatório. |
| `topLabel` | `string` | Linha de cima do cabeçalho (ex.: `'SEG'`). |
| `dayLabel` | `string` | Linha de baixo (ex.: `'12'`). |
| `weekend` | `boolean` | Fundo de fim de semana. |
| `today` | `boolean` | Destaque de hoje. |

`TimelineBar`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Identidade. |
| `rowId` | `string\|number` | — | Linha. |
| `start`, `end` | `string` | — | `'YYYY-MM-DD'`, inclusivos. |
| `color` | `string` | `'#64748b'` | Cor CSS da barra (publicada em `--dk-planning-timeline-bar-color`). |
| `label` | `string` | `''` | Texto (também vira tooltip). |
| `count` | `string\|number` | — | Bolinha de contagem; `0`/vazio não aparece. |
| `variant` | `'solid' \| 'outline' \| 'muted'` | `'solid'` | `solid` = fundo na cor; `outline` = fundo claro + faixa e texto na cor; `muted` = fundo claro + faixa na cor, texto neutro. |
| `warning` | `boolean` | `false` | Ícone de alerta. |
| `draggable` | `boolean` | `true` | `false` impede arrastar. |

`context`: `{selectedId?: string|number}` — barra destacada (comparada como texto).

### `PlanningTimelineDragDropOptions`
| Opção | Tipo | Descrição |
| --- | --- | --- |
| `getBars` | `() => TimelineBar[]` | Lista atual (função, não array fixo). |
| `onBarMove` | `({barId, rowId, start, end, bar}) => void` | Movimento válido: novo `start`/`end` já calculados (duração preservada). |

## Métodos
### PlanningTimeline
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new PlanningTimeline(options?)` | `PlanningTimeline` | — |
| `mount(el)` | `void` | Liga a delegação em `el` (uma vez por container) e redesenha com os últimos dados. |
| `render(rows, columns, bars, context?)` | `void` | Guarda e desenha. Sem colunas, limpa o container. |
| `clearDragOver()` | `void` | Remove o realce de célula-alvo. |
| `destroy()` | `void` | Solta os listeners (não limpa o HTML). |

### PlanningTimelineDragDrop
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new PlanningTimelineDragDrop(options)` | — | — |
| `moveBar(barId, rowId, start)` | `{ok, reason?: 'no-bar'\|'no-change', start?, end?}` | Acha a barra em `getBars()`, calcula `end = addDays(start, diffDays(bar.start, bar.end))` e chama `onBarMove`. Mesmo `start` e mesma linha = `no-change` (não chama). |
| `connect(timeline)` | `PlanningTimelineDragDrop` | Substitui `timeline.options.onBarMove` por `moveBar(barId, rowId, date)`. |

### Utilitários
| Função | Retorno | Descrição |
| --- | --- | --- |
| `diffDays(a, b)` | `number` | Dias inteiros de `a` até `b` (`'YYYY-MM-DD'`). Aritmética de calendário pura (UTC): não depende do fuso nem do horário de verão. |
| `addDays(date, days)` | `string` | `'YYYY-MM-DD'` somado de `days` (negativo subtrai). Independe do fuso. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onBarSelect` | `(barId: string)` | Clique numa barra. Só o id (string) — busque a barra você mesmo. Não muda a seleção: redesenhe com `context.selectedId`. |
| `onCellClick` | `(rowId: string, date: string)` | Clique numa célula vazia (área não coberta por barra). |
| `onBarMove` | `({barId, rowId, date})` | Barra solta numa célula. `date` é o **novo início**. Todos strings. |
| `PlanningTimelineDragDrop` → `onBarMove` | `({barId, rowId, start, end, bar})` | Depois do cálculo de duração. `bar` é o objeto original (não alterado). |

## React
- `<PlanningTimeline rows columns bars context dragDrop warningTooltip onBarSelect onCellClick onBarMove/>`. Mudar `rows`/`columns`/`bars`/`context`/`dragDrop` (identidade) redesenha.
- `dragDrop` (de `usePlanningTimelineDragDrop`) assume o `onBarMove` — a prop `onBarMove` é ignorada com ele.
- `usePlanningTimelineDragDrop(options)` devolve instância estável; `getBars`/`onBarMove` podem ser inline.
- O `ref` expõe `{instance}`.

## CSS
- Raiz: `.dk-planning-timeline-grid` (um CSS Grid; cabeçalho sticky). O container é seu: dê `overflow: auto` a ele.
- Cabeçalho: `.dk-planning-timeline-header-col`, `-header-day`, `-header-date`. Células: `.dk-planning-timeline-cell`, `--highlighted`, `--drop-target`. Comuns: `.dk-planning-timeline-weekend`, `.dk-planning-timeline-today`.
- Barras: `.dk-planning-timeline-bar`, `--outline`, `--muted`, `--selected`, `--dragging`, `-bar-label`, `-bar-count`, `-bar-warning`.
- Variável própria: `--dk-planning-timeline-bar-color` (inline por barra).
- Medidas fixas no JS: cabeçalho 45px, linha padrão 44px, dia `minmax(84px, 1fr)`.
- Tokens: `--dk-border*`, `--dk-surface`, `--dk-bg`, `--dk-brand`, `--dk-brand-light`, `--dk-brand-hover`, `--dk-text*`.

## Acessibilidade e teclado
Só mouse: barras e células são `<div>` sem `role`/`tabindex`; seleção, criação e movimento não têm equivalente por teclado. Tooltips via `data-dk-tooltip` (exigem `Tooltip.init()`).

## Armadilhas
- **Datas são strings `'YYYY-MM-DD'`**; as `columns` devem vir em ordem crescente de data.
- Barra parcialmente fora da janela é recortada na borda; barra **sem interseção** com nenhuma coluna (totalmente antes, depois, ou caindo inteira num buraco de datas puladas) é omitida.
- Se as colunas **pulam datas** (ex.: sem fins de semana), o início ancora na próxima coluna existente ≥ `start` e o fim na última coluna existente ≤ `end`.
- A expansão lateral (barras de um dia lado a lado) só acontece quando `start` é exatamente a data de uma coluna.
- Ids chegam como **string** nas callbacks (`barId`, `rowId`). `moveBar` compara por texto, mas `onBarMove` repassa `rowId` string — converta se o seu modelo usa número.
- A expansão lateral vale só para barras de um dia (`start === end`); barras de vários dias que se cruzam ficam sobrepostas.
- O drop só acontece em **célula** visível: a área coberta por uma barra não é alvo de drop.
- Nem o componente nem o controller mutam as barras: no `onBarMove` atualize seus dados e chame `render` (ou o estado React).
- `moveBar` com `barId` falsy (ex.: `0`) devolve `no-bar`.
