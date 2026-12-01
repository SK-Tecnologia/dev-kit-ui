# SearchModal

> Modal de pesquisa "lupa": campo de busca + lista código/descrição; o clique numa linha devolve o item a quem abriu.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useSearchModal()` · **Global (addon/CDN):** `window.SearchModal` (também `window.DevKitUI.SearchModal`)

## Quando usar
- Campo de chave estrangeira (produto, parceiro, centro de resultado) em que o usuário escolhe um registro por código ou descrição.
- Listas grandes com busca no servidor (`onSearch` + `renderData`).
- **Não use** para escolher entre poucas opções fixas: use `CustomSelect` (`<Select/>`) ou `MultiSelect`.
- **Não use** para confirmação: use [ConfirmDialog](confirm-dialog.md).

## Uso rápido
### ESM
```js
import {SearchModal} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const modal = new SearchModal(); // cria o DOM no body
modal.open({
    title: 'Pesquisa: Produto',
    items: [{code: '1001', description: 'Rolamento 6205'}, {code: '1002', description: 'Correia A-45'}],
    context: 'campoProduto',
    onSelect: ({code, description, hiddenId, context}) => {
        document.getElementById(context).value = code;
    }
});

// busca no servidor
modal.open({
    title: 'Pesquisa: Produto',
    items: [],
    onSearch: (term) => api.buscar(term), // devolva a Promise: só a resposta mais recente é desenhada
    onSelect: (item) => preencher(item)
});

