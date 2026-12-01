# ResourceSchedule

> Grid "recursos × colunas" com N cartões empilháveis por célula, coluna-balde de pendentes (backlog), capacidade por célula e arrastar-e-soltar; acompanha o controller `ResourceScheduleDragDrop`.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (`ResourceSchedule`, `ResourceScheduleDragDrop`) · **React:** `<ResourceSchedule/>` e `useResourceScheduleDragDrop()` · **Global (addon/CDN):** `window.ResourceSchedule`, `window.ResourceScheduleDragDrop` (também em `window.DevKitUI`)

## Quando usar
- Distribuir itens (ordens, tarefas, visitas) entre recursos (técnicos, equipes, máquinas) por dia, com vários itens na mesma célula.
- Balde de "não atribuídos" (`backlog: true`) e linha que só serve de origem (`dropDisabled`).
- **Não use** para barras com duração em dias (início/fim): use [PlanningTimeline](planning-timeline.md).
- **Não use** para listagem tabular: use [DataGrid](data-grid.md).

## Uso rápido
### ESM
```js
import {ResourceSchedule, ResourceScheduleDragDrop} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const rows = [
    {id: 'sem', title: 'Sem responsável', dropDisabled: true},
    {id: 't1', title: 'Ana', subtitle: 'Elétrica', badges: ['NR10']}
];
const columns = [
    {key: 'backlog', topLabel: 'PENDENTES', backlog: true},
    {key: '2026-03-02', topLabel: 'SEG', dayLabel: '02'},
    {key: '2026-03-03', topLabel: 'TER', dayLabel: '03', today: true}
];
const cards = [{id: 10, rowId: 'sem', columnKey: 'backlog', tag: 'OS', tagColor: '#2563eb', title: '1001'}];

const agenda = new ResourceSchedule({onCardSelect: (id) => abrir(id)});
new ResourceScheduleDragDrop({
    getCards: () => cards,
    onCardMove: ({card, rowId, columnKey}) => {
        Object.assign(card, {rowId, columnKey});   // o controller não muta nada
        agenda.render(rows, columns, cards);
    }
}).connect(agenda);

agenda.mount(document.getElementById('agenda'));
agenda.render(rows, columns, cards, {capacityByCell: {'t1::2026-03-02': '2/8h'}});
```
### React
```jsx
import {useState} from 'react';
import {ResourceSchedule, useResourceScheduleDragDrop} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Agenda({rows, columns, initialCards}) {
    const [cards, setCards] = useState(initialCards);
    const dd = useResourceScheduleDragDrop({
        getCards: () => cards,
        onCardMove: ({cardId, rowId, columnKey}) => setCards((cs) => cs.map((c) =>
            String(c.id) === String(cardId) ? {...c, rowId, columnKey} : c))
    });
    return <ResourceSchedule rows={rows} columns={columns} cards={cards} dragDrop={dd} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="agenda" style="overflow:auto"></div>
<script>
    const agenda = new ResourceSchedule({onCardSelect: (id) => abrir(id)});
    agenda.mount(document.getElementById('agenda'));
    agenda.render(rows, columns, cards);
</script>
```

## Opções
### `ResourceScheduleOptions` (construtor)
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `onCardSelect` | `(cardId: string) => void` | — | Ver Eventos. |
| `onCardMove` | `({cardId, rowId, columnKey}) => void` | — | Ver Eventos. Com `ResourceScheduleDragDrop.connect`, é substituída. |
| `onCellClick` | `(rowId: string, columnKey: string) => void` | — | Ver Eventos. |

### `render(rows, columns, cards, context?)`
`ScheduleRow`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | `string\|number` | Identidade. |
| `title` | `string` | Nome do recurso (coluna fixa à esquerda). |
| `subtitle` | `string` | Linha menor. |
| `badges` | `string[]` | Etiquetas de texto do recurso. |
| `dropDisabled` | `boolean` | Linha só de origem: não aceita drop nem dispara `onCellClick`. |

`ScheduleColumn`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `key` | `string` | Identidade da coluna (data, `'backlog'`…). Obrigatório. |
| `topLabel`, `dayLabel` | `string` | Cabeçalho em duas linhas. |
| `backlog` | `boolean` | Coluna-balde: mais larga e sem capacidade. |
| `weekend` | `boolean` | Fundo de fim de semana. |
| `today` | `boolean` | Destaque no cabeçalho. |

`ScheduleCard`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Identidade. |
| `rowId` | `string\|number` | — | Linha. |
| `columnKey` | `string` | — | Coluna. |
| `tag` | `string` | — | Etiqueta curta à esquerda do título. |
| `tagColor` | `string` | `'#94a3b8'` | Cor CSS da etiqueta (cor de dado). |
| `title` | `string` | `''` | Título. |
| `subtitle` | `string` | — | Linha menor. |
| `badges` | `{text, variant?: 'danger'\|'warning'\|'neutral'}[]` | — | Pílulas (padrão `neutral`). |
| `overdue` | `boolean` | `false` | Alerta de atraso. |
| `overdueText` | `string` | `'Atrasada'` | Texto do alerta. |
| `statusText` | `string` | — | Status com bolinha colorida. |
| `statusColor` | `string` | `'#94a3b8'` | Cor da bolinha. |
| `draggable` | `boolean` | `true` | `false` impede arrastar. |

