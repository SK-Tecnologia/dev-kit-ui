import {MultiSelect} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const SITUACOES = [
    {value: 'A', label: 'Ativo'},
    {value: 'I', label: 'Inativo'},
    {value: 'R', label: 'Em reforma'},
    {value: 'B', label: 'Baixado'},
    {value: 'M', label: 'Em manutenção preventiva'},
    {value: 'C', label: 'Em calibração'},
    {value: 'E', label: 'Emprestado'},
    {value: 'D', label: 'Descartado'}
];

/** Instâncias vivas da página, para fechar/soltar ao sair. */
let vivas = [];

export default {
    id: 'multi-select',
    nome: 'MultiSelect',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Dropdown de seleção múltipla com checkbox, "Selecionar todos", busca e chips.',

    render() {
        vivas = [];
        const log = consoleEventos({titulo: 'onChange(values)'});

        const alvo = h('div');
        const multi = new MultiSelect({
            options: SITUACOES,
            value: ['A', 'M'],
            placeholder: 'Todas as situações',
            searchable: true,
            onChange: (values) => {
                log.log('onChange(' + JSON.stringify(values) + ')');
            }
        });
        multi.mount(alvo);
        vivas.push(multi);

        const knobs = controles([
            {chave: 'searchable', rotulo: 'searchable', tipo: 'bool', valor: true},
            {chave: 'chips', rotulo: 'maxTagCount = 2 (chips)', tipo: 'bool', valor: false},
            {chave: 'showSelectAll', rotulo: 'showSelectAll', tipo: 'bool', valor: true},
            {chave: 'disabled', rotulo: 'disabled', tipo: 'bool', valor: false},
            {chave: 'allLabel', rotulo: 'allLabel', valor: 'Todos'}
        ], (v) => {
            multi.options.searchable = v.searchable;
            multi.options.maxTagCount = v.chips ? 2 : undefined;
            multi.options.showSelectAll = v.showSelectAll;
            multi.options.disabled = v.disabled;
            multi.options.allLabel = v.allLabel;
            multi.options.value = multi.getValues();
            multi.mount(alvo);
        });

        const btnValores = h('button.doc-chip', {type: 'button', texto: 'getValues()'});
        btnValores.addEventListener('click', () => {
            log.log('getValues() → ' + JSON.stringify(multi.getValues()));
        });
        const btnLimpar = h('button.doc-chip', {type: 'button', texto: 'value = []'});
        btnLimpar.addEventListener('click', () => {
            multi.options.value = [];
            multi.mount(alvo);
            log.log('options.value = []; mount() — onChange não dispara em mudança programática');
        });

        const palco = h('div.doc-linha',
            h('div.doc-campo', {style: 'min-width:260px'},
                h('label.dk-form-label', {texto: 'Situação'}),
                alvo
            )
        );

        // Palco 2: dentro de um pai com overflow:hidden.
        const alvoPreso = h('div');
        const preso = new MultiSelect({options: SITUACOES, maxTagCount: 1, placeholder: 'Selecione'});
        preso.mount(alvoPreso);
        vivas.push(preso);
        const caixaPresa = h('div', {
            style: 'height:76px;overflow:hidden;border:1px dashed var(--dk-warning);'
                + 'border-radius:10px;padding:12px;background:var(--dk-warning-bg)'
        },
            h('div.doc-campo', {style: 'max-width:280px'},
                h('label.dk-form-label', {texto: 'Dentro de overflow:hidden'}),
                alvoPreso
            )
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'MultiSelect',
                lead: 'Seleção múltipla com o mesmo visual do <a href="#/custom-select">CustomSelect</a>: checkbox por item, '
                    + '<em>Selecionar todos</em>, busca opcional e resumo no gatilho (<code>3 selecionados</code>, <code>Todos</code> '
                    + 'ou chips). Zero regra de negócio — recebe <code>options</code> prontas e devolve <code>onChange(values)</code>.',
                badges: [
                    badge('✓ novo', 'ok'),
                    badge('mount(container)'),
                    badge('lista no body'),
                    badge('teclado completo', 'ok')
                ]
            }),

            secao('Demonstração',
                p('Marque e desmarque itens: a lista continua aberta e o console mostra cada <code>onChange</code>. '
                    + 'A busca ignora caixa e acento (<code>manutencao</code> acha <em>manutenção</em>).'),
                demo({
                    titulo: 'MultiSelect',
                    conteudo: palco,
                    acoes: [btnValores, btnLimpar],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {MultiSelect} from '@sk-tecnologia/dev-kit-ui';

const situacao = new MultiSelect({
    options: [
        {value: 'A', label: 'Ativo'},
        {value: 'I', label: 'Inativo'}
    ],
    value: ['A'],
    placeholder: 'Todas as situações',
    searchable: true,
    onChange: (values) => filtrar({situacao: values})
});
situacao.mount(document.getElementById('filtroSituacao'));

situacao.getValues();   // ['A']
situacao.destroy();     // ao sair da tela
`},
                        {rotulo: 'react', codigo: `
import {MultiSelect} from '@sk-tecnologia/dev-kit-ui-react';

const [situacao, setSituacao] = useState(['A']);

<MultiSelect
    options={opcoes}
    value={situacao}
    onChange={setSituacao}
    searchable
    maxTagCount={2}
/>
`},
                        {rotulo: 'addon (global)', codigo: `
var ms = new window.DevKitUI.MultiSelect({
    options: ctrl.situacoes.map(function (s) { return {value: s.codigo, label: s.descricao}; }),
    allLabel: 'Todas',
    onChange: function (values) {
        $scope.$applyAsync(function () { ctrl.filtro.situacoes = values; });
    }
});
ms.mount(document.getElementById('filtroSituacao'));
`}
                    ]
                })
            ),

            secao('A lista não é recortada',
                p('Como no CustomSelect, a lista abre com <code>position: fixed</code> em <code>document.body</code>, mede o espaço '
                    + 'e abre <strong>para cima</strong> quando falta espaço abaixo. Este exemplo usa <code>maxTagCount: 1</code> (chips).'),
                demo({titulo: 'pai com overflow:hidden e 76px de altura', conteudo: caixaPresa})
            ),

            secao('Teclado',
                lista([
                    '<strong>↓ / Enter / Espaço</strong> no gatilho — abre a lista.',
                    '<strong>↑ ↓ Home End</strong> — movem o destaque (o primeiro é o <em>Selecionar todos</em>).',
                    '<strong>Enter / Espaço</strong> — marca/desmarca o destacado (na busca, só Enter: espaço é texto).',
                    '<strong>Escape</strong> — fecha e devolve o foco ao gatilho. <strong>Tab</strong> fecha.'
                ])
            ),

            secao('API',
                tabelaApi([
                    {nome: 'options', tipo: 'Array<{value, label}>', padrao: '[]', desc: 'Itens da lista.'},
                    {nome: 'value', tipo: 'Array', padrao: '[]', desc: 'Valores marcados. Os que não existem em <code>options</code> são descartados; a ordem segue <code>options</code>. Número e string iguais casam (<code>1</code> = <code>\'1\'</code>).'},
                    {nome: 'placeholder', tipo: 'string', padrao: "'Selecione...'", desc: 'Texto do gatilho com nada marcado.'},
                    {nome: 'allLabel', tipo: 'string', padrao: "'Todos'", desc: 'Texto do gatilho com tudo marcado. <code>\'\'</code> desliga (cai na contagem).'},
                    {nome: 'selectedText', tipo: 'string', padrao: "'{count} selecionados'", desc: 'Resumo com 2+ itens; <code>{count}</code> vira a quantidade.'},
                    {nome: 'maxTagCount', tipo: 'number', desc: 'Se definido, o gatilho mostra até N chips (com ✕ para remover) + <code>+X</code>.'},
                    {nome: 'showSelectAll', tipo: 'boolean', padrao: 'true', desc: 'Mostra o item <em>Selecionar todos</em>.'},
                    {nome: 'selectAllLabel', tipo: 'string', padrao: "'Selecionar todos'", desc: 'Rótulo desse item.'},
                    {nome: 'searchable', tipo: 'boolean', padrao: 'false', desc: 'Campo de busca no topo da lista (sem caixa e sem acento).'},
                    {nome: 'searchPlaceholder', tipo: 'string', padrao: "'Buscar...'", desc: ''},
                    {nome: 'emptyText', tipo: 'string', padrao: "'Nenhuma opção encontrada'", desc: 'Quando a busca não acha nada.'},
                    {nome: 'disabled', tipo: 'boolean', padrao: 'false', desc: 'Gatilho desabilitado; não abre.'},
                    {nome: 'onChange', tipo: '(values: Array) => void', desc: 'A cada marcação do usuário (não em mudança programática via <code>mount()</code>).'}
                ]),
                tabelaMetodos([
                    {nome: 'mount(el)', desc: 'Desenha no container. Idempotente; chamar de novo com a lista aberta mantém aberta (busca e foco preservados).'},
                    {nome: 'getValues()', retorno: 'Array', desc: 'Cópia dos valores marcados.'},
                    {nome: 'open() / close()', desc: 'Abre/fecha a lista. Abrir um MultiSelect fecha qualquer outro aberto.'},
                    {nome: 'isOpen()', retorno: 'boolean', desc: ''},
                    {nome: 'destroy()', desc: 'Fecha, solta os listeners e limpa o container.'}
                ]),
                nota('<em>Selecionar todos</em> age sobre os itens <strong>visíveis</strong>: com busca ativa, marca/desmarca só o que a busca achou, '
                    + 'sem mexer no resto da seleção.')
            ),

            secao('Origem',
                p('Componente novo. A intenção vem do <code>SkFilterMultiSelect</code>/<code>SkFilterSelect</code> do addon '
                    + '(label + “Todos” + <code>onChange(values[])</code>), que dependiam de um custom element '
                    + '<code>&lt;ds-multi-select&gt;</code> que nunca existiu na lib. O label do campo fica com o host '
                    + '(<code>.dk-form-label</code>), como nos demais campos.')
            )
        );
    },

    destruir() {
        vivas.forEach((m) => m.destroy());
        vivas = [];
    }
};
