import {SkGridToolbar} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const MENU_ITENS = [
    {id: 1, descricao: 'Encerrar selecionadas'},
    {id: 2, descricao: 'Gerar relatório'},
    {id: 'exportar', descricao: 'Exportar para Excel'}
];

export default {
    id: 'sk-grid-toolbar',
    nome: 'SkGridToolbar',
    grupo: 'Toolbars',
    status: 'portado',
    resumo: 'Barra de ações de listagem, com pesquisa e menu "Ações".',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        let menuAberto = false;

        const toolbar = new SkGridToolbar({});
        this._toolbar = toolbar;

        const cb = (nome) => () => log.log(nome + '()');

        const knobs = controles([
            {chave: 'pesquisa', rotulo: 'pesquisa', tipo: 'bool', valor: true},
            {chave: 'add', rotulo: 'add', tipo: 'bool', valor: true},
            {chave: 'save', rotulo: 'save', tipo: 'bool', valor: true},
            {chave: 'delete', rotulo: 'delete', tipo: 'bool', valor: true},
            {chave: 'refresh', rotulo: 'refresh', tipo: 'bool', valor: true},
            {chave: 'config', rotulo: 'config', tipo: 'bool', valor: false},
            {chave: 'duplicate', rotulo: 'duplicate', tipo: 'bool', valor: false},
            {chave: 'imprimir', rotulo: 'imprimir', tipo: 'bool', valor: false},
            {chave: 'planoManutencao', rotulo: 'planoManutencao', tipo: 'bool', valor: false},
            {chave: 'actions', rotulo: 'actions (menu)', tipo: 'bool', valor: true}
        ], (v) => aplicar(v));

        function aplicar(v) {
            const o = {
                titulo: 'Ordens de Serviço',
                subtitulo: 'Listagem e manutenção',
                menuAberto,
                menuItens: MENU_ITENS,
                onMenuItemClick: (item) => {
                    log.log('onMenuItemClick(' + JSON.stringify(item) + ')');
                    menuAberto = false;
                    aplicar(knobs.valores);
                }
            };

            ['add', 'save', 'delete', 'refresh', 'config', 'duplicate', 'imprimir', 'planoManutencao']
                .forEach((nome) => { o[nome] = v[nome] ? cb(nome) : null; });

            if (v.actions) {
                o.actions = () => {
                    menuAberto = !menuAberto;
                    log.log('actions() → menuAberto = ' + menuAberto);
                    aplicar(knobs.valores);
                };
            }

            if (v.pesquisa) {
                o.pesquisa = {
                    placeholder: 'Pesquisar OS...',
                    onChange: (termo) => log.log('pesquisa.onChange("' + termo + '")'),
                    onLimpar: () => log.log('pesquisa.onLimpar()')
                };
            }

            toolbar.options = o;
            toolbar.mount(alvo);
        }

        aplicar(knobs.valores);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Toolbars',
                titulo: 'SkGridToolbar',
                lead: '<strong>Cada botão só renderiza se a callback for passada.</strong> É o padrão de API que evita um '
                    + 'parâmetro <code>mostrarBotaoX</code> por botão: a tela declara o que sabe fazer, e a barra se monta em volta disso.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('gating por callback', 'info'),
                    badge('menu compartilhado com SkFormToolbar'),
                    badge('204 + 255 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Desligue uma callback e o botão correspondente some da barra. Digite na pesquisa: o '
                    + '<code>onChange</code> é debounced em 200 ms.'),
                demo({
                    titulo: 'SkGridToolbar',
                    conteudo: alvo,
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkGridToolbar} from '@sk-ui/core';

const toolbar = new SkGridToolbar({
    titulo: 'Ordens de Serviço',
    subtitulo: 'Listagem e manutenção',
    pesquisa: {
        placeholder: 'Pesquisar OS...',
        onChange: (termo) => filtrar(termo),   // debounce de 200 ms
        onLimpar: () => filtrar('')
    },
    add: () => novo(),
    save: () => salvar(),
    refresh: () => recarregar()
    // delete, duplicate, config, imprimir, planoManutencao, actions…
    // cada um só aparece se a callback existir
});

toolbar.mount(document.getElementById('toolbar'));
`},
                        {rotulo: 'menu de ações', codigo: `
// O menu é controlado pelo host: actions() alterna, menuAberto desenha.
let aberto = false;

const toolbar = new SkGridToolbar({
    titulo: 'Ordens de Serviço',
    menuItens: await api.botoesAcao(),
    menuAberto: aberto,
    actions: () => { aberto = !aberto; toolbar.options.menuAberto = aberto; toolbar.mount(el); },
    onMenuItemClick: (item) => executar(item.id)
});
`}
                    ]
                })
            ),

            secao('Pesquisa',
                lista([
                    '<code>onChange</code> é <strong>debounced</strong>; o padrão é 200 ms, configurável por <code>pesquisa.debounceMs</code>.',
                    '<strong>Escape</strong> no campo limpa.',
                    'O "x" de limpar some sozinho quando o campo está vazio — por <code>:placeholder-shown</code>, sem JS.',
                    'Limpar <strong>cancela o debounce pendente</strong>: não dispara um <code>onChange</code> atrasado depois de já ter limpado.',
                    'Sem <code>onLimpar</code>, limpar chama <code>onChange(\'\')</code>.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkGridToolbar(options?)', retorno: 'SkGridToolbar', desc: '—'},
                    {nome: 'toolbar.mount(containerEl)', desc: 'Renderiza; os eventos ficam no container, ligados uma vez.'},
                    {nome: 'toolbar.destruir()', desc: 'Solta os listeners e cancela o debounce pendente.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'titulo', tipo: 'string', padrao: '—', desc: 'Omitido, não renderiza o elemento.'},
                    {nome: 'subtitulo', tipo: 'string', padrao: '—', desc: 'Idem.'},
                    {nome: 'pesquisa', tipo: '{valor, placeholder, debounceMs, onChange, onLimpar}', padrao: '—', desc: 'Sem isto, o campo não aparece.'},
                    {nome: 'menuItens', tipo: 'Array&lt;{id, descricao}&gt;', padrao: '[]', desc: 'Lista do menu "Ações". Vazia mostra o estado vazio.'},
                    {nome: 'menuAberto', tipo: 'boolean', padrao: 'false', desc: 'O host controla; o componente só desenha.'},
                    {nome: 'onMenuItemClick', tipo: '(item) =&gt; void', padrao: '—', desc: 'Recebe o item inteiro, com o <code>id</code> cru.'}
                ]),
                sub('Botões — cada um gera o próprio ícone'),
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'callback'}),
                            h('th', {texto: 'ícone'}),
                            h('th', {texto: 'tooltip'}),
                            h('th', {texto: 'destaque'})
                        )),
                        h('tbody', ...[
                            ['add', 'plus', 'Adicionar', 'escuro'],
                            ['imprimir', 'printer', 'Imprimir', '—'],
                            ['delete', 'trash-2', 'Excluir', 'perigo no hover'],
                            ['duplicate', 'copy', 'Duplicar', '—'],
                            ['refresh', 'refresh-cw', 'Atualizar', '—'],
                            ['config', 'settings', 'Configuração da Tela', '—'],
                            ['planoManutencao', 'clipboard-list', 'Plano de Manutenção', '—'],
                            ['actions', 'more-vertical', 'Ações', 'abre o menu'],
                            ['save', '—', '—', 'botão de texto "Salvar"']
                        ].map(([c, i, t, d]) => h('tr',
                            h('td.doc-tabela-nome', {texto: c}),
                            h('td.doc-tabela-tipo', {texto: i}),
                            h('td', {texto: t}),
                            h('td', {texto: d})
                        )))
                    )
                ),
                nota('A ordem do cluster é fixa e veio da tela de referência: <strong>imprimir antes de excluir</strong>.')
            ),

            secao('Notas de porte',
                nota('<strong>Mudança de comportamento, deliberada.</strong> Na origem só <code>imprimir</code>, '
                    + '<code>duplicate</code> e <code>planoManutencao</code> eram condicionais; <code>add</code>, '
                    + '<code>delete</code>, <code>refresh</code>, <code>config</code>, <code>actions</code> e '
                    + '<code>save</code> renderizavam <strong>sempre</strong> e, sem callback, caíam num '
                    + '<code>console.log(\'ação sem callback\')</code> a cada clique — um botão visível que não faz nada. '
                    + 'O cabeçalho do arquivo de origem já descrevia o gating como a regra; agora o código confere.',
                    {tipo: 'aviso'}),
                p('O botão-ícone e o menu suspenso foram para um arquivo compartilhado com o '
                    + '<a href="#/sk-form-toolbar">SkFormToolbar</a>, como pede a onda 3 do plano. Na origem, o menu '
                    + 'daquele componente só ficava estilizado se a tela também carregasse o CSS <em>deste</em> — '
                    + 'uma dependência entre componentes que não estava declarada em lugar nenhum.'),
                p('O "Salvar" também não depende mais de <code>.sc-btn.sc-btn-dark</code>, que vinha do CSS do '
                    + '<a href="#/sk-screen-config-modal">SkScreenConfigModal</a>.')
            )
        );
    },

    destruir() {
        if (this._toolbar) {
            this._toolbar.destruir();
            this._toolbar = null;
        }
    }
};
