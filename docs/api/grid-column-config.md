# GridColumnConfig

> Modal "Configuração da grade": duas listas lado a lado (colunas disponíveis × selecionadas), botões para mover e reordenar, arrastar e soltar, e rodapé Salvar / Cancelar / Restaurar padrão.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useGridColumnConfig()` · **Global (addon/CDN):** `window.GridColumnConfig` (também `window.DevKitUI.GridColumnConfig`)

## Quando usar
- Deixar o usuário escolher quais colunas de uma [DataGrid](data-grid.md) aparecem e em que ordem (normalmente aberto pelo `onConfigure` da grade).
- **Não use** para layout de campos de formulário (abas, campos visíveis, propriedades): use [FieldLayoutEditor](field-layout-editor.md).
- **Não use** para reordenar só por arrasto no cabeçalho: o DataGrid já tem `reorderableColumns` + `onColumnReorder`.

## Uso rápido
### ESM
```js
import {DataGrid, GridColumnConfig} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const config = new GridColumnConfig();
const grade = new DataGrid({
    columns, rows,
    onConfigure: () => config.open({
        subtitle: 'Pedidos',
        load: (done) => done({columns, defaultColumns: COLUNAS_PADRAO}),
        save: (data, onSuccess, onError) => {
            // data.columns = [{field, order, visible}] - SEM label
            data.columns.forEach((c) => Object.assign(columns.find((x) => x.field === c.field), c));
            grade.mount(el);
            onSuccess();
        },
        onError: (msg) => Toast.error('Colunas', msg)
    })
});
```
### React
```jsx
import {useGridColumnConfig, DataGrid} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Pedidos({rows}) {
    const [columns, setColumns] = useState(COLUNAS);
    const config = useGridColumnConfig();
    return (
        <DataGrid columns={columns} rows={rows} onConfigure={() => config.open({
            subtitle: 'Pedidos',
            load: (done) => done({columns}),
            save: (data, ok) => {
                setColumns((cols) => cols.map((c) => ({...c, ...data.columns.find((d) => d.field === c.field)})));
                ok();
            }
        })} />
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    const config = new GridColumnConfig();
    config.open({
        subtitle: 'Ordens de Serviço',
        load: (done) => done({columns: [{field: 'NUMERO', label: 'Número', order: 1, visible: true}]}),
        save: (data, onSuccess, onError) => api.salvar(data).then(onSuccess, () => onError('Falha'))
    });
</script>
```

## Opções
Passadas a `open(options)`.

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` | `string` | `'Configuração da grade'` | Título do modal. |
| `subtitle` | `string` | — | Linha abaixo do título (ex.: nome da grade). |
| `load` | `(done: (data: GridColumnConfigData \| null, error?: string) => void) => void` | — | **Obrigatório.** Fornece as colunas. Pode ser assíncrono; até `done` ser chamado o modal mostra "Carregando...". `done(null, 'mensagem')` mostra o erro. Sem `load`, o modal mostra "Nenhuma função de carregamento configurada." |
| `save` | `(data, onSuccess, onError) => void` | — | Chamado em "Salvar". Chame `onSuccess()` para fechar ou `onError(msg?)` para reabilitar o botão. Sem `save`, "Salvar" não faz nada. |
| `onError` | `(message: string) => void` | — | Como o host mostra a falha de salvar (toast etc.). Recebe a mensagem de `onError` do `save` ou `'Falha ao salvar.'`. |
| `maxVisible` | `number` | — | Limite de selecionadas. Cheio, os botões de mover para "selecionadas" ficam desabilitados, o arrasto é ignorado e a dica `texts.limit` fica em destaque. |
| `showSharing` | `boolean` | `true` | `false` esconde o checkbox de compartilhamento. |
| `texts` | `Object` | `GridColumnConfig.DEFAULT_TEXTS` | `section`, `available`, `selected`, `emptyAvailable`, `emptySelected`, `share`, `limit` (`{max}` vira o número). Usado pela SearchModal como seletor de campos. |
| `allowSharing` | `boolean` | `false` | Habilita o checkbox "Mostrar apenas as colunas selecionadas para os demais usuários". Desabilitado por padrão (com tooltip explicando). |
| `onClose` | `() => void` | — | Ver Eventos. |

### `GridColumnConfigData` (entregue em `done`)
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `columns` | `GridColumnConfigColumn[]` | Todas as colunas. `visible: false` → lista "disponíveis". |
| `defaultColumns` | `GridColumnConfigColumn[]` | O que "Restaurar padrão" aplica (ver Armadilhas para o caso sem ele). |
| `showOnlySelected` | `boolean` | Estado inicial do checkbox de compartilhamento. |

### `GridColumnConfigColumn`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `field` | `string` | — | Identidade. |
| `label` | `string` | `field` | Texto na lista (busca é pelo `label`). |
| `order` | `number` | `0` | Posição entre as visíveis (base 1). |
| `visible` | `boolean` | `true` | Selecionada ou disponível. |

### Dado entregue a `save`
```js
{
    columns: [{field, order, visible}],   // TODAS as colunas, sem label
    showOnlySelected: boolean
}
```

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new GridColumnConfig()` | `GridColumnConfig` | Sem DOM até `open()`. |
| `open(options)` | `void` | Cria o overlay em `document.body` e chama `load`. No-op sem DOM. |
| `close()` | `void` | Remove o overlay e chama `onClose` (só se havia overlay aberto). |
| `isOpen()` | `boolean` | Se o overlay existe. |
| `destroy()` | `void` | Alias de `close()`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onClose` | `()` | Ao fechar um overlay aberto: "×", Cancelar, Escape, clique no fundo, sucesso do `save`, `destroy()`/`close()` com o modal aberto. Não dispara ao abrir nem em `close()`/`destroy()` sem nada aberto. |
| `onError` | `(message)` | Quando o `save` chama `onError`. |

## React
`useGridColumnConfig()` devolve `{open, close, isOpen, instance}` estável. A instância é criada no primeiro uso e destruída (`close()`) no unmount de quem chamou o hook.

## CSS
- Overlay: `.dk-grid-column-config-overlay` (em `document.body`); caixa: `.dk-grid-column-config` (`role="dialog"`, `aria-modal`).
- Peças: `-header`, `-subtitle`, `-close`, `-body`, `-section`, `-section--collapsed`, `-dual`, `-column`, `-search`, `-list`, `-list--drag-over`, `-item`, `-item--active`, `-item--dragging`, `-item--drag-before`/`-after`, `-buttons`, `-btn-icon`, `-footer`, `-btn`, `-btn--brand`, `-btn--dark`, `-state`, `-state--error`, `-empty` (todas com prefixo `dk-grid-column-config`).
- Abaixo de 860px de largura as listas empilham.
- Tokens: `--dk-brand`, `--dk-brand-light`, `--dk-brand-hover`, `--dk-brand-dark`, `--dk-surface`, `--dk-border*`, `--dk-text*`, `--dk-font-display`, `--dk-shadow-pop`, `--dk-z-modal`.

## Acessibilidade e teclado
- Escape fecha. Botões de mover/reordenar são `<button>` com `aria-label` e ficam `disabled` quando não há o que fazer.
- Itens das listas têm `role="option"`/`aria-selected`, mas a seleção é só por clique (clique alterna; duplo clique move para a outra lista). Não há navegação por setas nem foco inicial/armadilha de foco.

## Armadilhas
- `open()` com o modal **já aberto** fecha o anterior primeiro — o `onClose` que dispara é o das opções **antigas**, nunca o da nova chamada.
- O componente trabalha numa **cópia** das colunas; nada muda na sua grade até você aplicar o que chegou em `save`.
- `save` entrega `{field, order, visible}` **sem `label`** — faça merge com as colunas originais.
- "Selecionar todas"/"Remover todas" respeitam a busca: movem só as colunas filtradas.
- Colunas que entram em "selecionadas" vão para o **fim** da ordem. "Disponíveis" aparecem em ordem alfabética pelo `label`.
- Sem `defaultColumns`, "Restaurar padrão" reaplica o estado atual (as mudanças feitas no modal não são desfeitas).
- `defaultColumns` sem `order` fica com `order` indefinido até o save, que preenche com a posição no array.
- O `save` só é chamado uma vez por clique; enquanto ele não responde, o botão mostra "Salvando..." e fica desabilitado.
