import {SkCamposDinamicos, SkSearchModal, campoDescricaoPadrao} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista, codigo
} from '../ui.js';

const EQUIPAMENTOS = [
    {codigo: 101, descricao: 'Prensa hidráulica 200t'},
    {codigo: 102, descricao: 'Esteira transportadora'},
    {codigo: 103, descricao: 'Envasadora rotativa'}
];

/** Como o dicionário de dados entregaria: grupos × campos. */
const GRUPOS = [
    {
        titulo: 'Identificação',
        campos: [
            {nomeCampo: 'NUMOS', rotulo: 'Número', tipo: 'INTEIRO', somenteLeitura: true},
            {nomeCampo: 'TITULO', rotulo: 'Título', obrigatorio: true},
            {nomeCampo: 'PRIORIDADE', rotulo: 'Prioridade', tipo: 'LISTA', opcoesCombo: [
                {valor: 'A', descricao: 'Alta'},
                {valor: 'M', descricao: 'Média'},
                {valor: 'B', descricao: 'Baixa'}
            ]}
        ]
    },
    {
        titulo: 'Prazos e custo',
        campos: [
            {nomeCampo: 'DTABERTURA', rotulo: 'Abertura', tipo: 'DATA'},
            {nomeCampo: 'DTPREVISTA', rotulo: 'Prevista para', tipo: 'DATA_HORA'},
            {nomeCampo: 'HRINICIO', rotulo: 'Hora de início', tipo: 'HORA'},
            {nomeCampo: 'CUSTO', rotulo: 'Custo estimado', tipo: 'DECIMAL'}
        ]
    },
    {
        titulo: 'Vínculos',
        campos: [
            {nomeCampo: 'CODMAP', rotulo: 'Equipamento', tipo: 'PESQUISA'},
            {nomeCampo: 'CODPLN', rotulo: 'Plano', tipo: 'PESQUISA'}
        ]
    },
    {
        campos: [
            {nomeCampo: 'OBS', rotulo: 'Observação', tipo: 'CLOB'}
        ]
    }
];

