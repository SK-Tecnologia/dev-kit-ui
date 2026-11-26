/**
 * pendentes.js
 * ----------------------------------------------------------------------------
 * Paginas dos componentes que AINDA NAO foram portados para a lib.
 *
 * Elas existem porque o objetivo do site e acompanhar os modelos de componente
 * do produto INTEIRO, e nao so o pedaco ja portado. Sem elas, a navegacao daria
 * a impressao de que a biblioteca tem so o que tem demo.
 *
 * Nao ha demo ao vivo aqui, e nao da pra haver sem portar: o codigo destes
 * componentes e script classico, depende de global da tela, de utilitaria
 * Tailwind e de icone por CDN - exatamente o que o porte desata. Cada pagina
 * documenta o que o componente faz, o tamanho, a amarra que precisa ser
 * desatada, a onda de porte e para qual pacote ele vai.
 *
 * Quando um componente for portado: apague a entrada daqui e crie
 * `paginas/<id>.js` com demo de verdade.
 */
import {h, p, nota, secao, sub, badge, cabecalho, codigo, lista} from '../ui.js';

/** @typedef {'core'|'sankhya'|'descartar'} Destino */

/**
 * @type {Array<{
 *   id: string, nome: string, grupo: string, resumo: string, loc: string,
 *   destino: Destino, onda: string|null, amarra: string|null,
 *   funcionalidades: string[], notas?: string[], global?: string
 * }>}
 */
