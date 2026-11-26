import {SkDataGrid} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const COLUNAS = [
    {codCampo: 'NUMERO', label: 'Número', ordem: 1, larguraPadrao: 100},
    {codCampo: 'TITULO', label: 'Título', ordem: 2, larguraPadrao: 240},
    {codCampo: 'SITUACAO', label: 'Situação', ordem: 3, larguraPadrao: 130},
    {codCampo: 'RESPONSAVEL', label: 'Responsável', ordem: 4, larguraPadrao: 160},
    {codCampo: 'CUSTO', label: 'Custo', ordem: 5, larguraPadrao: 110,
        formatar: (l) => l.CUSTO == null ? '' : 'R$ ' + l.CUSTO.toFixed(2).replace('.', ',')}
];

const LINHAS = [
    {SEQUENCIA: 1, NUMERO: 1001, TITULO: 'Troca de rolamento da prensa', SITUACAO: 'Aberta', RESPONSAVEL: 'Ana Lima', CUSTO: 150.5},
    {SEQUENCIA: 2, NUMERO: 1002, TITULO: 'Lubrificação da esteira', SITUACAO: 'Fechada', RESPONSAVEL: 'Bruno Sá', CUSTO: 40},
    {SEQUENCIA: 3, NUMERO: 1003, TITULO: 'Alinhamento do motor', SITUACAO: 'Aberta', RESPONSAVEL: 'Ana Lima', CUSTO: 300},
    {SEQUENCIA: 4, NUMERO: 1004, TITULO: 'Inspeção de vibração', SITUACAO: 'Em planejamento', RESPONSAVEL: 'Carla Reis', CUSTO: 90},
    {SEQUENCIA: 5, NUMERO: 1005, TITULO: 'Troca de correia', SITUACAO: 'Fechada', RESPONSAVEL: 'Bruno Sá', CUSTO: 75.9},
    {SEQUENCIA: 6, NUMERO: 1006, TITULO: 'Calibração de sensor', SITUACAO: 'Cancelada', RESPONSAVEL: 'Carla Reis', CUSTO: null}
];

export default {
    id: 'sk-data-grid',
    nome: 'SkDataGrid',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Grade de leitura com resize, ordenação, filtro, edição inline e totais.',

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'overflow:auto'});

        let selecionadas = [];

        const grade = new SkDataGrid({
            colunas: COLUNAS,
            linhas: LINHAS,
            chaveArmazenamento: 'docs-sk-data-grid',
            onSelecionarLinha: (linha) => log.log('onSelecionarLinha(' + (linha ? '#' + linha.NUMERO : 'null') + ')'),
            onAbrirLinha: (linha) => log.log('onAbrirLinha(#' + linha.NUMERO + ')'),
            onOrdenar: (o) => log.log('onOrdenar(' + JSON.stringify(o) + ')'),
            onFiltrar: (cod, estado) => log.log('onFiltrar("' + cod + '", ' + (estado ? '…' : 'null') + ')'),
            onConfigurar: () => log.log('onConfigurar()'),
            onAlterarSelecaoMultipla: (chaves) => {
                selecionadas = chaves;
                grade.options.linhasSelecionadasChaves = chaves;
                log.log('onAlterarSelecaoMultipla([' + chaves.join(', ') + '])');
            },
            onEditarCelula: (linha, cod, valor) =>
                log.log('onEditarCelula(#' + linha.NUMERO + ', "' + cod + '", ' + valor + ')'),
            onReordenarColuna: (ordem) => log.log('onReordenarColuna([' + ordem.join(', ') + '])')
        });
        this._grade = grade;

        const knobs = controles([
            {chave: 'simples', rotulo: 'simples', tipo: 'bool', valor: false},
            {chave: 'selecaoMultipla', rotulo: 'selecaoMultipla', tipo: 'bool', valor: false},
            {chave: 'totais', rotulo: 'totais', tipo: 'bool', valor: false},
            {chave: 'acoesLinha', rotulo: 'acoesLinha', tipo: 'bool', valor: false},
            {chave: 'editavel', rotulo: 'coluna Custo editável', tipo: 'bool', valor: false},
            {chave: 'reordenavelColunas', rotulo: 'reordenavelColunas', tipo: 'bool', valor: false}
        ], (v) => aplicar(v));

        function aplicar(v) {
            grade.options.simples = v.simples;
            grade.options.selecaoMultipla = v.selecaoMultipla;
            grade.options.linhasSelecionadasChaves = selecionadas;
            grade.options.reordenavelColunas = v.reordenavelColunas;

            grade.options.colunas = COLUNAS.map((c) =>
                c.codCampo === 'CUSTO' ? {...c, editavel: v.editavel, formatar: v.editavel ? undefined : c.formatar} : c
            );

            grade.options.totais = v.totais
                ? (linhas) => ({
                    TITULO: linhas.length + ' registro(s)',
                    CUSTO: 'R$ ' + linhas.reduce((s, l) => s + (l.CUSTO || 0), 0).toFixed(2).replace('.', ',')
                })
                : null;

            grade.options.acoesLinha = v.acoesLinha
                ? (linha) => [
                    {icone: 'copy', titulo: 'Duplicar', onClick: (l) => log.log('ação duplicar #' + l.NUMERO)},
                    {icone: 'trash-2', titulo: 'Excluir', variante: 'perigo',
                        onClick: (l) => log.log('ação excluir #' + l.NUMERO)}
                ]
                : null;

            grade.mount(alvo);
        }

        const btnLimparFiltros = h('button.doc-chip', {type: 'button', texto: 'limpar filtros'});
        btnLimparFiltros.addEventListener('click', () => {
            grade.filtros = {};
            grade.mount(alvo);
            log.log('filtros limpos');
        });

        const btnLarguras = h('button.doc-chip', {type: 'button', texto: 'esquecer larguras'});
        btnLarguras.addEventListener('click', () => {
            localStorage.removeItem('sk-data-grid-col-widths-docs-sk-data-grid');
            grade._larguras = {};
            grade._largurasCarregadas = false;
            grade.mount(alvo);
            log.log('larguras restauradas');
        });

        queueMicrotask(() => aplicar(knobs.valores));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'SkDataGrid',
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
                    titulo: 'SkDataGrid',
                    conteudo: alvo,
                    acoes: [btnLimparFiltros, btnLarguras],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkDataGrid} from '@sk-ui/core';

