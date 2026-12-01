import {VERSION} from '@sk-tecnologia/dev-kit-ui';
import {h, p, nota, secao, sub, badge, cabecalho, codigo, lista} from '../ui.js';

/** Preenchido pelo registry para evitar import circular entre páginas. */
export const estado = {paginas: []};

export default {
    id: 'visao-geral',
    nome: 'Visão geral',
    grupo: 'Começar',
    status: 'doc',
    resumo: 'O que é a biblioteca, os dois caminhos de consumo e onde ela está.',

    render() {
        const componentes = estado.paginas.filter((pg) => pg.status === 'portado');

        const cards = componentes.map((pg) => h('a.doc-card', {href: '#/' + pg.id},
            h('span.doc-card-nome', {texto: pg.nome}),
            h('span.doc-card-desc', {texto: pg.resumo}),
            h('span.doc-card-rodape', badge(pg.grupo, 'neutro'))
        ));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Começar',
                titulo: 'dev-kit-ui',
                lead: 'Biblioteca de componentes de UI da SK Tecnologia. O núcleo é <strong>vanilla JS, zero dependências de runtime</strong>, '
                    + 'e serve dois consumidores muito diferentes pelo mesmo código-fonte.',
                badges: [
                    badge('v' + VERSION, 'ok'),
                    badge(componentes.length + ' componentes portados'),
                    badge('zero dependência de runtime', 'info'),
                    badge('ondas 0 a 6 concluídas', 'ok')
                ]
            }),

            secao('Os dois caminhos de consumo',
                p('Essa dupla é a restrição que dita toda a arquitetura: o addon Sankhya <strong>não tem bundler</strong>, '
                    + 'e um app React não quer saber do ERP. O mesmo fonte atende os dois porque o core não conhece framework nenhum.'),
                h('div.doc-grid',
                    h('div.doc-card',
                        h('span.doc-card-nome', {texto: 'Addon Sankhya'}),
                        h('span.doc-card-desc', {html: 'Add-on Studio HTML5, script clássico. Um único '
                            + '<code>&lt;script src="dev-kit-ui.global.js"&gt;</code> publica os componentes '
                            + 'em <code>window</code> sem o prefixo <code>Sk</code> (<code>window.SkToast</code> → <code>window.Toast</code>), '
                            + 'agregados em <code>window.DevKitUI</code> — ícones em <code>DevKitUI.icons</code>.'}),
                        h('span.doc-card-rodape', badge('IIFE', 'neutro'), badge('window.DevKitUI', 'neutro'))
                    ),
                    h('div.doc-card',
                        h('span.doc-card-nome', {texto: 'Projeto React'}),
                        h('span.doc-card-desc', {html: 'ESM via <code>@sk-tecnologia/dev-kit-ui-react</code>, com wrappers finos que embrulham o core '
                            + 'no ciclo de vida do React (re-mount quando as props mudam, limpeza no unmount).'}),
                        h('span.doc-card-rodape', badge('ESM', 'neutro'), badge('hooks', 'neutro'))
                    )
                )
            ),

            secao('Instalação',
                codigo([
                    {rotulo: 'react', codigo: `
npm install @sk-tecnologia/dev-kit-ui @sk-tecnologia/dev-kit-ui-react
`},
                    {rotulo: 'addon sankhya', codigo: `
# Copie o dist para dentro do addon:
cp -r packages/core/dist/ \\
      ../modulo-manutecao-skms-all-addon/vc/src/main/webapp/components/dev-kit-ui/

# Ou use o script do repositório:
./tools/sync-addon.sh
`},
                    {rotulo: 'desenvolvimento', codigo: `
npm install
npm run build          # core (esm + cjs + iife + css + .d.ts) e react
npm run dev:examples   # esta documentação         → http://localhost:5182
npm run dev:vanilla    # playground sem framework  → http://localhost:5180
npm run dev:react      # playground React          → http://localhost:5181
npm test               # Vitest + jsdom, nos 3 pacotes
npm run check          # build + testes + smoke do bundle IIFE
`}
                ])
            ),

            secao('Pacotes',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'pacote'}),
                            h('th', {texto: 'o que é'}),
                            h('th', {texto: 'estado'})
                        )),
                        h('tbody',
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '@sk-tecnologia/dev-kit-ui'}),
                                h('td', {html: 'Componentes vanilla + <a href="#/tokens">tokens CSS</a> + <a href="#/icones">registry de ícones</a> inline. Builds ESM, CJS e IIFE.'}),
                                h('td', badge('v' + VERSION, 'ok'))
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '@sk-tecnologia/dev-kit-ui-react'}),
                                h('td', {html: '<a href="#/react">Wrappers React</a>: 17 componentes e 12 hooks sobre o core.'}),
                                h('td', badge('v' + VERSION, 'ok'))
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '@sk-tecnologia/dev-kit-ui-sankhya'}),
                                h('td', {html: '<a href="#/sankhya-adapters">Adaptadores</a> do formato do ERP (dicionário, abas de vínculo, pesquisa, <code>{cod, desc}</code>, ícones de nível) e o <a href="#/backend-sankhya">backend</a> (<code>MTL_TELACONFIG</code> + motor de telas).'}),
                                h('td', badge('v' + VERSION, 'ok'))
                            )
                        )
                    )
                )
            ),

            secao('Componentes portados',
                p('Clique para ver a demo ao vivo, a API e as notas de porte de cada um. '
                    + 'O <a href="#/catalogo">catálogo completo</a> conta a origem de cada um.'),
                h('div.doc-grid', ...cards)
            ),

            secao('De onde vem',
                p('A origem é a pasta <code>vc/src/main/webapp/components/</code> do '
                    + '<code>modulo-manutecao-skms-all-addon</code>: 31 pastas, ~15.100 linhas, das quais 23 componentes estavam vivos. '
                    + 'Eles já seguiam um contrato uniforme — <code>options</code> + <code>mount(el)</code>, callbacks para fora, '
                    + 'nenhum conhecimento de Angular — e é essa disciplina que tornou a extração viável.'),
                nota('A API pública é toda em <strong>inglês</strong> (componentes, métodos, opções, callbacks <code>on*</code>, '
                    + 'enums e classes <code>.dk-*</code>); comentários, documentação e textos de tela seguem em português. '
                    + 'As regras e as tabelas de nome antigo → novo estão em <code>docs/CONVENCOES.md</code>.'),
                nota('Esta documentação aponta para o <strong>fonte</strong> dos pacotes, não para <code>dist/</code>: '
                    + 'editar um componente recarrega a página na hora.')
            ),

            secao('Como ler uma página de componente',
                lista([
                    '<strong>Demonstração</strong> — o componente de verdade, rodando. Os controles abaixo do palco alteram as <code>options</code> ao vivo.',
                    '<strong>Console de eventos</strong> — o que o componente avisa para fora. É aqui que se entende o contrato: o visual mostra o que ele desenha, o console mostra o que ele notifica.',
                    '<strong>Código</strong> — logo abaixo do exemplo, em abas por consumidor (vanilla, React, addon), com botão de copiar.',
                    '<strong>Nesta página</strong> — o índice à direita acompanha a rolagem.',
                    '<strong>API</strong> — opções e métodos, com tipo e padrão.',
                    '<strong>Notas de porte</strong> — o que mudou em relação ao addon, e por quê. É o que evita refazer uma decisão já tomada.'
                ])
            )
        );
    }
};
