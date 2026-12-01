import {Toast} from '@sk-tecnologia/dev-kit-ui';
import {h, p, nota, secao, sub, badge, cabecalho, demo, codigo, lista} from '../ui.js';

/**
 * Grupos de token na mesma ordem do tokens.css, para a pagina ser lida lado a
 * lado com o arquivo.
 */
const GRUPOS = [
    ['Marca', ['--dk-brand', '--dk-brand-hover', '--dk-brand-light', '--dk-brand-dark', '--dk-brand-gray', '--dk-accent']],
    ['Superfícies', ['--dk-bg', '--dk-surface', '--dk-border', '--dk-border-soft']],
    ['Texto', ['--dk-text', '--dk-text-muted', '--dk-text-faint']],
    ['Estados', ['--dk-danger', '--dk-danger-hover', '--dk-danger-bg', '--dk-warning', '--dk-warning-bg', '--dk-info', '--dk-info-bg', '--dk-success']]
];

const NAO_COR = [
    ['Sombras', ['--dk-shadow-soft', '--dk-shadow-glow', '--dk-shadow-pop']],
    ['Raios', ['--dk-radius-sm', '--dk-radius', '--dk-radius-lg', '--dk-radius-xl']],
    ['Métricas de formulário', ['--dk-campo-h', '--dk-campo-w', '--dk-label-col', '--dk-lookup-cod-w']],
    ['Tipografia', ['--dk-font-sans', '--dk-font-display']],
    ['Empilhamento', ['--dk-z-dropdown', '--dk-z-tooltip', '--dk-z-modal', '--dk-z-toast']]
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

        // Palco: trocar --dk-brand em :root e ver os componentes (e a propria
        // casca da documentacao) reagirem. E a prova de que nenhum componente
        // usa cor literal.
        const corInput = h('input.doc-controle-campo', {type: 'color', value: '#22c55e'});
        const btnRestaurar = h('button.doc-chip', {type: 'button', texto: '↻ restaurar'});

        const aplicar = (hex) => {
            document.documentElement.style.setProperty('--dk-brand', hex);
            document.documentElement.style.setProperty('--dk-brand-hover', escurecer(hex, 0.18));
            document.documentElement.style.setProperty('--dk-brand-light', clarear(hex, 0.84));
            relerTodos();
        };
        const restaurar = () => {
            ['--dk-brand', '--dk-brand-hover', '--dk-brand-light']
                .forEach((n) => document.documentElement.style.removeProperty(n));
            corInput.value = '#22c55e';
            relerTodos();
        };
        this._restaurar = restaurar;

        corInput.addEventListener('input', () => aplicar(corInput.value));
        btnRestaurar.addEventListener('click', restaurar);

        const btnToast = h('button.doc-btn.doc-btn--primario', {type: 'button', texto: 'disparar um toast'});
        btnToast.addEventListener('click', () => Toast.success('Tema aplicado', 'O componente leu o token novo.'));

        const palco = h('div',
            h('div.doc-linha',
                h('label.doc-controle',
                    h('span.doc-controle-rotulo', {texto: '--dk-brand'}),
                    corInput
                ),
                btnToast,
                h('button.doc-btn', {type: 'button', texto: 'botão secundário'})
            ),
            h('p', {style: 'margin:14px 0 0;font-size:12.5px;color:var(--dk-text-muted)',
                html: 'A casca desta documentação também usa os tokens — por isso ela muda junto. '
                    + 'Nenhum componente da biblioteca usa cor literal.'})
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Fundação',
                titulo: 'Tokens CSS',
                lead: '<code>src/styles/tokens.css</code> é a fonte única. Todo token é sobrescrevível pelo host: basta redeclarar em '
                    + '<code>:root</code> — ou em qualquer ancestral — depois de importar o <code>dev-kit-ui.css</code>.',
                badges: [
                    badge('--dk-*', 'info'),
                    badge('fallback para --mms-*'),
                    badge('nenhuma cor literal nos componentes', 'ok')
                ]
            }),

            secao('Troque ao vivo',
                p('Mude a cor de marca e veja os componentes reagirem sem recompilar nada.'),
                demo({titulo: 'sobrescrita de token em :root', conteudo: palco, acoes: [btnRestaurar],
                    codigo: `
/* No app React — uma vez, depois de importar o CSS da lib: */
@import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

:root {
    --dk-brand: #0ea5e9;
    --dk-brand-hover: #0284c7;
    --dk-brand-light: #e0f2fe;
}

/* Escopo local também funciona — o token é herdado: */
.painel-critico {
    --dk-brand: var(--dk-danger);
}
`})
            ),

            secao('Compatibilidade com o addon',
                p('Cada token tem fallback para o <code>--mms-*</code> equivalente:'),
                codigo(`--dk-brand: var(--mms-brand, #22c55e);`),
                p('Com isso, uma tela do addon que já define <code>--mms-brand</code> continua mandando na cor durante a migração, '
                    + 'sem alteração nenhuma. Na origem, os mesmos <code>--mms-*</code> estavam <strong>duplicados no topo dos 7 CSS de tela</strong>.'),
                nota('<strong>Divergência herdada, ainda não resolvida.</strong> O valor real em uso nos <code>--mms-brand</code> das telas é '
                    + '<code>#22c55e</code>, mas a skill <code>mms-design-system</code> do addon documenta <code>#00e277</code> como cor de marca. '
                    + 'Os dois estão expostos (<code>--dk-brand</code> e <code>--dk-accent</code>) até alguém decidir qual é a marca — '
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
                    '<code>--dk-z-dropdown: 10000</code> — lista do <a href="#/custom-select">CustomSelect</a>, popup do <a href="#/date-picker">DatePicker</a>.',
                    '<code>--dk-z-tooltip: 10001</code> — <a href="#/tooltip">Tooltip</a>, logo acima dos dropdowns.',
                    '<code>--dk-z-modal: 10020</code> — overlay do <a href="#/confirm-dialog">ConfirmDialog</a>.',
                    '<code>--dk-z-toast: 10050</code> — <a href="#/toast">Toast</a>, acima de tudo: é o que confirma a ação que fechou o modal.'
                ])
            ),

            secao('Classes de chassi',
                p('<code>src/styles/base.css</code> traz <code>.dk-form-input</code>, <code>.dk-form-label</code>, '
                    + '<code>.dk-custom-scrollbar</code> e <code>.dk-checkbox-custom</code>, com os nomes antigos mantidos como alias.'),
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
