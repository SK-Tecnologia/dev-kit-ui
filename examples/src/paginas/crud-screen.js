import {CrudScreen} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

/* Banco em memória da demonstração -------------------------------------- */
const CLIENTES = [
    {code: 10, description: 'Usina Boa Vista', values: {RAZAO: 'USINA BOA VISTA S/A', CGC: '12345678000190', CIDADE: 'Uberaba', UF: 'MG', ATIVO: 'S', LIMITE: 50000}},
    {code: 11, description: 'Laticínios Serra', values: {RAZAO: 'LATICINIOS SERRA LTDA', CGC: '23456789000101', CIDADE: 'Patos de Minas', UF: 'MG', ATIVO: 'S', LIMITE: 12000}},
    {code: 12, description: 'Metalúrgica Andrade', values: {RAZAO: 'METALURGICA ANDRADE EIRELI', CGC: '34567890000112', CIDADE: 'Contagem', UF: 'MG', ATIVO: 'N', LIMITE: 0}},
    {code: 13, description: 'Fazenda Santa Rita', values: {RAZAO: 'ANTONIO RITA', CGC: '45678901234', CIDADE: 'Rio Verde', UF: 'GO', ATIVO: 'S', LIMITE: 8000.5}}
];
// Campos da "tabela vinculada" do cliente (no Sankhya viriam do dicionário pelo backend).
const CAMPOS_CLIENTE = [
    {field: 'RAZAO', label: 'Razão social'}, {field: 'CGC', label: 'CNPJ/CPF'},
    {field: 'CIDADE', label: 'Cidade'}, {field: 'UF', label: 'UF'},
    {field: 'ATIVO', label: 'Ativo', type: 'boolean'}, {field: 'LIMITE', label: 'Limite de crédito', type: 'decimal'}
];
let seq = 6;
const pedidos = [
    {id: 1, cliente: 10, clienteNome: 'Usina Boa Vista', status: 'A', entrega: '05/12/2026', obs: ''},
    {id: 2, cliente: 11, clienteNome: 'Laticínios Serra', status: 'F', entrega: '28/11/2026', obs: 'Entregue'},
    {id: 3, cliente: 12, clienteNome: 'Metalúrgica Andrade', status: 'A', entrega: '10/12/2026', obs: ''},
    {id: 4, cliente: 13, clienteNome: 'Fazenda Santa Rita', status: 'C', entrega: '', obs: 'Cliente desistiu'},
    {id: 5, cliente: 10, clienteNome: 'Usina Boa Vista', status: 'A', entrega: '15/12/2026', obs: ''}
];
const itens = {1: [{id: 1, produto: 'Rolamento 6205', qtd: 4}], 3: [{id: 2, produto: 'Correia A42', qtd: 2}]};
let seqItem = 3;
const STATUS = [{value: 'A', label: 'Aberto'}, {value: 'F', label: 'Faturado'}, {value: 'C', label: 'Cancelado'}];

/** "Servidor": esquema dos campos (o que viria do dicionário de dados). */
const SCHEMA = {
    tabs: [{id: 'geral', title: 'Geral'}, {id: 'entrega', title: 'Entrega'}],
    fields: [
        {field: 'id', label: 'Número', type: 'integer', readOnly: true, tab: 'geral'},
        {field: 'cliente', label: 'Cliente', type: 'lookup', required: true, tab: 'geral', descriptionField: 'clienteNome'},
        {field: 'status', label: 'Status', type: 'list', options: STATUS, tab: 'geral'},
        {field: 'entrega', label: 'Previsão de entrega', type: 'date', tab: 'entrega'},
        {field: 'obs', label: 'Observação', type: 'textarea', tab: 'entrega'},
        {field: 'vendedor', label: 'Vendedor', visible: false, tab: 'geral'}
    ]
};

const atraso = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms == null ? 250 : ms));

