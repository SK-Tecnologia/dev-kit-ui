# SearchModal

> Modal de pesquisa "lupa": campo de busca + lista código/descrição, ou cartões com até 8 campos do registro (escolhidos numa engrenagem); o clique devolve o item a quem abriu.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useSearchModal()` · **Global (addon/CDN):** `window.SearchModal` (também `window.DevKitUI.SearchModal`)

## Quando usar
- Campo de chave estrangeira (produto, parceiro, centro de resultado) em que o usuário escolhe um registro por código ou descrição.
- Listas grandes com busca no servidor (`onSearch` + `renderData`).
- Pesquisa "rica" de cadastro (empresa, parceiro): layout em **cartões** com campos da tabela vinculada (`fields`/`loadFields`), igual à pesquisa do Sankhya.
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
### Cartões com campos da tabela
```js
modal.open({
    title: 'Empresa',
    loadFields: () => api.camposPesquisa(tabela, 'CODEMP'), // [{field, label, type?, options?}]
    storeKey: 'pesquisa.TSIEMP',      // escolha dos campos salva (store padrão: localStorage)
    searchOnOpen: true,               // primeira busca já com os campos certos
    onSearch: (term, {fields}) => api.pesquisar(tabela, 'CODEMP', term, fields), // itens com `values`
    onSelect: ({code, description, values}) => preencher(code, description)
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
| `term` | `string` | `''` | Termo inicial do campo de busca. Com `items` locais (sem `onSearch`) a lista já abre filtrada; com `onSearch`, quem abre faz a primeira busca com ele. |
| `context` | `any` | `null` | Devolvido no `onSelect`. |
| `onSearch` | `(term: string, search: {isCurrent: () => boolean, fields: string[]}) => void \| SearchModalItem[] \| Promise<SearchModalItem[] \| void>` | — | Se informado, **substitui** o filtro client-side. `fields` = campos exibidos nos cartões (para o servidor devolver só eles em `values`). Se devolver uma lista (ou Promise de lista), o modal a desenha **só se ainda for a busca mais recente**; quem chama `renderData()` manualmente confere `search.isCurrent()` antes. |
| `onSelect` | `(item: SearchModalSelection) => void` | — | Escolha de uma linha. |
| `layout` | `'table' \| 'cards'` | `'cards'` com `fields`/`loadFields`, senão `'table'` | Tabela código/descrição ou cartões. |
| `fields` | `SearchModalField[]` | — | Campos que os cartões podem mostrar (e que a engrenagem lista). |
| `loadFields` | `() => SearchModalField[] \| Promise` | — | Alternativa a `fields`, chamada a cada `open()`. Falha vira lista vazia (erro no console). |
| `displayFields` | `string[]` | escolha salva, senão os primeiros `maxDisplayFields` sem `visible: false` (se todos forem `visible: false`, os primeiros) | Campos exibidos, na ordem. Vence o store. Sem campos conhecidos, usa as chaves de `values` do primeiro item. |
| `maxDisplayFields` | `number` | `8` | Limite de campos por cartão (e do seletor). |
| `configurable` | `boolean` | `true` | `false` esconde a engrenagem. |
| `store` / `storeKey` | `{get, set}` / `string` | localStorage (`createLocalStore('search-modal')`) quando há `storeKey` | Onde a escolha de campos fica (mesmo contrato do CrudScreen; use `createServerStore` do pacote Sankhya para gravar por usuário). Sem `storeKey`, a escolha vale até fechar. |
| `onDisplayFieldsChange` | `(fields: string[]) => void` | — | Escolha salva na engrenagem ou por `setDisplayFields`. |
| `onError` | `(message: string) => void` | — | Falha ao gravar a escolha de campos no store; o seletor continua aberto. A lupa dos componentes (CrudScreen, LinkedTabs, DynamicPanel) liga isto ao erro da tela. |
| `searchMode` | `'typing' \| 'button'` | `'button'` nos cartões, `'typing'` na tabela | `'button'`: busca só no Enter ou no botão "Pesquisar". |
| `searchDebounceMs` | `number` | `0` | Espera entre teclas no modo `'typing'` com `onSearch`. |
| `searchOnOpen` | `boolean` | `false` | Faz a primeira busca sozinho (com `onSearch`), depois de carregar campos e escolha salva. |
| `searchText` / `loadingText` / `configureText` / `fieldsTitle` / `yesText` / `noText` | `string` | `'Pesquisar'` / `'Pesquisando...'` / `'Escolher campos exibidos'` / `'Campos da pesquisa'` / `'Sim'` / `'Não'` | Textos dos cartões e do seletor. |
| `countText` | `(n: number) => string` | `'N registro(s) encontrado(s)'` | Contador acima dos cartões. |
| `onClose` | `() => void` | — | Qualquer fechamento (inclusive após selecionar). |

Os padrões ficam em `SearchModal.DEFAULTS`.

**`SearchModalItem`**

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `code` | `string \| number` | Código, 1ª coluna. |
| `description` | `string` | Descrição, 2ª coluna. |
| `hiddenId` | `string \| number` (opcional) | Identificador técnico mostrado em miniatura sob o código; entra no filtro e volta no `onSelect`. |
| `values` | `Object<string, *>` (opcional) | Campos do registro mostrados nos cartões (`displayFields`). Entram no filtro local dos cartões e voltam no `onSelect`. |

**`SearchModalField`**

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `field` | `string` | Chave em `item.values`. |
| `label` | `string` | Rótulo no cartão e no seletor (padrão: `field`). |
| `type` | `'text' \| 'list' \| 'boolean' \| 'date' \| 'datetime' \| 'integer' \| 'decimal'` | Só formata: lista mostra o rótulo da opção, boolean `Sim`/`Não` (aceita `true`, `'S'`, `1`), data `dd/mm/aaaa`, decimal `1.500,50`. |
| `options` | `{value, label}[]` | Opções do tipo `list`. |
| `visible` | `boolean` | `false` deixa o campo fora do padrão inicial (continua escolhível). |
| `format` | `(value, item) => string` | Texto exibido (vence o `type`). |

**`SearchModalSelection`** (argumento do `onSelect`): `{code, description, hiddenId, context, values}` — `hiddenId`, `context` e `values` vêm `null` quando ausentes.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new SearchModal()` | `SearchModal` | Cria o overlay **desta instância** no `body` (`.dk-search-modal-overlay[data-dk-search-modal]`, id `dk-search-modal-<n>`). |
| `open(options?)` | `void` | Aplica as opções, põe `term` no campo (ou limpa), desenha `items`, mostra e foca o campo. Guarda o elemento focado para devolver o foco. |
| `close()` | `void` | Esconde, chama `onClose` e devolve o foco a quem abriu. |
| `isOpen()` | `boolean` | Se o overlay está visível. |
| `getDisplayFields()` | `string[]` | Campos exibidos agora nos cartões, na ordem. |
| `setDisplayFields(fields)` | `Promise<void>` | Troca os campos exibidos: grava no store (com `storeKey`), chama `onDisplayFieldsChange`, refaz a última busca (com `onSearch`) ou redesenha. |
| `openFieldConfig()` | `void` | Abre o seletor de campos (o mesmo da engrenagem): um [GridColumnConfig](grid-column-config.md) com `maxVisible`. |
| `renderData(items)` | `void` | Redesenha a lista. Ponto de entrada da busca server-side. |
| `filterData()` | `void` | Filtro client-side (code, description, hiddenId; sem diferenciar maiúsculas) com o termo atual sobre `items`. |
| `destroy()` | `void` | Remove o overlay desta instância do DOM (outras instâncias não são afetadas). |

Propriedades públicas: `options`, `allItems` (lista do `open()`), `overlay`, `inputEl`, `tbodyEl`, `listEl` (cartões), `countEl`, `titleEl`, `closeBtn`, `searchBtn`, `configBtn`.

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onSearch` | `term: string, {isCurrent, fields}` | Modo `'typing'`: a cada `input` (com `searchDebounceMs`). Modo `'button'`: Enter ou botão "Pesquisar". Também no `open()` com `searchOnOpen` e ao trocar os campos exibidos. `isCurrent()` fica `false` assim que outro termo é digitado ou o modal fecha. |
| `onSelect` | `{code, description, hiddenId, context}` | Clique numa linha, Enter/Espaço numa linha focada, ou Enter no campo quando há exatamente 1 resultado visível. O modal fecha em seguida. |
| `onClose` | — | Botão X, Escape, clique no overlay, `close()` e também depois de `onSelect`. |

## React
`useSearchModal()` devolve um objeto estável `{open, close, isOpen, renderData, getDisplayFields, setDisplayFields, openFieldConfig, instance}`. A instância só é criada no primeiro uso e recebe `destroy()` no unmount do componente que chamou o hook. Cada chamada do hook tem o próprio overlay, então vários componentes com `useSearchModal` convivem. Callbacks passadas em `open()` valem até o próximo `open()`.

## CSS
- Raiz: `.dk-search-modal-overlay` (escondido com `.dk-hidden`; `--cards` no layout cartões), card `.dk-search-modal-card`.
- Cartões: `.dk-search-modal-configure` (engrenagem), `-search-field`, `-search-btn`, `-count`, `-list` (`role="listbox"`), `-item` (`role="option"`, `data-index`), `-item-title`, `-item-code`, `-item-description`, `-item-fields` (`<dl>` em duas colunas; uma abaixo de 560px), `-item-field`.
- Partes: `.dk-search-modal-header`, `-title`, `-close`, `-search`, `-search-icon`, `-input` (também `.dk-form-input`), `-body` (também `.dk-scrollbar`), `-table`, `-th` (+ `--code`, `--action`), `-row` (`data-index`), `-td` (+ `--code`, `--description`, `--action`), `-code`, `-hidden-id`, `-select-btn`, `-empty`.
- Atributo `data-dk-search-modal` na raiz; ids únicos por instância (`dk-search-modal-<n>`, `-title`, `-input`). Não dependa do id para estilizar: use as classes.
- Tokens que mais afetam: `--dk-brand-light`, `--dk-brand-hover`, `--dk-surface`, `--dk-border-soft`, `--dk-text`, `--dk-text-muted`, `--dk-text-faint`, `--dk-radius-lg`, `--dk-shadow-pop`, `--dk-z-modal`.

## Acessibilidade e teclado
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` no título; foco no campo ao abrir e devolvido a quem abriu ao fechar.
- Escape fecha (e para a propagação); Enter no campo escolhe quando sobrou um único resultado.
- As linhas e cartões têm `tabindex="0"`: Enter ou Espaço seleciona. ↓ no campo vai ao primeiro resultado; ↑/↓ navegam; ↑ no primeiro volta ao campo. Não há trap de foco.
- Modo `'button'`: Enter no campo pesquisa; se a lista na tela já é deste termo e tem um resultado, Enter escolhe.

## Armadilhas
- Cada instância tem o próprio overlay e listeners; `destroy()` de uma não afeta as outras. Se o host limpar o `body`, o overlay volta no próximo `open()`.
- `onClose` dispara também após uma seleção — não trate `onClose` como "cancelou".
- Com `onSearch`, o filtro interno é desligado: a lista só muda se `onSearch` devolver a lista/Promise ou se você chamar `renderData()`. Respostas fora de ordem são descartadas quando `onSearch` **devolve** a Promise; o padrão antigo `async (t) => modal.renderData(await api(t))` não devolve lista e, portanto, **não** é protegido — confira `isCurrent()` antes do `renderData()`. Debounce só com `searchDebounceMs` (modo `'typing'`).
- Cartões: o modal **não** busca os `values` sozinho — o host devolve, em cada item, os campos de `fields` (recebidos em `onSearch`). Trocar os campos na engrenagem refaz a última busca para isso.
- `loadFields` roda a cada `open()`; guarde o resultado no host se a chamada for cara.
- A escolha salva vale por `storeKey`: use uma chave por tabela vinculada (ex.: `'pesquisa.TSIEMP'`; só `[A-Za-z0-9_.-]` se o store gravar na `MTL_TELACONFIG`) para a pesquisa ficar igual em todas as telas.
- O seletor de campos é outro modal por cima; fechar a pesquisa fecha o seletor junto.
- O índice clicado é resolvido na lista **visível** (a última passada a `renderData`), não em `items`.
- `code`/`description` passam por `String()`: `description` ausente aparece como `"undefined"`.
- Código e descrição são escapados (texto, não HTML).
