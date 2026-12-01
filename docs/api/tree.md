# Tree

> Árvore hierárquica desenhada via innerHTML (aguenta milhares de nós), com chevron de expansão, ícone por nó, badge, classe por status e arrastar-e-soltar nativo — mais o controller `TreeDragDrop`, que decide se um nó pode ser movido.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (`Tree`, `TreeDragDrop`) · **React:** `<Tree/>` e `useTreeDragDrop()` · **Global (addon/CDN):** `window.Tree`, `window.TreeDragDrop` (também em `window.DevKitUI`)

## Quando usar
- Estrutura hierárquica navegável (ativos, locais, plano de contas) com seleção e reorganização por arrasto.
- Árvore à esquerda de um [PlanningTimeline](planning-timeline.md), linha a linha.
- Para montar a hierarquia a partir de lista flat, filtrar e mover sem DOM: [TreeStructure](tree-structure.md). Para o painel redimensionável: [TreeResizer](tree-resizer.md).
- **Não use** para lista plana com colunas: use [DataGrid](data-grid.md). Para escolher valores com checkbox: [MultiSelect](multi-select.md).

## Uso rápido
### ESM
```js
import {Tree, TreeStructure, TreeDragDrop} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const nodes = [
    {id: 1, parentId: null, label: 'Fábrica', order: 1},
    {id: 2, parentId: 1, label: 'Prensa 01', leaf: true, icon: 'settings', badge: {text: 'A', variant: 'danger'}}
];
const structure = new TreeStructure();
let selectedId = null;
const expanded = {};

const arvore = new Tree({
    onNodeSelect: (id, node) => { selectedId = id; redesenhar(); }
});
new TreeDragDrop({
    structure,
    getNodes: () => nodes,
    onNodeMove: () => redesenhar(),
    onError: (msg) => alert(msg)
}).connect(arvore);

arvore.mount(document.getElementById('arvore'));
function redesenhar() {
    arvore.render(structure.buildTree(nodes), {selectedId, expanded});
}
redesenhar();
```
### React
```jsx
import {useMemo, useState} from 'react';
import {Tree, TreeStructure, useTreeDragDrop} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const structure = new TreeStructure();

function Arvore({initial}) {
    const [flat, setFlat] = useState(initial);
    const [sel, setSel] = useState(null);
    const roots = useMemo(() => structure.buildTree(flat), [flat]);
    const context = useMemo(() => ({selectedId: sel}), [sel]);
    const dd = useTreeDragDrop({
        getNodes: () => flat,
        onNodeMove: () => setFlat([...flat]),   // moveNode já mudou parentId no lugar
        onError: (msg) => alert(msg)
    });
    return <Tree nodes={roots} context={context} dragDrop={dd} onNodeSelect={(id) => setSel(id)} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="arvore"></div>
<script>
    const structure = new TreeStructure();
    const arvore = new Tree({onNodeSelect: (id, node) => console.log(id, node)});
    arvore.mount(document.getElementById('arvore'));
    arvore.render(structure.buildTree(nodes), {selectedId: 3});
</script>
```

## Opções
### `TreeOptions` (construtor)
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `getIcon` | `(node) => string` | — | HTML do ícone do nó (tem prioridade sobre `node.icon`). Retornar `''` cai para `node.icon`. **Não é escapado.** Para o ícone herdar a cor do `statusClass` e o tamanho/alinhamento padrão, o elemento raiz devolvido **precisa ter a classe `dk-tree-icon`**: `getIcon: (n) => iconSvg(MAPA[n.kind], {className: 'dk-tree-icon'})`. |
| `dropOnLeaf` | `boolean` | `true` | `false` recusa soltar **sobre uma folha** (`leaf: true`): a linha não realça, o cursor fica de "proibido" e `onNodeMove` não é chamado. Agrupadores e a área vazia (raiz) continuam aceitando. |
| `statusClass` | `Object<string, string>` | `{}` | `node.status` → modificador da linha (`.dk-tree-row--<mod>`). Com CSS pronto: `danger`, `warning`, `muted`. |
| `emptyText` | `string` | `'Nenhum nó cadastrado.'` | Sem raízes. |
| `emptyFilterText` | `string` | `'Nenhum item encontrado para a pesquisa.'` | `filterActive` e nada visível. |
| `untitledText` | `string` | `'(sem descrição)'` | Rótulo de nó sem `label`. |
| `onNodeSelect`, `onNodeToggle`, `onNodeMove` | função | — | Ver Eventos. |

