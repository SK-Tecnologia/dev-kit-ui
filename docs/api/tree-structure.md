# TreeStructure

> Algoritmos puros sobre uma árvore em memória — montar a hierarquia a partir de lista flat, ordenar irmãos, recalcular profundidade/ordem, filtrar por texto e mover nó — sem DOM, framework nem backend.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** use a própria classe (`import {TreeStructure} from '@sk-tecnologia/dev-kit-ui-react'`, reexportada do core; não há hook) · **Global (addon/CDN):** `window.TreeStructure` (também `window.DevKitUI.TreeStructure`)

## Quando usar
- Transformar a lista flat que vem do backend (`{id, parentId}`) nas raízes que o [Tree](tree.md) desenha.
- Filtro textual da árvore mantendo os ancestrais dos resultados visíveis.
- Validar/mover nó sem ciclo (o [TreeDragDrop](tree.md) usa isto por baixo).
- **Não use** para desenhar nada: é só dado. A UI é o [Tree](tree.md).

## Uso rápido
### ESM
```js
import {TreeStructure} from '@sk-tecnologia/dev-kit-ui';

const nodes = [
    {id: 1, parentId: null, label: 'Fábrica', order: 1},
    {id: 2, parentId: 1, code: 'PR-01', label: 'Prensa', order: 2},
    {id: 3, parentId: 1, code: 'TO-01', label: 'Torno', order: 1}
];
const structure = new TreeStructure();

const roots = structure.buildTree(nodes);            // irmãos ordenados por order
const visible = structure.collectVisibleByFilter(nodes, 'prensa');   // {2: true, 1: true}
const r = structure.moveNode(nodes, 3, 2);           // {ok: true} - Torno agora é filho de Prensa
structure.recalculateDepthAndOrder(structure.buildTree(nodes));
```
### React
```jsx
import {useMemo} from 'react';
import {Tree, TreeStructure} from '@sk-tecnologia/dev-kit-ui-react';

const structure = new TreeStructure();

function Arvore({flat, termo}) {
    const roots = useMemo(() => structure.buildTree(flat), [flat]);
    const visible = useMemo(() => structure.collectVisibleByFilter(flat, termo), [flat, termo]);
    const context = useMemo(() => ({visible, filterActive: !!visible}), [visible]);
    return <Tree nodes={roots} context={context} />;
}
```
### Script clássico (CDN / addon)
```html
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const structure = new TreeStructure();
    const roots = structure.buildTree(nodes);
    const visible = structure.collectVisibleByFilter(nodes, 'prensa', {fields: ['code', 'label', 'tag']});
</script>
```
(Não tem CSS próprio.)

## Opções
Não tem opções de construtor (`new TreeStructure()`).

### Formato do nó (lista flat)
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | `string\|number` | Identidade. |
| `parentId` | `string\|number\|null` | Pai. `null`/`''`/inexistente na lista = raiz. |
| `order` | `number` | Ordem entre irmãos (padrão `0`). |
| `code`, `label` | `string` | Campos pesquisados por padrão em `collectVisibleByFilter`. |
| *outros* | — | Preservados. `buildTree` acrescenta `children`; `recalculateDepthAndOrder` grava `depth` e `order`. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `buildTree(nodes)` | `Object[]` (raízes) | **Muta** cada nó: zera e preenche `children`. Nó cujo `parentId` não existe na lista vira raiz. Irmãos ordenados por `order` (recursivo). |
| `recalculateDepthAndOrder(roots)` | `void` | Grava `depth` (base 1) e `order` (posição entre irmãos, base 1) a partir da estrutura em memória. |
| `findFlatNode(nodes, id)` | `Object \| null` | Busca linear comparando id como texto. `null`/`''` → `null`. |
| `collectVisibleByFilter(nodes, term, opts?)` | `Object<id, true> \| null` | Nós que casam (substring, sem diferenciar caixa) **mais todos os ancestrais**. Termo vazio → `null` (= mostrar tudo, não "nada encontrado"). `opts.fields` troca os campos (padrão `['code', 'label']`). |
| `isDescendant(node, candidate)` | `boolean` | Se `candidate` está abaixo de `node` — via `children` (exige `buildTree` antes). |
| `moveNode(nodes, sourceId, targetId)` | `{ok: boolean, message?: string}` | Muda só `parentId` do nó de origem (no lugar). `targetId` `null`/`''` = raiz. Recusa mover para si mesmo (`{ok: false}` sem mensagem), id inexistente, ou para dentro de um descendente (`message: 'Não é possível mover um nó para dentro dele mesmo.'`). |

## Eventos (callbacks)
Nenhum.

## React
Não há hook: é lógica pura. Instancie uma vez (fora do componente ou com `useMemo`) e use dentro de `useMemo`. Lembre que `buildTree` e `moveNode` mutam os objetos — para o React perceber a mudança, gere um array novo da lista flat.

## CSS
Não se aplica.

## Armadilhas
- `buildTree` **muta** os nós de entrada (`children`), e `moveNode`/`recalculateDepthAndOrder` também (`parentId`, `depth`, `order`). Se a lista é estado imutável (React/Redux), clone antes.
- Ids são comparados **como texto** em `findFlatNode`/`moveNode` (`3` e `'3'` são o mesmo nó) e indexados por chave de objeto em `buildTree`/`collectVisibleByFilter` (também texto).
- O mapa de `collectVisibleByFilter` tem chaves string; o [Tree](tree.md) lê `visible[node.id]`, o que funciona para id numérico ou texto.
- Nós em **ciclo** de `parentId` (A→B→A) não viram raiz nem filhos de ninguém alcançável: somem do resultado de `buildTree`. `moveNode` impede criar ciclo, mas não corrige um que já veio do backend.
- `moveNode` para o mesmo pai devolve `{ok: true}` (não detecta "sem mudança").
- `isDescendant` depende de `children`; `moveNode` também sobe pela cadeia de `parentId`, então funciona em lista flat crua.
