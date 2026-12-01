import {LazySections} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const COLUNAS_PECAS = [
    {field: 'CODIGO', label: 'Código', order: 1, defaultWidth: 100},
    {field: 'DESCRICAO', label: 'Descrição', order: 2, defaultWidth: 240},
    {field: 'QTD', label: 'Qtd.', order: 3, defaultWidth: 80}
];

const DADOS = {
    pecas: [
        {id: 1, CODIGO: 'RL-6205', DESCRICAO: 'Rolamento 6205 2RS', QTD: 2},
        {id: 2, CODIGO: 'CR-A42', DESCRICAO: 'Correia em V A42', QTD: 1},
        {id: 3, CODIGO: 'GR-EP2', DESCRICAO: 'Graxa EP2 (kg)', QTD: 0.5}
    ],
    horas: {
        columns: [
            {field: 'TECNICO', label: 'Técnico', order: 1, defaultWidth: 160},
            {field: 'INICIO', label: 'Início', order: 2, defaultWidth: 140},
            {field: 'HORAS', label: 'Horas', order: 3, defaultWidth: 80}
        ],
        rows: [
            {id: 1, TECNICO: 'Ana Lima', INICIO: '02/12 08:00', HORAS: 3.5},
            {id: 2, TECNICO: 'Bruno Sá', INICIO: '02/12 13:30', HORAS: 2}
        ]
    },
    vazia: []
};

const SECOES = [
    {id: 'pecas', title: 'Peças aplicadas', subtitle: 'colunas fixas na seção', icon: 'clipboard-list', columns: COLUNAS_PECAS},
    {id: 'horas', title: 'Horas apontadas', subtitle: 'colunas devolvidas pela carga', icon: 'clock'},
    {id: 'vazia', title: 'Sem registros', subtitle: 'carga devolve []', icon: 'file-text',
        columns: [{field: 'X', label: 'Coluna', order: 1}]},
    {id: 'falha', title: 'Seção com falha', subtitle: 'a carga rejeita', icon: 'alert-triangle'}
];

