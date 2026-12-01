import {h, p, nota, secao, sub, badge, cabecalho, codigo, lista} from '../ui.js';

const DECISOES = [
    {
        n: 1,
        titulo: 'O core é vanilla, e continua vanilla',
        corpo: [
            'Os componentes da origem já são framework-free: <code>options</code> + <code>mount(el)</code>, innerHTML + rewire, '
                + 'callbacks para fora, nenhum conhecimento de Angular ou de <code>ServiceProxy</code>. Essa disciplina é o que '
                + 'torna a extração viável — e é o que permite que o mesmo código sirva uma tela Angular do Sankhya e um app React.',
            '<strong>Nenhuma dependência de runtime no core.</strong> Framework entra só nos pacotes de wrapper.'
        ],
        porque: 'Por que não reescrever em React e gerar web components: o addon não pode consumir React (não tem bundler nem '
            + 'build step), e web components trariam Shadow DOM — que isolaria justamente o CSS que a tela Sankhya ao redor '
            + 'precisa compartilhar.'
    },
    {
        n: 2,
        titulo: 'Três formatos de saída, um código-fonte',
        tabela: [
            ['dist/dev-kit-ui.js', 'ESM', 'React, Vite, Next, Webpack'],
            ['dist/dev-kit-ui.cjs', 'CommonJS', 'Node, ferramentas legadas, Jest'],
            ['dist/dev-kit-ui.global.js', 'IIFE', 'Addon Sankhya (<code>&lt;script src&gt;</code>)'],
            ['dist/dev-kit-ui.css', 'CSS', 'ambos'],
            ['dist/types/', '.d.ts', 'autocomplete e type-check']
        ],
        corpo: [
            'O build IIFE publica os globais <code>window.Toast</code>, <code>window.ConfirmDialog</code>, … — '
                + 'os nomes do addon <strong>sem o prefixo <code>Sk</code></strong> e sem apelidos de compatibilidade. Migrar uma tela é '
                + 'trocar 23 tags <code>&lt;script&gt;</code> por uma só e atualizar nos controllers os nomes antigos — de global '
                + '<strong>e</strong> de método/opção, porque a API foi traduzida (§10). Tudo também fica agregado em '
                + '<code>window.DevKitUI</code>, com os ícones em <code>DevKitUI.icons</code> e as funções de cor em <code>DevKitUI.colorUtils</code>.',
            '<code>src/global.js</code> importa de <code>./index.js</code> (e não dos componentes diretamente) para que o CSS emitido '
                + 'pelos dois builds seja idêntico — caso contrário o arquivo global sairia sem os tokens e as classes base.'
        ]
    },
    {
        n: 3,
        titulo: 'Tipos por JSDoc, não TypeScript',
        corpo: [
            'O código é JavaScript com JSDoc; o <code>.d.ts</code> é gerado por <code>tsc --allowJs --emitDeclarationOnly</code>.',
            'Quando a decisão foi tomada faltavam ~13.000 linhas para portar, incluindo arquivos de 1.000+ linhas. Converter tudo para TS multiplicaria o custo '
                + 'e o risco de regressão de um porte que, de resto, é quase cópia. JSDoc entrega autocomplete e tipos publicados sem '
                + 'transformar o porte em reescrita.'
        ],
        porque: 'Se um dia o core virar TS, será por decisão própria, não por efeito colateral da extração.'
    },
    {
        n: 4,
        titulo: 'Tokens CSS, não cores literais',
        corpo: [
            '<code>src/styles/tokens.css</code> é a fonte única. Nenhum componente usa cor literal — sempre <code>var(--dk-*)</code>. '
                + 'Ver <a href="#/tokens">Tokens</a>.',
            'Na origem, os mesmos <code>--mms-*</code> estavam <strong>duplicados no topo dos 7 CSS de tela</strong>, e o '
                + '<code>#00e277</code> aparecia hardcoded dentro de componentes.'
        ],
        codigo: '--dk-brand: var(--mms-brand, #22c55e);'
    },
    {
        n: 5,
        titulo: 'Ícones inline, e nenhum Tailwind',
        corpo: [
            'A origem carrega <strong>três</strong> coisas por CDN em runtime: <code>cdn.tailwindcss.com</code> (injetado por JS), '
                + '<code>unpkg.com/lucide@latest</code> e os dois scripts do Ionicons. Isso quebra sob CSP restritiva, quebra offline, '
                + 'e <code>lucide@latest</code> significa que um release de terceiro pode mudar o visual do produto sem aviso. '
                + 'Ver <a href="#/icones">Ícones</a>.',
            '<strong>Tailwind foi retirado do core.</strong> A decisão original era mantê-lo em build-time com <code>preflight</code> '
                + 'desligado; o primeiro componente portado que usa utilitárias (<a href="#/custom-select">CustomSelect</a>) mostrou o furo: '
                + 'as classes que o markup usa são <code>hidden</code>, <code>relative</code>, <code>w-full</code>, <code>truncate</code>, '
                + '<code>flex-1</code>, <code>bg-white</code>… Emitir essas classes no CSS de uma biblioteca é despejar nomes genéricos no '
                + 'namespace global de quem a consome.',
            'As duas saídas eram <code>prefix: "dk-"</code> no Tailwind ou CSS próprio. Ambas exigem reescrever o mesmo markup, mas a '
                + 'segunda não carrega uma dependência de build. Então: <strong>cada componente traz o próprio CSS, com classes '
                + 'prefixadas</strong>.'
        ],
        porque: 'Consequência para os próximos portes: as ~33 utilitárias do DataGrid e as 16 do Tree viram CSS do componente. '
            + 'É trabalho mecânico e o resultado é um CSS menor e auditável.'
    },
    {
        n: 6,
        titulo: 'Classes de chassi vêm junto',
        corpo: [
            '<code>.form-input</code>, <code>.form-label</code>, <code>.custom-scrollbar</code>, <code>.checkbox-custom</code>: a origem '
                + 'usava essas classes dentro dos componentes mas as definia no CSS de cada <em>tela</em>. '
                + '<strong>Um componente que só fica certo se a tela trouxer o CSS dele não é reusável.</strong>',
            '<code>src/styles/base.css</code> define as versões <code>.dk-*</code> e mantém os nomes antigos como alias, para o markup '
                + 'existente do addon não quebrar durante a transição.'
        ]
    },
    {
        n: 7,
        titulo: 'A fronteira core × sankhya',
        corpo: [
            'Fica em <code>@sk-tecnologia/dev-kit-ui-sankhya</code> o que conhece o modelo de dados do ERP '
                + '(dicionário, formato de abas/campos de tela, <code>MTL_TELACONFIG</code>) ou exige um <code>ApiService</code> com '
                + 'métodos específicos.',
            'O plano punha ali <code>PainelDinamico</code>, <code>ScreenConfigModal</code>, <code>VinculoConfigModal</code> e '
                + '<code>VinculoGenericoController</code>. No porte, a regra foi aplicada ao <strong>código</strong>, não ao componente: '
                + 'o que conhecia o ERP era só a ponta (a chamada ao <code>ApiService</code> e o formato da resposta). Cortada a ponta, o resto '
                + 'entrou no core como <a href="#/dynamic-panel">DynamicPanel</a>, <a href="#/field-layout-editor">FieldLayoutEditor</a> e '
                + '<a href="#/lazy-sections">LazySections</a>. Em <code>@sk-tecnologia/dev-kit-ui-sankhya</code> ficam os <strong>adaptadores</strong> '
                + 'do formato do ERP (<code>codMap</code>/<code>codMapPai</code>, tipos <code>PESQUISA</code>/<code>INTEIRO</code>, '
                + '<code>{cod, desc}</code>, <code>SEQUENCIA</code>) e o catálogo de ícones de nível (<code>mapLevelIcon</code>; os glifos ficaram no <a href="#/icones">registro do core</a>). '
                + 'O backend (tabela e motor de telas) está em <a href="#/backend-sankhya">Backend Sankhya</a>.',
            'O pacote continua usando o core (grid, toolbar, tokens) — só não é publicado como parte dele. O core precisa servir um '
                + 'projeto React que não tem Sankhya nenhum atrás; contrabandear o contrato do ERP para dentro dele tornaria a fronteira '
                + 'invisível e, em pouco tempo, inexistente.'
        ]
    },
    {
        n: 8,
        titulo: 'Sem binding reativo — e o que isso significa em React',
        corpo: [
            'O core não observa nada: <code>mount()</code> reconstrói via <code>innerHTML</code>. O wrapper React traduz isso para '
                + '"re-mount quando as props mudarem" (<code>useComponent</code>), que é o contrato que um componente React precisa '
                + 'oferecer. Ver <a href="#/react">Wrappers React</a>.',
            '<strong>Exceção deliberada:</strong> <a href="#/info-card">InfoCard</a> com <code>children</code> usa '
                + '<code>createPortal</code> para o React renderizar o corpo de verdade dentro do chassi desenhado pelo core — '
                + 'sem innerHTML, preservando estado e eventos. Esse é o padrão a seguir quando um componente portado tiver slot de conteúdo.'
        ]
    },
    {
        n: 9,
        titulo: 'Z-index em um lugar só',
        corpo: [
            '<code>--dk-z-dropdown: 10000</code>, <code>--dk-z-tooltip: 10001</code>, <code>--dk-z-modal: 10020</code>, '
                + '<code>--dk-z-toast: 10050</code>. Na origem esses números estavam espalhados por arquivo. Centralizados, dá para '
                + 'auditar as sobreposições de uma vez e o host pode deslocar a faixa inteira se precisar conviver com o z-index de outro app.'
        ]
    },
    {
        n: 10,
        titulo: 'API pública em inglês',
        corpo: [
            'Depois do porte, toda a API pública foi traduzida: nomes de componente (<code>Paginador</code> → <code>Pagination</code>, '
                + '<code>FiltroColuna</code> → <code>ColumnFilter</code>, <code>FiltroLateral</code> → <code>FilterPanel</code>, '
                + '<code>CamposDinamicos</code> → <code>DynamicFields</code>, <code>AgendaTecnicos</code> → <code>ResourceSchedule</code>, '
                + '<code>TreeEstrutura</code> → <code>TreeStructure</code>), pastas e arquivos em kebab-case, métodos (<code>destroy</code>, '
                + '<code>open</code>/<code>close</code>, <code>isOpen</code>, <code>init</code>, <code>getValues</code>), opções, callbacks '
                + '<code>on*</code>, enums (<code>\'date\' | \'datetime\' | \'time\'</code>), classes <code>.dk-&lt;componente&gt;-*</code> '
                + 'e ícones (<code>iconSvg</code>, <code>ICONS</code>, <code>registerIcon</code>, <code>renderIcons</code>).',
            'Comentários, documentação e textos exibidos ao usuário continuam em português. As regras e as tabelas de nome antigo → novo '
                + 'estão em <code>docs/CONVENCOES.md</code>, que vale para todo componente novo.'
        ],
        porque: 'O mesmo componente serve um app React, onde a convenção de props é inglês; a mistura (<code>options.linhas</code> ao lado '
            + 'de <code>onRowSelect</code>) obrigava quem consome a decorar qual nome estava em qual língua.'
    }
];

