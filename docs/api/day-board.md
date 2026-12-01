# DayBoard

> Quadro "uma coluna por dia" (kanban): cartões arrastáveis entre colunas e uma paleta de recursos que, soltos dentro de um cartão, viram chips nele (N recursos por cartão, um destacado); acompanha o controller `DayBoardDragDrop`.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (`DayBoard`, `DayBoardDragDrop`) · **React:** `<DayBoard/>` e `useDayBoardDragDrop()` · **Global (addon/CDN):** `window.DayBoard`, `window.DayBoardDragDrop` (também em `window.DevKitUI`)

## Quando usar
- Programar itens (ordens, tarefas, visitas) por dia e alocar **vários** recursos (pessoas, equipes, máquinas) em cada item.
- Coluna-balde de "não programados" (`backlog: true`) e paleta lateral de recursos arrastáveis.
- **Não use** quando cada item tem um único dono e a grade é recurso × dia: use [ResourceSchedule](resource-schedule.md).
- **Não use** para barras com duração em dias (início/fim): use [PlanningTimeline](planning-timeline.md).

## Uso rápido
### ESM
```js
import {DayBoard, DayBoardDragDrop} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const quadro = new DayBoard({
    columns: [
        {key: 'backlog', topLabel: 'Não', dayLabel: 'programadas', backlog: true},
        {key: '2026-11-30', topLabel: 'SEG', dayLabel: '30/11', today: true, footer: '6h previstas'}
    ],
    cards: [
        {id: 'c1', columnKey: 'backlog', tag: 'A', tagColor: '#ef4444', title: 'Prensa', subtitle: '4h'},
        {id: 'c2', columnKey: '2026-11-30', title: 'Envasadora',
            chips: [{id: 'r1', text: 'Ana', highlighted: true}, {id: 'r2', text: 'Bruno', warning: 'Sobrecarga'}]}
    ],
    resources: [{id: 'r1', title: 'Ana', subtitle: 'Mecânica', info: '6 / 8h', badges: ['Solda']}],
    texts: {highlight: 'Tornar responsável', highlighted: 'Responsável'},
    onCardSelect: (cardId) => selecionar(cardId),
    onChipRemove: ({cardId, chipId}) => api.remover(cardId, chipId).then(recarregar),
    onChipHighlight: ({cardId, chipId}) => api.destacar(cardId, chipId).then(recarregar)
});

new DayBoardDragDrop({
    getCards: () => quadro.options.cards,
    onCardMove: ({cardId, columnKey}) => api.mover(cardId, columnKey).then(recarregar),
    onResourceDrop: ({resourceId, cardId}) => api.alocar(resourceId, cardId).then(recarregar)
}).connect(quadro);

quadro.mount(document.getElementById('quadro'));
quadro.mountPalette(document.getElementById('paleta')); // opcional: paleta fora do quadro

function recarregar(dados) {
    Object.assign(quadro.options, {cards: dados.cards, resources: dados.resources});
    quadro.mount(document.getElementById('quadro')); // redesenha quadro e paleta
}
```
### React
```jsx
import {useState} from 'react';
import {DayBoard, useDayBoardDragDrop} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Programacao({columns, resources, initialCards}) {
    const [cards, setCards] = useState(initialCards);
    const [sel, setSel] = useState(null);
    const dd = useDayBoardDragDrop({
        getCards: () => cards,
        onCardMove: ({cardId, columnKey}) => setCards((cs) => cs.map((c) =>
            String(c.id) === cardId ? {...c, columnKey} : c)),
        onResourceDrop: ({resourceId, cardId}) => setCards((cs) => cs.map((c) =>
            String(c.id) === cardId ? {...c, chips: [...(c.chips || []), {id: resourceId, text: resourceId}]} : c))
    });
    return <DayBoard columns={columns} cards={cards} resources={resources} selectedId={sel}
                     dragDrop={dd} onCardSelect={setSel} style={{height: 480}} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="quadro" style="height:520px"></div>
<div id="paleta"></div>
<script>
    const quadro = new DayBoard({columns, cards, resources, onCardSelect: (id) => abrir(id)});
    new DayBoardDragDrop({getCards: () => quadro.options.cards, onCardMove: mover, onResourceDrop: alocar}).connect(quadro);
    quadro.mount(document.getElementById('quadro'));
    quadro.mountPalette(document.getElementById('paleta'));
</script>
```

## Opções
### `DayBoardOptions` (construtor)
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `columns` | `DayBoardColumn[]` | `[]` | Colunas, na ordem. |
| `cards` | `DayBoardCard[]` | `[]` | Cartões; cada um vai para a coluna `columnKey`. |
| `resources` | `DayBoardResource[]` | — | Paleta. Sem array, não há paleta. Com array e sem `mountPalette`, sai à esquerda das colunas. |
| `selectedId` | `string\|number` | — | Cartão destacado (comparado como texto). |
| `texts` | `DayBoardTexts` | ver abaixo | Textos exibidos. |
| `onCardSelect` | `(cardId: string) => void` | — | Ver Eventos. |
| `onCardMove` | `({cardId, columnKey, fromColumnKey}) => void` | — | Ver Eventos. Com `DayBoardDragDrop.connect`, é substituída. |
| `onResourceDrop` | `({resourceId, cardId}) => void` | — | Ver Eventos. Com `DayBoardDragDrop.connect`, é substituída. |
| `onChipRemove` | `({cardId, chipId}) => void` | — | Ver Eventos. **Sem ela, o X do chip não é desenhado.** |
| `onChipHighlight` | `({cardId, chipId, highlighted}) => void` | — | Ver Eventos. **Sem ela, a estrela não é botão** (o chip destacado só mostra a estrela). |

