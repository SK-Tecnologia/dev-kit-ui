/**
 * markdown.js - renderizador minimo de Markdown para as paginas de guia do
 * site (docs/GUIA-TELAS.md, docs/api/*.md). Cobre o que a documentacao usa:
 * titulos, paragrafos, listas (inclusive checklist e aninhadas por recuo),
 * tabelas, blocos de codigo, citacao, regua e inline (codigo, negrito,
 * italico, links). Todo texto e escapado antes; nada de HTML cru do .md.
 *
 * Links relativos: `api/x.md` / `docs/api/x.md` viram `#/x` quando existe
 * pagina com esse id (resolverPagina); `GUIA-TELAS.md` vira `#/guia-telas`;
 * o resto aponta para o arquivo no GitHub.
 */

const REPO = 'https://github.com/SK-Tecnologia/dev-kit-ui/blob/main/';

function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** id de ancora estavel a partir do texto do titulo. */
export function slug(texto) {
    return String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function link(href, resolverPagina) {
    if (/^(https?:|mailto:|#)/.test(href)) {
        return href;
    }
    const limpo = href.replace(/^\.\//, '').replace(/^\.\.\//, '');
    const api = /^(?:docs\/)?api\/([a-z0-9-]+)\.md(#.*)?$/.exec(limpo) || /^([a-z0-9-]+)\.md(#.*)?$/.exec(limpo);
    if (api && resolverPagina && resolverPagina(api[1])) {
        return '#/' + api[1];
    }
    if (/GUIA-TELAS\.md(#.*)?$/.test(limpo)) {
        return '#/guia-telas';
    }
    if (/BACKEND-SANKHYA\.md(#.*)?$/.test(limpo)) {
        return '#/backend-sankhya';
    }
    if (limpo === 'backend-sankhya') {
        return REPO.replace('/blob/', '/tree/') + limpo;
    }
    const caminho = /^(docs|packages|examples|tools|claude-plugin|backend-sankhya)\//.test(limpo) ? limpo
        : (/^[A-Za-z0-9_-]+\.md$/.test(limpo) && !/^(README|AGENTS|CLAUDE)\.md$/.test(limpo) ? 'docs/' + limpo : limpo);
    return REPO + caminho;
}

function inline(texto, resolverPagina) {
    const partes = [];
    // protege `codigo` antes de escapar/formatar
    let t = String(texto).replace(/`([^`]+)`/g, (m, c) => {
        partes.push('<code>' + esc(c) + '</code>');
        return '\u0000' + (partes.length - 1) + '\u0000';
    });
    t = esc(t);
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => {
        const destino = link(href.replace(/&amp;/g, '&'), resolverPagina);
        const externo = /^https?:/.test(destino);
        return '<a href="' + esc(destino) + '"' + (externo ? ' target="_blank" rel="noopener"' : '') + '>' + txt + '</a>';
    });
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return t.replace(/\u0000(\d+)\u0000/g, (m, i) => partes[Number(i)]);
}

function celulas(linha) {
    return linha.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

/**
 * @param {string} md
 * @param {{resolverPagina?: (id: string) => boolean, pularTitulo?: boolean}=} opts
 * @returns {{html: string, titulos: {nivel: number, texto: string, id: string}[], titulo: string|null}}
 */
export function renderMarkdown(md, opts) {
    const o = opts || {};
    const linhas = String(md).replace(/\r\n/g, '\n').split('\n');
    const out = [];
    const titulos = [];
    let titulo = null;
    let i = 0;
    const r = (t) => inline(t, o.resolverPagina);

    while (i < linhas.length) {
        const l = linhas[i];

        if (/^```/.test(l)) {
            const lang = l.slice(3).trim();
            const corpo = [];
            i++;
            while (i < linhas.length && !/^```/.test(linhas[i])) {
                corpo.push(linhas[i]);
                i++;
            }
            i++;
            out.push('<div class="doc-codigo"' + (lang ? ' data-lang="' + esc(lang) + '"' : '') + '><pre><code>'
                + esc(corpo.join('\n')) + '</code></pre></div>');
            continue;
        }
        const h = /^(#{1,4})\s+(.*)$/.exec(l);
        if (h) {
            const nivel = h[1].length;
            const texto = h[2].trim();
            i++;
            if (nivel === 1 && titulo == null) {
                titulo = texto;
                if (o.pularTitulo) {
                    continue;
                }
            }
            const id = slug(texto);
            titulos.push({nivel, texto, id});
            const tag = 'h' + Math.min(nivel + 1, 5);
            out.push('<' + tag + ' id="' + id + '" class="doc-md-h' + nivel + '">' + r(texto) + '</' + tag + '>');
            continue;
        }
        if (/^---+\s*$/.test(l)) {
            out.push('<hr class="doc-md-hr">');
            i++;
            continue;
        }
        if (/^\s*\|/.test(l) && i + 1 < linhas.length && /^\s*\|?\s*:?-{3,}/.test(linhas[i + 1])) {
            const cab = celulas(l);
            i += 2;
            const corpo = [];
            while (i < linhas.length && /^\s*\|/.test(linhas[i])) {
                corpo.push(celulas(linhas[i]));
                i++;
            }
            out.push('<div class="doc-tabela-wrap"><table class="doc-tabela"><thead><tr>'
                + cab.map((c) => '<th>' + r(c) + '</th>').join('') + '</tr></thead><tbody>'
                + corpo.map((row) => '<tr>' + row.map((c) => '<td>' + r(c) + '</td>').join('') + '</tr>').join('')
                + '</tbody></table></div>');
            continue;
        }
        if (/^>\s?/.test(l)) {
            const bloco = [];
            while (i < linhas.length && /^>\s?/.test(linhas[i])) {
                bloco.push(linhas[i].replace(/^>\s?/, ''));
                i++;
            }
            out.push('<div class="doc-nota doc-md-nota">' + r(bloco.join(' ')) + '</div>');
            continue;
        }
        if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
            const itens = [];
            while (i < linhas.length && (/^\s*([-*]|\d+\.)\s+/.test(linhas[i]) || (/^\s{2,}\S/.test(linhas[i]) && itens.length))) {
                const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(linhas[i]);
                if (m) {
                    itens.push({recuo: m[1].length, ordenada: /\d/.test(m[2]), texto: m[3]});
                } else {
                    itens[itens.length - 1].texto += ' ' + linhas[i].trim();
                }
                i++;
            }
            out.push(lista(itens, r));
            continue;
        }
        if (!l.trim()) {
            i++;
            continue;
        }
        const par = [];
        while (i < linhas.length && linhas[i].trim() && !/^(#{1,4}\s|```|>|\s*\||\s*([-*]|\d+\.)\s|---+\s*$)/.test(linhas[i])) {
            par.push(linhas[i].trim());
            i++;
        }
        out.push('<p class="doc-prosa">' + r(par.join(' ')) + '</p>');
    }
    return {html: out.join('\n'), titulos, titulo};
}

function lista(itens, r) {
    let html = '';
    const pilha = [];
    itens.forEach((it) => {
        while (pilha.length && it.recuo < pilha[pilha.length - 1].recuo) {
            html += '</li></' + pilha.pop().tag + '>';
        }
        const topo = pilha[pilha.length - 1];
        if (!topo || it.recuo > topo.recuo) {
            const tag = it.ordenada ? 'ol' : 'ul';
            pilha.push({recuo: it.recuo, tag});
            html += '<' + tag + ' class="doc-lista">';
        } else {
            html += '</li>';
        }
        const chk = /^\[( |x)\]\s+(.*)$/i.exec(it.texto);
        html += chk
            ? '<li class="doc-md-check"><span class="doc-md-box' + (chk[1].trim() ? ' doc-md-box--ok' : '') + '"></span>' + r(chk[2])
            : '<li>' + r(it.texto);
    });
    while (pilha.length) {
        html += '</li></' + pilha.pop().tag + '>';
    }
    return html;
}
