import {LinkedTabs} from '@sk-tecnologia/dev-kit-ui';
import {h, p, secao, badge, cabecalho, demo, consoleEventos, controles, lista} from '../ui.js';

const pecas = [{id: 1, peca: 'Rolamento 6205', qtd: 2}, {id: 2, peca: 'Correia A42', qtd: 1}];
let seq = 3;
const atraso = (v) => new Promise((r) => setTimeout(() => r(v), 300));

export default {
    id: 'linked-tabs',
    nome: 'LinkedTabs',
    grupo: 'Telas',
    status: 'portado',
    resumo: 'Abas de vínculo com contador, carga sob demanda e CRUD (grade ↔ formulário) por aba.',

    render() {
        const log = consoleEventos();
        const alvo = h('div');
        const abas = new LinkedTabs({
            context: {id: 42},
            tabs: [
                {id: 'pecas', title: 'Peças instaladas', icon: 'layers',
                    fields: [{field: 'peca', label: 'Peça', required: true}, {field: 'qtd', label: 'Quantidade', type: 'decimal'}],
                    load: () => atraso(pecas.slice()),
                    save: (row, {isNew}) => {
                        if (isNew) {
                            pecas.push({...row, id: seq++});
                        } else {
                            Object.assign(pecas.find((x) => x.id === row.id), row);
                        }
                        return atraso(null);
                    },
                    remove: (rows) => {
                        rows.forEach((r) => pecas.splice(pecas.findIndex((x) => x.id === r.id), 1));
                        return atraso(null);
                    }},
                {id: 'medicoes', title: 'Medições', icon: 'clock', fields: [{field: 'quando', label: 'Quando'}], load: () => atraso([])},
                {id: 'falha', title: 'Planos', icon: 'calendar', load: () => Promise.reject(new Error('o servidor respondeu 500'))}
            ],
            onConfigure: () => log.log('onConfigure() — abra o FieldLayoutEditor (o CrudScreen já faz isso)'),
            onTabChange: (id) => log.log('onTabChange("' + id + '")'),
            onCountChange: (id, n) => log.log('onCountChange("' + id + '", ' + n + ')'),
            onError: (m) => log.log('onError: ' + m),
            onSuccess: (m) => log.log('onSuccess: ' + m)
        });
        const knobs = controles([{chave: 'display', rotulo: 'display', tipo: 'lista', valor: 'tabs', opcoes: ['tabs', 'cards']}], (v) => {
            abas.options.display = v.display;
            abas.mount(alvo);
        });
        queueMicrotask(() => abas.mount(alvo));
        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Telas', titulo: 'LinkedTabs',
                lead: 'As abas de vínculo do cadastro ("Recursos do Ativo", "Apontamentos"...): cada aba carrega quando é aberta, '
                    + 'mostra o contador e, com <code>save</code>, vira um CRUD completo com a mesma faixa de ações da tela.',
                badges: [badge('novo', 'ok'), badge('genérico', 'ok')]
            }),
            secao('Demonstração',
                p('Peças tem CRUD (incluir, duplo clique para editar, excluir); Planos mostra o estado de erro. Troque <code>display</code> para ver o modo em cards.'),
                demo({titulo: 'LinkedTabs', conteudo: alvo, controles: knobs.el, log: log.el})
            ),
            secao('Regras',
                lista([
                    'A aba é somente leitura sem <code>save</code> (só Atualizar e a engrenagem).',
                    '<code>validate(row)</code> e os campos <code>required</code> barram o salvar.',
                    '<code>render(el, ctx)</code> desenha um corpo próprio (galeria de arquivos etc.); <code>ctx.setCount(n)</code> atualiza o contador.',
                    '<code>setContext(registro)</code> zera e recarrega as abas abertas — o CrudScreen chama isso a cada registro aberto.'
                ])
            )
        );
    }
};
