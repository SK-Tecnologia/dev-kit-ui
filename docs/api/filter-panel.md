# FilterPanel

> Painel lateral de "Filtros rápidos" dirigido por configuração: seções em accordion com campos, botão "Aplicar" no topo e botões de rodapé.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<FilterPanel/>` · **Global (addon/CDN):** `window.FilterPanel` (também `window.DevKitUI.FilterPanel`)

## Quando usar
- Filtros de uma listagem/grade que o usuário preenche e aplica de uma vez (texto, número, lista, data, período, lookup).
- Painel lateral recolhível com várias seções de filtro.
- **Não use** para filtro por coluna da grade: use o ColumnFilter.
- **Não use** para formulário de edição de registro: use [DynamicFields](dynamic-fields.md) / [DynamicPanel](dynamic-panel.md).

## Uso rápido
### ESM
```js
import {FilterPanel, SearchModal} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const filtros = new FilterPanel({
    sections: [{
        title: 'Período',
        fields: [
            {field: 'abertura', label: 'Abertura', type: 'period'},
            {field: 'situacao', label: 'Situação', type: 'list',
             options: [{value: 'A', label: 'Aberta'}, {value: 'F', label: 'Fechada'}]},
            {field: 'cliente', label: 'Cliente', type: 'lookup',
             search: (term) => api.buscarClientes(term)} // [{code, description}] ou Promise
        ]
    }],
    searchModal: new SearchModal(),
    initialValues: {situacao: 'A'},
    onApply: (values) => recarregar(values)
    // values: {aberturaStart, aberturaEnd, situacao, cliente, clienteDescription}
});
filtros.mount(document.getElementById('aside'));
```
### React
```jsx
import {useRef} from 'react';
import {FilterPanel} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const SECTIONS = [{title: 'Geral', fields: [{field: 'nome', label: 'Nome'}]}];