export default {
    id: 'crud-screen',
    nome: 'CrudScreen',
    grupo: 'Telas',
    status: 'portado',
    resumo: 'Listagem + cadastro + abas de vínculo com as configurações de grade, formulário e abas prontas.',

    render() {
        const log = consoleEventos();
        const alvo = h('div.doc-crud-demo');

        const tela = new CrudScreen({
            title: 'Pedidos',
            subtitle: 'Exemplo completo: filtros, grade, cadastro dinâmico e abas de vínculo',
            storageKey: 'exemplo-pedidos',
            columns: [
                {field: 'id', label: 'Número', defaultWidth: 100},
                {field: 'clienteNome', label: 'Cliente', defaultWidth: 240},
                {field: 'status', label: 'Status', defaultWidth: 120,
                    format: (r) => (STATUS.find((s) => s.value === r.status) || {}).label || r.status},
                {field: 'entrega', label: 'Entrega', defaultWidth: 120},
                {field: 'obs', label: 'Observação', visible: false}
            ],
            filters: [{title: 'Filtros rápidos', fields: [
                {field: 'status', label: 'Status', type: 'list', options: STATUS},
                {field: 'clienteNome', label: 'Cliente'}
            ]}],
            pageSize: 10,
            loadList: ({page, pageSize, filters}) => {
                log.log('loadList(page ' + page + ', ' + JSON.stringify(filters) + ')');
                const f = pedidos.filter((r) => (!filters.status || r.status === filters.status)
                    && (!filters.clienteNome || r.clienteNome.toLowerCase().includes(filters.clienteNome.toLowerCase())));
                return atraso({rows: f.slice((page - 1) * pageSize, page * pageSize), total: f.length});
            },
            loadSchema: () => {
                log.log('loadSchema() — carregamento dinâmico dos campos');
                return atraso(SCHEMA);
            },
            newRecord: () => ({status: 'A'}),
            saveRecord: (data, {isNew}) => {
                log.log('saveRecord(' + (isNew ? 'novo' : '#' + data.id) + ')');
                if (isNew) {
                    const novo = {...data, id: seq++};
                    pedidos.push(novo);
                    return atraso(novo);
                }
                Object.assign(pedidos.find((r) => r.id === data.id), data);
                return atraso({...data});
            },
            deleteRecords: (rows) => {
                log.log('deleteRecords(' + rows.map((r) => '#' + r.id).join(', ') + ')');
                rows.forEach((r) => pedidos.splice(pedidos.findIndex((x) => x.id === r.id), 1));
                return atraso(null);
            },
            // `searchFields`: a lupa abre em cartões (engrenagem escolhe até 8 campos, salvos no store da tela).
            lookups: {cliente: {
                search: (term) => atraso(CLIENTES.filter((c) => String(c.code) === term
                    || c.description.toLowerCase().includes(term.toLowerCase())), 150),
                searchFields: CAMPOS_CLIENTE,
                searchStoreKey: 'pesquisa:CLIENTE'
            }},
            recordTitle: (r, {isNew}) => (isNew ? 'Novo pedido' : 'Pedido ' + r.id + ' · ' + (r.clienteNome || '')),
            linkedTabs: {
                display: 'tabs',
                tabs: [
                    {id: 'itens', title: 'Itens', icon: 'layers',
                        fields: [
                            {field: 'produto', label: 'Produto', required: true},
                            {field: 'qtd', label: 'Quantidade', type: 'decimal', required: true}
                        ],
                        load: ({context}) => atraso((itens[context.id] || []).slice()),
                        save: (row, {context, isNew}) => {
                            const lista = itens[context.id] || (itens[context.id] = []);
                            if (isNew) {
                                lista.push({...row, id: seqItem++});
                            } else {
                                Object.assign(lista.find((x) => x.id === row.id), row);
                            }
                            return atraso(null);
                        },
                        remove: (rows, {context}) => {
                            itens[context.id] = (itens[context.id] || []).filter((x) => !rows.some((r) => r.id === x.id));
                            return atraso(null);
                        }},
                    {id: 'historico', title: 'Histórico', icon: 'clock',
                        fields: [{field: 'quando', label: 'Quando'}, {field: 'evento', label: 'Evento'}],
                        load: ({context}) => atraso([{id: 1, quando: '01/12/2026 09:12', evento: 'Pedido ' + context.id + ' criado'}])},
                    {id: 'docs', title: 'Documentos', icon: 'file-text',
                        render: (el, ctx) => {
                            el.innerHTML = '<p style="padding:12px;color:var(--dk-text-muted)">Corpo próprio da aba (ex.: FileGallery) — pedido '
                                + ctx.context.id + '.</p>';
                            ctx.setCount(0);
                        }}
                ]
            },
            onModeChange: (modo) => log.log('onModeChange("' + modo + '")'),
            onError: (m) => log.log('onError: ' + m),
            onSuccess: (m) => log.log('onSuccess: ' + m)
        });

        queueMicrotask(() => tela.mount(alvo));

        const limpar = h('button.doc-chip', {type: 'button', texto: 'limpar configurações salvas'});
        limpar.addEventListener('click', () => {
            ['grid', 'form', 'linkedTabs'].forEach((k) => localStorage.removeItem('dk-exemplo-pedidos:' + k));
            log.log('configurações removidas — recarregue a página');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Telas',
                titulo: 'CrudScreen',
                lead: 'A estrutura de tela padrão — <strong>listagem</strong> (filtros, faixa de ações, grade, paginação) e '
                    + '<strong>cadastro</strong> (resumo, formulário dinâmico, abas de vínculo) no mesmo card — num componente só, '
                    + 'com as três telas de configuração já ligadas e persistidas.',
                badges: [badge('novo', 'ok'), badge('genérico', 'ok'), badge('compõe 11 componentes')]
            }),
            secao('Demonstração',
                p('Duplo clique numa linha abre o cadastro (os campos vêm de <code>loadSchema</code>). A engrenagem da '
                    + 'listagem configura as colunas; a do cadastro, os campos do formulário; a das abas, as abas de vínculo. '
                    + 'Tudo fica salvo no <code>localStorage</code> (store padrão) — recarregue a página para conferir.'),
                demo({
                    titulo: 'CrudScreen',
                    conteudo: alvo,
                    acoes: [limpar],
                    log: log.el,
                    codigo: [{rotulo: 'vanilla', codigo: `
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui';

new CrudScreen({
    title: 'Pedidos', storageKey: 'pedidos',
    columns, filters,
    loadList: ({page, pageSize, filters, signal}) => api.listar(...),   // {rows, total}
    loadSchema: () => api.campos(),                 // campos dinâmicos (dicionário)
    saveRecord: (data, {isNew}) => api.salvar(data),
    deleteRecords: (rows) => api.excluir(rows),
    lookups: {cliente: {search: (t) => api.clientes(t), descriptionField: 'clienteNome'}},
    linkedTabs: {tabs: [
        {id: 'itens', title: 'Itens', fields, load, save, remove},
        {id: 'docs', title: 'Documentos', render: (el, ctx) => galeria(el, ctx)}
    ]}
}).mount(document.getElementById('tela'));
`}, {rotulo: 'react', codigo: `
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui-react';

const abas = useMemo(() => ({tabs: [...]}), []);
<CrudScreen title="Pedidos" storageKey="pedidos" columns={COLUNAS}
            loadList={api.listar} loadSchema={api.campos}
            saveRecord={api.salvar} linkedTabs={abas} />
`}]
                })
            ),
            secao('Carregamento dinâmico dos campos',
                lista([
                    '<code>loadSchema()</code> devolve o <strong>esquema</strong>: <code>{fields, tabs?}</code> com tipo, opções, obrigatório e protegido de origem.',
                    'A configuração salva (<code>store.get("form")</code>) guarda só <strong>apresentação</strong>: aba, ordem, rótulo, grupo, visível.',
                    '<code>mergeSchemaLayout</code> junta os dois: campo novo do esquema entra oculto (aparece em "Campos disponíveis"), campo que saiu é descartado, '
                        + 'e o layout só <em>aperta</em> obrigatório/protegido.',
                    'O mesmo vale por aba de vínculo (<code>fields</code> de cada aba × <code>store.get("linkedTabs")</code>).'
                ]),
                nota('Para guardar no servidor (por usuário, global), passe um <code>store</code> com <code>get(key)</code>/<code>set(key, value)</code> '
                    + 'devolvendo Promise. O pacote <code>@sk-tecnologia/dev-kit-ui-sankhya</code> traz o adaptador do motor de telas.')
            ),
            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'mount(el)', desc: 'Monta a tela; a primeira vez lê o store e carrega a lista.'},
                    {nome: 'reload()', desc: 'Recarrega a listagem (no cadastro, marca para recarregar na volta).'},
                    {nome: 'openRecord(row) / newRecord()', retorno: 'Promise<boolean>', desc: 'Abre o cadastro.'},
                    {nome: 'save() / deleteSelected()', retorno: 'Promise<boolean>', desc: 'Salvar com validação / excluir com confirmação.'},
                    {nome: 'backToList()', desc: 'Volta para a listagem.'},
                    {nome: 'applyFilters(values) / toggleFilters(open?)', desc: 'Filtros laterais.'},
                    {nome: 'openGridConfig() / openFormConfig() / openLinkedTabsConfig()', desc: 'As três configurações.'},
                    {nome: 'getMode() / getRecord() / getValues() / getLayout() / getColumns()', desc: 'Leitura do estado.'},
                    {nome: 'linkedTabs', retorno: 'LinkedTabs', desc: 'Instância das abas de vínculo.'}
                ]),
                sub('Principais opções'),
                tabelaApi([
                    {nome: 'columns / loadList', tipo: 'DataGridColumn[] / fn', padrao: '—', desc: 'Grade e carga paginada (<code>{rows, total}</code>).'},
                    {nome: 'filters', tipo: 'FilterPanel sections', padrao: '—', desc: 'Liga a lateral e o botão de filtros com contador.'},
                    {nome: 'loadSchema / schema / layout', tipo: 'fn / objeto', padrao: '—', desc: 'Campos do formulário.'},
                    {nome: 'saveRecord / deleteRecords / newRecord / loadRecord / validate', tipo: 'fn', padrao: '—', desc: 'Ciclo do registro.'},
                    {nome: 'renderHeader / recordTitle', tipo: 'fn', padrao: '—', desc: 'Resumo no topo do cadastro.'},
                    {nome: 'linkedTabs', tipo: '{tabs, loadTabs?, display?, editor?}', padrao: '—', desc: 'Abas de vínculo (ver LinkedTabs).'},
                    {nome: 'store / storageKey', tipo: '{get, set} / string', padrao: 'localStorage', desc: 'Onde as configurações ficam.'}
                ])
            )
        );
    },

    destroy() {}
};
