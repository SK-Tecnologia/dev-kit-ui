import {h, p, nota, secao, sub, badge, cabecalho, lista} from '../ui.js';

/** Preenchido pelo registry, para evitar import circular. */
export const estado = {paginas: []};

const ONDAS = [
    {
        nome: 'Onda 0 — fatia vertical',
        feita: true,
        itens: ['SkToast', 'SkTooltip', 'SkConfirmDialog', 'SkPaginador', 'SkInfoCard'],
        porque: 'Validar a esteira inteira — build ESM + IIFE + CSS + <code>.d.ts</code>, wrapper React, playgrounds — antes do volume.'
    },
    {
        nome: 'Onda 1 — formulário',
        feita: true,
        itens: ['SkCustomSelect', 'SkDatePicker', 'SkTreeEstrutura', 'SkTreeResizer'],
        porque: 'Sem amarra e com alto reuso. Foi esta onda que derrubou a decisão de manter Tailwind no build.'
    },
    {
        nome: 'Onda 2 — listagem',
        feita: true,
        itens: ['SkFiltroColuna', 'SkFiltroLateral', 'SkGridColumnConfig', 'SkDataGrid', 'SkFileGallery'],
        porque: 'Portar os três que o <code>SkDataGrid</code> consome <strong>antes</strong> dele. O grid é o item mais caro de toda a migração.'
    },
    {
        nome: 'Onda 3 — toolbars e campos',
        feita: false,
        itens: ['SkGridToolbar', 'SkFormToolbar', 'SkCamposDinamicos'],
        porque: 'As duas toolbars já entraram, com o menu unificado em um arquivo compartilhado. '
            + 'Falta o <code>SkCamposDinamicos</code>, que carrega a amarra #3.'
    },
    {
        nome: 'Onda 4 — refactor de amarra',
        feita: false,
        itens: ['SkSearchModal', 'SkTree', 'SkTreeDragDrop', 'SkPlanningTimeline', 'SkPlanningTimelineDragDrop', 'SkAgendaTecnicos', 'SkAgendaTecnicosDragDrop'],
        porque: 'Última de propósito: é a única que muda comportamento interno, então entra quando a esteira já está rodada.'
    },
    {
        nome: 'Onda 5 — @sk-ui/sankhya',
        feita: false,
        itens: ['SkPainelDinamico', 'SkScreenConfigModal', 'SkVinculoConfigModal', 'SkVinculoGenericoController', 'NivelIcones'],
        porque: 'Os que conhecem o modelo de dados do ERP. Continuam usando o core — só não são publicados como parte dele.'
    }
];

const AMARRAS = [
    ['#1', 'Globais da tela em handlers inline',
        '<code>SkTree</code>, <code>SkPlanningTimeline</code> e <code>SkAgendaTecnicos</code> geram markup com '
        + '<code>onclick="window.MmsArvoreAtivosCtrl.algo(…)"</code>. Correção: delegação de evento no container, '
        + 'com <code>data-*</code> carregando a identidade, e callbacks em <code>options</code>.'],
    ['#2', 'Markup fixo exigido na tela',
        '<code>SkSearchModal</code> espera 5 ids já presentes no HTML — hoje duplicados em 5 arquivos. '
        + 'Correção: o componente constrói o próprio DOM em <code>document.body</code>.'],
    ['#3', 'CSS definido fora de components/',
        '14 classes usadas no JS dos componentes mas definidas no CSS das <em>telas</em>. '
        + 'Correção: mover a regra para o <code>.css</code> do componente, com o nome antigo como alias.'],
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
                    badge('ondas 0, 1 e 2 concluídas', 'ok')
                ]
            }),

            nota('Só os <strong>' + portados.length + ' portados</strong> têm demo ao vivo. '
                + 'Os ' + pendentes.length + ' pendentes têm página com funcionalidade, tamanho, amarra a desatar e onda de porte — '
                + 'o código deles é script clássico, preso a global da tela, utilitária Tailwind e ícone por CDN, '
                + 'que é exatamente o que o porte desata.'),

            secao('Os ' + todas.filter((pg) => pg.status !== 'doc').length + ' componentes',
                tabela('Portados', portados),
                tabela('Pendentes', pendentes),
                tabela('Código morto', mortos)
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
                nota('O catálogo lista <strong>31 pastas</strong>, mas apenas <strong>18 componentes genéricos</strong> têm destino '
                    + '<code>@sk-ui/core</code> — os outros 13 são 5 de produto Sankhya e 8 de código morto. '
                    + 'É por isso que "9 de 18" e "9 de 31" aparecem nas duas contagens.')
            ),

            secao('Faxina na origem',
                p('Pode rodar a qualquer momento, em paralelo às ondas: apagar do addon os 8 componentes mortos, '
                    + 'e abrir item separado para reescrever <a href="#/sk-color-utils">SkColorUtils</a> + '
                    + '<a href="#/sk-color-picker-popover">SkColorPickerPopover</a> direto no core — '
                    + 'são úteis e não têm equivalente vivo.')
            )
        );
    }
};
