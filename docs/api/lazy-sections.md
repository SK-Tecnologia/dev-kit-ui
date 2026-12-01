# LazySections

> Lista de cards recolhíveis, cada um com uma [DataGrid](data-grid.md) somente leitura cujos dados são carregados sob demanda no primeiro expandir (com estados carregando/erro/tentar novamente e descarte de respostas atrasadas).

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<LazySections/>` · **Global (addon/CDN):** `window.LazySections` (também `window.DevKitUI.LazySections`)

## Quando usar
- Várias listas relacionadas a um registro (peças, horas, anexos…) que não devem ser buscadas todas de uma vez.
- Abas "de vínculo" onde cada seção tem sua própria consulta.
- **Não use** para uma única grade sempre visível: use [DataGrid](data-grid.md) direto.
- **Não use** para seções com formulário/campos: use [DynamicPanel](dynamic-panel.md).

## Uso rápido
### ESM
```js
import {LazySections} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const secoes = new LazySections({
    sections: [
        {id: 'pecas', title: 'Peças', icon: 'table', columns: [{field: 'nome', label: 'Peça'}]},
        {id: 'horas', title: 'Horas', subtitle: 'Apontamentos', expanded: true}
    ],
    loadSection: (section, {signal}) =>
        fetch('/api/' + section.id, {signal}).then((r) => r.json()),   // {columns?, rows} ou rows[]
    onRowOpen: (row, section) => abrir(section.id, row)
});
secoes.mount(document.getElementById('secoes'));