`DayBoardColumn`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `key` | `string` | Identidade (data ISO, `'backlog'`…). Obrigatório. |
| `topLabel`, `dayLabel` | `string` | Cabeçalho em duas linhas ("SEG" / "30/11"). |
| `footer` | `string` | Texto pequeno sob o cabeçalho ("6h previstas"). |
| `backlog` | `boolean` | Coluna-balde: mais larga, fundo próprio e texto de vazio `texts.emptyBacklog`. |
| `weekend` | `boolean` | Fundo de fim de semana. |
| `today` | `boolean` | Destaque na data. |
| `emptyText` | `string` | Texto da coluna vazia (sobrepõe `texts`). |

`DayBoardCard`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Identidade. |
| `columnKey` | `string` | — | Coluna onde está. |
| `tag` | `string` | — | Etiqueta curta à esquerda do título. |
| `tagColor` | `string` | `var(--dk-text-faint)` | Cor CSS da etiqueta (cor de dado). |
| `title` | `string` | `''` | Título (uma linha, com reticências). |
| `subtitle` | `string` | — | Segunda linha. |
| `badges` | `{text, variant?: 'success'\|'danger'\|'warning'\|'info'\|'neutral'}[]` | — | Pílulas (padrão `neutral`). |
| `chips` | `DayBoardChip[]` | — | Recursos alocados no cartão. |
| `chipsEmptyText` | `string` | `texts.emptyChips` | Texto quando não há chips. |
| `statusText` | `string` | — | Status com bolinha colorida no rodapé. |
| `statusColor` | `string` | `var(--dk-text-faint)` | Cor da bolinha. |
| `draggable` | `boolean` | `true` | `false` impede arrastar o cartão. |
| `acceptsResources` | `boolean` | `true` | `false`: recurso não pode ser solto nele. |

`DayBoardChip`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Normalmente o id do recurso alocado (o `DayBoardDragDrop` usa isso para detectar duplicado). |
| `text` | `string` | — | Rótulo. |
| `highlighted` | `boolean` | `false` | Destaque (ex.: responsável): estrela cheia, fundo da marca. |
| `warning` | `string` | — | Pinta o chip de vermelho e vira tooltip (`data-dk-tooltip`). |
| `removable` | `boolean` | `true` | `false` esconde o X (só vale com `onChipRemove`). |

`DayBoardResource`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Identidade (vai em `onResourceDrop`). |
| `title` | `string` | — | Nome. |
| `subtitle` | `string` | — | Linha menor, em caixa alta. |
| `info` | `string` | — | Texto à direita ("6 / 8h"). |
| `badges` | `Array<string \| {text, variant?}>` | — | Pílulas. |
| `draggable` | `boolean` | `true` | `false` mostra o item esmaecido e não arrastável. |

`DayBoardTexts`
| Chave | Padrão |
| --- | --- |
| `emptyColumn` | `'Arraste um cartão para cá'` |
| `emptyBacklog` | `'Nenhum cartão pendente'` |
| `emptyChips` | `'Arraste recursos para cá'` |
| `emptyResources` | `'Nenhum recurso disponível.'` |
| `highlight` | `'Destacar'` (tooltip da estrela num chip não destacado) |
| `highlighted` | `'Destacado'` (tooltip da estrela num chip destacado) |
| `removeChip` | `'Remover'` |

### `DayBoardDragDropOptions`
| Opção | Tipo | Descrição |
| --- | --- | --- |
| `getCards` | `() => DayBoardCard[]` | Opcional. Com ela: soltar na mesma coluna não é movimento, recurso que já é chip do cartão não é alocação, e `card` é entregue no evento. Sem ela, todo drop é repassado com `card: null`. |
| `onCardMove` | `({cardId, columnKey, fromColumnKey, card}) => void` | Movimento válido. |
| `onResourceDrop` | `({resourceId, cardId, card}) => void` | Alocação válida. |

