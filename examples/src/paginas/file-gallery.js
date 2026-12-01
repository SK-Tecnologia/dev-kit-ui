import {FileGallery} from '@sk-tecnologia/dev-kit-ui';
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
    {id: 1, name: 'Manual técnico.pdf', type: 'PDF', url: 'https://exemplo/manual.pdf'},
    {id: 2, name: 'Foto da bomba', type: 'PNG', url: MINIATURA},
    {id: 3, name: 'Planilha de custos.xlsx', type: 'XLSX', url: 'https://exemplo/c.xlsx'},
    {id: 4, name: 'Laudo.docx', type: 'DOC', url: 'https://exemplo/l.docx'},
    {id: 5, name: 'Integração.xml', type: 'XML', url: 'https://exemplo/i.xml'},
    {id: 6, name: 'Arquivo sem tipo conhecido', type: 'DWG', url: 'https://exemplo/d.dwg'}
];

export default {
    id: 'file-gallery',
    nome: 'FileGallery',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Mosaico de cartões para documentos, com miniatura e download.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');

        const galeria = new FileGallery({
            items: ITENS,
            onSelect: (linha) =>
                log.log('onSelect(' + (linha ? JSON.stringify(linha.name) : 'null') + ')'),
            onDownload: (linha) => log.log('onDownload(' + JSON.stringify(linha.name) + ')')
        });
        this._galeria = galeria;

        const knobs = controles([
            {chave: 'vazio', rotulo: 'lista vazia', tipo: 'bool', valor: false},
            {chave: 'interno', rotulo: 'usar download interno (fetch)', tipo: 'bool', valor: false}
        ], (v) => {
            galeria.options.items = v.vazio ? [] : ITENS;
            galeria.options.onDownload = v.interno
                ? null
                : (linha) => log.log('onDownload(' + JSON.stringify(linha.name) + ')');
            galeria.mount(alvo);
        });

        galeria.mount(alvo);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'FileGallery',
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
                    titulo: 'FileGallery',
                    conteudo: alvo,
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {FileGallery} from '@sk-tecnologia/dev-kit-ui';

const galeria = new FileGallery({
    items: [
        {id: 1, name: 'Manual.pdf', type: 'PDF', url: urlPronta},
        {id: 2, name: 'Foto', type: 'PNG', url: urlDaFoto}
    ],
    onSelect: (linha) => mostrarDetalhe(linha),   // null = desselecionou
    onDownload: (linha) => baixarPeloServico(linha)          // opcional
});

galeria.mount(document.getElementById('documentos'));
`},
                        {rotulo: 'tipos próprios', codigo: `
// O vocabulário de tipos é a única parte com opinião de negócio do
// componente. Uma tela que use outros códigos troca o mapa:
new FileGallery({
    items,
    iconByType: {
        DWG: {icon: 'table', variant: 'xml'},
        STEP: {icon: 'code', variant: 'doc'}
    }
});
`},
                        {rotulo: 'download', codigo: `
// Sem onDownload, o componente força o download via fetch + Blob.
// Se o servidor remoto não permitir CORS, cai para window.open.
await FileGallery.downloadFile(url, 'manual.pdf');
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
                            h('th', {texto: 'type'}),
                            h('th', {texto: 'render'}),
                            h('th', {texto: 'variante de cor'})
                        )),
                        h('tbody',
                            h('tr', h('td.doc-tabela-nome', {texto: 'PNG, JPEG, JPG, GIF, WEBP'}),
                                h('td', {texto: 'miniatura (o url vira o src)'}), h('td', {texto: '—'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'PDF'}),
                                h('td', {texto: 'ícone file-text'}), h('td.doc-tabela-padrao', {texto: 'pdf (vermelho)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'DOC, DOCX'}),
                                h('td', {texto: 'ícone file-text'}), h('td.doc-tabela-padrao', {texto: 'doc (azul)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'XLS, XLSX, CSV'}),
                                h('td', {texto: 'ícone table'}), h('td.doc-tabela-padrao', {texto: 'xls (verde)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'XML, JSON'}),
                                h('td', {texto: 'ícone code'}), h('td.doc-tabela-padrao', {texto: 'xml (âmbar)'})),
                            h('tr', h('td.doc-tabela-nome', {texto: 'qualquer outro'}),
                                h('td', {texto: 'ícone file-text'}), h('td.doc-tabela-padrao', {texto: 'default (cinza)'}))
                        )
                    )
                ),
                nota('No porte, a cor e o fundo de cada tipo saíram do <code>style=</code> inline com hex literal e viraram '
                    + 'classe + token (<code>.dk-file-gallery-icon--pdf</code>): hex dentro de atributo <code>style</code> '
                    + 'não é sobrescrevível pelo host.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new FileGallery(options?)', retorno: 'FileGallery', desc: '—'},
                    {nome: 'galeria.mount(host)', desc: 'Renderiza. Sem binding reativo: altere <code>.options</code> e monte de novo.'},
                    {nome: 'galeria.destroy()', desc: 'Solta o listener do host.'},
                    {nome: 'FileGallery.downloadFile(url, fileName?)', retorno: 'Promise&lt;boolean&gt;', desc: 'Estático. <code>true</code> se baixou via Blob, <code>false</code> se caiu no <code>window.open</code>.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'items', tipo: 'Array&lt;{id, name, type, url}&gt;', padrao: '[]', desc: '<code>url</code> é URL pronta — o core nunca monta endpoint. <code>name</code> é o rótulo do cartão e o nome sugerido no download.'},
                    {nome: 'selectedItemKey', tipo: 'string|number|null', padrao: '—', desc: 'Cartão ativo. O componente atualiza esta option ao alternar.'},
                    {nome: 'getItemKey', tipo: '(item) =&gt; string|number', padrao: 'item.id', desc: '—'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhum item'", desc: 'Texto do estado vazio.'},
                    {nome: 'iconByType', tipo: 'Record&lt;string, {icon, variant}&gt;', padrao: 'mapa interno', desc: 'Substitui o vocabulário de tipos.'},
                    {nome: 'onSelect', tipo: '(item | null) =&gt; void', padrao: '—', desc: '<code>null</code> quando o clique DESselecionou o cartão ativo.'},
                    {nome: 'onDownload', tipo: '(item) =&gt; void', padrao: '—', desc: 'Substitui o download interno. Use quando a URL exigir sessão do ERP.'}
                ])
            ),

            secao('O único componente que faz rede',
                p('O core recebe a URL pronta em <code>item.url</code> e <strong>nunca monta endpoint</strong> — montar '
                    + 'URL de serviço é conhecimento do host, não da biblioteca.'),
                lista([
                    '<code>downloadFile</code> busca o conteúdo via <code>fetch</code> e dispara um <code>&lt;a download&gt;</code> sobre o Blob.',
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
            this._galeria.destroy();
            this._galeria = null;
        }
    }
};
