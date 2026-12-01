# DynamicPanel

> Painel de abas × grupos × campos montado a partir de um layout (o mesmo formato que o FieldLayoutEditor edita), em modo de abas ou de seções; os campos são desenhados pelo DynamicFields.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<DynamicPanel/>` · **Global (addon/CDN):** `window.DynamicPanel` (também `window.DevKitUI.DynamicPanel`)

Exports ESM relacionados: `normalizeLayout`, `groupFields` (funções puras). **Não** são publicadas em `window`. `DynamicPanel.DEFAULT_TEXTS` está disponível em todos os modos.

## Quando usar
- Tela de registro cujo layout (abas, ordem, grupos, obrigatoriedade) é configurável pelo usuário com o [FieldLayoutEditor](field-layout-editor.md).
- Layout que vem do servidor de forma assíncrona (`load`), com estado de carregando/erro/"Tentar novamente".
- **Não use** para um único bloco de campos fixo: use [DynamicFields](dynamic-fields.md) direto.
- **Não use** para filtros: use [FilterPanel](filter-panel.md).

## Uso rápido
### ESM
```js
import {DynamicPanel} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const data = {title: '', equipment: ''};
const painel = new DynamicPanel({
    layout: {tabs: [
        {id: 'main', title: 'Principal', icon: 'file-text', fields: [
            {field: 'title', label: 'Título', group: 'Identificação', order: 1, required: true},
            {field: 'equipment', label: 'Equipamento', type: 'lookup', group: 'Identificação', order: 2}
        ]},
        {id: 'exec', title: 'Execução', fields: [{field: 'notes', label: 'Observações', type: 'textarea'}]}
    ]},
    // ou: load: () => api.lerLayout(),   // Promise<{tabs}>
    mode: 'tabs',
    data,
    lookupFields: ['equipment'],
    onTabChange: (id) => console.log('aba', id),
    onFieldChange: (field, value) => marcarSujo()
});
painel.mount(document.getElementById('painel'));