export default {
    id: 'lazy-sections',
    nome: 'LazySections',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Cards recolhíveis com uma grade somente leitura carregada sob demanda.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        let atraso = 800;
        let versao = 1;

        const secoes = new LazySections({
            sections: SECOES,
            loadSection: (secao, {signal}) => new Promise((resolve, reject) => {
                log.log('loadSection("' + secao.id + '") v' + versao);
                const v = versao;
                const t = setTimeout(() => {
                    if (secao.id === 'falha') {
                        reject(new Error('o servidor respondeu 500'));
                        return;
                    }
                    const dados = DADOS[secao.id];
                    if (Array.isArray(dados)) {
                        resolve(dados.map((l) => v > 1 && l.QTD != null ? {...l, QTD: l.QTD * v} : l));
                    } else {
                        resolve(dados);
                    }
                }, atraso);
                signal.addEventListener('abort', () => {
                    clearTimeout(t);
                    log.log('abort("' + secao.id + '")');
                });
            }),
            errorText: (erro, secao) => 'Não foi possível carregar "' + secao.title + '": ' + erro.message,
            gridOptions: {plain: false},
            onToggle: (id, aberta) => log.log('onToggle("' + id + '", ' + aberta + ')'),
            onStatusChange: (id, status) => log.log('onStatusChange("' + id + '", "' + status + '")'),
            onRowSelect: (row, s) => log.log('onRowSelect(' + (row ? '#' + row.id : 'null') + ', "' + s.id + '")'),
            onRowOpen: (row, s) => log.log('onRowOpen(#' + row.id + ', "' + s.id + '")')
        });
        this._secoes = secoes;

        const knobs = controles([
            {chave: 'atraso', rotulo: 'atraso da carga (ms)', tipo: 'faixa', valor: 800, min: 0, max: 3000, passo: 100},
            {chave: 'plain', rotulo: 'gridOptions.plain', tipo: 'bool', valor: false}
        ], (v) => aplicar(v));

        function aplicar(v) {
            atraso = Number(v.atraso);
            secoes.options.gridOptions = {plain: v.plain};
            secoes.mount(alvo);
        }

        const btnReload = h('button.doc-chip', {type: 'button', texto: 'reload()'});
        btnReload.addEventListener('click', () => {
            versao++;
            log.log('reload() — v' + versao);
            secoes.reload();
        });

        const btnExpandir = h('button.doc-chip', {type: 'button', texto: 'expand("pecas")'});
        btnExpandir.addEventListener('click', () => secoes.expand('pecas'));

        queueMicrotask(() => aplicar(knobs.valores));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'LazySections',
                lead: 'Lista de cards recolhíveis, um por seção, cada um com um <a href="#/data-grid">DataGrid</a> '
                    + 'somente leitura cujos dados só são buscados quando o usuário abre o card.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('genérico', 'ok'),
                    badge('origem: SkVinculoGenericoController')
                ]
            }),

            secao('Demonstração',
                p('Abra os cards: o primeiro expandir de cada um dispara <code>loadSection</code> (simulado com '
                    + '<code>setTimeout</code>); recolher e abrir de novo usa o cache. <code>reload()</code> invalida '
                    + 'tudo e recarrega só as abertas — clique durante uma carga para ver o <code>abort</code>.'),
                demo({
                    titulo: 'LazySections',
                    conteudo: alvo,
                    acoes: [btnReload, btnExpandir],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {LazySections} from '@sk-tecnologia/dev-kit-ui';

const secoes = new LazySections({
    sections: [
        {id: 'pecas', title: 'Peças', icon: 'clipboard-list', columns},
        {id: 'horas', title: 'Horas', expanded: true}
    ],
    // chamado UMA vez por seção, no primeiro expandir (ou até reload())
    loadSection: (section, {signal}) =>
        fetch('/api/os/' + numOs + '/' + section.id, {signal})
            .then((r) => r.json()),            // {columns?, rows} ou rows
    gridOptions: {storageKey: 'os-secoes'},    // vira 'os-secoes-<id>'
    onRowOpen: (row, section) => abrir(section.id, row)
});
secoes.mount(document.getElementById('secoes'));

// trocou o registro pai: descarta o cache e recarrega as abertas
secoes.reload();
`},
                        {rotulo: 'react', codigo: `
import {LazySections} from '@sk-tecnologia/dev-kit-ui-react';

function Secoes({numOs}) {
    const ref = useRef();
    useEffect(() => ref.current?.reload(), [numOs]);

    return (
        <LazySections ref={ref}
            sections={secoes}
            loadSection={(s, {signal}) => api.listar(numOs, s.id, {signal})}
            onRowOpen={(row, s) => abrir(s.id, row)} />
    );
}
`}
                    ]
                })
            ),

            secao('Ciclo de cada seção',
                lista([
                    '<code>idle</code> → <code>loading</code> → <code>loaded</code> | <code>error</code>.',
                    'A carga roda <strong>uma vez</strong> por seção. Recolher e expandir não busca de novo; só <code>reload()</code> invalida.',
                    'Erro <strong>não</strong> fica em cache: o botão "Tentar novamente" (ou expandir de novo) refaz a carga.',
                    'Cada carga leva um token. Resposta que chega depois de <code>reload()</code> ou <code>destroy()</code> é descartada '
                        + 'e o <code>signal</code> é abortado — uma resposta lenta nunca sobrescreve a mais nova.',
                    'Remontar com <code>sections</code> novo preserva estado e cache por <code>id</code>; seção que saiu da lista é descartada.'
                ]),
                nota('Estados "indisponíveis" (sem tabela vinculada, registro ainda não salvo) eram textos fixos na origem. '
                    + 'Aqui o host faz <code>loadSection</code> rejeitar com a mensagem e usa <code>errorText</code> como função.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new LazySections(options)', retorno: 'LazySections', desc: 'As options ficam em <code>.options</code>.'},
                    {nome: 'mount(containerEl)', desc: 'Renderiza; idempotente. Chame de novo depois de alterar <code>.options</code>.'},
                    {nome: 'reload(sectionId?)', desc: 'Invalida o cache (de uma ou de todas) e recarrega as expandidas.'},
                    {nome: 'expand(sectionId) / collapse(sectionId)', desc: 'Abre/fecha; abrir uma seção <code>idle</code> dispara a carga.'},
                    {nome: 'isExpanded(sectionId)', retorno: 'boolean', desc: ''},
                    {nome: 'getStatus(sectionId)', retorno: "'idle' | 'loading' | 'loaded' | 'error' | null", desc: ''},
                    {nome: 'destroy()', desc: 'Descarta cargas pendentes, destrói as grades e solta o listener.'}
                ]),
                sub('Dados'),
                tabelaApi([
                    {nome: 'sections', tipo: 'LazySection[]', padrao: '[]', desc: '<code>{id, title, subtitle?, icon?, columns?, expanded?}</code>.'},
                    {nome: 'loadSection', tipo: '(section, {signal}) =&gt; Promise&lt;{columns?, rows} | rows&gt;', padrao: '—', desc: '<code>columns</code> devolvido tem precedência sobre o da seção.'},
                    {nome: 'gridOptions', tipo: 'DataGridOptions', padrao: '—', desc: 'Repassadas ao DataGrid de cada seção. <code>storageKey</code> ganha o sufixo <code>-&lt;id&gt;</code>.'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhum registro'", desc: 'Grade sem linhas.'},
                    {nome: 'errorText', tipo: 'string | (error, section) =&gt; string', padrao: "'Falha ao carregar os dados.'", desc: ''},
                    {nome: 'loadingText / retryText', tipo: 'string', padrao: "'Carregando…' / 'Tentar novamente'", desc: ''}
                ]),
                sub('Callbacks'),
                tabelaApi([
                    {nome: 'onToggle', tipo: '(sectionId, expanded) =&gt; void', padrao: '—', desc: 'Só quando o estado muda (clique ou expand/collapse).'},
                    {nome: 'onStatusChange', tipo: '(sectionId, status) =&gt; void', padrao: '—', desc: ''},
                    {nome: 'className', tipo: 'string', padrao: '—', desc: 'Classe(s) extra(s) na raiz <code>.dk-lazy-sections</code> (no React, use o <code>className</code> do container).'},
                    {nome: 'sectionClassName', tipo: 'string | (section) =&gt; string', padrao: '—', desc: 'Classe(s) extra(s) em cada item — para alinhar ao visual de cards do host.'},
                    {nome: 'headerClassName', tipo: 'string', padrao: '—', desc: 'Classe(s) extra(s) no cabeçalho.'},
                    {nome: 'renderTitle', tipo: '(section) =&gt; string', padrao: '—', desc: 'HTML cru do bloco de título (no lugar de title + subtitle; ícone e chevron continuam). Escape o que vier de dado; nada interativo (fica dentro do &lt;button&gt;).'},
                    {nome: 'onRowSelect', tipo: '(row | null, section) =&gt; void', padrao: '—', desc: ''},
                    {nome: 'onRowOpen', tipo: '(row, section) =&gt; void', padrao: '—', desc: 'Duplo clique.'}
                ])
            ),

            secao('Notas de porte',
                p('A origem (<code>SkVinculoGenericoController</code>) era presa a <code>ApiService</code>, a '
                    + '<code>obterChave()</code> (número da OS/nota) e ao modal de configuração de abas. Tudo isso '
                    + 'ficou com o host: o componente recebe as seções prontas e uma função de carga.'),
                p('Mudou também: título/subtítulo escapados (iam crus no innerHTML), cabeçalho virou '
                    + '<code>&lt;button&gt;</code> com <code>aria-expanded</code>, erro ganhou estado visível com '
                    + 'retry (antes era só toast e a aba ficava marcada como carregada, sem nova tentativa).')
            )
        );
    },

    destruir() {
        if (this._secoes) {
            this._secoes.destroy();
            this._secoes = null;
        }
    }
};
