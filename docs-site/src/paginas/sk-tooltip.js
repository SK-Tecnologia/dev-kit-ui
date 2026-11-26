import {SkTooltip} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'sk-tooltip',
    nome: 'SkTooltip',
    grupo: 'Feedback',
    status: 'portado',
    resumo: 'Substitui o balão nativo do atributo title; aparece só com o mouse parado.',

    render() {
        // A pagina inteira compartilha uma unica instancia global (o componente
        // e um singleton de listeners delegados em document), entao o knob de
        // atraso religa com o novo valor em vez de criar outra.
        const knobs = controles([
            {chave: 'atraso', rotulo: 'atrasoMs', tipo: 'faixa', valor: 600, min: 0, max: 2500, passo: 100}
        ], (v) => {
            SkTooltip.destruir();
            SkTooltip.iniciar({atrasoMs: v.atraso});
            valorAtraso.textContent = v.atraso + ' ms';
        });

        const valorAtraso = h('strong', {texto: '600 ms'});
        knobs.el.appendChild(h('div.doc-controle',
            h('span.doc-controle-rotulo', {texto: 'atraso atual'}),
            h('span', {style: 'height:32px;display:flex;align-items:center'}, valorAtraso)
        ));

        SkTooltip.destruir();
        SkTooltip.iniciar({atrasoMs: 600});

        const alvo = (texto, dica, extra) => h('button.doc-btn', {
            type: 'button',
            texto,
            'data-sk-tooltip': dica,
            ...(extra || {})
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Feedback',
                titulo: 'SkTooltip',
                lead: 'Um único balão, reaproveitado, que segue o cursor e só aparece depois que o mouse '
                    + 'fica <em>parado</em> sobre o alvo. Clicar ou focar cancela: nesse momento o usuário já sabe o que o campo faz.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('singleton'),
                    badge('delegação em document'),
                    badge('window.SkTooltip', 'info')
                ]
            }),

            secao('Demonstração',
                p('Passe o mouse e <strong>espere</strong>. Mova o cursor dentro do botão: o balão acompanha. '
                    + 'Clique: ele some. Role a página com o balão aberto: some também.'),
                demo({
                    titulo: 'SkTooltip — data-sk-tooltip',
                    conteudo: h('div.doc-linha',
                        alvo('passe o mouse e espere', 'Aparece depois do atraso configurado abaixo.'),
                        alvo('texto longo', 'Um texto bem mais comprido, para mostrar que o balão '
                            + 'inverte de lado quando não cabe antes da borda da viewport.'),
                        alvo('clique cancela', 'Este some no mousedown.')
                    ),
                    controles: knobs.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkTooltip} from '@sk-ui/core';

// Uma vez, no boot da tela:
SkTooltip.iniciar();                  // atraso padrão: 1500 ms
SkTooltip.iniciar({atrasoMs: 600});   // ou com atraso próprio

// Qualquer elemento, inclusive os criados depois (delegação em document):
// <button data-sk-tooltip="Explica o que este botão faz">…</button>

SkTooltip.destruir();                 // solta os listeners globais
`},
                        {rotulo: 'react', codigo: `
import {useSkTooltip} from '@sk-ui/react';

function Tela() {
    useSkTooltip({atrasoMs: 600});   // destruir() automático no unmount

    return <button data-sk-tooltip="Recarrega a listagem">Atualizar</button>;
}
`},
                        {rotulo: 'markup', codigo: `
<!-- O atributo pode estar em qualquer ancestral clicável: o componente usa
     closest('[data-sk-tooltip]'), então ícones e spans internos funcionam. -->
<button class="sk-btn-cal" data-sk-tooltip="Abrir calendário">
    <svg class="sk-icon">…</svg>
</button>
`}
                    ]
                })
            ),

            secao('Por que não o title nativo',
                lista([
                    'O balão nativo não é estilizável e seu atraso varia por navegador.',
                    '<strong>Não é cortado.</strong> O balão vive em <code>document.body</code> com <code>position: fixed</code>, '
                        + 'então nenhum ancestral com <code>overflow: hidden</code> o recorta — que é o caso de quase toda grade e painel.',
                    '<strong>Inverte sozinho.</strong> Se não couber à direita/abaixo do cursor, aparece do outro lado.',
                    '<strong>Some na ação.</strong> <code>mousedown</code>, <code>focus</code> e <code>scroll</code> cancelam o balão pendente ou escondem o visível.'
                ]),
                nota('O componente <strong>não</strong> converte <code>title</code> automaticamente. '
                    + 'Marque o elemento com <code>data-sk-tooltip="texto"</code> — assim o balão nativo não aparece junto do customizado.')
            ),

            secao('API',
                tabelaMetodos([
                    {nome: 'SkTooltip.iniciar(opts?)', desc: 'Liga os listeners delegados em <code>document</code>. Seguro chamar mais de uma vez — a segunda chamada só atualiza o atraso.'},
                    {nome: 'SkTooltip.destruir()', desc: 'Desliga os listeners, remove o balão do DOM e devolve o atraso ao padrão.'}
                ]),
                sub('opts de iniciar()'),
                tabelaApi([
                    {nome: 'atrasoMs', tipo: 'number', padrao: '1500', desc: 'Tempo com o mouse parado antes de o balão aparecer.'}
                ])
            ),

            secao('Notas de porte',
                nota('<code>destruir()</code> e o parâmetro <code>atrasoMs</code> são novos. Na origem o atraso era a constante '
                    + '<code>ATRASO_MS = 1500</code> e não havia como desligar os listeners globais — o que vazava em componentes React desmontados.')
            )
        );
    },

    /** Chamado pelo router ao sair da pagina — devolve o atraso ao padrao. */
    destruir() {
        SkTooltip.destruir();
    }
};
