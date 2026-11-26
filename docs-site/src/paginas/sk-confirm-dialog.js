import {SkConfirmDialog} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

export default {
    id: 'sk-confirm-dialog',
    nome: 'SkConfirmDialog',
    grupo: 'Feedback',
    status: 'portado',
    resumo: 'Confirmação/alerta baseado em Promise, com três temas.',

    render() {
        const dialog = new SkConfirmDialog();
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
            log.log('show(' + JSON.stringify(opts) + ')');
            const resultado = await dialog.show(opts);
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
                log.log('show({type: "' + type + '", …})');
                const r = await dialog.show({type, title, message, onlyOk: type === 'info'});
                log.log('→ resolve(' + r + ')');
            });
            return btn;
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Feedback',
                titulo: 'SkConfirmDialog',
                lead: '<code>show()</code> devolve uma Promise que resolve <code>true</code> no confirmar e '
                    + '<code>false</code> no cancelar — então o fluxo de confirmação vira uma linha de <code>await</code>, sem callback aninhada.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('Promise<boolean>', 'info'),
                    badge('overlay único no body'),
                    badge('window.SkConfirmDialog', 'info')
                ]
            }),

            secao('Demonstração',
                p('Os três atalhos usam presets prontos; os controles montam a chamada campo a campo. '
                    + 'Repare no console: a Promise resolve depois da interação.'),
                demo({
                    titulo: 'SkConfirmDialog — temas',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnAbrir, ...atalhos),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkConfirmDialog} from '@sk-ui/core';

const dialog = new SkConfirmDialog();   // uma instância serve a tela inteira

async function excluir(id) {
    const ok = await dialog.show({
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
await dialog.show({
    type: 'info',
    title: 'Período bloqueado',
    message: 'Este mês já foi fechado.',
    onlyOk: true
});
`},
                        {rotulo: 'react', codigo: `
import {useSkConfirm} from '@sk-ui/react';

function Linha({registro}) {
    const confirmar = useSkConfirm();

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
                nota('Um único <code>#sk-confirm-dialog-overlay</code> existe no <code>body</code>, compartilhado por todas as instâncias. '
                    + 'Os listeners são religados a cada <code>show()</code> e soltos ao fechar, então não há acúmulo entre chamadas.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkConfirmDialog()', retorno: 'SkConfirmDialog', desc: 'Garante o overlay no DOM. Construir várias vezes é barato — reaproveita o mesmo elemento.'},
                    {nome: 'dialog.show(options?)', retorno: 'Promise&lt;boolean&gt;', desc: 'Abre o diálogo e resolve com o resultado. Foca o botão de confirmar.'}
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
                    + '(antes só clique fora e botão), e a classe interna <code>.hidden</code> virou <code>.sk-hidden</code> '
                    + 'para não colidir com a <code>.hidden</code> do Tailwind da página host.')
            )
        );
    }
};
