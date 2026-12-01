/**
 * main.js
 * ----------------------------------------------------------------------------
 * Casca do site, no padrao da documentacao do Bootstrap:
 *   - navegacao lateral por categoria (recolhivel, com icone) e busca;
 *   - cabecalho da pagina com "Ver no GitHub" (fonte da pagina) e, nos
 *     componentes, o link da referencia da API;
 *   - indice "Nesta pagina" a direita, montado dos h2/h3, com scrollspy
 *     (no celular vira um bloco recolhivel no topo da pagina);
 *   - "anterior / proxima" no rodape, na ordem da navegacao.
 *
 * Hash (`#/toast`) e nao History API de proposito: assim o `dist/` do site e
 * um punhado de arquivos estaticos que funcionam servidos de qualquer subpasta,
 * sem precisar de rewrite no servidor - inclusive de dentro do proprio addon.
 */
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
import './docs.css';
import {VERSION, iconSvg} from '@sk-tecnologia/dev-kit-ui';
import {PAGINAS, porId, agrupadas, emOrdem} from './registry.js';
import {h, botaoCopiar} from './ui.js';

const PAGINA_PADRAO = 'visao-geral';
const REPO = 'https://github.com/SK-Tecnologia/dev-kit-ui/blob/main/';
const CHAVE_RECOLHIDOS = 'dk-docs-nav-recolhidos';

const sidebar = document.getElementById('docSidebar');
const main = document.getElementById('conteudo');
const toc = document.getElementById('docToc');
const busca = document.getElementById('docBusca');
const burger = document.getElementById('docBurger');
const overlay = document.getElementById('docOverlay');

document.getElementById('docVersao').textContent = 'v' + VERSION;

/** Pagina atualmente montada — para chamar o destruir() dela ao sair. */
let atual = null;
/** Observer do scrollspy da pagina atual. */
let espiao = null;

/* ------------------------------------------------------------ navegação */

function lerRecolhidos() {
    try {
        return new Set(JSON.parse(localStorage.getItem(CHAVE_RECOLHIDOS) || '[]'));
    } catch (e) {
        return new Set();
    }
}

function gravarRecolhidos(set) {
    try {
        localStorage.setItem(CHAVE_RECOLHIDOS, JSON.stringify([...set]));
    } catch (e) {
        // Sem storage (aba privada, sandbox): so nao lembra entre visitas.
    }
}

const recolhidos = lerRecolhidos();

/**
 * Desenha a navegação, opcionalmente filtrada pelo termo de busca. Com busca,
 * toda categoria com resultado aparece aberta.
 * @param {string=} termo
 */
function desenharNav(termo) {
    const filtro = (termo || '').trim().toLowerCase();
    sidebar.innerHTML = '';

    let encontrou = false;

    agrupadas().forEach(({grupo, icone, paginas}) => {
        const visiveis = filtro
            ? paginas.filter((pg) =>
                pg.nome.toLowerCase().includes(filtro)
                || pg.resumo.toLowerCase().includes(filtro)
                || grupo.toLowerCase().includes(filtro))
            : paginas;

        if (!visiveis.length) {
            return;
        }
        encontrou = true;

        const aberto = filtro || !recolhidos.has(grupo);
        const lista = h('div.doc-nav-lista', {hidden: aberto ? null : ''});
        const botao = h('button.doc-nav-grupo', {
            type: 'button',
            'aria-expanded': String(!!aberto),
            html: (icone ? iconSvg(icone, {className: 'doc-nav-grupo-icone'}) : '')
                + '<span class="doc-nav-grupo-nome"></span>'
                + iconSvg('chevron-down', {className: 'doc-nav-grupo-seta'})
        });
        botao.querySelector('.doc-nav-grupo-nome').textContent = grupo;
        botao.addEventListener('click', () => {
            const abrir = botao.getAttribute('aria-expanded') !== 'true';
            botao.setAttribute('aria-expanded', String(abrir));
            lista.hidden = !abrir;
            if (abrir) {
                recolhidos.delete(grupo);
            } else {
                recolhidos.add(grupo);
            }
            gravarRecolhidos(recolhidos);
        });

        visiveis.forEach((pg) => {
            lista.appendChild(h('a.doc-nav-item', {
                href: '#/' + pg.id,
                title: pg.resumo,
                'data-id': pg.id
            }, h('span.doc-nav-item-nome', {texto: pg.nome})));
        });

        sidebar.appendChild(h('div.doc-nav-secao', botao, lista));
    });

    if (!encontrou) {
        sidebar.appendChild(h('p.doc-nav-vazio', {texto: 'Nada casa com "' + termo + '".'}));
    }

    marcarAtivo();
}

