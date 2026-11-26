import {ICONES, icone, SkToast} from '@sk-ui/core';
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
    ['document-text-outline', 'file-text'], ['list-outline', 'clipboard-list']
];

export default {
    id: 'icones',
    nome: 'Ícones',
    grupo: 'Fundação',
    status: 'doc',
    resumo: 'Registry de SVG inline — sem CDN, sem Lucide, sem Ionicons.',

    render() {
        const nomes = Object.keys(ICONES).sort();

        const grade = h('div.doc-icones', ...nomes.map((nome) => {
            const btn = h('button.doc-icone', {type: 'button', title: 'copiar nome'},
                h('span', {html: icone(nome)}),
                h('span.doc-icone-nome', {texto: nome})
            );
            btn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(nome);
                    SkToast.success('Copiado', "icone('" + nome + "')");
                } catch (e) {
                    SkToast.info('Nome do ícone', nome);
                }
            });
            return btn;
        }));

        const tamanhos = h('div.doc-linha', {style: 'align-items:center;gap:18px'},
            ...['16px', '20px', '24px', '32px', '48px'].map((t) => h('span', {
                style: 'display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--sk-brand)',
                html: icone('settings', {tamanho: t})
                    + '<small style="color:var(--sk-text-faint);font-size:11px">' + t + '</small>'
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
                demo({titulo: 'ICONES — ' + nomes.length + ' glifos', conteudo: grade, codigo: `
import {icone, ICONES} from '@sk-ui/core';

// String pronta para concatenar em innerHTML:
el.innerHTML = icone('calendar');
el.innerHTML = icone('settings', {classe: 'minha-classe', tamanho: '18px'});

// Ícone desconhecido devolve '' — nunca quebra o render de quem chamou.
icone('nao-existe');   // → ''

Object.keys(ICONES);   // os nomes disponíveis
`})
            ),

            secao('Tamanho e cor',
                p('O SVG usa <code>currentColor</code>: a cor vem do <code>color</code> do elemento pai. '
                    + 'O tamanho padrão vem da classe <code>.sk-icon</code> e pode ser sobrescrito por <code>opts.tamanho</code>.'),
                demo({titulo: 'opts.tamanho', conteudo: tamanhos, codigo: `
icone('settings', {tamanho: '32px'})
icone('settings', {tamanho: 32})       // número vira px

/* Cor: herdada do pai, via currentColor */
.meu-botao { color: var(--sk-brand); }
`})
            ),

            secao('Estender sem fork',
                p('<code>registrarIcone()</code> deixa o consumidor acrescentar glifos próprios — o que evita o pedido de '
                    + '"adiciona esse ícone na lib" virar um release.'),
                codigo(`
import {registrarIcone, icone} from '@sk-ui/core';

// Conteúdo INTERNO do <svg> (paths, circles…), em viewBox 0 0 24 24:
registrarIcone('turbina',
    '<circle cx="12" cy="12" r="3"/><path d="M12 9V2"/><path d="m15 14 6 3"/><path d="m9 14-6 3"/>');

icone('turbina');   // já disponível em qualquer componente que use o registry
`),
                nota('Use <code>stroke-width: 2</code>, <code>viewBox="0 0 24 24"</code> e nenhum <code>fill</code>/<code>stroke</code> literal, '
                    + 'para o glifo novo acompanhar o traçado e a cor dos demais.')
            ),

            secao('API',
                tabelaMetodos([
                    {nome: "icone(nome, opts?)", retorno: 'string', desc: 'SVG como string. <code>opts.classe</code> acrescenta classes (a <code>.sk-icon</code> vem sempre); <code>opts.tamanho</code> fixa largura e altura inline.'},
                    {nome: 'ICONES', retorno: 'Record&lt;string, string&gt;', desc: 'Mapa nome → conteúdo interno do <code>&lt;svg&gt;</code>.'},
                    {nome: 'registrarIcone(nome, conteudoSvg)', desc: 'Registra ou substitui um glifo.'},
                    {nome: 'renderizarIcones(raiz?)', desc: 'Troca, dentro da raiz, todo elemento marcado com <code>data-sk-icon="nome"</code> pelo SVG. Também converte markup legado (<code>data-lucide</code>, <code>&lt;ion-icon&gt;</code>).'}
                ]),
                nota('<code>renderizarIcones()</code> existe <strong>para a migração</strong>, não para código novo: ela é o equivalente ao '
                    + '<code>lucide.createIcons()</code> que os componentes chamavam depois de cada <code>innerHTML</code>. '
                    + 'Em código novo, chame <code>icone()</code> direto.', {tipo: 'aviso'})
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
                            h('td', {html: icone(para), style: 'color:var(--sk-text-muted)'})
                        )))
                    )
                )
            )
        );
    }
};
