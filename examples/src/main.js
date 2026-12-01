/**
 * main.js
 * ----------------------------------------------------------------------------
 * Casca do site: navegacao lateral, busca e roteador por hash.
 *
 * Hash (`#/toast`) e nao History API de proposito: assim o `dist/` do site e
 * um punhado de arquivos estaticos que funcionam servidos de qualquer subpasta,
 * sem precisar de rewrite no servidor - inclusive de dentro do proprio addon.
 */
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
import './docs.css';
import {VERSION} from '@sk-tecnologia/dev-kit-ui';
import {PAGINAS, porId, agrupadas} from './registry.js';
import {h, badge} from './ui.js';

const PAGINA_PADRAO = 'visao-geral';

const sidebar = document.getElementById('docSidebar');
const main = document.getElementById('conteudo');
const busca = document.getElementById('docBusca');
const burger = document.getElementById('docBurger');
const overlay = document.getElementById('docOverlay');

document.getElementById('docVersao').textContent = 'v' + VERSION;

/** Pagina atualmente montada — para chamar o destruir() dela ao sair. */
let atual = null;

/* ------------------------------------------------------------ navegação */

const SELO = {
    pendente: () => badge('⏳', 'pendente'),
    morto: () => badge('✗', 'neutro')
};

/**
 * Desenha a navegação, opcionalmente filtrada pelo termo de busca.
 * @param {string=} termo
 */
function desenharNav(termo) {
    const filtro = (termo || '').trim().toLowerCase();
    sidebar.innerHTML = '';

    let encontrou = false;

    agrupadas().forEach(({grupo, paginas}) => {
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

        sidebar.appendChild(h('p.doc-nav-grupo', {texto: grupo}));
        visiveis.forEach((pg) => {
            const selo = SELO[pg.status];
            sidebar.appendChild(h('a.doc-nav-item', {
                href: '#/' + pg.id,
                title: pg.resumo,
                'data-id': pg.id
            },
                h('span.doc-nav-item-nome', {texto: pg.nome}),
                selo ? selo() : null
            ));
        });
    });

    if (!encontrou) {
        sidebar.appendChild(h('p.doc-nav-vazio', {texto: 'Nenhum componente casa com "' + termo + '".'}));
    }

    marcarAtivo();
}

function marcarAtivo() {
    const id = idDoHash();
    sidebar.querySelectorAll('.doc-nav-item').forEach((a) => {
        if (a.getAttribute('data-id') === id) {
            a.setAttribute('aria-current', 'page');
        } else {
            a.removeAttribute('aria-current');
        }
    });
}

/* -------------------------------------------------------------- roteador */

function idDoHash() {
    const bruto = location.hash.replace(/^#\/?/, '').trim();
    return bruto || PAGINA_PADRAO;
}

function navegar() {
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
        marcarAtivo();
        return;
    }

    try {
        main.appendChild(pagina.render());
        atual = pagina;
    } catch (e) {
        console.error('[docs] falha ao renderizar', id, e);
        main.appendChild(h('article.doc-pagina',
            h('h1.doc-h1', {texto: 'Erro ao renderizar ' + pagina.nome}),
            h('pre.doc-saida', {texto: String(e && e.stack || e)})
        ));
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
    + PAGINAS.filter((p) => p.status === 'portado').length + ' portadas, '
    + PAGINAS.filter((p) => p.status === 'pendente').length + ' pendentes, '
    + PAGINAS.filter((p) => p.status === 'morto').length + ' mortas.');
