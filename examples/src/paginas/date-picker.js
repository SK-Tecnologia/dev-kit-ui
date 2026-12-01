import {DatePicker, iconSvg} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

/** Monta o markup que o componente espera encontrar pronto no DOM. */
function campo(id, rotulo, placeholder) {
    const input = h('input', {type: 'text', id, placeholder});
    const botao = h('button.dk-btn-cal', {type: 'button', html: iconSvg('calendar'), 'aria-label': 'Abrir calendário'});
    return {
        input,
        el: h('div.doc-campo',
            h('label.dk-form-label', {for: id, texto: rotulo}),
            h('div.dk-input-cal-wrap', input, botao)
        )
    };
}

export default {
    id: 'date-picker',
    nome: 'DatePicker',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Calendário popup em três modos: date, datetime e time.',

    render() {
        const log = consoleEventos({titulo: 'change / blur do input'});
        const picker = new DatePicker();
        this._picker = picker;

        const data = campo('docDtData', 'date', 'dd/mm/aaaa');
        const dataHora = campo('docDtDataHora', 'datetime', 'dd/mm/aaaa hh:mm');
        const hora = campo('docDtHora', 'time', 'hh:mm');

        [[data, 'date'], [dataHora, 'datetime'], [hora, 'time']].forEach(([c, tipo]) => {
            c.input.addEventListener('change', () => log.log(tipo + ' → "' + c.input.value + '"'));
            c.input.addEventListener('blur', () => {
                const wrap = c.input.closest('.dk-input-cal-wrap');
                if (wrap && wrap.classList.contains('dk-invalid')) {
                    log.log(tipo + ' → inválido, wrapper marcado com .dk-invalid');
                }
            });
        });

        queueMicrotask(() => {
            picker.attachTo('docDtData', 'date');
            picker.attachTo('docDtDataHora', 'datetime');
            picker.attachTo('docDtHora', 'time');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'DatePicker',
                lead: 'Substitui os pickers nativos <code>date</code>/<code>datetime-local</code>/<code>time</code>, que não são '
                    + 'estilizáveis e seguem o idioma do sistema operacional em vez do idioma da tela.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('3 modos'),
                    badge('idempotente', 'ok'),
                    badge('582 + 312 LOC — o maior portado')
                ]
            }),

            secao('Demonstração',
                p('Clique no ícone para abrir. Digite direto no campo: a máscara monta o formato enquanto você escreve. '
                    + 'Pressione <strong>h</strong> dentro do campo para preencher com agora. Digite algo inválido e saia do campo.'),
                demo({
                    titulo: 'DatePicker — date · datetime · time',
                    xadrez: true,
                    conteudo: h('div.doc-linha', data.el, dataHora.el, hora.el),
                    log: log.el,
                    codigo: [
                        {rotulo: 'markup', codigo: `
<!-- O wrapper e o botão são do HOST: o componente procura por eles. -->
<div class="dk-input-cal-wrap">
    <input type="text" id="dtInicio" placeholder="dd/mm/aaaa">
    <button type="button" class="dk-btn-cal"><!-- iconSvg('calendar') --></button>
</div>
`},
                        {rotulo: 'vanilla', codigo: `
import {DatePicker, iconSvg} from '@sk-tecnologia/dev-kit-ui';

document.querySelector('.dk-btn-cal').innerHTML = iconSvg('calendar');

const picker = new DatePicker();
picker.attachTo('dtInicio');                // 'date' (default)
picker.attachTo('dtFim', 'datetime');
picker.attachTo(inputEl, 'time');           // aceita o elemento também

picker.destroy();                           // no unmount

// Textos do popup (meses, dias, "Agora", "OK"...) são sobrescrevíveis:
new DatePicker({texts: {now: 'Now', months: ['Jan', 'Feb', /* ... */]}});
`},
                        {rotulo: 'react', codigo: `
import {DateInput} from '@sk-tecnologia/dev-kit-ui-react';

const [data, setData] = useState('');

<DateInput value={data} onChange={setData} type="date" />
<DateInput value={inicio} onChange={setInicio} type="datetime" />
`}
                    ]
                })
            ),

            secao('Os três modos',
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'tipo'}),
                            h('th', {texto: 'formato'}),
                            h('th', {texto: 'popup'}),
                            h('th', {texto: 'quando grava'})
                        )),
                        h('tbody',
                            h('tr',
                                h('td.doc-tabela-nome', {texto: "'date'"}),
                                h('td.doc-tabela-padrao', {texto: 'dd/mm/aaaa'}),
                                h('td', {texto: 'calendário'}),
                                h('td', {html: 'clicar o dia grava e <strong>fecha</strong>'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: "'datetime'"}),
                                h('td.doc-tabela-padrao', {texto: 'dd/mm/aaaa hh:mm'}),
                                h('td', {texto: 'calendário + linha hora/minuto + "Agora"/"OK"'}),
                                h('td', {html: 'só o <strong>OK</strong> grava'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: "'time'"}),
                                h('td.doc-tabela-padrao', {texto: 'hh:mm'}),
                                h('td', {texto: 'linha hora/minuto + "Agora"/"OK"'}),
                                h('td', {html: 'só o <strong>OK</strong> grava'})
                            )
                        )
                    )
                )
            ),

            secao('Comportamento',
                lista([
                    '<strong>Máscara progressiva.</strong> A digitação é formatada tecla a tecla, sem esperar o blur.',
                    '<strong>Validação no blur.</strong> Valor inválido marca o wrapper com <code>.dk-invalid</code>; válido é normalizado (<code>1/2/26</code> → <code>01/02/2026</code>).',
                    '<strong>Tecla <code>h</code>.</strong> Preenche com agora, dispara <code>change</code> e fecha o popup.',
                    '<strong>Foge do recorte.</strong> O popup alinha pela direita, abre para cima e — se o ancestral que recorta for '
                        + '<code>overflow: hidden</code>, isto é, nunca rolável — troca para <code>position: fixed</code> na viewport.',
                    '<strong>Escape</strong> fecha o popup aberto; clicar fora também.'
                ]),
                nota('O algoritmo de posicionamento foi preservado <strong>integralmente</strong> da origem — é a parte do componente '
                    + 'que mais custou a acertar nas telas do addon, e reescrevê-lo seria reintroduzir os bugs já resolvidos.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new DatePicker(options?)', retorno: 'DatePicker', desc: 'Uma instância pode atender vários campos. <code>options.texts</code> sobrescreve os textos exibidos: <code>months</code>, <code>weekdays</code>, <code>now</code>, <code>ok</code>, <code>prevMonth</code>, <code>nextMonth</code>, <code>hour</code>, <code>minute</code>.'},
                    {nome: "picker.attachTo(input, type?)", desc: 'Liga um campo. <code>input</code> é o elemento ou o <code>id</code>; <code>type</code> é <code>\'date\'</code> (padrão), <code>\'datetime\'</code> ou <code>\'time\'</code> — também em <code>DatePicker.TYPE_DATE/TYPE_DATETIME/TYPE_TIME</code>. Tipo desconhecido cai em <code>\'date\'</code> com <code>console.warn</code> (uma vez por tipo).'},
                    {nome: 'picker.togglePicker(inputId)', desc: 'Abre/fecha o popup de um campo programaticamente.'},
                    {nome: 'picker.closePicker(inputId)', desc: 'Fecha o popup de um campo.'},
                    {nome: 'picker.destroy()', desc: 'Solta os listeners e remove os popups criados por esta instância.'}
                ]),
                sub('Markup exigido'),
                tabelaApi([
                    {nome: '.dk-input-cal-wrap', tipo: 'elemento', padrao: '—', obrigatorio: true, desc: 'Ancestral do input. Sem ele, <code>attachTo</code> não faz nada. <code>.input-cal-wrap</code> também é aceito.'},
                    {nome: '.dk-btn-cal', tipo: 'elemento', padrao: '—', desc: 'Botão que abre o popup, dentro do wrapper. Opcional — sem ele, só a digitação funciona. <code>.btn-cal</code> também é aceito.'},
                    {nome: 'input[type=text]', tipo: 'elemento', padrao: '—', obrigatorio: true, desc: 'O campo. Sem <code>id</code>, o componente gera um.'}
                ])
            ),

            secao('Notas de porte',
                p('<code>attachTo</code> agora é <strong>idempotente</strong>: religar o mesmo campo só atualiza o tipo. Sem isso, um '
                    + 're-render que chamasse <code>attachTo</code> de novo empilhava outro conjunto de listeners, e a máscara passava a '
                    + 'rodar N vezes por tecla depois de alguns re-renders.'),
                p('As classes geradas ganharam prefixo (<code>.picker</code> → <code>.dk-date-picker</code>, <code>.day</code> → '
                    + '<code>.dk-date-picker-day</code>): <code>.picker</code> e <code>.day</code> são genéricas demais para uma biblioteca. '
                    + 'As antigas <code>.input-cal-wrap</code>/<code>.btn-cal</code>/<code>.invalid</code> continuam aceitas junto das novas.'),
                p('API em inglês (ver CONVENCOES.md): tipos <code>\'date\'|\'datetime\'|\'time\'</code> (antes <code>DATA</code>, '
                    + '<code>DATA_HORA</code>, <code>HORA</code>), <code>destroy()</code> (antes <code>destruir()</code>) e '
                    + '<code>data-action</code> nos botões do popup.')
            )
        );
    },

    destruir() {
        if (this._picker) {
            this._picker.destroy();
            this._picker = null;
        }
    }
};
