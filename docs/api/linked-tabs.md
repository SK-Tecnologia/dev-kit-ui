# LinkedTabs

> Abas de vínculo de um registro (itens, apontamentos, documentos...): carga sob demanda, contador no título e, quando a aba tem `save`, CRUD completo com grade ↔ formulário, incluir, duplicar, excluir, salvar e navegar.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<LinkedTabs/>` · **Global (addon/CDN):** `window.LinkedTabs` (também `window.DevKitUI.LinkedTabs`)

## Quando usar
- As listas ligadas ao registro aberto num cadastro ("Recursos do Ativo", "Apontamentos" da OS), cada uma com a própria consulta.
- Uma aba com corpo próprio (galeria de arquivos, gráfico): use `render`.
- Já vem pronto dentro do [CrudScreen](crud-screen.md) (`linkedTabs`); use direto em telas sem listagem.
- **Não use** para seções de campos do próprio registro: use [DynamicPanel](dynamic-panel.md).

## Uso rápido
### ESM
```js
import {LinkedTabs} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const abas = new LinkedTabs({
    context: {numOs: 10},
    tabs: [
        {id: 'horas', title: 'Apontamentos', icon: 'clock',
         fields: [{field: 'DATA', label: 'Data', type: 'date', required: true},
                  {field: 'DEFEITO', label: 'Defeito', type: 'lookup'}],
         load: ({context, signal}) => api.listar(context.numOs, {signal}),
         save: (row, {isNew, context}) => api.salvar(context.numOs, row),
         remove: (rows, {context}) => api.excluir(rows),
         newRow: () => ({DATA: hoje()}),
         validate: (row) => (row.FIM < row.INICIO ? 'Fim antes do início' : null)},
        {id: 'docs', title: 'Documentos', icon: 'file-text',
         render: (el, ctx) => { const g = new FileGallery({items}); g.mount(el); ctx.setCount(items.length); return g; }}
    ],
    lookups: {DEFEITO: {search: (term) => api.defeitos(term), descriptionField: 'DESCRDEFEITO'}},
    onConfigure: (tab) => abrirEditorDeAbas()
});
abas.mount(document.getElementById('abas'));

abas.setContext({numOs: 11});      // outro registro: zera e recarrega as abertas
```
### React
```jsx
import {LinkedTabs} from '@sk-tecnologia/dev-kit-ui-react';