function marcarAtivo() {
    const id = idDoHash();
    sidebar.querySelectorAll('.doc-nav-item').forEach((a) => {
        if (a.getAttribute('data-id') === id) {
            a.setAttribute('aria-current', 'page');
            // A categoria da pagina atual nunca fica recolhida.
            const lista = a.closest('.doc-nav-lista');
            if (lista && lista.hidden) {
                lista.hidden = false;
                lista.previousElementSibling.setAttribute('aria-expanded', 'true');
            }
        } else {
            a.removeAttribute('aria-current');
        }
    });
}

/* ------------------------------------------------- cabeçalho e rodapé */

/** Arquivo-fonte da pagina no repositorio (o que o "Ver no GitHub" abre). */
function fonteDa(pagina) {
    return pagina.arquivo || 'examples/src/paginas/' + pagina.id + '.js';
}

/**
 * Completa o cabecalho que a pagina desenhou: categoria atual no eyebrow e a
 * linha de links (GitHub + referencia da API), como no Bootstrap.
 */
function completarCabecalho(artigo, pagina) {
    const eyebrow = artigo.querySelector('.doc-eyebrow');
    if (eyebrow) {
        eyebrow.textContent = pagina.grupo;
    }

    const links = h('div.doc-links',
        h('a.doc-link-github', {
            href: REPO + fonteDa(pagina),
            target: '_blank',
            rel: 'noopener',
            title: 'Ver e editar este arquivo no GitHub',
            html: iconSvg('code') + '<span>Ver no GitHub</span>'
        }),
        pagina.status === 'portado' ? h('a.doc-link-github', {
            href: REPO + 'docs/api/' + pagina.id + '.md',
            target: '_blank',
            rel: 'noopener',
            html: iconSvg('file-text') + '<span>Referência da API</span>'
        }) : null
    );

    const lead = artigo.querySelector('.doc-lead');
    const h1 = artigo.querySelector('.doc-h1');
    const ancora = lead || h1;
    if (ancora) {
        ancora.insertAdjacentElement('afterend', links);
    }
}

function rodapeAnteriorProxima(pagina) {
    const ordem = emOrdem();
    const i = ordem.findIndex((pg) => pg.id === pagina.id);
    const ant = i > 0 ? ordem[i - 1] : null;
    const prox = i >= 0 && i < ordem.length - 1 ? ordem[i + 1] : null;
    const card = (pg, rotulo, cls) => h('a.doc-pagnav-item' + cls, {href: '#/' + pg.id},
        h('span.doc-pagnav-rotulo', {texto: rotulo}),
        h('span.doc-pagnav-nome', {texto: pg.nome}));
    return h('nav.doc-pagnav', {'aria-label': 'Anterior e próxima'},
        ant ? card(ant, '← Anterior', '') : h('span'),
        prox ? card(prox, 'Próxima →', '.doc-pagnav-item--prox') : h('span'));
}

/* ------------------------------------------------------- nesta página */

function slug(texto) {
    return String(texto).toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'secao';
}

/**
 * Indice "Nesta pagina" a partir dos h2/h3 do artigo (ids criados quando
 * faltam). Desenha na coluna da direita e, para telas estreitas, num bloco
 * recolhivel logo abaixo do cabecalho.
 */
