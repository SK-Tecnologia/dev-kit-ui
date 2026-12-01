# ConfirmDialog

> Diálogo modal de confirmação/aviso que devolve uma `Promise<boolean>`.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useConfirm()` · **Global (addon/CDN):** `window.ConfirmDialog` (também `window.DevKitUI.ConfirmDialog`)

## Quando usar
- Pedir confirmação antes de uma ação destrutiva ou cara (`type: 'danger'`).
- Aviso bloqueante que o usuário precisa reconhecer (`onlyOk: true`).
- **Não use** para aviso que não exige decisão: use [Toast](toast.md).
- **Não use** para escolher um item numa lista: use [SearchModal](search-modal.md).

## Uso rápido
### ESM
```js
import {ConfirmDialog} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const dialog = new ConfirmDialog();
const ok = await dialog.open({
    title: 'Excluir registro?',
    message: 'Esta ação não pode ser desfeita.',
    type: 'danger',
    confirmText: 'Excluir'
});
if (ok) { /* excluir */ }
```
### React
```jsx
import {useConfirm} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function BotaoExcluir({onExcluir}) {
    const confirmar = useConfirm();
    return (
        <button onClick={async () => {
            if (await confirmar({title: 'Excluir?', type: 'danger'})) onExcluir();
        }}>Excluir</button>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const dialog = new ConfirmDialog();
    dialog.open({title: 'Atenção', message: 'Registro bloqueado.', type: 'info', onlyOk: true})
        .then(() => console.log('reconhecido'));
</script>
```

## Opções
Passadas em `open(options)` (o construtor não recebe nada).

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` | `string` | `'Confirmação'` | Título (texto, não HTML). |
| `message` | `string` | `''` | Mensagem (texto, não HTML). |
| `type` | `'danger' \| 'warning' \| 'info'` | `'warning'` | Ícone e cor: `danger` = `alert-triangle` + botão vermelho; `info` = `info`; `warning` = `help-circle`. Valor desconhecido cai em `warning`. |
| `confirmText` | `string` | `'Confirmar'` (ou `'Entendi'` com `onlyOk`) | Rótulo do botão de confirmação. |
| `cancelText` | `string` | `'Cancelar'` | Rótulo do botão de cancelar. |
| `onlyOk` | `boolean` | `false` | Esconde o Cancelar: vira um aviso de um botão só. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new ConfirmDialog()` | `ConfirmDialog` | Cria o overlay **desta instância** no `body` (`.dk-confirm-overlay[data-dk-confirm-dialog]`, id `dk-confirm-dialog-<n>`). |
| `open(options?)` | `Promise<boolean>` | Abre e resolve `true` no confirmar, `false` no cancelar. Se esta instância já tinha um diálogo aberto, a Promise anterior resolve `false`. Sem DOM (SSR), resolve `false` na hora. |
| `close()` | `void` | Fecha resolvendo `false`. Seguro sem diálogo aberto. |
| `isOpen()` | `boolean` | Se esta instância tem um diálogo aberto. |
| `destroy()` | `void` | Fecha (resolve `false`) e remove o overlay desta instância do `body`; o próximo `open()` recria. Outras instâncias não são afetadas. |

## Eventos (callbacks)
Não há callbacks: o resultado vem pela Promise.

| Ação do usuário | Resolve |
| --- | --- |
| Botão de confirmar | `true` |
| Botão Cancelar | `false` |
| Clique no overlay (fora do card) | `false` — ou `true` com `onlyOk` |
| Escape | `false` — ou `true` com `onlyOk`. Com dois diálogos abertos, só o de cima (último aberto) reage. |

## React
`useConfirm()` devolve uma função estável `(options) => Promise<boolean>`, ligada a uma instância própria do componente. No unmount, um diálogo ainda aberto é fechado (a Promise resolve `false`). O hook não chama `destroy()`: o overlay fica no `body`.

## CSS
- Raiz: `.dk-confirm-overlay` com `data-dk-confirm-dialog` (escondido com `.dk-hidden`), uma por instância; card `.dk-confirm-card` (`role="dialog"`, `aria-labelledby` no título).
- Partes: `.dk-confirm-body`, `.dk-confirm-icon` (+ `--danger`, `--warning`, `--info`), `.dk-confirm-title`, `.dk-confirm-message`, `.dk-confirm-actions`, `.dk-confirm-btn` (+ `-primary`, `-danger`, `-ghost`).
- Atributos: `data-action="confirm"` / `data-action="cancel"` nos botões.
- Tokens que mais afetam: `--dk-brand`, `--dk-brand-hover`, `--dk-danger`, `--dk-danger-hover`, `--dk-danger-bg`, `--dk-warning`, `--dk-warning-bg`, `--dk-info`, `--dk-info-bg`, `--dk-surface`, `--dk-radius-xl`, `--dk-z-modal`.

## Acessibilidade e teclado
- `role="dialog"`, `aria-modal="true"` e `aria-labelledby` no card; o botão de confirmar recebe o foco ao abrir.
- Escape fecha o diálogo de cima e para a propagação. Não há trap de foco (Tab sai do diálogo) nem devolução do foco ao elemento que abriu.

## Armadilhas
- Cada instância tem o próprio overlay: duas abertas ao mesmo tempo (ex.: dois componentes com `useConfirm`) são independentes, e um clique resolve só a Promise daquele diálogo. O último aberto fica por cima (é movido para o fim do `body`). A mesma instância com um `open()` novo ainda resolve o anterior com `false`.
- Escape e clique fora **não** significam "cancelar" quando `onlyOk: true` — resolvem `true`.
- O listener de Escape fica em `document` na fase de captura. Quando um diálogo trata a tecla, chama `preventDefault()` e `stopImmediatePropagation()`: outros handlers de Escape da tela (um modal por baixo, atalhos) **não** recebem aquele Escape. Sem diálogo aberto, nada é interceptado.
- `title`/`message` são texto; HTML aparece escapado, e `\n` na mensagem não quebra linha (o CSS não usa `white-space: pre-line`).
- Se o host limpar o `body`, o overlay da instância volta no próximo `open()`.