function Filtros({recarregar}) {
    const ref = useRef(null);
    return (
        <>
            <FilterPanel ref={ref} sections={SECTIONS} initialValues={{nome: ''}} onApply={recarregar} />
            <button onClick={() => ref.current.clear()}>Limpar</button>
        </>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var filtros = new FilterPanel({
        sections: [{title: 'Geral', fields: [{field: 'nome', label: 'Nome'}, {field: 'dt', label: 'Data', type: 'date'}]}],
        footerButtons: [{label: 'Limpar', icon: 'x', onClick: function () { filtros.clear(); }}],
        onApply: function (values) { console.log(values); }
    });
    filtros.mount(document.getElementById('aside'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `sections` | `{title, fields}[]` | `[]` | Seções do accordion (tabela abaixo). |
| `initialValues` | `Object<string, *>` | `{}` | Valores iniciais por chave de campo (inclusive `<field>Start`/`End`/`Description`). Lido **só no construtor**. |
| `onApply` | `(values) => void` | — | Ver Eventos. |
| `footerButtons` | `{label, icon?, onClick?}[]` | `[]` | Botões fixos no rodapé; `icon` é nome do registry (`iconSvg`). |
| `searchModal` | `{open, renderData}` | — | Instância (tipicamente `SearchModal`) compartilhada; **obrigatória** para campos `lookup` funcionarem. |
| `autocomplete` | `boolean` | `true` | `false` desliga o autocomplete de todos os lookups. |
| `searchStore` | `{get, set}` | localStorage | Onde a lupa em cartões guarda os campos escolhidos. |
| `suggestOptions` | `Object` | — | Repasse ao [LookupSuggest](lookup-suggest.md) (`minChars`, `debounceMs`, `limit`...). |
| `defaultOpenSection` | `number` | `0` | Índice da seção aberta. Lido **só no construtor**. |
| `texts` | `FilterPanelTexts` | `FilterPanel.DEFAULT_TEXTS` | Textos exibidos (mesclados). |

Seção: `title` (`string`) e `fields` (`FilterPanelField[]`).

`FilterPanelField`:

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `field` | `string` | — | Chave no objeto de valores. |
| `label` | `string` | `''` | Rótulo. |
| `type` | `'text' \| 'number' \| 'list' \| 'date' \| 'period' \| 'lookup'` | `'text'` | `period` gera **dois** campos: `<field>Start` e `<field>End`. `lookup` gera `<field>` (código) e `<field>Description`. |
| `options` | `{value, label?}[]` | `[]` | Para `list`. A primeira opção é sempre "Todos" (`value=""`). `label` ausente mostra o `value`. |
| `required` | `boolean` | `false` | Só marca o rótulo com `*`; **não valida**. |
| `search` | `(term, ctx?) => Item[] \| {items: Item[]} \| Promise` | — | Obrigatório em `lookup`. `Item = {code, description, hiddenId?}`. Também alimenta o autocomplete da descrição (aí `ctx = {limit, isCurrent}`). |
| `autocomplete` | `boolean` | `true` | `false` mantém a descrição só leitura (sem sugestões). |
| `searchFields` / `loadSearchFields` / `searchStoreKey` / `maxSearchFields` | | — | Lupa em cartões ([SearchModal](search-modal.md)): campos da tabela vinculada, chave da escolha (padrão `'search.<field>'`) e limite (8). A `search` recebe `{fields}` como 2º argumento. |

`FilterPanelTexts` (padrões): `apply` 'Aplicar', `all` 'Todos', `periodStart` 'Dt. Inicial', `periodEnd` 'Dt. Final', `search` 'Pesquisar', `searchTitle` 'Pesquisa' (título do modal vira "Pesquisa: <label>"), `codePlaceholder` 'Cód.', `descriptionPlaceholder` '(todos)', `typeToSearch` 'Digite para pesquisar...', `clear` 'Limpar', `datePlaceholder` 'dd/mm/aaaa', `openCalendar` 'Abrir calendário'.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `mount(el)` | `void` | Desenha no container. Re-mount no mesmo container preserva o que foi digitado. |
| `getValues()` | `Object<string, string>` | Lê o DOM agora (digitação em andamento, aplicada ou não). |
| `clear()` | `void` | Zera **todos** os campos (não volta a `initialValues`). |
| `openSection(index)` | `void` | Abre a seção `index`; `-1` fecha todas. |
| `destroy()` | `void` | Solta listeners, o date picker interno e o debounce pendente. Não limpa o DOM. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onApply` | `values: Object<string, string>` | Só no clique em "Aplicar" (digitar não dispara). |
| `footerButtons[i].onClick` | — | Clique no botão de rodapé. |
| `field.search` | `term: string, ctx?` | Ao abrir a lupa (`''`, ou o código digitado sem registro), a cada busca no modal (debounce de 300ms), a cada termo do autocomplete (com `ctx`) e ao resolver um código digitado. |

## React
- Props = opções; `sections`, `footerButtons`, `searchModal`, `texts` redesenham quando mudam (o digitado é preservado); `onApply` é estável.
- **Não controlado**, como um `<form>`: `initialValues` e `defaultOpenSection` valem só na montagem.
- `ref` expõe `{instance, getValues(), clear(), openSection(i)}`.
- `className`/`style` vão no `<div>` container.

## CSS
- Raiz `.dk-filter-panel`; botão `.dk-filter-panel-apply`; corpo `.dk-filter-panel-body`; seção `.dk-filter-panel-section` (+ `--collapsed`), cabeçalho `.dk-filter-panel-section-header`, `.dk-filter-panel-section-title`, `.dk-filter-panel-section-chevron`, `.dk-filter-panel-section-body`.
- Campos `.dk-filter-panel-field` (+ `--period`), `.dk-filter-panel-date-field`, `.dk-filter-panel-required`, lookup `.dk-filter-panel-lookup`, `-lookup-code`, `-lookup-btn`, `-lookup-description`; rodapé `.dk-filter-panel-footer`, `.dk-filter-panel-footer-btn`.
- Usa as classes compartilhadas `.dk-form-input`, `.dk-form-label`, `.dk-input-cal-wrap`, `.dk-btn-cal`; selects viram [CustomSelect](custom-select.md) e datas ganham [DatePicker](date-picker.md).
- Tokens: `--dk-brand`/`--dk-brand-dark`/`--dk-brand-light`, `--dk-danger` (asterisco), `--dk-surface`, `--dk-bg`, `--dk-border`/`--dk-border-soft`, `--dk-radius`, `--dk-font-display`/`--dk-font-sans`.

## Acessibilidade e teclado
- Cabeçalhos de seção são `<button>` com `aria-expanded`.
- A lupa tem `aria-label` = `texts.search`; o tooltip usa `data-dk-tooltip` (aparece se o [Tooltip](tooltip.md) estiver ativo na página).
- Botão do calendário e descrição do lookup têm `tabindex="-1"`.

## Armadilhas
- Todos os valores saem como **string** (inclusive `number`); campo vazio vem como `''`. Campos de seções recolhidas também entram em `getValues()`.
- Chaves derivadas: `period` → `<field>Start`/`<field>End`; `lookup` → `<field>Description` (é o que o `onSelect` do modal grava).
- O código do lookup é editável à mão; digitar um código não busca nem atualiza a descrição.
- Lookup sem `searchModal` ou sem `field.search` não faz nada ao clicar na lupa (sem erro).
- Lookup com `search` tem **autocomplete** ([LookupSuggest](lookup-suggest.md)): a descrição é editável, sugere enquanto digita e o botão × limpa. O texto digitado não é valor: `getValues()` devolve a descrição escolhida, e sair com texto solto restaura a escolhida. Código digitado sem registro único é limpo e a lupa abre filtrada por ele.
- Toda ação interna redesenha o painel por `innerHTML` (abrir/fechar seção, `clear()`, escolher no lookup, re-mount). Os campos de data são religados ao DatePicker a cada redesenho (idempotente por elemento), mas o foco e a digitação em curso num input recriado se perdem.
- No React, passar `sections` como literal inline remonta o painel a cada render do pai (redesenho completo a cada render); memorize.
