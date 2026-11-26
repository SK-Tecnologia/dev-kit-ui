import {SkToast} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'sk-toast',
    nome: 'SkToast',
    grupo: 'Feedback',
    status: 'portado',
    resumo: 'Toast no rodapé esquerdo, com quatro tipos e auto-fechamento.',

    render() {
        const log = consoleEventos();

        const knobs = controles([
            {chave: 'titulo', rotulo: 'title', valor: 'Salvo'},
            {chave: 'mensagem', rotulo: 'message', valor: 'Árvore de ativos gravada.'},
            {chave: 'icone', rotulo: 'opts.icon', tipo: 'lista', valor: '',
                opcoes: [
                    {valor: '', texto: '(padrão do tipo)'},
                    {valor: 'copy', texto: 'copy'},
                    {valor: 'save', texto: 'save'},
                    {valor: 'trash-2', texto: 'trash-2'},
                    {valor: 'printer', texto: 'printer'}
                ]},
            {chave: 'duracao', rotulo: 'opts.duracaoMs', tipo: 'numero', valor: 0, min: 0, step: 500}
        ], () => {});

        const disparar = (tipo) => {
            const v = knobs.valores;
            const opts = {};
            if (v.icone) {
                opts.icon = v.icone;
            }
            if (v.duracao > 0) {
                opts.duracaoMs = v.duracao;
            }
            SkToast[tipo](v.titulo, v.mensagem, opts);
            log.log('SkToast.' + tipo + '(' + JSON.stringify(v.titulo) + ', '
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
            SkToast.dismiss();
            log.log('SkToast.dismiss()');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Feedback',
                titulo: 'SkToast',
                lead: 'Notificação curta no canto inferior esquerdo. Um único toast por vez: '
                    + 'disparar outro substitui o anterior, então o usuário nunca vê pilha de balões.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('singleton'),
                    badge('128 + 135 LOC na origem'),
                    badge('window.SkToast', 'info')
                ]
            }),

            secao('Demonstração',
                p('Ajuste os controles e dispare. O console abaixo registra exatamente a chamada feita.'),
                demo({
                    titulo: 'SkToast — quatro tipos',
                    conteudo: h('div.doc-linha', ...botoes, btnFechar),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkToast} from '@sk-ui/core';

SkToast.success('Salvo', 'Árvore de ativos gravada.');
SkToast.error('Erro', 'Falha ao salvar.');
SkToast.warning('Atenção', 'Revise os campos destacados.');
SkToast.info('Info', 'Nada a processar no período.');

// Sobrescrevendo o glifo e o tempo visível:
SkToast.show('success', 'Duplicar', 'Cópia criada.', {icon: 'copy', duracaoMs: 2000});

SkToast.dismiss();   // fecha o toast aberto, se houver
`},
                        {rotulo: 'react', codigo: `
import {useSkToast} from '@sk-ui/react';

function Salvar() {
    const toast = useSkToast();   // fecha o toast no unmount

    return (
        <button onClick={() => toast.success('Salvo', 'Registro gravado.')}>
            Salvar
        </button>
    );
}
`},
                        {rotulo: 'addon sankhya', codigo: `
<!-- launcher/MinhaTela.body -->
<script src="components/sk-ui/sk-ui.global.js"></script>

<script>
    // Global idêntico ao de hoje — nenhum controller precisa mudar.
    window.SkToast.success('Salvo', 'Árvore de ativos gravada.');
</script>
`}
                    ]
                })
            ),

            secao('Comportamento',
                lista([
                    '<strong>Um por vez.</strong> Um toast novo remove o anterior do DOM antes de entrar — o id é fixo (<code>sk-mms-toast</code>).',
                    '<strong>Tempo visível.</strong> 3,6 s em <code>success</code> e <code>info</code>; 8 s em <code>error</code> e <code>warning</code>, que são os casos em que o usuário precisa ler.',
                    '<strong>Acessibilidade.</strong> <code>role="alert"</code> em <code>error</code> e <code>role="status"</code> nos demais, então o leitor de tela interrompe só no erro.',
                    '<strong>Escapa o conteúdo.</strong> Título e mensagem passam por <code>escapeHtml</code> — texto vindo do banco não injeta markup.',
                    '<strong>Sem DOM, não quebra.</strong> Em SSR/Node a chamada é no-op em vez de explodir.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: "SkToast.success(title, message, opts?)", desc: 'Toast verde, ícone <code>check</code>, 3,6 s.'},
                    {nome: "SkToast.error(title, message, opts?)", desc: 'Toast vermelho, ícone <code>alert-circle</code>, 8 s, <code>role="alert"</code>.'},
                    {nome: "SkToast.warning(title, message, opts?)", desc: 'Toast laranja, ícone <code>alert-triangle</code>, 8 s.'},
                    {nome: "SkToast.info(title, message, opts?)", desc: 'Toast azul, ícone <code>info</code>, 3,6 s.'},
                    {nome: "SkToast.show(type, title, message, opts?)", desc: 'Forma genérica; <code>type</code> é um dos quatro acima.'},
                    {nome: 'SkToast.dismiss()', desc: 'Fecha o toast aberto com a animação de saída.'}
                ]),
                sub('opts'),
                tabelaApi([
                    {nome: 'icon', tipo: 'string', padrao: 'do tipo', desc: 'Nome no <a href="#/icones">registry de ícones</a> — sobrescreve o glifo padrão do tipo.'},
                    {nome: 'duracaoMs', tipo: 'number', padrao: '3600 / 8000', desc: 'Tempo visível antes do auto-fechamento.'}
                ])
            ),

            secao('Notas de porte',
                nota('O <code>&lt;i data-lucide&gt;</code> + CDN do Lucide virou ícone SVG inline. '
                    + '<code>dismiss()</code> é novo e existe para o wrapper React conseguir fechar o toast no unmount.'),
                p('A API pública continua idêntica à do <code>components/SkToast/</code> do '
                    + '<code>modulo-manutecao-skms-all-addon</code>.')
            )
        );
    }
};
