# Ícones (registro) e utilitários de escape

> Registro de ícones SVG **inline** (traçado Lucide 24×24, `stroke: currentColor`) — sem CDN, funciona offline e sob CSP restritiva — mais os utilitários `escapeHtml`/`escapeAttr` usados por todos os componentes para montar HTML com segurança.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (`iconSvg`, `ICONS`, `registerIcon`, `renderIcons`, `escapeHtml`, `escapeAttr`) · **React:** sem hook; `iconSvg` e `registerIcon` são reexportados por `@sk-tecnologia/dev-kit-ui-react` (o resto, importe do core) · **Global (addon/CDN):** `window.DevKitUI.icons.{iconSvg, ICONS, registerIcon, renderIcons}` e `window.DevKitUI.dom.{escapeHtml, escapeAttr}` — **não** há `window.iconSvg`/`window.escapeHtml` soltos.

## Quando usar
- Ícone dentro de HTML montado por string (templates, `format` com `html: true` no [DataGrid](data-grid.md), `getIcon` do [Tree](tree.md)).
- Nomear ícones nas opções dos componentes (`rowActions[].icon`, `LazySection.icon`, `TreeNode.icon`, `FILE_TYPE_ICONS`).
- Migrar markup antigo `<i data-lucide>` / `<ion-icon name>` com `renderIcons()`.
- `escapeHtml` para interpolar texto em posição de **texto**; `escapeAttr` para dentro de **atributo** entre aspas.
- **Não use** para ilustrações coloridas/multicor: os glifos são de traço, herdam `currentColor`.

## Uso rápido
### ESM
```js
import {iconSvg, registerIcon, renderIcons, escapeHtml, escapeAttr} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';   // traz o estilo .dk-icon

botao.innerHTML = iconSvg('trash-2') + ' Excluir';
titulo.innerHTML = iconSvg('alert-triangle', {className: 'meu-alerta', size: '20px'}) + escapeHtml(nome);
link.innerHTML = '<a title="' + escapeAttr(nome) + '">' + escapeHtml(nome) + '</a>';

registerIcon('meu-glifo', '<path d="M4 4h16v16H4z"/>');
// SVG sólido com viewBox próprio (ex.: Font Awesome): sai com a classe dk-icon--solid
registerIcon('meu-solido', '<path d="M0 0h512v512H0z"/>', {viewBox: '0 0 512 512'});

// markup legado / template do consumidor:
container.innerHTML = '<span data-dk-icon="search"></span> <i data-lucide="x"></i>';
renderIcons(container);
```
### React
```jsx
import {iconSvg} from '@sk-tecnologia/dev-kit-ui-react';

// iconSvg devolve string: injete como HTML (o conteúdo é do registro, não de usuário)
const Icone = ({name}) => <span dangerouslySetInnerHTML={{__html: iconSvg(name)}} />;
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const {iconSvg, registerIcon, renderIcons} = window.DevKitUI.icons;
    document.getElementById('btn').innerHTML = iconSvg('save') + ' Salvar';
    renderIcons(document.body);   // troca <ion-icon name="close"> etc.
</script>
```

## Opções
### `iconSvg(name, opts?)`
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `className` | `string` | — | Classe(s) extra(s), somada(s) a `dk-icon`. Escapada. |
| `size` | `string \| number` | — | Vira `style="width:…;height:…"`. Texto com unidade (`'20px'`, `'1.25em'`); número vira px (`32` → `32px`). Valor com `;`, `:`, chaves, aspas ou `<>` é ignorado. |

Sem `size`, o ícone mede `1em` (acompanha o `font-size`) e tem a cor de `currentColor`.

## Métodos
| Função | Retorno | Descrição |
| --- | --- | --- |
| `iconSvg(name, opts?)` | `string` | `<svg class="dk-icon …" viewBox="0 0 24 24" aria-hidden="true">…</svg>` (glifo sólido: `class="dk-icon dk-icon--solid …"` e o viewBox dele). Aceita nome canônico ou alias. **Nome desconhecido devolve `''`** (nunca lança). |
| `ICONS` | `Record<string, string>` | Mapa nome → conteúdo interno do `<svg>` (paths, circles…). Mutável. |
| `registerIcon(name, svgInner, opts?)` | `void` | Adiciona ou **substitui** um ícone. `svgInner` é só o miolo (sem a tag `<svg>`). Sem `opts`: viewBox 24×24 de traço. Com `opts.viewBox`: ícone **sólido** (preenchido, classe `dk-icon--solid`) naquele viewBox. |
| `renderIcons(root?)` | `void` | Em `root` (padrão `document`), troca todo `[data-dk-icon="nome"]`, `[data-lucide="nome"]` e `ion-icon[name="nome"]` pelo SVG, preservando o `class` do elemento. Nome desconhecido fica intacto. |
| `escapeHtml(text)` | `string` | Escapa `&`, `<`, `>` para **posição de texto** em `innerHTML`. `null`/`undefined` → `''`. Usa o DOM (precisa de `document`). |
| `escapeAttr(value)` | `string` | Escapa `&`, `<`, `>`, `"`, `'` — use em **todo** `atributo="…"` montado por concatenação. Não depende do DOM. |

