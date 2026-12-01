import {Tooltip} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'tooltip',
    nome: 'Tooltip',
    grupo: 'Feedback',
    status: 'portado',
    resumo: 'Substitui o balão nativo do atributo title; aparece só com o mouse parado.',

    render() {
        // A pagina inteira compartilha uma unica instancia global (o componente
        // e um singleton de listeners delegados em document), entao o knob de
        // atraso religa com o novo valor em vez de criar outra.
        const knobs = controles([
            {chave: 'atraso', rotulo: 'delayMs', tipo: 'faixa', valor: 600, min: 0, max: 2500, passo: 100}
        ], (v) => {
            Tooltip.destroy();
            Tooltip.init({delayMs: v.atraso});
            valorAtraso.textContent = v.atraso + ' ms';
        });

        const valorAtraso = h('strong', {texto: '600 ms'});
        knobs.el.appendChild(h('div.doc-controle',
            h('span.doc-controle-rotulo', {texto: 'atraso atual'}),
            h('span', {style: 'height:32px;display:flex;align-items:center'}, valorAtraso)
        ));

        Tooltip.destroy();
        Tooltip.init({delayMs: 600});

        const alvo = (texto, dica, extra) => h('button.doc-btn', {
            type: 'button',
            texto,
            'data-dk-tooltip': dica,
            ...(extra || {})
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Feedback',
                titulo: 'Tooltip',
                lead: 'Um único balão, reaproveitado, que segue o cursor e só aparece depois que o mouse '
                    + 'fica <em>parado</em> sobre o alvo. Clicar ou focar cancela: nesse momento o usuário já sabe o que o campo faz.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('singleton'),
                    badge('delegação em document'),
                    badge('window.Tooltip', 'info')
                ]
            }),

            secao('Demonstração',
                p('Passe o mouse e <strong>espere</strong>. Mova o cursor dentro do botão: o balão acompanha. '
                    + 'Clique: ele some. Role a página com o balão aberto: some também.'),
                demo({
                    titulo: 'Tooltip — data-dk-tooltip',
                    conteudo: h('div.doc-linha',
                        alvo('passe o mouse e espere', 'Aparece depois do atraso configurado abaixo.'),
                        alvo('texto longo', 'Um texto bem mais comprido, para mostrar que o balão '
                            + 'inverte de lado quando não cabe antes da borda da viewport.'),
                        alvo('clique cancela', 'Este some no mousedown.')
                    ),
                    controles: knobs.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {Tooltip} from '@sk-tecnologia/dev-kit-ui';

// Uma vez, no boot da tela:
Tooltip.init();                  // atraso padrão: 1500 ms
Tooltip.init({delayMs: 600});   // ou com atraso próprio

// Qualquer elemento, inclusive os criados depois (delegação em document):
// <button data-dk-tooltip="Explica o que este botão faz">…</button>

Tooltip.destroy();               // solta os listeners globais
`},
                        {rotulo: 'react', codigo: `
import {useTooltip} from '@sk-tecnologia/dev-kit-ui-react';

function Tela() {
    useTooltip({delayMs: 600});   // destroy() automático no unmount; {enabled: false} desliga

    return <button data-dk-tooltip="Recarrega a listagem">Atualizar</button>;
}
`},
                        {rotulo: 'markup', codigo: `
<!-- O atributo pode estar em qualquer ancestral clicável: o componente usa
     closest('[data-dk-tooltip]'), então ícones e spans internos funcionam. -->
<button class="dk-btn-cal" data-dk-tooltip="Abrir calendário">
    <svg class="dk-icon">…</svg>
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
                    + 'Marque o elemento com <code>data-dk-tooltip="texto"</code> — assim o balão nativo não aparece junto do customizado.')
            ),

            secao('API',
                tabelaMetodos([
                    {nome: 'Tooltip.init(opts?)', desc: 'Liga os listeners delegados em <code>document</code>. Seguro chamar mais de uma vez — a segunda chamada só atualiza o atraso.'},
                    {nome: 'Tooltip.destroy()', desc: 'Desliga os listeners, remove o balão do DOM e devolve o atraso ao padrão.'}
                ]),
                sub('opts de init()'),
                tabelaApi([
                    {nome: 'delayMs', tipo: 'number', padrao: '1500', desc: 'Tempo com o mouse parado antes de o balão aparecer.'}
                ])
            ),

            secao('Notas de porte',
                nota('<code>destroy()</code> e o parâmetro <code>delayMs</code> são novos. Na origem o atraso era a constante '
                    + '<code>ATRASO_MS = 1500</code> e não havia como desligar os listeners globais — o que vazava em componentes React desmontados.'),
                nota('API em inglês: <code>iniciar()</code> → <code>init()</code>; a classe de estado do balão '
                    + '<code>.dk-tooltip--visivel</code> → <code>.dk-tooltip--visible</code>. O atributo <code>data-dk-tooltip</code> não mudou.')
            )
        );
    },

    /** Chamado pelo router ao sair da pagina — devolve o atraso ao padrao. */
    destruir() {
        Tooltip.destroy();
    }
};
