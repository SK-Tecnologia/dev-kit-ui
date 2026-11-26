import {SkDatePicker, icone} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

/** Monta o markup que o componente espera encontrar pronto no DOM. */
function campo(id, rotulo, placeholder) {
    const input = h('input', {type: 'text', id, placeholder});
    const botao = h('button.sk-btn-cal', {type: 'button', html: icone('calendar'), 'aria-label': 'Abrir calendário'});
    return {
        input,
        el: h('div.doc-campo',
            h('label.sk-form-label', {for: id, texto: rotulo}),
            h('div.sk-input-cal-wrap', input, botao)
        )
    };
}

export default {
    id: 'sk-date-picker',
    nome: 'SkDatePicker',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Calendário popup em três modos: DATA, DATA_HORA e HORA.',

    render() {
        const log = consoleEventos({titulo: 'change / blur do input'});
        const picker = new SkDatePicker();
        this._picker = picker;

        const data = campo('docDtData', 'DATA', 'dd/mm/aaaa');
        const dataHora = campo('docDtDataHora', 'DATA_HORA', 'dd/mm/aaaa hh:mm');
        const hora = campo('docDtHora', 'HORA', 'hh:mm');

        [[data, 'DATA'], [dataHora, 'DATA_HORA'], [hora, 'HORA']].forEach(([c, tipo]) => {
            c.input.addEventListener('change', () => log.log(tipo + ' → "' + c.input.value + '"'));
            c.input.addEventListener('blur', () => {
                const wrap = c.input.closest('.sk-input-cal-wrap');
                if (wrap && wrap.classList.contains('sk-invalid')) {
                    log.log(tipo + ' → inválido, wrapper marcado com .sk-invalid');
                }
            });
        });

        queueMicrotask(() => {
            picker.attachTo('docDtData', 'DATA');
            picker.attachTo('docDtDataHora', 'DATA_HORA');
            picker.attachTo('docDtHora', 'HORA');
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'SkDatePicker',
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
                    titulo: 'SkDatePicker — DATA · DATA_HORA · HORA',
                    xadrez: true,
                    conteudo: h('div.doc-linha', data.el, dataHora.el, hora.el),
                    log: log.el,
                    codigo: [
                        {rotulo: 'markup', codigo: `
<!-- O wrapper e o botão são do HOST: o componente procura por eles. -->
<div class="sk-input-cal-wrap">
    <input type="text" id="dtInicio" placeholder="dd/mm/aaaa">
    <button type="button" class="sk-btn-cal"><!-- icone('calendar') --></button>
</div>
`},
                        {rotulo: 'vanilla', codigo: `
import {SkDatePicker, icone} from '@sk-ui/core';

document.querySelector('.sk-btn-cal').innerHTML = icone('calendar');

const picker = new SkDatePicker();
picker.attachTo('dtInicio');                // DATA (default)
picker.attachTo('dtFim', 'DATA_HORA');
picker.attachTo(inputEl, 'HORA');           // aceita o elemento também

picker.destruir();                          // no unmount
`},
                        {rotulo: 'react', codigo: `
import {SkDateInput} from '@sk-ui/react';

const [data, setData] = useState('');

<SkDateInput value={data} onChange={setData} tipo="DATA" />
<SkDateInput value={inicio} onChange={setInicio} tipo="DATA_HORA" />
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
                                h('td.doc-tabela-nome', {texto: 'DATA'}),
                                h('td.doc-tabela-padrao', {texto: 'dd/mm/aaaa'}),
                                h('td', {texto: 'calendário'}),
                                h('td', {html: 'clicar o dia grava e <strong>fecha</strong>'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: 'DATA_HORA'}),
                                h('td.doc-tabela-padrao', {texto: 'dd/mm/aaaa hh:mm'}),
                                h('td', {texto: 'calendário + linha hora/minuto + "Agora"/"OK"'}),
                                h('td', {html: 'só o <strong>OK</strong> grava'})
                            ),
                            h('tr',
                                h('td.doc-tabela-nome', {texto: 'HORA'}),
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
                    '<strong>Validação no blur.</strong> Valor inválido marca o wrapper com <code>.sk-invalid</code>; válido é normalizado (<code>1/2/26</code> → <code>01/02/2026</code>).',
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
                    {nome: 'new SkDatePicker()', retorno: 'SkDatePicker', desc: 'Uma instância pode atender vários campos.'},
                    {nome: "picker.attachTo(input, tipo?)", desc: 'Liga um campo. <code>input</code> é o elemento ou o <code>id</code>; <code>tipo</code> é <code>DATA</code> (padrão), <code>DATA_HORA</code> ou <code>HORA</code>.'},
                    {nome: 'picker.togglePicker(inputId)', desc: 'Abre/fecha o popup de um campo programaticamente.'},
                    {nome: 'picker.closePicker(inputId)', desc: 'Fecha o popup de um campo.'},
                    {nome: 'picker.destruir()', desc: 'Solta os listeners e remove os popups criados por esta instância.'}
                ]),
                sub('Markup exigido'),
                tabelaApi([
                    {nome: '.sk-input-cal-wrap', tipo: 'elemento', padrao: '—', obrigatorio: true, desc: 'Ancestral do input. Sem ele, <code>attachTo</code> não faz nada. <code>.input-cal-wrap</code> também é aceito.'},
                    {nome: '.sk-btn-cal', tipo: 'elemento', padrao: '—', desc: 'Botão que abre o popup, dentro do wrapper. Opcional — sem ele, só a digitação funciona. <code>.btn-cal</code> também é aceito.'},
                    {nome: 'input[type=text]', tipo: 'elemento', padrao: '—', obrigatorio: true, desc: 'O campo. Sem <code>id</code>, o componente gera um.'}
                ])
            ),

            secao('Notas de porte',
                p('<code>attachTo</code> agora é <strong>idempotente</strong>: religar o mesmo campo só atualiza o tipo. Sem isso, um '
                    + 're-render que chamasse <code>attachTo</code> de novo empilhava outro conjunto de listeners, e a máscara passava a '
                    + 'rodar N vezes por tecla depois de alguns re-renders.'),
                p('As classes geradas ganharam prefixo (<code>.picker</code> → <code>.sk-picker</code>, <code>.day</code> → '
                    + '<code>.sk-picker-dia</code>): <code>.picker</code> e <code>.day</code> são genéricas demais para uma biblioteca. '
                    + 'As antigas <code>.input-cal-wrap</code>/<code>.btn-cal</code>/<code>.invalid</code> continuam aceitas junto das novas.')
            )
        );
    },

    destruir() {
        if (this._picker) {
            this._picker.destruir();
            this._picker = null;
        }
    }
};
