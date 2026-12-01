import {ColumnFilter, FILTER_CONDITIONS} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const VALORES = [
    {value: 'A', label: 'Aberta', count: 12},
    {value: 'F', label: 'Fechada', count: 31},
    {value: 'C', label: 'Cancelada', count: 4},
    {value: 'P', label: 'Em planejamento', count: 7},
    {value: '', label: '', count: 2}
];

export default {
    id: 'column-filter',
    nome: 'ColumnFilter',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Popover "Filtrar: {coluna}" ancorado no funil do cabeçalho.',

    render() {
        const log = consoleEventos();
        const filtro = new ColumnFilter();
        this._filtro = filtro;

        let estado = null;

        const abrir = (botao, label) => {
            filtro.open({
                anchorEl: botao,
                label,
                values: VALORES,
                currentState: estado,
                onApply: (novo) => {
                    estado = novo;
                    log.log('onApply(' + JSON.stringify(novo) + ')');
                    atualizarResumo();
                },
                onClear: () => {
                    estado = null;
                    log.log('onClear()');
                    atualizarResumo();
                }
            });
        };

        const resumo = h('p', {style: 'margin:12px 0 0;font-size:12.5px;color:var(--dk-text-muted)'});
        function atualizarResumo() {
            resumo.textContent = estado
                ? 'Filtro ativo: ' + JSON.stringify(estado)
                : 'Nenhum filtro ativo nesta coluna.';
        }
        atualizarResumo();

        // Um cabeçalho de grade falso, para o funil ter de onde se ancorar.
        const cabecalhoFalso = h('div', {
            style: 'display:flex;border:1px solid var(--dk-border);border-radius:10px;'
                + 'overflow:hidden;background:var(--dk-bg);max-width:460px'
        });
        [['Situação', true], ['Número', false], ['Responsável', false]].forEach(([label, comFiltro]) => {
            const btn = h('button.doc-chip', {
                type: 'button',
                style: 'border:0;border-radius:0;background:transparent;height:34px',
                texto: '⏷ ' + label
            });
            if (comFiltro) {
                btn.addEventListener('click', () => abrir(btn, label));
                btn.style.fontWeight = '700';
                btn.style.color = 'var(--dk-brand-hover)';
            } else {
                btn.disabled = true;
                btn.style.opacity = '0.5';
                btn.style.cursor = 'default';
            }
            cabecalhoFalso.appendChild(btn);
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'ColumnFilter',
                lead: 'Duas seções que se combinam por <strong>E</strong> lógico: uma CONDIÇÃO (contém, igual, maior que, '
                    + 'está vazio…) e uma lista de VALORES distintos com contagem, busca e "Selecionar todos".',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('position: fixed no body', 'info'),
                    badge('usado pelo DataGrid'),
                    badge('323 + 186 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique em <strong>Situação</strong> — as outras colunas estão aí só para o funil ter contexto. '
                    + 'Aplique, reabra: o estado volta preenchido.'),
                demo({
                    titulo: 'ColumnFilter',
                    xadrez: true,
                    conteudo: h('div', cabecalhoFalso, resumo),
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {ColumnFilter} from '@sk-tecnologia/dev-kit-ui';

const filtro = new ColumnFilter();

botaoFunil.addEventListener('click', () => {
    filtro.open({
        anchorEl: botaoFunil,
        label: 'Situação',
        values: [
            {value: 'A', label: 'Aberta', count: 12},
            {value: 'F', label: 'Fechada', count: 31}
        ],
        currentState: filtrosDaTela.SITUACAO || null,
        onApply: (estado) => { filtrosDaTela.SITUACAO = estado; recarregar(); },
        onClear: () => { delete filtrosDaTela.SITUACAO; recarregar(); }
    });
});
`},
                        {rotulo: 'via DataGrid', codigo: `
// Na prática você não instancia este componente: a grade faz isso.
// Basta ligar o funil e escutar a notificação.
new DataGrid({
    columns, rows,
    filterable: true,                      // default quando plain:false
    onFilter: (field, state) => {
        // só aviso — a grade já filtrou sozinha, client-side
        console.log(field, state);
    }
});
`}
                    ]
                })
            ),

            secao('Por que position: fixed no body',
                p('O popover é um elemento <code>position: fixed</code> em <code>document.body</code>, posicionado pelo '
                    + '<code>getBoundingClientRect()</code> da âncora — e não um <code>position: absolute</code> dentro do '
                    + '<code>&lt;th&gt;</code>, que seria recortado pelo <code>overflow</code> próprio da tabela.'),
                lista([
                    '<strong>Clique fora</strong> e <strong>Escape</strong> fecham.',
                    '<strong>Scroll e resize REPOSICIONAM</strong>, em vez de fechar — o popover acompanha a coluna.',
                    '<strong>Abre para cima</strong> quando falta espaço embaixo (coluna perto do rodapé).',
                    'Alinha pela direita da âncora e encolhe para a esquerda quando não cabe.'
                ])
            ),

            secao('Condições disponíveis',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'valor'}),
                            h('th', {texto: 'rótulo'}),
                            h('th', {texto: 'usa o campo de valor?'})
                        )),
                        h('tbody', ...FILTER_CONDITIONS.map((c) => h('tr',
                            h('td.doc-tabela-nome', {texto: c.value}),
                            h('td', {texto: c.label}),
                            h('td', {texto: c.needsValue ? 'sim' : 'não'})
                        )))
                    )
                ),
                nota('As comparações de grandeza (<code>greaterThan</code>, <code>lessThan</code>…) exigem que os <strong>dois lados</strong> '
                    + 'parseiem como número — não existe "maior que" entre textos que faça sentido para o usuário. '
                    + 'Quem aplica isso é o <a href="#/data-grid">DataGrid</a>; este componente só coleta o critério.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new ColumnFilter()', retorno: 'ColumnFilter', desc: 'Uma instância serve a grade inteira — o popover é criado e removido a cada <code>open()</code>.'},
                    {nome: 'filtro.open(options)', desc: 'Fecha o popover anterior, monta o novo e o posiciona.'},
                    {nome: 'filtro.close()', desc: 'Remove o popover e solta os listeners globais.'},
                    {nome: 'filtro.destroy()', desc: 'Alias de <code>close()</code>.'},
                    {nome: 'filtro.isOpen()', retorno: 'boolean', desc: '—'},
                    {nome: 'FILTER_CONDITIONS', retorno: 'Array', desc: 'As condições disponíveis, exportadas do core para quem precisar montar a mesma lista: <code>{value, label, needsValue}</code>. Os valores são em inglês; os rótulos exibidos, em português.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'anchorEl', tipo: 'HTMLElement', padrao: '—', obrigatorio: true, desc: 'O funil que abriu. É dele que sai a posição.'},
                    {nome: 'label', tipo: 'string', padrao: "''", desc: 'Nome da coluna, para o título.'},
                    {nome: 'values', tipo: 'Array&lt;{value, label, count}&gt;', padrao: '[]', desc: 'Distintos, <strong>já ordenados pelo host</strong>. Rótulo vazio vira "(Em branco)".'},
                    {nome: 'currentState', tipo: '{condition, conditionValue, selectedValues} | null', padrao: 'null', desc: 'Filtro já aplicado, para reabrir preenchido. <code>null</code> começa com tudo marcado.'},
                    {nome: 'onApply', tipo: '(state) =&gt; void', padrao: '—', desc: '<code>selectedValues</code> vem <code>null</code> quando todos estão marcados — "nenhum desmarcado" e "todos" são a mesma coisa.'},
                    {nome: 'onClear', tipo: '() =&gt; void', padrao: '—', desc: 'Também disparado quando o usuário aplica sem ter mexido em nada.'}
                ]),
                nota('Aplicar sem ter alterado nada vira <code>onClear</code>, não um filtro vazio: evita guardar um critério que '
                    + 'não filtra nada e ainda assim acende o funil da coluna.')
            ),

            secao('Notas de porte',
                p('<code>_render()</code> deixou de ser chamado a cada clique de checkbox. Na origem, marcar um valor '
                    + 'reconstruía o popover inteiro via <code>innerHTML</code> — o que custava caro em coluna com muitos '
                    + 'valores distintos e era a causa do remendo de "devolver o foco para o campo de busca" depois de cada tecla.'),
                p('A busca agora filtra só a lista, sem refazer o chassi, então o campo nunca perde o foco e o '
                    + '<code>selectionStart</code> manual sumiu.'),
                nota('As classes <code>.sfc-*</code> viraram <code>.dk-column-filter-*</code>, e <code>.form-input</code>/'
                    + '<code>.custom-scrollbar</code>, que vinham do CSS da tela, viraram as do próprio pacote (amarra #3).')
            )
        );
    },

    destruir() {
        if (this._filtro) {
            this._filtro.close();
            this._filtro = null;
        }
    }
};
