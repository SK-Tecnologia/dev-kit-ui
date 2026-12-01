/**
 * Paginas de guia lidas direto dos .md de docs/ (uma fonte so para o
 * repositorio, o site, o llms-full.txt e a skill do Claude). O Vite embute o
 * texto no build (`?raw`).
 */
import guiaTelas from '../../../docs/GUIA-TELAS.md?raw';
import fieldSchema from '../../../docs/api/field-schema.md?raw';
import sankhyaAdapters from '../../../docs/api/sankhya-adapters.md?raw';
import backendSankhya from '../../../docs/BACKEND-SANKHYA.md?raw';
import {h, badge, cabecalho} from '../ui.js';
import {renderMarkdown} from '../markdown.js';

/** Ids das paginas do site (preenchido pelo registry) para resolver links entre .md. */
export const estado = {paginas: []};

function paginaMarkdown(cfg) {
    return {
        id: cfg.id,
        nome: cfg.nome,
        grupo: cfg.grupo,
        status: cfg.status || 'doc',
        resumo: cfg.resumo,

        arquivo: cfg.arquivo,

        render() {
            const md = renderMarkdown(cfg.fonte, {
                pularTitulo: true,
                resolverPagina: (id) => estado.paginas.some((pg) => pg.id === id)
            });
            // O indice "Nesta pagina" e montado pela casca (main.js) a partir
            // dos h2/h3, igual nas paginas de componente.
            const conteudo = h('div.doc-md', {html: md.html});
            return h('article.doc-pagina.doc-pagina--md',
                cabecalho({
                    grupo: cfg.grupo,
                    titulo: cfg.titulo || md.titulo || cfg.nome,
                    lead: cfg.lead,
                    badges: (cfg.badges || []).map((b) => badge(b[0], b[1])).concat([
                        badge('fonte: ' + cfg.arquivo)
                    ])
                }),
                conteudo
            );
        }
    };
}

export const guiaTelasPagina = paginaMarkdown({
    id: 'guia-telas',
    nome: 'Guia de telas',
    grupo: 'Começar',
    resumo: 'Passo a passo de uma tela de cadastro com o CrudScreen: front, campos dinâmicos, preferências e o backend Java do Sankhya.',
    titulo: 'Guia: tela de cadastro com o CrudScreen',
    lead: 'Do XML do dicionário e do Java até a tela: como montamos listagem, cadastro, abas de vínculo, campos dinâmicos e '
        + 'preferências por usuário com a <code>@sk-tecnologia/dev-kit-ui</code>.',
    badges: [['guia', 'ok']],
    arquivo: 'docs/GUIA-TELAS.md',
    fonte: guiaTelas
});

export const camposDinamicosPagina = paginaMarkdown({
    id: 'field-schema',
    nome: 'Campos dinâmicos',
    grupo: 'Telas',
    resumo: 'mergeSchemaLayout, toLayoutOverrides, validateRequired e createLocalStore: esquema do servidor × layout salvo.',
    titulo: 'Campos dinâmicos (field-schema)',
    lead: 'Junta o <strong>esquema</strong> que vem do servidor (o que os campos são) com o <strong>layout salvo</strong> '
        + '(como o usuário quer ver), mais o store das configurações e a validação de obrigatórios.',
    badges: [['novo', 'ok']],
    arquivo: 'docs/api/field-schema.md',
    fonte: fieldSchema
});

export const adaptadoresSankhyaPagina = paginaMarkdown({
    id: 'sankhya-adapters',
    nome: 'Adaptadores Sankhya',
    grupo: 'Telas',
    resumo: '@sk-tecnologia/dev-kit-ui-sankhya: formato do ERP → componentes, chamadas serializadas e preferências no servidor.',
    titulo: 'Adaptadores Sankhya (dev-kit-ui-sankhya)',
    lead: 'Pacote <code>@sk-tecnologia/dev-kit-ui-sankhya</code> (<code>window.DevKitUISankhya</code>): converte o dicionário, '
        + 'as abas de vínculo e as pesquisas do Sankhya para os componentes, enfileira as chamadas ao <code>ServiceProxy</code> '
        + 'e guarda as preferências no servidor.',
    badges: [['novo', 'ok']],
    arquivo: 'docs/api/sankhya-adapters.md',
    fonte: sankhyaAdapters
});

export const backendSankhyaPagina = paginaMarkdown({
    id: 'backend-sankhya',
    nome: 'Backend Sankhya',
    grupo: 'Sankhya',
    resumo: 'MTL_TELACONFIG e o jar do motor de telas: o que usamos, por que MTL_TELA* saiu e como instalar.',
    titulo: 'Backend Sankhya: MTL_TELACONFIG e motor de telas',
    lead: 'As duas peças de backend das telas: a tabela <code>MTL_TELACONFIG</code> (preferências e configuração em JSON) e o '
        + '<code>sankhya-motor-telas-lib</code> (dicionário, CRUD por Jape e botões nativos). Os arquivos estão em '
        + '<code>backend-sankhya/</code>.',
    badges: [['backend', 'info']],
    arquivo: 'docs/BACKEND-SANKHYA.md',
    fonte: backendSankhya
});
