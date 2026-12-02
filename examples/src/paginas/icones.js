import {ICONS, iconSvg, Toast} from '@sk-tecnologia/dev-kit-ui';
import {h, p, nota, secao, sub, badge, cabecalho, demo, codigo, tabelaMetodos, lista} from '../ui.js';

/** Aliases de nome Ionicons aceitos pelo registry — espelha o ALIAS do core. */
const ALIASES = [
    ['chevron-back', 'chevron-left'], ['chevron-forward', 'chevron-right'],
    ['chevron-down-outline', 'chevron-down'], ['close', 'x'], ['close-outline', 'x'],
    ['checkmark', 'check'], ['checkmark-outline', 'check'], ['search-outline', 'search'],
    ['calendar-outline', 'calendar'], ['time', 'clock'], ['time-outline', 'clock'],
    ['information-circle-outline', 'info'], ['warning-outline', 'alert-triangle'],
    ['alert-circle-outline', 'alert-circle'], ['add-outline', 'plus'],
    ['trash-outline', 'trash-2'], ['settings-outline', 'settings'],
    ['ellipsis-vertical', 'more-vertical'], ['print-outline', 'printer'],
    ['download-outline', 'download'], ['funnel-outline', 'filter'],
    ['document-text-outline', 'file-text'], ['list-outline', 'clipboard-list'],
    ['people', 'users'], ['people-outline', 'users'], ['locate-outline', 'locate'],
    ['star-outline', 'star'], ['layers-outline', 'layers'], ['id-card-outline', 'id-card'],
    ['construct', 'wrench'], ['construct-outline', 'wrench'], ['chatbox', 'message-square'],
    ['chatbox-outline', 'message-square'], ['chatbox-ellipses-outline', 'message-square-more'],
    ['cash', 'banknote'], ['cash-outline', 'banknote'], ['grid-outline', 'grid'], ['layout-grid', 'grid']
];