### Ícones disponíveis
| Grupo | Nomes |
| --- | --- |
| Status | `check`, `check-circle`, `x`, `alert-circle`, `alert-triangle`, `info`, `help-circle` |
| Navegação | `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `chevrons-left`, `chevrons-right`, `chevrons-up`, `chevrons-down`, `chevrons-up-down`, `arrow-left`, `arrow-right`, `arrow-up`, `arrow-down`, `skip-back`, `skip-forward` |
| Ações | `plus`, `trash-2`, `copy`, `save`, `download`, `upload`, `refresh-cw`, `rotate-ccw`, `search`, `filter`, `settings`, `more-vertical`, `printer`, `pipette`, `eye`, `eye-off` |
| Objetos | `calendar`, `clock`, `clipboard-list`, `file-text`, `file-plus`, `table`, `code`, `image`, `layers`, `grid`, `id-card`, `wrench`, `banknote`, `message-square`, `message-square-more` |
| Pessoas e marcação | `users`, `locate`, `star`, `star-filled` (preenchido com `currentColor`) |
| Hierarquia (traço) | `factory`, `box`, `align-left` |
| Nível da árvore (**sólidos**, SVG original do antigo `NivelIcones`, Font Awesome Free solid, CC BY 4.0) | `level-factory`, `level-list`, `level-cube`, `level-construct`, `level-settings` — no Sankhya, `mapLevelIcon(MMS_TRDNIV.ICONE)` devolve esses nomes |

### Aliases (nomes Ionicons/legados aceitos)
| Alias | Vira |
| --- | --- |
| `chevron-back` | `chevron-left` |
| `chevron-forward` | `chevron-right` |
| `chevron-down-outline` | `chevron-down` |
| `close`, `close-outline` | `x` |
| `checkmark`, `checkmark-outline` | `check` |
| `search-outline` | `search` |
| `calendar-outline` | `calendar` |
| `time`, `time-outline` | `clock` |
| `information-circle-outline` | `info` |
| `warning-outline` | `alert-triangle` |
| `alert-circle-outline` | `alert-circle` |
| `add-outline` | `plus` |
| `trash-outline` | `trash-2` |
| `settings-outline` | `settings` |
| `ellipsis-vertical` | `more-vertical` |
| `print-outline` | `printer` |
| `download-outline` | `download` |
| `funnel-outline` | `filter` |
| `document-text-outline` | `file-text` |
| `list-outline` | `clipboard-list` |
| `people`, `people-outline` | `users` |
| `locate-outline` | `locate` |
| `star-outline` | `star` |
| `layers-outline` | `layers` |
| `id-card-outline` | `id-card` |
| `construct`, `construct-outline` | `wrench` |
| `chatbox`, `chatbox-outline` | `message-square` |
| `chatbox-ellipses-outline` | `message-square-more` |
| `cash`, `cash-outline` | `banknote` |
| `grid-outline`, `layout-grid` | `grid` |

Os aliases não aparecem em `ICONS` e não podem ser sobrescritos por `registerIcon` (registrar `'close'` cria um ícone novo com esse nome, que passa a ter precedência sobre o alias).

## Eventos (callbacks)
Nenhum.

## React
Não há componente `<Icon/>`: `iconSvg` devolve string. Use `dangerouslySetInnerHTML` (seguro com ícones do registro) ou passe o nome às props dos componentes. `registerIcon` é global ao módulo: chame uma vez na inicialização, antes do primeiro render que usa o ícone.

## CSS
- `.dk-icon` (em `styles/base.css`): `width/height: 1em`, `vertical-align: -0.125em`, `fill: none`, `stroke: currentColor`, `stroke-width: 2`, cantos arredondados. Mude cor com `color` e tamanho com `font-size` (ou `width/height`).
- `.dk-icon--solid`: `fill: currentColor`, `stroke: none`. Vem sozinha nos glifos registrados com `viewBox` (os `level-*`); use direto num SVG sólido do host: `<svg class="dk-icon dk-icon--solid" viewBox="0 0 512 512">…</svg>`.
- Sem variáveis CSS próprias.

## Acessibilidade e teclado
Todo SVG sai com `aria-hidden="true"`: é decorativo. Botão só com ícone precisa de `aria-label` (os componentes da lib já põem).

## Armadilhas
- Ícone com nome errado some em silêncio (`''`). Confira a lista acima.
- `escapeHtml` **não serve em atributo** (não escapa aspas): `src="' + escapeHtml(url) + '"` com `url = '" onerror="…'` injeta handler. Em atributo, sempre `escapeAttr`.
- `escapeHtml` cria um elemento do DOM: não funciona em SSR/Node sem `document`; `escapeAttr` funciona.
- `className` e `size` são escapados; ainda assim são estilo/classe — não os derive de dado de usuário sem necessidade. `renderIcons` repassa o `class` do elemento original como `className`.
- `registerIcon` não sanitiza: o conteúdo vai cru para o `innerHTML`. Só registre SVG confiável.
- `renderIcons` usa `outerHTML`: o elemento original é substituído (listeners e atributos além de `class` se perdem).
- No build global os ícones ficam só em `window.DevKitUI.icons` e os utilitários de escape em `window.DevKitUI.dom`.
