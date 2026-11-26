import {SkTreeResizer} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const CHAVE = 'sk-ui.docs.larguraPainel';

export default {
    id: 'sk-tree-resizer',
    nome: 'SkTreeResizer',
    grupo: 'Árvore',
    status: 'portado',
    resumo: 'Redimensiona um painel arrastando um trilho; persiste no localStorage.',

    render() {
        const log = consoleEventos({titulo: 'onChange(px)'});
        const valor = h('strong', {texto: '—'});

        const painel = h('div.doc-split-painel',
            h('strong', {texto: 'Painel redimensionável'}),
            h('p', {style: 'margin:6px 0 0;color:var(--sk-text-muted);font-size:12.5px',
                texto: 'Arraste o trilho à direita. Duplo clique restaura 240px. A largura fica no localStorage em "' + CHAVE + '".'})
        );
        const trilho = h('div.sk-tree-resizer-trilho');

        const split = h('div.doc-split',
            painel,
            trilho,
            h('div.doc-split-corpo', 'Conteúdo ao lado. Largura atual: ', valor)
        );

        const resizer = new SkTreeResizer({
            painel,
            trilho,
            storageKey: CHAVE,
            larguraPadrao: 240,
            larguraMin: 140,
            larguraMax: 480,
            onChange: (px) => {
                valor.textContent = px + 'px';
                log.log('onChange(' + px + ')');
            }
        });
        this._resizer = resizer;
        queueMicrotask(() => {
            const inicial = resizer.iniciar();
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
                titulo: 'SkTreeResizer',
                lead: 'O painel e o trilho são <strong>do host</strong> — o componente só aplica largura, arrasta e persiste. '
                    + 'Isso o mantém utilizável em qualquer layout, não só no split "árvore + detalhe" que originou o nome.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('localStorage', 'info'),
                    badge('iniciar() / destruir()'),
                    badge('147 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste o trilho. Solte: a largura é gravada. Dê duplo clique: volta a 240px. '
                    + 'Recarregue a página: reabre no tamanho em que você deixou.'),
                demo({
                    titulo: 'SkTreeResizer',
                    conteudo: split,
                    acoes: [btnLimpar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'markup', codigo: `
<!-- O trilho é um elemento do host, estilizado pela classe da lib. -->
<div style="display:flex">
    <aside id="arvoreAside">…</aside>
    <div id="arvoreHandle" class="sk-tree-resizer-trilho"></div>
    <main style="flex:1">…</main>
</div>
`},
                        {rotulo: 'vanilla', codigo: `
import {SkTreeResizer} from '@sk-ui/core';

const resizer = new SkTreeResizer({
    painel: '#arvoreAside',        // elemento, seletor CSS ou id nu
    trilho: '#arvoreHandle',
    storageKey: 'minhaTela.larguraArvore',
    larguraPadrao: 420,
    larguraMin: 260,
    larguraMax: 720,
    onChange: (px) => medirGradeAoLado(px)
});

const larguraInicial = resizer.iniciar();   // devolve a largura aplicada
// ...
resizer.destruir();
`},
                        {rotulo: 'react', codigo: `
import {useSkTreeResizer} from '@sk-ui/react';

const painelRef = useRef(null);
const trilhoRef = useRef(null);
const [largura, setLargura] = useState(null);

useSkTreeResizer({
    painelRef,
    trilhoRef,
    storageKey: 'minhaTela.largura',
    larguraPadrao: 240,
    onChange: setLargura
});

<aside ref={painelRef}>…</aside>
<div ref={trilhoRef} className="sk-tree-resizer-trilho" />
`}
                    ]
                })
            ),

            secao('Comportamento',
                lista([
                    '<strong>Só botão esquerdo.</strong> <code>mousedown</code> com outro botão é ignorado.',
                    '<strong>Limites.</strong> A largura é presa entre <code>larguraMin</code> e <code>larguraMax</code> durante o arrasto, não só ao soltar — e nunca passa de <strong>65% da largura da janela</strong>, para o painel não engolir a tela inteira em monitor pequeno.',
                    '<strong>Persiste ao soltar</strong>, não a cada pixel — <code>onChange</code> dispara durante o arrasto, mas o <code>localStorage</code> é escrito uma vez, no <code>mouseup</code>.',
                    '<strong>Duplo clique</strong> no trilho restaura <code>larguraPadrao</code> e grava.',
                    '<strong>Durante o arrasto</strong>, o <code>body</code> ganha <code>.sk-resizing</code> (e <code>.arvore-resizing</code>, por compatibilidade), que desliga a seleção de texto.'
                ]),
                nota('Se o painel ou o trilho não existirem no DOM, <code>iniciar()</code> não quebra: devolve a largura salva e não liga nada. '
                    + 'Isso dá ao host a liberdade de chamar antes de o layout estar montado.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkTreeResizer(opts)', retorno: 'SkTreeResizer', desc: 'Resolve nada ainda — os elementos são buscados no <code>iniciar()</code>.'},
                    {nome: 'resizer.iniciar()', retorno: 'number', desc: 'Lê a largura salva, aplica no painel, liga o trilho e devolve a largura aplicada.'},
                    {nome: 'resizer.destruir()', desc: 'Solta todos os listeners, inclusive os de <code>document</code> se estiver arrastando, e limpa as classes do <code>body</code>.'}
                ]),
                sub('opts'),
                tabelaApi([
                    {nome: 'painel', tipo: 'HTMLElement | string', padrao: '—', obrigatorio: true, desc: 'O painel redimensionado. Aceita elemento, seletor CSS (<code>#id</code>, <code>.classe</code>) ou id nu (<code>arvoreAside</code>).'},
                    {nome: 'trilho', tipo: 'HTMLElement | string', padrao: '—', obrigatorio: true, desc: 'O elemento arrastável. Mesma resolução do <code>painel</code>.'},
                    {nome: 'storageKey', tipo: 'string', padrao: "'mms.arvoreAtivos.larguraArvore'", desc: 'Chave do <code>localStorage</code>. <strong>Troque por tela</strong> — duas telas com a mesma chave compartilham a largura.'},
                    {nome: 'larguraPadrao', tipo: 'number', padrao: '420', desc: 'Largura inicial e a que o duplo clique restaura.'},
                    {nome: 'larguraMin', tipo: 'number', padrao: '260', desc: 'Piso do arrasto.'},
                    {nome: 'larguraMax', tipo: 'number', padrao: '720', desc: 'Teto do arrasto.'},
                    {nome: 'onChange', tipo: '(px: number) =&gt; void', padrao: '—', desc: 'Chamado a cada aplicação de largura. Use para realinhar algo ao lado (a timeline do Gantt, por exemplo).'},
                    {nome: 'asideId / handleId', tipo: 'string', padrao: '—', desc: 'Aliases legados de <code>painel</code>/<code>trilho</code>, mantidos para o markup atual do addon.'}
                ])
            ),

            secao('Notas de porte',
                p('<code>painel</code>/<code>trilho</code> passaram a aceitar elemento, seletor ou id — antes era só id, e o elemento era '
                    + '<strong>re-buscado por <code>getElementById</code> a cada <code>mousemove</code></strong>.'),
                p('<code>larguraMin</code>/<code>larguraMax</code>/<code>larguraPadrao</code> eram as constantes 260/720/420 do módulo. '
                    + '<code>destruir()</code> é novo — faltava, e vazava em React.')
            )
        );
    },

    destruir() {
        if (this._resizer) {
            this._resizer.destruir();
            this._resizer = null;
        }
    }
};
