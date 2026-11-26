import {SkFiltroLateral, SkSearchModal} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const TECNICOS = [
    {codigo: 7, descricao: 'Ana Lima'},
    {codigo: 8, descricao: 'Bruno Sá'},
    {codigo: 9, descricao: 'Carla Reis'}
];

const SECOES = [
    {
        titulo: 'Identificação',
        campos: [
            {codCampo: 'numero', label: 'Número da OS', tipo: 'numero'},
            {codCampo: 'titulo', label: 'Título contém'},
            {codCampo: 'situacao', label: 'Situação', tipo: 'lista', obrigatorio: true,
                opcoes: [
                    {valor: 'A', descricao: 'Aberta'},
                    {valor: 'F', descricao: 'Fechada'},
                    {valor: 'C', descricao: 'Cancelada'}
                ]}
        ]
    },
    {
        titulo: 'Período',
        campos: [
            {codCampo: 'dtAbertura', label: 'Abertura', tipo: 'periodo'},
            {codCampo: 'dtPrevista', label: 'Prevista para', tipo: 'data'}
        ]
    },
    {
        titulo: 'Responsável',
        campos: [
            {codCampo: 'tecnico', label: 'Técnico', tipo: 'pesquisa',
                pesquisarFn: (termo) => Promise.resolve({
                    itens: TECNICOS.filter(
                        (t) => !termo || t.descricao.toLowerCase().includes(String(termo).toLowerCase())
                    )
                })}
        ]
    }
];

