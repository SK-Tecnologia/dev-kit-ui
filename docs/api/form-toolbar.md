# FormToolbar

> Faixa de botões de formulário estilo ERP: alternar grade/formulário, CRUD, navegação entre registros, engrenagem e menu "Ações".

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<FormToolbar/>` · **Global (addon/CDN):** `window.FormToolbar` (também `window.DevKitUI.FormToolbar`)

Exports ESM adicionais (funções puras que devolvem HTML): `renderFormToolbarLeft`, `renderFormToolbarRight`, `renderFormToolbarMenu`. No script clássico ficam em `window.DevKitUI.formToolbar.{renderFormToolbarLeft, renderFormToolbarRight, renderFormToolbarMenu}` (não há globais soltos).

## Quando usar
- Aba/tela mestre-detalhe que alterna entre grade e formulário e navega registro a registro.
- Quando as regras de habilitação (primeiro/anterior/próximo/último, duplicar só com registro real) devem ser as mesmas em todas as telas.
- **Não use** para cabeçalho de listagem com pesquisa: use [GridToolbar](grid-toolbar.md).
- **Não use** para paginação de lista: use [Pagination](pagination.md).

## Uso rápido
### ESM
```js
import {FormToolbar} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const el = document.getElementById('faixa');
const estado = {hasForm: true, formMode: true, hasRecord: true, total: 12, currentIndex: 3};
const toolbar = new FormToolbar({
    ...estado,
    actions: {
        next: () => { toolbar.options.currentIndex++; toolbar.mount(el); },
        add: () => novo(),
        delete: () => excluir(),
        toggleMenu: () => { toolbar.options.menuOpen = !toolbar.options.menuOpen; toolbar.mount(el); }
    },
    menuItems: [{id: 'recalcular', label: 'Recalcular'}],
    onMenuItemClick: (item) => executar(item.id)
});
toolbar.mount(el);
```
### React
```jsx
import {useState} from 'react';
import {FormToolbar} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Faixa({registros}) {
    const [i, setI] = useState(0);
    const [modoForm, setModoForm] = useState(true);
    return (
        <FormToolbar hasForm formMode={modoForm} hasRecord={i < registros.length}
            total={registros.length} currentIndex={i}
            actions={{
                toggleMode: () => setModoForm((m) => !m),
                first: () => setI(0),
                previous: () => setI(i - 1),
                next: () => setI(i + 1),
                last: () => setI(registros.length - 1)
            }} />
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="faixa"></div>
<script>
    new FormToolbar({hasForm: true, formMode: false, total: 5, currentIndex: 0,
        actions: {toggleMode: () => console.log('alternar'), refresh: () => location.reload()}})
        .mount(document.getElementById('faixa'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `hasForm` | `boolean` | `false` | A aba tem formulário. Sem isto não há alternar, navegação, Duplicar, Salvar nem menu "Ações". |
| `formMode` | `boolean` | `false` | Está em modo formulário agora (habilita navegação, Duplicar, Salvar). |
| `hasRecord` | `boolean` | `false` | Há registro de verdade carregado (habilita Excluir e Duplicar). |
| `total` | `number` | `0` | Total de registros. |
| `currentIndex` | `number` | `0` | Índice base 0. Igual a `total` quando o formulário está num registro novo em branco. |
| `readOnly` | `boolean` | `false` | Aba somente leitura: esconde as ações de edição e de percorrer o formulário (alternar, Adicionar, navegação, Excluir, Duplicar, Salvar) e **mantém Atualizar**. Engrenagem e menu "Ações" não são afetados: seguem `hideConfig` e `hasForm`/`menuItems`. |
| `hideAdd` | `boolean` | `false` | Esconde Adicionar **e** Duplicar. |
| `hideDelete` | `boolean` | `false` | Esconde Excluir. |
| `hideConfig` | `boolean` | `false` | Esconde a engrenagem (só `=== true` esconde). |
| `hideSave` | `boolean` | `false` | Esconde Salvar mesmo com `hasForm` (desde 0.2.0). |
| `hideMenu` | `boolean` | `false` | Esconde o menu "Ações" mesmo com `hasForm` (desde 0.2.0). |
| `menuOpen` | `boolean` | `false` | Menu "Ações" aberto. |
| `buttonsItems` / `buttonsMenuOpen` | `Array<{id, label, icon?, disabled?, title?}>` / `boolean` | — | Menu "Botões adicionais" (raio, `zap`), depois da engrenagem: botões adicionais da tabela. Com o array (mesmo vazio) o botão aparece; vazio mostra `labels.buttonsEmpty`. Clique: `onButtonsItemClick(item)`; abrir/fechar: `actions.toggleButtonsMenu`. Ordem da direita: extras `right`, menu "Ações", engrenagem, raio. |
| `menuItems` | `Array<{id, label, icon?, disabled?, title?}>` | `[]` | Itens do menu; vazio mostra `labels.menuEmpty`. `icon` (nome no registro) vai antes do texto; `disabled` mostra o item apagado e sem clique; `title` vira tooltip (ex.: motivo do bloqueio). |
| `actions` | `FormToolbarActions` | `{}` | Mapa ação → callback (abaixo). |
| `onMenuItemClick` | `(item) => void` | — | Clique num item do menu. |

Com um menu aberto (`menuOpen` ou `buttonsMenuOpen`), um clique fora dele fecha: a barra chama `actions.toggleMenu` / `actions.toggleButtonsMenu` (o mesmo vale para o GridToolbar).
| `labels` | `FormToolbarLabels` | ver abaixo | Textos/tooltips. |
| `extraButtons` | `FormToolbarExtraButton[]` | `[]` | Botões-ícone próprios da tela, desenhados **depois de Atualizar** (lado esquerdo). Mesmo formato do GridToolbar. Não são afetados por `readOnly`: o host decide quais passar. |
| `icons` | `FormToolbarIcons` | — | Troca ícones. `toGrid`/`toForm` = ícone do `toggleMode` por estado (em formulário / em grade); demais chaves pelo nome da ação (`add`, `first`, `previous`, `next`, `last`, `delete`, `duplicate`, `save`, `refresh`, `config`, `menu`). Nome inexistente no registro = botão sem ícone. |

**`FormToolbarExtraButton`**: `{icon, title, onClick, variant?, disabled?, badge?}` — `icon` nome no registro; `title` vira tooltip e `aria-label`; `variant` `'primary' \| 'primary-dark' \| 'danger'`; `disabled` desabilita (clique não dispara); `badge` (`number \| string`) é um contador no canto do botão, ex.: quantidade de filtros ativos — `0`, `''`, `null` escondem; número acima de 99 vira `99+`.

```js
new FormToolbar({
    ...estado,
    icons: {toGrid: 'grid', toForm: 'file-text'},      // ícone muda com o modo
    extraButtons: [
        {icon: 'filter', title: 'Filtros', onClick: abrirFiltros, badge: filtrosAtivos.length},
        {icon: 'wrench', title: 'Encerrar OS', onClick: encerrar, disabled: !podeEncerrar}
    ],
    actions: {...}
});
```

**`FormToolbarActions`** — todas `() => void`: `toggleMode`, `add`, `first`, `previous`, `next`, `last`, `duplicate`, `save`, `delete`, `refresh`, `config`, `toggleMenu`.

**Regras de exibição/habilitação** (lado esquerdo, em ordem):

| Botão | Aparece quando | Habilitado quando |
| --- | --- | --- |
| `toggleMode` (`list` na grade, `arrow-left` no formulário; até 0.1.x `clipboard-list`) | `!readOnly && hasForm` | sempre (tooltip `toGrid` em formulário, `toForm` em grade) |
| `add` (`plus`, `primary`) | `!readOnly && !hideAdd` | sempre |
| `first` / `previous` | `!readOnly && hasForm` | `formMode && currentIndex > 0` |
| `next` | `!readOnly && hasForm` | `formMode && currentIndex < total` |
| `last` | `!readOnly && hasForm` | `formMode && total > 0 && currentIndex !== total - 1` |
| `delete` (`trash-2`, `danger`) | `!readOnly && !hideDelete` | `hasRecord` |
| `duplicate` (`copy`) | `!readOnly && hasForm && !hideAdd` | `formMode && hasRecord` |
| `save` (`check`) | `!readOnly && hasForm` | `formMode` |
| `refresh` (`refresh-cw`) | sempre | sempre |
| `extraButtons[i]` (`data-action="extra"`, `data-index="i"`) | sempre que passados | `!disabled` |

Lado direito: `config` (`settings`) se `hideConfig !== true`; menu "Ações" (`more-vertical`) se `hasForm`.

**`FormToolbarLabels`** (padrões): `toGrid` 'Ver como grade', `toForm` 'Editar em formulário', `add` 'Adicionar', `first` 'Primeiro', `previous` 'Anterior', `next` 'Próximo', `last` 'Último', `delete` 'Excluir', `duplicate` 'Duplicar', `save` 'Salvar', `refresh` 'Atualizar', `config` 'Configurar abas', `menu` 'Ações', `menuEmpty` 'Nenhuma ação cadastrada'.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new FormToolbar(options?)` | `FormToolbar` | Guarda `options` por referência em `.options`. |
| `mount(el)` | `void` | Desenha via `innerHTML`. Liga um listener de clique por delegação, uma vez por container. |
| `destroy()` | `void` | Solta o listener. Não limpa o HTML. |
| `renderFormToolbarLeft(state)` | `string` | HTML só dos botões da esquerda (export ESM `renderLeft`). |
| `renderFormToolbarRight(state)` | `string` | HTML da engrenagem + menu (export ESM `renderRight`). |
| `renderFormToolbarMenu(state)` | `string` | HTML do botão "Ações" + menu (export ESM `renderActionsMenu`). Não checa `hasForm`. |

As funções puras só geram HTML: quem as usa liga os próprios listeners (delegando por `data-action` / `data-menu-item`; extras por `data-action="extra"` + `data-index`). `renderFormToolbarLeft` já inclui os `extraButtons`.

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `actions.<nome>` | — | Clique num botão habilitado com `data-action="<nome>"`. |
| `onMenuItemClick` | `{id, label}` (o objeto original de `menuItems`) | Clique num item do menu. |
| `extraButtons[i].onClick` | — | Clique num botão extra habilitado. |

## React
- Props = opções + `className`/`style` (no `<div>` container).
- `actions` pode ser um objeto novo a cada render: as funções são estabilizadas. Mudar o **conjunto** de chaves de `actions` redesenha. `onMenuItemClick` também é estável.
- `menuItems`, `labels`, `extraButtons` e `icons` são comparados por referência — memoize-os (o `onClick` dos extras é lido no clique, então a versão mais nova vale quando o array muda).
- `ref` expõe `{instance}`.
- Componente controlado: o índice, o modo e o total vêm das props; o componente só desenha e dispara.

## CSS
- Raiz: `.dk-form-toolbar`; partes `.dk-form-toolbar-left`, `.dk-form-toolbar-right`.
- Contador dos extras: `.dk-toolbar-btn-badge` (fundo `--dk-danger`), no botão com `.dk-toolbar-btn--has-badge`.
- Compartilhadas com o GridToolbar (`internal/menu.css`): `.dk-toolbar-btn` (+ `--primary`, `--danger`, `--menu` no botão do menu, que traz a seta `.dk-toolbar-menu-caret`), `.dk-toolbar-menu-wrap`, `.dk-toolbar-menu` (mín. 280px, rola por dentro em listas longas), `.dk-toolbar-menu-item` (+ `--icon`; desabilitado em `--dk-text-disabled`), `.dk-toolbar-menu-empty`.
- Atributos: `data-action` nos botões, `data-menu-item` nos itens.
- Tokens que mais afetam: `--dk-brand`, `--dk-brand-dark`, `--dk-surface`, `--dk-border`, `--dk-font-sans`, `--dk-z-dropdown`.

## Acessibilidade e teclado
- Botões nativos com `aria-label` + `data-dk-tooltip` (balão só com o Tooltip ligado) e `disabled` quando não aplicáveis.
- Botão "Ações" com `aria-haspopup="menu"`/`aria-expanded`; menu `role="menu"`, itens `role="menuitem"`. Sem navegação por setas.

## Armadilhas

- **`extraButtons[].position`** (desde 0.1.3): `'start'` põe o botão no início da faixa, antes do alternar (é o lugar do botão de filtros); o padrão `'end'` fica depois de Atualizar; `'right'` (desde 0.2.1) põe o botão no grupo da direita, antes da engrenagem — lugar das ações do registro aberto (aprovar, recusar, cancelar). **`active: true`** marca o botão como ligado (`.dk-toolbar-btn--active`, verde claro + `aria-pressed`). O `data-index` é sempre o índice no array inteiro.
- **Ao contrário do GridToolbar, os botões aparecem mesmo sem callback.** A visibilidade vem do estado (`hasForm`, `hideAdd`...), não de `actions`; botão sem ação em `actions` simplesmente não faz nada.
- `readOnly` não esconde tudo, por contrato: Atualizar continua, e engrenagem e menu "Ações" dependem só das próprias opções. Para esconder a engrenagem use `hideConfig: true`; se algum item do menu edita dados, tire-o de `menuItems` quando `readOnly`.
- `next` fica habilitado no último registro real (`currentIndex === total - 1`), levando ao "registro novo em branco" (`currentIndex === total`). Trate esse índice na tela.
- `last` fica habilitado no registro novo em branco, de propósito (volta ao último real).
- O menu não fecha sozinho: o host alterna `menuOpen` (inclusive ao clicar num item).
- Sem `mount()` depois de mudar `.options`, nada muda na tela (vanilla).
- `onMenuItemClick` compara `id` como texto: `1` e `'1'` colidem.
