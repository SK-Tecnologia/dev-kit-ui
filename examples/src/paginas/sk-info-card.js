import {SkInfoCard} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const CORPO_PADRAO = '<p style="margin:0">Nenhum conflito encontrado para o período selecionado.</p>';

export default {
    id: 'sk-info-card',
    nome: 'SkInfoCard',
    grupo: 'Layout',
    status: 'portado',
    resumo: 'Card "ícone + título + corpo", com área de ações no header.',

    render() {
        const alvo = h('div');
        const card = new SkInfoCard(alvo);

        const knobs = controles([
            {chave: 'icone', rotulo: 'icone', tipo: 'lista', valor: 'info',
                opcoes: ['info', 'alert-triangle', 'clipboard-list', 'calendar', 'filter', 'file-text', '']},
            {chave: 'titulo', rotulo: 'titulo', valor: 'Conflitos de agenda'},
            {chave: 'corpo', rotulo: 'corpoHtml', valor: CORPO_PADRAO},
            {chave: 'acoes', rotulo: 'acoesHtml', valor: '<button class="doc-btn" type="button">Revisar</button>'}
        ], (v) => desenhar(v));

        function desenhar(v) {
            card.mount({
                icone: v.icone || undefined,
                titulo: v.titulo,
                corpoHtml: v.corpo,
                acoesHtml: v.acoes || undefined
            });
        }
        desenhar(knobs.valores);

        // Segundo palco: o estado vazio automatico.
        const alvoVazio = h('div');
        new SkInfoCard(alvoVazio).mount({
            icone: 'clipboard-list',
            titulo: 'Ordens pendentes',
            corpoHtml: ''
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Layout',
                titulo: 'SkInfoCard',
                lead: 'Chassi de card genérico de propósito: não sabe nada de domínio, recebe o HTML do corpo já pronto. '
                    + 'É o bloco com que as telas montam painéis laterais e resumos.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('mount(opts)'),
                    badge('wrapper React com children', 'info'),
                    badge('48 + 58 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('O card ocupa o container inteiro — quem chama decide margem e espaçamento entre vários cards empilhados.'),
                demo({
                    titulo: 'SkInfoCard',
                    conteudo: alvo,
                    controles: knobs.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkInfoCard} from '@sk-ui/core';

const card = new SkInfoCard(document.getElementById('painel'));

card.mount({
    icone: 'info',
    titulo: 'Conflitos de agenda',
    corpoHtml: '<p>Nenhum conflito encontrado para o período.</p>',
    acoesHtml: '<button class="sk-btn-cal" data-acao="revisar">Revisar</button>'
});

// Sem binding reativo: para atualizar, chame mount() de novo.
card.mount({icone: 'info', titulo: 'Conflitos de agenda', corpoHtml: novoHtml});
`},
                        {rotulo: 'react', codigo: `
import {SkInfoCard} from '@sk-ui/react';

// Em React, o corpo vem como children de verdade (createPortal), não como
// string de HTML: estado e eventos do React são preservados.
<SkInfoCard icone="info" titulo="Resultados" acoesHtml={null}>
    <Tabela linhas={linhas} />
    <SkPaginador pagina={pagina} total={137} onMudarPagina={…} />
</SkInfoCard>
`}
                    ]
                })
            ),

            secao('Estado vazio',
                p('Corpo vazio não precisa de tratamento no host: o CSS do componente escreve o aviso com '
                    + '<code>.sk-info-card-corpo:empty::before</code>.'),
                demo({
                    titulo: 'corpoHtml: ""',
                    conteudo: alvoVazio,
                    codigo: `
new SkInfoCard(el).mount({
    icone: 'clipboard-list',
    titulo: 'Ordens pendentes',
    corpoHtml: ''          // o próprio CSS do card escreve o estado vazio
});
`
                })
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkInfoCard(container)', retorno: 'SkInfoCard', desc: 'Guarda o elemento onde o card será montado.'},
                    {nome: 'card.mount(opts)', desc: 'Reconstrói o card via <code>innerHTML</code> do container.'}
                ]),
                sub('opts de mount()'),
                tabelaApi([
                    {nome: 'titulo', tipo: 'string', obrigatorio: true, desc: 'Texto do header.'},
                    {nome: 'corpoHtml', tipo: 'string', padrao: "''", desc: 'HTML do corpo, montado pelo host. Vazio aciona o estado vazio automático.'},
                    {nome: 'icone', tipo: 'string', padrao: '—', desc: 'Nome no <a href="#/icones">registry</a> (ou alias Ionicons). Omitido, o card sai sem ícone.'},
                    {nome: 'acoesHtml', tipo: 'string', padrao: '—', desc: 'HTML à direita do título, no header. Ligue os eventos por delegação no container.'}
                ])
            ),

            secao('Notas de porte',
                nota('<code>titulo</code> e <code>corpoHtml</code> são interpolados crus em <code>innerHTML</code> — é o contrato: '
                    + 'o corpo <em>é</em> HTML do host. Se o título vier do banco, escape antes com <code>escapeHtml</code> do core.',
                    {tipo: 'aviso'}),
                p('Mudou: o campo <code>icone</code> agora é um nome do registry inline em vez de um nome Ionicons — '
                    + 'os nomes antigos continuam funcionando via alias.')
            )
        );
    }
};
