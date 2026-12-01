# InfoCard

> Card genérico "ícone + título + corpo", com área de ações no cabeçalho; o corpo é HTML pronto do host.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<InfoCard/>` · **Global (addon/CDN):** `window.InfoCard` (também `window.DevKitUI.InfoCard`)

## Quando usar
- Bloco de informação em painel lateral ou dashboard (conflitos, resumo, observações).
- Agrupar conteúdo livre sob um título com ícone e, opcionalmente, botões no cabeçalho.
- **Não use** para formulário de campos: use `DynamicFields`/`DynamicPanel`.
- **Não use** para seções recolhíveis/carregadas sob demanda: use `LazySections`.

## Uso rápido
### ESM
```js
import {InfoCard} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const card = new InfoCard({icon: 'info', title: 'Conflitos', bodyHtml: '<p>Nenhum conflito.</p>'});
card.mount(document.getElementById('painel'));

// sem binding reativo: altere options e monte de novo
card.options.bodyHtml = '<p>2 conflitos.</p>';
card.mount();
```
### React
```jsx
import {InfoCard} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

<InfoCard icon="info" title="Conflitos" emptyText="Sem conflitos.">
    {conflitos.map((c) => <p key={c.id}>{c.texto}</p>)}
</InfoCard>
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="painel"></div>
<script>
    new InfoCard({icon: 'info', title: 'Resumo', bodyHtml: '<p>12 itens.</p>'})
        .mount(document.getElementById('painel'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `string` | — (sem ícone) | Nome do ícone no registry da lib; nomes Ionicons antigos funcionam por alias. |
| `title` | `string` | `''` | Texto do título — **escapado** pelo componente (HTML aparece como texto). Para HTML no header, use `actionsHtml`. |
| `bodyHtml` | `string` | `''` | **HTML** do corpo, interpolado sem escape. |
| `actionsHtml` | `string` | — | **HTML** à direita do título, no cabeçalho (botões etc.). Só renderiza o wrapper se informado. |
| `emptyText` | `string` | `'Nenhuma informação.'` | Texto mostrado (via CSS `::before`) quando o corpo está vazio — `:empty` ou classe `dk-info-card-body--empty`. `''` desliga. Vale também no React com `children`. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new InfoCard(options?)` | `InfoCard` | Guarda uma cópia rasa das opções em `.options`. |
| `mount(el?)` | `void` | Desenha o card no container (substitui o conteúdo). Sem argumento, redesenha no container atual. |
| `destroy()` | `void` | Limpa o container e solta a referência. |

## Eventos (callbacks)
Nenhum. Para reagir a cliques em `actionsHtml`/`bodyHtml`, ligue listeners (de preferência por delegação) no container.

## React
- Props = opções (`icon`, `title`, `bodyHtml`, `actionsHtml`, `emptyText`) + `children` + `className` (no `<div>` container).
- Prefira `children` a `bodyHtml`: com `children`, o core desenha só o chassi e o React renderiza os filhos via portal num nó próprio que sobrevive aos redesenhos — estado e eventos dos filhos não se perdem quando `title`/`icon` mudam. Com `children`, `bodyHtml` é ignorado.
- Não expõe `ref` (não usa `forwardRef`).
- `title` é texto (escapado); `actionsHtml` continua HTML cru também no React.
- Com `children` que não renderizam nada (`null`, `false`, lista vazia, componente que devolve `null`), o corpo ganha `.dk-info-card-body--empty` e o `emptyText` aparece; um `MutationObserver` acompanha os filhos esvaziando ou voltando.

## CSS
- Raiz: `.dk-info-card`; partes `.dk-info-card-header`, `.dk-info-card-title`, `.dk-info-card-icon`, `.dk-info-card-actions`, `.dk-info-card-body` (com `data-empty-text`).
- Estado vazio: `.dk-info-card-body:empty::before` e `.dk-info-card-body--empty::before` (`content: attr(data-empty-text)`).
- Tokens que mais afetam: `--dk-surface`, `--dk-border-soft`, `--dk-radius-lg`, `--dk-shadow-soft`, `--dk-text-faint`.

## Acessibilidade e teclado
O título é um `<h3>`; ajuste o nível no contexto da página, se necessário, por CSS/estrutura do host. Sem interação própria.

## Armadilhas
- **`bodyHtml` e `actionsHtml` não são escapados** (HTML cru por contrato). Texto vindo de banco/usuário precisa passar por `escapeHtml` (exportado pelo pacote) antes. `title` é escapado: não passe HTML nele (sairia como texto) e não o escape duas vezes.
- `mount()` refaz tudo via `innerHTML`: listeners ligados diretamente em elementos internos se perdem a cada redesenho.
- No vanilla, o `emptyText` depende de `:empty`: qualquer espaço em branco em `bodyHtml` impede o texto de aparecer. No React com `children`, o vazio é detectado pelos nós renderizados (texto só de espaço conta como conteúdo).
- O construtor copia as opções; alterar o objeto original depois não afeta o card — altere `card.options`.
