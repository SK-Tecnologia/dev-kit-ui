import {SkFiltroColuna, CONDICOES_FILTRO} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const VALORES = [
    {chave: 'A', rotulo: 'Aberta', contagem: 12},
    {chave: 'F', rotulo: 'Fechada', contagem: 31},
    {chave: 'C', rotulo: 'Cancelada', contagem: 4},
    {chave: 'P', rotulo: 'Em planejamento', contagem: 7},
    {chave: '', rotulo: '', contagem: 2}
];

export default {
    id: 'sk-filtro-coluna',
    nome: 'SkFiltroColuna',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Popover "Filtrar: {coluna}" ancorado no funil do cabeçalho.',

    render() {
        const log = consoleEventos();
        const filtro = new SkFiltroColuna();
        this._filtro = filtro;

        let estado = null;

        const abrir = (botao, label) => {
            filtro.abrir({
                anchorEl: botao,
                label,
                valores: VALORES,
                estadoAtual: estado,
                onAplicar: (novo) => {
                    estado = novo;
                    log.log('onAplicar(' + JSON.stringify(novo) + ')');
                    atualizarResumo();
                },
                onLimpar: () => {
                    estado = null;
                    log.log('onLimpar()');
                    atualizarResumo();
                }
            });
        };

        const resumo = h('p', {style: 'margin:12px 0 0;font-size:12.5px;color:var(--sk-text-muted)'});
        function atualizarResumo() {
            resumo.textContent = estado
                ? 'Filtro ativo: ' + JSON.stringify(estado)
                : 'Nenhum filtro ativo nesta coluna.';
        }
        atualizarResumo();

        // Um cabeçalho de grade falso, para o funil ter de onde se ancorar.
        const cabecalhoFalso = h('div', {
            style: 'display:flex;border:1px solid var(--sk-border);border-radius:10px;'
                + 'overflow:hidden;background:var(--sk-bg);max-width:460px'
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
                btn.style.color = 'var(--sk-brand-hover)';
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
                titulo: 'SkFiltroColuna',
                lead: 'Duas seções que se combinam por <strong>E</strong> lógico: uma CONDIÇÃO (contém, igual, maior que, '
                    + 'está vazio…) e uma lista de VALORES distintos com contagem, busca e "Selecionar todos".',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('position: fixed no body', 'info'),
                    badge('usado pelo SkDataGrid'),
                    badge('323 + 186 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique em <strong>Situação</strong> — as outras colunas estão aí só para o funil ter contexto. '
                    + 'Aplique, reabra: o estado volta preenchido.'),
                demo({
                    titulo: 'SkFiltroColuna',
                    xadrez: true,
                    conteudo: h('div', cabecalhoFalso, resumo),
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkFiltroColuna} from '@sk-ui/core';

const filtro = new SkFiltroColuna();

botaoFunil.addEventListener('click', () => {
    filtro.abrir({
        anchorEl: botaoFunil,
        label: 'Situação',
        valores: [
            {chave: 'A', rotulo: 'Aberta', contagem: 12},
            {chave: 'F', rotulo: 'Fechada', contagem: 31}
        ],
        estadoAtual: filtrosDaTela.SITUACAO || null,
        onAplicar: (estado) => { filtrosDaTela.SITUACAO = estado; recarregar(); },
        onLimpar: () => { delete filtrosDaTela.SITUACAO; recarregar(); }
    });
});
`},
                        {rotulo: 'via SkDataGrid', codigo: `
// Na prática você não instancia este componente: a grade faz isso.
// Basta ligar o funil e escutar a notificação.
new SkDataGrid({
    colunas, linhas,
    filtravel: true,                       // default quando simples:false
    onFiltrar: (codCampo, estado) => {
        // só aviso — a grade já filtrou sozinha, client-side
        console.log(codCampo, estado);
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
                        h('tbody', ...CONDICOES_FILTRO.map((c) => h('tr',
                            h('td.doc-tabela-nome', {texto: c.valor}),
                            h('td', {texto: c.label}),
                            h('td', {texto: c.precisaValor ? 'sim' : 'não'})
                        )))
                    )
                ),
                nota('As comparações de grandeza (<code>maior</code>, <code>menor</code>…) exigem que os <strong>dois lados</strong> '
                    + 'parseiem como número — não existe "maior que" entre textos que faça sentido para o usuário. '
                    + 'Quem aplica isso é o <a href="#/sk-data-grid">SkDataGrid</a>; este componente só coleta o critério.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkFiltroColuna()', retorno: 'SkFiltroColuna', desc: 'Uma instância serve a grade inteira — o popover é criado e removido a cada <code>abrir()</code>.'},
                    {nome: 'filtro.abrir(options)', desc: 'Fecha o popover anterior, monta o novo e o posiciona.'},
                    {nome: 'filtro.fechar()', desc: 'Remove o popover e solta os listeners globais.'},
                    {nome: 'filtro.destruir()', desc: 'Alias de <code>fechar()</code>.'},
                    {nome: 'filtro.estaAberto()', retorno: 'boolean', desc: '—'},
                    {nome: 'CONDICOES_FILTRO', retorno: 'Array', desc: 'As condições disponíveis, exportadas do core para quem precisar montar a mesma lista.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'anchorEl', tipo: 'HTMLElement', padrao: '—', obrigatorio: true, desc: 'O funil que abriu. É dele que sai a posição.'},
                    {nome: 'label', tipo: 'string', padrao: "''", desc: 'Nome da coluna, para o título.'},
                    {nome: 'valores', tipo: 'Array&lt;{chave, rotulo, contagem}&gt;', padrao: '[]', desc: 'Distintos, <strong>já ordenados pelo host</strong>. Rótulo vazio vira "(Em branco)".'},
                    {nome: 'estadoAtual', tipo: '{condicao, valorCondicao, valoresSelecionados} | null', padrao: 'null', desc: 'Filtro já aplicado, para reabrir preenchido. <code>null</code> começa com tudo marcado.'},
                    {nome: 'onAplicar', tipo: '(estado) =&gt; void', padrao: '—', desc: '<code>valoresSelecionados</code> vem <code>null</code> quando todos estão marcados — "nenhum desmarcado" e "todos" são a mesma coisa.'},
                    {nome: 'onLimpar', tipo: '() =&gt; void', padrao: '—', desc: 'Também disparado quando o usuário aplica sem ter mexido em nada.'}
                ]),
                nota('Aplicar sem ter alterado nada vira <code>onLimpar</code>, não um filtro vazio: evita guardar um critério que '
                    + 'não filtra nada e ainda assim acende o funil da coluna.')
            ),

            secao('Notas de porte',
                p('<code>_render()</code> deixou de ser chamado a cada clique de checkbox. Na origem, marcar um valor '
                    + 'reconstruía o popover inteiro via <code>innerHTML</code> — o que custava caro em coluna com muitos '
                    + 'valores distintos e era a causa do remendo de "devolver o foco para o campo de busca" depois de cada tecla.'),
                p('A busca agora filtra só a lista, sem refazer o chassi, então o campo nunca perde o foco e o '
                    + '<code>selectionStart</code> manual sumiu.'),
                nota('As classes <code>.sfc-*</code> viraram <code>.sk-filtro-coluna-*</code>, e <code>.form-input</code>/'
                    + '<code>.custom-scrollbar</code>, que vinham do CSS da tela, viraram as do próprio pacote (amarra #3).')
            )
        );
    },

    destruir() {
        if (this._filtro) {
            this._filtro.fechar();
            this._filtro = null;
        }
    }
};
