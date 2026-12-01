# Toast

> Aviso flutuante no rodapé esquerdo da tela (ícone + título + mensagem + X), que fecha sozinho.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useToast()` · **Global (addon/CDN):** `window.Toast` (também `window.DevKitUI.Toast`)

Exports ESM: `Toast` (objeto), `toastShow` (= `Toast.show`) e `toastDismiss` (= `Toast.dismiss`). As funções soltas `toastShow`/`toastDismiss` **não** são publicadas em `window`; no script clássico use `Toast.show`/`Toast.dismiss`.

## Quando usar
- Retorno rápido de uma ação concluída ("Salvo", "Cópia criada") ou de uma falha que não exige decisão.
- Mensagem de aviso que o usuário pode ignorar ou fechar.
- **Não use** para pedir confirmação ou bloquear o fluxo: use [ConfirmDialog](confirm-dialog.md) (inclusive `onlyOk: true` para aviso que precisa ser lido).
- **Não use** para dica de campo: use [Tooltip](tooltip.md).

## Uso rápido
### ESM
```js
import {Toast, toastShow, toastDismiss} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

Toast.success('Salvo', 'Registro gravado.');
Toast.error('Erro', 'Falha ao salvar.');
toastShow('success', 'Duplicar', 'Cópia criada.', {icon: 'copy', durationMs: 2000});
toastDismiss(); // fecha o toast aberto, se houver
```
### React
```jsx
import {useToast} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Salvar() {
    const toast = useToast();
    return <button onClick={() => toast.success('Salvo', 'Registro gravado.')}>Salvar</button>;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    Toast.warning('Botão de Teste', 'Mensagem da STP.');
    Toast.show('info', 'Info', 'Detalhe.', {icon: 'info'});
</script>
```

## Opções
Não há construtor: cada chamada recebe `(type, title, message, opts)` (ou `(title, message, opts)` nos atalhos).

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `type` | `'success' \| 'error' \| 'warning' \| 'info'` | — | Só em `show()`. Tipo desconhecido cai no visual de `info`. |
| `title` | `string` | — | Título (escapado; entra como texto). |
| `message` | `string` | — | Mensagem (escapada; `null`/`undefined` vira vazio). |
| `opts.icon` | `string` | por tipo: `check`, `alert-circle`, `alert-triangle`, `info` | Nome do ícone no registry (`iconSvg`). |
| `opts.durationMs` | `number` | `3600` (success/info) · `8000` (error/warning) | Tempo visível antes de fechar sozinho. `0` = não fecha sozinho (só no X ou com `dismiss()`). Negativo/não numérico cai no padrão. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `Toast.show(type, title, message, opts?)` | `void` | Mostra um toast, substituindo o que estiver aberto. Export ESM `toastShow`. |
| `Toast.success(title, message, opts?)` | `void` | Atalho para `show('success', ...)`. |
| `Toast.error(title, message, opts?)` | `void` | Atalho para `show('error', ...)`. |
| `Toast.warning(title, message, opts?)` | `void` | Atalho para `show('warning', ...)`. |
| `Toast.info(title, message, opts?)` | `void` | Atalho para `show('info', ...)`. |
| `Toast.dismiss()` | `void` | Fecha o toast aberto (animação de saída de 400 ms). Seguro sem toast aberto. Export ESM `toastDismiss`. |

## Eventos (callbacks)
Nenhum. O toast não avisa quando fecha.

## React
`useToast()` devolve o próprio objeto `Toast` do core (mesma referência sempre, sem provider). Não há componente `<Toast/>`. O hook **não** fecha o toast no unmount; se precisar, chame `toast.dismiss()` no cleanup do seu efeito.

## CSS
- Raiz: `.dk-toast` (elemento único com `id="dk-toast"`, `position: fixed`, `bottom: 24px; left: 24px`, `z-index: var(--dk-z-toast)`).
- Modificadores de tipo: `.dk-toast--success`, `--error`, `--warning`, `--info` (cor da borda esquerda e do ícone).
- Estados de animação: `.dk-toast--enter`, `.dk-toast--leave`.
- Partes: `.dk-toast-icon`, `.dk-toast-body`, `.dk-toast-title`, `.dk-toast-msg`, `.dk-toast-close`.
- Tokens que mais afetam: `--dk-brand`, `--dk-success`, `--dk-danger`, `--dk-warning`, `--dk-info`, `--dk-surface`, `--dk-border`, `--dk-radius-lg`, `--dk-shadow-pop`, `--dk-font-display`, `--dk-z-toast`.

## Acessibilidade e teclado
- `role="alert"` para `error`; `role="status"` para os demais tipos.
- Botão de fechar com `aria-label="Fechar"`; ícone com `aria-hidden`.
- Sem atalho de teclado próprio (Escape não fecha).

## Armadilhas
- **Um toast por vez.** Um novo `show()` remove o anterior na hora, sem fila. Dois avisos seguidos: só o último aparece.
- `error` e `warning` ficam 8 s por padrão; `success`/`info`, 3,6 s.
- `durationMs: 0` deixa o toast fixo até o X ou `Toast.dismiss()` — lembre de fechar (o próximo `show()` também o substitui).
- Título e mensagem são **texto**: HTML aparece escapado, não renderizado.
- No script clássico não existe `window.toastShow`; use `Toast.show`.
- Em SSR (sem `window`/`document`) as chamadas são no-op.