export const PENDENTES = [
    /* ---------------------------------------------------------- Listagem */

    /* ---------------------------------------------------------- Toolbars */
    {
        id: 'sk-campos-dinamicos',
        nome: 'SkCamposDinamicos',
        grupo: 'Toolbars',
        resumo: 'Builder de HTML + wiring para grupos de campos dinâmicos.',
        loc: '219',
        destino: 'core',
        onda: 'Onda 3 — toolbars e campos',
        amarra: '#3 — 7 classes CSS definidas no CSS das telas, não no componente',
        funcionalidades: [
            'Monta o HTML de grupos de campos a partir de configuração.',
            'Um widget por tipo de campo: texto, lookup, data, lista, decimal e textarea.',
            'Campos de pesquisa ganham widget de lupa (código + descrição).'
        ],
        notas: [
            'As classes <code>.campo-grupo</code>, <code>.campo-grupo-campos</code>, <code>.campo-grupo-titulo</code>, '
                + '<code>.campo-widget</code>, <code>.mms-lookup-cod-lupa</code>, <code>.mms-lookup-desc</code> e '
                + '<code>.mms-lookup-desc-wrap</code> estão hoje no CSS das telas. No porte elas vêm para o '
                + '<code>.css</code> do componente, renomeadas para o vocabulário <code>sk-</code>, com o nome antigo mantido como alias.'
        ]
    },

    /* ------------------------------------------------------------ Modais */

    /* ------------------------------------------------------------ Árvore */
    {
        id: 'sk-tree',
        nome: 'SkTree',
        grupo: 'Árvore',
        resumo: 'Árvore hierárquica renderizada via innerHTML, fora do digest do Angular.',
        loc: '245 + 97',
        destino: 'core',
        onda: 'Onda 4 — refactor de amarra',
        amarra: '#1 — handlers inline chamando globais da tela',
        global: 'window.MmsArvoreAtivosCtrl · window.MmsArvoreAtivos.NivelIcones',
        funcionalidades: [
            'Árvore hierárquica via <code>innerHTML</code> — deliberadamente fora do digest do Angular, por volume de nós.',
            'Chevron de expansão/colapso.',
            'Ícone por nível da hierarquia.',
            'Badge de criticidade (A/B/C), com flag de exibição por nível.',
            'Cor de texto por situação (INATIVO, REFORMA).',
            'Drag and drop nativo.'
        ],
        notas: [
            'A estrutura de dados por trás já está portada e testada: <a href="#/sk-tree-estrutura">SkTreeEstrutura</a>. '
                + 'O que falta aqui é só a camada de render.',
            'O catálogo de ícones de nível (<code>NivelIcones</code>) vai para <code>@sk-ui/sankhya</code> — a chave dele é '
                + '<code>MMS_TRDNIV.ICONE</code>, que é modelo de dados do ERP. No core ele vira '
                + '<code>options.iconeNivel(nome) → string</code>.'
        ]
    },
    {
        id: 'sk-tree-drag-drop',
        nome: 'SkTreeDragDrop',
        grupo: 'Árvore',
        resumo: 'Decide se um nó pode ser movido e avisa quem criou o controller.',
        loc: '117',
        destino: 'core',
        onda: 'Onda 4 — refactor de amarra',
        amarra: null,
        funcionalidades: [
            'Consulta o <a href="#/sk-tree-estrutura">SkTreeEstrutura</a> para validar a movimentação.',
            'Avisa o host por callback — já desacoplado de global.'
        ],
        notas: [
            'Já recebe callbacks em vez de chamar global: entra junto do <a href="#/sk-tree">SkTree</a> por acoplamento, não por amarra.'
        ]
    },
    {
        id: 'sk-nivel-icones',
        nome: 'NivelIcones',
        grupo: 'Árvore',
        resumo: 'Catálogo de SVGs de ícone de nível da árvore de ativos.',
        loc: '142',
        destino: 'sankhya',
        onda: 'Onda 5 — @sk-ui/sankhya',
        amarra: null,
        funcionalidades: [
            'SVGs de indústria, lista, cubo, chave inglesa e engrenagem.',
            'A chave do glifo vem da coluna <code>MMS_TRDNIV.ICONE</code>.'
        ],
        notas: [
            'Vai para <code>@sk-ui/sankhya</code>, e não para o core, exatamente porque a chave é uma coluna do ERP — '
                + 'ver <a href="#/arquitetura">Arquitetura §7</a>.'
        ]
    },

    /* --------------------------------------------------------- Planejamento */
    {
        id: 'sk-planning-timeline',
        nome: 'SkPlanningTimeline',
        grupo: 'Planejamento',
        resumo: 'Metade direita de uma tela Gantt: linhas × colunas de data, com barras arrastáveis.',
        loc: '249 + 206',
        destino: 'core',
        onda: 'Onda 4 — refactor de amarra',
        amarra: '#1 — handlers inline chamando globais da tela',
        global: 'window.SkPlanningTimelineCtrl',
        funcionalidades: [
            'Grid "linhas × colunas de data" com barras arrastáveis.',
            'Um único CSS Grid para cabeçalho e linhas — é o que garante o alinhamento de coluna.',
            'Altura de linha recebida do host, para alinhar com a árvore ao lado.'
        ],
        notas: [
            'O par "árvore à esquerda + timeline à direita" é o motivo de o <a href="#/sk-tree-resizer">SkTreeResizer</a> '
                + 'expor <code>onChange</code>: a timeline precisa saber a largura nova para se realinhar.'
        ]
    },
    {
        id: 'sk-planning-timeline-drag-drop',
        nome: 'SkPlanningTimelineDragDrop',
        grupo: 'Planejamento',
        resumo: 'Arrasta barra para outra célula/linha preservando a duração.',
        loc: '99',
        destino: 'core',
        onda: 'Onda 4 — refactor de amarra',
        amarra: null,
        funcionalidades: [
            'Move a barra entre células e linhas mantendo a duração original.',
            'Comunica por callback — já desacoplado.'
        ]
    },
    {
        id: 'sk-agenda-tecnicos',
        nome: 'SkAgendaTecnicos',
        grupo: 'Planejamento',
        resumo: 'Grid "linhas × colunas" com N cartões empilháveis por célula.',
        loc: '152 + 244',
        destino: 'core',
        onda: 'Onda 4 — refactor de amarra',
        amarra: '#1 — handlers inline chamando globais da tela',
        global: 'window.SkAgendaTecnicosCtrl',
        funcionalidades: [
            'Grid de linhas × colunas com vários cartões empilháveis por célula.',
            'Não conhece domínio: não sabe o que é técnico nem ordem de serviço.'
        ],
        notas: [
            'A diferença para o <a href="#/sk-planning-timeline">SkPlanningTimeline</a> é o modelo de ocupação: '
                + 'aqui são <strong>N cartões por célula</strong>; lá, <strong>uma barra por intervalo</strong>.'
        ]
    },
    {
        id: 'sk-agenda-tecnicos-drag-drop',
        nome: 'SkAgendaTecnicosDragDrop',
        grupo: 'Planejamento',
        resumo: '"Cartão X foi solto na linha Y, coluna Z".',
        loc: '70',
        destino: 'core',
        onda: 'Onda 4 — refactor de amarra',
        amarra: null,
        funcionalidades: [
            'Traduz o drop em coordenada (linha, coluna) e avisa o host por callback.'
        ]
    },

    /* ------------------------------------------------------- Produto Sankhya */
    {
        id: 'sk-painel-dinamico',
        nome: 'SkPainelDinamico',
        grupo: 'Produto Sankhya',
        resumo: 'Motor de layout dinâmico: carrega abas e campos do backend e renderiza.',
        loc: '217 + 70',
        destino: 'sankhya',
        onda: 'Onda 5 — @sk-ui/sankhya',
        amarra: null,
        funcionalidades: [
            'Carrega abas e campos de <code>XxxControllerSP.renderizarTela</code>.',
            'Modo <code>cartoes</code>: uma aba por vez, accordion, estado no controller Angular.',
            'Modo <code>abas-fixas</code>: até 3 grupos simultâneos, stateless.',
            'Acompanha o <code>LayoutTelaHelper</code> (70 linhas).'
        ],
        notas: [
            'Depende do contrato de dados do ERP (<code>MTL_TELA</code> / <code>MTL_TELAABA</code> / <code>MTL_TELACAMPO</code>) — '
                + 'é componente de <strong>produto</strong>, não de UI genérica.'
        ]
    },
    {
        id: 'sk-screen-config-modal',
        nome: 'SkScreenConfigModal',
        grupo: 'Produto Sankhya',
        resumo: 'Página inteira "Configuração da Tela" — não é um modal, apesar do nome.',
        loc: '1164 + 786',
        destino: 'sankhya',
        onda: 'Onda 5 — @sk-ui/sankhya',
        amarra: null,
        funcionalidades: [
            'Painel lateral com todos os campos ocultos de qualquer aba.',
            'Corpo com as abas e os campos visíveis da aba ativa.',
            'Reordenação, renomeação e agrupamento de campos.'
        ],
        notas: [
            'O nome engana: é uma <strong>página</strong>, não um modal. Segundo maior arquivo do catálogo.'
        ]
    },
    {
        id: 'sk-vinculo-config-modal',
        nome: 'SkVinculoConfigModal',
        grupo: 'Produto Sankhya',
        resumo: 'Mesmo visual do anterior, no domínio das abas de vínculo.',
        loc: '1326 + 984',
        destino: 'sankhya',
        onda: 'Onda 5 — @sk-ui/sankhya',
        amarra: null,
        funcionalidades: [
            'Cada aba lê de uma tabela diferente — por isso <strong>não</strong> há "mover campo entre abas".',
            'Só reordenar, ocultar, renomear e agrupar dentro da própria aba.',
            'O "+" abre um assistente de 3 passos para criar aba a partir de tabela ou view do dicionário.'
        ],
        notas: [
            '<strong>Maior arquivo do catálogo</strong> (2.310 linhas somando JS e CSS).'
        ]
    },
    {
        id: 'sk-vinculo-generico-controller',
        nome: 'SkVinculoGenericoController',
        grupo: 'Produto Sankhya',
        resumo: 'N cards recolhíveis, um por aba de vínculo configurada.',
        loc: '254',
        destino: 'sankhya',
        onda: 'Onda 5 — @sk-ui/sankhya',
        amarra: '#3 — 6 classes CSS definidas no CSS das telas',
        funcionalidades: [
            'Um card recolhível por aba genérica configurada.',
            'Grade somente-leitura, carregada sob demanda no primeiro expandir.',
            'Host-agnóstico entre telas que exponham o mesmo contrato de <code>ApiService</code>.'
        ],
        notas: [
            'As classes <code>.mms-os-card-chevron</code>, <code>.mms-os-card-corpo</code>, <code>.mms-os-card-subtitulo</code>, '
                + '<code>.mms-os-card-titulo</code>, <code>.mms-os-card-titulo-textos</code> e <code>.mms-os-aba-indisponivel</code> '
                + 'precisam vir para o CSS do componente.'
        ]
    },

    /* ------------------------------------------------------------- Mortos */
    {
        id: 'sk-table',
        nome: 'SkTable',
        grupo: 'Código morto',
        resumo: 'Tabela em ES module, nunca carregada por nenhum launcher.',
        loc: '458 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['O que ela deveria fazer já é feito pelo <a href="#/sk-data-grid">SkDataGrid</a>, melhor e em uso.']
    },
    {
        id: 'sk-modal-dialog',
        nome: 'SkModalDialog',
        grupo: 'Código morto',
        resumo: 'Modal genérico, sobreposto pelos que estão vivos.',
        loc: '117 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Sobreposto por <a href="#/sk-confirm-dialog">SkConfirmDialog</a> + <a href="#/sk-search-modal">SkSearchModal</a>.']
    },
    {
        id: 'sk-alert',
        nome: 'SkAlert',
        grupo: 'Código morto',
        resumo: 'Alerta, sobreposto pelo SkToast.',
        loc: '101 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Sobreposto por <a href="#/sk-toast">SkToast</a>.']
    },
    {
        id: 'sk-filter-select',
        nome: 'SkFilterSelect',
        grupo: 'Código morto',
        resumo: 'Select de filtro, sobreposto pelo SkCustomSelect.',
        loc: '48 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Sobreposto por <a href="#/sk-custom-select">SkCustomSelect</a> e <a href="#/sk-filtro-coluna">SkFiltroColuna</a>.']
    },
    {
        id: 'sk-filter-multi-select',
        nome: 'SkFilterMultiSelect',
        grupo: 'Código morto',
        resumo: 'Multi-select de filtro, sobreposto pelo SkCustomSelect.',
        loc: '49 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Mesmo caso do <a href="#/sk-filter-select">SkFilterSelect</a>.']
    },
    {
        id: 'sk-color-palette',
        nome: 'SkColorPalette',
        grupo: 'Código morto',
        resumo: 'Paleta de cores do DRE — conceito aproveitável, código não.',
        loc: '72 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: [
            'Decodifica cor no formato antigo ("1".."6") e no novo (hex) do DRE.',
            'Guarda as "últimas cores" usadas em <code>localStorage</code>.'
        ],
        notas: ['<strong>Conceito aproveitável, código não</strong> — é DRE-specific.']
    },
    {
        id: 'sk-color-picker-popover',
        nome: 'SkColorPickerPopover',
        grupo: 'Código morto',
        resumo: 'Seletor de cor completo, sem lib externa. Vale reescrever no core.',
        loc: '280 + 12',
        destino: 'descartar',
        onda: 'item separado — reescrever no core',
        amarra: null,
        funcionalidades: [
            'Quadrado saturação/brilho + slider de matiz + opacidade.',
            'Campo hex, conta-gotas e últimas cores.',
            'Nenhuma dependência externa.'
        ],
        notas: ['<strong>Vale reescrever</strong> como componente do core: é útil e não existe equivalente vivo no catálogo.']
    },
    {
        id: 'sk-color-utils',
        nome: 'SkColorUtils',
        grupo: 'Código morto',
        resumo: 'Conversões puras hex ↔ rgba ↔ hsv.',
        loc: '62 + 12',
        destino: 'descartar',
        onda: 'item separado — reescrever no core',
        amarra: null,
        funcionalidades: ['Conversões hex ↔ rgba ↔ hsv, sem DOM.'],
        notas: ['<strong>Vale aproveitar</strong> — é código puro, igual ao <a href="#/sk-tree-estrutura">SkTreeEstrutura</a>: barato de portar e de testar.']
    }
];

