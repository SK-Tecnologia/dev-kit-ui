import {CustomSelect, closeAllSelects} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const SITUACOES = [
    ['A', 'Ativo'],
    ['I', 'Inativo'],
    ['R', 'Em reforma'],
    ['B', 'Baixado'],
    ['M', 'Em manutenção preventiva']
];

export default {
    id: 'custom-select',
    nome: 'CustomSelect',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Troca qualquer <select> por um dropdown estilizado, sem perder o <select>.',

    render() {
        const log = consoleEventos({titulo: 'change do <select> original'});

        const selSituacao = h('select.dk-form-input', {id: 'docSelSituacao'},
            ...SITUACOES.map(([valor, texto]) => h('option', {value: valor, selected: valor === 'I', texto}))
        );
        const selBloqueado = h('select.dk-form-input', {id: 'docSelBloqueado', disabled: true},
            h('option', {texto: 'Somente leitura'})
        );
        const selEscape = h('select.dk-form-input', {id: 'docSelEscape'},
            h('option', {value: '1', texto: 'Opção normal'}),
            h('option', {value: '2', texto: '<img src=x onerror=alert(1)> veio do banco'}),
            h('option', {value: '3', texto: 'A & B < C'})
        );

        const palco = h('div.doc-linha', {id: 'docSelectPalco'},
            h('div.doc-campo',
                h('label.dk-form-label', {for: 'docSelSituacao', texto: 'Situação'}),
                selSituacao
            ),
            h('div.doc-campo',
                h('label.dk-form-label', {for: 'docSelBloqueado', texto: 'Campo protegido'}),
                selBloqueado
            ),
            h('div.doc-campo',
                h('label.dk-form-label', {for: 'docSelEscape', texto: 'Texto hostil (escapado)'}),
                selEscape
            )
        );

        selSituacao.addEventListener('change', (e) => {
            log.log('change → select.value = "' + e.target.value + '"');
        });
        selEscape.addEventListener('change', (e) => {
            log.log('change → select.value = "' + e.target.value + '"');
        });

        const btnReaplicar = h('button.doc-chip', {type: 'button', texto: '↻ reaplicar'});
        btnReaplicar.addEventListener('click', () => {
            CustomSelect(palco);
            log.log('CustomSelect(container) — reentrante, o wrapper antigo foi removido');
        });

        const btnFechar = h('button.doc-chip', {type: 'button', texto: 'closeAllSelects()'});
        btnFechar.addEventListener('click', () => {
            closeAllSelects();
            log.log('closeAllSelects()');
        });

        // O componente so acha o <select> depois dele estar no documento.
        queueMicrotask(() => CustomSelect(palco));

        // Palco 2: dentro de um pai com overflow:hidden, pra mostrar que a
        // lista em position:fixed no body nao e recortada.
        const selPreso = h('select.dk-form-input', {id: 'docSelPreso'},
            ...SITUACOES.map(([valor, texto]) => h('option', {value: valor, texto}))
        );
        const caixaPresa = h('div', {
            style: 'height:76px;overflow:hidden;border:1px dashed var(--dk-warning);'
                + 'border-radius:10px;padding:12px;background:var(--dk-warning-bg)'
        },
            h('div.doc-campo',
                h('label.dk-form-label', {for: 'docSelPreso', texto: 'Dentro de overflow:hidden'}),
                selPreso
            )
        );
        queueMicrotask(() => CustomSelect(caixaPresa));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'CustomSelect',
                lead: 'Desenha um dropdown por cima do <code>&lt;select&gt;</code>, mas o <code>&lt;select&gt;</code> original continua '
                    + 'no DOM e continua sendo a <strong>fonte da verdade</strong>: escolher grava nele e dispara <code>change</code>. '
                    + 'Por isso <code>ng-model</code>, <code>FormData</code> e handlers existentes seguem funcionando sem alteração.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('função, não classe', 'info'),
                    badge('reentrante'),
                    badge('teclado completo', 'ok')
                ]
            }),

            secao('Demonstração',
                p('Abra o primeiro campo e escolha: o console mostra o <code>change</code> saindo do <code>&lt;select&gt;</code> original, '
                    + 'não do widget. O segundo campo está <code>disabled</code> — o componente respeita e não abre.'),
                demo({
                    titulo: 'CustomSelect',
                    conteudo: palco,
                    acoes: [btnReaplicar, btnFechar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {CustomSelect, closeAllSelects} from '@sk-tecnologia/dev-kit-ui';

// Varre o container e troca todo <select class="dk-form-input">:
CustomSelect(document.getElementById('meuFormulario'));
CustomSelect();   // sem argumento = document inteiro

// O <select> continua mandando — escute nele, como sempre:
document.getElementById('situacao').addEventListener('change', (e) => {
    filtrar(e.target.value);
});

closeAllSelects();    // fecha todo dropdown aberto
`},
                        {rotulo: 'react', codigo: `
import {Select} from '@sk-tecnologia/dev-kit-ui-react';

// O wrapper monta o <select> e aplica o CustomSelect por você.
<Select
    value={situacao}
    onChange={setSituacao}
    options={[
        {value: 'A', label: 'Ativo'},
        {value: 'I', label: 'Inativo'}
    ]}
/>
`},
                        {rotulo: 'angular (addon)', codigo: `
<!-- O <select> mantém o ng-model: nada no controller muda. -->
<select class="dk-form-input" ng-model="ctrl.situacao"
        ng-options="s.value as s.label for s in ctrl.situacoes"></select>

<script>
    // Depois do digest assentar — nada aqui observa o <select> sozinho.
    $timeout(function () {
        window.DevKitUI.CustomSelect(document.getElementById('filtros'));
    });
</script>
`}
                    ]
                })
            ),

            secao('A lista não é recortada',
                p('A lista abre com <code>position: fixed</code> em <code>document.body</code>, e não <code>absolute</code> dentro do wrapper. '
                    + 'Esse é o ponto: num painel de filtros ou numa célula de grade — que quase sempre têm '
                    + '<code>overflow: hidden/auto</code> — um dropdown absoluto seria cortado.'),
                demo({
                    titulo: 'pai com overflow:hidden e 76px de altura',
                    conteudo: caixaPresa,
                    codigo: `
/* O componente resolve isto sozinho, em tempo de abertura:
   - mede o espaço abaixo e acima do trigger;
   - abre PARA CIMA se não couber abaixo e houver mais espaço acima;
   - limita a altura a 240px (mínimo 120px) e rola internamente;
   - move o dropdown para o body e devolve ao wrapper ao fechar. */
`
                })
            ),

            secao('Teclado',
                lista([
                    '<strong>↑ ↓</strong> — move o destaque pela lista.',
                    '<strong>Enter</strong> — escolhe o item destacado.',
                    '<strong>Escape</strong> — fecha sem alterar.',
                    '<strong>Home / End</strong> — primeiro e último item.'
                ]),
                nota('Navegação por teclado é <strong>nova</strong> no porte — a versão do addon era só mouse.')
            ),

            secao('API',
                tabelaMetodos([
                    {nome: 'CustomSelect(container?, options?)', desc: 'Troca todo <code>select.dk-form-input</code> (e <code>select.form-input</code>, por compatibilidade) dentro do container. Sem argumento, varre o <code>document</code>. <code>options.disabledTitle</code> troca o tooltip do campo desabilitado (padrão "Campo protegido").'},
                    {nome: 'closeAllSelects()', desc: 'Fecha todo dropdown aberto na página e devolve cada lista ao wrapper de origem. É o <code>closeAll</code> do módulo, também em <code>CustomSelect.closeAll</code>.'}
                ]),
                nota('Chamar de novo é seguro (o wrapper antigo é removido antes) e é <strong>necessário</strong> toda vez que o '
                    + '<code>&lt;select&gt;</code> mudar — opções novas, selecionado trocado via JS. Nada aqui observa o '
                    + '<code>&lt;select&gt;</code> sozinho.', {tipo: 'aviso'})
            ),

            secao('Notas de porte',
                p('As utilitárias Tailwind do markup original (<code>hidden</code>, <code>relative</code>, <code>truncate</code>, '
                    + '<code>bg-white</code>…) viraram CSS próprio <code>.dk-custom-select-*</code> — é o componente que motivou tirar o '
                    + 'Tailwind do core (ver <a href="#/arquitetura">Arquitetura §5</a>).'),
                p('O texto da opção agora é <strong>escapado</strong>: na origem era interpolado cru em <code>innerHTML</code>, e uma opção '
                    + 'vinda do banco com <code>&lt;</code> quebrava o dropdown — é o terceiro campo da demo.'),
                nota('API em inglês: <code>fecharTodos</code> virou <code>closeAll</code> (exportado como <code>closeAllSelects</code>) e '
                    + 'todas as classes ganharam o prefixo <code>.dk-custom-select-*</code> — inclusive wrapper/trigger/dropdown, que na '
                    + 'origem eram <code>custom-select-*</code> para casar com o CSS das telas do addon. Tela que dependia desses nomes '
                    + 'ajusta o próprio CSS.')
            )
        );
    },

    destruir() {
        closeAllSelects();
    }
};
