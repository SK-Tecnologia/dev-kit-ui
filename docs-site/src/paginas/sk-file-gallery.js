import {SkFileGallery} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

// SVG inline como data URI: a miniatura precisa de uma imagem de verdade, e o
// site de documentação não pode depender de rede para renderizar.
const MINIATURA = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150">'
    + '<rect width="200" height="150" fill="#e2e8f0"/>'
    + '<circle cx="64" cy="54" r="22" fill="#94a3b8"/>'
    + '<path d="M0 150 L70 72 L120 120 L155 92 L200 150Z" fill="#64748b"/></svg>'
);

const ITENS = [
    {SEQUENCIA: 1, DESCRICAO: 'Manual técnico.pdf', TIPO: 'PDF', LINK: 'https://exemplo/manual.pdf'},
    {SEQUENCIA: 2, DESCRICAO: 'Foto da bomba', TIPO: 'PNG', LINK: MINIATURA},
    {SEQUENCIA: 3, DESCRICAO: 'Planilha de custos.xlsx', TIPO: 'XLSX', LINK: 'https://exemplo/c.xlsx'},
    {SEQUENCIA: 4, DESCRICAO: 'Laudo.docx', TIPO: 'DOC', LINK: 'https://exemplo/l.docx'},
    {SEQUENCIA: 5, DESCRICAO: 'Integração.xml', TIPO: 'XML', LINK: 'https://exemplo/i.xml'},
    {SEQUENCIA: 6, DESCRICAO: 'Arquivo sem tipo conhecido', TIPO: 'DWG', LINK: 'https://exemplo/d.dwg'}
];

