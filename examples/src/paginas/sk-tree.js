import {SkTree, SkTreeDragDrop, SkTreeEstrutura} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista, codigo
} from '../ui.js';

/** Catálogo de ícone de nível de brinquedo — na prática vem do @sk-ui/sankhya. */
const ICONES_NIVEL = {
    fabrica: '<svg class="sk-tree-nivel-icone" viewBox="0 0 24 24" aria-hidden="true">'
        + '<path d="M2 20h20V10l-6 4V10l-6 4V4H2z"/></svg>',
    linha: '<svg class="sk-tree-nivel-icone" viewBox="0 0 24 24" aria-hidden="true">'
        + '<path d="M3 5h18v2H3zm0 6h18v2H3zm0 6h12v2H3z"/></svg>',
    maquina: '<svg class="sk-tree-nivel-icone" viewBox="0 0 24 24" aria-hidden="true">'
        + '<path d="M12 8a4 4 0 100 8 4 4 0 000-8zm9 4l-2-1 1-2-2-2-2 1-1-2h-3l-1 2-2-1-2 2 1 2-2 1v3l2 1-1 2 2 2 2-1 1 2h3l1-2 2 1 2-2-1-2 2-1z"/></svg>'
};

const NOS = () => [
    {codMap: 1, codMapPai: null, sequencia: 1, codigo: 'A', descricao: 'Fábrica Norte', iconeNivel: 'fabrica'},
    {codMap: 2, codMapPai: 1, sequencia: 1, codigo: 'A1', descricao: 'Linha de montagem', iconeNivel: 'linha'},
    {codMap: 3, codMapPai: 2, sequencia: 1, codigo: 'A1.1', descricao: 'Prensa hidráulica',
        analitica: 'S', iconeNivel: 'maquina', camposExtras: {CRITICIDADE: 'A'}},
    {codMap: 4, codMapPai: 2, sequencia: 2, codigo: 'A1.2', descricao: 'Esteira de saída',
        analitica: 'S', iconeNivel: 'maquina', situacao: 'REFORMA', camposExtras: {CRITICIDADE: 'B'}},
    {codMap: 5, codMapPai: 1, sequencia: 2, codigo: 'A2', descricao: 'Linha de envase', iconeNivel: 'linha'},
    {codMap: 6, codMapPai: 5, sequencia: 1, codigo: 'A2.1', descricao: 'Envasadora',
        analitica: 'S', iconeNivel: 'maquina', situacao: 'INATIVO', camposExtras: {CRITICIDADE: 'C'}},
    {codMap: 7, codMapPai: null, sequencia: 2, codigo: 'B', descricao: 'Fábrica Sul', iconeNivel: 'fabrica'}
];