function montarIndice(artigo) {
    if (espiao) {
        espiao.disconnect();
        espiao = null;
    }
    toc.innerHTML = '';

    const usados = new Set();
    const titulos = [...artigo.querySelectorAll('h2, h3')].filter((t) => t.textContent.trim());
    titulos.forEach((t) => {
        if (!t.id) {
            let id = slug(t.textContent);
            let n = 2;
            while (usados.has(id) || document.getElementById(id)) {
                id = slug(t.textContent) + '-' + n++;
            }
            t.id = id;
        }
        usados.add(t.id);
    });

    if (titulos.length < 2) {
        toc.hidden = true;
        return;
    }
    toc.hidden = false;

    const lista = () => h('ul.doc-toc-lista', ...titulos.map((t) => h('li.doc-toc-li' + (t.tagName === 'H3' ? '.doc-toc-li--sub' : ''),
        h('a.doc-toc-link', {href: '#' + t.id, 'data-alvo': t.id, texto: t.textContent.trim()}))));

    toc.appendChild(h('p.doc-toc-titulo', {texto: 'Nesta página'}));
    toc.appendChild(lista());

    const mobile = h('details.doc-toc-mobile',
        h('summary', {texto: 'Nesta página'}),
        lista());
    const links = artigo.querySelector('.doc-links');
    (links || artigo.firstElementChild).insertAdjacentElement('afterend', mobile);

    // Rolagem pelo indice sem trocar a rota (o hash e do roteador).
    const rolar = (ev) => {
        const a = ev.target.closest('a[data-alvo]');
        if (!a) {
            return;
        }
        ev.preventDefault();
        const alvo = document.getElementById(a.getAttribute('data-alvo'));
        if (alvo) {
            window.scrollTo({top: alvo.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth'});
            mobile.open = false;
        }
    };
    toc.onclick = rolar;
    mobile.addEventListener('click', rolar);

    if (typeof IntersectionObserver === 'undefined') {
        return;
    }
    const marcar = (id) => {
        toc.querySelectorAll('.doc-toc-link').forEach((a) => {
            a.classList.toggle('doc-toc-link--ativo', a.getAttribute('data-alvo') === id);
        });
    };
    espiao = new IntersectionObserver((entradas) => {
        const visivel = entradas.filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visivel) {
            marcar(visivel.target.id);
        }
    }, {rootMargin: '-64px 0px -70% 0px'});
    titulos.forEach((t) => espiao.observe(t));
    marcar(titulos[0].id);
}

/* -------------------------------------------------------------- roteador */

function idDoHash() {
    const bruto = location.hash.replace(/^#\/?/, '').trim();
    return bruto || PAGINA_PADRAO;
}

function navegar() {
    // Link de ancora comum (#secao) dentro de markdown: nao e rota.
    if (location.hash && !location.hash.startsWith('#/')) {
        const alvo = document.getElementById(location.hash.slice(1));
        if (alvo) {
            alvo.scrollIntoView();
            return;
        }
    }

    const id = idDoHash();
    const pagina = porId(id);

    if (atual && typeof atual.destruir === 'function') {
        try {
            atual.destruir();
        } catch (e) {
            // Uma limpeza que falha nao pode impedir a navegacao.
            console.error('[docs] falha ao destruir', atual.id, e);
        }
    }
    atual = null;

    main.innerHTML = '';

    if (!pagina) {
        main.appendChild(h('article.doc-pagina',
            h('h1.doc-h1', {texto: 'Página não encontrada'}),
            h('p.doc-lead', {html: 'Nada responde por <code>#/' + id + '</code>. '
                + 'Veja o <a href="#/catalogo">catálogo completo</a>.'})
        ));
        toc.hidden = true;
        marcarAtivo();
        return;
    }

    try {
        const artigo = pagina.render();
        completarCabecalho(artigo, pagina);
        artigo.querySelectorAll('.doc-codigo').forEach(botaoCopiar);
        artigo.appendChild(rodapeAnteriorProxima(pagina));
        main.appendChild(artigo);
        montarIndice(artigo);
        atual = pagina;
    } catch (e) {
        console.error('[docs] falha ao renderizar', id, e);
        main.appendChild(h('article.doc-pagina',
            h('h1.doc-h1', {texto: 'Erro ao renderizar ' + pagina.nome}),
            h('pre.doc-saida', {texto: String(e && e.stack || e)})
        ));
        toc.hidden = true;
    }

    marcarAtivo();
    main.focus({preventScroll: true});
    window.scrollTo({top: 0});
    fecharNavMobile();

    document.title = pagina.nome + ' · dev-kit-ui';
}

/* ---------------------------------------------------------------- mobile */

function abrirNavMobile() {
    sidebar.classList.add('doc-sidebar--aberta');
    overlay.hidden = false;
}

function fecharNavMobile() {
    sidebar.classList.remove('doc-sidebar--aberta');
    overlay.hidden = true;
}

burger.addEventListener('click', () => {
    if (sidebar.classList.contains('doc-sidebar--aberta')) {
        fecharNavMobile();
    } else {
        abrirNavMobile();
    }
});
overlay.addEventListener('click', fecharNavMobile);

/* ----------------------------------------------------------------- busca */

busca.addEventListener('input', () => desenharNav(busca.value));

document.addEventListener('keydown', (ev) => {
    const emCampo = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
    if (ev.key === '/' && !emCampo) {
        ev.preventDefault();
        busca.focus();
        busca.select();
    }
    if (ev.key === 'Escape' && ev.target === busca) {
        busca.value = '';
        desenharNav('');
        busca.blur();
    }
});

/* ------------------------------------------------------------------ boot */

window.addEventListener('hashchange', navegar);

desenharNav('');
navegar();

// Diagnostico no console, para checar rapidamente se alguma pagina sumiu.
console.log('[dev-kit-ui docs] v' + VERSION + ' — ' + PAGINAS.length + ' páginas: '
    + PAGINAS.filter((p) => p.status === 'portado').length + ' componentes.');
