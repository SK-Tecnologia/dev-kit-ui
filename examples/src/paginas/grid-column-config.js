import {GridColumnConfig} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const COLUNAS = [
    {field: 'NUMERO', label: 'Número', order: 1, visible: true},
    {field: 'TITULO', label: 'Título', order: 2, visible: true},
    {field: 'SITUACAO', label: 'Situação', order: 3, visible: true},
    {field: 'RESPONSAVEL', label: 'Responsável', order: 4, visible: true},
    {field: 'ABERTURA', label: 'Data de abertura', visible: false},
    {field: 'PREVISTA', label: 'Data prevista', visible: false},
    {field: 'CUSTO', label: 'Custo total', visible: false},
    {field: 'OBS', label: 'Observação', visible: false},
    {field: 'ANEXO', label: 'Anexos', visible: false}
];

const clonar = () => COLUNAS.map((c) => ({...c}));

export default {
    id: 'grid-column-config',
    nome: 'GridColumnConfig',
    grupo: 'Listagem',
    status: 'portado',
    resumo: 'Modal "Configuração da grade" no padrão nativo Sankhya.',

    render() {
        const log = consoleEventos();
        const config = new GridColumnConfig();
        this._config = config;

        // Persiste entre aberturas, como faria uma tela de verdade.
        let colunasAtuais = clonar();

        const abrir = (extra) => config.open({
            subtitle: 'Ordens de Serviço',
            load: (done) => {
                log.log('load() → ' + colunasAtuais.filter((c) => c.visible).length + ' selecionadas');
                done({columns: colunasAtuais.map((c) => ({...c})), defaultColumns: clonar()});
            },
            save: (data, onSuccess) => {
                log.log('save(' + JSON.stringify(data.columns.filter((c) => c.visible).map((c) => c.field)) + ')');
                colunasAtuais = data.columns.map((d) => ({
                    ...COLUNAS.find((c) => c.field === d.field),
                    order: d.order,
                    visible: d.visible
                }));
                onSuccess();
            },
            onError: (msg) => log.log('onError("' + msg + '")'),
            onClose: () => log.log('onClose()'),
            ...extra
        });

        const btnAbrir = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'abrir configuração'});
        btnAbrir.addEventListener('click', () => abrir());

        const btnErro = h('button.doc-chip', {type: 'button', texto: 'salvar que falha'});
        btnErro.addEventListener('click', () => abrir({
            save: (data, onSuccess, onError) => setTimeout(() => onError('Timeout no servidor'), 400)
        }));

        const btnCarregando = h('button.doc-chip', {type: 'button', texto: 'carregando lento'});
        btnCarregando.addEventListener('click', () => abrir({
            load: (done) => setTimeout(() => done({columns: clonar(), defaultColumns: clonar()}), 1200)
        }));

        const btnErroCarga = h('button.doc-chip', {type: 'button', texto: 'erro ao carregar'});
        btnErroCarga.addEventListener('click', () => abrir({
            load: (done) => done(null, 'Sem permissão para configurar esta grade.')
        }));

        const btnCompartilhar = h('button.doc-chip', {type: 'button', texto: 'allowSharing'});
        btnCompartilhar.addEventListener('click', () => abrir({allowSharing: true}));

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Listagem',
                titulo: 'GridColumnConfig',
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
                    titulo: 'GridColumnConfig',
                    xadrez: true,
                    conteudo: h('div.doc-linha', btnAbrir),
                    acoes: [btnCarregando, btnErroCarga, btnErro, btnCompartilhar],
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {GridColumnConfig} from '@sk-tecnologia/dev-kit-ui';

const config = new GridColumnConfig();

config.open({
    subtitle: 'Ordens de Serviço',
    load: (done) => {
        done({
            columns: [{field: 'NUMERO', label: 'Número', order: 1, visible: true}],
            defaultColumns: COLUNAS_PADRAO,       // usado por "Restaurar padrão"
            showOnlySelected: false
        });
        // ou: done(null, 'Sem permissão')
    },
    save: (data, onSuccess, onError) => {
        // data = {columns: [{field, order, visible}], showOnlySelected}
        api.salvarColunas(data).then(onSuccess, () => onError('Falha ao salvar.'));
    },
    onError: (msg) => Toast.error('Configurar grade', msg)
});
`},
                        {rotulo: 'ligado à grade', codigo: `