const grade = new SkDataGrid({
    colunas: [
        {codCampo: 'NUMERO', label: 'Número', ordem: 1, larguraPadrao: 100},
        {codCampo: 'CUSTO', label: 'Custo', ordem: 2,
         formatar: (l) => 'R$ ' + l.CUSTO.toFixed(2)}
    ],
    linhas: await api.listar(),
    chaveArmazenamento: 'listagem-os',   // persiste a largura das colunas
    onSelecionarLinha: (linha) => setSelecionada(linha),
    onAbrirLinha: (linha) => abrirFormulario(linha)
});

grade.mount(document.getElementById('grade'));

// Sem binding reativo: altere .options e monte de novo.
grade.options.linhas = await api.listar();
grade.mount(el);
`},
                        {rotulo: 'com toolbar', codigo: `
// O conjunto que as telas de listagem realmente usam:
new SkGridToolbar({
    titulo: 'Ordens de Serviço',
    pesquisa: {onChange: (t) => filtrar(t)},
    add: () => novo(),
    config: () => configColunas.open({carregar, salvar})
}).mount(topo);

new SkDataGrid({
    colunas, linhas,
    selecaoMultipla: true,
    linhasSelecionadasChaves: marcadas,
    onAlterarSelecaoMultipla: setMarcadas,
    onConfigurar: () => configColunas.open({carregar, salvar}),
    totais: (filtradas) => ({CUSTO: somar(filtradas)})
}).mount(corpo);
`},
                        {rotulo: 'ações por linha', codigo: `
