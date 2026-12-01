# Badge (`renderBadge`)

> Etiqueta curta de status ou categoria ("Aberta", "Crítica", "3 pendências"): classe CSS `.dk-badge` com variantes semânticas e uma função pura `renderBadge()` que devolve o HTML pronto.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (`renderBadge`, `BADGE_VARIANTS`) · **React:** `<Badge/>` (e `renderBadge` reexportado) · **Global (addon/CDN):** `window.DevKitUI.badge.{renderBadge, BADGE_VARIANTS}` — **não** há `window.renderBadge` solto.

## Quando usar
- Status/criticidade numa célula do [DataGrid](data-grid.md) (`format` + `html: true`).
- Marcar um item em qualquer HTML montado por string (corpo de [InfoCard](info-card.md), título de seção).
- **Não use** para contador em botão de toolbar: use `badge` dos `extraButtons` do [GridToolbar](grid-toolbar.md)/[FormToolbar](form-toolbar.md).
- **Não use** para o selo de nó da árvore: o [Tree](tree.md) tem `node.badge` próprio.

## Uso rápido
### ESM
```js
import {renderBadge} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

el.innerHTML = renderBadge({text: 'Aberta', variant: 'info'});
// <span class="dk-badge dk-badge--info">Aberta</span>

el.innerHTML = renderBadge('Rascunho');                       // só o texto: variante neutral
el.innerHTML = renderBadge({text: 'Lubrificação', color: '#7c3aed', background: '#f5f3ff'});
```
### DataGrid (coluna de status)
```js
import {DataGrid, renderBadge} from '@sk-tecnologia/dev-kit-ui';

const STATUS = {A: ['Aberta', 'info'], F: ['Fechada', 'success'], C: ['Cancelada', 'danger'], P: ['Pendente', 'warning']};

new DataGrid({
    columns: [
        {field: 'NUMOS', label: 'OS'},
        {field: 'STATUS', label: 'Status', html: true,
            format: (row) => {
                const [text, variant] = STATUS[row.STATUS] || [row.STATUS, 'neutral'];
                return renderBadge({text, variant});
            }}
    ],
    rows
}).mount(document.getElementById('grade'));
```
`renderBadge` escapa o texto, então `html: true` é seguro aqui. Ordenação e seleção de valores do funil usam o valor **bruto** (`row.STATUS`); a condição de filtro ("contém", "igual"...) e os rótulos do funil usam o **texto visível** da badge (com `html: true` as tags são removidas para isso).
### React
```jsx
import {Badge} from '@sk-tecnologia/dev-kit-ui-react';

<Badge variant="success">Fechada</Badge>
<Badge text="Lubrificação" color="#7c3aed" background="#f5f3ff" />
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const {renderBadge} = window.DevKitUI.badge;
    document.getElementById('status').innerHTML = renderBadge({text: 'Crítica', variant: 'danger'});
</script>
```

## Opções
### `renderBadge(opts)`
`opts` é um objeto ou só o texto (`renderBadge('Aberta')`).

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `text` | `string \| number` | — | Texto exibido (escapado). Vazio/ausente → `renderBadge` devolve `''`. `0` é texto válido. |
| `variant` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger' \| 'brand'` | `'neutral'` | Variante pronta. Valor fora da lista cai em `'neutral'`. |
| `color` | `string` | — | Cor do texto (e da borda, a 25%) só desta badge: vira `--dk-badge-color` inline. Valor com `;`, `:`, chaves, aspas ou `<>` é ignorado. |
| `background` | `string` | — | Fundo só desta badge: vira `--dk-badge-bg` inline. Mesma regra de validação. |
| `title` | `string` | — | Tooltip nativo (`title`). Escapado. |
| `className` | `string` | — | Classe(s) extra(s). Escapada. |

### `<Badge/>` (React)
Mesmas props, mais `children` (preferido a `text`). Sem conteúdo, não desenha nada.

## Métodos
| Função | Retorno | Descrição |
| --- | --- | --- |
| `renderBadge(opts)` | `string` | `<span class="dk-badge dk-badge--<variant> [className]" [style] [title]>texto</span>`. Pura, não usa DOM (roda em Node/SSR). |
| `BADGE_VARIANTS` | `readonly string[]` | `['neutral', 'info', 'success', 'warning', 'danger', 'brand']`. |

## Eventos (callbacks)
Nenhum.

## React
`<Badge/>` desenha o `<span>` direto (não há instância do core). Para célula de `<DataGrid>`, `columns[].format` devolve string: use `renderBadge` com `html: true`.

## CSS
- `.dk-badge` (pílula, `0.6875rem`, peso 700, sem quebra de linha, reticências) + `.dk-badge--<variant>`.
- Cada variante só define `--dk-badge-color` e `--dk-badge-bg`; a regra base os consome. Cores das variantes vêm dos tokens: `--dk-text-muted`/`--dk-border-soft` (neutral), `--dk-info`/`--dk-info-bg`, `--dk-success`/`--dk-success-bg` (cai em `--dk-brand-light`), `--dk-warning`/`--dk-warning-bg`, `--dk-danger`/`--dk-danger-bg`, `--dk-brand-hover`/`--dk-brand-light` (brand).
- Cor própria reutilizável: crie uma classe do host que redefina as duas variáveis, com seletor mais específico que a variante (`.dk-badge.minha-lubrificacao {--dk-badge-color: …; --dk-badge-bg: …}`) e passe `className: 'minha-lubrificacao'`.

## Acessibilidade e teclado
Texto comum, lido pelo leitor de tela. Não dependa só da cor: o texto já deve dizer o status.

## Armadilhas
- O mapa valor → texto/variante é do host (a lib não conhece "A = Aberta").
- `color`/`background` são inline: use para casos pontuais; para paleta fixa, prefira classe do host.
- `.sk-badge--azul/verde/...` do addon de origem não existem aqui: `azul → info`, `verde → success`, `vermelho → danger`, `laranja → warning`, `cinza → neutral`.
