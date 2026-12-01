# ColorPicker

> Popover de seleção de cor livre (quadrado saturação/brilho, matiz, opacidade, hex, conta-gotas e "Últimas cores"), ancorado num elemento; acompanha funções puras de conversão de cor e da paleta de recentes.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<ColorInput/>` e `useColorPicker()` · **Global (addon/CDN):** `window.ColorPicker` (também `window.DevKitUI.ColorPicker`; funções em `window.DevKitUI.colorUtils`)

Exports ESM relacionados:
- conversões (`color-utils`): `isValidHex`, `normalizeHex`, `hexToRgba`, `rgbaToHex`, `rgbToHsv`, `hsvToRgb`, `hexToHsv`, `hsvToHex`;
- paleta (`color-palette`): `DEFAULT_COLOR_PALETTE`, `DEFAULT_RECENT_STORAGE_KEY`, `getRecentColors`, `addRecentColor`, `clearRecentColors`.

No script clássico, as funções **não** são globais soltas: use `DevKitUI.colorUtils.isValidHex(...)` etc. (o objeto tem as 8 conversões + `getRecentColors`, `addRecentColor`, `clearRecentColors` e as constantes `DEFAULT_COLOR_PALETTE` e `DEFAULT_RECENT_STORAGE_KEY`).

## Quando usar
- Deixar o usuário escolher uma cor qualquer (com ou sem transparência) para títulos, células, etiquetas.
- Botão-amostra de cor num formulário React: `<ColorInput/>`.
- Validar/converter cores no host (`isValidHex`, `normalizeHex`, `hexToRgba`...) mesmo sem abrir o popover.
- **Não use** para escolher entre poucas cores fixas de domínio: um [CustomSelect](custom-select.md) ou botões simples são mais claros.

## Uso rápido
### ESM
```js
import {ColorPicker, isValidHex, normalizeHex} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const picker = new ColorPicker();
botao.addEventListener('click', () => {
    if (picker.isOpen()) { picker.close(); return; }
    picker.open({
        anchorEl: botao,
        value: '#3b82f6',
        storageKey: 'minhaTela.cores',
        onChange: (hex) => aplicar(hex),
        onClose: (hex) => salvar(hex)
    });
});

isValidHex('#abc');     // true
normalizeHex('#ABC');   // '#aabbcc'
```
### React
```jsx
import {useState} from 'react';
import {ColorInput, useColorPicker} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function CorTitulo() {
    const [cor, setCor] = useState('#3b82f6');
    return <ColorInput value={cor} onChange={setCor} storageKey="minhaTela.cores" alpha={false} />;
}

