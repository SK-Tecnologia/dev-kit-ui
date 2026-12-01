import {Pagination} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'pagination',
    nome: 'Pagination',
    grupo: 'Layout',
    status: 'portado',
    resumo: 'Anterior / X–Y de Z / próximo, com seletor de registros por página.',

    render() {
        const alvo = h('div');
        const log = consoleEventos();

        const pagination = new Pagination({
            page: 1,
            pageSize: 10,
            total: 137,
            onPageChange: (e) => {
                log.log('onPageChange({page: ' + e.page + ', pageSize: ' + e.pageSize + '})');
                knobs.valores.page = e.page;
                knobs.valores.pageSize = e.pageSize;
                pagination.mount(alvo);   // o host decide quando re-renderizar
            }
        });

        const knobs = controles([
            {chave: 'total', rotulo: 'total', tipo: 'numero', valor: 137, min: 0, passo: 1},
            {chave: 'page', rotulo: 'page', tipo: 'numero', valor: 1, min: 1, passo: 1},
            {chave: 'pageSize', rotulo: 'pageSize', tipo: 'lista', valor: '10', opcoes: ['10', '20', '50', '100']}
        ], (v) => {
            pagination.options.total = Number(v.total);
            pagination.options.page = Number(v.page);
            pagination.options.pageSize = Number(v.pageSize);
            pagination.mount(alvo);
        });

        pagination.mount(alvo);

        // Palco 2: a regra de "some sozinho". A legenda fica FORA do container
        // montado - mount() faz innerHTML = '' e levaria junto o que estivesse
        // dentro dele.
        const alvoCabe = h('div');
        new Pagination({page: 1, pageSize: 10, total: 8}).mount(alvoCabe);
        const palcoCabe = h('div',
            alvoCabe,
            h('em', {
                style: 'color:var(--dk-text-faint);font-size:12.5px',
                texto: 'O container acima está vazio: total (8) ≤ menor tamanho de pageSizes (10).'
            })
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Layout',
                titulo: 'Pagination',
                lead: 'Zero regra de negócio: só dispara <code>onPageChange({page, pageSize})</code> e deixa quem '
                    + 'instanciou decidir o que fazer — recarregar o backend, fatiar um array em memória, o que for.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('mount(container)'),
                    badge('delegação de eventos'),
                    badge('107 + 63 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique nas setas ou troque o tamanho da página. O componente <strong>não</strong> se redesenha sozinho: '
                    + 'quem chama é que decide re-montar depois de buscar os dados novos — por isso o <code>mount()</code> dentro da callback.'),
                demo({
                    titulo: 'Pagination',
                    conteudo: alvo,
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {Pagination} from '@sk-tecnologia/dev-kit-ui';

const el = document.getElementById('pagination');

const pagination = new Pagination({
    page: 1,
    pageSize: 10,
    total: 137,
    onPageChange: async ({page, pageSize}) => {
        const dados = await api.listar({page, pageSize});
        desenharGrade(dados);
        pagination.mount(el);     // re-render é responsabilidade do host
    }
});

pagination.mount(el);

// Total novo vindo do backend:
pagination.options.total = dados.total;
pagination.mount(el);
`},
                        {rotulo: 'react', codigo: `
import {Pagination} from '@sk-tecnologia/dev-kit-ui-react';

const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(10);

<Pagination
    page={page}
    pageSize={pageSize}
    total={137}
    onPageChange={({page, pageSize}) => {
        setPage(page);
        setPageSize(pageSize);
    }}
/>
`}
                    ]
                })
            ),

            secao('Some quando não faz falta',
                p('Quando o total cabe no <strong>menor</strong> tamanho de <code>pageSizes</code> (inclusive <code>total = 0</code>), o container fica vazio. '
                    + 'Com uma página só mas total maior que o menor tamanho (ex.: 100/página com 80 registros), somem só anterior/próximo: '
                    + 'o seletor fica, para o usuário conseguir voltar a um tamanho menor.'),
                demo({titulo: 'total: 8, pageSize: 10', conteudo: palcoCabe})
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new Pagination(options?)', retorno: 'Pagination', desc: 'As options ficam em <code>pagination.options</code> e podem ser alteradas antes de um novo <code>mount()</code>.'},
                    {nome: 'pagination.mount(containerEl)', desc: 'Renderiza (ou esvazia) o container e liga os eventos por delegação.'},
                    {nome: 'pagination.destroy()', desc: 'Solta os listeners do container.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'page', tipo: 'number', padrao: '1', desc: 'Página atual, base 1.'},
                    {nome: 'pageSize', tipo: 'number', padrao: '20', desc: 'Registros por página.'},
                    {nome: 'total', tipo: 'number', padrao: '0', desc: 'Total de registros no servidor — é daqui que sai o "de Z".'},
                    {nome: 'pageSizes', tipo: 'number[]', padrao: '[10, 20, 50, 100]', desc: 'Opções do seletor.'},
                    {nome: 'onPageChange', tipo: '(e: {page, pageSize}) =&gt; void', padrao: '—', desc: 'Único evento. Trocar o tamanho da página sempre volta para a página 1.'}
                ])
            ),

            secao('Notas de porte',
                nota('Os eventos agora são ligados por <strong>delegação no container</strong>, que sobrevive ao '
                    + '<code>innerHTML</code> dos filhos. Chamar <code>mount()</code> N vezes no mesmo container não acumula listeners — '
                    + 'na origem, acumulava.'),
                p('Também mudou: <code>&lt;ion-icon&gt;</code> virou ícone inline, e a classe do <code>&lt;select&gt;</code> passou a ser '
                    + '<code>.dk-form-input</code>, definida pelo próprio pacote, em vez de depender da <code>.form-input</code> do CSS da tela host.')
            )
        );
    }
};
