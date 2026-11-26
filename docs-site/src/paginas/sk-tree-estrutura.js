import {SkTreeEstrutura} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaMetodos, lista
} from '../ui.js';

const NOS_BASE = () => [
    {codMap: 1, codMapPai: null, sequencia: 2, codigo: 'B', descricao: 'Fábrica Sul'},
    {codMap: 2, codMapPai: null, sequencia: 1, codigo: 'A', descricao: 'Fábrica Norte'},
    {codMap: 3, codMapPai: 2, sequencia: 2, codigo: 'A2', descricao: 'Linha 2'},
    {codMap: 4, codMapPai: 2, sequencia: 1, codigo: 'A1', descricao: 'Linha 1'},
    {codMap: 5, codMapPai: 4, sequencia: 1, codigo: 'A1.1', descricao: 'Prensa hidráulica'},
    {codMap: 6, codMapPai: 4, sequencia: 2, codigo: 'A1.2', descricao: 'Esteira de saída'},
    {codMap: 7, codMapPai: 1, sequencia: 1, codigo: 'B1', descricao: 'Linha de envase'}
];

export default {
    id: 'sk-tree-estrutura',
    nome: 'SkTreeEstrutura',
    grupo: 'Árvore',
    status: 'portado',
    resumo: 'Algoritmos puros sobre árvore em memória — array in, array out.',

    render() {
        const estrutura = new SkTreeEstrutura();
        const log = consoleEventos({titulo: 'retorno das chamadas'});
        const saida = h('pre.doc-saida');

        let nos = NOS_BASE();

        function desenhar() {
            const raizes = estrutura.construirArvore(nos);
            estrutura.recalcularGrauSequencia(raizes);

            const visiveis = knobs.valores.filtro
                ? estrutura.coletarVisiveisPorFiltro(nos, knobs.valores.filtro)
                : null;

            const linha = (n, nivel) => {
                const oculto = visiveis && !visiveis[n.codMap];
                return '  '.repeat(nivel)
                    + (n.filhos.length ? '▾ ' : '• ')
                    + n.codigo + ' — ' + n.descricao
                    + '   (grau ' + n.grau + ', seq ' + n.sequencia + ')'
                    + (oculto ? '   ⟨filtrado⟩' : '')
                    + '\n'
                    + n.filhos.map((f) => linha(f, nivel + 1)).join('');
            };

            saida.textContent = raizes.map((r) => linha(r, 0)).join('')
                + (visiveis
                    ? '\ncoletarVisiveisPorFiltro(nos, "' + knobs.valores.filtro + '")\n  → '
                        + JSON.stringify(visiveis)
                    : '');
        }

        const knobs = controles([
            {chave: 'filtro', rotulo: 'termo do filtro', valor: ''},
            {chave: 'arrastado', rotulo: 'moverNo: arrastado', tipo: 'lista', valor: '5',
                opcoes: NOS_BASE().map((n) => ({valor: String(n.codMap), texto: n.codigo + ' (' + n.codMap + ')'}))},
            {chave: 'alvo', rotulo: 'moverNo: alvo', tipo: 'lista', valor: '1',
                opcoes: [{valor: '', texto: '(raiz)'}].concat(
                    NOS_BASE().map((n) => ({valor: String(n.codMap), texto: n.codigo + ' (' + n.codMap + ')'}))
                )}
        ], () => desenhar());

        const btnMover = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'moverNo()'});
        btnMover.addEventListener('click', () => {
            const v = knobs.valores;
            const alvo = v.alvo === '' ? null : Number(v.alvo);
            const r = estrutura.moverNo(nos, Number(v.arrastado), alvo);
            log.log('moverNo(nos, ' + v.arrastado + ', ' + JSON.stringify(alvo) + ') → ' + JSON.stringify(r));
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
                titulo: 'SkTreeEstrutura',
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
                p('A lista flat é o que o backend devolve. <code>construirArvore</code> <strong>muta</strong> cada nó, '
                    + 'acrescentando <code>filhos: []</code>, e devolve as raízes — um nó cujo <code>codMapPai</code> não exista na lista vira raiz.'),
                demo({
                    titulo: 'estrutura de entrada',
                    conteudo: h('div'),
                    codigo: `
// Lista flat, como vem do banco:
const nos = [
    {codMap: 1, codMapPai: null, sequencia: 2, codigo: 'B',    descricao: 'Fábrica Sul'},
    {codMap: 2, codMapPai: null, sequencia: 1, codigo: 'A',    descricao: 'Fábrica Norte'},
    {codMap: 3, codMapPai: 2,    sequencia: 2, codigo: 'A2',   descricao: 'Linha 2'},
    {codMap: 4, codMapPai: 2,    sequencia: 1, codigo: 'A1',   descricao: 'Linha 1'},
    {codMap: 5, codMapPai: 4,    sequencia: 1, codigo: 'A1.1', descricao: 'Prensa hidráulica'}
];

const estrutura = new SkTreeEstrutura();
const raizes = estrutura.construirArvore(nos);   // irmãos já ordenados por sequencia
estrutura.recalcularGrauSequencia(raizes);       // grau e sequencia base 1
`
                })
            ),

            secao('Demonstração',
                p('Digite um termo para ver o mapa de visibilidade do filtro — ele inclui os <strong>ancestrais</strong> de quem casou, '
                    + 'senão o nó encontrado apareceria solto, sem o caminho até ele. Tente mover um nó para dentro do próprio '
                    + 'descendente: <code>moverNo</code> recusa.'),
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
const r = estrutura.moverNo(nos, 5, 1);
// → {ok: true}
// → {ok: false, mensagem: 'Não é possível mover um nó para dentro dele mesmo.'}

if (r.ok) {
    estrutura.recalcularGrauSequencia(estrutura.construirArvore(nos));
    await api.salvarEstrutura(nos);
}

// Filtro: devolve {codMap: true} de quem casou E dos ancestrais dele.
const visiveis = estrutura.coletarVisiveisPorFiltro(nos, 'prensa');
const visiveis2 = estrutura.coletarVisiveisPorFiltro(nos, 'prensa', {
    campos: ['codigo', 'descricao', 'tag']    // sobrescreve os campos buscados
});
`
                })
            ),

            secao('API',
                tabelaMetodos([
                    {nome: 'construirArvore(nos)', retorno: 'Object[]', desc: 'Lista flat → raízes com <code>filhos</code> preenchido e irmãos ordenados por <code>sequencia</code>.'},
                    {nome: 'recalcularGrauSequencia(raizes)', desc: 'Reescreve <code>grau</code> (profundidade, base 1) e <code>sequencia</code> (posição entre irmãos, base 1) a partir da estrutura — quem manda nessas colunas é a árvore, não o usuário digitando número.'},
                    {nome: 'encontrarNoFlat(nos, codMap)', retorno: 'Object | null', desc: 'Busca na lista flat.'},
                    {nome: 'coletarVisiveisPorFiltro(nos, termo, opts?)', retorno: 'Object&lt;string, boolean&gt; | null', desc: 'Mapa de visibilidade do filtro, incluindo os ancestrais dos nós que casaram. Termo vazio devolve <code>null</code> (= mostrar tudo). <code>opts.campos</code> troca os campos buscados; o padrão é <code>codigo, descricao, descrProd, descrBem</code>.'},
                    {nome: 'ehDescendente(no, possivelDescendente)', retorno: 'boolean', desc: 'Percorre <code>filhos</code> procurando o nó.'},
                    {nome: 'moverNo(nos, codMapArrastado, codMapAlvo)', retorno: '{ok, mensagem?}', desc: 'Valida e aplica a reparentagem. <code>codMapAlvo = null</code> solta na raiz. Não valida nada além do ciclo — ordenação e persistência são do host.'}
                ])
            ),

            secao('Notas de porte',
                nota('Único acréscimo em relação à origem: <code>coletarVisiveisPorFiltro</code> aceita <code>opts.campos</code>, '
                    + 'para a lista de campos pesquisados ser do consumidor. O default preserva exatamente os campos que o addon usava.'),
                p('Por não ter DOM, este é o componente com melhor custo-benefício de teste da biblioteca — '
                    + 'as asserções cobrem ciclo, reparentagem na raiz, nó órfão virando raiz e o mapa de ancestrais do filtro.'),
                nota('O filtro compara em caixa baixa, mas <strong>não</strong> normaliza acento: buscar <code>manutencao</code> '
                    + 'não encontra <code>manutenção</code>. Se a tela precisar disso, normalize antes de chamar.', {tipo: 'aviso'})
            )
        );
    }
};