## Métodos
### DayBoard
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new DayBoard(options?)` | `DayBoard` | — |
| `mount(el)` | `void` | Liga a delegação em `el` (uma vez por container) e desenha quadro e paleta com as `options` atuais. |
| `mountPalette(el)` | `void` | Desenha a paleta em `el` (ex.: um InfoCard lateral) em vez de dentro do quadro. Idempotente. |
| `clearDragOver()` | `void` | Remove o realce de coluna/cartão-alvo. |
| `destroy()` | `void` | Solta os listeners (não limpa o HTML). |

### DayBoardDragDrop
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new DayBoardDragDrop(options?)` | — | — |
| `moveCard(cardId, columnKey)` | `{ok, reason?: 'no-card'\|'no-change'}` | Valida e chama `onCardMove`. |
| `dropResource(resourceId, cardId)` | `{ok, reason?: 'no-resource'\|'no-card'\|'not-accepted'\|'duplicate'}` | Valida e chama `onResourceDrop`. |
| `connect(quadro)` | `DayBoardDragDrop` | Substitui `quadro.options.onCardMove` e `onResourceDrop` por `moveCard`/`dropResource`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onCardSelect` | `(cardId: string)` | Clique num cartão (fora dos botões do chip). Não muda a seleção: redesenhe com `selectedId`. |
| `onCardMove` | `({cardId, columnKey, fromColumnKey})` | Cartão solto numa coluna (em qualquer ponto dela, inclusive sobre outro cartão). Dispara mesmo na própria coluna — use o `DayBoardDragDrop` para filtrar. |
| `onResourceDrop` | `({resourceId, cardId})` | Recurso da paleta solto dentro de um cartão que aceita recursos. |
| `onChipRemove` | `({cardId, chipId})` | Clique no X do chip. |
| `onChipHighlight` | `({cardId, chipId, highlighted})` | Clique na estrela. `highlighted` é o estado **atual** do chip (para alternar, se quiser). |
| `DayBoardDragDrop` → `onCardMove` / `onResourceDrop` | `+ card` | Depois da validação. `card` é o objeto original (ou `null` sem `getCards`). |

## React
- `<DayBoard columns cards resources selectedId texts dragDrop onCardSelect onCardMove onResourceDrop onChipRemove onChipHighlight className style/>`. Mudar `columns`/`cards`/`resources`/`selectedId`/`texts`/`dragDrop` (identidade) redesenha; callbacks podem ser inline.
- `dragDrop` (de `useDayBoardDragDrop`) assume `onCardMove` e `onResourceDrop` — as props com esses nomes são ignoradas com ele.
- O `ref` expõe `{instance, mountPalette(el)}`. A paleta embutida dispensa o `mountPalette`.

## CSS
- Raiz `.dk-day-board` (flex, `height: 100%`): dê altura ao container. Dentro: `.dk-day-board-sidebar` (paleta embutida) e `.dk-day-board-columns` (rolagem horizontal).
- Coluna: `.dk-day-board-column` (`--backlog`, `--weekend`, `--today`, `--drop-target`), `-column-header`, `-column-top`, `-column-day`, `-column-footer`, `-column-body`, `.dk-day-board-empty`.
- Cartão: `.dk-day-board-card` (`--selected`, `--dragging`, `--drop-target`), `-card-top`, `-card-tag`, `-card-title`, `-card-subtitle`, `-card-badges`, `-card-chips`, `-chips-empty`, `-card-status`, `.dk-day-board-status-dot`.
- Badge: `.dk-day-board-badge--success|danger|warning|info|neutral`. Chip: `.dk-day-board-chip` (`--highlighted`, `--warning`), `-chip-text`, `-chip-btn`, `-chip-icon`, `.dk-day-board-star`.
- Paleta: `.dk-day-board-palette`, `-palette-item` (`--dragging`, `--disabled`), `-palette-grip`, `-palette-texts`, `-palette-title`, `-palette-subtitle`, `-palette-badges`, `-palette-info`.
- Larguras sobrescrevíveis em `.dk-day-board`: `--dk-day-board-column-width` (230px), `--dk-day-board-backlog-width` (250px), `--dk-day-board-sidebar-width` (240px).
- Tokens: `--dk-surface`, `--dk-bg`, `--dk-border*`, `--dk-text*`, `--dk-brand*`, `--dk-success`, `--dk-danger*`, `--dk-warning*`, `--dk-info*`, `--dk-shadow-soft`, `--dk-radius`, `--dk-font-sans`.

## Acessibilidade e teclado
Arrastar é só por mouse (drag and drop nativo). Os botões do chip são `<button>` com `aria-label` (e `aria-pressed` na estrela) e funcionam por teclado; cartões e colunas são `<div>`/`<section>` sem `tabindex`. Os tooltips usam `data-dk-tooltip`: chame `Tooltip.init()` uma vez.

## Armadilhas
- Ids chegam como **string** nas callbacks; converta se o seu modelo usa número.
- Cartão cujo `columnKey` não bate com nenhuma coluna **não aparece** (sem aviso).
- Nem o componente nem o controller mutam os dados: atualize `options` e chame `mount` de novo (ou o estado React).
- O X e a estrela dependem da **presença** de `onChipRemove`/`onChipHighlight`; com `connect`, só `onCardMove`/`onResourceDrop` são assumidos.
- A detecção de duplicado do `DayBoardDragDrop` compara `chip.id` com `resourceId`: use o id do recurso como id do chip.
- Arraste vindo de fora do componente (outro quadro, arquivo) é ignorado: o tipo do arraste vive na instância.
