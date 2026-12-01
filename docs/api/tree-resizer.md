# TreeResizer

> Redimensiona um painel lateral arrastando uma alça vertical, com limites mínimo/máximo, largura persistida em `localStorage` e duplo clique para voltar ao padrão.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useTreeResizer()` · **Global (addon/CDN):** `window.TreeResizer` (também `window.DevKitUI.TreeResizer`)

## Quando usar
- Painel lateral (árvore, filtros, detalhe) cuja largura o usuário ajusta e espera reencontrar igual ao voltar.
- Não depende do [Tree](tree.md): serve para qualquer painel.
- **Não use** para redimensionar coluna de grade: o [DataGrid](data-grid.md) tem `resizable` + `storageKey`.

## Uso rápido
### ESM
```js
import {TreeResizer} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

// <aside id="arvoreAside"></aside><div id="arvoreHandle" class="dk-tree-resizer-handle"></div><main></main>
const resizer = new TreeResizer({
    panel: '#arvoreAside',
    handle: '#arvoreHandle',
    storageKey: 'minhaTela.larguraArvore',
    minWidth: 220,
    onChange: (px) => console.log(px)
});
resizer.init();
// ao sair da tela:
resizer.destroy();
```
### React
```jsx
import {useRef} from 'react';
import {useTreeResizer} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Layout() {
    const panelRef = useRef(null);
    const handleRef = useRef(null);
    useTreeResizer({panelRef, handleRef, storageKey: 'minhaTela.larguraArvore'});
    return (
        <div style={{display: 'flex'}}>
            <aside ref={panelRef}>…</aside>
            <div ref={handleRef} className="dk-tree-resizer-handle" />
            <main style={{flex: 1}}>…</main>
        </div>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    new TreeResizer({panel: 'arvoreAside', handle: 'arvoreHandle', storageKey: 'os.arvore'}).init();
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `panel` | `HTMLElement \| string` | — | Painel redimensionado. String começando com `#`, `.` ou `[` é seletor; senão é id (`'arvoreAside'`). Resolvido no `init()`. |
| `handle` | `HTMLElement \| string` | — | Alça arrastável (mesmas regras). |
| `storageKey` | `string` | `'dk-tree-resizer.width'` | Chave do `localStorage`. Use uma por tela. |
| `onChange` | `(px: number) => void` | — | Ver Eventos. |
| `defaultWidth` | `number` | `420` | Largura sem valor salvo e no duplo clique. |
| `minWidth` | `number` | `260` | Mínimo. |
| `maxWidth` | `number` | `720` | Máximo — limitado também a 65% da largura da janela (quando isso for maior que `minWidth`). |

`0` em `defaultWidth`/`minWidth`/`maxWidth` é tratado como "não informado" (usa o padrão).

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new TreeResizer(opts)` | `TreeResizer` | Não toca no DOM. |
| `init()` | `number` | Resolve os elementos, aplica a largura salva (ou padrão), liga `mousedown`/`dblclick` na alça e devolve a largura aplicada. Se algum elemento não existir, não liga nada e só devolve a largura salva. |
| `destroy()` | `void` | Solta os listeners (inclusive os de `document` se houver arrasto) e remove `dk-resizing` do body. |
| `TreeResizer.DEFAULT_WIDTH` *(estático)* | `number` | `420`. |

As opções ficam como propriedades públicas da instância (`panel`, `handle`, `storageKey`, `onChange`, `defaultWidth`, `minWidth`, `maxWidth`); mudar depois do `init()` não reaplica nada.

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onChange` | `(px)` | A cada aplicação de largura: no `init()`, em **cada** `mousemove` do arrasto e no duplo clique. A largura é gravada no `localStorage` só no `mouseup` e no duplo clique. |

## React
`useTreeResizer({panelRef, handleRef, storageKey?, onChange?, defaultWidth?, minWidth?, maxWidth?})` cria o resizer num efeito (precisa dos dois refs já preenchidos no commit), chama `init()` e `destroy()` no unmount. Mudar `storageKey`/`defaultWidth`/`minWidth`/`maxWidth` recria o resizer; `onChange` pode ser inline. Não devolve nada.

## CSS
- `.dk-tree-resizer-handle` — estilo **opcional** da alça (6px, linha `--dk-border`, `--dk-brand` no hover/arrasto). Você pode estilizar o seu próprio elemento.
- Durante o arrasto o `<body>` recebe `.dk-resizing` (cursor `col-resize` em tudo e `user-select: none`).
- O painel recebe `width`, `min-width` e `max-width` inline com o mesmo valor — o layout precisa aceitar largura fixa no painel (ex.: flex com `flex: none` no painel e `flex: 1` no conteúdo).

## Acessibilidade e teclado
Só mouse: não há suporte a teclado nem a toque (eventos `mousedown`/`mousemove`), e a alça não tem `role="separator"`. Adicione `role="separator"`/`aria-orientation="vertical"` ao seu elemento se precisar.

## Armadilhas
- `storageKey` padrão é compartilhada: duas telas sem `storageKey` dividem a mesma largura.
- O valor salvo é re-limitado ao ler; se a janela encolher, a largura cai para o teto de 65% da janela.
- `onChange` em cada `mousemove` dispara muito — não faça trabalho pesado nele (ou faça debounce).
- Elemento passado como string é resolvido **só no `init()`**: ele precisa existir nesse momento.
- Chamar `init()` duas vezes não duplica listener, mas reaplica a largura salva.