// Popover ancorado num botão seu:
function BotaoCor({cor, setCor}) {
    const picker = useColorPicker();
    return <button onClick={(e) => picker.open({anchorEl: e.currentTarget, value: cor, onChange: setCor})}>Cor</button>;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var picker = new ColorPicker();
    var botao = document.getElementById('btnCor');
    botao.addEventListener('click', function () {
        picker.open({anchorEl: botao, value: '#0174c7', onChange: function (hex) { botao.style.background = hex; }});
    });
    DevKitUI.colorUtils.hexToRgba('#0174c7'); // {r: 1, g: 116, b: 199, a: 1}
</script>
```

## Opções
`new ColorPicker()` não recebe opções; elas vão em cada `open(options)`.

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `anchorEl` | `HTMLElement` | — | Elemento de onde sai a posição (abre embaixo, alinhado à esquerda; sobe se não couber). Clique nele não conta como "clique fora". |
| `value` | `string` | `'#3b82f6'` | Cor inicial: `#rgb`, `#rrggbb` ou `#rrggbbaa`. Inválida vira `#3b82f6`. |
| `onChange` | `(hex) => void` | — | Ver Eventos. |
| `onClose` | `(hex) => void` | — | Ver Eventos. |
| `alpha` | `boolean` | `true` | `false` esconde slider/campo de opacidade e o valor sai sempre `#rrggbb`. |
| `palette` | `string[]` | `DEFAULT_COLOR_PALETTE` (16 cores) | Semente das "Últimas cores" quando ainda não há nada salvo. Hex inválidos são ignorados. |
| `storageKey` | `string` | `'dk-color-picker-recent'` (`DEFAULT_RECENT_STORAGE_KEY`) | Chave do `localStorage` das últimas cores. |
| `maxRecent` | `number` | `16` | Quantas últimas cores guardar/exibir. |
| `showRecent` | `boolean` | `true` | Mostra a seção "Últimas cores" (e grava nela ao fechar). |
| `texts` | `object` | ver abaixo | Textos exibidos (mesclados com o padrão). |

`texts`: `title` ('Seletor de cor', `aria-label` do popover), `saturation` ('Saturação e brilho'), `hue` ('Matiz'), `opacity` ('Opacidade'), `hex` ('Hex'), `eyedropper` ('Conta-gotas'), `recent` ('Últimas cores').

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `open(options)` | `void` | Abre o popover em `document.body`. Descarta (sem `onClose`) o que esta instância tiver aberto e fecha (com `onClose`) qualquer outro ColorPicker aberto na página. |
| `close()` | `void` | Fecha; grava a cor nas recentes se mudou; chama `onClose`. |
| `isOpen()` | `boolean` | |
| `getValue()` | `string` | Última cor emitida (vale também depois de fechar). |
| `destroy()` | `void` | Fecha **sem** chamar `onClose` (ainda grava a cor nas recentes se mudou) e descarta as opções. |

### Funções de cor (puras, sem DOM)
| Função | Retorno | Descrição |
| --- | --- | --- |
| `isValidHex(value)` | `boolean` | `true` para `#abc`, `#aabbcc`, `#aabbccdd` (com `#`, qualquer caixa, espaços nas pontas tolerados). |
| `normalizeHex(hex)` | `string \| null` | `#ABC` → `#aabbcc`; mantém o alfa; inválido → `null`. Use para comparar cores. |
| `hexToRgba(hex)` | `{r, g, b, a}` | r/g/b 0–255, a 0–1. **Entrada inválida vira preto opaco** — valide antes. |
| `rgbaToHex({r, g, b, a?})` | `string` | Hex minúsculo; omite o alfa quando `a >= 0.999`. Valores são arredondados e limitados a 0–255. |
| `rgbToHsv({r, g, b})` | `{h, s, v}` | h 0–360, s/v 0–100. |
| `hsvToRgb({h, s, v})` | `{r, g, b}` | 0–255, **não arredondado**. |
| `hexToHsv(hex)` | `{h, s, v, a}` | Atalho. |
| `hsvToHex({h, s, v, a?})` | `string` | Atalho. |

### Funções da paleta (localStorage)
Todas aceitam `opts = {storageKey?, palette?, maxRecent?}` com os mesmos padrões das opções.

| Função | Retorno | Descrição |
| --- | --- | --- |
| `getRecentColors(opts?)` | `string[]` | Cores salvas (só as válidas, até `maxRecent`); sem nada salvo, JSON corrompido ou storage indisponível, a `palette`. |
| `addRecentColor(hex, opts?)` | `string[]` | Põe `hex` no topo sem duplicar (compara normalizado) e persiste. Hex inválido é ignorado. Devolve a lista resultante. |
| `clearRecentColors(opts?)` | `void` | Apaga a chave (volta a mostrar a paleta). Só usa `opts.storageKey`. |
| `DEFAULT_COLOR_PALETTE` | `readonly string[]` | 16 cores (congelado). |
| `DEFAULT_RECENT_STORAGE_KEY` | `string` | `'dk-color-picker-recent'`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onChange` | `hex: string` | Só quando o hex muda de fato: arrasto, setas, campo hex/opacidade (no `change`), amostra, conta-gotas. |
| `onClose` | `hex: string` (cor final) | No fechamento de verdade: clique fora, `Escape`, `close()`, abrir **outro** ColorPicker. **Não** dispara ao reabrir a mesma instância (`open()` de novo) nem no `destroy()`. |

## React
**`<ColorInput/>`** — botão com amostra que abre o popover ancorado nele. Controlado: mostra `value` e avisa por `onChange(hex)`. Clicar com o popover aberto fecha.

| Prop | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `string` | — | Cor atual. Inválida/vazia mostra `emptyText`. |
| `onChange` / `onClose` | `(hex) => void` | — | Lidas sempre do último render. `onClose` não é chamado no unmount. |
| `alpha`, `palette`, `storageKey`, `maxRecent`, `showRecent`, `texts` | | | Repassadas ao `open()` (lidas no clique). |
| `showValue` | `boolean` | `true` | Mostra o hex ao lado da amostra. |
| `emptyText` | `string` | `'Sem cor'` | Texto/tooltip sem cor válida. |
| `disabled`, `className`, `id`, `title`, `aria-label` | | | Do `<button>`. `title` padrão: o hex (ou `emptyText`). |

Sem `ref`. Mudar `value` com o popover aberto não move o popover para a nova cor.

**`useColorPicker()`** — devolve `{open(opts), close(), isOpen(), instance()}` estável. A instância só é criada no primeiro `open()` e é destruída (fecha o popover, sem `onClose`) no unmount.

## CSS
- Popover `.dk-color-picker` (fixo, largura 260px, `z-index: var(--dk-z-dropdown)`): `.dk-color-picker-sv` (+ `-sv-thumb`), `.dk-color-picker-hue`, `.dk-color-picker-alpha`, `.dk-color-picker-thumb`, `.dk-color-picker-input` (`-hex`, `-opacity`), `.dk-color-picker-eyedropper`, `.dk-color-picker-recent-toggle` (+ `--closed`), `.dk-color-picker-swatches`, `.dk-color-picker-swatch`.
- React: `.dk-color-input`, `.dk-color-input-swatch`, `.dk-color-input-value`.
- Variável própria: `--dk-color-picker-checker` (xadrez de fundo da transparência).
- Tokens: `--dk-surface`, `--dk-border`, `--dk-radius`/`--dk-radius-lg`/`--dk-radius-sm`, `--dk-shadow-pop`, `--dk-brand` (foco), `--dk-text*`, `--dk-font-sans`.

## Acessibilidade e teclado
- Popover `role="dialog"` com `aria-label` = `texts.title`. Quadrado, matiz e opacidade são `role="slider"` focáveis (`tabindex="0"`).
- Setas ajustam o slider focado (quadrado: ←/→ saturação, ↑/↓ brilho; matiz/opacidade: qualquer seta); `Shift` = passo 10× maior.
- `Escape` fecha (listener no `document`, então vale com o foco em qualquer lugar).
- O conta-gotas só aparece quando o navegador tem `window.EyeDropper`.

## Armadilhas
- `onClose` não dispara no `destroy()`/unmount nem ao reabrir a mesma instância: quem precisa salvar ao desmontar lê `getValue()` (ou guarda o último `onChange`).
- Clique no `anchorEl` não fecha o popover; se o handler do botão chamar `open()` de novo, o popover é recriado (sem `onClose`). Faça toggle com `isOpen()`.
- A cor só entra em "Últimas cores" se o usuário mudou algo; com `showRecent: false` nada é gravado.
- Os campos hex/opacidade aplicam no `change` (blur/Enter), não a cada tecla; hex sem `#` é aceito; inválido volta ao valor atual.
- `hexToRgba` não valida: `hexToRgba('xyz')` devolve `{r: 0, g: 0, b: 0, a: 1}`.
- A matiz por teclado é limitada a 0–360 (não dá a volta).
- O popover se reposiciona em scroll/resize (não fecha).