### `TreeNode`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | `string\|number` | Identidade (nunca exibida). |
| `parentId` | `string\|number\|null` | Pai (usado por `TreeStructure`). |
| `children` | `TreeNode[]` | Filhos — preenchido por `TreeStructure#buildTree`. |
| `code` | `string` | Mostrado antes do rótulo. |
| `label` | `string` | Rótulo. |
| `leaf` | `boolean` | `true` = folha; senão agrupador (rótulo em negrito). |
| `status` | `string` | Chave para `statusClass`. |
| `icon` | `string` | Nome de ícone do registro ([icons](icons.md)). |
| `badge` | `{text, variant?, tooltip?}` | Pílula à direita. `variant`: `'danger' \| 'warning' \| 'info' \| 'success' \| 'neutral'` (padrão `neutral`). |

### `TreeContext` (2º argumento de `render`)
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `selectedId` | `string\|number\|null` | `null` | Nó destacado (comparado como texto). |
| `expanded` | `Object<id, boolean>` | `{}` | `false` = recolhido. **Ausente = expandido.** Não é mutado: a árvore copia (quando a identidade do objeto muda) e avisa trocas por `onNodeToggle`. |
| `visible` | `Object<id, boolean> \| null` | `null` | Mapa de filtro (de `TreeStructure#collectVisibleByFilter`); `null` mostra tudo. |
| `filterActive` | `boolean` | `false` | Força tudo expandido e troca a mensagem de vazio. |
| `draggable` | `boolean` | `true` | `false` desliga o arrasto. |

### `TreeDragDropOptions` (construtor de `TreeDragDrop`)
| Opção | Tipo | Descrição |
| --- | --- | --- |
| `structure` | `TreeStructure` | Instância compartilhada (opcional; cria uma se faltar). |
| `getNodes` | `() => Object[]` | Lista **flat** atual (função, não array fixo). |
| `onNodeMove` | `() => void` | Movimento aceito — reconstrua e redesenhe. |
| `validateTarget` | `(node, nodes) => {ok, messages?}` | Regra de negócio do host, rodada depois do move estrutural; se `ok` falso, o `parentId` é desfeito. |
| `onError` | `(message) => void` | Recusa estrutural (mover para dentro de si mesmo/descendente). |
| `onInvalidTarget` | `(messages: string[]) => void` | Recusa de `validateTarget`. |

