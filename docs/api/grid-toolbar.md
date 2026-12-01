# GridToolbar

> Barra de ações de uma listagem: título/subtítulo à esquerda; pesquisa, botões-ícone, menu "Ações" e "Salvar" à direita.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<GridToolbar/>` · **Global (addon/CDN):** `window.GridToolbar` (também `window.DevKitUI.GridToolbar`)

## Quando usar
- Cabeçalho de tela de listagem/grade com pesquisa e ações (adicionar, excluir, atualizar, imprimir...).
- Quando a tela deve declarar só o que sabe fazer: **cada botão só aparece se a callback correspondente for passada**.
- **Não use** para a faixa de um formulário com navegação entre registros: use [FormToolbar](form-toolbar.md).
- **Não use** para paginação: use [Pagination](pagination.md).

## Uso rápido
### ESM
```js
import {GridToolbar} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const el = document.getElementById('toolbar');
const toolbar = new GridToolbar({
    title: 'Árvore de Ativos',
    subtitle: 'Gestão de ativos e hierarquia',
    search: {value: '', onChange: (term) => filtrar(term)},
    add: () => novo(),
    refresh: () => recarregar(),
    save: () => salvar(),
    menuItems: [{id: 'exportar', label: 'Exportar CSV'}],
    toggleMenu: () => { toolbar.options.menuOpen = !toolbar.options.menuOpen; toolbar.mount(el); },
    onMenuItemClick: (item) => executar(item.id),
    extraButtons: [{icon: 'clipboard-list', title: 'Plano', onClick: abrirPlano}]
});
toolbar.mount(el);
```
### React
```jsx
import {useState} from 'react';
import {GridToolbar} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Cabecalho() {
    const [termo, setTermo] = useState('');
    const [menu, setMenu] = useState(false);
    return (
        <GridToolbar title="Ordens" add={novo} refresh={recarregar}
            search={{value: termo, onChange: setTermo}}
            menuOpen={menu} toggleMenu={() => setMenu((m) => !m)}
            menuItems={ITENS} onMenuItemClick={(i) => { setMenu(false); executar(i.id); }} />
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="toolbar"></div>
<script>
    new GridToolbar({title: 'Parceiros', add: () => alert('novo'), refresh: () => location.reload()})
        .mount(document.getElementById('toolbar'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` | `string` | — | Título (`<h1>`, escapado). Omitido se vazio. |
| `subtitle` | `string` | — | Subtítulo (escapado). Omitido se vazio. |
| `search` | `GridToolbarSearch` | — | Liga o campo de pesquisa. Sem isto, não há campo. |
| `add` | `() => void` | — | Botão "Adicionar" (`plus`, variante `primary`, o verde da marca — o mesmo do FormToolbar). |
| `print` | `() => void` | — | Botão "Imprimir" (`printer`). |
| `delete` | `() => void` | — | Botão "Excluir" (`trash-2`, variante `danger`). |
| `duplicate` | `() => void` | — | Botão "Duplicar" (`copy`). |
| `refresh` | `() => void` | — | Botão "Atualizar" (`refresh-cw`). |
| `config` | `() => void` | — | Botão "Configuração da Tela" (`settings`). |
| `extraButtons` | `GridToolbarExtraButton[]` | `[]` | Botões-ícone próprios da tela, depois de `config`. |
| `toggleMenu` | `() => void` | — | Liga o botão "Ações" (`more-vertical`). O host alterna `menuOpen`. |
| `menuOpen` | `boolean` | `false` | Menu "Ações" aberto. |
| `menuItems` | `Array<{id, label}>` | `[]` | Itens do menu; vazio mostra `labels.menuEmpty`. |
| `onMenuItemClick` | `(item) => void` | — | Clique num item do menu. |
| `buttonsItems` / `buttonsMenuOpen` / `toggleButtonsMenu` / `onButtonsItemClick` | `Array` / `boolean` / `() => void` / `(item) => void` | — | Menu "Botões adicionais" (raio, `zap`) depois do menu de ações: botões adicionais da tabela. Com o array (mesmo vazio) o botão aparece. |
| `tableButtons` | `GridToolbarTableButtons` | — | O mesmo menu "Botões adicionais" **gerido pela barra** (contrato do `tableButtons` do CrudScreen/LinkedTabs): carrega os itens na primeira abertura, guarda aberto/fechado e fecha ao clicar fora. Ignorado quando `buttonsItems` é passado. Para telas sem CrudScreen (ex.: árvore + formulário). |
| `save` | `() => void` | — | Botão de texto "Salvar", último da barra. |
| `labels` | `GridToolbarLabels` | ver abaixo | Textos/tooltips sobrescrevíveis. |

Ordem fixa dos botões: `add`, `print`, `delete`, `duplicate`, `refresh`, `config`, `extraButtons`, menu, `save`.

**`GridToolbarSearch`**

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Valor inicial do campo. |
| `placeholder` | `string` | `labels.searchPlaceholder` (`'Pesquisar...'`) | Placeholder. |
| `debounceMs` | `number` | `200` | Atraso entre digitar e chamar `onChange`. |
| `onChange` | `(term: string) => void` | — | Termo digitado (com debounce). |
| `onClear` | `() => void` | — | Botão X ou Escape no campo. Sem isto, limpar chama `onChange('')`. |

**`GridToolbarTableButtons`**

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `load` | `(ctx: {rows}) => items \| Promise<items>` | Itens `{id, label, icon?, disabled?, title?}`; chamado na primeira abertura (de novo só depois de `reloadTableButtons()`). |
| `onClick` | `(item, ctx: {rows}) => void` | Clique num item habilitado (o menu fecha antes). |
| `getRows` | `() => Object[]` | Registros que o botão recebe (ex.: o item selecionado). Sem ele, `ctx.rows` é `[]`. |
| `onError` | `(message) => void` | Falha do `load`. |

```js
new GridToolbar({
    title: 'Árvore de Ativos',
    tableButtons: {
        load: () => api.listarBotoes('MMS_TRDADA'),
        onClick: (botao, {rows}) => api.executar(botao.id, rows),
        getRows: () => (selecionado ? [{CODMAP: selecionado.codMap}] : [])
    }
}).mount(el);
```

**`GridToolbarExtraButton`**

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `string` | — | Nome do ícone no registry. |
| `title` | `string` | `''` | Tooltip (`data-dk-tooltip`) e `aria-label`. |
| `onClick` | `() => void` | — | Clique. |
| `variant` | `'primary' \| 'primary-dark' \| 'danger'` | — | Cor do botão. |
| `disabled` | `boolean` | `false` | Desabilita. |
| `badge` | `number \| string` | — | Contador no canto do botão (ex.: filtros ativos). `0`, `''`, `null` escondem; número acima de 99 vira `99+`. Classe `.dk-toolbar-btn-badge`. |

**`GridToolbarLabels`** (padrões): `add` 'Adicionar', `print` 'Imprimir', `delete` 'Excluir', `duplicate` 'Duplicar', `refresh` 'Atualizar', `config` 'Configuração da Tela', `menu` 'Ações', `menuEmpty` 'Nenhuma ação cadastrada', `save` 'Salvar', `clearSearch` 'Limpar pesquisa', `searchPlaceholder` 'Pesquisar...'.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new GridToolbar(options?)` | `GridToolbar` | Guarda `options` por referência em `.options`. |
| `mount(el)` | `void` | Desenha via `innerHTML`. Liga os listeners por delegação uma vez por container; trocar de container solta o anterior. |
| `destroy()` | `void` | Solta os listeners e cancela o debounce pendente. Não limpa o HTML. |
| `reloadTableButtons()` | `void` | Descarta os itens carregados pelo `tableButtons`: a próxima abertura chama `load` de novo. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `add`, `print`, `delete`, `duplicate`, `refresh`, `config`, `save`, `toggleMenu` | — | Clique no botão correspondente. |
| `extraButtons[i].onClick` | — | Clique no botão extra (se não `disabled`). |
| `onMenuItemClick` | `{id, label}` (o objeto original de `menuItems`) | Clique num item do menu. |
| `search.onChange` | `term: string` | Digitação, após `debounceMs`; também com `''` ao limpar, se não houver `onClear`. |
| `search.onClear` | — | Botão X do campo ou Escape dentro do campo. |

## React
- Props = opções + `className`/`style` (no `<div>` container).
- Callbacks (`add`, `save`, `delete`, `duplicate`, `refresh`, `config`, `toggleMenu`, `print`, `onMenuItemClick`, `search.onChange`, `search.onClear`) são estabilizadas: arrows inline não redesenham. Mas **passar ou deixar de passar** uma callback redesenha (o botão aparece/some).
- Só `search.value`, `search.placeholder` e `search.debounceMs` redesenham a pesquisa; o foco e o cursor do campo sobrevivem ao redesenho.
- `extraButtons`, `menuItems` e `labels` são comparados por referência — memoize-os (inclusive os `onClick` dos extras não são estabilizados).
- `ref` expõe `{instance}` (a instância do core).

## CSS
- Raiz: `.dk-grid-toolbar`; partes `.dk-grid-toolbar-left`, `-titles`, `-title`, `-subtitle`, `-right`, `-search`, `-search-icon`, `-search-input`, `-search-clear`.
- Compartilhadas com o FormToolbar (`internal/menu.css`): `.dk-toolbar-btn` (+ `--primary`, `--primary-dark`, `--danger`), `.dk-toolbar-btn-text` (Salvar), `.dk-toolbar-menu-wrap`, `.dk-toolbar-menu`, `.dk-toolbar-menu-item`, `.dk-toolbar-menu-empty`.
- Atributos: `data-action` nos botões (`extra` + `data-index` para os extras), `data-role="search"` no campo, `data-menu-item` nos itens.
- Tokens que mais afetam: `--dk-brand`, `--dk-brand-dark`, `--dk-surface`, `--dk-border`, `--dk-border-soft`, `--dk-text-faint`, `--dk-radius-xl`, `--dk-font-display`, `--dk-z-dropdown`.

## Acessibilidade e teclado
- Botões-ícone com `aria-label` + `data-dk-tooltip` (o balão só aparece com `Tooltip.init()`/`useTooltip()` ativo).
- Botão "Ações" com `aria-haspopup="menu"` e `aria-expanded`; menu com `role="menu"` e itens `role="menuitem"`. Não há navegação por setas no menu.
- Escape no campo de pesquisa limpa o campo.

## Armadilhas
- **Sem callback, sem botão.** Esquecer `refresh` faz o botão sumir, não ficar inerte.
- **O menu não se fecha sozinho**: nem ao clicar num item, nem ao clicar fora. O host alterna `menuOpen` e chama `mount()` (ou atualiza a prop no React).
- Cliques em botões e itens do menu chamam `stopPropagation()`: um listener de "clique fora" no `document` não recebe esses cliques.
- `mount()` refaz o HTML inteiro, inclusive o campo de pesquisa: no vanilla, se você redesenhar durante a digitação sem atualizar `search.value`, o texto digitado volta ao valor antigo.
- `onMenuItemClick` resolve o item comparando `id` como texto (`String(item.id)`): ids `1` e `'1'` colidem.
- `destroy()` não limpa o container; limpe-o você, se precisar.