// O caminho real: a engrenagem da grade abre este modal, e salvar
// re-monta a grade com a configuração nova.
new DataGrid({
    columns, rows,
    onConfigure: () => config.open({
        load: (done) => done({columns, defaultColumns}),
        save: (data, ok) => {
            columns = aplicar(data.columns);
            grade.options.columns = columns;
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
                p('<code>up</code> varre a lista do início para o fim e <code>down</code> do fim para o início. '
                    + 'Com várias linhas marcadas, varrer no sentido errado faria uma empurrar a outra e o bloco se '
                    + 'desmontaria — assim elas se movem juntas, como um bloco só.')
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new GridColumnConfig()', retorno: 'GridColumnConfig', desc: 'Uma instância pode ser reaberta quantas vezes for preciso.'},
                    {nome: 'config.open(options)', desc: 'Cria o overlay, mostra "Carregando..." e chama <code>load</code>.'},
                    {nome: 'config.close()', desc: 'Remove o overlay e dispara <code>onClose</code>.'},
                    {nome: 'config.destroy()', desc: 'Alias de <code>close()</code>.'},
                    {nome: 'config.isOpen()', retorno: 'boolean', desc: '—'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'load', tipo: '(done) =&gt; void', padrao: '—', obrigatorio: true, desc: 'Chame <code>done({columns, defaultColumns, showOnlySelected})</code>, ou <code>done(null, "erro")</code>. Assíncrono é suportado — o modal mostra "Carregando..." até lá.'},
                    {nome: 'save', tipo: '(data, onSuccess, onError) =&gt; void', padrao: '—', desc: '<code>data = {columns: [{field, order, visible}], showOnlySelected}</code>. O modal fecha no <code>onSuccess</code>; no <code>onError</code> reabilita o botão.'},
                    {nome: 'title', tipo: 'string', padrao: "'Configuração da grade'", desc: 'Título do modal.'},
                    {nome: 'subtitle', tipo: 'string', padrao: '—', desc: 'Subtítulo, abaixo do título.'},
                    {nome: 'onError', tipo: '(mensagem) =&gt; void', padrao: '—', desc: 'Como o host mostra a falha de salvar.'},
                    {nome: 'allowSharing', tipo: 'boolean', padrao: 'false', desc: 'Habilita o checkbox de compartilhamento.'},
                    {nome: 'onClose', tipo: '() =&gt; void', padrao: '—', desc: '—'}
                ]),
                sub('Formato de coluna'),
                tabelaApi([
                    {nome: 'field', tipo: 'string', padrao: '—', obrigatorio: true, desc: 'Identidade da coluna.'},
                    {nome: 'label', tipo: 'string', padrao: 'field', desc: 'Texto exibido na lista.'},
                    {nome: 'order', tipo: 'number', padrao: '0', desc: 'Base 1; só vale entre as visíveis.'},
                    {nome: 'visible', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> coloca a coluna em "disponíveis".'}
                ])
            ),

            secao('O checkbox desabilitado',
                nota('"Mostrar apenas as colunas selecionadas para os demais usuários" vem <strong>desabilitado</strong>, '
                    + 'com tooltip explicando o motivo: a configuração de colunas é client-side (<code>localStorage</code>, '
                    + 'por navegador e não por usuário), então o checkbox não teria efeito real nenhum. '
                    + 'É ser honesto sobre o que falta em vez de fingir que funciona — quando houver backend de '
                    + 'preferência por usuário, passe <code>allowSharing: true</code>.')
            ),

            secao('Notas de porte',
                p('Os eventos passaram a ser delegados no overlay, ligados uma vez. Na origem, cada '
                    + '<code>_renderListaX()</code> percorria os itens e dava <strong>seis</strong> '
                    + '<code>addEventListener</code> em cada um — e as listas são re-renderizadas a cada clique de '
                    + 'seleção, a cada tecla de busca e a cada movimentação.'),
                p('Os glifos de mover e reordenar eram os <strong>caracteres</strong> <code>» › ‹ « ⇈ ↑ ↓ ⇊</code> no meio '
                    + 'do HTML. Viraram ícones do <a href="#/icones">registry</a>: caractere solto como glifo depende da '
                    + 'fonte do sistema e, em Windows com fonte antiga, saía como retângulo vazio.'),
                nota('<code>window.Toast</code> no erro de salvar virou <code>options.onError</code>: uma biblioteca não '
                    + 'pode decidir <em>como</em> o host mostra erro. Quem quiser o toast passa '
                    + '<code>onError: (msg) =&gt; Toast.error(…)</code>.')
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
