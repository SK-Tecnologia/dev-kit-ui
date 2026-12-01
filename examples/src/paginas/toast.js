import {Toast} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'toast',
    nome: 'Toast',
    grupo: 'Feedback',
    status: 'portado',
    resumo: 'Toast no rodapé esquerdo, com quatro tipos e auto-fechamento.',

    render() {
        const log = consoleEventos();

        const knobs = controles([
            {chave: 'titulo', rotulo: 'title', valor: 'Salvo'},
            {chave: 'mensagem', rotulo: 'message', valor: 'Árvore de ativos gravada.'},
            {chave: 'icon', rotulo: 'opts.icon', tipo: 'lista', valor: '',
                opcoes: [
                    {valor: '', texto: '(padrão do tipo)'},
                    {valor: 'copy', texto: 'copy'},
                    {valor: 'save', texto: 'save'},
                    {valor: 'trash-2', texto: 'trash-2'},
                    {valor: 'printer', texto: 'printer'}
                ]},
            {chave: 'duracao', rotulo: 'opts.durationMs', tipo: 'numero', valor: 0, min: 0, step: 500}
        ], () => {});

        const disparar = (tipo) => {
            const v = knobs.valores;
            const opts = {};
            if (v.icon) {
                opts.icon = v.icon;
            }
            if (v.duracao > 0) {
                opts.durationMs = v.duracao;
            }
            Toast[tipo](v.titulo, v.mensagem, opts);
            log.log('Toast.' + tipo + '(' + JSON.stringify(v.titulo) + ', '
                + JSON.stringify(v.mensagem)
                + (Object.keys(opts).length ? ', ' + JSON.stringify(opts) : '') + ')');
        };

        const botoes = ['success', 'error', 'warning', 'info'].map((tipo) => {
            const btn = h('button.doc-btn', {type: 'button', texto: tipo});
            btn.addEventListener('click', () => disparar(tipo));
            return btn;
        });

        const btnFechar = h('button.doc-btn', {type: 'button', texto: 'dismiss()'});
        btnFechar.addEventListener('click', () => {
            Toast.dismiss();
            log.log('Toast.dismiss()');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Feedback',
                titulo: 'Toast',
                lead: 'Notificação curta no canto inferior esquerdo. Um único toast por vez: '
                    + 'disparar outro substitui o anterior, então o usuário nunca vê pilha de balões.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('singleton'),
                    badge('128 + 135 LOC na origem'),
                    badge('window.Toast', 'info')
                ]
            }),

            secao('Demonstração',
                p('Ajuste os controles e dispare. O console abaixo registra exatamente a chamada feita.'),
                demo({
                    titulo: 'Toast — quatro tipos',
                    conteudo: h('div.doc-linha', ...botoes, btnFechar),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {Toast} from '@sk-tecnologia/dev-kit-ui';

Toast.success('Salvo', 'Árvore de ativos gravada.');
Toast.error('Erro', 'Falha ao salvar.');
Toast.warning('Atenção', 'Revise os campos destacados.');
Toast.info('Info', 'Nada a processar no período.');

// Sobrescrevendo o glifo e o tempo visível:
Toast.show('success', 'Duplicar', 'Cópia criada.', {icon: 'copy', durationMs: 2000});

Toast.dismiss();   // fecha o toast aberto, se houver
`},
                        {rotulo: 'react', codigo: `
import {useToast} from '@sk-tecnologia/dev-kit-ui-react';

function Salvar() {
    const toast = useToast();   // a mesma API do core, referência estável

    return (
        <button onClick={() => toast.success('Salvo', 'Registro gravado.')}>
            Salvar
        </button>
    );
}
`},
                        {rotulo: 'addon sankhya', codigo: `
<!-- launcher/MinhaTela.body -->
<script src="components/dev-kit-ui/dev-kit-ui.global.js"></script>

<script>
    // Era window.SkToast no addon; agora sem o prefixo.
    window.Toast.success('Salvo', 'Árvore de ativos gravada.');
</script>
`}
                    ]
                })
            ),

            secao('Comportamento',
                lista([
                    '<strong>Um por vez.</strong> Um toast novo remove o anterior do DOM antes de entrar — o id é fixo (<code>dk-toast</code>).',
                    '<strong>Tempo visível.</strong> 3,6 s em <code>success</code> e <code>info</code>; 8 s em <code>error</code> e <code>warning</code>, que são os casos em que o usuário precisa ler.',
                    '<strong>Acessibilidade.</strong> <code>role="alert"</code> em <code>error</code> e <code>role="status"</code> nos demais, então o leitor de tela interrompe só no erro.',
                    '<strong>Escapa o conteúdo.</strong> Título e mensagem passam por <code>escapeHtml</code> — texto vindo do banco não injeta markup.',
                    '<strong>Sem DOM, não quebra.</strong> Em SSR/Node a chamada é no-op em vez de explodir.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: "Toast.success(title, message, opts?)", desc: 'Toast verde, ícone <code>check</code>, 3,6 s.'},
                    {nome: "Toast.error(title, message, opts?)", desc: 'Toast vermelho, ícone <code>alert-circle</code>, 8 s, <code>role="alert"</code>.'},
                    {nome: "Toast.warning(title, message, opts?)", desc: 'Toast laranja, ícone <code>alert-triangle</code>, 8 s.'},
                    {nome: "Toast.info(title, message, opts?)", desc: 'Toast azul, ícone <code>info</code>, 3,6 s.'},
                    {nome: "Toast.show(type, title, message, opts?)", desc: 'Forma genérica; <code>type</code> é um dos quatro acima.'},
                    {nome: 'Toast.dismiss()', desc: 'Fecha o toast aberto com a animação de saída.'}
                ]),
                sub('opts'),
                tabelaApi([
                    {nome: 'icon', tipo: 'string', padrao: 'do tipo', desc: 'Nome no <a href="#/icones">registry de ícones</a> — sobrescreve o glifo padrão do tipo.'},
                    {nome: 'durationMs', tipo: 'number', padrao: '3600 / 8000', desc: 'Tempo visível antes do auto-fechamento. <code>0</code> = não fecha sozinho.'}
                ])
            ),

            secao('Notas de porte',
                nota('O <code>&lt;i data-lucide&gt;</code> + CDN do Lucide virou ícone SVG inline. '
                    + '<code>dismiss()</code> é novo e existe para o wrapper React conseguir fechar o toast no unmount.'),
                p('Fora isso, a API pública é a do <code>components/SkToast/</code> do addon de origem, com uma troca '
                    + 'para inglês: <code>opts.duracaoMs</code> → <code>opts.durationMs</code>. O id fixo do elemento '
                    + 'deixou de carregar o prefixo do produto de origem (<code>dk-mms-toast</code> → <code>dk-toast</code>).')
            )
        );
    }
};