export default {
    id: 'sk-tree',
    nome: 'SkTree',
    grupo: 'Árvore',
    status: 'portado',
    resumo: 'Árvore hierárquica com expansão, ícone de nível, criticidade e drag and drop.',
    /** O controller de arrasto é documentado aqui, junto do componente que ele serve. */
    tambemDocumenta: ['SkTreeDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {
            style: 'border:1px solid var(--sk-border);border-radius:10px;overflow:auto;max-height:420px'
        });

        const estrutura = new SkTreeEstrutura();
        let nos = NOS();
        let selecionado = null;
        let filtro = '';

        const arvore = new SkTree({
            iconeNivel: (chave) => ICONES_NIVEL[chave] || '',
            onSelecionarNo: (codMap, no) => {
                selecionado = codMap;
                log.log('onSelecionarNo(' + codMap + ', ' + JSON.stringify(no && no.descricao) + ')');
                desenhar();
            },
            onAlternarExpansao: (codMap, aberto) =>
                log.log('onAlternarExpansao(' + codMap + ', ' + aberto + ')')
        });
        this._arvore = arvore;

        // O controller decide; a árvore só avisa que houve um drop.
        const dragDrop = new SkTreeDragDrop({
            estrutura,
            obterNos: () => nos,
            aposMover: () => {
                log.log('aposMover() → árvore reconstruída');
                desenhar();
            },
            onErro: (msg) => log.log('onErro("' + msg + '")'),
            onDestinoInvalido: (msgs) => log.log('onDestinoInvalido(' + JSON.stringify(msgs) + ')'),
            validarDestino: (no, lista) => {
                if (!knobs.valores.regraNivel) {
                    return {ok: true};
                }
                // Regra de brinquedo: item analítico não aceita filho.
                const pai = estrutura.encontrarNoFlat(lista, no.codMapPai);
                return pai && pai.analitica === 'S'
                    ? {ok: false, mensagens: ['Um item não pode receber filhos.']}
                    : {ok: true};
            }
        });
        dragDrop.ligarEm(arvore);

        function desenhar() {
            const raizes = estrutura.construirArvore(nos);
            estrutura.recalcularGrauSequencia(raizes);

            const visiveis = filtro ? estrutura.coletarVisiveisPorFiltro(nos, filtro) : null;

            arvore.mount(alvo);
            arvore.render(raizes, {
                selecionadoCodMap: selecionado,
                visiveis,
                filtroAtivo: !!filtro,
                arrastavel: knobs.valores.arrastavel,
                expandido: arvore._contexto.expandido || {}
            });
        }

        const knobs = controles([
            {chave: 'arrastavel', rotulo: 'arrastavel', tipo: 'bool', valor: true},
            {chave: 'regraNivel', rotulo: 'validarDestino (item não aceita filho)', tipo: 'bool', valor: false},
            {chave: 'filtro', rotulo: 'filtro', valor: ''}
        ], (v) => {
            filtro = v.filtro;
            desenhar();
        });

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});
        btnReset.addEventListener('click', () => {
            nos = NOS();
            selecionado = null;
            arvore._contexto.expandido = {};
            log.log('árvore restaurada');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Árvore',
                titulo: 'SkTree',
                lead: 'Renderiza via <code>innerHTML</code> de propósito — a árvore da tela de origem passa de mil nós, e '
                    + 'mantê-la dentro do digest do Angular custava mais que redesenhar.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #1 resolvida', 'ok'),
                    badge('+ SkTreeDragDrop', 'info'),
                    badge('245 + 97 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique para selecionar, no chevron para expandir, e <strong>arraste um nó para dentro de outro</strong>. '
                    + 'Ligue a regra de nível para ver o movimento ser desfeito antes de a árvore redesenhar.'),
                demo({
                    titulo: 'SkTree + SkTreeDragDrop + SkTreeEstrutura',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkTree, SkTreeDragDrop, SkTreeEstrutura} from '@sk-ui/core';

const estrutura = new SkTreeEstrutura();

const arvore = new SkTree({
    iconeNivel: (chave) => CATALOGO[chave] || '',
    onSelecionarNo: (codMap, no) => abrirDetalhe(no),
    onAlternarExpansao: (codMap, aberto) => guardar(codMap, aberto)
});

// O controller decide; a árvore só avisa que houve um drop.
new SkTreeDragDrop({
    estrutura,
    obterNos: () => nos,
    aposMover: () => { salvar(nos); desenhar(); },
    onErro: (msg) => SkToast.error('Mover', msg)
}).ligarEm(arvore);

arvore.mount(el);
arvore.render(estrutura.construirArvore(nos), {selecionadoCodMap: 3});
`},
                        {rotulo: 'com filtro', codigo: `
// O mapa de visibilidade sai do helper puro e inclui os ANCESTRAIS de
// quem casou — senão o nó encontrado apareceria solto, sem o caminho.
const visiveis = estrutura.coletarVisiveisPorFiltro(nos, termo);

arvore.render(raizes, {
    visiveis,
    filtroAtivo: !!termo    // força tudo expandido enquanto filtra
});
`},
                        {rotulo: 'o que mudou', codigo: `
// ANTES — o markup gerado chamava um global que a TELA publicava:
'<div onclick="window.MmsArvoreAtivosCtrl.selecionarNo(' + n.id + ')"' +
'     ondragstart="window.MmsArvoreAtivosCtrl.onDragStart(event,...)">'

// DEPOIS — data-* carrega a identidade, callback sai por options:
'<div data-cod-map="' + n.codMap + '">'
// + um listener no container, por delegação
`}
                    ]
                })
            ),

            secao('A amarra #1, que este componente carregava',
                p('O motivo original do handler inline era legítimo: atributo HTML roda fora do escopo do controller '
                    + 'Angular. Mas obrigava a tela a publicar <code>window.MmsArvoreAtivosCtrl</code> com esse nome '
                    + 'exato — e <strong>só um</strong>, então duas árvores na mesma tela era impossível.'),
                nota('O catálogo de ícones de nível também era consultado direto em '
                    + '<code>window.MmsArvoreAtivos.NivelIcones</code>. Virou <code>options.iconeNivel(chave)</code>; '
                    + 'o catálogo em si vai para <code>@sk-ui/sankhya</code>, porque a chave dele é a coluna '
                    + '<code>MMS_TRDNIV.ICONE</code>.')
            ),

            secao('As três peças da árvore',
                h('div.doc-grid',
                    h('a.doc-card', {href: '#/sk-tree'},
                        h('span.doc-card-nome', {texto: 'SkTree'}),
                        h('span.doc-card-desc', {texto: 'Desenha. Expansão, seleção, ícone, criticidade, arrasto.'})),
                    h('a.doc-card', {href: '#/sk-tree-estrutura'},
                        h('span.doc-card-nome', {texto: 'SkTreeEstrutura'}),
                        h('span.doc-card-desc', {texto: 'Algoritmos puros: hierarquia, filtro, validação de movimento.'})),
                    h('div.doc-card',
                        h('span.doc-card-nome', {texto: 'SkTreeDragDrop'}),
                        h('span.doc-card-desc', {texto: 'Decide se o movimento vale e avisa. Sem DOM.'}))
                ),
                p('A separação é o que torna a parte difícil testável: <code>SkTreeEstrutura</code> e '
                    + '<code>SkTreeDragDrop</code> não tocam no DOM, então ciclo, reparentagem e regra de nível '
                    + 'são testados sem renderizar nada.')
            ),

            secao('API do SkTree',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkTree(options?)', retorno: 'SkTree', desc: '—'},
                    {nome: 'arvore.mount(containerEl)', desc: 'Guarda o container e liga a delegação.'},
                    {nome: 'arvore.render(raizes, contexto?)', desc: 'Redesenha. <code>raizes</code> já vem com <code>filhos</code>, do <code>construirArvore</code>.'},
                    {nome: 'arvore.encontrarNo(codMap)', retorno: 'SkTreeNo | null', desc: 'Busca em profundidade na árvore montada.'},
                    {nome: 'arvore.limparDragOver()', desc: 'Remove o realce de alvo.'},
                    {nome: 'arvore.destruir()', desc: 'Solta os listeners.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'iconeNivel', tipo: '(chave) =&gt; string', padrao: '—', desc: 'HTML do ícone. Sem isto (ou devolvendo vazio), o nó usa o marcador de fallback.'},
                    {nome: 'classePorSituacao', tipo: 'Record&lt;string, string&gt;', padrao: 'INATIVO, REFORMA', desc: 'Situação → modificador de classe.'},
                    {nome: 'vazio', tipo: 'string', padrao: "'Nenhum nó cadastrado.'", desc: '—'},
                    {nome: 'vazioFiltro', tipo: 'string', padrao: "'Nenhum item encontrado…'", desc: 'Mensagem diferente quando o filtro não casou.'},
                    {nome: 'onSelecionarNo', tipo: '(codMap, no) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onAlternarExpansao', tipo: '(codMap, aberto) =&gt; void', padrao: '—', desc: 'A árvore já redesenhou; isto é só aviso para o host persistir.'},
                    {nome: 'onMoverNo', tipo: '({arrastado, alvo}) =&gt; void', padrao: '—', desc: 'Normalmente ligado pelo <code>SkTreeDragDrop.ligarEm()</code>.'}
                ]),
                sub('contexto de render()'),
                tabelaApi([
                    {nome: 'selecionadoCodMap', tipo: 'string|number|null', padrao: '—', desc: '—'},
                    {nome: 'expandido', tipo: 'Record&lt;codMap, boolean&gt;', padrao: '{}', desc: 'Ausente ou <code>true</code> = expandido. Só <code>false</code> recolhe.'},
                    {nome: 'visiveis', tipo: 'Record&lt;codMap, true&gt; | null', padrao: 'null', desc: 'Mapa do filtro. <code>null</code> mostra tudo.'},
                    {nome: 'filtroAtivo', tipo: 'boolean', padrao: 'false', desc: 'Força tudo expandido enquanto filtra.'},
                    {nome: 'arrastavel', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> remove só o drag; seleção e expansão seguem iguais.'}
                ])
            ),

            secao('Formato do nó',
                codigo(`
{
    codMap: 3,                  // identidade
    codMapPai: 2,
    filhos: [],                 // preenchido pelo construirArvore
    codigo: 'A1.1',             // mostrado antes da descrição
    descricao: 'Prensa',        // rótulo principal
    analitica: 'S',             // 'S' = item (folha); diferente = agrupador
    situacao: 'REFORMA',        // INATIVO, REFORMA, DESATIVADO…
    iconeNivel: 'maquina',      // chave passada a options.iconeNivel
    exibeCritNivel: 'N',        // só 'N' explícito esconde o badge
    camposExtras: {CRITICIDADE: 'A'}
}
`),
                nota('O rótulo é a <strong>descrição de negócio</strong>. Em nó analítico sem descrição, cai para '
                    + '<code>descrProd</code> e depois <code>descrBem</code>. O <code>codMap</code> nunca aparece na '
                    + 'UI — é agrupamento interno.')
            ),

            secao('SkTreeDragDrop',
                p('Recebe tudo por callback, o que é o que o mantém útil fora da tela que o originou.'),
                tabelaApi([
                    {nome: 'estrutura', tipo: 'SkTreeEstrutura', padrao: 'nova instância', desc: 'Compartilhe a sua se já tiver uma.'},
                    {nome: 'obterNos', tipo: '() =&gt; Object[]', padrao: '—', obrigatorio: true, desc: 'Lista flat <strong>atual</strong> — função, e não array fixo, porque ela muda ao longo da sessão.'},
                    {nome: 'aposMover', tipo: '() =&gt; void', padrao: '—', desc: 'Só quando o nó mudou de pai com sucesso.'},
                    {nome: 'validarDestino', tipo: '(no, nos) =&gt; {ok, mensagens?}', padrao: '—', desc: 'Regra de negócio do host: que nível aceita qual filho, por exemplo.'},
                    {nome: 'onErro', tipo: '(mensagem) =&gt; void', padrao: '—', desc: 'Recusa estrutural (ciclo).'},
                    {nome: 'onDestinoInvalido', tipo: '(mensagens) =&gt; void', padrao: '—', desc: 'Recusa do <code>validarDestino</code>.'}
                ]),
                nota('<strong>A validação desfaz o movimento ANTES de avisar.</strong> O <code>codMapPai</code> volta ao '
                    + 'que era e nada é redesenhado — é por isso que a árvore nunca chega a mostrar a posição inválida, '
                    + 'sem aquele piscar de "entrou e saiu".')
            ),

            secao('Notas de porte',
                p('As ~16 utilitárias Tailwind do markup (<code>flex items-center py-3 pr-4</code>, '
                    + '<code>bg-[#dcfce7]</code>, <code>border-l-[3px]</code>, <code>truncate</code>…) viraram CSS '
                    + 'próprio, e os <code>&lt;ion-icon&gt;</code> viraram ícone inline.'),
                p('A indentação saiu de <code>style="padding-left:Npx"</code> inline para a custom property '
                    + '<code>--sk-tree-indent</code>, que o host consegue sobrescrever. E as cores de situação saíram '
                    + 'de um mapa de hex no JS — junto com elas sumiu o <code>aplicarCorIcone()</code>, que injetava '
                    + '<code>style="color:…"</code> por manipulação de string no HTML do ícone.')
            )
        );
    },

    destruir() {
        if (this._arvore) {
            this._arvore.destruir();
            this._arvore = null;
        }
    }
};
