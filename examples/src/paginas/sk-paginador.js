import {SkPaginador} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'sk-paginador',
    nome: 'SkPaginador',
    grupo: 'Layout',
    status: 'portado',
    resumo: 'Anterior / X–Y de Z / próximo, com seletor de registros por página.',

    render() {
        const alvo = h('div');
        const log = consoleEventos();

        const paginador = new SkPaginador({
            pagina: 1,
            tamanhoPagina: 10,
            total: 137,
            onMudarPagina: (e) => {
                log.log('onMudarPagina({pagina: ' + e.pagina + ', tamanhoPagina: ' + e.tamanhoPagina + '})');
                knobs.valores.pagina = e.pagina;
                knobs.valores.tamanhoPagina = e.tamanhoPagina;
                paginador.mount(alvo);   // o host decide quando re-renderizar
            }
        });

        const knobs = controles([
            {chave: 'total', rotulo: 'total', tipo: 'numero', valor: 137, min: 0, passo: 1},
            {chave: 'pagina', rotulo: 'pagina', tipo: 'numero', valor: 1, min: 1, passo: 1},
            {chave: 'tamanhoPagina', rotulo: 'tamanhoPagina', tipo: 'lista', valor: '10', opcoes: ['10', '20', '50', '100']}
        ], (v) => {
            paginador.options.total = Number(v.total);
            paginador.options.pagina = Number(v.pagina);
            paginador.options.tamanhoPagina = Number(v.tamanhoPagina);
            paginador.mount(alvo);
        });

        paginador.mount(alvo);

        // Palco 2: a regra de "some sozinho". A legenda fica FORA do container
        // montado - mount() faz innerHTML = '' e levaria junto o que estivesse
        // dentro dele.
        const alvoCabe = h('div');
        new SkPaginador({pagina: 1, tamanhoPagina: 10, total: 8}).mount(alvoCabe);
        const palcoCabe = h('div',
            alvoCabe,
            h('em', {
                style: 'color:var(--sk-text-faint);font-size:12.5px',
                texto: 'O container acima está vazio: total (8) ≤ tamanhoPagina (10).'
            })
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Layout',
                titulo: 'SkPaginador',
                lead: 'Zero regra de negócio: só dispara <code>onMudarPagina({pagina, tamanhoPagina})</code> e deixa quem '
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
                    titulo: 'SkPaginador',
                    conteudo: alvo,
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkPaginador} from '@sk-ui/core';

const el = document.getElementById('paginador');

const paginador = new SkPaginador({
    pagina: 1,
    tamanhoPagina: 10,
    total: 137,
    onMudarPagina: async ({pagina, tamanhoPagina}) => {
        const dados = await api.listar({pagina, tamanhoPagina});
        desenharGrade(dados);
        paginador.mount(el);     // re-render é responsabilidade do host
    }
});

paginador.mount(el);

// Total novo vindo do backend:
paginador.options.total = dados.total;
paginador.mount(el);
`},
                        {rotulo: 'react', codigo: `
import {SkPaginador} from '@sk-ui/react';

const [pagina, setPagina] = useState(1);
const [tamanhoPagina, setTamanhoPagina] = useState(10);

<SkPaginador
    pagina={pagina}
    tamanhoPagina={tamanhoPagina}
    total={137}
    onMudarPagina={({pagina, tamanhoPagina}) => {
        setPagina(pagina);
        setTamanhoPagina(tamanhoPagina);
    }}
/>
`}
                    ]
                })
            ),

            secao('Some quando não faz falta',
                p('Quando <code>total ≤ tamanhoPagina</code> (inclusive <code>total = 0</code>), o container fica vazio. '
                    + 'O paginador só aparece quando realmente há o que paginar, em vez de ocupar uma faixa fixa com "1–8 de 8".'),
                demo({titulo: 'total: 8, tamanhoPagina: 10', conteudo: palcoCabe})
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkPaginador(options?)', retorno: 'SkPaginador', desc: 'As options ficam em <code>paginador.options</code> e podem ser alteradas antes de um novo <code>mount()</code>.'},
                    {nome: 'paginador.mount(containerEl)', desc: 'Renderiza (ou esvazia) o container e liga os eventos por delegação.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'pagina', tipo: 'number', padrao: '1', desc: 'Página atual, base 1.'},
                    {nome: 'tamanhoPagina', tipo: 'number', padrao: '20', desc: 'Registros por página.'},
                    {nome: 'total', tipo: 'number', padrao: '0', desc: 'Total de registros no servidor — é daqui que sai o "de Z".'},
                    {nome: 'tamanhosPagina', tipo: 'number[]', padrao: '[10, 20, 50, 100]', desc: 'Opções do seletor.'},
                    {nome: 'onMudarPagina', tipo: '(e: {pagina, tamanhoPagina}) =&gt; void', padrao: '—', desc: 'Único evento. Trocar o tamanho da página sempre volta para a página 1.'}
                ])
            ),

            secao('Notas de porte',
                nota('Os eventos agora são ligados por <strong>delegação no container</strong>, que sobrevive ao '
                    + '<code>innerHTML</code> dos filhos. Chamar <code>mount()</code> N vezes no mesmo container não acumula listeners — '
                    + 'na origem, acumulava.'),
                p('Também mudou: <code>&lt;ion-icon&gt;</code> virou ícone inline, e a classe do <code>&lt;select&gt;</code> passou a ser '
                    + '<code>.sk-form-input</code>, definida pelo próprio pacote, em vez de depender da <code>.form-input</code> do CSS da tela host.')
            )
        );
    }
};
