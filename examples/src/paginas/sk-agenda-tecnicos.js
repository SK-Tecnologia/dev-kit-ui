import {SkAgendaTecnicos, SkAgendaTecnicosDragDrop} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo, controles,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const LINHAS = [
    {id: 'sem', titulo: 'Sem responsável', subtitulo: 'Aguardando alocação', semDropTarget: true},
    {id: 't1', titulo: 'Ana Lima', subtitulo: 'Mecânica', badges: ['NR-10', 'Solda']},
    {id: 't2', titulo: 'Bruno Sá', subtitulo: 'Elétrica', badges: ['NR-10']},
    {id: 't3', titulo: 'Carla Reis', subtitulo: 'Instrumentação'}
];

const COLUNAS = [
    {key: 'backlog', rotuloTopo: 'Não', rotuloDia: 'alocadas', backlog: true},
    {key: '2026-11-23', rotuloTopo: 'SEG', rotuloDia: '23'},
    {key: '2026-11-24', rotuloTopo: 'TER', rotuloDia: '24', hoje: true},
    {key: '2026-11-25', rotuloTopo: 'QUA', rotuloDia: '25'},
    {key: '2026-11-26', rotuloTopo: 'QUI', rotuloDia: '26'},
    {key: '2026-11-28', rotuloTopo: 'SÁB', rotuloDia: '28', fimDeSemana: true}
];

const CARTOES = () => [
    {id: 1, linhaId: 'sem', colunaKey: 'backlog', titulo: 'OS 1001', tag: 'PRV', tagCor: '#22c55e',
        linha2: 'Prensa hidráulica'},
    {id: 2, linhaId: 'sem', colunaKey: 'backlog', titulo: 'OS 1002', tag: 'COR', tagCor: '#ef4444',
        linha2: 'Esteira', atrasada: true},
    {id: 3, linhaId: 't1', colunaKey: '2026-11-23', titulo: 'OS 1003', tag: 'PRV', tagCor: '#22c55e',
        linha2: 'Envasadora', statusTexto: 'Em execução', statusCor: '#3b82f6',
        badges: [{texto: 'Rolamento'}, {texto: 'Correia', faltante: true}]},
    {id: 4, linhaId: 't1', colunaKey: '2026-11-23', titulo: 'OS 1004', linha2: 'Compressor',
        statusTexto: 'Planejada', statusCor: '#94a3b8'},
    {id: 5, linhaId: 't2', colunaKey: '2026-11-24', titulo: 'OS 1005', tag: 'INS', tagCor: '#f97316',
        linha2: 'Painel elétrico'},
    {id: 6, linhaId: 't3', colunaKey: '2026-11-26', titulo: 'OS 1006', linha2: 'Sensor de vazão'}
];

