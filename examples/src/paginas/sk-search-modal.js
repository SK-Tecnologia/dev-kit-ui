import {SkSearchModal} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const PRODUTOS = [
    {cod: '1001', desc: 'Rolamento 6205 ZZ'},
    {cod: '1002', desc: 'Correia dentada A-45'},
    {cod: '1003', desc: 'Óleo lubrificante ISO 68', id_oculto: 'OL-68'},
    {cod: '2010', desc: 'Filtro de ar industrial'},
    {cod: '2011', desc: 'Retentor 35x52x7'},
    {cod: '3100', desc: 'Mancal bipartido SN-511'}
];

export default {
    id: 'sk-search-modal',
    nome: 'SkSearchModal',
    grupo: 'Modais',
    status: 'portado',
    resumo: 'Modal de pesquisa "lupa" com lista código/descrição.',

    render() {
        const log = consoleEventos();
        const modal = new SkSearchModal();
        this._modal = modal;

        const btnLocal = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'pesquisa local'});
        btnLocal.addEventListener('click', () => {
            log.log('open({titulo: "Pesquisa: Produto", dados: [6 itens]})');
            modal.open({
                titulo: 'Pesquisa: Produto',
                dados: PRODUTOS,
                contexto: 'campoProduto',
                onSelecionar: (item) => log.log('→ onSelecionar(' + JSON.stringify(item) + ')'),
                onFechar: () => log.log('→ onFechar()')
            });
        });

        // Simula busca server-side: cada termo "vai ao servidor" e volta.
        const btnServidor = h('button.doc-btn', {type: 'button', texto: 'busca server-side'});
        btnServidor.addEventListener('click', () => {
            const buscar = (termo) => {
                log.log('onPesquisar("' + termo + '") → consultando…');
                setTimeout(() => {
                    const t = termo.toLowerCase();
                    const achados = PRODUTOS.filter(
                        (x) => !t || x.desc.toLowerCase().includes(t) || String(x.cod).includes(t)
                    );
                    modal.renderData(achados);
                    log.log('← renderData(' + achados.length + ' itens)');
                }, 220);
            };
            modal.open({
                titulo: 'Pesquisa: Produto (servidor)',
                dados: PRODUTOS,
                onPesquisar: buscar,
                onSelecionar: (item) => log.log('→ onSelecionar(' + item.cod + ')')
            });
        });

        const btnVazio = h('button.doc-chip', {type: 'button', texto: 'lista vazia'});
        btnVazio.addEventListener('click', () => modal.open({titulo: 'Sem resultados', dados: []}));

        const btnHostil = h('button.doc-chip', {type: 'button', texto: 'texto hostil'});
        btnHostil.addEventListener('click', () => modal.open({
            titulo: 'Escape',
            dados: [
                {cod: '<img src=x onerror=alert(1)>', desc: 'Código veio do banco'},
                {cod: '9', desc: 'A & B < C — tudo escapado'}
            ]
        }));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Modais',
                titulo: 'SkSearchModal',
                lead: 'O usuário digita, a lista filtra, ele clica numa linha e o componente devolve o par '
                    + '<code>(código, descrição)</code> para quem abriu. Para listas grandes, o host assume a busca e '
                    + 'realimenta a lista a cada termo.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #2 resolvida', 'ok'),
                    badge('constrói o próprio DOM', 'info'),
                    badge('147 + 10 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('No modo local, o filtro é client-side. No modo servidor, cada tecla chama <code>onPesquisar</code> e '
                    + 'quem responde é o host, via <code>renderData()</code> — repare no console.'),
                demo({
                    titulo: 'SkSearchModal',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnLocal, btnServidor),
                    acoes: [btnVazio, btnHostil],
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkSearchModal} from '@sk-ui/core';

const modal = new SkSearchModal();   // constrói o próprio DOM no body

modal.open({
    titulo: 'Pesquisa: Produto',
    dados: [{cod: '1001', desc: 'Rolamento 6205'}],
    contexto: 'campoProduto',          // volta junto no onSelecionar
    onSelecionar: ({cod, desc, idOculto, contexto}) => {
        document.getElementById(contexto).value = cod;
    }
});
`},
                        {rotulo: 'server-side', codigo: `
// Para Produto/TGFPRO, não dá para carregar tudo. O host busca a cada termo:
modal.open({
    titulo: 'Pesquisa: Produto',
    dados: [],
    onPesquisar: async (termo) => {
        const {itens} = await api.buscarProdutos(termo);
        modal.renderData(itens.map((p) => ({cod: p.codigo, desc: p.descricao})));
    },
    onSelecionar: (item) => preencher(item)
});
`},
                        {rotulo: 'o que mudou', codigo: `
// ANTES (addon): assinatura posicional, e a tela precisava ter o markup.
searchModal.open('produto', null, dados, callback, onSearch);

