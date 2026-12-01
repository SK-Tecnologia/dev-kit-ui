# DataGrid

> Grade de leitura com colunas configuráveis: redimensionar com persistência, ordenar por clique, filtro por coluna (funil estilo Excel), edição numérica inline, seleção simples e múltipla, ações por linha, linha de totais e reordenação de coluna por arrasto.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<DataGrid/>` · **Global (addon/CDN):** `window.DataGrid` (também `window.DevKitUI.DataGrid`)

## Quando usar
- Listagem tabular de registros já carregados em memória (todas as linhas no cliente: filtro e ordenação são locais).
- Grade "catálogo" mais limpa, sem funil nem resize: `plain: true`.
- **Não use** para dados paginados no servidor com filtro remoto sem tratar `onFilter`/`onSort` você mesmo — a grade filtra e ordena só o que está em `rows`. Para paginar, combine com [Pagination](pagination.md).
- **Não use** para hierarquia: use [Tree](tree.md). Para várias grades recolhíveis carregadas sob demanda: [LazySections](lazy-sections.md).

## Uso rápido
### ESM
```js
import {DataGrid} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const grade = new DataGrid({
    columns: [
        {field: 'numero', label: 'Número', order: 1, defaultWidth: 100},
        {field: 'cliente', label: 'Cliente', order: 2},
        {field: 'valor', label: 'Valor', order: 3, format: (r) => r.valor.toFixed(2)}
    ],
    rows: [{id: 1, numero: 1001, cliente: 'ACME', valor: 10.5}],
    storageKey: 'listagem-pedidos',
    onRowSelect: (row) => console.log('selecionada', row),
    onRowOpen: (row) => console.log('duplo clique', row)
});
grade.mount(document.getElementById('grade'));

