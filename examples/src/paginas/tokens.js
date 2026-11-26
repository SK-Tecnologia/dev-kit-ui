import {SkToast} from '@sk-ui/core';
import {h, p, nota, secao, sub, badge, cabecalho, demo, codigo, lista} from '../ui.js';

/**
 * Grupos de token na mesma ordem do tokens.css, para a pagina ser lida lado a
 * lado com o arquivo.
 */
const GRUPOS = [
    ['Marca', ['--sk-brand', '--sk-brand-hover', '--sk-brand-light', '--sk-brand-dark', '--sk-brand-gray', '--sk-accent']],
    ['Superfícies', ['--sk-bg', '--sk-surface', '--sk-border', '--sk-border-soft']],
    ['Texto', ['--sk-text', '--sk-text-muted', '--sk-text-faint']],
    ['Estados', ['--sk-danger', '--sk-danger-hover', '--sk-danger-bg', '--sk-warning', '--sk-warning-bg', '--sk-info', '--sk-info-bg', '--sk-success']]
];

const NAO_COR = [
    ['Sombras', ['--sk-shadow-soft', '--sk-shadow-glow', '--sk-shadow-pop']],
    ['Raios', ['--sk-radius-sm', '--sk-radius', '--sk-radius-lg', '--sk-radius-xl']],
    ['Métricas de formulário', ['--sk-campo-h', '--sk-campo-w', '--sk-label-col', '--sk-lookup-cod-w']],
    ['Tipografia', ['--sk-font-sans', '--sk-font-display']],
    ['Empilhamento', ['--sk-z-dropdown', '--sk-z-tooltip', '--sk-z-modal', '--sk-z-toast']]
];

function lerToken(nome) {
    return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
}

