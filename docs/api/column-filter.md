# ColumnFilter

> Popover "Filtrar: {coluna}" ancorado num elemento (o funil do cabeçalho), com uma condição (contém, igual, maior que, está vazio…) e uma lista de valores distintos com contagem, busca e "Selecionar todos" — combinadas por E.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (também exporta `FILTER_CONDITIONS`) · **React:** `useColumnFilter()` · **Global (addon/CDN):** `window.ColumnFilter` (também `window.DevKitUI.ColumnFilter`; `FILTER_CONDITIONS` em `window.DevKitUI.filters`)

## Quando usar
- Filtro por coluna numa grade **própria** (tabela feita à mão, grade de terceiros).
- **Não use** com o [DataGrid](data-grid.md): ele já abre este popover sozinho (`filterable`).
- **Não use** para um painel de filtros de tela inteira (vários campos): use [FilterPanel](filter-panel.md).

## Uso rápido
### ESM
```js
import {ColumnFilter} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const filtro = new ColumnFilter();
let estado = null;

funil.addEventListener('click', () => filtro.open({
    anchorEl: funil,
    label: 'Situação',
    values: [
        {value: 'A', label: 'Aberta', count: 12},
        {value: 'F', label: 'Fechada', count: 3},
        {value: '', label: '', count: 1}          // vira "(Em branco)"
    ],
    currentState: estado,
    onApply: (s) => { estado = s; recarregar(); },
    onClear: () => { estado = null; recarregar(); }
}));
```
### React
```jsx
import {useState} from 'react';
import {useColumnFilter} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Funil({values}) {
    const filtro = useColumnFilter();
    const [estado, setEstado] = useState(null);
    return (
        <button onClick={(e) => filtro.open({
            anchorEl: e.currentTarget, label: 'Situação', values,
            currentState: estado, onApply: setEstado, onClear: () => setEstado(null)
        })}>Filtrar</button>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const filtro = new ColumnFilter();
    document.getElementById('funil').onclick = (e) => filtro.open({
        anchorEl: e.currentTarget,
        label: 'Situação',
        values: [{value: 'A', label: 'Aberta', count: 12}],
        onApply: (s) => console.log(s),
        onClear: () => console.log('limpo')
    });
</script>
```

## Opções
Passadas a `open(options)` (o construtor não recebe nada).

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `anchorEl` | `HTMLElement` | — | Elemento de referência para posicionar. Clicar nele não fecha o popover. |
| `label` | `string` | `''` | Nome da coluna no título. |
| `values` | `ColumnFilterValue[]` | `[]` | Valores distintos, **já ordenados** pelo host (tabela abaixo). |
| `currentState` | `ColumnFilterState \| null` | `null` | Filtro já aplicado (reabre como estava). |
| `onApply` | `(state: ColumnFilterState) => void` | — | Ver Eventos. |
| `onClear` | `() => void` | — | Ver Eventos. |

### `ColumnFilterValue`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `value` | `string \| number` | Valor cru, usado em `selectedValues`. Normalizado para **texto** (`3` e `'3'` são o mesmo; `null` vira `''`). |
| `label` | `string` | Texto exibido e pesquisado. `''` aparece como "(Em branco)". |
| `count` | `number` | Opcional. Número à direita. |

### `ColumnFilterState`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `condition` | `ColumnFilterCondition` | Um `value` de `FILTER_CONDITIONS`. |
| `conditionValue` | `string` | Texto digitado (pode ser `''`). |
| `selectedValues` | `string[] \| null` | `null` = todos marcados (sem filtro de lista). |

### `FILTER_CONDITIONS`
Array exportado `{value, label, needsValue}` — `needsValue: false` esconde o campo de valor.

| `value` | `label` | `needsValue` |
| --- | --- | --- |
| `contains` | Contém | sim |
| `equals` | Igual a | sim |
| `notEquals` | Diferente de | sim |
| `greaterThan` | Maior que | sim |
| `greaterThanOrEqual` | Maior ou igual a | sim |
| `lessThan` | Menor que | sim |
| `lessThanOrEqual` | Menor ou igual a | sim |
| `empty` | Está vazio | não |
| `notEmpty` | Não está vazio | não |

O componente só **coleta** o estado; quem aplica a semântica de cada condição aos dados é o host (o DataGrid tem a sua implementação).

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new ColumnFilter()` | `ColumnFilter` | Sem DOM até o `open()`. |
| `open(options)` | `void` | Fecha o anterior (se houver), cria o popover em `document.body` e posiciona. No-op sem DOM (SSR). |
| `close()` | `void` | Remove o popover e os listeners globais. Não dispara callback. |
| `isOpen()` | `boolean` | Se está aberto. |
| `destroy()` | `void` | Alias de `close()`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onApply` | `(state)` | Botão "Aplicar" ou Enter no campo de valor — **se** houver algo filtrando. Fecha em seguida. |
| `onClear` | `()` | Botão "Limpar filtro", **ou** "Aplicar" sem nada filtrando (condição `contains` sem texto e todos marcados). Fecha em seguida. |

Fechar por clique fora, Escape ou "×" não chama nenhuma callback.

## React
`useColumnFilter()` devolve `{open, close, isOpen, instance}` estável; a instância é criada no primeiro uso e fechada/destruída no unmount do componente que chamou o hook. `instance()` devolve o `ColumnFilter` do core.

## CSS
- Raiz: `.dk-column-filter` (`position: fixed`, em `document.body`, largura fixa 280px).
- Peças: `.dk-column-filter-header`, `-title`, `-close`, `-body`, `-section`, `-condition`, `-value`, `-search`, `-list`, `-item`, `-item--all`, `-item-count`, `-count`, `-footer`, `-btn`, `-btn--primary`, `-empty`.
- Usa as classes compartilhadas `.dk-form-input`, `.dk-checkbox`, `.dk-scrollbar`.
- Sem variáveis próprias; tokens: `--dk-brand-dark`/`--dk-brand-hover` (botão Aplicar), `--dk-surface`, `--dk-bg`, `--dk-border`, `--dk-border-soft`, `--dk-text`, `--dk-text-faint`, `--dk-shadow-pop`, `--dk-z-dropdown`.

## Acessibilidade e teclado
- `role="dialog"` na raiz; Escape fecha; Enter no campo de valor aplica.
- O foco **não** é movido para dentro do popover ao abrir nem devolvido à âncora ao fechar.

## Armadilhas
- Posiciona abaixo da âncora alinhado à direita; abre para cima se faltar espaço (< 220px). Em scroll/resize ele **reposiciona** (não fecha).
- "(Selecionar todos)" marca/desmarca **todos os valores**, inclusive os escondidos pela busca.
- `selectedValues` volta `null` quando tudo está marcado; trate `null` como "sem filtro de lista".
- `value` e `currentState.selectedValues` são normalizados para texto: `selectedValues` no `onApply` sai **sempre como `string[]`**, mesmo que `values` tenha vindo numérico — converta se o seu modelo usa número.