export default {
    id: 'icones',
    nome: 'Ícones',
    grupo: 'Fundação',
    status: 'doc',
    resumo: 'Registry de SVG inline — sem CDN, sem Lucide, sem Ionicons.',

    render() {
        const nomes = Object.keys(ICONS).sort();

        const grade = h('div.doc-icones', ...nomes.map((nome) => {
            const btn = h('button.doc-icone', {type: 'button', title: 'copiar nome'},
                h('span', {html: iconSvg(nome)}),
                h('span.doc-icone-nome', {texto: nome})
            );
            btn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(nome);
                    Toast.success('Copiado', "iconSvg('" + nome + "')");
                } catch (e) {
                    Toast.info('Nome do ícone', nome);
                }
            });
            return btn;
        }));

        const tamanhos = h('div.doc-linha', {style: 'align-items:center;gap:18px'},
            ...['16px', '20px', '24px', '32px', '48px'].map((t) => h('span', {
                style: 'display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--dk-brand)',
                html: iconSvg('settings', {size: t})
                    + '<small style="color:var(--dk-text-faint);font-size:11px">' + t + '</small>'
            }))
        );

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Fundação',
                titulo: 'Ícones',
                lead: 'Os glifos são strings SVG embutidas no bundle. Funciona offline, sob CSP restritiva, e sem o flash de '
                    + 'ícone vazio enquanto o CDN não respondeu.',
                badges: [
                    badge(nomes.length + ' ícones', 'ok'),
                    badge(ALIASES.length + ' aliases Ionicons'),
                    badge('24×24 · stroke 2 · currentColor', 'info'),
                    badge('traçado do Lucide')
                ]
            }),

            secao('A amarra que isso resolve',
                p('A origem carregava <strong>três</strong> coisas por CDN em runtime: <code>cdn.tailwindcss.com</code> (injetado por JS), '
                    + '<code>unpkg.com/lucide@latest</code> e os dois scripts do Ionicons. Os componentes misturavam '
                    + '<code>&lt;i data-lucide&gt;</code> com <code>&lt;ion-icon name&gt;</code>.'),
                nota('<code>lucide@latest</code> significa que um release de terceiro pode mudar o visual do produto sem aviso. '
                    + 'Numa biblioteca isso é inviável — por isso o registry inline.', {tipo: 'aviso'})
            ),

            secao('Catálogo',
                p('Clique num ícone para copiar o nome.'),
                demo({titulo: 'ICONS — ' + nomes.length + ' glifos', conteudo: grade, codigo: `
import {iconSvg, ICONS} from '@sk-tecnologia/dev-kit-ui';

// String pronta para concatenar em innerHTML:
el.innerHTML = iconSvg('calendar');
el.innerHTML = iconSvg('settings', {className: 'minha-classe', size: '18px'});

// Ícone desconhecido devolve '' — nunca quebra o render de quem chamou.
iconSvg('nao-existe');   // → ''

Object.keys(ICONS);   // os nomes disponíveis
`})
            ),

            secao('Ícones de nível (árvore)',
                p('Os SVGs do antigo catálogo <code>NivelIcones</code> do addon (ícone por nível da árvore de ativos) '
                    + 'entraram no registro <strong>exatamente como eram</strong>: sólidos (Font Awesome Free solid, CC BY 4.0), '
                    + 'cada um no seu viewBox, com a classe <code>dk-icon--solid</code> (<code>fill: currentColor</code>, sem traço). '
                    + 'A tradução do código gravado no ERP fica no pacote Sankhya.'),
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'glifo'}),
                            h('th', {texto: 'nome na lib'}),
                            h('th', {texto: 'código gravado (MMS_TRDNIV.ICONE)'}),
                            h('th', {texto: 'uso'})
                        )),
                        h('tbody', ...[
                            ['level-factory', 'factory', 'Fábrica / indústria'],
                            ['level-list', 'list', 'Área / lista'],
                            ['level-cube', 'cube', 'Cubo / centro'],
                            ['level-construct', 'construct', 'Chave / sistema'],
                            ['level-settings', 'settings', 'Engrenagem / equipamento']
                        ].map(([nome, codigo, uso]) => h('tr',
                            h('td', {html: iconSvg(nome, {size: 20})}),
                            h('td.doc-tabela-nome', {texto: nome}),
                            h('td', h('code', {texto: codigo})),
                            h('td', {texto: uso})
                        )))
                    )
                ),
                codigo(`
import {mapLevelIcon} from '@sk-tecnologia/dev-kit-ui-sankhya';

// Código gravado (atual ou legado: 'fa-gear', 'cube-outline'...) -> 'level-*'.
const nodes = linhas.map((l) => ({...l, icon: mapLevelIcon(l.ICONE)}));
tree.render(structure.buildTree(nodes));

// A classe para SVG sólido do host (mesmo visual dos level-*):
// <svg class="dk-icon dk-icon--solid" viewBox="0 0 512 512"><path d="..."/></svg>
`)
            ),

            secao('Tamanho e cor',
                p('O SVG usa <code>currentColor</code>: a cor vem do <code>color</code> do elemento pai. '
                    + 'O tamanho padrão vem da classe <code>.dk-icon</code> e pode ser sobrescrito por <code>opts.size</code>.'),
                demo({titulo: 'opts.size', conteudo: tamanhos, codigo: `
iconSvg('settings', {size: '32px'})
iconSvg('settings', {size: 32})       // número vira px

/* Cor: herdada do pai, via currentColor */
.meu-botao { color: var(--dk-brand); }
`})
            ),

            secao('Estender sem fork',
                p('<code>registerIcon()</code> deixa o consumidor acrescentar glifos próprios — o que evita o pedido de '
                    + '"adiciona esse ícone na lib" virar um release.'),
                codigo(`
import {registerIcon, iconSvg} from '@sk-tecnologia/dev-kit-ui';

// Conteúdo INTERNO do <svg> (paths, circles…), em viewBox 0 0 24 24:
registerIcon('turbina',
    '<circle cx="12" cy="12" r="3"/><path d="M12 9V2"/><path d="m15 14 6 3"/><path d="m9 14-6 3"/>');

iconSvg('turbina');   // já disponível em qualquer componente que use o registry
`),
                nota('Use <code>stroke-width: 2</code>, <code>viewBox="0 0 24 24"</code> e nenhum <code>fill</code>/<code>stroke</code> literal, '
                    + 'para o glifo novo acompanhar o traçado e a cor dos demais.')
            ),

            secao('API',
                tabelaMetodos([
                    {nome: "iconSvg(nome, opts?)", retorno: 'string', desc: 'SVG como string. <code>opts.className</code> acrescenta classes (a <code>.dk-icon</code> vem sempre); <code>opts.size</code> fixa largura e altura inline.'},
                    {nome: 'ICONS', retorno: 'Record&lt;string, string&gt;', desc: 'Mapa nome → conteúdo interno do <code>&lt;svg&gt;</code>.'},
                    {nome: 'registerIcon(nome, conteudoSvg, opts?)', desc: 'Registra ou substitui um glifo. Com <code>{viewBox}</code> ele é sólido (classe <code>dk-icon--solid</code>).'},
                    {nome: 'renderIcons(raiz?)', desc: 'Troca, dentro da raiz, todo elemento marcado com <code>data-dk-icon="nome"</code> pelo SVG. Também converte markup legado (<code>data-lucide</code>, <code>&lt;ion-icon&gt;</code>).'}
                ]),
                nota('<code>renderIcons()</code> existe <strong>para a migração</strong>, não para código novo: ela é o equivalente ao '
                    + '<code>lucide.createIcons()</code> que os componentes chamavam depois de cada <code>innerHTML</code>. '
                    + 'Em código novo, chame <code>iconSvg()</code> direto.', {tipo: 'aviso'})
            ),

            secao('Aliases aceitos',
                p('Os nomes Ionicons que os componentes do addon ainda passam continuam resolvendo, para o markup antigo não quebrar:'),
                h('div.doc-tabela-wrap',
                    h('table.doc-tabela',
                        h('thead', h('tr',
                            h('th', {texto: 'nome legado'}),
                            h('th', {texto: 'resolve para'}),
                            h('th', {texto: ''})
                        )),
                        h('tbody', ...ALIASES.map(([de, para]) => h('tr',
                            h('td.doc-tabela-nome', {texto: de}),
                            h('td.doc-tabela-tipo', {texto: para}),
                            h('td', {html: iconSvg(para), style: 'color:var(--dk-text-muted)'})
                        )))
                    )
                )
            )
        );
    }
};