export default {
    id: 'sk-filtro-lateral',
    nome: 'SkFiltroLateral',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Painel lateral colapsável "Filtros rápidos", dirigido por configuração.',

    render() {
        const log = consoleEventos();
        const modal = new SkSearchModal();
        this._modal = modal;

        const painel = h('div', {
            style: 'width:320px;height:420px;border:1px solid var(--sk-border);'
                + 'border-radius:12px;overflow:hidden'
        });

        const filtros = new SkFiltroLateral({
            secoes: SECOES,
            pesquisaLookup: modal,
            valoresIniciais: {situacao: 'A'},
            onAplicar: (valores) => log.log('onAplicar(' + JSON.stringify(valores) + ')'),
            botoesRodape: [
                {label: 'Nova OS', icone: 'plus', onClick: () => log.log('botoesRodape[0].onClick()')}
            ]
        });
        this._filtros = filtros;
        filtros.mount(painel);

        const btnValores = h('button.doc-chip', {type: 'button', texto: 'valores()'});
        btnValores.addEventListener('click', () => log.log('valores() → ' + JSON.stringify(filtros.valores())));

        const btnLimpar = h('button.doc-chip', {type: 'button', texto: 'limpar()'});
        btnLimpar.addEventListener('click', () => {
            filtros.limpar();
            log.log('limpar()');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'SkFiltroLateral',
                lead: 'Painel dirigido por configuração: seções × campos, com accordion de seção única, "Aplicar" fixo no '
                    + 'topo e botões de rodapé fixos embaixo.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('6 tipos de campo'),
                    badge('amarras #1 e #3 resolvidas', 'ok'),
                    badge('341 + 193 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Abra outra seção: a anterior fecha. O que você digitou sobrevive. '
                    + 'Clique na lupa de <strong>Técnico</strong> para ver o lookup integrado ao '
                    + '<a href="#/sk-search-modal">SkSearchModal</a>.'),
                demo({
                    titulo: 'SkFiltroLateral',
                    xadrez: true,
                    conteudo: painel,
                    acoes: [btnValores, btnLimpar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkFiltroLateral, SkSearchModal} from '@sk-ui/core';

// Uma instância de lookup compartilhada com o resto da tela.
const lookup = new SkSearchModal();

const filtros = new SkFiltroLateral({
    secoes: [{
        titulo: 'Identificação',
        campos: [
            {codCampo: 'numero', label: 'Número', tipo: 'numero'},
            {codCampo: 'situacao', label: 'Situação', tipo: 'lista',
             opcoes: [{valor: 'A', descricao: 'Aberta'}]}
        ]
    }, {
        titulo: 'Período',
        campos: [{codCampo: 'dtAbertura', label: 'Abertura', tipo: 'periodo'}]
    }],
    pesquisaLookup: lookup,
    valoresIniciais: {situacao: 'A'},
    onAplicar: (valores) => recarregar(valores),
    botoesRodape: [{label: 'Nova OS', icone: 'plus', onClick: () => novo()}]
});

filtros.mount(document.getElementById('aside'));

filtros.valores();   // lê o DOM agora, inclusive o que ainda não foi aplicado
filtros.limpar();
`},
                        {rotulo: 'campo pesquisa', codigo: `
// O contrato do lookup: uma função que recebe o termo e devolve itens.
{
    codCampo: 'tecnico',
    label: 'Técnico',
    tipo: 'pesquisa',
    pesquisarFn: async (termo) => {
        const resposta = await api.buscarTecnicos(termo);
        return {itens: resposta.map((t) => ({codigo: t.cod, descricao: t.nome}))};
    }
}

// valores() devolve os DOIS lados:
// {tecnico: '7', tecnico_DESC: 'Ana Lima'}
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
                            h('th', {texto: 'chave(s) em valores()'})
                        )),
                        h('tbody', ...[
                            ['texto', 'input de texto (default)', '<code>codCampo</code>'],
                            ['numero', 'input[type=number]', '<code>codCampo</code>'],
                            ['lista', 'select com "Todos" na frente, via <a href="#/sk-custom-select">SkCustomSelect</a>', '<code>codCampo</code>'],
                            ['data', 'campo com calendário, via <a href="#/sk-date-picker">SkDatePicker</a>', '<code>codCampo</code>'],
                            ['periodo', '<strong>dois</strong> campos de data lado a lado', '<code>codCampoInicio</code> e <code>codCampoFim</code>'],
                            ['pesquisa', 'lupa + código + descrição, via <a href="#/sk-search-modal">SkSearchModal</a>', '<code>codCampo</code> e <code>codCampo_DESC</code>']
                        ].map(([t, w, k]) => h('tr',
                            h('td.doc-tabela-nome', {texto: t}),
                            h('td', {html: w}),
                            h('td', {html: k})
                        )))
                    )
                ),
                nota('<code>obrigatorio: true</code> apenas marca o rótulo com asterisco — o componente <strong>não valida</strong>. '
                    + 'Quem decide o que fazer com campo vazio é quem recebe o <code>onAplicar</code>.')
            ),

            secao('Como o estado funciona',
                p('O componente <strong>não</strong> guarda o que está sendo digitado a cada tecla: '
                    + '<code>valores()</code> sempre lê o DOM atual, via <code>[data-campo]</code>. O cache interno existe '
                    + 'só para <em>sobreviver</em> a um re-render próprio — toggle de seção, <code>limpar()</code>, '
                    + 'escolha no lookup —, capturando o DOM antes de redesenhar.'),
                lista([
                    '<strong>Accordion de seção única:</strong> abrir uma fecha as demais. Clicar na aberta fecha todas.',
                    '<strong>"Aplicar" é fixo no topo</strong>, fora da área com scroll — por flexbox, não por <code>position: sticky</code>.',
                    '<strong>Só o botão dispara.</strong> Digitar não chama <code>onAplicar</code>.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkFiltroLateral(options?)', retorno: 'SkFiltroLateral', desc: '—'},
                    {nome: 'filtros.mount(containerEl)', desc: 'Renderiza e aplica SkCustomSelect e SkDatePicker nos campos.'},
                    {nome: 'filtros.valores()', retorno: 'Object', desc: 'Lê o DOM agora — reflete digitação em andamento, aplicada ou não.'},
                    {nome: 'filtros.limpar()', desc: 'Zera todos os campos, inclusive os dois lados de um período.'},
                    {nome: 'filtros.abrirSecao(indice)', desc: '<code>-1</code> fecha todas.'},
                    {nome: 'filtros.destruir()', desc: 'Solta listeners, date picker e debounce pendente.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'secoes', tipo: 'Array&lt;{titulo, campos}&gt;', padrao: '[]', desc: 'A configuração que dirige todo o painel.'},
                    {nome: 'valoresIniciais', tipo: 'Object', padrao: '{}', desc: 'Seed por <code>codCampo</code>.'},
                    {nome: 'onAplicar', tipo: '(valores) =&gt; void', padrao: '—', desc: 'Só no clique em "Aplicar".'},
                    {nome: 'botoesRodape', tipo: 'Array&lt;{label, icone, onClick}&gt;', padrao: '[]', desc: 'Fixos embaixo. Sem nenhum, o rodapé não é renderizado.'},
                    {nome: 'pesquisaLookup', tipo: 'SkSearchModal', padrao: '—', desc: 'Instância compartilhada com o resto da tela. Obrigatória se houver campo <code>pesquisa</code>.'},
                    {nome: 'secaoAberta', tipo: 'number', padrao: '0', desc: 'Índice da seção que começa aberta.'}
                ])
            ),

            secao('Notas de porte',
                nota('<strong>Bug corrigido.</strong> A descrição de um campo <code>pesquisa</code> era perdida a cada '
                    + 're-render interno: <code>_capturarValores()</code> só lê <code>[data-campo]</code>, e o input de '
                    + 'descrição não tinha esse atributo. Abrir a lupa de um campo — o que re-renderiza — apagava a '
                    + 'descrição já escolhida nos <em>outros</em> campos de pesquisa, deixando o código sem o rótulo ao '
                    + 'lado. Agora o input carrega <code>data-campo="&lt;cod&gt;_DESC"</code> e sobrevive ao ciclo.',
                    {tipo: 'aviso', rotulo: 'Bug da origem'}),
                p('<strong>Amarra #1:</strong> <code>window.SkCustomSelect</code>, <code>window.SkDatePicker</code> e '
                    + '<code>window.SkSearchModal</code> viraram imports. Com isso sumiu o <code>if (window.SkDatePicker)</code> '
                    + 'que silenciosamente deixava o campo de data sem calendário quando a tela esquecia de carregar o script.'),
                p('<strong>Amarra #3:</strong> <code>.form-input</code>, <code>.form-label</code>, <code>.input-cal-wrap</code>, '
                    + '<code>.btn-cal</code> e a família <code>.mms-lookup-*</code> moravam no CSS da <em>tela</em>. '
                    + 'Agora vêm do pacote ou do próprio componente.'),
                p('Os eventos passaram a ser delegados no container — antes era um <code>addEventListener</code> por botão, '
                    + 'religado a cada <code>_render()</code>, e <code>_render()</code> roda a cada toggle de seção.')
            )
        );
    },

    destruir() {
        if (this._filtros) {
            this._filtros.destruir();
            this._filtros = null;
        }
        if (this._modal) {
            this._modal.destruir();
            this._modal = null;
        }
    }
};