// Sem binding reativo: altere .options e chame mount() de novo.
grade.options.rows = novasLinhas;
grade.mount(document.getElementById('grade'));
```
### React
```jsx
import {useState} from 'react';
import {DataGrid} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Pedidos({rows}) {
    const [sel, setSel] = useState(null);
    return (
        <DataGrid
            columns={COLUMNS}            // constante fora do componente ou useMemo
            rows={rows}
            storageKey="pedidos"
            selectedRowKey={sel}
            onRowSelect={(row) => setSel(row ? row.id : null)}
        />
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="grade"></div>
<script>
    const grade = new DataGrid({
        columns: [{field: 'NUMERO', label: 'Número', order: 1}],
        rows: [{id: 1, NUMERO: 1001}],
        onRowOpen: (row) => abrir(row.id)
    });
    grade.mount(document.getElementById('grade'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `columns` | `DataGridColumn[]` | `[]` | Colunas (tabela abaixo). Ordenadas por `order`; `visible: false` some. |
| `rows` | `Object[]` | `[]` | Linhas. Nunca são mutadas pela grade. |
| `emptyText` | `string` | `'Nenhum registro'` | Texto quando não há linha (ou o filtro esvaziou). |
| `storageKey` | `string` | — | Persiste a largura das colunas em `localStorage` sob `dk-data-grid-col-widths-<storageKey>`. Sem ela o resize vale só em memória. |
| `storagePrefix` | `string` | `'dk-data-grid-col-widths-'` | Prefixo da chave no `localStorage` (chave final = `storagePrefix + storageKey`). Use para continuar lendo larguras já salvas por outra versão da tela (ex.: `'sk-data-grid-col-widths-'`). |
| `plain` | `boolean` | `false` | Visual "catálogo": linhas mais altas, sem funil, sem resize, sem botão de configurar. Acrescenta uma linha *filler* invisível no `<tbody>`. |
| `resizable` | `boolean` | `!plain` | Alça de redimensionar no cabeçalho + `table-layout: fixed`. |
| `filterable` | `boolean` | `!plain` | Botão de funil em cada cabeçalho (abre um [ColumnFilter](column-filter.md)). |
| `sortable` | `boolean` | `true` | Liga a ordenação por clique no rótulo do cabeçalho (desliga em todas as colunas). |
| `reorderableColumns` | `boolean` | `false` | `<th>` arrastáveis. Só tem efeito com `onColumnReorder`. |
| `multiSelect` | `boolean` | `false` | Coluna de checkbox com "Selecionar todas". |
| `selectedRowKeys` | `(string\|number)[]` | `[]` | Chaves marcadas no modo `multiSelect`. Comparadas como texto. |
| `selectedRowKey` | `string\|number\|null` | `null` | Linha destacada (seleção simples). Comparada como texto. |
| `totals` | `Object<string, *> \| (rows) => Object<string, *>` | — | Gera um `<tfoot>` com um valor por `field`. A função recebe as linhas **exibidas** (filtradas e ordenadas). Valores são escapados como texto. O rodapé fica sempre na base da área (container com altura definida): a tabela ocupa 100% da altura e uma linha vazia (`.dk-data-grid-tr-filler`) absorve a sobra. |
| `getRowKey` | `(row) => string\|number` | `row.id` | Chave de cada linha. |
| `rowActions` | `(row) => DataGridRowAction[]` | — | Botões de ícone no fim de cada linha (tabela abaixo). |
| `onFilter`, `onSort`, `onConfigure`, `onCellEdit`, `onRowSelect`, `onRowOpen`, `onSelectionChange`, `onColumnReorder` | função | — | Ver [Eventos](#eventos-callbacks). |

### `DataGridColumn`
| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `field` | `string` | — | Chave na linha. Obrigatório. |
| `label` | `string` | `field` | Cabeçalho (escapado). |
| `order` | `number` | `0` | Posição. |
| `visible` | `boolean` | `true` | `false` esconde a coluna. |
| `editable` | `boolean` | `false` | A célula vira `<input type="number" step="0.01">`. Só numérico. |
| `sortable` | `boolean` | `true` | `false` desliga a ordenação só desta coluna. |
| `defaultWidth` | `number` | `160` | Largura (px) até o usuário redimensionar. Mínimo de resize: 64. |
| `format` | `(row) => string` | — | Texto exibido. Também é o texto usado pela condição do filtro e pelo rótulo do funil. |
| `html` | `boolean` | `false` | Trata o retorno de `format` como HTML cru (badge, `iconSvg`). Opt-in: por padrão é escapado. Para a condição de filtro e os rótulos do funil, as tags são removidas (vale o texto visível). |

### `DataGridRowAction`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `icon` | `string` | Nome de ícone do registro (ver [icons](icons.md)). |
| `title` | `string` | Tooltip (`data-dk-tooltip`) e `aria-label`. |
| `variant` | `'danger'` | Botão em vermelho. |
| `onClick` | `(row) => void` | Clique. Não seleciona a linha. |

### Badge em coluna (status, criticidade)
Use [`renderBadge`](badge.md) no `format` com `html: true`. `renderBadge` já escapa o texto; o mapa valor → variante é do host:

```js
import {DataGrid, renderBadge} from '@sk-tecnologia/dev-kit-ui';

const VARIANTE_STATUS = {A: 'info', F: 'success', C: 'danger', P: 'warning'};
const TEXTO_STATUS = {A: 'Aberta', F: 'Fechada', C: 'Cancelada', P: 'Pendente'};

const columns = [
    {field: 'STATUS', label: 'Status', html: true,
        format: (row) => renderBadge({text: TEXTO_STATUS[row.STATUS] || row.STATUS,
            variant: VARIANTE_STATUS[row.STATUS] || 'neutral'})}
];
```
Ordenação e seleção de valores do funil usam o valor **bruto** (`row.STATUS`); a condição de filtro ("contém", "igual"...) e os rótulos do funil usam o **texto visível** da badge (com `html: true` as tags são removidas para isso). No script clássico: `DevKitUI.badge.renderBadge`.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new DataGrid(options?)` | `DataGrid` | Não toca no DOM. |
| `mount(el)` | `void` | (Re)desenha em `el`. Idempotente: no mesmo container não duplica listener. Chame de novo após alterar `.options`. |
| `destroy()` | `void` | Solta os listeners do container, encerra um resize em curso e fecha o popover de filtro. Não limpa o HTML. |
| `options` | propriedade | As opções atuais (mutáveis). |
| `filters` | propriedade `Object<field, ColumnFilterState>` | Estado do filtro por coluna, mantido pela própria grade. Pode ser lido ou pré-carregado antes do `mount()`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onRowSelect` | `(row \| null)` | Clique numa linha. Clicar na linha já selecionada **deseleciona** e envia `null`. |
| `onRowOpen` | `(row)` | Duplo clique numa linha. |
| `onSelectionChange` | `(keys: string[])` | Checkbox de linha ou "Selecionar todas" (modo `multiSelect`). As chaves vêm **como string**. |
| `onCellEdit` | `(row, field, newValue: number \| null)` | `change` do input de célula editável (blur/Enter). Campo vazio = `null`. |
| `onSort` | `({field, direction: 'asc'\|'desc'} \| null)` | Clique no cabeçalho. Ciclo: nenhuma → asc → desc → nenhuma. |
| `onFilter` | `(field, state: ColumnFilterState \| null)` | Aplicar/limpar no funil. `null` = filtro removido. |
| `onConfigure` | `()` | Clique na engrenagem do cabeçalho. O botão só aparece se a callback existir e `plain` for falso. |
| `onColumnReorder` | `(newOrder: string[])` | Soltar um `<th>` arrastado. `newOrder` são os `field` das colunas **visíveis** na nova ordem. |

## React
- Todas as opções viram props com o mesmo nome; as `on*` podem ser arrow inline (o wrapper as torna estáveis, sem re-mount).
- Qualquer prop de dados (`columns`, `rows`, `totals`, `getRowKey`, `rowActions`…) que mude de identidade redesenha a grade: memorize `columns`/`rowActions`/`getRowKey` com `useMemo`/`useCallback` ou declare fora do componente.
- O `ref` expõe `{instance}` (a instância do core). Ex.: `ref.current.instance.filters`.
- `className` e `style` vão para a `<div>` container.
- Filtro e ordenação vivem na instância, então sobrevivem a re-renders.
- Para abrir o modal de colunas a partir de `onConfigure`, use [`useGridColumnConfig`](grid-column-config.md).

## CSS
- Raiz: `<table class="dk-data-grid">` (dentro do seu container). Modificadores: `.dk-data-grid--plain`, `.dk-data-grid--resizable`.
- Peças úteis para tema: `.dk-data-grid-th`, `.dk-data-grid-td`, `.dk-data-grid-tr--selected`, `.dk-data-grid-sort--active`, `.dk-data-grid-filter-btn--active` (funil com filtro aplicado), `.dk-data-grid-tr-total`/`.dk-data-grid-td--total`, `.dk-data-grid-action-btn--danger`, `.dk-data-grid-cell-input`, `.dk-data-grid-empty`.
- Durante o resize o `<body>` ganha `.dk-data-grid-resizing`.
- Sem variáveis CSS próprias. Tokens que mais afetam: `--dk-brand`, `--dk-brand-light` (seleção/ativo), `--dk-border`, `--dk-border-soft`, `--dk-surface`, `--dk-bg`, `--dk-text`, `--dk-text-faint`, `--dk-danger`/`--dk-danger-bg`.
- O container é do host: defina altura/`overflow: auto` nele para ter scroll.

## Acessibilidade e teclado
- Ordenar, filtrar, configurar e ações de linha são `<button>` (focáveis, Enter/Espaço). Checkboxes têm `aria-label`.
- Seleção/abertura de linha é só por mouse (clique/duplo clique): não há navegação por teclado entre linhas.
- Tooltips usam `data-dk-tooltip`: chame `Tooltip.init()` (ou `useTooltip()`) uma vez no app.

## Armadilhas

- **Selecionar não redesenha a tabela** (desde 0.1.2): o clique só troca a classe `dk-data-grid-tr--selected`/`aria-selected` das linhas, então o `<tr>` continua o mesmo e o `dblclick` (`onRowOpen`) funciona mesmo depois de o primeiro clique selecionar. Se o `onRowSelect` do host redesenhar a grade (ex.: chamando `mount()`), o duplo clique volta a se perder — evite redesenhar na seleção.
- **Sem binding reativo**: alterar `options.rows` não redesenha; chame `mount()` de novo.
- A grade **muta `options.selectedRowKey`** ao clicar numa linha (guarda a chave lida do DOM, como string). Em React, se você não controlar `selectedRowKey`, a seleção some no próximo re-render com outras props — controle-a.
- `multiSelect` é **controlado**: a grade não guarda as marcações; ela chama `onSelectionChange` e redesenha com o `selectedRowKeys` atual. Sem atualizar `selectedRowKeys`, o checkbox volta ao estado anterior.
- "Selecionar todas" afeta só as linhas **exibidas** (após filtro); marcações fora do filtro são preservadas.
- `onCellEdit` não altera a linha: o host atualiza `rows` e remonta.
- `onColumnReorder` não reordena nada sozinho: o host grava os novos `order` nas colunas e remonta.
- Ordenação compara o valor **bruto** (`row[field]`), não o `format`; nulos ficam no início do crescente. Números só comparam como número se ambos forem `number` — strings numéricas comparam como texto (`localeCompare` pt-BR).
- Filtro de condição compara números quando os dois lados parseiam (aceita vírgula decimal), senão compara o texto **formatado** (o que a célula mostra). Lista de valores compara o valor **bruto** como string. `greaterThan`/`lessThan`… exigem ambos numéricos (texto nunca passa).
- O funil lista os valores distintos considerando os filtros das **outras** colunas (como o autofiltro do Excel).
- `format` retorna texto escapado; para HTML use `html: true` e escape você mesmo o que vier de dado.
- Larguras salvas são lidas só no primeiro `mount()` da instância; trocar `storageKey` depois não recarrega.
- `getRowKey` precisa ser único: chaves são comparadas por `String()`, então `1` e `'1'` colidem.