export default {
    id: 'arquitetura',
    nome: 'Arquitetura',
    grupo: 'Começar',
    status: 'doc',
    resumo: 'As decisões de build, tokens, ícones e fronteira de pacotes — com o porquê.',

    render() {
        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Começar',
                titulo: 'Arquitetura e decisões',
                lead: 'Cada seção registra uma decisão e o motivo dela, para que uma mudança futura seja uma '
                    + '<strong>escolha consciente e não um acidente</strong>.',
                badges: [badge(DECISOES.length + ' decisões'), badge('espelha docs/ARQUITETURA.md', 'info')]
            }),

            ...DECISOES.map((d) => secao(d.n + '. ' + d.titulo,
                ...d.corpo.map((c) => p(c)),
                d.tabela
                    ? h('div.doc-tabela-wrap',
                        h('table.doc-tabela',
                            h('thead', h('tr',
                                h('th', {texto: 'arquivo'}),
                                h('th', {texto: 'formato'}),
                                h('th', {texto: 'consumidor'})
                            )),
                            h('tbody', ...d.tabela.map(([a, b, c]) => h('tr',
                                h('td.doc-tabela-nome', {texto: a}),
                                h('td.doc-tabela-tipo', {texto: b}),
                                h('td', {html: c})
                            )))
                        )
                    )
                    : null,
                d.codigo ? codigo(d.codigo) : null,
                d.porque ? nota(d.porque) : null
            ))
        );
    }
};
