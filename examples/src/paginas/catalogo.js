import {h, p, nota, secao, sub, badge, cabecalho, lista} from '../ui.js';

/** Preenchido pelo registry, para evitar import circular. */
export const estado = {paginas: []};

const ONDAS = [
    {
        nome: 'Onda 0 — fatia vertical',
        feita: true,
        itens: ['Toast', 'Tooltip', 'ConfirmDialog', 'Pagination', 'InfoCard'],
        porque: 'Validar a esteira inteira — build ESM + IIFE + CSS + <code>.d.ts</code>, wrapper React, playgrounds — antes do volume.'
    },
    {
        nome: 'Onda 1 — formulário',
        feita: true,
        itens: ['CustomSelect', 'DatePicker', 'TreeStructure', 'TreeResizer'],
        porque: 'Sem amarra e com alto reuso. Foi esta onda que derrubou a decisão de manter Tailwind no build.'
    },
    {
        nome: 'Onda 2 — listagem',
        feita: true,
        itens: ['ColumnFilter', 'FilterPanel', 'GridColumnConfig', 'DataGrid', 'FileGallery'],
        porque: 'Portar os três que o <code>DataGrid</code> consome <strong>antes</strong> dele. O grid é o item mais caro de toda a migração.'
    },
    {
        nome: 'Onda 3 — toolbars e campos',
        feita: true,
        itens: ['GridToolbar', 'FormToolbar', 'DynamicFields'],
        porque: 'As duas toolbars compartilham o menu num arquivo só, e o <code>DynamicFields</code> '
            + 'desatou a amarra #3 — ele era o último componente do core preso a CSS de tela.'
    },
    {
        nome: 'Onda 4 — refactor de amarra',
        feita: true,
        itens: ['SearchModal', 'Tree', 'TreeDragDrop', 'PlanningTimeline', 'PlanningTimelineDragDrop', 'ResourceSchedule', 'ResourceScheduleDragDrop'],
        porque: 'A amarra #1 caiu: nenhum componente gera mais <code>onclick="window.XxxCtrl…"</code>. '
            + 'O par render/decisão foi mantido — os DragDrop ficaram só com a decisão, sem DOM.'
    },
    {
        nome: 'Onda 5 — o que era "produto Sankhya", agora genérico',
        feita: true,
        itens: ['DynamicPanel', 'FieldLayoutEditor', 'LazySections', 'MultiSelect', 'ColorPicker'],
        porque: 'O plano era levar <code>PainelDinamico</code>, <code>ScreenConfigModal</code>, <code>VinculoConfigModal</code> e '
            + '<code>VinculoGenericoController</code> para <code>@sk-tecnologia/dev-kit-ui-sankhya</code>. Cortada a ponta que falava com o ERP, '
            + 'o resto era UI genérica e entrou no core. Junto vieram dois que estavam no código morto: '
            + '<code>FilterMultiSelect</code> e o trio de cor (<code>ColorPickerPopover</code>/<code>ColorPalette</code>/<code>ColorUtils</code>).'
    },
    {
        nome: 'Próximo — @sk-tecnologia/dev-kit-ui-sankhya',
        feita: false,
        itens: ['NivelIcones'],
        porque: 'O catálogo de ícones de nível (chave <code>MMS_TRDNIV.ICONE</code>) e os <strong>adaptadores</strong> que traduzem '
            + 'o formato do ERP (<code>codMap</code>/<code>codMapPai</code>, tipos <code>PESQUISA</code>/<code>INTEIRO</code>, '
            + 'item <code>{cod, desc}</code>, <code>SEQUENCIA</code> como chave) para as opções do core.'
    }
];

const AMARRAS = [
    ['#1', 'Globais da tela em handlers inline',
        '<strong>Resolvida.</strong> <code>Tree</code>, <code>PlanningTimeline</code> e '
        + '<code>ResourceSchedule</code> geravam <code>onclick="window.MmsArvoreAtivosCtrl.algo(…)"</code>; '
        + 'agora é delegação no container, com <code>data-*</code> carregando a identidade.'],
    ['#2', 'Markup fixo exigido na tela',
        '<strong>Resolvida.</strong> O <code>SearchModal</code> exigia 5 ids no HTML da tela, duplicados em 5 '
        + 'arquivos; agora constrói o próprio DOM em <code>document.body</code>.'],
    ['#3', 'CSS definido fora de components/',
        '<strong>Resolvida.</strong> Eram 14 classes usadas no JS mas definidas no CSS das <em>telas</em>; '
        + 'a última caiu com o <code>DynamicFields</code>, que não tinha CSS próprio nenhum.'],
    ['#4', 'CDN em runtime e utilitárias Tailwind',
        '<strong>Resolvida.</strong> Ícones inline em <code>src/icons/</code> e nenhum Tailwind no core — '
        + 'ver <a href="#/arquitetura">Arquitetura §5</a>. A regra agora vale para todo porte novo.']
];

