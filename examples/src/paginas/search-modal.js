import {SearchModal} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const PRODUTOS = [
    {code: '1001', description: 'Rolamento 6205 ZZ'},
    {code: '1002', description: 'Correia dentada A-45'},
    {code: '1003', description: 'Óleo lubrificante ISO 68', hiddenId: 'OL-68'},
    {code: '2010', description: 'Filtro de ar industrial'},
    {code: '2011', description: 'Retentor 35x52x7'},
    {code: '3100', description: 'Mancal bipartido SN-511'}
];

// Simula a tabela vinculada (ex.: TSIEMP): campos do dicionário + registros com `values`.
const CAMPOS_EMPRESA = [
    {field: 'RAZAOSOCIAL', label: 'Razão Social'},
    {field: 'CGC', label: 'CNPJ/CPF'},
    {field: 'COOPERATIVA', label: 'Cooperativa', type: 'boolean'},
    {field: 'INSCESTAD', label: 'Inscrição Estadual'},
    {field: 'TELEFONE', label: 'Telefone'},
    {field: 'TIPO', label: 'Tipo', type: 'list', options: [{value: 'M', label: 'Matriz'}, {value: 'F', label: 'Filial'}]},
    {field: 'DTCAD', label: 'Cadastro', type: 'date'},
    {field: 'CAPITAL', label: 'Capital social', type: 'decimal'},
    {field: 'EMAIL', label: 'E-mail'},
    {field: 'CIDADE', label: 'Cidade'},
    {field: 'UF', label: 'UF'}
];
const EMPRESAS = [
    {code: 1, description: 'DISTRIBUIDORA HOMOLOGACAO', values: {RAZAOSOCIAL: 'DISTRIBUIDORA HOSPITALAR HOMOLOG LTDA',
        CGC: '11222333000181', COOPERATIVA: 'N', INSCESTAD: '109876543', TELEFONE: '', TIPO: 'M', DTCAD: '2021-02-10',
        CAPITAL: 250000, EMAIL: 'contato@homolog.com.br', CIDADE: 'Uberlândia', UF: 'MG'}},
    {code: 2, description: 'FILIAL CENTRO-OESTE', values: {RAZAOSOCIAL: 'DISTRIBUIDORA HOSPITALAR HOMOLOG LTDA',
        CGC: '11222333000262', COOPERATIVA: 'N', INSCESTAD: '209876111', TELEFONE: '(62) 3333-1000', TIPO: 'F',
        DTCAD: '2023-07-01', CAPITAL: 0, EMAIL: 'go@homolog.com.br', CIDADE: 'Goiânia', UF: 'GO'}},
    {code: 3, description: 'COOPERATIVA AGRO SUL', values: {RAZAOSOCIAL: 'COOP. AGROPECUARIA DO SUL',
        CGC: '33444555000199', COOPERATIVA: 'S', INSCESTAD: '0451234', TELEFONE: '(51) 3222-9000', TIPO: 'M',
        DTCAD: '2019-11-20', CAPITAL: 1200000.5, EMAIL: 'agro@coopsul.coop.br', CIDADE: 'Passo Fundo', UF: 'RS'}}
];

