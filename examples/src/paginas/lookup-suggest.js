import {LookupSuggest, iconSvg} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, secao, sub, badge, cabecalho, demo,
    consoleEventos, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const EMPRESAS = [
    {code: 1, description: 'EMPRESA PADRAO'},
    {code: 2, description: 'DISTRIBUIDORA HOMOLOGACAO'},
    {code: 3, description: 'Empório Central Ltda'},
    {code: 4, description: 'Indústria Metalúrgica Sul'},
    {code: 5, description: 'Comércio de Peças <Norte>'},
    {code: 10, description: 'Transportadora Expressa'},
    {code: 11, description: 'Óleo & Lubrificantes SA'}
];

/** Simula o endpoint `pesquisar`: 250 ms de latência, filtro por código ou descrição. */
function buscarNoServidor(termo, limite, log) {
    log.log('search("' + termo + '", {limit: ' + limite + '}) → consultando…');
    return new Promise((resolve) => setTimeout(() => {
        const t = termo.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const achados = EMPRESAS.filter((e) => String(e.code) === t
            || e.description.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t));
        log.log('← ' + achados.length + ' itens');
        resolve(achados.slice(0, limite));
    }, 250));
}

export default {
    id: 'lookup-suggest',
    nome: 'LookupSuggest',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Autocomplete de campo de pesquisa: lista abaixo do campo, do tamanho dele, com o termo destacado.',

    render() {
        const log = consoleEventos();

        const codigoEl = h('input.dk-form-input', {type: 'text', placeholder: 'Cód'});
        const descEl = h('input.dk-form-input.dk-dynamic-fields-lookup-description', {
            type: 'text', placeholder: 'Digite para pesquisar…'
        });
        descEl.style.flex = '1';
        const lupa = h('button.dk-dynamic-fields-lookup-btn', {type: 'button', 'aria-label': 'Pesquisar'});
        lupa.innerHTML = iconSvg('search');

        const campo = h('div', {style: 'max-width: 600px'},
            h('label.dk-form-label', {texto: 'Empresa'}),
            h('div.dk-dynamic-fields-lookup',
                h('div.dk-dynamic-fields-lookup-code', lupa, codigoEl),
                descEl
            )
        );

        const sugestao = new LookupSuggest({
            search: (termo, {limit}) => buscarNoServidor(termo, limit, log),
            onSelect: (item) => {
                codigoEl.value = item.code;
                log.log('→ onSelect(' + JSON.stringify(item) + ')');
            }
        });
        sugestao.connect(descEl);
        this._sugestao = sugestao;

        // Apagar a descrição limpa o código: não fica código órfão.
        descEl.addEventListener('input', () => {
            if (!descEl.value) {
                codigoEl.value = '';
            }
        });

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'LookupSuggest',
                lead: 'Enquanto o usuário digita, abre logo abaixo do campo uma lista do mesmo tamanho, com o termo '
                    + 'destacado. Usa a mesma <code>search</code> da lupa: não precisa de endpoint novo.',
                badges: [badge('novo na 0.3.0', 'info'), badge('controller', 'info'), badge('popover no body')]
            }),

            secao('Demonstração',
                p('Digite <code>em</code>, <code>oleo</code> (sem acento) ou um código. Setas navegam, '
                    + '<strong>Enter</strong> ou <strong>Tab</strong> escolhem, <strong>Escape</strong> fecha.'),
                demo({
                    titulo: 'LookupSuggest',
                    conteudo: campo,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {LookupSuggest} from '@sk-tecnologia/dev-kit-ui';

const sugestao = new LookupSuggest({
    // mesma search da lupa: lista ou {items}, direto ou em Promise
    search: (term, {limit}) => api.pesquisarCampo('TGFCAB', 'CODEMP', term, limit),
    onSelect: (item) => { codigo.value = item.code; }   // a descrição vai sozinha para o input
});
sugestao.connect(document.getElementById('empresaDescricao'));
// ...
sugestao.destroy();
`},
                        {rotulo: 'react', codigo: `
import {useRef} from 'react';
import {useLookupSuggest} from '@sk-tecnologia/dev-kit-ui-react';

function CampoEmpresa({onChange}) {
    const ref = useRef(null);
    useLookupSuggest(ref, {
        search: (term, {limit}) => api.buscarEmpresas(term, limit),
        onSelect: (item) => onChange(item)
    });
    return <input ref={ref} className="dk-form-input" placeholder="Empresa" />;
}
`},
                        {rotulo: 'addon (CDN)', codigo: `
<script>
    var sugestao = new LookupSuggest({
        search: function (termo) {
            return api.pesquisarCampo(tabela, 'CODEMP', termo).then(DevKitUISankhya.toSearchItems);
        },
        onSelect: function (item) { document.getElementById('codEmp').value = item.code; }
    });
    sugestao.connect(document.getElementById('descEmp'));
</script>
`}
                    ]
                })
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new LookupSuggest(options)', retorno: 'LookupSuggest', desc: 'Cria o controller. Nada vai para o DOM até a primeira busca.'},
                    {nome: 's.connect(input)', retorno: 'this', desc: 'Liga ao input (idempotente; outro input solta o anterior).'},
                    {nome: 's.open(term?)', retorno: 'Promise', desc: 'Pesquisa já (sem debounce) e abre a lista.'},
                    {nome: 's.select(index)', desc: 'Escolhe o item da lista visível.'},
                    {nome: 's.close()', desc: 'Fecha e descarta buscas em andamento.'},
                    {nome: 's.isOpen()', retorno: 'boolean', desc: 'Se a lista está aberta.'},
                    {nome: 's.disconnect() / s.destroy()', desc: 'Solta o input e devolve os atributos originais.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'search', tipo: '(term, {isCurrent, limit, context}) =&gt; items | {items} | Promise', padrao: '—', desc: 'Obrigatória. Só a resposta mais recente é desenhada.'},
                    {nome: 'onSelect', tipo: '(item, {context, input}) =&gt; void', padrao: '—', desc: 'Escolha por Enter, Tab ou clique.'},
                    {nome: 'onError', tipo: '(message) =&gt; void', padrao: '—', desc: 'Falha da <code>search</code> (a lista também mostra a mensagem).'},
                    {nome: 'minChars', tipo: 'number', padrao: '1', desc: 'Mínimo de caracteres para pesquisar.'},
                    {nome: 'debounceMs', tipo: 'number', padrao: '250', desc: 'Espera depois da última tecla.'},
                    {nome: 'limit', tipo: 'number', padrao: '10', desc: 'Itens mostrados (vai para a <code>search</code>).'},
                    {nome: 'formatItem', tipo: '(item) =&gt; string', padrao: "'code - description'", desc: 'Texto da linha; o destaque vale sobre ele.'},
                    {nome: 'inputValue', tipo: '((item) =&gt; string) | null', padrao: 'description', desc: 'O que vai para o input na escolha; <code>null</code> não mexe.'},
                    {nome: 'highlight', tipo: 'boolean', padrao: 'true', desc: 'Destacar o termo.'},
                    {nome: 'context', tipo: 'any', padrao: 'null', desc: 'Volta na <code>search</code> e no <code>onSelect</code>.'},
                    {nome: 'emptyText / loadingText / errorText', tipo: 'string', padrao: '—', desc: 'Textos da lista.'}
                ])
            ),

            secao('Comportamento',
                lista([
                    'A lista é <code>position: fixed</code> no <code>body</code>: funciona dentro de modal e de área com <code>overflow: hidden</code>, e reposiciona no scroll.',
                    'Abre para cima quando falta espaço embaixo.',
                    'O destaque ignora maiúsculas e acentos, e o texto é escapado pedaço a pedaço (nada do servidor vira HTML).',
                    'Digitar de novo desmarca o item ativo: um Enter antes da resposta nova não escolhe item do termo antigo.',
                    'Escape só é consumido quando havia lista: um modal em volta fecha no Escape seguinte.'
                ])
            )
        );
    },

    destruir() {
        if (this._sugestao) {
            this._sugestao.destroy();
            this._sugestao = null;
        }
    }
};