const ROTULO_DESTINO = {
    core: ['@sk-ui/core', 'info'],
    sankhya: ['@sk-ui/sankhya', 'neutro'],
    descartar: ['descartar', 'neutro']
};

/** Transforma uma entrada da tabela acima numa página do site. */
function montarPagina(dados) {
    const morto = dados.destino === 'descartar';
    const [rotuloDestino, tomDestino] = ROTULO_DESTINO[dados.destino];

    return {
        id: dados.id,
        nome: dados.nome,
        grupo: dados.grupo,
        status: morto ? 'morto' : 'pendente',
        resumo: dados.resumo,

        render() {
            return h('article.doc-pagina',
                cabecalho({
                    grupo: dados.grupo,
                    titulo: dados.nome,
                    lead: dados.resumo,
                    badges: [
                        morto ? badge('✗ código morto', 'neutro') : badge('⏳ não portado', 'pendente'),
                        badge(rotuloDestino, tomDestino),
                        badge(dados.loc + ' LOC'),
                        dados.amarra ? badge('amarra ' + dados.amarra.split(' ')[0], 'pendente') : null,
                        dados.global ? badge('preso a global da tela', 'pendente') : null
                    ].filter(Boolean)
                }),

                morto
                    ? nota('Este componente <strong>nunca foi carregado</strong> por nenhum launcher do addon. É um ES module '
                        + '(<code>export default class</code>) copiado de um projeto com bundler; neste addon, que é script clássico, '
                        + 'jamais poderia funcionar. A recomendação é apagá-lo da origem.', {tipo: 'aviso', rotulo: 'Código morto'})
                    : nota('Este componente <strong>ainda não foi portado</strong>. O código vive em '
                        + '<code>modulo-manutecao-skms-all-addon/vc/src/main/webapp/components/' + dados.nome + '/</code>, '
                        + 'que não faz parte deste repositório — por isso não há demo ao vivo aqui.', {rotulo: 'Status'}),

                secao('Funcionalidades', lista(dados.funcionalidades)),

                dados.global
                    ? secao('O que o prende',
                        p('O componente é genérico; o que o prende é o handler inline (<code>onclick=</code>, <code>ondragstart=</code>) '
                            + 'chamando um objeto global que a <em>tela</em> publica:'),
                        h('div.doc-tabela-wrap',
                            h('table.doc-tabela',
                                h('thead', h('tr', h('th', {texto: 'global exigido'}))),
                                h('tbody', ...dados.global.split(' · ').map((g) =>
                                    h('tr', h('td.doc-tabela-nome', {texto: g}))))
                            )
                        ),
                        p('O motivo original é legítimo: atributo HTML inline roda fora do escopo do controller Angular. '
                            + 'Mas isso faz o componente exigir que a tela publique um objeto com nome específico.'),
                        sub('Correção prevista no porte'),
                        codigo(`
// antes (no HTML gerado pelo componente)
'<div onclick="window.MmsArvoreAtivosCtrl.selecionarNo(' + n.id + ')">'

// depois: data-* carrega a identidade, callback sai por options
'<div data-sk-no="' + n.id + '">'

// e, uma vez só, no construtor:
container.addEventListener('click', (ev) => {
    const no = ev.target.closest('[data-sk-no]');
    if (no) {
        this.options.onSelecionarNo?.(no.dataset.skNo);
    }
});
`),
                        p('O listener no container sobrevive ao <code>innerHTML</code> dos filhos ser refeito — '
                            + 'mesma técnica que o <a href="#/sk-paginador">SkPaginador</a> já usa.')
                    )
                    : null,

                dados.amarra && !dados.global
                    ? secao('Amarra a desatar',
                        nota(dados.amarra, {tipo: 'aviso', rotulo: 'Amarra'}),
                        ...(dados.notas || []).map((n) => p(n))
                    )
                    : (dados.notas && dados.notas.length
                        ? secao('Notas', ...dados.notas.map((n) => p(n)))
                        : null),

                dados.amarra && dados.global && dados.notas
                    ? secao('Notas', ...dados.notas.map((n) => p(n)))
                    : null,

                dados.onda
                    ? secao('Quando entra',
                        p('<strong>' + dados.onda + '</strong>'),
                        p('A ordem completa de porte, com o porquê de cada onda, está em '
                            + '<code>docs/MIGRACAO.md</code> e resumida no <a href="#/catalogo">catálogo</a>.'))
                    : null
            );
        }
    };
}

export const paginasPendentes = PENDENTES.map(montarPagina);
