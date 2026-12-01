import {ConfirmDialog} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'confirm-dialog',
    nome: 'ConfirmDialog',
    grupo: 'Feedback',
    status: 'portado',
    resumo: 'Confirmação/alerta baseado em Promise, com três temas.',

    render() {
        const dialog = new ConfirmDialog();
        const log = consoleEventos();

        const knobs = controles([
            {chave: 'type', rotulo: 'type', tipo: 'lista', valor: 'warning',
                opcoes: ['warning', 'danger', 'info']},
            {chave: 'title', rotulo: 'title', valor: 'Excluir registro?'},
            {chave: 'message', rotulo: 'message', valor: 'Esta ação não pode ser desfeita.'},
            {chave: 'confirmText', rotulo: 'confirmText', valor: ''},
            {chave: 'cancelText', rotulo: 'cancelText', valor: ''},
            {chave: 'onlyOk', rotulo: 'onlyOk (sem Cancelar)', tipo: 'bool', valor: false}
        ], () => {});

        const abrir = async () => {
            const v = knobs.valores;
            const opts = {type: v.type, title: v.title, message: v.message, onlyOk: v.onlyOk};
            if (v.confirmText) {
                opts.confirmText = v.confirmText;
            }
            if (v.cancelText) {
                opts.cancelText = v.cancelText;
            }
            log.log('open(' + JSON.stringify(opts) + ')');
            const resultado = await dialog.open(opts);
            log.log('→ resolve(' + resultado + ')');
        };

        const btnAbrir = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'abrir diálogo'});
        btnAbrir.addEventListener('click', abrir);

        const atalhos = [
            ['danger', 'Excluir registro?', 'O ativo e todos os filhos dele serão removidos.'],
            ['warning', 'Descartar alterações?', 'As mudanças não salvas serão perdidas.'],
            ['info', 'Período bloqueado', 'Este mês já foi fechado e não aceita lançamento.']
        ].map(([type, title, message]) => {
            const btn = h('button.doc-btn', {type: 'button', texto: type});
            btn.addEventListener('click', async () => {
                log.log('open({type: "' + type + '", …})');
                const r = await dialog.open({type, title, message, onlyOk: type === 'info'});
                log.log('→ resolve(' + r + ')');
            });
            return btn;
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Feedback',
                titulo: 'ConfirmDialog',
                lead: '<code>open()</code> devolve uma Promise que resolve <code>true</code> no confirmar e '
                    + '<code>false</code> no cancelar — então o fluxo de confirmação vira uma linha de <code>await</code>, sem callback aninhada.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('Promise<boolean>', 'info'),
                    badge('overlay único no body'),
                    badge('window.ConfirmDialog', 'info')
                ]
            }),

            secao('Demonstração',
                p('Os três atalhos usam presets prontos; os controles montam a chamada campo a campo. '
                    + 'Repare no console: a Promise resolve depois da interação.'),
                demo({
                    titulo: 'ConfirmDialog — temas',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnAbrir, ...atalhos),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {ConfirmDialog} from '@sk-tecnologia/dev-kit-ui';

const dialog = new ConfirmDialog();   // uma instância serve a tela inteira

async function excluir(id) {
    const ok = await dialog.open({
        type: 'danger',
        title: 'Excluir registro?',
        message: 'O ativo e todos os filhos dele serão removidos.',
        confirmText: 'Excluir'
    });
    if (!ok) {
        return;
    }
    await api.excluir(id);
}

// Alerta de bloqueio: um botão só, sem Cancelar.
await dialog.open({
    type: 'info',
    title: 'Período bloqueado',
    message: 'Este mês já foi fechado.',
    onlyOk: true
});
`},
                        {rotulo: 'react', codigo: `
import {useConfirm} from '@sk-tecnologia/dev-kit-ui-react';

function Linha({registro}) {
    const confirmar = useConfirm();

    async function excluir() {
        if (await confirmar({type: 'danger', title: 'Excluir registro?'})) {
            // ...
        }
    }

    return <button onClick={excluir}>Excluir</button>;
}
`}
                    ]
                })
            ),

            secao('Como ele fecha',
                lista([
                    '<strong>Confirmar</strong> → <code>true</code>.',
                    '<strong>Cancelar</strong> → <code>false</code>.',
                    '<strong>Clique fora</strong> e <strong>Escape</strong> → <code>false</code> no modo normal, '
                        + 'e <code>true</code> quando <code>onlyOk</code> — porque ali o único botão é "Entendi", '
                        + 'e fechar o aviso <em>é</em> o ato de confirmar que leu.'
                ]),
                nota('Cada instância tem o próprio overlay (<code>[data-dk-confirm-dialog]</code>): dois diálogos abertos são independentes, '
                    + 'e Escape fecha só o de cima, sem propagar. Os listeners são religados a cada <code>open()</code> e soltos ao fechar.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new ConfirmDialog()', retorno: 'ConfirmDialog', desc: 'Cria o overlay desta instância no <code>body</code>.'},
                    {nome: 'dialog.open(options?)', retorno: 'Promise&lt;boolean&gt;', desc: 'Abre o diálogo e resolve com o resultado. Foca o botão de confirmar. Se já havia um aberto por esta instância, ele resolve <code>false</code> antes.'},
                    {nome: 'dialog.close()', desc: 'Fecha programaticamente; a Promise pendente resolve <code>false</code>. Seguro sem diálogo aberto.'},
                    {nome: 'dialog.isOpen()', retorno: 'boolean', desc: 'Se há um diálogo aberto por esta instância.'},
                    {nome: 'dialog.destroy()', desc: 'Fecha (resolvendo <code>false</code>) e remove o overlay do <code>body</code>. O próximo <code>open()</code> recria.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'type', tipo: "'danger' | 'warning' | 'info'", padrao: "'warning'", desc: 'Define ícone, cor do ícone e cor do botão de confirmar.'},
                    {nome: 'title', tipo: 'string', padrao: "'Confirmação'", desc: 'Título do card.'},
                    {nome: 'message', tipo: 'string', padrao: "''", desc: 'Corpo. Inserido como <code>textContent</code> — não aceita HTML, por segurança.'},
                    {nome: 'confirmText', tipo: 'string', padrao: "'Confirmar' / 'Entendi'", desc: 'Rótulo do botão primário (o segundo padrão vale quando <code>onlyOk</code>).'},
                    {nome: 'cancelText', tipo: 'string', padrao: "'Cancelar'", desc: 'Rótulo do botão secundário.'},
                    {nome: 'onlyOk', tipo: 'boolean', padrao: 'false', desc: 'Esconde o Cancelar — para bloqueio/aviso, em que não há escolha a fazer.'}
                ])
            ),

            secao('Notas de porte',
                nota('Mudou em relação à origem: ícone inline no lugar do Lucide por CDN, <strong>Escape fecha</strong> '
                    + '(antes só clique fora e botão), e a classe interna <code>.hidden</code> virou <code>.dk-hidden</code> '
                    + 'para não colidir com a <code>.hidden</code> do Tailwind da página host.'),
                nota('API em inglês e ciclo de vida de modal: <code>show()</code> → <code>open()</code>, mais <code>close()</code>, '
                    + '<code>isOpen()</code> e <code>destroy()</code>; o atributo dos botões <code>data-act="confirmar|cancelar"</code> → '
                    + '<code>data-action="confirm|cancel"</code>. <code>useConfirm()</code> fecha o diálogo pendente no unmount.')
            )
        );
    }
};
