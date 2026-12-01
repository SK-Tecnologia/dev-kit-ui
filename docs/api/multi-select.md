# MultiSelect

> Dropdown de seleção múltipla: gatilho com resumo (ou chips) e lista com checkbox por item, "Selecionar todos" e busca opcional.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<MultiSelect/>` · **Global (addon/CDN):** `window.MultiSelect` (também `window.DevKitUI.MultiSelect`)

## Quando usar
- Filtro ou campo que aceita vários valores de uma lista conhecida (situações, tipos, filiais).
- Lista média com necessidade de busca local (`searchable`).
- **Não use** para escolha única: use [CustomSelect](custom-select.md) (`<Select/>` no React).
- **Não use** para listas que vêm do servidor por termo digitado: use o SearchModal.

## Uso rápido
### ESM
```js
import {MultiSelect} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const ms = new MultiSelect({
    options: [{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}, {value: 'B', label: 'Bloqueado'}],
    value: ['A'],
    searchable: true,
    onChange: (values) => filtrar(values)
});
ms.mount(document.getElementById('situacao'));

ms.getValues();   // ['A']
// no unmount da tela:
ms.destroy();
```
### React
```jsx
import {useState} from 'react';
import {MultiSelect} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const SITUACOES = [{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}];

function Filtro() {
    const [sit, setSit] = useState(['A']);
    return <MultiSelect options={SITUACOES} value={sit} onChange={setSit} searchable />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var ms = new MultiSelect({
        options: [{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}],
        onChange: function (values) { console.log(values); }
    });
    ms.mount(document.getElementById('situacao'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `options` | `MultiSelectOption[]` | `[]` | Itens da lista (tabela abaixo). |
| `value` | `Array` | `[]` | Valores selecionados. Valores que não existem em `options` são descartados. |
| `placeholder` | `string` | `'Selecione...'` | Texto do gatilho sem nada selecionado. |
| `allLabel` | `string` | `'Todos'` | Texto do gatilho com **todos** selecionados (só quando há 2+ opções). `''` desliga. |
| `selectAllLabel` | `string` | `'Selecionar todos'` | Rótulo do item "Selecionar todos". |
| `showSelectAll` | `boolean` | `true` | Mostra o item "Selecionar todos". |
| `selectedText` | `string` | `'{count} selecionados'` | Resumo com 2+ itens; `{count}` vira a quantidade. Com 1 item mostra o `label` dele. |
| `searchable` | `boolean` | `false` | Campo de busca no topo da lista (ignora caixa e acento). |
| `searchPlaceholder` | `string` | `'Buscar...'` | Placeholder (e `aria-label`) da busca. |
| `emptyText` | `string` | `'Nenhuma opção encontrada'` | Texto quando a busca não acha nada. |
| `maxTagCount` | `number` | — | Se definido (≥ 0), o gatilho mostra até N chips com "x" para remover + chip "+X". `0` mostra só o "+X". |
| `disabled` | `boolean` | `false` | Desabilita gatilho, chips e teclado. |
| `onChange` | `(values: Array) => void` | — | Ver Eventos. |

`MultiSelectOption`:

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `value` | `*` | Valor devolvido em `getValues()`/`onChange`. Comparado de forma tolerante (`1` casa com `'1'`). |
| `label` | `string` | Texto exibido (escapado). |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `mount(el)` | `void` | Desenha o gatilho no container. Chamar de novo (após mudar `options`) redesenha; com a lista aberta, ela continua aberta com busca e foco mantidos. |
| `getValues()` | `Array` | Cópia dos valores selecionados, **na ordem de `options`** e com o tipo original do `value` da opção. |
| `open()` | `void` | Abre a lista (fecha qualquer outro MultiSelect aberto). Ignorado se `disabled` ou não montado. |
| `close()` | `void` | Fecha a lista. |
| `isOpen()` | `boolean` | |
| `destroy()` | `void` | Fecha, solta listeners e limpa o container. |

Para mudar a seleção por código: altere `ms.options.value` (e/ou `options`) — na instância, não no objeto que você passou ao construtor (ele é copiado) — e chame `ms.mount(el)` de novo.

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onChange` | `values: Array` (cópia, ordem de `options`) | A cada marcação/desmarcação pelo usuário: clique em item, "Selecionar todos", "x" de chip, `Enter`/`Espaço`. Não dispara em `mount()`. |

## React
- Props = opções acima, com o mesmo nome, mais `className` e `style` (no `<div>` container).
- **Controlado**: `value` vem do estado do pai; se o pai ignorar o `onChange`, a marcação volta ao `value` da prop (a lista fica aberta no vai-e-volta).
- `onChange` é estável: arrow inline não remonta.
- `ref` expõe `{instance, open(), close(), getValues()}`.
- Mudar qualquer prop de dados (`options`, `value`, textos...) remonta; memorize `options` para não remontar a cada render.

## CSS
- Raiz `.dk-multi-select` (+ `--disabled`); gatilho `.dk-form-input.dk-multi-select-trigger` (+ `--open`); resumo `.dk-multi-select-summary`, placeholder `.dk-multi-select-placeholder`; chips `.dk-multi-select-tag`, `.dk-multi-select-tag--more`, `.dk-multi-select-tag-remove`.
- Lista (em `document.body`): `.dk-multi-select-dropdown` (+ `--up` quando abre para cima), busca `.dk-multi-select-search`, itens `.dk-multi-select-option` (+ `--selected`, `--focused`), "todos" `.dk-multi-select-all`, checkbox `.dk-multi-select-checkbox` (+ `--checked`, `--indeterminate`), vazio `.dk-multi-select-empty`.
- Tokens: `--dk-brand`, `--dk-brand-light`/`--dk-brand-dark`/`--dk-brand-hover` (chips, foco, marcados), `--dk-surface`, `--dk-border`, `--dk-radius-sm`, `--dk-danger` (hover do "x"), `--dk-z-dropdown`.
- Lista com até 280px de altura e largura mínima de 160px.

## Acessibilidade e teclado
- Gatilho `<button>` com `aria-haspopup="listbox"`/`aria-expanded`; lista `role="listbox"` + `aria-multiselectable="true"`; itens `role="option"` com `aria-selected`.
- Fechado, no gatilho: `ArrowDown` (abre e foca o 1º), `Enter`/`Espaço` (abre).
- Aberto (gatilho ou busca): `ArrowUp`/`ArrowDown` movem o foco visual; `Home`/`End` (fora da busca); `Enter`/`Espaço` marcam o item focado (`Espaço` na busca é texto); `Escape` fecha e devolve o foco ao gatilho; `Tab` fecha.
- Com `searchable`, a busca recebe o foco ao abrir.

## Armadilhas
- "Selecionar todos" age só sobre os itens **visíveis** pela busca: com filtro ativo, marca/desmarca apenas o que a busca achou.
- O objeto de opções que você passou **não** é mutado: o construtor guarda uma cópia rasa e, a cada mudança do usuário, `instance.options` é trocado por outra cópia com o `value` novo. Para ler a seleção use `getValues()`/`onChange`, não o seu objeto original; para mudá-la por código, use `ms.options` (não a referência que você guardou).
- Não existe `setValue()`: mude `options.value` e chame `mount()`.
- A lista mora em `document.body` (`position: fixed`); scroll da página ou `resize` fecha a lista (scroll dentro da própria lista não).
- Trocar `searchable`/`searchPlaceholder` com a lista aberta só vale na próxima abertura.
- O chip "x" fica dentro do `<button>` gatilho (elemento interativo aninhado) e não é focável por teclado.
