/**
 * badge.js
 * ----------------------------------------------------------------------------
 * Etiqueta curta de status/categoria ("Aberta", "Crítica", "3 pendências").
 * Nao e componente com ciclo de vida: e uma FUNCAO PURA que devolve HTML,
 * para concatenar em qualquer template - celula do DataGrid (`format` com
 * `html: true`), corpo de InfoCard, titulo de secao.
 *
 *   import {renderBadge} from '@sk-tecnologia/dev-kit-ui';
 *
 *   renderBadge({text: 'Aberta', variant: 'info'});
 *   // -> '<span class="dk-badge dk-badge--info">Aberta</span>'
 *
 *   // cor fora das variantes: via variavel CSS (inline, so nesta badge)
 *   renderBadge({text: 'Lubrificação', color: '#7c3aed', background: '#f5f3ff'});
 *
 * Origem: as regras `.sk-badge` + `--azul/verde/vermelho/cinza/laranja` que
 * moravam dentro do CSS do SkDataGrid do addon (lacuna L4 da migracao). Aqui
 * viraram classe propria `.dk-badge`, com variantes semanticas em ingles e
 * cores vindas dos tokens `--dk-*`.
 */
import './badge.css';
import {escapeAttr} from '../../internal/dom.js';

/** Variantes com estilo pronto em badge.css. */
export const BADGE_VARIANTS = Object.freeze(['neutral', 'info', 'success', 'warning', 'danger', 'brand']);

/** Valor de cor aceito no style inline: nada que saia da declaracao CSS. */
function corSegura(v) {
    if (v == null || v === '') {
        return null;
    }
    const s = String(v).trim();
    return s && !/[;:{}"'<>\\]/.test(s) ? s : null;
}

/**
 * @typedef {Object} BadgeOptions
 * @property {string|number} text texto exibido (escapado)
 * @property {'neutral'|'info'|'success'|'warning'|'danger'|'brand'=} variant
 *   default 'neutral'; valor fora da lista cai em 'neutral'
 * @property {string=} color cor do texto/borda (vira `--dk-badge-color`
 *   inline); valores com `;`, `:`, chaves, aspas ou `<>` sao ignorados
 * @property {string=} background cor de fundo (vira `--dk-badge-bg` inline)
 * @property {string=} title tooltip nativo (atributo title)
 * @property {string=} className classe(s) extra(s)
 */

/**
 * HTML de uma badge. Texto, titulo e classe sao escapados (com escapeAttr,
 * que nao depende do DOM: a funcao roda tambem em Node/SSR).
 *
 * @param {BadgeOptions|string} opts objeto de opcoes, ou so o texto
 * @returns {string} '' quando nao ha texto
 */
export function renderBadge(opts) {
    const o = typeof opts === 'object' && opts !== null ? opts : {text: opts};
    if (o.text == null || o.text === '') {
        return '';
    }
    const variant = BADGE_VARIANTS.includes(o.variant) ? o.variant : 'neutral';
    let classe = 'dk-badge dk-badge--' + variant;
    if (o.className) {
        classe += ' ' + o.className;
    }

    const estilos = [];
    const cor = corSegura(o.color);
    const fundo = corSegura(o.background);
    if (cor) {
        estilos.push('--dk-badge-color:' + cor);
    }
    if (fundo) {
        estilos.push('--dk-badge-bg:' + fundo);
    }

    return '<span class="' + escapeAttr(classe) + '"'
        + (estilos.length ? ' style="' + escapeAttr(estilos.join(';')) + '"' : '')
        + (o.title ? ' title="' + escapeAttr(o.title) + '"' : '')
        + '>' + escapeAttr(String(o.text)) + '</span>';
}

export default renderBadge;
