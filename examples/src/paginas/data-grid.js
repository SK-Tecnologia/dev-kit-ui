import {DataGrid} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const COLUNAS = [
    {field: 'NUMERO', label: 'Número', order: 1, defaultWidth: 100},
    {field: 'TITULO', label: 'Título', order: 2, defaultWidth: 240},
    {field: 'SITUACAO', label: 'Situação', order: 3, defaultWidth: 130},
    {field: 'RESPONSAVEL', label: 'Responsável', order: 4, defaultWidth: 160},
    {field: 'CUSTO', label: 'Custo', order: 5, defaultWidth: 110,
        format: (l) => l.CUSTO == null ? '' : 'R$ ' + l.CUSTO.toFixed(2).replace('.', ',')}
];

const LINHAS = [
    {id: 1, NUMERO: 1001, TITULO: 'Troca de rolamento da prensa', SITUACAO: 'Aberta', RESPONSAVEL: 'Ana Lima', CUSTO: 150.5},
    {id: 2, NUMERO: 1002, TITULO: 'Lubrificação da esteira', SITUACAO: 'Fechada', RESPONSAVEL: 'Bruno Sá', CUSTO: 40},
    {id: 3, NUMERO: 1003, TITULO: 'Alinhamento do motor', SITUACAO: 'Aberta', RESPONSAVEL: 'Ana Lima', CUSTO: 300},
    {id: 4, NUMERO: 1004, TITULO: 'Inspeção de vibração', SITUACAO: 'Em planejamento', RESPONSAVEL: 'Carla Reis', CUSTO: 90},
    {id: 5, NUMERO: 1005, TITULO: 'Troca de correia', SITUACAO: 'Fechada', RESPONSAVEL: 'Bruno Sá', CUSTO: 75.9},
    {id: 6, NUMERO: 1006, TITULO: 'Calibração de sensor', SITUACAO: 'Cancelada', RESPONSAVEL: 'Carla Reis', CUSTO: null}
];

