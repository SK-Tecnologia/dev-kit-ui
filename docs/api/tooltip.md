# Tooltip

> Balão de dica customizado que substitui o `title` nativo, ligado por delegação a qualquer elemento com `data-dk-tooltip`.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useTooltip()` · **Global (addon/CDN):** `window.Tooltip` (também `window.DevKitUI.Tooltip`)

## Quando usar
- Dica curta em botão-ícone, cabeçalho ou campo, só no hover com o mouse parado.
- Tela inteira com dicas: um `init()` no boot cobre todos os elementos marcados, inclusive os criados depois.
- **Não use** para retorno de ação: use [Toast](toast.md).
- **Não use** para informação essencial (não aparece no teclado nem no toque) — coloque-a no rótulo ou no corpo da tela.

## Uso rápido
### ESM
```js
import {Tooltip} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

Tooltip.init({delayMs: 600}); // uma vez, no boot da tela
document.body.insertAdjacentHTML('beforeend',
    '<button data-dk-tooltip="Excluir registro">🗑</button>');
// ao sair da tela:
Tooltip.destroy();
```
### React
```jsx
import {useTooltip} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function App() {
    useTooltip({delayMs: 600}); // UMA vez, no componente raiz
    return <button data-dk-tooltip="Excluir registro">Excluir</button>;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<button data-dk-tooltip="Atualizar a lista">Atualizar</button>
<script>
    Tooltip.init();
</script>
```

## Opções
Passadas em `Tooltip.init(opts)`.

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `delayMs` | `number` | `1500` | Tempo com o mouse parado sobre o elemento antes de mostrar. |

Marcação no elemento:

| Atributo | Descrição |
| --- | --- |
| `data-dk-tooltip="texto"` | Texto do balão (lido no momento de mostrar; entra como texto, não HTML). Vale também para descendentes do elemento marcado (`closest`). |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `Tooltip.init(opts?)` | `void` | Liga os listeners globais em `document` (captura). Seguro chamar de novo: não duplica listener, mas **atualiza** `delayMs` se informado. |
| `Tooltip.destroy()` | `void` | Desliga os listeners, remove o balão do DOM e volta `delayMs` para 1500. No core não há contagem de referência: um `destroy()` desliga para todos (veja React). |

## Eventos (callbacks)
Nenhum.

## React
`useTooltip({delayMs?, enabled?})` chama `Tooltip.init` na montagem e conta referências: `Tooltip.destroy` só é chamado quando o **último** componente que usa o hook desmonta. Vários componentes podem chamar `useTooltip`; com `delayMs` diferentes, vale o do último que montou ou mudou. `enabled: false` não liga nada (nem conta). Não há componente `<Tooltip/>`: marque os elementos com `data-dk-tooltip`.

## CSS
- Raiz: `.dk-tooltip` (`position: fixed` em `document.body`, `pointer-events: none`, `max-width: 240px`); visível com `.dk-tooltip--visible`.
- Cores literais (fundo `rgba(30, 41, 59, 0.92)`, texto `#f8fafc`) — não há token de cor próprio; sobrescreva `.dk-tooltip` para tematizar.
- Tokens: `--dk-z-tooltip`, `--dk-radius-sm`, `--dk-shadow-soft`.

## Acessibilidade e teclado
- O balão tem `role="tooltip"`, mas **não** é associado ao alvo (`aria-describedby` não é definido) e não aparece por foco de teclado nem toque.
- Foco, `mousedown` e scroll escondem o balão (ou cancelam o pendente) de propósito.
- Para leitor de tela, mantenha um `aria-label` no elemento (as toolbars da lib já fazem isso).

## Armadilhas
- Estado **global** (um balão e um conjunto de listeners por página). Em React, `useTooltip` conta referências e o unmount de um componente não desliga o tooltip dos outros. Fora do React, `Tooltip.destroy()` desliga para todos — inclusive para componentes React que usam o hook; não misture `destroy()` manual com o hook.
- Não converte `title` automaticamente: um elemento com `title` **e** `data-dk-tooltip` mostra os dois balões.
- `destroy()` restaura `delayMs` para 1500; o próximo `init()` sem opções usa o padrão.
- Passar o mouse de um elemento marcado para um filho dele (ex.: o `<svg>` dentro do botão de ícone) **não** esconde o balão nem reinicia o atraso: o `mouseout` é ignorado quando o `relatedTarget` continua dentro do alvo. Sair para fora do alvo esconde.
- O texto é lido do atributo só na hora de mostrar; trocar o atributo com o balão visível não atualiza o balão.
