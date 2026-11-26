import {SkGridColumnConfig} from '@sk-ui/core';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const COLUNAS = [
    {codCampo: 'NUMERO', label: 'Número', ordem: 1, visivel: true},
    {codCampo: 'TITULO', label: 'Título', ordem: 2, visivel: true},
    {codCampo: 'SITUACAO', label: 'Situação', ordem: 3, visivel: true},
    {codCampo: 'RESPONSAVEL', label: 'Responsável', ordem: 4, visivel: true},
    {codCampo: 'ABERTURA', label: 'Data de abertura', visivel: false},
    {codCampo: 'PREVISTA', label: 'Data prevista', visivel: false},
    {codCampo: 'CUSTO', label: 'Custo total', visivel: false},
    {codCampo: 'OBS', label: 'Observação', visivel: false},
    {codCampo: 'ANEXO', label: 'Anexos', visivel: false}
];

const clonar = () => COLUNAS.map((c) => ({...c}));

export default {
    id: 'sk-grid-column-config',
    nome: 'SkGridColumnConfig',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Modal "Configuração da grade" no padrão nativo Sankhya.',

    render() {
        const log = consoleEventos();
        const config = new SkGridColumnConfig();
        this._config = config;

        // Persiste entre aberturas, como faria uma tela de verdade.
        let colunasAtuais = clonar();

        const abrir = (extra) => config.open({
            titulo: 'Ordens de Serviço',
            carregar: (onDone) => {
                log.log('carregar() → ' + colunasAtuais.filter((c) => c.visivel).length + ' selecionadas');
                onDone({colunas: colunasAtuais.map((c) => ({...c})), colunasPadrao: clonar()});
            },
            salvar: (dados, onSucesso) => {
                log.log('salvar(' + JSON.stringify(dados.colunas.filter((c) => c.visivel).map((c) => c.codCampo)) + ')');
                colunasAtuais = dados.colunas.map((d) => ({
                    ...COLUNAS.find((c) => c.codCampo === d.codCampo),
                    ordem: d.ordem,
                    visivel: d.visivel
                }));
                onSucesso();
            },
            onErro: (msg) => log.log('onErro("' + msg + '")'),
            onFechar: () => log.log('onFechar()'),
            ...extra
        });

        const btnAbrir = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'abrir configuração'});
        btnAbrir.addEventListener('click', () => abrir());

        const btnErro = h('button.doc-chip', {type: 'button', texto: 'salvar que falha'});
        btnErro.addEventListener('click', () => abrir({
            salvar: (dados, onSucesso, onErro) => setTimeout(() => onErro('Timeout no servidor'), 400)
        }));

        const btnCarregando = h('button.doc-chip', {type: 'button', texto: 'carregando lento'});
        btnCarregando.addEventListener('click', () => abrir({
            carregar: (onDone) => setTimeout(() => onDone({colunas: clonar(), colunasPadrao: clonar()}), 1200)
        }));

        const btnErroCarga = h('button.doc-chip', {type: 'button', texto: 'erro ao carregar'});
        btnErroCarga.addEventListener('click', () => abrir({
            carregar: (onDone) => onDone(null, 'Sem permissão para configurar esta grade.')
        }));

        const btnCompartilhar = h('button.doc-chip', {type: 'button', texto: 'permitirCompartilhar'});
        btnCompartilhar.addEventListener('click', () => abrir({permitirCompartilhar: true}));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'SkGridColumnConfig',
                lead: 'Duas listas lado a lado, botões <strong>» › ‹ «</strong> para mover entre elas e '
                    + '<strong>⇈ ↑ ↓ ⇊</strong> para reordenar as selecionadas — replicando o diálogo nativo do ERP, '
                    + 'que o usuário já conhece.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('53 testes unitários', 'ok'),
                    badge('drag and drop'),
                    badge('675 + 404 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Mova colunas com os botões, com duplo clique ou arrastando. Reordene as selecionadas. '
                    + 'Salve e reabra: o estado persiste nesta página.'),
                demo({
                    titulo: 'SkGridColumnConfig',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnAbrir),
                    acoes: [btnCarregando, btnErroCarga, btnErro, btnCompartilhar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {SkGridColumnConfig} from '@sk-ui/core';

const config = new SkGridColumnConfig();

config.open({
    titulo: 'Ordens de Serviço',
    carregar: (onDone) => {
        onDone({
            colunas: [{codCampo: 'NUMERO', label: 'Número', ordem: 1, visivel: true}],
            colunasPadrao: COLUNAS_PADRAO,       // usado por "Restaurar padrão"
            mostrarSomenteSelecionadas: false
        });
        // ou: onDone(null, 'Sem permissão')
    },
    salvar: (dados, onSucesso, onErro) => {
        // dados = {colunas: [{codCampo, ordem, visivel}], mostrarSomenteSelecionadas}
        api.salvarColunas(dados).then(onSucesso, () => onErro('Falha ao salvar.'));
    },
    onErro: (msg) => SkToast.error('Configurar grade', msg)
});
`},
                        {rotulo: 'ligado à grade', codigo: `
// O caminho real: a engrenagem da grade abre este modal, e salvar
// re-monta a grade com a configuração nova.
new SkDataGrid({
    colunas, linhas,
    onConfigurar: () => config.open({
        carregar: (onDone) => onDone({colunas, colunasPadrao}),
        salvar: (dados, ok) => {
            colunas = aplicar(dados.colunas);
            grade.options.colunas = colunas;
            grade.mount(el);
            ok();
        }
    })
});
`}
                    ]
                })
            ),

            secao('Como mover e reordenar',
                lista([
                    '<strong>Clique</strong> num item alterna a seleção; dá para marcar vários.',
                    '<strong>Duplo clique</strong> move aquele item só, sem passar pelos botões.',
                    '<strong>» e «</strong> movem <em>todas</em> — respeitando o filtro de busca ativo.',
                    '<strong>Arrastar</strong> entre as listas move; arrastar <em>sobre um item</em> das selecionadas reordena, com indicador de antes/depois.',
                    'Quem entra nas selecionadas vai para o <strong>fim</strong> da lista, na ordem em que foi pedido.'
                ]),
                nota('As <strong>disponíveis</strong> saem em ordem alfabética — não há ordem a respeitar ali. As '
                    + '<strong>selecionadas</strong> saem na ordem configurada, que é a que a grade vai usar.'),
                sub('Seleção múltipla ao reordenar'),
                p('<code>subir</code> varre a lista do início para o fim e <code>descer</code> do fim para o início. '
                    + 'Com várias linhas marcadas, varrer no sentido errado faria uma empurrar a outra e o bloco se '
                    + 'desmontaria — assim elas se movem juntas, como um bloco só.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new SkGridColumnConfig()', retorno: 'SkGridColumnConfig', desc: 'Uma instância pode ser reaberta quantas vezes for preciso.'},
                    {nome: 'config.open(options)', desc: 'Cria o overlay, mostra "Carregando..." e chama <code>carregar</code>.'},
                    {nome: 'config.close()', desc: 'Remove o overlay e dispara <code>onFechar</code>.'},
                    {nome: 'config.destruir()', desc: 'Alias de <code>close()</code>.'},
                    {nome: 'config.estaAberto()', retorno: 'boolean', desc: '—'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'carregar', tipo: '(onDone) =&gt; void', padrao: '—', obrigatorio: true, desc: 'Chame <code>onDone({colunas, colunasPadrao, mostrarSomenteSelecionadas})</code>, ou <code>onDone(null, "erro")</code>. Assíncrono é suportado — o modal mostra "Carregando..." até lá.'},
                    {nome: 'salvar', tipo: '(dados, onSucesso, onErro) =&gt; void', padrao: '—', desc: 'O modal fecha no <code>onSucesso</code>; no <code>onErro</code> reabilita o botão.'},
                    {nome: 'titulo', tipo: 'string', padrao: '—', desc: 'Subtítulo, abaixo de "Configuração da grade".'},
                    {nome: 'onErro', tipo: '(mensagem) =&gt; void', padrao: '—', desc: 'Como o host mostra a falha de salvar.'},
                    {nome: 'permitirCompartilhar', tipo: 'boolean', padrao: 'false', desc: 'Habilita o checkbox de compartilhamento.'},
                    {nome: 'onFechar', tipo: '() =&gt; void', padrao: '—', desc: '—'}
                ]),
                sub('Formato de coluna'),
                tabelaApi([
                    {nome: 'codCampo', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Identidade da coluna.'},
                    {nome: 'label', tipo: 'string', padrao: 'codCampo', desc: 'Texto exibido na lista.'},
                    {nome: 'ordem', tipo: 'number', padrao: '0', desc: 'Base 1; só vale entre as visíveis.'},
                    {nome: 'visivel', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> coloca a coluna em "disponíveis".'}
                ])
            ),

            secao('O checkbox desabilitado',
                nota('"Mostrar apenas as colunas selecionadas para os demais usuários" vem <strong>desabilitado</strong>, '
                    + 'com tooltip explicando o motivo: a configuração de colunas é client-side (<code>localStorage</code>, '
                    + 'por navegador e não por usuário), então o checkbox não teria efeito real nenhum. '
                    + 'É ser honesto sobre o que falta em vez de fingir que funciona — quando houver backend de '
                    + 'preferência por usuário, passe <code>permitirCompartilhar: true</code>.')
            ),

            secao('Notas de porte',
                p('Os eventos passaram a ser delegados no overlay, ligados uma vez. Na origem, cada '
                    + '<code>_renderListaX()</code> percorria os itens e dava <strong>seis</strong> '
                    + '<code>addEventListener</code> em cada um — e as listas são re-renderizadas a cada clique de '
                    + 'seleção, a cada tecla de busca e a cada movimentação.'),
                p('Os glifos de mover e reordenar eram os <strong>caracteres</strong> <code>» › ‹ « ⇈ ↑ ↓ ⇊</code> no meio '
                    + 'do HTML. Viraram ícones do <a href="#/icones">registry</a>: caractere solto como glifo depende da '
                    + 'fonte do sistema e, em Windows com fonte antiga, saía como retângulo vazio.'),
                nota('<code>window.SkToast</code> no erro de salvar virou <code>options.onErro</code>: uma biblioteca não '
                    + 'pode decidir <em>como</em> o host mostra erro. Quem quiser o toast passa '
                    + '<code>onErro: (msg) =&gt; SkToast.error(…)</code>.')
            )
        );
    },

    destruir() {
        if (this._config) {
            this._config.close();
            this._config = null;
        }
    }
};