export default {
    id: 'sk-campos-dinamicos',
    nome: 'SkCamposDinamicos',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Monta grupos de campos a partir de configuração — um widget por tipo.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        const modal = new SkSearchModal();
        this._modal = modal;

        // MUTADO no lugar: é o contrato do componente.
        const dados = {
            NUMOS: '',
            TITULO: 'Troca de rolamento',
            PRIORIDADE: 'A',
            DTABERTURA: '2026-11-24T08:08:42',
            CUSTO: '150.5',
            CODMAP: '101',
            DESCRMAP: 'Prensa hidráulica 200t'
        };

        const campos = new SkCamposDinamicos({
            grupos: GRUPOS,
            dados,
            camposComLupa: ['CODMAP'],
            placeholders: {NUMOS: 'Gerado automaticamente ao salvar'},
            onCampoAlterado: (nome, valor) =>
                log.log('onCampoAlterado("' + nome + '", ' + JSON.stringify(valor) + ')'),
            aoAbrirLupa: (nome) => {
                log.log('aoAbrirLupa("' + nome + '")');
                modal.open({
                    titulo: 'Pesquisa: Equipamento',
                    dados: EQUIPAMENTOS.map((e) => ({cod: e.codigo, desc: e.descricao})),
                    onSelecionar: ({cod, desc}) => {
                        dados[nome] = String(cod);
                        dados[campoDescricaoPadrao(nome)] = desc;
                        log.log('→ escolheu ' + cod + ' — ' + desc);
                        campos.mount(alvo);
                    }
                });
            }
        });
        this._campos = campos;

        const knobs = controles([
            {chave: 'comHora', rotulo: 'camposComHora: DTABERTURA', tipo: 'bool', valor: false},
            {chave: 'lupaPlano', rotulo: 'lupa também em CODPLN', tipo: 'bool', valor: false}
        ], (v) => {
            campos.options.camposComHora = v.comHora ? ['DTABERTURA'] : [];
            campos.options.camposComLupa = v.lupaPlano ? ['CODMAP', 'CODPLN'] : ['CODMAP'];
            campos.mount(alvo);
        });

        const btnValores = h('button.doc-chip', {type: 'button', texto: 'valores()'});
        btnValores.addEventListener('click', () => log.log('valores() → ' + JSON.stringify(campos.valores())));

        const btnDados = h('button.doc-chip', {type: 'button', texto: 'dados (objeto mutado)'});
        btnDados.addEventListener('click', () => log.log('dados → ' + JSON.stringify(dados)));

        campos.mount(alvo);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'SkCamposDinamicos',
                lead: 'Recebe uma configuração de grupos × campos — normalmente vinda do dicionário de dados — e monta '
                    + 'o widget certo para cada tipo, já ligado ao calendário e ao select estilizado.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #3 resolvida', 'ok'),
                    badge('8 tipos de campo'),
                    badge('219 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Altere um campo e veja o console: o objeto <code>dados</code> é mutado no lugar. '
                    + 'Clique na lupa de <strong>Equipamento</strong> — a de <strong>Plano</strong> está desabilitada '
                    + 'de propósito, com o tooltip explicando.'),
                demo({
                    titulo: 'SkCamposDinamicos',
                    xadrez: true,
                    conteudo: alvo,
                    acoes: [btnValores, btnDados],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkCamposDinamicos} from '@sk-ui/core';

const dados = await api.carregarCabecalho(id);

const campos = new SkCamposDinamicos({
    grupos: await api.renderizarTela('MMS_ORDEMSERVICO'),
    dados,                                 // mutado no lugar
    camposComLupa: ['CODMAP'],             // quem tem busca de verdade
    camposComHora: ['DTABERTURA'],         // DATA que na prática guarda hora
    placeholders: {NUMOS: 'Gerado ao salvar'},
    onCampoAlterado: (nome, valor) => marcarSujo(),
    aoAbrirLupa: (nome) => abrirPesquisa(nome)
});

campos.mount(document.getElementById('cabecalho'));

campos.valores();    // lê o DOM agora, inclusive o não commitado
`},
                        {rotulo: 'funções puras', codigo: `
// Quem já monta o HTML por fora continua podendo:
import {montarCamposDinamicos, wireCamposDinamicos} from '@sk-ui/core';

container.innerHTML =
    '<form class="meu-form">' + montarCamposDinamicos(grupos, dados, opts) + '</form>';

wireCamposDinamicos(container, dados, {onCampoAlterado, aoAbrirLupa});
`}
                    ]
                })
            ),

            secao('Tipos de campo',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'tipo'}),
                            h('th', {texto: 'widget'}),
                            h('th', {texto: 'observação'})
                        )),
                        h('tbody', ...[
                            ['(default)', 'input de texto', '—'],
                            ['INTEIRO', 'input[type=number]', 'sem <code>step</code>'],
                            ['FLOAT / DECIMAL', 'input[type=number]', '<code>step="0.01"</code>'],
                            ['LISTA', 'select, via <a href="#/sk-custom-select">SkCustomSelect</a>', '"Selecione..." na frente'],
                            ['DATA', 'campo + calendário', '<a href="#/sk-date-picker">SkDatePicker</a> ligado pelo próprio componente'],
                            ['DATA_HORA', 'idem, com hora', '—'],
                            ['HORA', 'idem, só hora', 'não passa pela formatação de data'],
                            ['CLOB / CAIXA_TEXTO', 'textarea', 'altura própria, redimensionável'],
                            ['PESQUISA', 'lupa + código + descrição', 'ou <code>campo.pesquisa: true</code>']
                        ].map(([t, w, o]) => h('tr',
                            h('td.doc-tabela-nome', {texto: t}),
                            h('td', {html: w}),
                            h('td', {html: o})
                        )))
                    )
                ),
                nota('O calendário é ligado pelo <strong>próprio componente</strong>. Na origem o HTML saía com '
                    + '<code>.input-cal-wrap</code> e <code>.btn-cal</code>, mas quem precisava lembrar de instanciar '
                    + 'o <code>SkDatePicker</code> era a tela.')
            ),

            secao('Campo de pesquisa',
                p('A lupa só fica <strong>funcional</strong> para os campos que o consumidor declarou em '
                    + '<code>camposComLupa</code>. O componente não sabe de endpoint nenhum: ele decide se desenha o '
                    + 'botão habilitado e dispara o callback.'),
                lista([
                    'Campo fora da lista mantém o botão <strong>visível mas desabilitado</strong>, com tooltip — em vez de sumir e deixar o usuário sem saber que ali havia uma busca.',
                    'O campo continua aceitando digitar o código direto.',
                    '<code>somenteLeitura</code> desabilita a lupa mesmo estando na lista.'
                ]),
                sub('De onde vem a descrição'),
                p('Um campo <code>COD&lt;X&gt;</code> tem a descrição enriquecida em <code>DESCR&lt;X&gt;</code> — '
                    + 'é a convenção do dicionário.'),
                codigo(`
import {campoDescricaoPadrao} from '@sk-ui/core';

campoDescricaoPadrao('CODMAP');    // 'DESCRMAP'
campoDescricaoPadrao('CODPLN');    // 'DESCRPLN'
campoDescricaoPadrao('TITULO');    // null — não é campo de código

// Fora da convenção, declare:
new SkCamposDinamicos({
    descricaoPorCampo: {XPTO: 'NOME_DO_XPTO'}
    // ou: descricaoPorCampo: (nome) => meuMapa[nome]
});
`),
                nota('Na origem isso era um mapa FIXO no JS — <code>CODMAP→DESCRMAP</code>, <code>CODCHECK→DESCRCHECK</code>, '
                    + '<code>CODPLN→DESCRPLN</code>, <code>CODUSUTEC→…</code>, <code>CODPARCTERC→…</code> — cinco '
                    + 'entradas, todas seguindo exatamente a mesma regra. Era vocabulário da tela de Ordem de Serviço '
                    + 'dentro de um componente genérico.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkCamposDinamicos(options?)', retorno: 'SkCamposDinamicos', desc: '—'},
                    {nome: 'campos.mount(containerEl)', desc: 'Renderiza e aplica SkCustomSelect e SkDatePicker.'},
                    {nome: 'campos.valores()', retorno: 'Object', desc: 'Lê o DOM agora — inclusive digitação ainda não commitada por <code>change</code>.'},
                    {nome: 'campos.destruir()', desc: 'Solta listeners e o date picker.'},
                    {nome: 'montarCamposDinamicos(grupos, dados, opts?)', retorno: 'string', desc: 'Função pura, exportada do core.'},
                    {nome: 'montarCampoDinamico(campo, dados, opts?)', retorno: 'string', desc: 'Um campo só.'},
                    {nome: 'campoDescricaoPadrao(nome)', retorno: 'string | null', desc: 'A convenção <code>COD&lt;X&gt;</code> → <code>DESCR&lt;X&gt;</code>.'},
                    {nome: 'formatarDataExibicao(valor, comHora?)', retorno: 'string', desc: 'Aceita qualquer coisa que <code>new Date()</code> entenda.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'grupos', tipo: 'Array&lt;{titulo?, campos}&gt;', padrao: '[]', desc: 'Grupo sem título não renderiza o cabeçalho.'},
                    {nome: 'dados', tipo: 'Object', padrao: '—', desc: '<strong>Mutado no lugar</strong> a cada alteração.'},
                    {nome: 'camposComLupa', tipo: 'string[]', padrao: '[]', desc: 'Campos PESQUISA com busca de verdade.'},
                    {nome: 'camposComHora', tipo: 'string[]', padrao: '[]', desc: 'Campos DATA que exibem hora mesmo assim.'},
                    {nome: 'descricaoPorCampo', tipo: 'Object | (nome) =&gt; string|null', padrao: 'convenção COD→DESCR', desc: '—'},
                    {nome: 'placeholders', tipo: 'Record&lt;string, string&gt;', padrao: '{}', desc: 'Por nome de campo.'},
                    {nome: 'prefixoId', tipo: 'string', padrao: "'sk-campo-'", desc: 'Prefixo do id dos campos de data.'},
                    {nome: 'vazio', tipo: 'string', padrao: "'Nenhum campo configurado nesta aba.'", desc: '—'},
                    {nome: 'onCampoAlterado', tipo: '(nome, valor) =&gt; void', padrao: '—', desc: 'No <code>change</code>. Campo somente-leitura não dispara.'},
                    {nome: 'aoAbrirLupa', tipo: '(nome) =&gt; void', padrao: '—', desc: 'Só em lupa habilitada.'}
                ]),
                sub('campo'),
                tabelaApi([
                    {nome: 'nomeCampo', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Chave no objeto de dados.'},
                    {nome: 'rotulo', tipo: 'string', padrao: 'nomeCampo', desc: 'Aceita também <code>descricao</code> ou <code>label</code>.'},
                    {nome: 'tipo', tipo: 'string', padrao: 'texto', desc: 'Aceita também <code>dataType</code>, que é o nome no dicionário.'},
                    {nome: 'obrigatorio', tipo: 'boolean', padrao: 'false', desc: 'Só marca o rótulo com <code>*</code> — <strong>não valida</strong>.'},
                    {nome: 'somenteLeitura', tipo: 'boolean', padrao: 'false', desc: '<code>readonly</code> ou <code>disabled</code>, conforme o widget.'},
                    {nome: 'opcoesCombo', tipo: 'Array&lt;{valor, descricao}&gt;', padrao: '[]', desc: 'Para LISTA. Aceita também <code>{value, label}</code>.'}
                ])
            ),

            secao('Notas de porte',
                p('<strong>Amarra #3, a última.</strong> Este componente não tinha CSS nenhum: as sete classes que o JS '
                    + 'usava (<code>.campo-grupo</code>, <code>.campo-widget</code>, <code>.mms-lookup-cod-lupa</code>…) '
                    + 'eram definidas no CSS de cada <em>tela</em>. Agora vêm no pacote.'),
                nota('<strong>Segurança:</strong> o conteúdo do <code>&lt;textarea&gt;</code> passava pela função de '
                    + '<em>atributo</em>, que não escapava <code>&lt;</code> — um <code>&lt;/textarea&gt;</code> no '
                    + 'valor fechava a tag e derramava o resto como markup.', {tipo: 'aviso'}),
                p('O id do campo de data era <code>\'os_data_\' + nome</code> — "os" de Ordem de Serviço, fixo dentro de '
                    + 'um componente genérico. Virou <code>options.prefixoId</code>.'),
                p('E de objeto de funções soltas (<code>montar()</code> + <code>wire()</code>) para classe com '
                    + '<code>options</code> + <code>mount(el)</code>, igual aos demais — mas as funções puras seguem '
                    + 'exportadas para quem já monta o HTML por fora.')
            )
        );
    },

    destruir() {
        if (this._campos) {
            this._campos.destruir();
            this._campos = null;
        }
        if (this._modal) {
            this._modal.destruir();
            this._modal = null;
        }
    }
};