<LinkedTabs context={os} tabs={ABAS} lookups={LOOKUPS} onConfigure={abrirEditor} />
```
### Script clássico (CDN / addon)
```html
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.2.0/core/dev-kit-ui.global.js"></script>
<script>
    new LinkedTabs({context: {id: 1}, tabs: [{id: 'a', title: 'Itens', load: function () { return []; }}]})
        .mount(document.getElementById('abas'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `tabs` | `LinkedTab[]` | `[]` | Abas (tabela abaixo). Estado preservado por `id` entre mounts. |
| `context` | `*` | — | Registro pai; chega em toda chamada (`ctx.context`). Troque com `setContext`. |
| `display` | `'tabs' \| 'cards'` | `'tabs'` | Barra de abas (uma aberta) ou cards recolhíveis (várias abertas). |
| `card` | `{title, subtitle?, icon?, collapsed?}` | — | Só no modo `tabs`: envolve a barra de abas num cartão com o mesmo cabeçalho recolhível dos cards (ícone ao lado do título, subtítulo embaixo, chevron). Ex.: "Recursos do Ativo" no fim do formulário. Recolhido, nenhuma aba carrega. `icon` padrão `layers`. |
| `activeTab` | `string` | primeira | Aba ativa inicial. |
| `lookups` | `{[field]: {search, descriptionField?, title?, debounceMs?, autocomplete?, searchFields?, loadSearchFields?, searchStoreKey?, maxSearchFields?}}` | — | Pesquisa dos campos `lookup` no formulário. A mesma `search` alimenta o autocomplete da descrição ([LookupSuggest](lookup-suggest.md)). **Pesquisa em cartões:** com `searchFields` (ou `loadSearchFields: () => Promise<campos>`) no lookup, a lupa abre a [SearchModal](search-modal.md) em cartões com até 8 campos da tabela vinculada (`maxSearchFields`), engrenagem para escolher e a escolha salva sob `searchStoreKey` (padrão `'search.<campo>'`; use uma chave por tabela, ex. `'pesquisa.TSIEMP'`). A `search` recebe `ctx.fields` (campos exibidos) e devolve itens com `values`. |
| `searchStore` | `{get, set}` | localStorage | Onde a pesquisa em cartões guarda os campos escolhidos (o CrudScreen passa o `store` dele). |
| `autocomplete` | `boolean` | `true` | `false` desliga o autocomplete dos lookups (a lupa continua). |
| `readOnly` | `boolean` | `false` | Todas somente leitura. |
| `getRowKey` | `(row) => key` | `row.id` | Chave padrão das linhas (a aba pode ter a sua). |
| `gridOptions` | `DataGridOptions` | — | Repassadas a todas as grades (a aba soma as suas). |
| `plainGrid` | `boolean` | `true` | Grade no visual "catálogo". |
| `fieldLayout` | `'aligned' \| 'grid'` | `'aligned'` | Formulário da aba: `aligned` = um campo por linha com o rótulo à esquerda; `grid` = campos em colunas. A aba pode ter o seu. |
| `booleanValues` / `fieldTexts` | | | Repassados ao DynamicFields do formulário. |
| `searchModal` / `confirmDialog` | instância | criadas sob demanda | |
| `texts` | `Object` | `LinkedTabs.DEFAULT_TEXTS` | |
| `onConfigure` | `(tab) => void` | — | Mostra a engrenagem na faixa de cada aba. |
| `onTabChange`, `onToggle`, `onCardToggle`, `onCountChange`, `onRowSelect`, `onRowOpen`, `onError`, `onSuccess` | | | Ver Eventos. |

`LinkedTab`:

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | `string\|number` | Identidade (texto). |
| `title` / `subtitle` / `icon` | `string` | `subtitle` aparece no modo `cards`. |
| `visible` / `order` | `boolean` / `number` | |
| `fields` | `Field[]` | Campos (formato do layout: DynamicField + `order`/`visible`/`group`). Viram colunas (visíveis) e o formulário. Campo pode trazer `search`, `descriptionField`, `format`, `defaultWidth`. |
| `columns` | `DataGridColumn[]` | Colunas explícitas (senão, derivadas de `fields`). `load` também pode devolver `columns`. |
| `load` | `({context, tab, signal}) => rows \| {rows, count?, columns?} \| Promise` | Roda ao abrir a aba (uma vez, até `reload`). |
| `save` | `(row, {isNew, context, tab}) => Object \| void \| Promise` | Liga o CRUD. |
| `remove` | `(rows, {context, tab}) => void \| Promise` | Liga Excluir (com confirmação). |
| `newRow` | `({context, tab}) => Object` | Valores iniciais. |
| `validate` | `(row, ctx) => string \| null` | Mensagem = inválido. |
| `onFieldChange` | `(field, value, ctx) => boolean \| void` | `true` redesenha o formulário. |
| `readOnly` / `allowAdd` / `multiSelect` | `boolean` | |
| `render` | `(el, {context, tab, setCount, reload}) => {destroy?, reload?} \| void` | Corpo próprio (sem faixa de ações). |
| `getRowKey`, `gridOptions`, `emptyText`, `keyFields`, `labels`, `extraButtons`, `menuItems`, `onMenuItemClick`, `savedText` | | Ajustes por aba. |
| `tableButtons` | `{load(ctx) => items \| Promise, onClick(item, ctx)}` | Menu "Botões adicionais" (raio) na faixa da aba: botões adicionais da tabela da aba. `ctx.rows` = registro aberto ou linhas marcadas/selecionada. |
| `expanded` | `boolean` | Modo `cards`: aberto no primeiro mount. |
| `gallery` | `{toItem(row) => {id?, name?, type?, url?}, emptyText?, iconByType?}` | Modo grade desenhado como [FileGallery](file-gallery.md) (mosaico de arquivos) em vez do DataGrid. Faixa de ações, formulário, seleção e exclusão iguais (clique no cartão seleciona). Ex.: aba "Documentos". |
| `count` | `number` | Contador antes da carga. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `mount(el)` | `void` | Desenha; carrega a aba ativa (ou os cards abertos) se ainda `idle`. |
| `setContext(context)` | `void` | Troca o registro pai: zera dados, modo, seleção e contadores; recarrega as abertas. |
| `reload(id?)` | `Promise<void>` | Recarrega uma aba (ou todas; as fechadas carregam ao abrir). Abas com `render` chamam o `reload` devolvido. |
| `save(id)` | `Promise<boolean>` | Salva o formulário aberto da aba. |
| `setActiveTab(id)` / `getActiveTab()` | `boolean` / `string\|null` | |
| `setCardCollapsed(collapsed?)` | `boolean` | Recolhe/expande a moldura `card` (sem argumento, alterna). Ao expandir, carrega a aba ativa. Devolve o estado final. |
| `getTabs()` / `getRows(id)` / `getFormRow(id)` | | Estado. |
| `destroy()` | `void` | Aborta cargas e limpa o container. |

## Eventos (callbacks)
| Callback | Argumentos | Quando |
| --- | --- | --- |
| `onTabChange` | `(id, tab)` | Troca de aba. |
| `onToggle` | `(id, expanded)` | Card aberto/fechado. |
| `onCardToggle` | `(collapsed)` | Moldura `card` recolhida/expandida. |
| `onCountChange` | `(id, count)` | Contador mudou (carga ou `setCount`). |
| `onRowSelect` / `onRowOpen` | `(row, tab)` | Clique / duplo clique (duplo clique em aba editável abre o formulário). |
| `onError` / `onSuccess` | `(message)` | Padrão: Toast. |

## React
- `context` novo (referência) chama `setContext`. `tabs` novo com as mesmas funções não recarrega (estado por `id`).
- `ref` expõe `{instance, reload, save, setActiveTab, getActiveTab, getRows}`.

## CSS
- `.dk-linked-tabs` (`--tabs` / `--cards`), `-bar`, `-strip`, `-tab` (+ `--active`), `-tab-icon`, `-tab-title`, `-count`, `-panel`, `-toolbar`, `-body`, `-form`, cards `-card` (+ `--collapsed`), moldura `-frame` / `-frame-body`, `-card-header`, `-card-icon`, `-card-title`, `-card-subtitle`, `-card-chevron`, estados `-state` (+ `--error`), `-spinner`, `-retry`.

## Armadilhas
- A aba sem `save` é somente leitura (faixa só com Atualizar e engrenagem).
- Campos `required` são checados antes do `save` (o DynamicFields só desenha o asterisco).
- Resposta de `load` que chega depois de `setContext`/`reload` é descartada; use o `signal` para cancelar a requisição.
- O formulário trabalha numa **cópia** da linha; a grade só muda depois do `save` + recarga.