new SkDataGrid({
    colunas, linhas,
    acoesLinha: (linha) => [
        {icone: 'copy', titulo: 'Duplicar', onClick: (l) => duplicar(l)},
        {icone: 'trash-2', titulo: 'Excluir', variante: 'perigo',
         onClick: (l) => excluir(l)}
    ]
});
// Clique na ação para a propagação: não seleciona nem abre a linha.
`}
                    ]
                })
            ),

            secao('Filtro por coluna',
                p('O funil abre o <a href="#/sk-filtro-coluna">SkFiltroColuna</a>. A grade filtra sozinha, client-side; '
                    + '<code>onFiltrar</code> é só notificação.'),
                sub('Como a comparação funciona'),
                lista([
                    '<strong>Numérica</strong> quando os dois lados parseiam como número — vírgula é aceita como separador decimal.',
                    '<strong>Textual</strong> caso contrário, sobre o valor <em>já formatado</em>: o mesmo texto que a célula mostra.',
                    '<strong>Grandeza</strong> (<code>maior</code>, <code>menor</code>…) exige os dois lados numéricos; sobre texto, nada passa.',
                    '<code>vazio</code> e <code>nao_vazio</code> ignoram o campo de valor.',
                    '<strong>Lista de valores</strong> compara o valor BRUTO, e se combina com a condição por E lógico.'
                ]),
                nota('A lista de valores do funil é calculada <strong>ignorando o filtro da própria coluna</strong>, mas '
                    + 'respeitando o das outras — exatamente como o autofiltro do Excel. Sem isso, filtrar uma coluna '
                    + 'esvaziaria a própria lista dela e não haveria como trocar de valor.')
            ),

            secao('Largura de coluna',
                p('A largura arrastada é persistida em <code>localStorage</code> sob <code>chaveArmazenamento</code> — '
                    + 'por navegador, não por usuário. Sem essa opção, o resize fica só em memória.'),
                nota('O estilo inline aplica <code>width</code> e <code>min-width</code>, mas <strong>nunca <code>max-width</code></strong>. '
                    + 'Com max-width travado igual à width, a tabela ficava presa na soma das colunas e sobrava um vazio à '
                    + 'direita sempre que o container ficasse mais largo — ao esconder a sidebar, por exemplo. '
                    + 'Sem max-width a coluna cresce para preencher.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkDataGrid(options?)', retorno: 'SkDataGrid', desc: 'As options ficam em <code>grade.options</code>; o estado de filtro, em <code>grade.filtros</code>.'},
                    {nome: 'grade.mount(containerEl)', desc: 'Renderiza. Sem binding reativo: chame de novo depois de alterar <code>.options</code>.'},
                    {nome: 'grade.destruir()', desc: 'Solta os listeners e fecha o popover de filtro.'}
                ]),
                sub('Dados'),
                tabelaApi([
                    {nome: 'colunas', tipo: 'SkDataGridColuna[]', padrao: '[]', desc: '<code>{codCampo, label, ordem, visivel, editavel, ordenavel, larguraPadrao, formatar, html}</code>.'},
                    {nome: 'linhas', tipo: 'Object[]', padrao: '[]', desc: 'Cada linha é um objeto com as chaves dos <code>codCampo</code>.'},
                    {nome: 'chaveLinha', tipo: '(linha) =&gt; string|number', padrao: 'linha.SEQUENCIA', desc: 'Identidade da linha.'},
                    {nome: 'vazio', tipo: 'string', padrao: "'Nenhum registro'", desc: 'Texto do estado vazio.'},
                    {nome: 'totais', tipo: 'Object | (linhas) =&gt; Object', padrao: '—', desc: 'Liga o <code>&lt;tfoot&gt;</code>. Como função, recebe as linhas <strong>já filtradas</strong>.'}
                ]),
                sub('Modos'),
                tabelaApi([
                    {nome: 'simples', tipo: 'boolean', padrao: 'false', desc: 'Visual "catálogo": linhas mais altas e limpas. Controla <strong>só o visual</strong>.'},
                    {nome: 'redimensionavel', tipo: 'boolean', padrao: '!simples', desc: 'Resize de coluna, independente de <code>simples</code>.'},
                    {nome: 'filtravel', tipo: 'boolean', padrao: '!simples', desc: 'Funil de filtro, independente de <code>simples</code>.'},
                    {nome: 'ordenavel', tipo: 'boolean', padrao: 'true', desc: 'Clique de ordenar em todas as colunas. <code>coluna.ordenavel: false</code> desliga só uma.'},
                    {nome: 'reordenavelColunas', tipo: 'boolean', padrao: 'false', desc: 'Arrastar o <code>&lt;th&gt;</code>. Exige <code>onReordenarColuna</code>.'},
                    {nome: 'selecaoMultipla', tipo: 'boolean', padrao: 'false', desc: 'Liga a coluna de checkbox e o "selecionar todas".'},
                    {nome: 'chaveArmazenamento', tipo: 'string', padrao: '—', desc: 'Sem isso, o resize não sobrevive ao reload.'}
                ]),
                sub('Callbacks'),
                tabelaApi([
                    {nome: 'onSelecionarLinha', tipo: '(linha | null) =&gt; void', padrao: '—', desc: 'Clique simples. <code>null</code> quando desselecionou.'},
                    {nome: 'onAbrirLinha', tipo: '(linha) =&gt; void', padrao: '—', desc: 'Duplo clique. O clique simples já selecionou antes.'},
                    {nome: 'onEditarCelula', tipo: '(linha, codCampo, valor) =&gt; void', padrao: '—', desc: 'Commit da edição inline; campo vazio vira <code>null</code>.'},
                    {nome: 'onOrdenar', tipo: '({codCampo, direcao} | null) =&gt; void', padrao: '—', desc: 'Só aviso — a grade já ordenou.'},
                    {nome: 'onFiltrar', tipo: '(codCampo, estado | null) =&gt; void', padrao: '—', desc: 'Só aviso — a grade já filtrou.'},
                    {nome: 'onConfigurar', tipo: '() =&gt; void', padrao: '—', desc: 'A engrenagem do cabeçalho só aparece com isto (e sem <code>simples</code>).'},
                    {nome: 'onAlterarSelecaoMultipla', tipo: '(chaves) =&gt; void', padrao: '—', desc: 'A grade <strong>não</strong> guarda esse estado: devolva em <code>linhasSelecionadasChaves</code>.'},
                    {nome: 'onReordenarColuna', tipo: '(novaOrdem) =&gt; void', padrao: '—', desc: 'A grade calcula e avisa; não persiste nem se redesenha.'},
                    {nome: 'acoesLinha', tipo: '(linha) =&gt; Acao[]', padrao: '—', desc: 'Coluna extra de botões-ícone. <code>variante: "perigo"</code> pinta de vermelho.'}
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
                nota('<strong>Mudança de contrato:</strong> o retorno de <code>coluna.formatar()</code> agora é tratado como '
                    + 'TEXTO e escapado. Na origem ia cru no <code>innerHTML</code>. Se uma tela precisava devolver markup '
                    + 'dali (badge, ícone), use <code>coluna.html: true</code> — explícito e auditável, em vez do default '
                    + 'para toda coluna.', {tipo: 'aviso'})
            )
        );
    },

    destruir() {
        if (this._grade) {
            this._grade.destruir();
            this._grade = null;
        }
    }
};