## Métodos
### Tree
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new Tree(options?)` | `Tree` | — |
| `mount(el)` | `void` | Liga a delegação em `el` (uma vez por container) e redesenha com os últimos dados. |
| `render(roots, context?)` | `void` | Guarda e desenha. `roots` já com `children`. |
| `findNode(id)` | `TreeNode \| null` | Busca em largura na árvore renderizada (compara texto). |
| `getLabel(node)` | `string` | Rótulo exibido (`label` ou `untitledText`). |
| `getRowMetrics()` | `Object<string, {top, height}>` | Posição e altura (px) de cada linha **desenhada** (recolhidas/filtradas ficam de fora), por id em texto. `top` é relativo ao topo do conteúdo do container (já soma o `scrollTop`). Para alinhar outro componente às linhas (ex.: barras de um [PlanningTimeline](planning-timeline.md) ao lado). Sem container, `{}`. |
| `clearDragOver()` | `void` | Remove o realce de alvo de drop. |
| `destroy()` | `void` | Solta os listeners (não limpa o HTML). |

### TreeDragDrop
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new TreeDragDrop(options)` | `TreeDragDrop` | — |
| `moveNode(sourceId, targetId)` | `{ok, reason?: 'structure'\|'target', messages?}` | Muda `parentId` do nó **no próprio objeto** da lista; `targetId` `null`/`''` = raiz. |
| `connect(tree)` | `TreeDragDrop` | Substitui `tree.options.onNodeMove` por `moveNode`. |
| `structure` | propriedade | A `TreeStructure` em uso. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onNodeSelect` | `(id: string, node \| null)` | Clique numa linha. A árvore **não** muda a seleção sozinha: redesenhe com o novo `selectedId`. |
| `onNodeToggle` | `(id: string, expanded: boolean)` | Clique no chevron ou seta direita/esquerda. A árvore já redesenhou com o estado interno; isto é aviso para o host persistir/controlar. |
| `onNodeMove` | `({sourceId: string, targetId: string\|null})` | Soltar um nó sobre outro (diferente) → `targetId` é o id dele; soltar na **área vazia** do container → `targetId: null` (raiz). Com `connect`, vira `moveNode`. |

## React
- `<Tree nodes={roots} context={ctx} dragDrop={dd} .../>`: `nodes` e `context` são os argumentos de `render`; as opções do core viram props (`getIcon`, `statusClass`, `emptyText`, `emptyFilterText`, `untitledText`, `dropOnLeaf` + callbacks).
- `dragDrop` (de `useTreeDragDrop`) assume o `onNodeMove` — a prop `onNodeMove` é ignorada quando há `dragDrop`.
- O `ref` expõe `{instance, findNode(id), getRowMetrics()}`.
- `useTreeDragDrop(options)` devolve uma instância **estável** de `TreeDragDrop`; as callbacks podem ser inline (sempre chamam a versão mais nova). `structure` só é lida na primeira chamada.
- Memorize `context` e `nodes` (`useMemo`): objeto literal inline redesenha a árvore inteira a cada render.

## CSS
- Sem raiz própria: os nós são escritos direto no seu container (`.dk-tree-node` > `.dk-tree-row` + `.dk-tree-children`). Vazio: `.dk-tree-empty`.
- Linha: `.dk-tree-row--group`, `--leaf`, `--selected`, `--danger`, `--warning`, `--muted` (ou o seu modificador de `statusClass`).
- Peças: `.dk-tree-chevron`/`--open`, `.dk-tree-icon`/`--placeholder`, `.dk-tree-code`, `.dk-tree-label`, `.dk-tree-badge--<variant>`.
- Arrasto: `.dk-tree-node--dragging`, `.dk-tree-node--drop-target`; `.dk-tree--drop-root` vai no **seu container** enquanto se arrasta sobre a área vazia (soltar na raiz).
- Variável própria: `--dk-tree-indent` (definida inline por nível, 28px por nível).
- **Contrato estável de markup:** cada linha é `.dk-tree-row[data-node-id="<id>"]` (id em texto) e cada nó arrastável `.dk-tree-node[data-drag-id="<id>"]`. Pode medir/selecionar por esses atributos de fora; prefira `getRowMetrics()` para medir.
- Cor do ícone: `.dk-tree-row--<status> .dk-tree-icon` herda a cor do status. Ícone vindo de `getIcon` sem a classe `dk-tree-icon` **não** pinta nem alinha.
- Tokens: `--dk-brand`, `--dk-brand-light` (seleção/drop), `--dk-text*`, `--dk-danger`, `--dk-warning`, `--dk-success`, `--dk-border*`.

## Acessibilidade e teclado
- `mount` põe `role="tree"` no seu container. Linhas têm `role="treeitem"`, `aria-level`, `aria-selected` e (se têm filhos) `aria-expanded`; filhos ficam num `role="group"`. O chevron é `<button>` com `aria-expanded`/`aria-label`.
- Foco itinerante: só uma linha tem `tabindex="0"` (a última focada, senão a selecionada, senão a primeira); o foco sobrevive aos redesenhos.
- Teclado: ↑/↓ entre linhas visíveis; Home/End nas pontas; → expande (ou desce para o 1º filho se já aberto); ← recolhe (ou sobe para o pai); Enter/Espaço selecionam (`onNodeSelect`). No chevron, Enter/Espaço expandem/recolhem.

## Armadilhas
- **Ids chegam como string** nas callbacks (lidos do DOM). Compare com `String(id)` — `TreeStructure`/`findNode` já fazem isso.
- `expanded` **não é mutado**: a árvore guarda uma cópia interna. Re-render com o **mesmo** objeto (ou sem `expanded`) preserva o que o usuário abriu/fechou; passar um objeto **novo** substitui o estado interno — para controlar, atualize o seu a partir de `onNodeToggle` e passe uma cópia nova. Ausente = expandido, então tudo nasce aberto; para nascer recolhido, marque `false`.
- `moveNode` altera `parentId` no objeto da sua lista flat; depois é preciso `buildTree` de novo e `render`. Em React, crie um array novo (`setFlat([...flat])`) para disparar o re-render.
- `validateTarget` recebe o nó com o `parentId` **já trocado**, mas `children` ainda do layout antigo (a árvore não foi reconstruída).
- Drop **sobre um nó** vira filho dele; drop na **área vazia** do container vai para a raiz (`targetId: null`) — o container precisa ter área livre abaixo dos nós (altura/padding). Não há alvo "entre irmãos".
- `getIcon` e o retorno dele são HTML cru — não interpole dado de usuário sem escapar.
- `getIcon` precisa devolver o elemento com a classe `dk-tree-icon` (ver Opções); sem ela o ícone fica fora do tamanho e não recebe a cor do status.
- `dropOnLeaf: false` só bloqueia a **folha como destino**; regras mais finas ("nível X só aceita Y") continuam em `validateTarget`.
- Sob filtro (`visible`), um nó só mostra chevron se tiver filho visível.