`context`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `capacityByCell` | `Object<string, string>` | Texto de capacidade por célula, chave **`` `${rowId}::${columnKey}` ``**. Ignorado em colunas `backlog`. |
| `selectedId` | `string\|number` | Cartão destacado (comparado como texto). |

### `ResourceScheduleDragDropOptions`
| Opção | Tipo | Descrição |
| --- | --- | --- |
| `getCards` | `() => ScheduleCard[]` | Opcional. Com ela, soltar no mesmo lugar não é movimento e `card` é entregue no evento; sem ela, todo drop é movimento e `card` vem `null`. |
| `onCardMove` | `({cardId, rowId, columnKey, card}) => void` | Movimento válido. |

## Métodos
### ResourceSchedule
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new ResourceSchedule(options?)` | `ResourceSchedule` | — |
| `mount(el)` | `void` | Liga a delegação em `el` (uma vez por container) e redesenha com os últimos dados. |
| `render(rows, columns, cards, context?)` | `void` | Guarda e desenha. Sem colunas, limpa o container. |
| `clearDragOver()` | `void` | Remove o realce de célula-alvo. |
| `destroy()` | `void` | Solta os listeners (não limpa o HTML). |

### ResourceScheduleDragDrop
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new ResourceScheduleDragDrop(options?)` | — | — |
| `moveCard(cardId, rowId, columnKey)` | `{ok, reason?: 'no-card'\|'no-change'}` | Valida e chama `onCardMove`. `no-card`: `cardId` falsy, `rowId`/`columnKey` nulos, ou (com `getCards`) cartão inexistente. |
| `connect(agenda)` | `ResourceScheduleDragDrop` | Substitui `agenda.options.onCardMove` por `moveCard`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onCardSelect` | `(cardId: string)` | Clique num cartão. Não muda a seleção: redesenhe com `context.selectedId`. |
| `onCellClick` | `(rowId: string, columnKey: string)` | Clique numa célula (fora de cartão) de linha que aceita drop. |
| `onCardMove` | `({cardId, rowId, columnKey})` | Cartão solto numa célula de linha que aceita drop. Todos strings. |
| `ResourceScheduleDragDrop` → `onCardMove` | `({cardId, rowId, columnKey, card})` | Depois da validação. `card` é o objeto original (ou `null` sem `getCards`). |

## React
- `<ResourceSchedule rows columns cards context dragDrop onCardSelect onCardMove onCellClick/>`. Mudar `rows`/`columns`/`cards`/`context`/`dragDrop` (identidade) redesenha.
- `dragDrop` (de `useResourceScheduleDragDrop`) assume o `onCardMove` — a prop `onCardMove` é ignorada com ele.
- `useResourceScheduleDragDrop(options)` devolve instância estável; callbacks podem ser inline.
- O `ref` expõe `{instance}`.

## CSS
- Sem raiz própria: escreve `.dk-resource-schedule-header` + `.dk-resource-schedule-body` no seu container (dê `overflow: auto` a ele). Cabeçalho sticky no topo; coluna de rótulo sticky à esquerda.
- Linha: `.dk-resource-schedule-row`, `--drop-disabled`, `.dk-resource-schedule-label-col`, `-label-title`, `-label-subtitle`, `-label-badges`.
- Célula: `.dk-resource-schedule-cell`, `--drop-target`, `.dk-resource-schedule-capacity`; comuns `.dk-resource-schedule-backlog`, `-weekend`, `-today`.
- Cartão: `.dk-resource-schedule-card`, `--selected`, `--dragging`, `-card-top`, `-card-tag`, `-card-title`, `-card-subtitle`, `-card-badges`, `-card-overdue`, `-card-status`, `.dk-resource-schedule-status-dot`, `.dk-resource-schedule-badge` (`--danger`, `--warning`).
- Larguras fixas no JS: rótulo `minmax(200px, 240px)`, backlog `minmax(190px, 230px)`, dia `minmax(120px, 1fr)`.
- Tokens: `--dk-surface`, `--dk-bg`, `--dk-border*`, `--dk-text*`, `--dk-brand`, `--dk-brand-light`, `--dk-brand-hover`, `--dk-warning-bg`, `--dk-danger-hover`.

## Acessibilidade e teclado
Só mouse: cartões e células são `<div>` sem `role`/`tabindex`; não há seleção nem movimento por teclado.

## Armadilhas
- A chave da célula é **`rowId + '::' + columnKey`** (concatenação de texto) — monte `capacityByCell` exatamente assim.
- Cartão cujo `rowId`/`columnKey` não bate com nenhuma linha/coluna simplesmente **não aparece** (sem aviso).
- Linha `dropDisabled` ainda mostra os seus cartões e deixa arrastá-los para fora; só não é destino nem clicável.
- Ids chegam como **string** nas callbacks; converta se o seu modelo usa número.
- Nem o componente nem o controller mutam os cartões: atualize seus dados e chame `render` (ou o estado React).
- `moveCard` com `cardId` falsy (ex.: `0`) devolve `no-card`.