export default {
    id: 'sk-file-gallery',
    nome: 'SkFileGallery',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Mosaico de cartões para documentos, com miniatura e download.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');

        const galeria = new SkFileGallery({
            itens: ITENS,
            onSelecionarLinha: (linha) =>
                log.log('onSelecionarLinha(' + (linha ? JSON.stringify(linha.DESCRICAO) : 'null') + ')'),
            onBaixar: (linha) => log.log('onBaixar(' + JSON.stringify(linha.DESCRICAO) + ')')
        });
        this._galeria = galeria;

        const knobs = controles([
            {chave: 'vazio', rotulo: 'lista vazia', tipo: 'bool', valor: false},
            {chave: 'interno', rotulo: 'usar download interno (fetch)', tipo: 'bool', valor: false}
        ], (v) => {
            galeria.options.itens = v.vazio ? [] : ITENS;
            galeria.options.onBaixar = v.interno
                ? null
                : (linha) => log.log('onBaixar(' + JSON.stringify(linha.DESCRICAO) + ')');
            galeria.mount(alvo);
        });

        galeria.mount(alvo);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'SkFileGallery',
                lead: 'Imagem vira miniatura; os demais tipos viram ícone colorido por extensão. '
                    + 'Clicar no cartão só <strong>seleciona</strong> — não abre nem visualiza. Só o botão de baixar baixa.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('único que faz rede', 'info'),
                    badge('fetch + Blob, fallback window.open'),
                    badge('191 + 136 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique num cartão para selecionar; clique de novo para desselecionar. '
                    + 'O botão de download não seleciona.'),
                demo({
                    titulo: 'SkFileGallery',
                    conteudo: alvo,
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkFileGallery} from '@sk-ui/core';

const galeria = new SkFileGallery({
    itens: [
        {SEQUENCIA: 1, DESCRICAO: 'Manual.pdf', TIPO: 'PDF', LINK: urlPronta},
        {SEQUENCIA: 2, DESCRICAO: 'Foto', TIPO: 'PNG', LINK: urlDaFoto}
    ],
    onSelecionarLinha: (linha) => mostrarDetalhe(linha),   // null = desselecionou
    onBaixar: (linha) => baixarPeloServico(linha)          // opcional
});

galeria.mount(document.getElementById('documentos'));
`},
                        {rotulo: 'tipos próprios', codigo: `
// O vocabulário de tipos é a única parte com opinião de negócio do
// componente. Uma tela que use outros códigos troca o mapa:
new SkFileGallery({
    itens,
    iconePorTipo: {
        DWG: {icone: 'table', variante: 'xml'},
        STEP: {icone: 'code', variante: 'doc'}
    }
});
`},
                        {rotulo: 'download', codigo: `
// Sem onBaixar, o componente força o download via fetch + Blob.
// Se o servidor remoto não permitir CORS, cai para window.open.
await SkFileGallery.baixarArquivo(url, 'manual.pdf');
// → true  baixou via Blob
// → false caiu no fallback
`}
                    ]
                })
            ),

            secao('Tipos reconhecidos',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'TIPO'}),
                            h('th', {texto: 'render'}),
                            h('th', {texto: 'variante de cor'})
                        )),
                        h('tbody',
                            h('tr', h('td.doc-tabela-nome', {texto: 'PNG, JPEG, JPG, GIF, WEBP'}),
                                h('td', {texto: 'miniatura (o LINK vira o src)'}), h('td', {texto: '—'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'PDF'}),
                                h('td', {texto: 'ícone file-text'}), h('td.doc-tabela-padrao', {texto: 'pdf (vermelho)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'DOC, DOCX'}),
                                h('td', {texto: 'ícone file-text'}), h('td.doc-tabela-padrao', {texto: 'doc (azul)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'XLS, XLSX, CSV'}),
                                h('td', {texto: 'ícone table'}), h('td.doc-tabela-padrao', {texto: 'xls (verde)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'XML, JSON'}),
                                h('td', {texto: 'ícone code'}), h('td.doc-tabela-padrao', {texto: 'xml (âmbar)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'qualquer outro'}),
                                h('td', {texto: 'ícone file-text'}), h('td.doc-tabela-padrao', {texto: 'padrao (cinza)'}))
                        )
                    )
                ),
                nota('No porte, a cor e o fundo de cada tipo saíram do <code>style=</code> inline com hex literal e viraram '
                    + 'classe + token (<code>.sk-file-gallery-icone--pdf</code>): hex dentro de atributo <code>style</code> '
                    + 'não é sobrescrevível pelo host.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkFileGallery(options?)', retorno: 'SkFileGallery', desc: '—'},
                    {nome: 'galeria.mount(host)', desc: 'Renderiza. Sem binding reativo: altere <code>.options</code> e monte de novo.'},
                    {nome: 'galeria.destruir()', desc: 'Solta o listener do host.'},
                    {nome: 'SkFileGallery.baixarArquivo(link, nome?)', retorno: 'Promise&lt;boolean&gt;', desc: 'Estático. <code>true</code> se baixou via Blob, <code>false</code> se caiu no <code>window.open</code>.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'itens', tipo: 'Array&lt;{SEQUENCIA, DESCRICAO, TIPO, LINK}&gt;', padrao: '[]', desc: '<code>LINK</code> é URL pronta — o core nunca monta endpoint.'},
                    {nome: 'linhaSelecionadaChave', tipo: 'string|number|null', padrao: '—', desc: 'Cartão ativo. O componente atualiza esta option ao alternar.'},
                    {nome: 'chaveLinha', tipo: '(linha) =&gt; string|number', padrao: 'linha.SEQUENCIA', desc: '—'},
                    {nome: 'vazio', tipo: 'string', padrao: "'Nenhum item'", desc: 'Texto do estado vazio.'},
                    {nome: 'iconePorTipo', tipo: 'Record&lt;string, {icone, variante}&gt;', padrao: 'mapa interno', desc: 'Substitui o vocabulário de tipos.'},
                    {nome: 'onSelecionarLinha', tipo: '(linha | null) =&gt; void', padrao: '—', desc: '<code>null</code> quando o clique DESselecionou o cartão ativo.'},
                    {nome: 'onBaixar', tipo: '(linha) =&gt; void', padrao: '—', desc: 'Substitui o download interno. Use quando a URL exigir sessão do ERP.'}
                ])
            ),

            secao('O único componente que faz rede',
                p('O core recebe a URL pronta em <code>linha.LINK</code> e <strong>nunca monta endpoint</strong> — montar '
                    + 'URL de serviço é conhecimento do host, não da biblioteca.'),
                lista([
                    '<code>baixarArquivo</code> busca o conteúdo via <code>fetch</code> e dispara um <code>&lt;a download&gt;</code> sobre o Blob.',
                    'Isso <strong>força o download</strong> em vez de só abrir numa aba — que é o comportamento desejado para anexo.',
                    'Depende de o servidor remoto permitir fetch cross-origin. Se falhar, cai para <code>window.open</code>: o usuário ainda consegue salvar pela própria aba.'
                ])
            ),

            secao('Notas de porte',
                p('Os eventos passaram a ser ligados por <strong>delegação no host</strong>, uma vez. Na origem, cada '
                    + '<code>_render()</code> percorria os cartões dando <code>addEventListener</code> em cada um — e '
                    + '<code>_render()</code> é chamado a cada clique de seleção, então os listeners se acumulavam nos '
                    + 'cartões que sobreviviam ao <code>innerHTML</code>.'),
                p('Os <code>&lt;ion-icon&gt;</code> viraram ícones inline, e os três glifos que faltavam '
                    + '(<code>table</code>, <code>code</code>, <code>check</code>) entraram no <a href="#/icones">registry</a>.')
            )
        );
    },

    destruir() {
        if (this._galeria) {
            this._galeria.destruir();
            this._galeria = null;
        }
    }
};
