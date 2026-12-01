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
 * Tailwind e de iconSvg por CDN - exatamente o que o porte desata. Cada pagina
 * documenta o que o componente faz, o tamanho, a amarra que precisa ser
 * desatada, a onda de porte e para qual pacote ele vai.
 *
 * Quando um componente for portado: apague a entrada daqui e crie
 * `paginas/<id>.js` com demo de verdade. Foi o que aconteceu com os 4 de
 * "produto Sankhya" (viraram DynamicPanel, FieldLayoutEditor e LazySections)
 * e com 4 dos mortos (viraram MultiSelect e ColorPicker). Sobram aqui o
 * NivelIcones, pendente em @sk-tecnologia/dev-kit-ui-sankhya, e os 4 mortos sobrepostos.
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

    /* ------------------------------------------------------------ Modais */

    /* ------------------------------------------------------------ Árvore */
    {
        id: 'nivel-icones',
        nome: 'NivelIcones',
        grupo: 'Árvore',
        resumo: 'Catálogo de SVGs de ícone de nível da árvore de ativos.',
        loc: '142',
        destino: 'sankhya',
        onda: 'Onda 5 — @sk-tecnologia/dev-kit-ui-sankhya',
        amarra: null,
        funcionalidades: [
            'SVGs de indústria, lista, cubo, chave inglesa e engrenagem.',
            'A chave do glifo vem da coluna <code>MMS_TRDNIV.ICONE</code>.'
        ],
        notas: [
            'Vai para <code>@sk-tecnologia/dev-kit-ui-sankhya</code>, e não para o core, exatamente porque a chave é uma coluna do ERP — '
                + 'ver <a href="#/arquitetura">Arquitetura §7</a>.'
        ]
    },

    /* --------------------------------------------------------- Planejamento */

    /* ------------------------------------------------------- Produto Sankhya */
    // PainelDinamico, ScreenConfigModal, VinculoConfigModal e
    // VinculoGenericoController sairam daqui: viraram DynamicPanel,
    // FieldLayoutEditor e LazySections no core (paginas proprias).

    /* ------------------------------------------------------------- Mortos */
    // Ficam so os 4 sobrepostos por componente vivo. Os outros 4 mortos da
    // origem foram reescritos no core: FilterMultiSelect -> MultiSelect;
    // ColorPalette, ColorPickerPopover e ColorUtils -> ColorPicker + funcoes
    // de cor (isValidHex, hexToRgba, getRecentColors...).
    {
        id: 'table',
        nome: 'Table',
        grupo: 'Código morto',
        resumo: 'Tabela em ES module, nunca carregada por nenhum launcher.',
        loc: '458 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['O que ela deveria fazer já é feito pelo <a href="#/data-grid">DataGrid</a>, melhor e em uso.']
    },
    {
        id: 'modal-dialog',
        nome: 'ModalDialog',
        grupo: 'Código morto',
        resumo: 'Modal genérico, sobreposto pelos que estão vivos.',
        loc: '117 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Sobreposto por <a href="#/confirm-dialog">ConfirmDialog</a> + <a href="#/search-modal">SearchModal</a>.']
    },
    {
        id: 'alert',
        nome: 'Alert',
        grupo: 'Código morto',
        resumo: 'Alerta, sobreposto pelo Toast.',
        loc: '101 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Sobreposto por <a href="#/toast">Toast</a>.']
    },
    {
        id: 'filter-select',
        nome: 'FilterSelect',
        grupo: 'Código morto',
        resumo: 'Select de filtro, sobreposto pelo CustomSelect.',
        loc: '48 + 12',
        destino: 'descartar',
        onda: null,
        amarra: null,
        funcionalidades: ['Sobreposto por <a href="#/custom-select">CustomSelect</a> e <a href="#/column-filter">ColumnFilter</a>.']
    }
];

const ROTULO_DESTINO = {
    core: ['@sk-tecnologia/dev-kit-ui', 'info'],
    sankhya: ['@sk-tecnologia/dev-kit-ui-sankhya', 'neutro'],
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
'<div data-node-id="' + n.id + '">'

// e, uma vez só, no construtor:
container.addEventListener('click', (ev) => {
    const linha = ev.target.closest('[data-node-id]');
    if (linha) {
        this.options.onNodeSelect?.(linha.dataset.nodeId);
    }
});
`),
                        p('O listener no container sobrevive ao <code>innerHTML</code> dos filhos ser refeito — '
                            + 'mesma técnica que o <a href="#/pagination">Pagination</a> já usa.')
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