// <!-- duplicado em 5 arquivos .html -->
// <div id="modalPesquisa" class="hidden">
//   <input id="inputPesquisaModal">
//   <tbody id="modalPesquisaBody"></tbody>
// </div>

// AGORA: objeto de options, e o componente constrói o próprio DOM.
modal.open({titulo: 'Pesquisa: Produto', dados, onSelecionar});
`}
                    ]
                })
            ),

            secao('As duas amarras que este porte desatou',
                sub('Amarra #2 — markup fixo exigido na tela'),
                p('Na origem o componente esperava encontrar no HTML os ids <code>#modalPesquisa</code>, '
                    + '<code>#modalPesquisaTitle</code>, <code>#inputPesquisaModal</code>, <code>#modalPesquisaBody</code> e '
                    + '<code>#btnFecharModalPesquisa</code> — markup <strong>duplicado em 5 arquivos <code>.html</code></strong>. '
                    + 'Agora ele constrói o próprio DOM em <code>document.body</code>, como o '
                    + '<a href="#/sk-confirm-dialog">SkConfirmDialog</a> já fazia.'),
                nota('Os ids antigos foram mantidos nos elementos criados, para não quebrar <code>onclick</code> inline que '
                    + 'ainda os referencie durante a migração.'),
                sub('A função global de seleção'),
                p('O markup gerado trazia <code>onclick="selecionarItemPesquisa(...)"</code>, e o construtor publicava essa '
                    + 'função em <code>window</code>. Duas instâncias na mesma tela sobrescreviam a global uma da outra — '
                    + 'era o pior acoplamento do componente. Virou delegação de evento no <code>&lt;tbody&gt;</code>.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkSearchModal()', retorno: 'SkSearchModal', desc: 'Cria o overlay no <code>body</code> (ou reaproveita o existente).'},
                    {nome: 'modal.open(options)', desc: 'Abre com título e dados, limpa a busca e foca o campo.'},
                    {nome: 'modal.renderData(dados)', desc: 'Redesenha a lista. É o ponto de entrada da busca server-side.'},
                    {nome: 'modal.filterData()', desc: 'Aplica o filtro client-side com o termo atual. Chamado sozinho quando não há <code>onPesquisar</code>.'},
                    {nome: 'modal.close()', desc: 'Fecha, dispara <code>onFechar</code> e devolve o foco a quem abriu.'},
                    {nome: 'modal.destruir()', desc: 'Remove o overlay do DOM.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'titulo', tipo: 'string', padrao: "'Pesquisa'", desc: 'Cabeçalho do modal.'},
                    {nome: 'dados', tipo: 'Array&lt;{cod, desc, id_oculto?}&gt;', padrao: '[]', desc: 'Lista inicial. <code>id_oculto</code> entra na busca e volta como <code>idOculto</code>.'},
                    {nome: 'onSelecionar', tipo: '({cod, desc, idOculto, contexto}) =&gt; void', padrao: '—', desc: 'Disparado no clique na linha; o modal fecha em seguida.'},
                    {nome: 'onPesquisar', tipo: '(termo: string) =&gt; void', padrao: '—', desc: 'Quando informado, <strong>substitui</strong> o filtro interno. O host chama <code>renderData()</code>.'},
                    {nome: 'contexto', tipo: 'any', padrao: 'null', desc: 'Devolvido junto no <code>onSelecionar</code>. É o que carregava o par <code>(tipo, nodeId)</code> da versão antiga.'},
                    {nome: 'placeholder', tipo: 'string', padrao: "'Buscar por código ou descrição...'", desc: 'Do campo de busca.'},
                    {nome: 'rotuloCodigo', tipo: 'string', padrao: "'Código'", desc: 'Cabeçalho da primeira coluna.'},
                    {nome: 'rotuloDescricao', tipo: 'string', padrao: "'Descrição'", desc: 'Cabeçalho da segunda coluna.'},
                    {nome: 'onFechar', tipo: '() =&gt; void', padrao: '—', desc: 'Disparado em qualquer forma de fechamento.'}
                ])
            ),

            secao('Comportamento',
                lista([
                    '<strong>Escape</strong> e <strong>clique no overlay</strong> fecham.',
                    '<strong>Enter</strong> no campo escolhe quando sobrou um único resultado — economiza o clique quando o termo já isolou o item.',
                    '<strong>O foco volta</strong> para o elemento que abriu, em vez de ir para o <code>&lt;body&gt;</code>.',
                    '<strong>Código e descrição são escapados.</strong> Na origem iam crus, com um escape de aspas feito à mão que não protegia de <code>&lt;</code> — uma descrição de produto com <code>&lt;</code> quebrava a lista inteira.'
                ])
            )
        );
    },

    destruir() {
        if (this._modal) {
            this._modal.destruir();
            this._modal = null;
        }
    }
};