export default {
    id: 'catalogo',
    nome: 'Catálogo completo',
    grupo: 'Começar',
    status: 'doc',
    resumo: 'Os 31 componentes da origem, o que cada um faz e para onde vai.',

    render() {
        const todas = estado.paginas;
        const porStatus = (s) => todas.filter((pg) => pg.status === s);
        const portados = porStatus('portado');
        const pendentes = porStatus('pendente');
        const mortos = porStatus('morto');

        const linhaComponente = (pg) => h('tr',
            h('td.doc-tabela-nome', h('a', {href: '#/' + pg.id, texto: pg.nome})),
            h('td', {texto: pg.grupo}),
            h('td', {texto: pg.resumo}),
            h('td', pg.status === 'portado' ? badge('✓ portado', 'ok')
                : pg.status === 'pendente' ? badge('⏳ pendente', 'pendente')
                : badge('✗ morto', 'neutro'))
        );

        const tabela = (titulo, itens) => h('div',
            sub(titulo + ' — ' + itens.length),
            h('div.doc-tabela-wrap',
                h('table.doc-tabela',
                    h('thead', h('tr',
                        h('th', {texto: 'componente'}),
                        h('th', {texto: 'grupo'}),
                        h('th', {texto: 'o que faz'}),
                        h('th', {texto: 'status'})
                    )),
                    h('tbody', ...itens.map(linhaComponente))
                )
            )
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Começar',
                titulo: 'Catálogo completo',
                lead: 'Levantamento de <code>vc/src/main/webapp/components/</code> do <code>modulo-manutecao-skms-all-addon</code> '
                    + 'em 2026-11-25: <strong>31 pastas, 68 arquivos, ~15.100 linhas</strong>. Destas, 23 estavam vivas '
                    + '(carregadas em algum <code>launcher/*.body</code>) e 8 eram código morto.',
                badges: [
                    badge(portados.length + ' portados', 'ok'),
                    badge(pendentes.length + ' pendentes', 'pendente'),
                    badge(mortos.length + ' a descartar', 'neutro'),
                    badge('ondas 0 a 5 concluídas', 'ok')
                ]
            }),

            nota('Só os <strong>' + portados.length + ' portados</strong> têm demo ao vivo. '
                + 'O que não foi portado (' + pendentes.length + ' pendente, ' + mortos.length + ' descartados) tem página com '
                + 'funcionalidade, tamanho e destino, para o acompanhamento não depender de abrir o addon. '
                + 'Os nomes abaixo são os <strong>atuais</strong> da lib; o nome de origem de cada um está nas notas de porte da página.'),

            secao('Os ' + todas.filter((pg) => pg.status !== 'doc').length + ' componentes',
                tabela('Portados', portados),
                tabela('Pendentes', pendentes),
                tabela('Descartados (código morto sobreposto)', mortos)
            ),

            secao('As 4 amarras',
                p('Todo o trabalho que não é cópia está em uma destas quatro categorias.'),
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: '#'}),
                            h('th', {texto: 'amarra'}),
                            h('th', {texto: 'correção'})
                        )),
                        h('tbody', ...AMARRAS.map(([n, titulo, desc]) => h('tr',
                            h('td.doc-tabela-nome', {texto: n}),
                            h('td', {html: '<strong>' + titulo + '</strong>'}),
                            h('td', {html: desc})
                        )))
                    )
                )
            ),

            secao('Ordem de porte',
                p('Migrar <strong>uma tela por vez</strong>, não um componente por vez — assim a reversão é um '
                    + '<code>git revert</code> de um arquivo de launcher.'),
                ...ONDAS.map((onda) => h('div.doc-card', {style: 'margin-bottom:10px'},
                    h('span.doc-card-nome',
                        onda.feita ? badge('✓', 'ok') : badge('⏳', 'pendente'),
                        ' ' + onda.nome
                    ),
                    h('span.doc-card-desc', {html: onda.porque}),
                    h('span.doc-card-rodape', ...onda.itens.map((nome) => {
                        const pg = todas.find((x) => x.nome === nome);
                        return pg
                            ? h('a.doc-badge' + (onda.feita ? '.doc-badge--ok' : ''), {href: '#/' + pg.id, texto: nome, style: 'text-decoration:none'})
                            : badge(nome, 'neutro');
                    }))
                ))
            ),

            secao('Números',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: ''}),
                            h('th', {texto: 'vivos'}),
                            h('th', {texto: 'mortos'}),
                            h('th', {texto: 'total'})
                        )),
                        h('tbody',
                            h('tr', h('td.doc-tabela-nome', {texto: 'Componentes (pastas)'}),
                                h('td', {texto: '23'}), h('td', {texto: '8'}), h('td', {texto: '31'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'Arquivos'}),
                                h('td', {texto: '54'}), h('td', {texto: '14'}), h('td', {texto: '68'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'Linhas'}),
                                h('td', {texto: '~13.900'}), h('td', {texto: '~1.200'}), h('td', {texto: '~15.100'}))
                        )
                    )
                ),
                nota('Das <strong>31 pastas</strong> da origem, <strong>26 foram para o core</strong>: os 18 genéricos previstos, '
                    + 'os 4 que o levantamento chamava de "produto Sankhya" e 4 do código morto. Na lib, esses 26 viraram '
                    + '<strong>23 componentes</strong> — os 18 mais <code>MultiSelect</code>, <code>ColorPicker</code>, '
                    + '<code>FieldLayoutEditor</code> (que funde dois), <code>LazySections</code> e <code>DynamicPanel</code>. '
                    + 'Sobram <strong>1 pendente</strong> em <code>@sk-tecnologia/dev-kit-ui-sankhya</code> (<code>NivelIcones</code>) e '
                    + '<strong>4 descartados</strong>, sobrepostos por componentes vivos.')
            ),

            secao('Faxina na origem',
                p('Pode rodar a qualquer momento: apagar do addon os 8 componentes mortos. Os 4 reaproveitáveis já têm '
                    + 'equivalente no core — <a href="#/multi-select">MultiSelect</a> (de <code>FilterMultiSelect</code>) e '
                    + '<a href="#/color-picker">ColorPicker</a> + funções de cor (de <code>ColorPickerPopover</code>, '
                    + '<code>ColorPalette</code> e <code>ColorUtils</code>).')
            )
        );
    }
};