secoes.reload();          // invalida o cache e recarrega as expandidas
```
### React
```jsx
import {useRef} from 'react';
import {LazySections} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Vinculos({registroId}) {
    const ref = useRef(null);
    return (
        <>
            <button onClick={() => ref.current.reload()}>Atualizar</button>
            <LazySections ref={ref}
                sections={[{id: 'pecas', title: 'Peças'}, {id: 'horas', title: 'Horas'}]}
                loadSection={(s, {signal}) => api.listar(registroId, s.id, {signal})}
                onRowOpen={(row, section) => abrir(section.id, row)} />
        </>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="secoes"></div>
<script>
    new LazySections({
        sections: [{id: 'pecas', title: 'Peças', columns: [{field: 'nome', label: 'Peça'}]}],
        loadSection: (s) => Promise.resolve([{id: 1, nome: 'Rolamento'}])
    }).mount(document.getElementById('secoes'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `sections` | `LazySection[]` | `[]` | Seções (tabela abaixo). Estado preservado por `id` entre mounts. |
| `loadSection` | `(section, {signal}) => Promise<LazySectionResult \| Object[]> \| LazySectionResult \| Object[]` | — | **Obrigatória.** Carga da seção. Pode ser síncrona. Um array puro é tratado como `rows`. Rejeitar/lançar = estado de erro. `signal` (`AbortSignal`) é abortado em `reload()`/`destroy()`/remoção da seção. |
| `emptyText` | `string` | `gridOptions.emptyText` ou `'Nenhum registro'` | Repassado à grade. |
| `errorText` | `string \| (error, section) => string` | `'Falha ao carregar os dados.'` | Mensagem do estado de erro. A forma função permite mostrar a mensagem do erro. |
| `loadingText` | `string` | `'Carregando…'` | — |
| `retryText` | `string` | `'Tentar novamente'` | Botão do estado de erro. |
| `gridOptions` | `Object` (`DataGridOptions`) | `{}` | Repassadas a cada DataGrid (`plain`, `sortable`, `getRowKey`, `rowActions`…). `storageKey` ganha o sufixo `-<id da seção>`. `columns`, `rows`, `emptyText`, `onRowSelect` e `onRowOpen` são sobrescritos pelo componente. |
| `onToggle` | `(sectionId, expanded) => void` | — | Ver Eventos. |
| `onRowSelect` | `(row \| null, section) => void` | — | Ver Eventos. |
| `onRowOpen` | `(row, section) => void` | — | Ver Eventos. |
| `onStatusChange` | `(sectionId, status) => void` | — | Ver Eventos. |
| `className` | `string` | — | Classe(s) extra(s) na raiz `.dk-lazy-sections` (no React, use o `className` do container — ver React). |
| `sectionClassName` | `string \| (section) => string` | — | Classe(s) extra(s) em cada `.dk-lazy-sections-item`; a função recebe a seção. |
| `headerClassName` | `string` | — | Classe(s) extra(s) no cabeçalho (`.dk-lazy-sections-header`). |
| `renderTitle` | `(section) => string` | — | HTML do bloco de título, no lugar de `title` + `subtitle` (ícone e chevron continuam). **HTML cru**: escape o que vier de dado. Fica dentro do `<button>` do cabeçalho — nada de link/botão/input. |

**Alinhar ao visual do host** (ex.: os cards fixos da tela): as classes extras **somam** às da lib (o comportamento continua), e o CSS do host as estiliza:

```js
new LazySections({
    sections, loadSection,
    className: 'tela-cards',
    sectionClassName: (s) => 'tela-card tela-card--' + s.id,
    headerClassName: 'tela-card-header',
    renderTitle: (s) => '<span class="tela-card-title">' + escapeHtml(s.title) + '</span>'
});
```

### `LazySection`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string\|number` | — | Identidade (comparada como texto). |
| `title` | `string` | — | Título do card. |
| `subtitle` | `string` | — | Linha menor ao lado do título. |
| `icon` | `string` | `'table'` | Nome de ícone do registro ([icons](icons.md)). |
| `columns` | `DataGridColumn[]` | — | Colunas padrão; `columns` não vazio devolvido pelo `loadSection` tem precedência. |
| `expanded` | `boolean` | `false` | Aberta no primeiro mount (dispara a carga). Lido só quando a seção aparece pela primeira vez. |

### `LazySectionResult`
`{columns?: DataGridColumn[], rows: Object[]}`

### `LazySectionStatus`
`'idle' | 'loading' | 'loaded' | 'error'`

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new LazySections(options?)` | `LazySections` | — |
| `mount(el)` | `void` | (Re)desenha; cria estado para seções novas, descarta o das removidas e dispara a carga das expandidas em `idle`. |
| `reload(sectionId?)` | `void` | Invalida cache (e aborta carga em curso). Expandidas recarregam já; recolhidas voltam a `idle` e carregam no próximo expandir. Sem argumento = todas. |
| `expand(sectionId)` | `void` | Expande (e carrega se `idle`/`error`). Dispara `onToggle`. |
| `collapse(sectionId)` | `void` | Recolhe. Dispara `onToggle`. |
| `isExpanded(sectionId)` | `boolean` | — |
| `getStatus(sectionId)` | `LazySectionStatus \| null` | `null` para id desconhecido. |
| `destroy()` | `void` | Aborta cargas, destrói as grades e solta o listener. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onToggle` | `(sectionId, expanded)` | Clique no cabeçalho, `expand()`, `collapse()`. `sectionId` vem como **string** quando a origem é clique. |
| `onStatusChange` | `(sectionId, status)` | A cada transição (`idle`→`loading`→`loaded`/`error`; `reload` passa por `idle`). |
| `onRowSelect` | `(row \| null, section)` | Clique numa linha de alguma grade (`null` = desselecionou). |
| `onRowOpen` | `(row, section)` | Duplo clique numa linha. |

## React
- Props = opções. `loadSection` é tratada como callback estável: trocar a arrow **não** recarrega nada. Para buscar de novo (ex.: o registro pai mudou), chame `ref.current.reload()` — ou dê uma `key` nova ao componente.
- Passar um array `sections` novo a cada render é seguro: o estado/cache é mantido pelo `id`.
- O `ref` expõe `{instance, reload(id?), expand(id), collapse(id)}`.
- `className` fica na `<div>` container (como em todo wrapper) e **não** é repassado ao core; `sectionClassName`, `headerClassName` e `renderTitle` são. Funções (`renderTitle`, `sectionClassName`) são comparadas por referência: memoize-as.

## CSS
- Raiz própria: `.dk-lazy-sections` (dentro do seu container). Item: `.dk-lazy-sections-item` + `.dk-lazy-sections-item--collapsed`, com `data-status="idle|loading|loaded|error"`.
- Peças: `.dk-lazy-sections-header`, `-icon`, `-titles`, `-title`, `-subtitle`, `-chevron`, `-body`, `-grid`, `-state`, `-state--loading`, `-state--error`, `-spinner`, `-retry`.
- Classes do host somadas por `className` (raiz), `sectionClassName` (item) e `headerClassName` (cabeçalho). Com `renderTitle`, `-title`/`-subtitle` não existem (o `-titles` continua como wrapper).
- Respeita `prefers-reduced-motion` (spinner/chevron).
- Tokens: `--dk-brand`, `--dk-surface`, `--dk-bg`, `--dk-border*`, `--dk-text*`, `--dk-danger`/`--dk-danger-bg`, `--dk-shadow-soft`, `--dk-radius-lg`.

## Acessibilidade e teclado
- Cabeçalho é `<button>` com `aria-expanded` e `aria-controls` apontando para o corpo; corpo recolhido usa o atributo `hidden`.
- Estado de carga tem `role="status"` e `aria-busy` no corpo; erro tem `role="alert"`.

## Armadilhas
- A carga roda **uma vez** por seção; só `reload()` invalida. Erro não é cacheado: expandir de novo ou "Tentar novamente" refaz.
- Respostas que chegam depois de `reload()`/`destroy()` são descartadas; mesmo assim, use o `signal` para cancelar a requisição.
- Trocar o `id` de uma seção = seção nova (perde cache e estado).
- `expanded` no objeto da seção só vale na primeira aparição; depois o estado é do componente (use `expand`/`collapse`).
- A seleção de linha de cada grade é guardada pela própria grade e preservada entre mounts, salvo se você passar `selectedRowKey` em `gridOptions`.
- `mount()` redesenha todas as seções (inclusive refaz as grades carregadas a partir do cache).
