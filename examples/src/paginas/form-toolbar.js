import {FormToolbar} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'form-toolbar',
    nome: 'FormToolbar',
    grupo: 'Toolbars',
    status: 'portado',
    resumo: 'Faixa de botões de formulário: CRUD + navegação entre registros.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        let menuOpen = false;

        const toolbar = new FormToolbar({});
        this._toolbar = toolbar;

        const knobs = controles([
            {chave: 'hasForm', rotulo: 'hasForm', tipo: 'bool', valor: true},
            {chave: 'formMode', rotulo: 'formMode', tipo: 'bool', valor: true},
            {chave: 'hasRecord', rotulo: 'hasRecord', tipo: 'bool', valor: true},
            {chave: 'readOnly', rotulo: 'readOnly', tipo: 'bool', valor: false},
            {chave: 'hideAdd', rotulo: 'hideAdd', tipo: 'bool', valor: false},
            {chave: 'hideDelete', rotulo: 'hideDelete', tipo: 'bool', valor: false},
            {chave: 'hideConfig', rotulo: 'hideConfig', tipo: 'bool', valor: false},
            {chave: 'filtros', rotulo: 'extraButtons[0].badge', tipo: 'numero', valor: 2, min: 0, max: 150},
            {chave: 'iconesPorModo', rotulo: 'icons {toGrid, toForm}', tipo: 'bool', valor: true},
            {chave: 'currentIndex', rotulo: 'currentIndex', tipo: 'numero', valor: 3, min: 0, max: 10},
            {chave: 'total', rotulo: 'total', tipo: 'numero', valor: 10, min: 0}
        ], (v) => aplicar(v));

        const posicao = h('p', {style: 'margin:12px 0 0;font-size:12.5px;color:var(--dk-text-muted)'});

        function aplicar(v) {
            const actions = {};
            ['toggleMode', 'add', 'first', 'previous', 'next', 'last',
                'duplicate', 'save', 'delete', 'refresh', 'config']
                .forEach((nome) => { actions[nome] = () => log.log('actions.' + nome + '()'); });

            actions.toggleMenu = () => {
                menuOpen = !menuOpen;
                log.log('actions.toggleMenu() → ' + menuOpen);
                aplicar(knobs.valores);
            };

            const {filtros, iconesPorModo, ...estado} = v;
            toolbar.options = {
                ...estado,
                menuOpen,
                icons: iconesPorModo ? {toGrid: 'grid', toForm: 'file-text'} : undefined,
                extraButtons: [
                    {icon: 'filter', title: 'Filtros', badge: filtros,
                        onClick: () => log.log('extraButtons[0].onClick() — Filtros')},
                    {icon: 'wrench', title: 'Encerrar OS', variant: 'danger', disabled: !v.hasRecord,
                        onClick: () => log.log('extraButtons[1].onClick() — Encerrar OS')}
                ],
                menuItems: [
                    {id: 7, label: 'Encerrar OS'},
                    {id: 'reabrir', label: 'Reabrir'}
                ],
                actions,
                onMenuItemClick: (item) => log.log('onMenuItemClick(' + JSON.stringify(item) + ')')
            };
            toolbar.mount(alvo);

            const total = v.total;
            posicao.textContent = v.currentIndex >= total
                ? 'Registro novo em branco (índice ' + v.currentIndex + ' de ' + total + ' registros)'
                : 'Registro ' + (v.currentIndex + 1) + ' de ' + total;
        }

        aplicar(knobs.valores);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Toolbars',
                titulo: 'FormToolbar',
                lead: 'O componente só <strong>desenha e dispara</strong>: quem guarda o estado — itens, índice, modo — '
                    + 'é a tela. Para refletir uma mudança, altere <code>.options</code> e chame <code>mount()</code> de novo.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('stateless'),
                    badge('virou classe no porte', 'info'),
                    badge('190 + 68 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Mexa nos controles e veja quais botões aparecem e quais ficam desabilitados. '
                    + 'A regra de habilitação da navegação é a parte sutil deste componente.'),
                demo({
                    titulo: 'FormToolbar',
                    conteudo: h('div', alvo, posicao),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {FormToolbar} from '@sk-tecnologia/dev-kit-ui';

const toolbar = new FormToolbar({
    hasForm: true,
    formMode: true,
    hasRecord: true,
    total: itens.length,
    currentIndex: indice,
    menuItems: await api.botoesAcao(),   // [{id, label}]
    menuOpen: false,
    actions: {
        add: () => novo(),
        next: () => irPara(indice + 1),
        delete: () => excluir()
    },
    // Botões da tela (mesmo formato do GridToolbar), com contador opcional:
    extraButtons: [{icon: 'filter', title: 'Filtros', onClick: abrirFiltros, badge: filtrosAtivos}],
    // Ícone do alternar grade/formulário por estado:
    icons: {toGrid: 'grid', toForm: 'file-text'},
    onMenuItemClick: (item) => executar(item.id)
});

toolbar.mount(document.getElementById('faixa'));
`},
                        {rotulo: 'funções puras', codigo: `
// Quem já monta o HTML por fora continua podendo usar as funções soltas
// (no addon: window.DevKitUI.formToolbar.renderFormToolbarLeft etc.):
import {
    renderFormToolbarLeft, renderFormToolbarRight, renderFormToolbarMenu
} from '@sk-tecnologia/dev-kit-ui';

container.innerHTML =
    '<div class="minha-faixa">' +
        renderFormToolbarLeft(state) +
        renderFormToolbarRight(state) +
    '</div>';
`}
                    ]
                })
            ),

            secao('Regras de habilitação',
                p('É aqui que mora a lógica do componente, e dois bugs já corrigidos na origem que o porte preserva '
                    + '— agora cobertos por teste.'),
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'botão'}),
                            h('th', {texto: 'aparece quando'}),
                            h('th', {texto: 'fica habilitado quando'})
                        )),
                        h('tbody', ...[
                            ['toggleMode', 'hasForm e não readOnly', 'sempre'],
                            ['add', 'não hideAdd e não readOnly', 'sempre'],
                            ['first / previous', 'hasForm', 'formMode e currentIndex &gt; 0'],
                            ['next', 'hasForm', 'formMode e currentIndex &lt; total'],
                            ['last', 'hasForm', 'formMode, há registros e currentIndex ≠ último real'],
                            ['delete', 'não hideDelete', 'hasRecord'],
                            ['duplicate', 'hasForm e não hideAdd', 'formMode <strong>e</strong> hasRecord'],
                            ['save', 'hasForm', 'formMode'],
                            ['refresh', 'sempre — inclusive em readOnly', 'sempre']
                        ].map(([b, ap, hab]) => h('tr',
                            h('td.doc-tabela-nome', {texto: b}),
                            h('td', {html: ap}),
                            h('td', {html: hab})
                        )))
                    )
                ),
                nota('<strong>"Último" no registro novo em branco.</strong> Quando <code>currentIndex === total</code>, '
                    + 'o formulário está num registro ainda não salvo — e <em>ainda há um último registro de verdade para '
                    + 'voltar</em>. O botão precisa continuar habilitado: era justamente aí, logo após clicar "+", que ele '
                    + 'ficava desabilitado e fazia mais falta.'),
                nota('<strong>"Duplicar" exige registro de verdade</strong>, não só "estar em modo formulário". Antes ficava '
                    + 'habilitado no registro novo em branco, onde duplicar não faz sentido nenhum.')
            ),

            secao('readOnly × hideAdd/hideDelete',
                lista([
                    '<code>readOnly</code> esconde as ações de edição e de navegação e <strong>mantém Atualizar</strong>. A engrenagem e o menu Ações seguem as próprias opções (<code>hideConfig</code>, <code>menuItems</code>). É para aba que o usuário não pode tocar.',
                    '<code>hideAdd</code> esconde <strong>só</strong> Adicionar e Duplicar. A aba continua com formulário, navegação e edição — é o caso da aba cujos itens vêm fechados de outra origem e só a quantidade pode mudar.',
                    '<code>hideDelete</code> esconde só Excluir.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new FormToolbar(options?)', retorno: 'FormToolbar', desc: '—'},
                    {nome: 'toolbar.mount(containerEl)', desc: 'Monta os dois lados da faixa.'},
                    {nome: 'toolbar.destroy()', desc: 'Solta o listener do container.'},
                    {nome: 'renderFormToolbarLeft(state)', retorno: 'string', desc: 'HTML do bloco esquerdo. Função pura, exportada do core.'},
                    {nome: 'renderFormToolbarRight(state)', retorno: 'string', desc: 'HTML do bloco direito.'},
                    {nome: 'renderFormToolbarMenu(state)', retorno: 'string', desc: 'Só o menu de ações (aberto conforme <code>state.menuOpen</code>).'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'hasForm', tipo: 'boolean', padrao: 'false', desc: 'A aba tem campos visíveis.'},
                    {nome: 'formMode', tipo: 'boolean', padrao: 'false', desc: 'Está em modo formulário agora (e não em grade).'},
                    {nome: 'hasRecord', tipo: 'boolean', padrao: 'false', desc: 'Há registro de verdade carregado.'},
                    {nome: 'total', tipo: 'number', padrao: '0', desc: '—'},
                    {nome: 'currentIndex', tipo: 'number', padrao: '0', desc: 'Base 0. Igual a <code>total</code> no registro novo em branco.'},
                    {nome: 'readOnly', tipo: 'boolean', padrao: 'false', desc: 'Esconde as ações de edição; mantém Atualizar. Engrenagem e menu seguem as próprias opções.'},
                    {nome: 'hideAdd', tipo: 'boolean', padrao: 'false', desc: 'Esconde Adicionar e Duplicar.'},
                    {nome: 'hideDelete', tipo: 'boolean', padrao: 'false', desc: 'Esconde Excluir.'},
                    {nome: 'hideConfig', tipo: 'boolean', padrao: 'false', desc: 'Esconde "Configurar abas".'},
                    {nome: 'menuItems', tipo: 'Array&lt;{id, label}&gt;', padrao: '[]', desc: 'Itens do menu de ações.'},
                    {nome: 'menuOpen', tipo: 'boolean', padrao: 'false', desc: 'O host controla.'},
                    {nome: 'actions', tipo: '{toggleMode, add, first, previous, next, last, duplicate, save, delete, refresh, config, toggleMenu}', padrao: '{}', desc: 'Mapa ação → callback. Botão desabilitado não dispara.'},
                    {nome: 'onMenuItemClick', tipo: '(item) =&gt; void', padrao: '—', desc: 'Item do menu clicado, inteiro e com o <code>id</code> cru (igual ao GridToolbar).'},
                    {nome: 'labels', tipo: 'object', padrao: 'pt-BR', desc: 'Sobrescreve os textos: <code>toGrid, toForm, add, first, previous, next, last, delete, duplicate, save, refresh, config, menu, menuEmpty</code>.'},
                    {nome: 'extraButtons', tipo: 'Array&lt;{icon, title, onClick, variant?, disabled?, badge?}&gt;', padrao: '[]', desc: 'Botões próprios da tela, depois de Atualizar (mesmo formato do GridToolbar). <code>badge</code> é um contador no canto (0/vazio esconde; &gt; 99 vira 99+). Não são afetados por <code>readOnly</code>.'},
                    {nome: 'icons', tipo: '{toGrid?, toForm?, add?, …}', padrao: '—', desc: 'Troca ícones: <code>toGrid</code>/<code>toForm</code> = ícone do toggleMode por estado; as demais chaves pelo nome da ação.'}
                ]),
                nota('No script clássico, as funções puras ficam em <code>window.DevKitUI.formToolbar</code> '
                    + '(<code>renderFormToolbarLeft/Right/Menu</code>); <code>renderFormToolbarLeft</code> já inclui os '
                    + '<code>extraButtons</code> com <code>data-action="extra"</code> + <code>data-index</code>.')
            ),

            secao('Notas de porte',
                p('De objeto de funções soltas (<code>renderizarEsquerda</code> + <code>renderizarDireita</code> + '
                    + '<code>wire(container, acoes)</code>) para uma <strong>classe com <code>options</code> + <code>mount(el)</code></strong>, '
                    + 'igual aos demais componentes. A forma antiga obrigava a tela a concatenar os dois lados à mão no '
                    + 'markup dela e a lembrar de chamar <code>wire()</code> depois de cada render.'),
                nota('<strong>API em inglês.</strong> Estado <code>temFormulario, emFormulario, temRegistroSelecionado, totalRegistros, '
                    + 'indiceAtual, somenteLeitura, bloqueiaNovo, bloqueiaExcluir, semEngrenagem, menuAberto, botoesAcao</code> → '
                    + '<code>hasForm, formMode, hasRecord, total, currentIndex, readOnly, hideAdd, hideDelete, hideConfig, menuOpen, '
                    + 'menuItems</code>; mapa <code>acoes</code> → <code>actions</code> (<code>alternarModo → toggleMode</code>, '
                    + '<code>novoRegistro → add</code>, <code>primeiro/anterior/proximo/ultimo → first/previous/next/last</code>, '
                    + '<code>duplicarRegistro → duplicate</code>, <code>salvarFormularioToolbar → save</code>, <code>excluir → delete</code>, '
                    + '<code>atualizar → refresh</code>, <code>configurarAbas → config</code>, <code>alternarMenuBotoes → toggleMenu</code>); '
                    + '<code>executarBotaoAcao(id, item)</code> → <code>onMenuItemClick(item)</code>.'),
                nota('O id do item de ação deixou de passar por <code>parseInt</code>: id de ação não é necessariamente '
                    + 'número, e <code>parseInt(\'abc\')</code> virava <code>NaN</code> silencioso.'),
                p('O botão-ícone e o menu vieram para um arquivo compartilhado com o '
                    + '<a href="#/grid-toolbar">GridToolbar</a>. Na origem, este componente dependia do CSS daquele '
                    + 'para o menu não sair sem estilo — sem declarar isso em lugar nenhum.')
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
