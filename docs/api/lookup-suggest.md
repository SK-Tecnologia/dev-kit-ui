# LookupSuggest

> Autocomplete de campo de pesquisa: enquanto o usuário digita, abre logo abaixo do input uma lista do mesmo tamanho, com o termo destacado; Enter/Tab/clique escolhem.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useLookupSuggest(inputRef, options)` · **Global (addon/CDN):** `window.LookupSuggest` (também `window.DevKitUI.LookupSuggest`; `highlightTerm` em `window.DevKitUI.lookup`)

## Quando usar
- Campo de chave estrangeira (empresa, parceiro, produto) em que o usuário sabe parte do nome e quer escolher sem abrir a lupa.
- Junto com a [SearchModal](search-modal.md): a lupa continua para a pesquisa detalhada; o autocomplete resolve o caso rápido. Os dois usam a mesma `search`.
- **Não use** para poucas opções fixas: use `CustomSelect` (`<Select/>`) ou `MultiSelect`.

## Uso rápido
### ESM
```js
import {LookupSuggest} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const sugestao = new LookupSuggest({
    // mesma search da lupa: lista ou {items}, direto ou em Promise
    search: (term, {limit}) => api.buscarEmpresas(term, limit),
    onSelect: (item) => { document.getElementById('codEmp').value = item.code; }
});
sugestao.connect(document.getElementById('descEmp')); // a descrição escolhida vai para este input
// ...
sugestao.destroy();
```
### React
```jsx
import {useRef} from 'react';
import {useLookupSuggest} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function CampoEmpresa({onChange}) {
    const ref = useRef(null);
    useLookupSuggest(ref, {
        search: (term, {limit}) => api.buscarEmpresas(term, limit),
        onSelect: (item) => onChange(item)
    });
    return <input ref={ref} className="dk-form-input" placeholder="Empresa" />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.3.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.3.0/core/dev-kit-ui.global.js"></script>
<script>
    var sugestao = new LookupSuggest({
        search: function (termo) {
            return api.pesquisarCampo(tabela, 'CODEMP', termo).then(DevKitUISankhya.toSearchItems);
        },
        onSelect: function (item) { document.getElementById('codEmp').value = item.code; }
    });
    sugestao.connect(document.getElementById('descEmp'));
</script>
```

## Opções
Passadas no construtor (ficam em `sugestao.options`, que pode ser alterado depois).

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `search` | `(term: string, search: {isCurrent: () => boolean, limit: number, context: any}) => LookupSuggestItem[] \| {items} \| Promise<...>` | — | **Obrigatória.** Mesmo contrato da `search` dos campos `lookup`. Só a resposta da busca mais recente é desenhada. |
| `onSelect` | `(item: LookupSuggestItem, ctx: {context, input}) => void` | — | Escolha por Enter, Tab ou clique. |
| `onError` | `(message: string) => void` | — | Falha da `search` (rejeição ou exceção). A lista também mostra a mensagem. |
| `minChars` | `number` | `1` | Mínimo de caracteres (sem espaços nas pontas) para pesquisar. Abaixo disso a lista fecha. |
| `debounceMs` | `number` | `250` | Espera depois da última tecla. |
| `limit` | `number` | `10` | Itens mostrados; também vai para a `search`, para pedir só isso ao servidor. `0` = sem limite. |
| `formatItem` | `(item) => string` | `'code - description'` | Texto da linha. O destaque é aplicado sobre ele; o texto é escapado. |
| `inputValue` | `((item) => string) \| null` | `item.description` | O que vai para o input na escolha. `null` não mexe no input. |
| `highlight` | `boolean` | `true` | Destacar o termo nas linhas. |
| `context` | `any` | `null` | Volta na `search` e no `onSelect`. |
| `emptyText` | `string` | `'Nenhum registro encontrado.'` | Lista sem resultado. |
| `loadingText` | `string` | `'Pesquisando...'` | Primeira busca, antes da resposta. |
| `errorText` | `string` | `'Falha na pesquisa.'` | Erro sem mensagem. |

Os padrões ficam em `LookupSuggest.DEFAULTS`.

**`LookupSuggestItem`**: `{code, description, hiddenId?}` — o mesmo item da `SearchModal`. Itens `{value, label}` também são aceitos (viram `code`/`description`).

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new LookupSuggest(options)` | `LookupSuggest` | Cria o controller. Nada vai para o DOM até a primeira busca. |
| `connect(inputEl)` | `this` | Liga ao input: `role="combobox"`, `aria-*`, `autocomplete="off"` e os listeners. Idempotente; com outro input, solta o anterior. |
| `open(term?)` | `Promise<void>` | Pesquisa já, sem debounce (padrão: o valor do input), e abre a lista. |
| `select(index)` | `void` | Escolhe o item na posição `index` da lista visível. |
| `close()` | `void` | Fecha a lista e descarta buscas em andamento. |
| `isOpen()` | `boolean` | Se a lista está aberta. |
| `disconnect()` | `void` | Fecha, solta os listeners e devolve os atributos originais do input. |
| `destroy()` | `void` | O mesmo que `disconnect()`. |

Propriedades públicas: `options`, `input`, `listEl` (só enquanto aberta), `items` (lista visível), `activeIndex`.

**`highlightTerm(texto, termo)`** (export à parte): devolve o texto escapado com cada ocorrência do termo em `<mark class="dk-lookup-suggest-mark">`, sem diferenciar maiúsculas nem acentos.

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `search` | `term, {isCurrent, limit, context}` | Após `debounceMs` da última tecla, com `minChars` atingido; na hora em `open()` e em ↓ com a lista fechada. |
| `onSelect` | `item, {context, input}` | Enter ou Tab com item ativo, ou clique numa linha. A lista fecha antes. |
| `onError` | `message` | `search` rejeitou ou lançou, e ainda era a busca mais recente. |

## React
`useLookupSuggest(inputRef, options)` cria o controller uma vez, liga ao `inputRef.current` depois de cada render (idempotente) e chama `destroy()` no unmount. `search`, `onSelect` e `onError` podem ser arrow inline: o controller chama sempre a versão mais nova. Devolve a instância (`open`, `close`, `isOpen`...).

## CSS
- Raiz: `.dk-lookup-suggest` (também `.dk-scrollbar`), `position: fixed` no `body`, `id` único por instância (o `aria-controls` do input).
- Partes: `.dk-lookup-suggest-item` (`role="option"`, `data-index`) com `--active`, `.dk-lookup-suggest-mark`, `.dk-lookup-suggest-status` (+ `--error`).
- Empilhamento: `calc(var(--dk-z-modal) + 1)` — aparece por cima de modais.
- Tokens que mais afetam: `--dk-highlight` (fundo do destaque), `--dk-row-hover` (item ativo), `--dk-surface`, `--dk-border`, `--dk-shadow-pop`, `--dk-radius-sm`, `--dk-danger`.

## Acessibilidade e teclado
- Input com `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` e `aria-activedescendant`; lista com `role="listbox"` e opções com `aria-selected`.
- ↓/↑ navegam (circular); ↓ com a lista fechada pesquisa na hora. Enter escolhe o item ativo; Tab escolhe e deixa o foco seguir; Escape fecha.
- O primeiro item já vem ativo: Enter logo depois da resposta escolhe o primeiro.
- O `mousedown` na lista não tira o foco do input; o blur do input fecha a lista.

## Armadilhas
- O controller não lê nem grava o **código**: ele vai no `onSelect` (`item.code`). O input conectado recebe só a descrição (`inputValue`).
- Digitar de novo desmarca o item ativo até a resposta nova chegar: Enter nesse intervalo não escolhe nada.
- Escape só é consumido (`stopPropagation`) quando havia lista aberta: dentro de um modal, o primeiro Escape fecha a lista e o segundo, o modal.
- Respostas fora de ordem são descartadas; `isCurrent()` serve a quem faz trabalho extra depois da resposta.
- A lista reposiciona em scroll e resize, mas não acompanha o input se ele mudar de lugar por outro motivo enquanto ela está aberta.