export default {
    id: 'sk-agenda-tecnicos',
    nome: 'SkAgendaTecnicos',
    grupo: 'Planejamento',
    status: 'portado',
    resumo: 'Grid "linhas × colunas" com N cartões empilháveis por célula.',
    tambemDocumenta: ['SkAgendaTecnicosDragDrop'],

    render() {
        const log = consoleEventos();
        const alvo = h('div', {style: 'overflow:auto;border:1px solid var(--sk-border);border-radius:10px'});

        let cartoes = CARTOES();
        let selecionado = null;

        const agenda = new SkAgendaTecnicos({
            onSelecionarCartao: (id) => {
                selecionado = id;
                log.log('onSelecionarCartao(' + id + ')');
                desenhar();
            },
            onClicarCelula: (linhaId, colunaKey) =>
                log.log('onClicarCelula("' + linhaId + '", "' + colunaKey + '")')
        });
        this._agenda = agenda;

        new SkAgendaTecnicosDragDrop({
            obterCartoes: () => cartoes,
            aposMover: ({cartaoId, linhaId, colunaKey}) => {
                const c = cartoes.find((x) => String(x.id) === String(cartaoId));
                c.linhaId = linhaId;
                c.colunaKey = colunaKey;
                log.log('aposMover → #' + cartaoId + ' para ' + linhaId + ' / ' + colunaKey);
                desenhar();
            }
        }).ligarEm(agenda);

        /** Capacidade de brinquedo: 2h por cartão sobre uma jornada de 8h. */
        function capacidade() {
            if (!knobs.valores.capacidade) {
                return null;
            }
            const mapa = {};
            cartoes.forEach((c) => {
                if (c.colunaKey === 'backlog') {
                    return;
                }
                const chave = c.linhaId + '::' + c.colunaKey;
                mapa[chave] = (mapa[chave] || 0) + 2;
            });
            Object.keys(mapa).forEach((k) => { mapa[k] = mapa[k] + 'h / 8h'; });
            return mapa;
        }

        function desenhar() {
            agenda.mount(alvo);
            agenda.render(LINHAS, COLUNAS, cartoes, {
                selecionadoId: selecionado,
                capacidadePorCelula: capacidade()
            });
        }

        const knobs = controles([
            {chave: 'capacidade', rotulo: 'capacidadePorCelula', tipo: 'bool', valor: true}
        ], () => desenhar());

        const btnReset = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});
        btnReset.addEventListener('click', () => {
            cartoes = CARTOES();
            selecionado = null;
            log.log('cartões restaurados');
            desenhar();
        });

        desenhar();

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Planejamento',
                titulo: 'SkAgendaTecnicos',
                lead: 'A diferença para o <a href="#/sk-planning-timeline">SkPlanningTimeline</a> é o modelo de '
                    + 'ocupação: lá, <strong>uma barra por intervalo</strong> de datas; aqui, '
                    + '<strong>vários cartões soltos</strong> na mesma célula.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('amarra #1 resolvida', 'ok'),
                    badge('+ SkAgendaTecnicosDragDrop', 'info'),
                    badge('152 + 244 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Arraste um cartão do balde "Não alocadas" para um dia de alguém. '
                    + 'Tente soltar de volta na linha <strong>Sem responsável</strong>: ela é só origem, nunca destino.'),
                demo({
                    titulo: 'SkAgendaTecnicos + DragDrop',
                    conteudo: alvo,
                    acoes: [btnReset],
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkAgendaTecnicos, SkAgendaTecnicosDragDrop} from '@sk-ui/core';

const agenda = new SkAgendaTecnicos({
    onSelecionarCartao: (id) => abrirOrdem(id),
    onClicarCelula: (linhaId, colunaKey) => novaOrdem(linhaId, colunaKey)
});

new SkAgendaTecnicosDragDrop({
    obterCartoes: () => cartoes,
    aposMover: ({cartaoId, linhaId, colunaKey}) =>
        api.alocar(cartaoId, linhaId, colunaKey).then(recarregar)
}).ligarEm(agenda);

agenda.mount(el);
agenda.render(linhas, colunas, cartoes, {
    capacidadePorCelula: {'t1::2026-11-23': '6h / 8h'}
});
`},
                        {rotulo: 'balde e capacidade', codigo: `
// A 1ª coluna costuma ser o balde de pendentes: mais larga, e sem
// capacidade (é um balde, não um dia de agenda).
const colunas = [
    {key: 'backlog', rotuloTopo: 'Não', rotuloDia: 'alocadas', backlog: true},
    {key: '2026-11-23', rotuloTopo: 'SEG', rotuloDia: '23'}
];

// A pseudo-linha "sem responsável" é só ORIGEM de arrasto:
const linhas = [
    {id: 'sem', titulo: 'Sem responsável', semDropTarget: true},
    {id: 't1', titulo: 'Ana Lima', subtitulo: 'Mecânica', badges: ['NR-10']}
];

// A chave da capacidade é "linhaId::colunaKey" — a mesma do agrupamento
// interno, para o host montar o mapa sem adivinhar.
`}
                    ]
                })
            ),

            secao('Linha que só é origem',
                p('<code>semDropTarget: true</code> faz a linha inteira não receber os atributos '
                    + '<code>data-celula-*</code>. Sem eles, ela simplesmente <strong>nunca casa</strong> no '
                    + '<code>dragover</code> nem no <code>drop</code> — não há um <code>if</code> espalhado pelos '
                    + 'handlers decidindo isso.'),
                lista([
                    'Os cartões dela continuam arrastáveis: é daí que eles saem.',
                    'O fundo âmbar avisa visualmente que ali não se solta nada.',
                    'É assim que o balde "sem responsável" funciona.'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkAgendaTecnicos(options?)', retorno: 'SkAgendaTecnicos', desc: '—'},
                    {nome: 'agenda.mount(containerEl)', desc: '—'},
                    {nome: 'agenda.render(linhas, colunas, cartoes, contexto?)', desc: '—'},
                    {nome: 'agenda.destruir()', desc: '—'}
                ]),
                sub('linha'),
                tabelaApi([
                    {nome: 'id', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: '—'},
                    {nome: 'titulo / subtitulo', tipo: 'string', padrao: '—', desc: 'Sem subtítulo, o bloco não é renderizado.'},
                    {nome: 'badges', tipo: 'string[]', padrao: '[]', desc: 'Habilidades, certificações…'},
                    {nome: 'semDropTarget', tipo: 'boolean', padrao: 'false', desc: 'Só origem de arrasto, nunca destino.'}
                ]),
                sub('coluna'),
                tabelaApi([
                    {nome: 'key', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Entra na chave <code>linhaId::key</code>.'},
                    {nome: 'rotuloTopo / rotuloDia', tipo: 'string', padrao: '—', desc: '—'},
                    {nome: 'backlog', tipo: 'boolean', padrao: 'false', desc: 'Coluna-balde: mais larga, sem borda e sem capacidade.'},
                    {nome: 'fimDeSemana / hoje', tipo: 'boolean', padrao: 'false', desc: '—'}
                ]),
                sub('cartão'),
                tabelaApi([
                    {nome: 'id / linhaId / colunaKey', tipo: 'string|number', padrao: '—', obrigatorio: true, desc: 'Onde ele está agora.'},
                    {nome: 'titulo', tipo: 'string', padrao: "''", desc: '—'},
                    {nome: 'tag / tagCor', tipo: 'string', padrao: '—', desc: 'Etiqueta curta. A cor vem do <strong>dado</strong>, não do tema.'},
                    {nome: 'linha2', tipo: 'string', padrao: '—', desc: 'Segunda linha de texto.'},
                    {nome: 'badges', tipo: 'Array&lt;{texto, faltante?}&gt;', padrao: '[]', desc: '<code>faltante</code> pinta de vermelho.'},
                    {nome: 'atrasada / atrasadaTexto', tipo: 'boolean / string', padrao: "false / 'Atrasada'", desc: '—'},
                    {nome: 'statusTexto / statusCor', tipo: 'string', padrao: '—', desc: 'Ponto colorido + rótulo no rodapé do cartão.'},
                    {nome: 'arrastavel', tipo: 'boolean', padrao: 'true', desc: '—'}
                ]),
                sub('contexto'),
                tabelaApi([
                    {nome: 'capacidadePorCelula', tipo: 'Record&lt;"linhaId::colunaKey", string&gt;', padrao: '—', desc: 'Texto livre no canto da célula. Backlog nunca mostra.'},
                    {nome: 'selecionadoId', tipo: 'string|number', padrao: '—', desc: '—'}
                ])
            ),

            secao('SkAgendaTecnicosDragDrop',
                p('O mais simples do catálogo: não há duração a preservar nem ciclo a validar — só identidade de destino.'),
                tabelaApi([
                    {nome: 'obterCartoes', tipo: '() =&gt; Object[]', padrao: '—', desc: 'Opcional. Com ela, soltar o cartão onde já estava deixa de ser movimento.'},
                    {nome: 'aposMover', tipo: '({cartaoId, linhaId, colunaKey, cartao}) =&gt; void', padrao: '—', desc: '—'}
                ]),
                nota('<code>obterCartoes</code> é <strong>novo</strong> no porte. O '
                    + '<a href="#/sk-planning-timeline">SkPlanningTimelineDragDrop</a> já tinha esse cuidado de não '
                    + 'tratar "soltar no mesmo lugar" como movimento; este não tinha, e gravava à toa.')
            ),

            secao('Notas de porte',
                p('Os handlers inline que chamavam <code>window.SkAgendaTecnicosCtrl</code> viraram delegação no '
                    + 'container — e, com eles, sumiu o <code>window.SkAgendaTecnicosCtrl &&</code> repetido em cada '
                    + 'atributo do markup, que existia só para a tela não quebrar enquanto o controller não existisse.'),
                p('<code>tagCor</code> e <code>statusCor</code> continuam inline porque são cor de <strong>dado</strong>, '
                    + 'vinda do registro, e não do tema — mas agora passam por <code>escapeAttr</code>: iam escapadas '
                    + 'como HTML dentro de <code>style="background:…"</code>, o que não protegia aspas.')
            )
        );
    },

    destruir() {
        if (this._agenda) {
            this._agenda.destruir();
            this._agenda = null;
        }
    }
};
