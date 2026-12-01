import {GridToolbar} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const MENU_ITENS = [
    {id: 1, label: 'Encerrar selecionadas'},
    {id: 2, label: 'Gerar relatório'},
    {id: 'exportar', label: 'Exportar para Excel'}
];

export default {
    id: 'grid-toolbar',
    nome: 'GridToolbar',
    grupo: 'Toolbars',
    status: 'portado',
    resumo: 'Barra de ações de listagem, com pesquisa e menu "Ações".',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        let menuOpen = false;

        const toolbar = new GridToolbar({});
        this._toolbar = toolbar;

        const cb = (nome) => () => log.log(nome + '()');

        const knobs = controles([
            {chave: 'search', rotulo: 'search', tipo: 'bool', valor: true},
            {chave: 'add', rotulo: 'add', tipo: 'bool', valor: true},
            {chave: 'save', rotulo: 'save', tipo: 'bool', valor: true},
            {chave: 'delete', rotulo: 'delete', tipo: 'bool', valor: true},
            {chave: 'refresh', rotulo: 'refresh', tipo: 'bool', valor: true},
            {chave: 'config', rotulo: 'config', tipo: 'bool', valor: false},
            {chave: 'duplicate', rotulo: 'duplicate', tipo: 'bool', valor: false},
            {chave: 'print', rotulo: 'print', tipo: 'bool', valor: false},
            {chave: 'extraButtons', rotulo: 'extraButtons', tipo: 'bool', valor: false},
            {chave: 'toggleMenu', rotulo: 'toggleMenu (menu)', tipo: 'bool', valor: true}
        ], (v) => aplicar(v));

        function aplicar(v) {
            const o = {
                title: 'Ordens de Serviço',
                subtitle: 'Listagem e manutenção',
                menuOpen,
                menuItems: MENU_ITENS,
                onMenuItemClick: (item) => {
                    log.log('onMenuItemClick(' + JSON.stringify(item) + ')');
                    menuOpen = false;
                    aplicar(knobs.valores);
                }
            };

            ['add', 'save', 'delete', 'refresh', 'config', 'duplicate', 'print']
                .forEach((nome) => { o[nome] = v[nome] ? cb(nome) : null; });

            if (v.extraButtons) {
                o.extraButtons = [
                    {icon: 'clipboard-list', title: 'Plano de Manutenção', onClick: () => log.log('extraButtons[0].onClick()')}
                ];
            }

            if (v.toggleMenu) {
                o.toggleMenu = () => {
                    menuOpen = !menuOpen;
                    log.log('toggleMenu() → menuOpen = ' + menuOpen);
                    aplicar(knobs.valores);
                };
            }

            if (v.search) {
                o.search = {
                    placeholder: 'Pesquisar OS...',
                    onChange: (term) => log.log('search.onChange("' + term + '")'),
                    onClear: () => log.log('search.onClear()')
                };
            }

            toolbar.options = o;
            toolbar.mount(alvo);
        }

        aplicar(knobs.valores);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Toolbars',
                titulo: 'GridToolbar',
                lead: '<strong>Cada botão só renderiza se a callback for passada.</strong> É o padrão de API que evita um '
                    + 'parâmetro <code>mostrarBotaoX</code> por botão: a tela declara o que sabe fazer, e a barra se monta em volta disso.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('gating por callback', 'info'),
                    badge('menu compartilhado com FormToolbar'),
                    badge('204 + 255 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Desligue uma callback e o botão correspondente some da barra. Digite na pesquisa: o '
                    + '<code>onChange</code> é debounced em 200 ms.'),
                demo({
                    titulo: 'GridToolbar',
                    conteudo: alvo,
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {GridToolbar} from '@sk-tecnologia/dev-kit-ui';

const toolbar = new GridToolbar({
    title: 'Ordens de Serviço',
    subtitle: 'Listagem e manutenção',
    search: {
        placeholder: 'Pesquisar OS...',
        onChange: (term) => filtrar(term),   // debounce de 200 ms
        onClear: () => filtrar('')
    },
    add: () => novo(),
    save: () => salvar(),
    refresh: () => recarregar(),
    // botões próprios da tela: ícone + tooltip + callback
    extraButtons: [
        {icon: 'clipboard-list', title: 'Plano de Manutenção', onClick: () => abrirPlano()}
    ]
    // delete, duplicate, config, print, toggleMenu…
    // cada um só aparece se a callback existir
});

toolbar.mount(document.getElementById('toolbar'));
`},
                        {rotulo: 'menu de ações', codigo: `
// O menu é controlado pelo host: toggleMenu() alterna, menuOpen desenha.
let aberto = false;

const toolbar = new GridToolbar({
    title: 'Ordens de Serviço',
    menuItems: await api.botoesAcao(),   // [{id, label}]
    menuOpen: aberto,
    toggleMenu: () => { aberto = !aberto; toolbar.options.menuOpen = aberto; toolbar.mount(el); },
    onMenuItemClick: (item) => executar(item.id)
});
`}
                    ]
                })
            ),

            secao('Pesquisa',
                lista([
                    '<code>onChange</code> é <strong>debounced</strong>; o padrão é 200 ms, configurável por <code>search.debounceMs</code>.',
                    '<strong>Escape</strong> no campo limpa.',
                    'O "x" de limpar some sozinho quando o campo está vazio — por <code>:placeholder-shown</code>, sem JS.',
                    'Limpar <strong>cancela o debounce pendente</strong>: não dispara um <code>onChange</code> atrasado depois de já ter limpado.',
                    'Sem <code>onClear</code>, limpar chama <code>onChange(\'\')</code>.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new GridToolbar(options?)', retorno: 'GridToolbar', desc: '—'},
                    {nome: 'toolbar.mount(containerEl)', desc: 'Renderiza; os eventos ficam no container, ligados uma vez.'},
                    {nome: 'toolbar.destroy()', desc: 'Solta os listeners e cancela o debounce pendente.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'title', tipo: 'string', padrao: '—', desc: 'Omitido, não renderiza o elemento.'},
                    {nome: 'subtitle', tipo: 'string', padrao: '—', desc: 'Idem.'},
                    {nome: 'search', tipo: '{value, placeholder, debounceMs, onChange, onClear}', padrao: '—', desc: 'Sem isto, o campo não aparece.'},
                    {nome: 'menuItems', tipo: 'Array&lt;{id, label}&gt;', padrao: '[]', desc: 'Lista do menu "Ações". Vazia mostra o estado vazio.'},
                    {nome: 'menuOpen', tipo: 'boolean', padrao: 'false', desc: 'O host controla; o componente só desenha.'},
                    {nome: 'onMenuItemClick', tipo: '(item) =&gt; void', padrao: '—', desc: 'Recebe o item inteiro, com o <code>id</code> cru.'},
                    {nome: 'extraButtons', tipo: 'Array&lt;{icon, title, onClick, variant?, disabled?}&gt;', padrao: '[]', desc: 'Botões-ícone próprios da tela, depois de <code>config</code>. <code>variant</code>: <code>\'primary\' | \'primary-dark\' | \'danger\'</code>.'},
                    {nome: 'labels', tipo: 'object', padrao: 'pt-BR', desc: 'Sobrescreve os textos: <code>add, print, delete, duplicate, refresh, config, menu, menuEmpty, save, clearSearch, searchPlaceholder</code>.'}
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
                            ['print', 'printer', 'Imprimir', '—'],
                            ['delete', 'trash-2', 'Excluir', 'perigo no hover'],
                            ['duplicate', 'copy', 'Duplicar', '—'],
                            ['refresh', 'refresh-cw', 'Atualizar', '—'],
                            ['config', 'settings', 'Configuração da Tela', '—'],
                            ['extraButtons[i]', 'icon do item', 'title do item', 'variant do item'],
                            ['toggleMenu', 'more-vertical', 'Ações', 'abre o menu'],
                            ['save', '—', '—', 'botão de texto "Salvar"']
                        ].map(([c, i, t, d]) => h('tr',
                            h('td.doc-tabela-nome', {texto: c}),
                            h('td.doc-tabela-tipo', {texto: i}),
                            h('td', {texto: t}),
                            h('td', {texto: d})
                        )))
                    )
                ),
                nota('A ordem do cluster é fixa e veio da tela de referência: <strong>print antes de delete</strong>; os <code>extraButtons</code> vêm depois de <code>config</code>.')
            ),

            secao('Notas de porte',
                nota('<strong>Mudança de comportamento, deliberada.</strong> Na origem só <code>imprimir</code>, '
                    + '<code>duplicate</code> e <code>planoManutencao</code> eram condicionais; <code>add</code>, '
                    + '<code>delete</code>, <code>refresh</code>, <code>config</code>, <code>actions</code> e '
                    + '<code>save</code> renderizavam <strong>sempre</strong> e, sem callback, caíam num '
                    + '<code>console.log(\'ação sem callback\')</code> a cada clique — um botão visível que não faz nada. '
                    + 'O cabeçalho do arquivo de origem já descrevia o gating como a regra; agora o código confere.',
                    {tipo: 'aviso'}),
                nota('<strong>API em inglês.</strong> <code>titulo/subtitulo</code> → <code>title/subtitle</code>, '
                    + '<code>pesquisa {valor, onLimpar}</code> → <code>search {value, onClear}</code>, <code>imprimir</code> → '
                    + '<code>print</code>, <code>actions</code> → <code>toggleMenu</code>, <code>menuAberto/menuItens</code> → '
                    + '<code>menuOpen/menuItems</code> (item <code>{id, label}</code>), <code>destruir()</code> → <code>destroy()</code>. '
                    + 'O botão <code>planoManutencao</code> era regra de produto da tela de origem e virou a opção genérica '
                    + '<code>extraButtons</code>.'),
                p('O botão-ícone e o menu suspenso foram para um arquivo compartilhado com o '
                    + '<a href="#/form-toolbar">FormToolbar</a>, como pede a onda 3 do plano. Na origem, o menu '
                    + 'daquele componente só ficava estilizado se a tela também carregasse o CSS <em>deste</em> — '
                    + 'uma dependência entre componentes que não estava declarada em lugar nenhum.'),
                p('O "Salvar" também não depende mais de <code>.sc-btn.sc-btn-dark</code>, que vinha do CSS do '
                    + '<code>ScreenConfigModal</code> da origem (hoje <a href="#/field-layout-editor">FieldLayoutEditor</a>).')
            )
        );
    },

    destruir() {
        if (this._toolbar) {
            this._toolbar.destroy();
            this._toolbar = null;
        }
    }
};
