import {SkFormToolbar} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'sk-form-toolbar',
    nome: 'SkFormToolbar',
    grupo: 'Toolbars',
    status: 'portado',
    resumo: 'Faixa de botões de formulário: CRUD + navegação entre registros.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        let menuAberto = false;

        const toolbar = new SkFormToolbar({});
        this._toolbar = toolbar;

        const knobs = controles([
            {chave: 'temFormulario', rotulo: 'temFormulario', tipo: 'bool', valor: true},
            {chave: 'emFormulario', rotulo: 'emFormulario', tipo: 'bool', valor: true},
            {chave: 'temRegistroSelecionado', rotulo: 'temRegistroSelecionado', tipo: 'bool', valor: true},
            {chave: 'somenteLeitura', rotulo: 'somenteLeitura', tipo: 'bool', valor: false},
            {chave: 'bloqueiaNovo', rotulo: 'bloqueiaNovo', tipo: 'bool', valor: false},
            {chave: 'bloqueiaExcluir', rotulo: 'bloqueiaExcluir', tipo: 'bool', valor: false},
            {chave: 'semEngrenagem', rotulo: 'semEngrenagem', tipo: 'bool', valor: false},
            {chave: 'indiceAtual', rotulo: 'indiceAtual', tipo: 'numero', valor: 3, min: 0, max: 10},
            {chave: 'totalRegistros', rotulo: 'totalRegistros', tipo: 'numero', valor: 10, min: 0}
        ], (v) => aplicar(v));

        const posicao = h('p', {style: 'margin:12px 0 0;font-size:12.5px;color:var(--sk-text-muted)'});

        function aplicar(v) {
            const acoes = {};
            ['alternarModo', 'novoRegistro', 'primeiro', 'anterior', 'proximo', 'ultimo',
                'duplicarRegistro', 'salvarFormularioToolbar', 'excluir', 'atualizar', 'configurarAbas']
                .forEach((nome) => { acoes[nome] = () => log.log(nome + '()'); });

            acoes.alternarMenuBotoes = () => {
                menuAberto = !menuAberto;
                log.log('alternarMenuBotoes() → ' + menuAberto);
                aplicar(knobs.valores);
            };
            acoes.executarBotaoAcao = (id, item) =>
                log.log('executarBotaoAcao(' + JSON.stringify(id) + ', ' + JSON.stringify(item.descricao) + ')');

            toolbar.options = {
                ...v,
                menuAberto,
                botoesAcao: [
                    {id: 7, descricao: 'Encerrar OS'},
                    {id: 'reabrir', descricao: 'Reabrir'}
                ],
                acoes
            };
            toolbar.mount(alvo);

            const total = v.totalRegistros;
            posicao.textContent = v.indiceAtual >= total
                ? 'Registro novo em branco (índice ' + v.indiceAtual + ' de ' + total + ' registros)'
                : 'Registro ' + (v.indiceAtual + 1) + ' de ' + total;
        }

        aplicar(knobs.valores);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Toolbars',
                titulo: 'SkFormToolbar',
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
                    titulo: 'SkFormToolbar',
                    conteudo: h('div', alvo, posicao),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkFormToolbar} from '@sk-ui/core';

const toolbar = new SkFormToolbar({
    temFormulario: true,
    emFormulario: true,
    temRegistroSelecionado: true,
    totalRegistros: itens.length,
    indiceAtual: indice,
    botoesAcao: await api.botoesAcao(),
    menuAberto: false,
    acoes: {
        novoRegistro: () => novo(),
        proximo: () => irPara(indice + 1),
        excluir: () => excluir(),
        executarBotaoAcao: (id) => executar(id)
    }
});

toolbar.mount(document.getElementById('faixa'));
`},
                        {rotulo: 'funções puras', codigo: `
// Quem já monta o HTML por fora continua podendo usar as funções soltas:
import {
    formToolbarEsquerda, formToolbarDireita, formToolbarMenuAcoes
} from '@sk-ui/core';