painel.getValues();
painel.setActiveTab('exec');
```
### React
```jsx
import {useRef} from 'react';
import {DynamicPanel} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Registro({layout, registro}) {
    const ref = useRef(null);
    return (
        <DynamicPanel ref={ref} layout={layout} data={registro} mode="sections"
                      onFieldChange={() => console.log(ref.current.getValues())} />
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var painel = new DynamicPanel({
        load: function () { return fetch('/layout').then(function (r) { return r.json(); }); },
        data: {},
        onLoadError: function (e) { console.error(e); }
    });
    painel.mount(document.getElementById('painel'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `layout` | `{tabs: Tab[]} \| Tab[]` | — | Layout pronto. Tem precedência sobre `load`. Renormalizado a cada render. |
| `load` | `() => Promise<layout>` | — | Carregamento assíncrono (usado só sem `layout`). |
| `mode` | `'tabs' \| 'sections'` | `'tabs'` | `tabs`: barra de abas, uma por vez, grupos viram seções recolhíveis. `sections`: abas lado a lado como blocos com título; grupos viram subtítulos. |
| `activeTab` | `string` | primeira aba | Aba ativa (modo `tabs`). Reaplicada sempre que o valor da opção muda entre mounts. |
| `visibleTabs` | `string[]` | todas | Ids das abas exibidas, **nesta ordem**. Ids inexistentes são ignorados. |
| `collapsible` | `boolean` | `true` | Seções recolhíveis. `false` em `sections` = blocos fixos; em `tabs` = a aba inteira num bloco só, com títulos de grupo. |
| `data` | `Object` | objeto interno | Valores; **mutado no lugar** (contrato do DynamicFields). |
| `lookupFields`, `descriptionField`, `placeholders`, `idPrefix`, `texts` | | | Repassados a cada DynamicFields interno (ver [DynamicFields](dynamic-fields.md)). |
| `emptyText` | `string` | `texts.empty` do DynamicFields | Aba/bloco sem campos, nos dois modos (no `sections`, quando nenhuma aba exibida tem campos). Nunca substitui `texts.noTabs`, que é só para "nenhuma aba exibida". |
| `texts` | `object` | `DynamicPanel.DEFAULT_TEXTS` | Textos do painel **e** do DynamicFields. Do painel: `loading` 'Carregando layout...', `loadError` 'Não foi possível carregar o layout.', `retry` 'Tentar novamente', `noTabs` 'Nenhuma aba configurada.', `untitledTab` 'Dados'. |
| `onTabChange` | `(id, tab) => void` | — | Ver Eventos. |
| `onFieldChange` | `(field, value) => void` | — | Ver Eventos. |
| `onLookupOpen` | `(field) => void` | — | Ver Eventos. |
| `onLoad` | `(layout) => void` | — | Ver Eventos. |
| `onLoadError` | `(error) => void` | — | Ver Eventos. |

`Tab` (aba do layout):

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | índice após ordenação | Comparado como **texto**. |
| `title` | `string` | `texts.untitledTab` | |
| `order` | `number` | fim | Ordenação estável; sem `order` vai para o fim na ordem original. |
| `visible` | `boolean` | `true` | Oculta com `false`, `'false'`, `'N'` ou `0`. |
| `icon` | `string` | — | Nome do registry (`iconSvg`). |
| `fields` | `Field[]` | `[]` | |

`Field` = `DynamicField` (ver [DynamicFields](dynamic-fields.md)) mais:

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `order` | `number` | Ordem dentro da aba (mesma regra das abas). |
| `visible` | `boolean` | Mesmos valores falsos das abas. |
| `group` | `string \| null` | Título do grupo; vazio = sem grupo. |
| `defaultValue` | `*` | Gravado em `data[field]` só quando ele é `undefined`. |
| `required` / `readOnly` | `boolean \| 'true' \| 'S' \| 'Y' \| 1` | Flags de backend são aceitas. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `mount(el)` | `void` | Desenha. Sem `layout` e com `load`, inicia o carregamento na primeira vez. |
| `reload()` | `Promise<void>` | Chama `load()` de novo (se for o caso) ou só redesenha. |
| `setActiveTab(id)` | `boolean` | Troca a aba (modo `tabs`); `false` se id inexistente ou já ativa. Redesenha e chama `onTabChange`. |
| `getActiveTab()` | `string \| null` | |
| `getTabs()` | `Tab[]` | Abas exibidas no último render, normalizadas. |
| `getTab(id)` | `Tab \| null` | Aba normalizada (inclusive fora de `visibleTabs`). |
| `getGroups(id)` | `{title, fields}[]` | Campos da aba agrupados. |
| `toggleSection(key, collapsed?)` | `void` | Recolhe/expande sem redesenhar. Chave: id da aba (`sections`) ou `<abaId>::<grupo>` (`tabs`). |
| `getValues()` | `Object` | Campos de todas as abas exibidas: valor de `data` (ou `''`), sobrescrito pelo DOM dos blocos desenhados. |
| `destroy()` | `void` | Solta listeners e DynamicFields internos, descarta carga pendente e limpa o container. |

### Funções exportadas
| Função | Retorno | Descrição |
| --- | --- | --- |
| `normalizeLayout(layout)` | `{tabs, fields}` | Remove abas/campos ocultos, ordena por `order`, normaliza `required`/`readOnly`/`group`/`label`/`id`. `fields` é o mapa `field → campo` de todas as abas visíveis. **Não muta** a entrada. |
| `groupFields(fields)` | `{title: string \| null, fields}[]` | Agrupa por `group` na ordem da primeira aparição; sem grupo → `title: null`. Saída já serve de `groups` do DynamicFields. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onTabChange` | `id: string, tab: Tab` | Troca de aba por clique, teclado ou `setActiveTab()`. |
| `onFieldChange` | `field: string, value: string` | `change` de um campo (repasse do DynamicFields). |
| `onLookupOpen` | `field: string` | Clique na lupa habilitada. |
| `onLoad` | `layout: {tabs, fields}` (normalizado) | Depois de aplicar o layout vindo de `load`. |
| `onLoadError` | `error` | `load()` rejeitou ou lançou. O painel mostra o erro com "Tentar novamente". |

## React
- Props = opções. `layout`, `mode`, `activeTab`, `visibleTabs`, `collapsible`, `data`, `lookupFields`, `descriptionField`, `placeholders`, `idPrefix`, `emptyText`, `texts` redesenham quando mudam (por referência).
- `load` e os `on*` são estáveis: trocar a função `load` **não** recarrega — use `ref.current.reload()`.
- `ref` expõe `{instance, getValues(), setActiveTab(id), getActiveTab(), reload()}`.
- Para aba controlada: `activeTab={aba} onTabChange={setAba}`.

## CSS
- Raiz `.dk-dynamic-panel` (+ `--tabs` / `--sections`); barra `.dk-dynamic-panel-tabs`, aba `.dk-dynamic-panel-tab` (+ `--active`), `.dk-dynamic-panel-tab-icon`; corpo `.dk-dynamic-panel-body`.
- Seção `.dk-dynamic-panel-section` (+ `--collapsed`), `-section-header`, `-section-title`, `-section-icon`, `-section-chevron`, `-section-body`; bloco de campos `.dk-dynamic-panel-fields` (+ `--loose` para campos sem grupo).
- Estados `.dk-dynamic-panel-state` (+ `--error`), `-spinner`, `-retry`, `-empty`.
- Tokens: `--dk-brand` (aba ativa), `--dk-danger`/`--dk-danger-bg` (erro), `--dk-surface`, `--dk-bg`, `--dk-border`/`--dk-border-soft`, `--dk-radius*`, `--dk-shadow-soft`, `--dk-text*`.

## Acessibilidade e teclado
- Barra `role="tablist"`, abas `role="tab"` com `aria-selected` e *roving tabindex*; corpo `role="tabpanel"`.
- Na aba focada: `ArrowLeft`/`ArrowRight` (circular), `Home`, `End` trocam e focam a aba.
- Cabeçalhos de seção recolhível são `<button>` com `aria-expanded`; carregando `role="status"`, erro `role="alert"`.

## Armadilhas
- `data` é mutado (inclusive pelos `defaultValue` do layout, aplicados a cada render).
- Trocar de aba **redesenha** a aba nova a partir de `data` (o DynamicFields relê `dd/mm/aaaa` e listas numéricas corretamente).
- Recolher seção (`toggleSection`) não redesenha; trocar aba sim.
- Depois de uma falha de `load`, `mount()` só redesenha o erro; recarregue com o botão ou `reload()`.
- Ids de aba são comparados como texto (`activeTab: 1` casa com `id: '1'`).
- Mensagens de vazio seguem a mesma regra nos dois modos: nenhuma aba exibida → `texts.noTabs`; aba/bloco sem campos → `emptyText` (ou `texts.empty`). No modo `sections`, abas sem campos são omitidas; a mensagem só aparece quando **todas** estão vazias.
- `getValues()` inclui campos de abas não desenhadas (lidos de `data`), mas não de abas fora de `visibleTabs`.
