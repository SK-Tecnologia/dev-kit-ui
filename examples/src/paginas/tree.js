import {Tree, TreeDragDrop, TreeStructure} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista, codigo
} from '../ui.js';

/**
 * Ícones de nível: os SVGs sólidos do registro (`level-factory`, `level-list`,
 * `level-cube`, `level-construct`, `level-settings`). No Sankhya, o código gravado em `MMS_TRDNIV.ICONE`
 * vira esse nome com `mapLevelIcon` do @sk-tecnologia/dev-kit-ui-sankhya.
 */
/** Status do domínio → modificador visual do core (danger | warning | muted). */
const STATUS_CLASS = {INATIVO: 'danger', REFORMA: 'warning', DESATIVADO: 'muted'};

const NOS = () => [
    {id: 1, parentId: null, order: 1, code: 'A', label: 'Fábrica Norte', icon: 'level-factory'},
    {id: 2, parentId: 1, order: 1, code: 'A1', label: 'Linha de montagem', icon: 'level-list'},
    {id: 3, parentId: 2, order: 1, code: 'A1.1', label: 'Prensa hidráulica',
        leaf: true, icon: 'level-settings', badge: {text: 'A', variant: 'danger', tooltip: 'Criticidade A'}},
    {id: 4, parentId: 2, order: 2, code: 'A1.2', label: 'Esteira de saída',
        leaf: true, icon: 'level-settings', status: 'REFORMA', badge: {text: 'B', variant: 'warning', tooltip: 'Criticidade B'}},
    {id: 5, parentId: 1, order: 2, code: 'A2', label: 'Linha de envase', icon: 'level-list'},
    {id: 6, parentId: 5, order: 1, code: 'A2.1', label: 'Envasadora',
        leaf: true, icon: 'level-settings', status: 'INATIVO', badge: {text: 'C', tooltip: 'Criticidade C'}},
    {id: 7, parentId: null, order: 2, code: 'B', label: 'Fábrica Sul', icon: 'level-factory'}
];