export default {
    id: 'tokens',
    nome: 'Tokens',
    grupo: 'Fundação',
    status: 'doc',
    resumo: 'A fonte única das cores, raios, métricas e z-index da biblioteca.',

    render() {
        /** Swatches cujo texto de valor precisa ser relido quando o token muda. */
        const atualizaveis = [];
        const relerTodos = () => atualizaveis.forEach(([nome, el]) => {
            el.textContent = lerToken(nome) || '—';
        });

        const grupos = GRUPOS.map(([titulo, nomes]) => h('div',
            sub(titulo),
            h('div.doc-grid', ...nomes.map((nome) => {
                const valor = h('span.doc-swatch-valor', {texto: lerToken(nome) || '—'});
                const amostra = h('span.doc-swatch-cor', {style: 'background:var(' + nome + ')'});
                atualizaveis.push([nome, valor]);
                return h('div.doc-swatch', amostra,
                    h('span.doc-swatch-info',
                        h('span.doc-swatch-nome', {texto: nome}),
                        valor
                    )
                );
            }))
        ));

        // Palco: trocar --sk-brand em :root e ver os componentes (e a propria
        // casca da documentacao) reagirem. E a prova de que nenhum componente
        // usa cor literal.
        const corInput = h('input.doc-controle-campo', {type: 'color', value: '#22c55e'});
        const btnRestaurar = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});

        const aplicar = (hex) => {
            document.documentElement.style.setProperty('--sk-brand', hex);
            document.documentElement.style.setProperty('--sk-brand-hover', escurecer(hex, 0.18));
            document.documentElement.style.setProperty('--sk-brand-light', clarear(hex, 0.84));
            relerTodos();
        };
        const restaurar = () => {
            ['--sk-brand', '--sk-brand-hover', '--sk-brand-light']
                .forEach((n) => document.documentElement.style.removeProperty(n));
            corInput.value = '#22c55e';
            relerTodos();
        };
        this._restaurar = restaurar;

        corInput.addEventListener('input', () => aplicar(corInput.value));
        btnRestaurar.addEventListener('click', restaurar);

        const btnToast = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'disparar um toast'});
        btnToast.addEventListener('click', () => SkToast.success('Tema aplicado', 'O componente leu o token novo.'));

        const palco = h('div',
            h('div.doc-linha',
                h('label.doc-controle',
                    h('span.doc-controle-rotulo', {texto: '--sk-brand'}),
                    corInput
                ),
                btnToast,
                h('button.doc-btn', {type: 'button', texto: 'botão secundário'})
            ),
            h('p', {style: 'margin:14px 0 0;font-size:12.5px;color:var(--sk-text-muted)',
                html: 'A casca desta documentação também usa os tokens — por isso ela muda junto. '
                    + 'Nenhum componente da biblioteca usa cor literal.'})
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Fundação',
                titulo: 'Tokens CSS',
                lead: '<code>src/styles/tokens.css</code> é a fonte única. Todo token é sobrescrevível pelo host: basta redeclarar em '
                    + '<code>:root</code> — ou em qualquer ancestral — depois de importar o <code>sk-ui.css</code>.',
                badges: [
                    badge('--sk-*', 'info'),
                    badge('fallback para --mms-*'),
                    badge('nenhuma cor literal nos componentes', 'ok')
                ]
            }),

            secao('Troque ao vivo',
                p('Mude a cor de marca e veja os componentes reagirem sem recompilar nada.'),
                demo({titulo: 'sobrescrita de token em :root', conteudo: palco, acoes: [btnRestaurar],
                    codigo: `
/* No app React — uma vez, depois de importar o CSS da lib: */
@import '@sk-ui/core/sk-ui.css';

:root {
    --sk-brand: #0ea5e9;
    --sk-brand-hover: #0284c7;
    --sk-brand-light: #e0f2fe;
}

/* Escopo local também funciona — o token é herdado: */
.painel-critico {
    --sk-brand: var(--sk-danger);
}
`})
            ),

            secao('Compatibilidade com o addon',
                p('Cada token tem fallback para o <code>--mms-*</code> equivalente:'),
                codigo(`--sk-brand: var(--mms-brand, #22c55e);`),
                p('Com isso, uma tela do addon que já define <code>--mms-brand</code> continua mandando na cor durante a migração, '
                    + 'sem alteração nenhuma. Na origem, os mesmos <code>--mms-*</code> estavam <strong>duplicados no topo dos 7 CSS de tela</strong>.'),
                nota('<strong>Divergência herdada, ainda não resolvida.</strong> O valor real em uso nos <code>--mms-brand</code> das telas é '
                    + '<code>#22c55e</code>, mas a skill <code>mms-design-system</code> do addon documenta <code>#00e277</code> como cor de marca. '
                    + 'Os dois estão expostos (<code>--sk-brand</code> e <code>--sk-accent</code>) até alguém decidir qual é a marca — '
                    + 'é decisão de design, não de engenharia.', {tipo: 'aviso'})
            ),

            secao('Cores', ...grupos),

            secao('Demais tokens',
                ...NAO_COR.map(([titulo, nomes]) => h('div',
                    sub(titulo),
                    h('div.doc-tabela-wrap',
                        h('table.doc-tabela',
                            h('thead', h('tr', h('th', {texto: 'token'}), h('th', {texto: 'valor computado'}))),
                            h('tbody', ...nomes.map((nome) => h('tr',
                                h('td.doc-tabela-nome', {texto: nome}),
                                h('td.doc-tabela-padrao', {texto: lerToken(nome) || '—'})
                            )))
                        )
                    )
                ))
            ),

            secao('Z-index em um lugar só',
                p('Na origem esses números estavam espalhados por arquivo. Centralizados, dá para auditar as sobreposições de uma vez '
                    + '— e o host pode deslocar a faixa inteira se precisar conviver com o z-index de outro app.'),
                lista([
                    '<code>--sk-z-dropdown: 10000</code> — lista do <a href="#/sk-custom-select">SkCustomSelect</a>, popup do <a href="#/sk-date-picker">SkDatePicker</a>.',
                    '<code>--sk-z-tooltip: 10001</code> — <a href="#/sk-tooltip">SkTooltip</a>, logo acima dos dropdowns.',
                    '<code>--sk-z-modal: 10020</code> — overlay do <a href="#/sk-confirm-dialog">SkConfirmDialog</a>.',
                    '<code>--sk-z-toast: 10050</code> — <a href="#/sk-toast">SkToast</a>, acima de tudo: é o que confirma a ação que fechou o modal.'
                ])
            ),

            secao('Classes de chassi',
                p('<code>src/styles/base.css</code> traz <code>.sk-form-input</code>, <code>.sk-form-label</code>, '
                    + '<code>.sk-custom-scrollbar</code> e <code>.sk-checkbox-custom</code>, com os nomes antigos mantidos como alias.'),
                nota('A origem usava essas classes <em>dentro</em> dos componentes mas as definia no CSS de cada <strong>tela</strong>. '
                    + 'Um componente que só fica certo se a tela trouxer o CSS dele não é reusável — por isso elas vêm junto no pacote.')
            )
        );
    },

    destruir() {
        if (this._restaurar) {
            this._restaurar();
        }
    }
};

/* --- helpers de cor, só para a demo de troca de marca ------------------- */

function hexParaRgb(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbParaHex([r, g, b]) {
    return '#' + [r, g, b].map((c) => Math.max(0, Math.min(255, Math.round(c)))
        .toString(16).padStart(2, '0')).join('');
}

function escurecer(hex, fator) {
    return rgbParaHex(hexParaRgb(hex).map((c) => c * (1 - fator)));
}

function clarear(hex, fator) {
    return rgbParaHex(hexParaRgb(hex).map((c) => c + (255 - c) * fator));
}
