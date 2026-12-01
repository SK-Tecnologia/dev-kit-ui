import {TreeStructure} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaMetodos, lista
} from '../ui.js';

const NOS_BASE = () => [
    {id: 1, parentId: null, order: 2, code: 'B', label: 'Fábrica Sul'},
    {id: 2, parentId: null, order: 1, code: 'A', label: 'Fábrica Norte'},
    {id: 3, parentId: 2, order: 2, code: 'A2', label: 'Linha 2'},
    {id: 4, parentId: 2, order: 1, code: 'A1', label: 'Linha 1'},
    {id: 5, parentId: 4, order: 1, code: 'A1.1', label: 'Prensa hidráulica'},
    {id: 6, parentId: 4, order: 2, code: 'A1.2', label: 'Esteira de saída'},
    {id: 7, parentId: 1, order: 1, code: 'B1', label: 'Linha de envase'}
];

export default {
    id: 'tree-structure',
    nome: 'TreeStructure',
    grupo: 'Árvore',
    status: 'portado',
    resumo: 'Algoritmos puros sobre árvore em memória — array in, array out.',

    render() {
        const estrutura = new TreeStructure();
        const log = consoleEventos({titulo: 'retorno das chamadas'});
        const saida = h('pre.doc-saida');

        let nos = NOS_BASE();

        function desenhar() {
            const raizes = estrutura.buildTree(nos);
            estrutura.recalculateDepthAndOrder(raizes);

            const visiveis = knobs.valores.filtro
                ? estrutura.collectVisibleByFilter(nos, knobs.valores.filtro)
                : null;

            const linha = (n, nivel) => {
                const oculto = visiveis && !visiveis[n.id];
                return '  '.repeat(nivel)
                    + (n.children.length ? '▾ ' : '• ')
                    + n.code + ' — ' + n.label
                    + '   (depth ' + n.depth + ', order ' + n.order + ')'
                    + (oculto ? '   ⟨filtrado⟩' : '')
                    + '\n'
                    + n.children.map((f) => linha(f, nivel + 1)).join('');
            };

            saida.textContent = raizes.map((r) => linha(r, 0)).join('')
                + (visiveis
                    ? '\ncollectVisibleByFilter(nodes, "' + knobs.valores.filtro + '")\n  → '
                        + JSON.stringify(visiveis)
                    : '');
        }

        const knobs = controles([
            {chave: 'filtro', rotulo: 'termo do filtro', valor: ''},
            {chave: 'arrastado', rotulo: 'moveNode: sourceId', tipo: 'lista', valor: '5',
                opcoes: NOS_BASE().map((n) => ({valor: String(n.id), texto: n.code + ' (' + n.id + ')'}))},
            {chave: 'alvo', rotulo: 'moveNode: targetId', tipo: 'lista', valor: '1',
                opcoes: [{valor: '', texto: '(raiz)'}].concat(
                    NOS_BASE().map((n) => ({valor: String(n.id), texto: n.code + ' (' + n.id + ')'}))
                )}
        ], () => desenhar());

        const btnMover = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'moveNode()'});
        btnMover.addEventListener('click', () => {
            const v = knobs.valores;
            const alvo = v.alvo === '' ? null : Number(v.alvo);
            const r = estrutura.moveNode(nos, Number(v.arrastado), alvo);
            log.log('moveNode(nodes, ' + v.arrastado + ', ' + JSON.stringify(alvo) + ') → ' + JSON.stringify(r));
            desenhar();
        });

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar árvore'});
        btnReset.addEventListener('click', () => {
            nos = NOS_BASE();
            log.log('árvore restaurada');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Árvore',
                titulo: 'TreeStructure',
                lead: 'Sem DOM, sem framework, sem backend: recebe a lista flat que veio do banco e devolve a hierarquia, '
                    + 'as regras de movimentação e o resultado do filtro. É a única parte da árvore que dá para testar sem renderizar nada.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('11 testes unitários', 'ok'),
                    badge('zero DOM', 'info'),
                    badge('150 LOC na origem')
                ]
            }),

            secao('Formato do nó',
                p('A lista flat é o que o backend devolve (já traduzida para <code>id</code>/<code>parentId</code>). '
                    + '<code>buildTree</code> <strong>muta</strong> cada nó, acrescentando <code>children: []</code>, e devolve '
                    + 'as raízes — um nó cujo <code>parentId</code> não exista na lista vira raiz.'),
                demo({
                    titulo: 'estrutura de entrada',
                    conteudo: h('div'),
                    codigo: `
// Lista flat:
const nodes = [
    {id: 1, parentId: null, order: 2, code: 'B',    label: 'Fábrica Sul'},
    {id: 2, parentId: null, order: 1, code: 'A',    label: 'Fábrica Norte'},
    {id: 3, parentId: 2,    order: 2, code: 'A2',   label: 'Linha 2'},
    {id: 4, parentId: 2,    order: 1, code: 'A1',   label: 'Linha 1'},
    {id: 5, parentId: 4,    order: 1, code: 'A1.1', label: 'Prensa hidráulica'}
];

const structure = new TreeStructure();
const roots = structure.buildTree(nodes);       // irmãos já ordenados por order
structure.recalculateDepthAndOrder(roots);      // depth e order base 1
`
                })
            ),

            secao('Demonstração',
                p('Digite um termo para ver o mapa de visibilidade do filtro — ele inclui os <strong>ancestrais</strong> de quem casou, '
                    + 'senão o nó encontrado apareceria solto, sem o caminho até ele. Tente mover um nó para dentro do próprio '
                    + 'descendente: <code>moveNode</code> recusa.'),
                demo({
                    titulo: 'árvore em memória',
                    conteudo: saida,
                    acoes: [btnReset],
                    controles: (() => {
                        knobs.el.appendChild(h('div.doc-controle',
                            h('span.doc-controle-rotulo', {texto: ' '}),
                            btnMover
                        ));
                        return knobs.el;
                    })(),
                    log: log.el,
                    codigo: `
// Pode mover? A regra é só uma: um nó não entra no próprio descendente.
const r = structure.moveNode(nodes, 5, 1);
// → {ok: true}
// → {ok: false, message: 'Não é possível mover um nó para dentro dele mesmo.'}

if (r.ok) {
    structure.recalculateDepthAndOrder(structure.buildTree(nodes));
    await api.salvarEstrutura(nodes);
}

// Filtro: devolve {id: true} de quem casou E dos ancestrais dele.
const visible = structure.collectVisibleByFilter(nodes, 'prensa');
const visible2 = structure.collectVisibleByFilter(nodes, 'prensa', {
    fields: ['code', 'label', 'tag']    // sobrescreve os campos buscados
});
`
                })
            ),

            secao('API',
                tabelaMetodos([
                    {nome: 'buildTree(nodes)', retorno: 'Object[]', desc: 'Lista flat → raízes com <code>children</code> preenchido e irmãos ordenados por <code>order</code>.'},
                    {nome: 'recalculateDepthAndOrder(roots)', desc: 'Reescreve <code>depth</code> (profundidade, base 1) e <code>order</code> (posição entre irmãos, base 1) a partir da estrutura — quem manda nesses campos é a árvore, não o usuário digitando número.'},
                    {nome: 'findFlatNode(nodes, id)', retorno: 'Object | null', desc: 'Busca na lista flat. Compara o id como texto: <code>3</code> e <code>\'3\'</code> são o mesmo nó.'},
                    {nome: 'collectVisibleByFilter(nodes, term, opts?)', retorno: 'Object&lt;string, boolean&gt; | null', desc: 'Mapa de visibilidade do filtro, incluindo os ancestrais dos nós que casaram. Termo vazio devolve <code>null</code> (= mostrar tudo). <code>opts.fields</code> troca os campos buscados; o padrão é <code>code, label</code>.'},
                    {nome: 'isDescendant(node, candidate)', retorno: 'boolean', desc: 'Percorre <code>children</code> procurando o nó.'},
                    {nome: 'moveNode(nodes, sourceId, targetId)', retorno: '{ok, message?}', desc: 'Valida e aplica a reparentagem (muda <code>parentId</code>). <code>targetId = null</code> solta na raiz. Não valida nada além do ciclo — inclusive numa lista flat sem <code>children</code>, subindo pela cadeia de <code>parentId</code>. Ordenação e persistência são do host.'}
                ])
            ),

            secao('Notas de porte',
                nota('Em relação à origem: nomes em inglês sobre <code>id</code>/<code>parentId</code>/<code>children</code> '
                    + '(antes <code>codMap</code>/<code>codMapPai</code>/<code>filhos</code>), e <code>collectVisibleByFilter</code> '
                    + 'aceita <code>opts.fields</code>, para a lista de campos pesquisados ser do consumidor.'),
                p('Por não ter DOM, este é o componente com melhor custo-benefício de teste da biblioteca — '
                    + 'as asserções cobrem ciclo, reparentagem na raiz, nó órfão virando raiz e o mapa de ancestrais do filtro.'),
                nota('O filtro compara em caixa baixa, mas <strong>não</strong> normaliza acento: buscar <code>manutencao</code> '
                    + 'não encontra <code>manutenção</code>. Se a tela precisar disso, normalize antes de chamar.', {tipo: 'aviso'})
            )
        );
    }
};