export default {
    id: 'search-modal',
    nome: 'SearchModal',
    grupo: 'Modais',
    status: 'portado',
    resumo: 'Modal de pesquisa "lupa" com lista código/descrição.',

    render() {
        const log = consoleEventos();
        const modal = new SearchModal();
        this._modal = modal;

        const btnLocal = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'pesquisa local'});
        btnLocal.addEventListener('click', () => {
            log.log('open({title: "Pesquisa: Produto", items: [6 itens]})');
            modal.open({
                title: 'Pesquisa: Produto',
                items: PRODUTOS,
                context: 'campoProduto',
                onSelect: (item) => log.log('→ onSelect(' + JSON.stringify(item) + ')'),
                onClose: () => log.log('→ onClose()')
            });
        });

        // Simula busca server-side: cada termo "vai ao servidor" e volta.
        const btnServidor = h('button.doc-btn', {type: 'button', texto: 'busca server-side'});
        btnServidor.addEventListener('click', () => {
            // Devolve a Promise: o modal só desenha a resposta da busca mais
            // recente (respostas fora de ordem são descartadas).
            const buscar = (termo) => {
                log.log('onSearch("' + termo + '") → consultando…');
                return new Promise((resolve) => setTimeout(() => {
                    const t = termo.toLowerCase();
                    const achados = PRODUTOS.filter(
                        (x) => !t || x.description.toLowerCase().includes(t) || String(x.code).includes(t)
                    );
                    log.log('← ' + achados.length + ' itens');
                    resolve(achados);
                }, 220));
            };
            modal.open({
                title: 'Pesquisa: Produto (servidor)',
                items: PRODUTOS,
                onSearch: buscar,
                onSelect: (item) => log.log('→ onSelect(' + item.code + ')')
            });
        });

        // Layout em cartões: campos da tabela vinculada, escolha salva (localStorage) e busca no botão.
        const btnCartoes = h('button.doc-btn', {type: 'button', texto: 'cartões + campos'});
        btnCartoes.addEventListener('click', () => {
            modal.open({
                title: 'Empresa',
                loadFields: () => {
                    log.log('loadFields() → ' + CAMPOS_EMPRESA.length + ' campos da tabela');
                    return Promise.resolve(CAMPOS_EMPRESA);
                },
                storeKey: 'pesquisa:TSIEMP',
                searchOnOpen: true,
                onSearch: (termo, {fields}) => {
                    log.log('onSearch("' + termo + '", {fields: [' + fields.join(', ') + ']})');
                    const t = termo.toLowerCase();
                    return new Promise((resolve) => setTimeout(() => resolve(EMPRESAS.filter((e) =>
                        !t || e.description.toLowerCase().includes(t) || String(e.code) === t)), 200));
                },
                onDisplayFieldsChange: (f) => log.log('→ onDisplayFieldsChange([' + f.join(', ') + '])'),
                onSelect: (item) => log.log('→ onSelect(' + item.code + ' - ' + item.description + ')')
            });
        });

        const btnVazio = h('button.doc-chip', {type: 'button', texto: 'lista vazia'});
        btnVazio.addEventListener('click', () => modal.open({title: 'Sem resultados', items: []}));

        const btnHostil = h('button.doc-chip', {type: 'button', texto: 'texto hostil'});
        btnHostil.addEventListener('click', () => modal.open({
            title: 'Escape',
            items: [
                {code: '<img src=x onerror=alert(1)>', description: 'Código veio do banco'},
                {code: '9', description: 'A & B < C — tudo escapado'}
            ]
        }));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Modais',
                titulo: 'SearchModal',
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
                p('No modo local, o filtro é client-side. No modo servidor, cada tecla chama <code>onSearch</code> e '
                    + 'quem responde é o host, via <code>renderData()</code> — repare no console.'),
                demo({
                    titulo: 'SearchModal',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnLocal, btnServidor, btnCartoes),
                    acoes: [btnVazio, btnHostil],
                    log: log.el,
                    codigo: [
                        {rotulo: 'cartões', codigo: `
// Campos da tabela vinculada em cartões; a engrenagem escolhe até 8 (salvo no store).
modal.open({
    title: 'Empresa',
    loadFields: () => api.camposPesquisa(tabela, 'CODEMP'),   // [{field, label, type?, options?}]
    storeKey: 'pesquisa:TSIEMP',                              // + store: {get, set} (padrão: localStorage)
    searchOnOpen: true,
    onSearch: (term, {fields}) => api.pesquisar(tabela, 'CODEMP', term, fields), // itens com values
    onSelect: ({code, description, values}) => preencher(code, description)
});
`},
                        {rotulo: 'vanilla', codigo: `
import {SearchModal} from '@sk-tecnologia/dev-kit-ui';

const modal = new SearchModal();   // constrói o próprio DOM no body

modal.open({
    title: 'Pesquisa: Produto',
    items: [{code: '1001', description: 'Rolamento 6205'}],
    context: 'campoProduto',           // volta junto no onSelect
    onSelect: ({code, description, hiddenId, context}) => {
        document.getElementById(context).value = code;
    }
});
`},
                        {rotulo: 'server-side', codigo: `
// Para listas grandes, não dá para carregar tudo. O host busca a cada termo
// e traduz o formato do backend para {code, description, hiddenId?}:
modal.open({
    title: 'Pesquisa: Produto',
    items: [],
    // Devolva a Promise da lista: só a resposta da busca mais recente é
    // desenhada (respostas fora de ordem são descartadas).
    onSearch: async (term) => {
        const {itens} = await api.buscarProdutos(term);
        return itens.map((p) => ({code: p.codigo, description: p.descricao}));
    },
    // Alternativa: chamar renderData() você mesmo, conferindo isCurrent():
    //   onSearch: async (term, {isCurrent}) => { const r = await api(term); if (isCurrent()) modal.renderData(r); }
    onSelect: (item) => preencher(item)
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

// AGORA: objeto de options (API em inglês), e o componente constrói o próprio DOM.
modal.open({title: 'Pesquisa: Produto', items, onSelect});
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
                    + '<a href="#/confirm-dialog">ConfirmDialog</a> já fazia.'),
                nota('Cada instância cria o próprio overlay (<code>[data-dk-search-modal]</code>, id <code>dk-search-modal-&lt;n&gt;</code>): '
                    + 'duas instâncias na mesma tela não compartilham DOM nem listeners; os ids antigos em português saíram com a API em inglês.'),
                sub('A função global de seleção'),
                p('O markup gerado trazia <code>onclick="selecionarItemPesquisa(...)"</code>, e o construtor publicava essa '
                    + 'função em <code>window</code>. Duas instâncias na mesma tela sobrescreviam a global uma da outra — '
                    + 'era o pior acoplamento do componente. Virou delegação de evento no <code>&lt;tbody&gt;</code>.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SearchModal()', retorno: 'SearchModal', desc: 'Cria o overlay no <code>body</code> (ou reaproveita o existente).'},
                    {nome: 'modal.open(options)', desc: 'Abre com título e itens, limpa a busca e foca o campo.'},
                    {nome: 'modal.renderData(items)', desc: 'Redesenha a lista. É o ponto de entrada da busca server-side.'},
                    {nome: 'modal.filterData()', desc: 'Aplica o filtro client-side com o termo atual. Chamado sozinho quando não há <code>onSearch</code>.'},
                    {nome: 'modal.isOpen()', retorno: 'boolean', desc: 'Se o overlay está visível.'},
                    {nome: 'modal.close()', desc: 'Fecha, dispara <code>onClose</code> e devolve o foco a quem abriu.'},
                    {nome: 'modal.destroy()', desc: 'Remove o overlay do DOM.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'title', tipo: 'string', padrao: "'Pesquisa'", desc: 'Cabeçalho do modal.'},
                    {nome: 'items', tipo: 'Array&lt;{code, description, hiddenId?}&gt;', padrao: '[]', desc: 'Lista inicial. <code>hiddenId</code> (identificador técnico) entra na busca e volta no <code>onSelect</code>.'},
                    {nome: 'onSelect', tipo: '({code, description, hiddenId, context}) =&gt; void', padrao: '—', desc: 'Disparado no clique na linha; o modal fecha em seguida.'},
                    {nome: 'onSearch', tipo: '(term, {isCurrent}) =&gt; void | items | Promise&lt;items&gt;', padrao: '—', desc: 'Quando informado, <strong>substitui</strong> o filtro interno. Devolva a lista (ou Promise): só a busca mais recente é desenhada. Quem chama <code>renderData()</code> confere <code>isCurrent()</code>.'},
                    {nome: 'context', tipo: 'any', padrao: 'null', desc: 'Devolvido junto no <code>onSelect</code>. É o que carregava o par <code>(tipo, nodeId)</code> da versão antiga.'},
                    {nome: 'placeholder', tipo: 'string', padrao: "'Buscar por código ou descrição...'", desc: 'Do campo de busca.'},
                    {nome: 'codeLabel', tipo: 'string', padrao: "'Código'", desc: 'Cabeçalho da primeira coluna.'},
                    {nome: 'descriptionLabel', tipo: 'string', padrao: "'Descrição'", desc: 'Cabeçalho da segunda coluna.'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhum registro encontrado.'", desc: 'Texto da lista vazia.'},
                    {nome: 'selectText', tipo: 'string', padrao: "'Selecionar'", desc: 'Rótulo da ação em cada linha.'},
                    {nome: 'hiddenIdTooltip', tipo: 'string', padrao: "'Código sistêmico'", desc: 'Tooltip do <code>hiddenId</code>.'},
                    {nome: 'onClose', tipo: '() =&gt; void', padrao: '—', desc: 'Disparado em qualquer forma de fechamento.'}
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
            this._modal.destroy();
            this._modal = null;
        }
    }
};