// alternativa: chamar renderData() por conta própria, conferindo isCurrent()
modal.open({
    items: [],
    onSearch: async (term, {isCurrent}) => {
        const itens = await api.buscar(term);
        if (isCurrent()) modal.renderData(itens);
    },
    onSelect: (item) => preencher(item)
});
```
### React
```jsx
import {useSearchModal} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function CampoProduto({onChange}) {
    const pesquisa = useSearchModal();
    return (
        <button onClick={() => pesquisa.open({
            title: 'Pesquisa: Produto',
            items: [],
            onSearch: (term) => api.buscar(term),
            onSelect: ({code, description}) => onChange({code, description})
        })}>Pesquisar</button>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const modal = new SearchModal();
    modal.open({
        title: 'Pesquisa: Parceiro',
        items: [{code: 1, description: 'Cliente A'}, {code: 2, description: 'Cliente B', hiddenId: 'X-2'}],
        onSelect: (item) => console.log(item)
    });
</script>
```

## Opções
Passadas em `open(options)` (o construtor não recebe nada).

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` | `string` | `'Pesquisa'` | Cabeçalho do modal (texto). |
| `items` | `SearchModalItem[]` | `[]` | Lista inicial (e base do filtro client-side). |
| `placeholder` | `string` | `'Buscar por código ou descrição...'` | Placeholder do campo. |
| `codeLabel` | `string` | `'Código'` | Cabeçalho da 1ª coluna. |
| `descriptionLabel` | `string` | `'Descrição'` | Cabeçalho da 2ª coluna. |
| `emptyText` | `string` | `'Nenhum registro encontrado.'` | Texto da lista vazia. |
| `selectText` | `string` | `'Selecionar'` | Rótulo da ação em cada linha. |
| `hiddenIdTooltip` | `string` | `'Código sistêmico'` | Tooltip (`data-dk-tooltip`) do `hiddenId`. |
| `context` | `any` | `null` | Devolvido no `onSelect`. |
| `onSearch` | `(term: string, search: {isCurrent: () => boolean}) => void \| SearchModalItem[] \| Promise<SearchModalItem[] \| void>` | — | Se informado, **substitui** o filtro client-side. Se devolver uma lista (ou Promise de lista), o modal a desenha **só se ainda for a busca mais recente**; quem chama `renderData()` manualmente confere `search.isCurrent()` antes. |
| `onSelect` | `(item: SearchModalSelection) => void` | — | Escolha de uma linha. |
| `onClose` | `() => void` | — | Qualquer fechamento (inclusive após selecionar). |

Os padrões ficam em `SearchModal.DEFAULTS`.

**`SearchModalItem`**

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `code` | `string \| number` | Código, 1ª coluna. |
| `description` | `string` | Descrição, 2ª coluna. |
| `hiddenId` | `string \| number` (opcional) | Identificador técnico mostrado em miniatura sob o código; entra no filtro e volta no `onSelect`. |

**`SearchModalSelection`** (argumento do `onSelect`): `{code, description, hiddenId, context}` — `hiddenId` e `context` vêm `null` quando ausentes.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new SearchModal()` | `SearchModal` | Cria o overlay **desta instância** no `body` (`.dk-search-modal-overlay[data-dk-search-modal]`, id `dk-search-modal-<n>`). |
| `open(options?)` | `void` | Aplica as opções, limpa o campo, desenha `items`, mostra e foca o campo. Guarda o elemento focado para devolver o foco. |
| `close()` | `void` | Esconde, chama `onClose` e devolve o foco a quem abriu. |
| `isOpen()` | `boolean` | Se o overlay está visível. |
| `renderData(items)` | `void` | Redesenha a lista. Ponto de entrada da busca server-side. |
| `filterData()` | `void` | Filtro client-side (code, description, hiddenId; sem diferenciar maiúsculas) com o termo atual sobre `items`. |
| `destroy()` | `void` | Remove o overlay desta instância do DOM (outras instâncias não são afetadas). |

Propriedades públicas: `options`, `allItems` (lista do `open()`), `overlay`, `inputEl`, `tbodyEl`, `titleEl`, `closeBtn`.

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onSearch` | `term: string, {isCurrent}` | A cada `input` no campo (sem debounce). `isCurrent()` fica `false` assim que outro termo é digitado ou o modal fecha. |
| `onSelect` | `{code, description, hiddenId, context}` | Clique numa linha, Enter/Espaço numa linha focada, ou Enter no campo quando há exatamente 1 resultado visível. O modal fecha em seguida. |
| `onClose` | — | Botão X, Escape, clique no overlay, `close()` e também depois de `onSelect`. |

## React
`useSearchModal()` devolve um objeto estável `{open, close, isOpen, renderData, instance}`. A instância só é criada no primeiro uso e recebe `destroy()` no unmount do componente que chamou o hook. Cada chamada do hook tem o próprio overlay, então vários componentes com `useSearchModal` convivem. Callbacks passadas em `open()` valem até o próximo `open()`.

## CSS
- Raiz: `.dk-search-modal-overlay` (escondido com `.dk-hidden`), card `.dk-search-modal-card`.
- Partes: `.dk-search-modal-header`, `-title`, `-close`, `-search`, `-search-icon`, `-input` (também `.dk-form-input`), `-body` (também `.dk-scrollbar`), `-table`, `-th` (+ `--code`, `--action`), `-row` (`data-index`), `-td` (+ `--code`, `--description`, `--action`), `-code`, `-hidden-id`, `-select-btn`, `-empty`.
- Atributo `data-dk-search-modal` na raiz; ids únicos por instância (`dk-search-modal-<n>`, `-title`, `-input`). Não dependa do id para estilizar: use as classes.
- Tokens que mais afetam: `--dk-brand-light`, `--dk-brand-hover`, `--dk-surface`, `--dk-border-soft`, `--dk-text`, `--dk-text-muted`, `--dk-text-faint`, `--dk-radius-lg`, `--dk-shadow-pop`, `--dk-z-modal`.

## Acessibilidade e teclado
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` no título; foco no campo ao abrir e devolvido a quem abriu ao fechar.
- Escape fecha (e para a propagação); Enter no campo escolhe quando sobrou um único resultado.
- As linhas têm `tabindex="0"`: Enter ou Espaço numa linha focada seleciona. Não há trap de foco nem navegação por setas.

## Armadilhas
- Cada instância tem o próprio overlay e listeners; `destroy()` de uma não afeta as outras. Se o host limpar o `body`, o overlay volta no próximo `open()`.
- `onClose` dispara também após uma seleção — não trate `onClose` como "cancelou".
- Com `onSearch`, o filtro interno é desligado: a lista só muda se `onSearch` devolver a lista/Promise ou se você chamar `renderData()`. Respostas fora de ordem são descartadas quando `onSearch` **devolve** a Promise; o padrão antigo `async (t) => modal.renderData(await api(t))` não devolve lista e, portanto, **não** é protegido — confira `isCurrent()` antes do `renderData()`. Não há debounce.
- O índice clicado é resolvido na lista **visível** (a última passada a `renderData`), não em `items`.
- `code`/`description` passam por `String()`: `description` ausente aparece como `"undefined"`.
- Código e descrição são escapados (texto, não HTML).