export default {
    id: 'data-grid',
    nome: 'DataGrid',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Grade de leitura com resize, ordenação, filtro, edição inline e totais.',

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'overflow:auto'});

        let selecionadas = [];

        const grade = new DataGrid({
            columns: COLUNAS,
            rows: LINHAS,
            storageKey: 'docs-dk-data-grid',
            onRowSelect: (linha) => log.log('onRowSelect(' + (linha ? '#' + linha.NUMERO : 'null') + ')'),
            onRowOpen: (linha) => log.log('onRowOpen(#' + linha.NUMERO + ')'),
            onSort: (o) => log.log('onSort(' + JSON.stringify(o) + ')'),
            onFilter: (cod, estado) => log.log('onFilter("' + cod + '", ' + (estado ? '…' : 'null') + ')'),
            onConfigure: () => log.log('onConfigure()'),
            onSelectionChange: (chaves) => {
                selecionadas = chaves;
                grade.options.selectedRowKeys = chaves;
                log.log('onSelectionChange([' + chaves.join(', ') + '])');
            },
            onCellEdit: (linha, cod, valor) =>
                log.log('onCellEdit(#' + linha.NUMERO + ', "' + cod + '", ' + valor + ')'),
            onColumnReorder: (ordem) => log.log('onColumnReorder([' + ordem.join(', ') + '])')
        });
        this._grade = grade;

        const knobs = controles([
            {chave: 'plain', rotulo: 'plain', tipo: 'bool', valor: false},
            {chave: 'multiSelect', rotulo: 'multiSelect', tipo: 'bool', valor: false},
            {chave: 'totals', rotulo: 'totals', tipo: 'bool', valor: false},
            {chave: 'rowActions', rotulo: 'rowActions', tipo: 'bool', valor: false},
            {chave: 'editable', rotulo: 'coluna Custo editável', tipo: 'bool', valor: false},
            {chave: 'reorderableColumns', rotulo: 'reorderableColumns', tipo: 'bool', valor: false}
        ], (v) => aplicar(v));

        function aplicar(v) {
            grade.options.plain = v.plain;
            grade.options.multiSelect = v.multiSelect;
            grade.options.selectedRowKeys = selecionadas;
            grade.options.reorderableColumns = v.reorderableColumns;

            grade.options.columns = COLUNAS.map((c) =>
                c.field === 'CUSTO' ? {...c, editable: v.editable, format: v.editable ? undefined : c.format} : c
            );

            grade.options.totals = v.totals
                ? (linhas) => ({
                    TITULO: linhas.length + ' registro(s)',
                    CUSTO: 'R$ ' + linhas.reduce((s, l) => s + (l.CUSTO || 0), 0).toFixed(2).replace('.', ',')
                })
                : null;

            grade.options.rowActions = v.rowActions
                ? (linha) => [
                    {icon: 'copy', title: 'Duplicar', onClick: (l) => log.log('ação duplicar #' + l.NUMERO)},
                    {icon: 'trash-2', title: 'Excluir', variant: 'danger',
                        onClick: (l) => log.log('ação excluir #' + l.NUMERO)}
                ]
                : null;

            grade.mount(alvo);
        }

        const btnLimparFiltros = h('button.doc-chip', {type: 'button', texto: 'limpar filtros'});
        btnLimparFiltros.addEventListener('click', () => {
            grade.filters = {};
            grade.mount(alvo);
            log.log('filtros limpos');
        });

        const btnLarguras = h('button.doc-chip', {type: 'button', texto: 'esquecer larguras'});
        btnLarguras.addEventListener('click', () => {
            localStorage.removeItem('dk-data-grid-col-widths-docs-dk-data-grid');
            grade._larguras = {};
            grade._largurasCarregadas = false;
            grade.mount(alvo);
            log.log('larguras restauradas');
        });

        queueMicrotask(() => aplicar(knobs.valores));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'DataGrid',
                lead: 'O componente mais completo do catálogo — e o item mais caro de toda a migração: '
                    + '<strong>996 + 424 linhas</strong> na origem, com ~33 utilitárias Tailwind no markup.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('89 testes unitários', 'ok'),
                    badge('amarra #4 resolvida', 'ok'),
                    badge('996 + 424 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste a borda de uma coluna; clique no rótulo para ordenar; abra o funil para filtrar; '
                    + 'clique numa linha para selecionar e dê duplo clique para abrir. Ligue os controles abaixo '
                    + 'para ver cada modo.'),
                demo({
                    titulo: 'DataGrid',
                    conteudo: alvo,
                    acoes: [btnLimparFiltros, btnLarguras],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {DataGrid} from '@sk-tecnologia/dev-kit-ui';

const grade = new DataGrid({
    columns: [
        {field: 'NUMERO', label: 'Número', order: 1, defaultWidth: 100},
        {field: 'CUSTO', label: 'Custo', order: 2,
         format: (l) => 'R$ ' + l.CUSTO.toFixed(2)}
    ],
    rows: await api.listar(),
    storageKey: 'listagem-os',   // persiste a largura das colunas
    onRowSelect: (linha) => setSelecionada(linha),
    onRowOpen: (linha) => abrirFormulario(linha)
});

grade.mount(document.getElementById('grade'));

// Sem binding reativo: altere .options e monte de novo.
grade.options.rows = await api.listar();
grade.mount(el);
`},
                        {rotulo: 'com toolbar', codigo: `
// O conjunto que as telas de listagem realmente usam:
new GridToolbar({
    titulo: 'Ordens de Serviço',
    pesquisa: {onChange: (t) => filtrar(t)},
    add: () => novo(),
    config: () => configColunas.open({load, save})
}).mount(topo);

new DataGrid({
    columns, rows,
    multiSelect: true,
    selectedRowKeys: marcadas,
    onSelectionChange: setMarcadas,
    onConfigure: () => configColunas.open({load, save}),
    totals: (filtradas) => ({CUSTO: somar(filtradas)})
}).mount(corpo);
`},
                        {rotulo: 'ações por linha', codigo: `
new DataGrid({
    columns, rows,
    rowActions: (linha) => [
        {icon: 'copy', title: 'Duplicar', onClick: (l) => duplicar(l)},
        {icon: 'trash-2', title: 'Excluir', variant: 'danger',
         onClick: (l) => excluir(l)}
    ]
});
// Clique na ação para a propagação: não seleciona nem abre a linha.
`}
                    ]
                })
            ),

            secao('Filtro por coluna',
                p('O funil abre o <a href="#/column-filter">ColumnFilter</a>. A grade filtra sozinha, client-side; '
                    + '<code>onFilter</code> é só notificação.'),
                sub('Como a comparação funciona'),
                lista([
                    '<strong>Numérica</strong> quando os dois lados parseiam como número — vírgula é aceita como separador decimal.',
                    '<strong>Textual</strong> caso contrário, sobre o valor <em>já formatado</em>: o mesmo texto que a célula mostra.',
                    '<strong>Grandeza</strong> (<code>greaterThan</code>, <code>lessThan</code>…) exige os dois lados numéricos; sobre texto, nada passa.',
                    '<code>empty</code> e <code>notEmpty</code> ignoram o campo de valor.',
                    '<strong>Lista de valores</strong> compara o valor BRUTO, e se combina com a condição por E lógico.'
                ]),
                nota('A lista de valores do funil é calculada <strong>ignorando o filtro da própria coluna</strong>, mas '
                    + 'respeitando o das outras — exatamente como o autofiltro do Excel. Sem isso, filtrar uma coluna '
                    + 'esvaziaria a própria lista dela e não haveria como trocar de valor.')
            ),

            secao('Largura de coluna',
                p('A largura arrastada é persistida em <code>localStorage</code> sob <code>storageKey</code> — '
                    + 'por navegador, não por usuário. Sem essa opção, o resize fica só em memória.'),
                nota('O estilo inline aplica <code>width</code> e <code>min-width</code>, mas <strong>nunca <code>max-width</code></strong>. '
                    + 'Com max-width travado igual à width, a tabela ficava presa na soma das colunas e sobrava um vazio à '
                    + 'direita sempre que o container ficasse mais largo — ao esconder a sidebar, por exemplo. '
                    + 'Sem max-width a coluna cresce para preencher.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new DataGrid(options?)', retorno: 'DataGrid', desc: 'As options ficam em <code>grade.options</code>; o estado de filtro, em <code>grade.filters</code>.'},
                    {nome: 'grade.mount(containerEl)', desc: 'Renderiza. Sem binding reativo: chame de novo depois de alterar <code>.options</code>.'},
                    {nome: 'grade.destroy()', desc: 'Solta os listeners e fecha o popover de filtro.'}
                ]),
                sub('Dados'),
                tabelaApi([
                    {nome: 'columns', tipo: 'DataGridColumn[]', padrao: '[]', desc: '<code>{field, label, order, visible, editable, sortable, defaultWidth, format, html}</code>.'},
                    {nome: 'rows', tipo: 'Object[]', padrao: '[]', desc: 'Cada linha é um objeto com as chaves dos <code>field</code>.'},
                    {nome: 'getRowKey', tipo: '(row) =&gt; string|number', padrao: 'row.id', desc: 'Identidade da linha.'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhum registro'", desc: 'Texto do estado vazio.'},
                    {nome: 'totals', tipo: 'Object | (rows) =&gt; Object', padrao: '—', desc: 'Liga o <code>&lt;tfoot&gt;</code>. Como função, recebe as linhas <strong>já filtradas</strong>.'}
                ]),
                sub('Modos'),
                tabelaApi([
                    {nome: 'plain', tipo: 'boolean', padrao: 'false', desc: 'Visual "catálogo": linhas mais altas e limpas. Controla <strong>só o visual</strong>.'},
                    {nome: 'resizable', tipo: 'boolean', padrao: '!plain', desc: 'Resize de coluna, independente de <code>plain</code>.'},
                    {nome: 'filterable', tipo: 'boolean', padrao: '!plain', desc: 'Funil de filtro, independente de <code>plain</code>.'},
                    {nome: 'sortable', tipo: 'boolean', padrao: 'true', desc: 'Clique de ordenar em todas as colunas. <code>column.sortable: false</code> desliga só uma.'},
                    {nome: 'reorderableColumns', tipo: 'boolean', padrao: 'false', desc: 'Arrastar o <code>&lt;th&gt;</code>. Exige <code>onColumnReorder</code>.'},
                    {nome: 'multiSelect', tipo: 'boolean', padrao: 'false', desc: 'Liga a coluna de checkbox e o "selecionar todas".'},
                    {nome: 'storageKey', tipo: 'string', padrao: '—', desc: 'Sem isso, o resize não sobrevive ao reload.'},
                    {nome: 'storagePrefix', tipo: 'string', padrao: "'dk-data-grid-col-widths-'", desc: 'Prefixo da chave no <code>localStorage</code> (<code>storagePrefix + storageKey</code>) — para continuar lendo larguras salvas com outro prefixo.'}
                ]),
                sub('Callbacks'),
                tabelaApi([
                    {nome: 'onRowSelect', tipo: '(row | null) =&gt; void', padrao: '—', desc: 'Clique simples. <code>null</code> quando desselecionou.'},
                    {nome: 'onRowOpen', tipo: '(row) =&gt; void', padrao: '—', desc: 'Duplo clique. O clique simples já selecionou antes.'},
                    {nome: 'onCellEdit', tipo: '(row, field, newValue) =&gt; void', padrao: '—', desc: 'Commit da edição inline; campo vazio vira <code>null</code>.'},
                    {nome: 'onSort', tipo: "({field, direction: 'asc' | 'desc'} | null) =&gt; void", padrao: '—', desc: 'Só aviso — a grade já ordenou.'},
                    {nome: 'onFilter', tipo: '(field, state | null) =&gt; void', padrao: '—', desc: 'Só aviso — a grade já filtrou.'},
                    {nome: 'onConfigure', tipo: '() =&gt; void', padrao: '—', desc: 'A engrenagem do cabeçalho só aparece com isto (e sem <code>plain</code>).'},
                    {nome: 'onSelectionChange', tipo: '(keys) =&gt; void', padrao: '—', desc: 'A grade <strong>não</strong> guarda esse estado: devolva em <code>selectedRowKeys</code>.'},
                    {nome: 'onColumnReorder', tipo: '(newOrder) =&gt; void', padrao: '—', desc: 'A grade calcula e avisa; não persiste nem se redesenha.'},
                    {nome: 'rowActions', tipo: '(row) =&gt; DataGridRowAction[]', padrao: '—', desc: 'Coluna extra de botões-ícone <code>{icon, title, variant, onClick}</code>. <code>variant: "danger"</code> pinta de vermelho.'}
                ])
            ),

            secao('Notas de porte',
                p('<strong>Todos</strong> os eventos passaram a ser delegados no container, ligados uma vez. Na origem, '
                    + '<code>_wireEvents</code> percorria filtros, handles de resize, ordenação, inputs de edição, linhas, '
                    + 'ações, checkboxes e <code>&lt;th&gt;</code> arrastáveis dando <code>addEventListener</code> em cada — '
                    + 'e <code>mount()</code> roda a cada seleção, filtro, ordenação e edição. Numa grade de 200 linhas com '
                    + '10 colunas, isso eram mais de 2.000 listeners religados por interação.'),
                p('<code>_bindResizeGlobal()</code> saiu do construtor: ele registrava dois listeners em '
                    + '<code>document</code> por instância, para sempre, sem nunca soltar. Agora eles só existem enquanto '
                    + 'há um arrasto em curso.'),
                nota('<strong>Mudança de contrato:</strong> o retorno de <code>column.format()</code> agora é tratado como '
                    + 'TEXTO e escapado. Na origem ia cru no <code>innerHTML</code>. Se uma tela precisava devolver markup '
                    + 'dali (badge, ícone), use <code>column.html: true</code> — explícito e auditável, em vez do default '
                    + 'para toda coluna.', {tipo: 'aviso'})
            )
        );
    },

    destruir() {
        if (this._grade) {
            this._grade.destroy();
            this._grade = null;
        }
    }
};