export default {
    id: 'tree',
    nome: 'Tree',
    grupo: 'Árvore',
    status: 'portado',
    resumo: 'Árvore hierárquica com expansão, ícone por nó, badge, status e drag and drop.',
    /** O controller de arrasto é documentado aqui, junto do componente que ele serve. */
    tambemDocumenta: ['TreeDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {
            style: 'border:1px solid var(--dk-border);border-radius:10px;overflow:auto;max-height:420px'
        });

        const estrutura = new TreeStructure();
        let nos = NOS();
        let selecionado = null;
        let filtro = '';

        const arvore = new Tree({
            statusClass: STATUS_CLASS,
            onNodeSelect: (id, node) => {
                selecionado = id;
                log.log('onNodeSelect(' + id + ', ' + JSON.stringify(node && node.label) + ')');
                desenhar();
            },
            onNodeToggle: (id, aberto) =>
                log.log('onNodeToggle(' + id + ', ' + aberto + ')')
        });
        this._arvore = arvore;

        // O controller decide; a árvore só avisa que houve um drop.
        const dragDrop = new TreeDragDrop({
            structure: estrutura,
            getNodes: () => nos,
            onNodeMove: () => {
                log.log('onNodeMove() → árvore reconstruída');
                desenhar();
            },
            onError: (msg) => log.log('onError("' + msg + '")'),
            onInvalidTarget: (msgs) => log.log('onInvalidTarget(' + JSON.stringify(msgs) + ')'),
            validateTarget: (node, lista) => {
                if (!knobs.valores.regraNivel) {
                    return {ok: true};
                }
                // Regra de brinquedo: folha não aceita filho.
                const pai = estrutura.findFlatNode(lista, node.parentId);
                return pai && pai.leaf
                    ? {ok: false, messages: ['Um item não pode receber filhos.']}
                    : {ok: true};
            }
        });
        dragDrop.connect(arvore);

        function desenhar() {
            const raizes = estrutura.buildTree(nos);
            estrutura.recalculateDepthAndOrder(raizes);

            const visible = filtro ? estrutura.collectVisibleByFilter(nos, filtro) : null;

            arvore.mount(alvo);
            arvore.render(raizes, {
                selectedId: selecionado,
                visible,
                filterActive: !!filtro,
                draggable: knobs.valores.draggable,
                expanded: arvore._contexto.expanded || {}
            });
        }

        const knobs = controles([
            {chave: 'draggable', rotulo: 'draggable', tipo: 'bool', valor: true},
            {chave: 'regraNivel', rotulo: 'validateTarget (folha não aceita filho)', tipo: 'bool', valor: false},
            {chave: 'filtro', rotulo: 'filtro', valor: ''}
        ], (v) => {
            filtro = v.filtro;
            desenhar();
        });

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});
        btnReset.addEventListener('click', () => {
            nos = NOS();
            selecionado = null;
            arvore._contexto.expanded = {};
            log.log('árvore restaurada');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Árvore',
                titulo: 'Tree',
                lead: 'Renderiza via <code>innerHTML</code> de propósito — a árvore da tela de origem passa de mil nós, e '
                    + 'mantê-la dentro do digest do Angular custava mais que redesenhar.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #1 resolvida', 'ok'),
                    badge('+ TreeDragDrop', 'info'),
                    badge('245 + 97 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique para selecionar, no chevron para expandir, e <strong>arraste um nó para dentro de outro</strong>. '
                    + 'Ligue a regra de nível para ver o movimento ser desfeito antes de a árvore redesenhar.'),
                demo({
                    titulo: 'Tree + TreeDragDrop + TreeStructure',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {Tree, TreeDragDrop, TreeStructure} from '@sk-tecnologia/dev-kit-ui';

const structure = new TreeStructure();

// node.icon = nome do registro de ícones ('level-factory', 'level-list', 'level-settings'...).
// No Sankhya: icon: mapLevelIcon(row.ICONE)  (@sk-tecnologia/dev-kit-ui-sankhya)
const arvore = new Tree({
    statusClass: {INATIVO: 'danger', REFORMA: 'warning'},
    onNodeSelect: (id, node) => abrirDetalhe(node),
    onNodeToggle: (id, expanded) => guardar(id, expanded)
});

// O controller decide; a árvore só avisa que houve um drop.
new TreeDragDrop({
    structure,
    getNodes: () => nodes,
    onNodeMove: () => { salvar(nodes); desenhar(); },
    onError: (msg) => Toast.error('Mover', msg)
}).connect(arvore);

arvore.mount(el);
arvore.render(structure.buildTree(nodes), {selectedId: 3});
`},
                        {rotulo: 'com filtro', codigo: `
// O mapa de visibilidade sai do helper puro e inclui os ANCESTRAIS de
// quem casou — senão o nó encontrado apareceria solto, sem o caminho.
const visible = structure.collectVisibleByFilter(nodes, termo);

arvore.render(roots, {
    visible,
    filterActive: !!termo    // força tudo expandido enquanto filtra
});
`},
                        {rotulo: 'o que mudou', codigo: `
// ANTES — o markup gerado chamava um global que a TELA publicava:
'<div onclick="window.MmsArvoreAtivosCtrl.selecionarNo(' + n.id + ')"' +
'     ondragstart="window.MmsArvoreAtivosCtrl.onDragStart(event,...)">'

// DEPOIS — data-* carrega a identidade, callback sai por options:
'<div data-node-id="' + n.id + '">'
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
                    + '<code>window.MmsArvoreAtivos.NivelIcones</code>. Os glifos entraram no '
                    + '<a href="#/icones">registro de ícones</a> (SVG sólido original: <code>level-factory</code>, <code>level-list</code>, '
                    + '<code>level-cube</code>, <code>level-construct</code>, <code>level-settings</code>) e o nó usa <code>node.icon</code>. O código gravado no ERP '
                    + '(<code>MMS_TRDNIV.ICONE</code>, inclusive os legados) vira nome da lib com <code>mapLevelIcon</code> do '
                    + '<a href="#/sankhya-adapters">@sk-tecnologia/dev-kit-ui-sankhya</a>.')
            ),

            secao('As três peças da árvore',
                h('div.doc-grid',
                    h('a.doc-card', {href: '#/tree'},
                        h('span.doc-card-nome', {texto: 'Tree'}),
                        h('span.doc-card-desc', {texto: 'Desenha. Expansão, seleção, ícone, badge, arrasto.'})),
                    h('a.doc-card', {href: '#/tree-structure'},
                        h('span.doc-card-nome', {texto: 'TreeStructure'}),
                        h('span.doc-card-desc', {texto: 'Algoritmos puros: hierarquia, filtro, validação de movimento.'})),
                    h('div.doc-card',
                        h('span.doc-card-nome', {texto: 'TreeDragDrop'}),
                        h('span.doc-card-desc', {texto: 'Decide se o movimento vale e avisa. Sem DOM.'}))
                ),
                p('A separação é o que torna a parte difícil testável: <code>TreeStructure</code> e '
                    + '<code>TreeDragDrop</code> não tocam no DOM, então ciclo, reparentagem e regra de nível '
                    + 'são testados sem renderizar nada.')
            ),

            secao('API do Tree',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new Tree(options?)', retorno: 'Tree', desc: '—'},
                    {nome: 'arvore.mount(containerEl)', desc: 'Guarda o container e liga a delegação.'},
                    {nome: 'arvore.render(roots, context?)', desc: 'Redesenha. <code>roots</code> já vem com <code>children</code>, do <code>buildTree</code>.'},
                    {nome: 'arvore.findNode(id)', retorno: 'TreeNode | null', desc: 'Busca na árvore montada (id comparado como texto).'},
                    {nome: 'arvore.getLabel(node)', retorno: 'string', desc: '<code>node.label</code> ou o <code>untitledText</code>.'},
                    {nome: 'arvore.getRowMetrics()', retorno: 'Record&lt;id, {top, height}&gt;', desc: 'Posição (relativa ao conteúdo do container, já com o scroll) e altura de cada linha desenhada — para alinhar outro componente às linhas da árvore. <code>.dk-tree-row[data-node-id]</code> é contrato estável para quem mede por fora.'},
                    {nome: 'arvore.clearDragOver()', desc: 'Remove o realce de alvo.'},
                    {nome: 'arvore.destroy()', desc: 'Solta os listeners.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'getIcon', tipo: '(node) =&gt; string', padrao: '—', desc: 'HTML do ícone. Sem isto (ou devolvendo vazio), usa <code>node.icon</code> como nome de ícone da biblioteca; sem nenhum, o marcador de fallback. O elemento devolvido precisa ter a classe <code>dk-tree-icon</code> para herdar a cor do status: <code>iconSvg(nome, {className: \'dk-tree-icon\'})</code>.'},
                    {nome: 'dropOnLeaf', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> recusa soltar <em>sobre</em> uma folha (<code>leaf: true</code>): sem realce e sem <code>onNodeMove</code>. Agrupadores e a raiz seguem aceitando.'},
                    {nome: 'statusClass', tipo: 'Record&lt;string, string&gt;', padrao: '{}', desc: '<code>node.status</code> → modificador de classe da linha. Prontos no CSS: <code>danger</code>, <code>warning</code>, <code>muted</code>.'},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhum nó cadastrado.'", desc: '—'},
                    {nome: 'emptyFilterText', tipo: 'string', padrao: "'Nenhum item encontrado…'", desc: 'Mensagem diferente quando o filtro não casou.'},
                    {nome: 'untitledText', tipo: 'string', padrao: "'(sem descrição)'", desc: 'Rótulo de nó sem <code>label</code>.'},
                    {nome: 'onNodeSelect', tipo: '(id, node) =&gt; void', padrao: '—', desc: '—'},
                    {nome: 'onNodeToggle', tipo: '(id, expanded) =&gt; void', padrao: '—', desc: 'A árvore já redesenhou; isto é só aviso para o host persistir.'},
                    {nome: 'onNodeMove', tipo: '({sourceId, targetId}) =&gt; void', padrao: '—', desc: 'Normalmente ligado pelo <code>TreeDragDrop.connect()</code>.'}
                ]),
                sub('context de render()'),
                tabelaApi([
                    {nome: 'selectedId', tipo: 'string|number|null', padrao: '—', desc: '—'},
                    {nome: 'expanded', tipo: 'Record&lt;id, boolean&gt;', padrao: '{}', desc: 'Ausente ou <code>true</code> = expandido. Só <code>false</code> recolhe.'},
                    {nome: 'visible', tipo: 'Record&lt;id, true&gt; | null', padrao: 'null', desc: 'Mapa do filtro. <code>null</code> mostra tudo.'},
                    {nome: 'filterActive', tipo: 'boolean', padrao: 'false', desc: 'Força tudo expandido enquanto filtra.'},
                    {nome: 'draggable', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> remove só o drag; seleção e expansão seguem iguais.'}
                ])
            ),

            secao('Formato do nó',
                codigo(`
{
    id: 3,                      // identidade (3 e '3' são o mesmo nó)
    parentId: 2,
    children: [],               // preenchido pelo buildTree
    code: 'A1.1',               // mostrado antes do rótulo
    label: 'Prensa',            // rótulo principal
    leaf: true,                 // folha (item); ausente/false = agrupador
    status: 'REFORMA',          // chave de options.statusClass
    icon: 'level-settings',            // nome de ícone, ou chave para options.getIcon
    badge: {text: 'A', variant: 'danger', tooltip: 'Criticidade A'}
}
`),
                nota('O nó é genérico: o formato do ERP (<code>codMap</code>, <code>analitica: \'S\'</code>, '
                    + '<code>camposExtras.CRITICIDADE</code>…) é traduzido pelo host ou por um adaptador do '
                    + '<code>@sk-tecnologia/dev-kit-ui-sankhya</code>. O <code>id</code> nunca aparece na UI.')
            ),

            secao('TreeDragDrop',
                p('Recebe tudo por callback, o que é o que o mantém útil fora da tela que o originou.'),
                tabelaApi([
                    {nome: 'structure', tipo: 'TreeStructure', padrao: 'nova instância', desc: 'Compartilhe a sua se já tiver uma.'},
                    {nome: 'getNodes', tipo: '() =&gt; Object[]', padrao: '—', obrigatorio: true, desc: 'Lista flat <strong>atual</strong> — função, e não array fixo, porque ela muda ao longo da sessão.'},
                    {nome: 'onNodeMove', tipo: '() =&gt; void', padrao: '—', desc: 'Só quando o nó mudou de pai com sucesso.'},
                    {nome: 'validateTarget', tipo: '(node, nodes) =&gt; {ok, messages?}', padrao: '—', desc: 'Regra de negócio do host: que nível aceita qual filho, por exemplo.'},
                    {nome: 'onError', tipo: '(message) =&gt; void', padrao: '—', desc: 'Recusa estrutural (ciclo).'},
                    {nome: 'onInvalidTarget', tipo: '(messages) =&gt; void', padrao: '—', desc: 'Recusa do <code>validateTarget</code>.'}
                ]),
                tabelaMetodos([
                    {nome: 'dd.moveNode(sourceId, targetId)', retorno: "{ok, reason?: 'structure'|'target', messages?}", desc: '<code>targetId</code> null solta na raiz.'},
                    {nome: 'dd.connect(tree)', retorno: 'TreeDragDrop', desc: 'Assume o <code>onNodeMove</code> da árvore.'}
                ]),
                nota('<strong>A validação desfaz o movimento ANTES de avisar.</strong> O <code>parentId</code> volta ao '
                    + 'que era e nada é redesenhado — é por isso que a árvore nunca chega a mostrar a posição inválida, '
                    + 'sem aquele piscar de "entrou e saiu".')
            ),

            secao('Notas de porte',
                p('As ~16 utilitárias Tailwind do markup (<code>flex items-center py-3 pr-4</code>, '
                    + '<code>bg-[#dcfce7]</code>, <code>border-l-[3px]</code>, <code>truncate</code>…) viraram CSS '
                    + 'próprio, e os <code>&lt;ion-icon&gt;</code> viraram ícone inline.'),
                p('A indentação saiu de <code>style="padding-left:Npx"</code> inline para a custom property '
                    + '<code>--dk-tree-indent</code>, que o host consegue sobrescrever. E as cores de status saíram '
                    + 'de um mapa de hex no JS — junto com elas sumiu o <code>aplicarCorIcone()</code>, que injetava '
                    + '<code>style="color:…"</code> por manipulação de string no HTML do ícone.')
            )
        );
    },

    destruir() {
        if (this._arvore) {
            this._arvore.destroy();
            this._arvore = null;
        }
    }
};