container.innerHTML =
    '<div class="minha-faixa">' +
        formToolbarEsquerda(estado) +
        formToolbarDireita(estado) +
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
                            ['alternarModo', 'temFormulario e não somenteLeitura', 'sempre'],
                            ['novoRegistro', 'não bloqueiaNovo e não somenteLeitura', 'sempre'],
                            ['primeiro / anterior', 'temFormulario', 'emFormulario e indiceAtual &gt; 0'],
                            ['proximo', 'temFormulario', 'emFormulario e indiceAtual &lt; totalRegistros'],
                            ['ultimo', 'temFormulario', 'emFormulario, há registros e indiceAtual ≠ último real'],
                            ['excluir', 'não bloqueiaExcluir', 'temRegistroSelecionado'],
                            ['duplicarRegistro', 'temFormulario e não bloqueiaNovo', 'emFormulario <strong>e</strong> temRegistroSelecionado'],
                            ['salvarFormularioToolbar', 'temFormulario', 'emFormulario'],
                            ['atualizar', 'sempre — inclusive em somenteLeitura', 'sempre']
                        ].map(([b, ap, hab]) => h('tr',
                            h('td.doc-tabela-nome', {texto: b}),
                            h('td', {html: ap}),
                            h('td', {html: hab})
                        )))
                    )
                ),
                nota('<strong>"Último" no registro novo em branco.</strong> Quando <code>indiceAtual === totalRegistros</code>, '
                    + 'o formulário está num registro ainda não salvo — e <em>ainda há um último registro de verdade para '
                    + 'voltar</em>. O botão precisa continuar habilitado: era justamente aí, logo após clicar "+", que ele '
                    + 'ficava desabilitado e fazia mais falta.'),
                nota('<strong>"Duplicar" exige registro de verdade</strong>, não só "estar em modo formulário". Antes ficava '
                    + 'habilitado no registro novo em branco, onde duplicar não faz sentido nenhum.')
            ),

            secao('somenteLeitura × bloqueiaNovo/bloqueiaExcluir',
                lista([
                    '<code>somenteLeitura</code> <strong>desliga tudo</strong>: sobram só Atualizar e a engrenagem. É para aba que o usuário não pode tocar.',
                    '<code>bloqueiaNovo</code> esconde <strong>só</strong> Adicionar e Duplicar. A aba continua com formulário, navegação e edição — é o caso da aba cujos itens vêm fechados de um plano e só a quantidade pode mudar.',
                    '<code>bloqueiaExcluir</code> esconde só Excluir.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkFormToolbar(options?)', retorno: 'SkFormToolbar', desc: '—'},
                    {nome: 'toolbar.mount(containerEl)', desc: 'Monta os dois lados da faixa.'},
                    {nome: 'toolbar.destruir()', desc: 'Solta o listener do container.'},
                    {nome: 'formToolbarEsquerda(estado)', retorno: 'string', desc: 'HTML do bloco esquerdo. Função pura, exportada do core.'},
                    {nome: 'formToolbarDireita(estado)', retorno: 'string', desc: 'HTML do bloco direito.'},
                    {nome: 'formToolbarMenuAcoes(estado, aberto)', retorno: 'string', desc: 'Só o menu de ações.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'temFormulario', tipo: 'boolean', padrao: 'false', desc: 'A aba tem campos visíveis.'},
                    {nome: 'emFormulario', tipo: 'boolean', padrao: 'false', desc: 'Está em modo formulário agora (e não em grade).'},
                    {nome: 'temRegistroSelecionado', tipo: 'boolean', padrao: 'false', desc: 'Há registro de verdade carregado.'},
                    {nome: 'totalRegistros', tipo: 'number', padrao: '0', desc: '—'},
                    {nome: 'indiceAtual', tipo: 'number', padrao: '0', desc: 'Base 0. Igual a <code>totalRegistros</code> no registro novo em branco.'},
                    {nome: 'somenteLeitura', tipo: 'boolean', padrao: 'false', desc: 'Desliga tudo menos Atualizar.'},
                    {nome: 'bloqueiaNovo', tipo: 'boolean', padrao: 'false', desc: 'Esconde Adicionar e Duplicar.'},
                    {nome: 'bloqueiaExcluir', tipo: 'boolean', padrao: 'false', desc: 'Esconde Excluir.'},
                    {nome: 'semEngrenagem', tipo: 'boolean', padrao: 'false', desc: 'Esconde "Configurar abas".'},
                    {nome: 'botoesAcao', tipo: 'Array&lt;{id, descricao}&gt;', padrao: '[]', desc: 'Itens do menu de ações.'},
                    {nome: 'menuAberto', tipo: 'boolean', padrao: 'false', desc: 'O host controla.'},
                    {nome: 'acoes', tipo: 'Record&lt;string, Function&gt;', padrao: '{}', desc: 'Mapa nome → callback. Botão desabilitado não dispara.'}
                ])
            ),

            secao('Notas de porte',
                p('De objeto de funções soltas (<code>renderizarEsquerda</code> + <code>renderizarDireita</code> + '
                    + '<code>wire(container, acoes)</code>) para uma <strong>classe com <code>options</code> + <code>mount(el)</code></strong>, '
                    + 'igual aos demais componentes. A forma antiga obrigava a tela a concatenar os dois lados à mão no '
                    + 'markup dela e a lembrar de chamar <code>wire()</code> depois de cada render.'),
                nota('O id do item de ação deixou de passar por <code>parseInt</code>: id de ação não é necessariamente '
                    + 'número, e <code>parseInt(\'abc\')</code> virava <code>NaN</code> silencioso.'),
                p('O botão-ícone e o menu vieram para um arquivo compartilhado com o '
                    + '<a href="#/sk-grid-toolbar">SkGridToolbar</a>. Na origem, este componente dependia do CSS daquele '
                    + 'para o menu não sair sem estilo — sem declarar isso em lugar nenhum.')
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
