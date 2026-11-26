import {h, p, nota, secao, sub, badge, cabecalho, codigo, tabelaApi, tabelaMetodos, lista} from '../ui.js';

export default {
    id: 'react',
    nome: 'Wrappers React',
    grupo: 'Fundação',
    status: 'doc',
    resumo: '4 componentes e 4 hooks que embrulham o core no ciclo de vida do React.',

    render() {
        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Fundação',
                titulo: '@sk-ui/react',
                lead: 'Wrappers <strong>finos</strong>: nenhuma lógica de UI mora aqui. O comportamento é exatamente o do core, '
                    + 'só embrulhado no ciclo de vida do React — montagem por ref, re-mount quando as props mudam, limpeza no unmount.',
                badges: [
                    badge('4 componentes', 'ok'),
                    badge('4 hooks', 'ok'),
                    badge('89 testes', 'ok'),
                    badge('React 18', 'info')
                ]
            }),

            nota('Esta página é referência escrita. As demos ao vivo deste site rodam a <strong>API vanilla</strong>, '
                + 'que é a mesma por baixo. Para ver os wrappers React rodando, use <code>npm run dev:react</code> '
                + '(playground em <code>playground/react</code>).'),

            secao('Setup',
                codigo(`
npm install @sk-ui/core @sk-ui/react
`),
                p('O CSS <strong>não</strong> é importado automaticamente pelo pacote React — importe uma vez, no root do app:'),
                codigo(`
import '@sk-ui/core/sk-ui.css';
`)
            ),

            secao('Exemplo completo',
                codigo(`
import {useState} from 'react';
import {
    SkPaginador, SkInfoCard, SkSelect, SkDateInput,
    useSkToast, useSkConfirm, useSkTooltip
} from '@sk-ui/react';
import '@sk-ui/core/sk-ui.css';

function Listagem() {
    const toast = useSkToast();
    const confirmar = useSkConfirm();
    useSkTooltip();                 // habilita data-sk-tooltip="..."

    const [pagina, setPagina] = useState(1);
    const [situacao, setSituacao] = useState('A');
    const [data, setData] = useState('');

    async function excluir() {
        if (await confirmar({type: 'danger', title: 'Excluir registro?'})) {
            toast.success('Excluído', 'Registro removido.');
        }
    }

    return (
        <SkInfoCard icone="info" titulo="Resultados">
            <SkSelect
                value={situacao}
                onChange={setSituacao}
                options={[
                    {valor: 'A', texto: 'Ativo'},
                    {valor: 'I', texto: 'Inativo'}
                ]}
            />
            <SkDateInput value={data} onChange={setData} tipo="DATA" />
            <SkPaginador
                pagina={pagina}
                tamanhoPagina={10}
                total={137}
                onMudarPagina={({pagina}) => setPagina(pagina)}
            />
            <button data-sk-tooltip="Remove o registro" onClick={excluir}>Excluir</button>
        </SkInfoCard>
    );
}
`)
            ),

            secao('Componentes',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'componente'}),
                            h('th', {texto: 'props'}),
                            h('th', {texto: 'envolve'})
                        )),
                        h('tbody',
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '<SkPaginador/>'}),
                                h('td', {html: '<code>pagina</code>, <code>tamanhoPagina</code>, <code>total</code>, <code>tamanhosPagina</code>, <code>onMudarPagina</code>'}),
                                h('td', {html: '<a href="#/sk-paginador">SkPaginador</a>'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '<SkInfoCard/>'}),
                                h('td', {html: '<code>icone</code>, <code>titulo</code>, <code>corpoHtml</code>, <code>acoesHtml</code>, <code>children</code>'}),
                                h('td', {html: '<a href="#/sk-info-card">SkInfoCard</a>'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '<SkSelect/>'}),
                                h('td', {html: '<code>value</code>, <code>onChange</code>, <code>options</code>, <code>disabled</code>, <code>id</code>'}),
                                h('td', {html: '<a href="#/sk-custom-select">SkCustomSelect</a>'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: '<SkDateInput/>'}),
                                h('td', {html: '<code>value</code>, <code>onChange</code>, <code>tipo</code>, <code>disabled</code>, <code>placeholder</code>'}),
                                h('td', {html: '<a href="#/sk-date-picker">SkDatePicker</a>'})
                            )
                        )
                    )
                ),
                nota('<code>&lt;SkInfoCard/&gt;</code> com <code>children</code> usa <code>createPortal</code> para o React renderizar o corpo '
                    + '<em>de verdade</em> dentro do chassi desenhado pelo core — sem <code>innerHTML</code>, preservando estado e eventos. '
                    + 'Esse é o padrão a seguir quando um componente portado tiver slot de conteúdo.')
            ),

            secao('Hooks',
                tabelaMetodos([
                    {nome: 'useSkToast()', retorno: '{success, error, warning, info, show, dismiss}', desc: 'A API do <a href="#/sk-toast">SkToast</a>, com <code>dismiss()</code> automático no unmount.'},
                    {nome: 'useSkConfirm()', retorno: '(options) =&gt; Promise&lt;boolean&gt;', desc: 'Uma instância de <a href="#/sk-confirm-dialog">SkConfirmDialog</a> por componente, pronta para <code>await</code>.'},
                    {nome: 'useSkTooltip(opts?)', desc: 'Liga o <a href="#/sk-tooltip">SkTooltip</a> na montagem e chama <code>destruir()</code> no unmount — o que resolve o vazamento de listeners globais.'},
                    {nome: 'useSkTreeResizer(opts)', desc: 'Aceita <code>painelRef</code>/<code>trilhoRef</code> em vez de seletor; <code>iniciar()</code> na montagem, <code>destruir()</code> no unmount. Ver <a href="#/sk-tree-resizer">SkTreeResizer</a>.'},
                    {nome: 'useSkComponent(fabrica, deps)', desc: 'O primitivo interno que os wrappers usam: re-monta o componente vanilla quando as deps mudam. Exportado para quem precisar embrulhar um componente do core ainda sem wrapper.'}
                ])
            ),

            secao('Por que re-mount e não binding',
                p('O core não observa nada: <code>mount()</code> reconstrói via <code>innerHTML</code>. O wrapper traduz isso para '
                    + '"re-mount quando as props mudarem", que é o contrato que um componente React precisa oferecer.'),
                p('A API imperativa do core é <strong>reexportada</strong> pelo pacote React, para quem precisar dela direto:'),
                codigo(`
import {
    SkToast, SkConfirmDialog, SkCustomSelect, SkDatePicker,
    SkTreeEstrutura, SkTreeResizer, icone, registrarIcone
} from '@sk-ui/react';
`)
            )
        );
    }
};
