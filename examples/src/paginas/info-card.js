import {InfoCard} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const CORPO_PADRAO = '<p style="margin:0">Nenhum conflito encontrado para o período selecionado.</p>';

export default {
    id: 'info-card',
    nome: 'InfoCard',
    grupo: 'Layout',
    status: 'portado',
    resumo: 'Card "ícone + título + corpo", com área de ações no header.',

    render() {
        const alvo = h('div');
        const card = new InfoCard();

        const knobs = controles([
            {chave: 'icon', rotulo: 'icon', tipo: 'lista', valor: 'info',
                opcoes: ['info', 'alert-triangle', 'clipboard-list', 'calendar', 'filter', 'file-text', '']},
            {chave: 'titulo', rotulo: 'title', valor: 'Conflitos de agenda'},
            {chave: 'corpo', rotulo: 'bodyHtml', valor: CORPO_PADRAO},
            {chave: 'acoes', rotulo: 'actionsHtml', valor: '<button class="doc-btn" type="button">Revisar</button>'}
        ], (v) => desenhar(v));

        function desenhar(v) {
            card.options = {
                icon: v.icon || undefined,
                title: v.titulo,
                bodyHtml: v.corpo,
                actionsHtml: v.acoes || undefined
            };
            card.mount(alvo);
        }
        desenhar(knobs.valores);

        // Segundo palco: o estado vazio automatico.
        const alvoVazio = h('div');
        new InfoCard({
            icon: 'clipboard-list',
            title: 'Ordens pendentes',
            bodyHtml: ''
        }).mount(alvoVazio);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Layout',
                titulo: 'InfoCard',
                lead: 'Chassi de card genérico de propósito: não sabe nada de domínio, recebe o HTML do corpo já pronto. '
                    + 'É o bloco com que as telas montam painéis laterais e resumos.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('options + mount(el)'),
                    badge('wrapper React com children', 'info'),
                    badge('48 + 58 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('O card ocupa o container inteiro — quem chama decide margem e espaçamento entre vários cards empilhados.'),
                demo({
                    titulo: 'InfoCard',
                    conteudo: alvo,
                    controles: knobs.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {InfoCard} from '@sk-tecnologia/dev-kit-ui';

const card = new InfoCard({
    icon: 'info',
    title: 'Conflitos de agenda',
    bodyHtml: '<p>Nenhum conflito encontrado para o período.</p>',
    actionsHtml: '<button class="dk-btn-cal" data-action="revisar">Revisar</button>'
});
card.mount(document.getElementById('painel'));

// Sem binding reativo: para atualizar, altere .options e chame mount() de novo.
card.options.bodyHtml = novoHtml;
card.mount();

card.destroy();   // limpa o container
`},
                        {rotulo: 'react', codigo: `
import {InfoCard} from '@sk-tecnologia/dev-kit-ui-react';

// Em React, o corpo vem como children de verdade (createPortal), não como
// string de HTML: estado e eventos do React são preservados.
<InfoCard icon="info" title="Resultados">
    <Tabela rows={rows} />
    <Pagination page={page} total={137} onPageChange={…} />
</InfoCard>
`}
                    ]
                })
            ),

            secao('Estado vazio',
                p('Corpo vazio não precisa de tratamento no host: o CSS do componente escreve o aviso com '
                    + '<code>.dk-info-card-body:empty::before</code>, com o texto de <code>emptyText</code> (padrão "Nenhuma informação.").'),
                demo({
                    titulo: 'bodyHtml: ""',
                    conteudo: alvoVazio,
                    codigo: `
new InfoCard({
    icon: 'clipboard-list',
    title: 'Ordens pendentes',
    bodyHtml: '',          // o próprio CSS do card escreve o estado vazio
    emptyText: 'Nenhuma ordem pendente.'   // opcional
}).mount(el);
`
                })
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new InfoCard(options?)', retorno: 'InfoCard', desc: 'Guarda as opções em <code>card.options</code>.'},
                    {nome: 'card.mount(el?)', desc: 'Reconstrói o card via <code>innerHTML</code> do container. Sem argumento, redesenha no container atual.'},
                    {nome: 'card.destroy()', desc: 'Limpa o container.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'title', tipo: 'string', obrigatorio: true, desc: 'Texto do header.'},
                    {nome: 'bodyHtml', tipo: 'string', padrao: "''", desc: 'HTML do corpo, montado pelo host. Vazio aciona o estado vazio automático.'},
                    {nome: 'icon', tipo: 'string', padrao: '—', desc: 'Nome no <a href="#/icones">registry</a> (ou alias Ionicons). Omitido, o card sai sem ícone.'},
                    {nome: 'actionsHtml', tipo: 'string', padrao: '—', desc: 'HTML à direita do título, no header. Ligue os eventos por delegação no container.'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhuma informação.'", desc: 'Texto do estado vazio (corpo sem conteúdo).'}
                ])
            ),

            secao('Notas de porte',
                nota('<code>bodyHtml</code> e <code>actionsHtml</code> são interpolados crus em <code>innerHTML</code> — é o contrato: '
                    + 'o corpo <em>é</em> HTML do host; escape dado do banco com <code>escapeHtml</code> do core. O <code>title</code> é escapado pelo componente.',
                    {tipo: 'aviso'}),
                p('Mudou: o campo <code>icon</code> agora é um nome do registry inline em vez de um nome Ionicons — '
                    + 'os nomes antigos continuam funcionando via alias.'),
                p('API em inglês e ciclo de vida padrão: <code>new InfoCard(container)</code> + <code>mount(opts)</code> → '
                    + '<code>new InfoCard(options)</code> + <code>mount(el)</code> + <code>destroy()</code>; '
                    + '<code>iconSvg/titulo/corpoHtml/acoesHtml</code> → <code>icon/title/bodyHtml/actionsHtml</code>; '
                    + 'classes <code>.dk-info-card-titulo/-iconSvg/-acoes/-corpo</code> → <code>-title/-icon/-actions/-body</code>.')
            )
        );
    }
};
