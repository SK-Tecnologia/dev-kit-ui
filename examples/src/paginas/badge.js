import {renderBadge, BADGE_VARIANTS, DataGrid} from '@sk-tecnologia/dev-kit-ui';
import {h, p, nota, secao, sub, badge, cabecalho, demo, controles, tabelaApi, tabelaMetodos} from '../ui.js';

const STATUS = {
    A: ['Aberta', 'info'],
    E: ['Em execução', 'warning'],
    F: ['Fechada', 'success'],
    C: ['Cancelada', 'danger'],
    R: ['Rascunho', 'neutral']
};

export default {
    id: 'badge',
    nome: 'Badge',
    grupo: 'Fundação',
    status: 'doc',
    resumo: 'Etiqueta de status: .dk-badge + renderBadge() — pronta para coluna do DataGrid.',

    render() {
        const vitrine = h('div.doc-linha', {
            style: 'gap:10px;flex-wrap:wrap;align-items:center',
            html: BADGE_VARIANTS.map((v) => renderBadge({text: v, variant: v})).join('')
                + renderBadge({text: 'cor própria', color: '#7c3aed', background: '#f5f3ff'})
        });

        const alvo = h('div', {style: 'display:flex;align-items:center;min-height:40px'});
        const knobs = controles([
            {chave: 'text', rotulo: 'text', valor: 'Aberta'},
            {chave: 'variant', rotulo: 'variant', tipo: 'lista', valor: 'info', opcoes: BADGE_VARIANTS.slice()},
            {chave: 'color', rotulo: 'color', valor: ''},
            {chave: 'background', rotulo: 'background', valor: ''}
        ], (v) => desenhar(v));
        function desenhar(v) {
            alvo.innerHTML = renderBadge(v) || '<small style="color:var(--dk-text-faint)">(sem texto: renderBadge devolve \'\')</small>';
        }
        desenhar(knobs.valores);

        const grade = h('div', {style: 'height:240px'});
        new DataGrid({
            plain: true,
            columns: [
                {field: 'NUMOS', label: 'OS', order: 1, defaultWidth: 90},
                {field: 'TITULO', label: 'Título', order: 2, defaultWidth: 240},
                {field: 'STATUS', label: 'Status', order: 3, html: true,
                    format: (row) => {
                        const [text, variant] = STATUS[row.STATUS] || [row.STATUS, 'neutral'];
                        return renderBadge({text, variant});
                    }}
            ],
            rows: [
                {id: 1, NUMOS: 1042, TITULO: 'Troca de rolamento', STATUS: 'A'},
                {id: 2, NUMOS: 1043, TITULO: 'Lubrificação', STATUS: 'E'},
                {id: 3, NUMOS: 1044, TITULO: 'Alinhamento', STATUS: 'F'},
                {id: 4, NUMOS: 1045, TITULO: 'Inspeção visual', STATUS: 'C'},
                {id: 5, NUMOS: 1046, TITULO: 'Calibração', STATUS: 'R'}
            ]
        }).mount(grade);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Fundação',
                titulo: 'Badge',
                lead: 'Etiqueta curta de status ou categoria. Não é componente com ciclo de vida: é a classe '
                    + '<code>.dk-badge</code> mais a função pura <code>renderBadge()</code>, que devolve o HTML pronto para '
                    + 'qualquer template — inclusive a célula do DataGrid.',
                badges: [
                    badge(BADGE_VARIANTS.length + ' variantes', 'ok'),
                    badge('função pura, sem DOM'),
                    badge('React: <Badge/>', 'info'),
                    badge('DevKitUI.badge.renderBadge')
                ]
            }),

            secao('Variantes',
                demo({titulo: 'BADGE_VARIANTS', conteudo: vitrine, codigo: `
import {renderBadge} from '@sk-tecnologia/dev-kit-ui';

renderBadge({text: 'Aberta', variant: 'info'});
// <span class="dk-badge dk-badge--info">Aberta</span>

renderBadge('Rascunho');   // só o texto: neutral

// Cor fora das variantes, só nesta badge (vira --dk-badge-color/--dk-badge-bg inline):
renderBadge({text: 'Lubrificação', color: '#7c3aed', background: '#f5f3ff'});
`})
            ),

            secao('Playground',
                demo({titulo: 'renderBadge(opts)', conteudo: alvo, controles: knobs.el})
            ),

            secao('Em coluna do DataGrid',
                p('O padrão é <code>format</code> + <code>html: true</code>. <code>renderBadge</code> já escapa o texto, então o '
                    + 'HTML cru é seguro. O mapa valor → texto/variante é do host. Ordenação e seleção do funil usam o valor '
                    + 'bruto; a condição de filtro e os rótulos do funil usam o texto visível da badge.'),
                demo({
                    titulo: 'columns[].format + html: true',
                    conteudo: grade,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {DataGrid, renderBadge} from '@sk-tecnologia/dev-kit-ui';

const STATUS = {A: ['Aberta', 'info'], F: ['Fechada', 'success'], C: ['Cancelada', 'danger']};

new DataGrid({
    columns: [
        {field: 'NUMOS', label: 'OS'},
        {field: 'STATUS', label: 'Status', html: true,
            format: (row) => {
                const [text, variant] = STATUS[row.STATUS] || [row.STATUS, 'neutral'];
                return renderBadge({text, variant});
            }}
    ],
    rows
}).mount(el);
`},
                        {rotulo: 'react', codigo: `
import {Badge, DataGrid, renderBadge} from '@sk-tecnologia/dev-kit-ui-react';

<Badge variant="success">Fechada</Badge>

// Na grade, format devolve string: use renderBadge
<DataGrid columns={[{field: 'STATUS', html: true, format: (r) => renderBadge({text: r.STATUS})}]} rows={rows} />
`},
                        {rotulo: 'addon', codigo: `
const {renderBadge} = window.DevKitUI.badge;
celula.innerHTML = renderBadge({text: 'Crítica', variant: 'danger'});
`}
                    ]
                })
            ),

            secao('API',
                sub('Funções'),
                tabelaMetodos([
                    {nome: 'renderBadge(opts | texto)', retorno: 'string', desc: 'HTML da badge. Sem texto devolve <code>\'\'</code>. Não usa DOM.'},
                    {nome: 'BADGE_VARIANTS', retorno: 'string[]', desc: BADGE_VARIANTS.map((v) => '<code>' + v + '</code>').join(', ')}
                ]),
                sub('opts'),
                tabelaApi([
                    {nome: 'text', tipo: 'string | number', obrigatorio: true, desc: 'Texto exibido (escapado). <code>0</code> é válido.'},
                    {nome: 'variant', tipo: 'string', padrao: "'neutral'", desc: 'Uma de <code>BADGE_VARIANTS</code>; outro valor cai em neutral.'},
                    {nome: 'color', tipo: 'string', padrao: '—', desc: 'Cor do texto/borda só desta badge (<code>--dk-badge-color</code>). Valor com <code>;</code>, <code>:</code>, chaves, aspas ou <code>&lt;&gt;</code> é ignorado.'},
                    {nome: 'background', tipo: 'string', padrao: '—', desc: 'Fundo só desta badge (<code>--dk-badge-bg</code>).'},
                    {nome: 'title', tipo: 'string', padrao: '—', desc: 'Tooltip nativo.'},
                    {nome: 'className', tipo: 'string', padrao: '—', desc: 'Classe(s) extra(s).'}
                ])
            ),

            secao('Notas de porte',
                p('Origem: as regras <code>.sk-badge</code> + <code>--azul/verde/vermelho/cinza/laranja</code> que moravam dentro do CSS do '
                    + 'SkDataGrid do addon. Mapeamento: azul → <code>info</code>, verde → <code>success</code>, vermelho → '
                    + '<code>danger</code>, laranja → <code>warning</code>, cinza → <code>neutral</code>.'),
                nota('Para uma paleta própria reutilizável, crie uma classe que redefina <code>--dk-badge-color</code> e '
                    + '<code>--dk-badge-bg</code> com seletor mais específico que a variante (<code>.dk-badge.minha-cor</code>) e '
                    + 'passe <code>className</code>.')
            )
        );
    }
};
