import {TreeResizer} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const CHAVE = 'dev-kit-ui.docs.larguraPainel';

export default {
    id: 'tree-resizer',
    nome: 'TreeResizer',
    grupo: 'Árvore',
    status: 'portado',
    resumo: 'Redimensiona um painel arrastando uma alça; persiste no localStorage.',

    render() {
        const log = consoleEventos({titulo: 'onChange(px)'});
        const valor = h('strong', {texto: '—'});

        const painel = h('div.doc-split-painel',
            h('strong', {texto: 'Painel redimensionável'}),
            h('p', {style: 'margin:6px 0 0;color:var(--dk-text-muted);font-size:12.5px',
                texto: 'Arraste a alça à direita. Duplo clique restaura 240px. A largura fica no localStorage em "' + CHAVE + '".'})
        );
        const trilho = h('div.dk-tree-resizer-handle');

        const split = h('div.doc-split',
            painel,
            trilho,
            h('div.doc-split-corpo', 'Conteúdo ao lado. Largura atual: ', valor)
        );

        const resizer = new TreeResizer({
            panel: painel,
            handle: trilho,
            storageKey: CHAVE,
            defaultWidth: 240,
            minWidth: 140,
            maxWidth: 480,
            onChange: (px) => {
                valor.textContent = px + 'px';
                log.log('onChange(' + px + ')');
            }
        });
        this._resizer = resizer;
        queueMicrotask(() => {
            const inicial = resizer.init();
            valor.textContent = inicial + 'px';
        });

        const btnLimpar = h('button.doc-chip', {type: 'button', texto: 'limpar localStorage'});
        btnLimpar.addEventListener('click', () => {
            localStorage.removeItem(CHAVE);
            log.log("localStorage.removeItem('" + CHAVE + "')");
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Árvore',
                titulo: 'TreeResizer',
                lead: 'O painel e a alça são <strong>do host</strong> — o componente só aplica largura, arrasta e persiste. '
                    + 'Isso o mantém utilizável em qualquer layout, não só no split "árvore + detalhe" que originou o nome.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('localStorage', 'info'),
                    badge('init() / destroy()'),
                    badge('147 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste a alça. Solte: a largura é gravada. Dê duplo clique: volta a 240px. '
                    + 'Recarregue a página: reabre no tamanho em que você deixou.'),
                demo({
                    titulo: 'TreeResizer',
                    conteudo: split,
                    acoes: [btnLimpar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'markup', codigo: `
<!-- A alça é um elemento do host, estilizado pela classe da lib. -->
<div style="display:flex">
    <aside id="arvoreAside">…</aside>
    <div id="arvoreHandle" class="dk-tree-resizer-handle"></div>
    <main style="flex:1">…</main>
</div>
`},
                        {rotulo: 'vanilla', codigo: `
import {TreeResizer} from '@sk-tecnologia/dev-kit-ui';

const resizer = new TreeResizer({
    panel: '#arvoreAside',         // elemento, seletor CSS ou id nu
    handle: '#arvoreHandle',
    storageKey: 'minhaTela.larguraArvore',
    defaultWidth: 420,
    minWidth: 260,
    maxWidth: 720,
    onChange: (px) => medirGradeAoLado(px)
});

const larguraInicial = resizer.init();   // devolve a largura aplicada
// ...
resizer.destroy();
`},
                        {rotulo: 'react', codigo: `
import {useTreeResizer} from '@sk-tecnologia/dev-kit-ui-react';

const panelRef = useRef(null);
const handleRef = useRef(null);
const [largura, setLargura] = useState(null);

useTreeResizer({
    panelRef,
    handleRef,
    storageKey: 'minhaTela.largura',
    defaultWidth: 240,
    onChange: setLargura
});

<aside ref={panelRef}>…</aside>
<div ref={handleRef} className="dk-tree-resizer-handle" />
`}
                    ]
                })
            ),

            secao('Comportamento',
                lista([
                    '<strong>Só botão esquerdo.</strong> <code>mousedown</code> com outro botão é ignorado.',
                    '<strong>Limites.</strong> A largura é presa entre <code>minWidth</code> e <code>maxWidth</code> durante o arrasto, não só ao soltar — e nunca passa de <strong>65% da largura da janela</strong>, para o painel não engolir a tela inteira em monitor pequeno.',
                    '<strong>Persiste ao soltar</strong>, não a cada pixel — <code>onChange</code> dispara durante o arrasto, mas o <code>localStorage</code> é escrito uma vez, no <code>mouseup</code>.',
                    '<strong>Duplo clique</strong> na alça restaura <code>defaultWidth</code> e grava.',
                    '<strong>Durante o arrasto</strong>, o <code>body</code> ganha <code>.dk-resizing</code>, que desliga a seleção de texto.'
                ]),
                nota('Se o painel ou a alça não existirem no DOM, <code>init()</code> não quebra: devolve a largura salva e não liga nada. '
                    + 'Isso dá ao host a liberdade de chamar antes de o layout estar montado.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new TreeResizer(opts)', retorno: 'TreeResizer', desc: 'Resolve nada ainda — os elementos são buscados no <code>init()</code>.'},
                    {nome: 'resizer.init()', retorno: 'number', desc: 'Lê a largura salva, aplica no painel, liga a alça e devolve a largura aplicada.'},
                    {nome: 'resizer.destroy()', desc: 'Solta todos os listeners, inclusive os de <code>document</code> se estiver arrastando, e limpa as classes do <code>body</code>.'}
                ]),
                sub('opts'),
                tabelaApi([
                    {nome: 'panel', tipo: 'HTMLElement | string', padrao: '—', obrigatorio: true, desc: 'O painel redimensionado. Aceita elemento, seletor CSS (<code>#id</code>, <code>.classe</code>) ou id nu (<code>arvoreAside</code>).'},
                    {nome: 'handle', tipo: 'HTMLElement | string', padrao: '—', obrigatorio: true, desc: 'O elemento arrastável. Mesma resolução do <code>panel</code>.'},
                    {nome: 'storageKey', tipo: 'string', padrao: "'dk-tree-resizer.width'", desc: 'Chave do <code>localStorage</code>. <strong>Troque por tela</strong> — duas telas com a mesma chave compartilham a largura.'},
                    {nome: 'defaultWidth', tipo: 'number', padrao: '420', desc: 'Largura inicial e a que o duplo clique restaura. Também em <code>TreeResizer.DEFAULT_WIDTH</code>.'},
                    {nome: 'minWidth', tipo: 'number', padrao: '260', desc: 'Piso do arrasto.'},
                    {nome: 'maxWidth', tipo: 'number', padrao: '720', desc: 'Teto do arrasto.'},
                    {nome: 'onChange', tipo: '(px: number) =&gt; void', padrao: '—', desc: 'Chamado a cada aplicação de largura. Use para realinhar algo ao lado (a timeline do Gantt, por exemplo).'},
                ])
            ),

            secao('Notas de porte',
                p('<code>panel</code>/<code>handle</code> (antes <code>asideId</code>/<code>handleId</code>) passaram a aceitar elemento, seletor ou id — antes era só id, e o elemento era '
                    + '<strong>re-buscado por <code>getElementById</code> a cada <code>mousemove</code></strong>.'),
                p('<code>minWidth</code>/<code>maxWidth</code>/<code>defaultWidth</code> eram as constantes 260/720/420 do módulo. '
                    + '<code>destroy()</code> é novo — faltava, e vazava em React. Os aliases legados e a classe '
                    + '<code>.arvore-resizing</code> saíram.')
            )
        );
    },

    destruir() {
        if (this._resizer) {
            this._resizer.destroy();
            this._resizer = null;
        }
    }
};
