/**
 * SkToast.js
 * ----------------------------------------------------------------------------
 * Toast no rodape esquerdo: icone em contorno (sem fundo preenchido),
 * destaque maior no glifo, X para fechar, auto-fecha.
 *
 *   SkToast.success('Salvo', 'Arvore gravada.');
 *   SkToast.error('Erro', 'Falha ao salvar.');
 *   SkToast.warning('Botao de Teste', 'Mensagem da STP.');
 *   SkToast.info('Info', 'Detalhe.');
 *   SkToast.show('success', 'Duplicar', 'Copia criada.', {icon: 'copy'});
 *
 * Portado de components/SkToast/ do modulo-manutecao-skms-all-addon. Mesma API
 * publica e mesmo comportamento; as unicas mudancas sao:
 *   - icone inline (icons/index.js) no lugar de <i data-lucide> + lucide CDN;
 *   - dismiss() exportado, pra o host fechar o toast programaticamente
 *     (o wrapper React precisa disso no unmount).
 */
import './SkToast.css';
import {escapeHtml, temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const TOAST_ID = 'sk-mms-toast';

const TIPOS = {
    success: {cls: 'sk-toast--success', icon: 'check'},
    error: {cls: 'sk-toast--error', icon: 'alert-circle'},
    warning: {cls: 'sk-toast--warning', icon: 'alert-triangle'},
    info: {cls: 'sk-toast--info', icon: 'info'}
};

let hideTimer = null;
let removeTimer = null;

/**
 * @param {HTMLElement} el
 */
function dismissEl(el) {
    if (!el || !document.body.contains(el)) {
        return;
    }
    if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
    }
    el.classList.add('sk-toast--leave');
    removeTimer = setTimeout(() => {
        if (el.parentElement) {
            el.parentElement.removeChild(el);
        }
    }, 400);
}

/**
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {string} title
 * @param {string} message
 * @param {{icon?: string, duracaoMs?: number}=} opts icon sobrescreve o glifo
 *   (ex.: 'copy' no Duplicar); duracaoMs sobrescreve o tempo visivel.
 */
export function show(type, title, message, opts) {
    if (!temDom()) {
        return;
    }
    const o = opts || {};
    const existing = document.getElementById(TOAST_ID);
    if (existing) {
        existing.remove();
    }
    if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
    }
    if (removeTimer) {
        clearTimeout(removeTimer);
        removeTimer = null;
    }

    const meta = TIPOS[type] || TIPOS.info;
    const iconName = o.icon || meta.icon;
    const isSticky = type === 'error' || type === 'warning';

    const el = document.createElement('div');
    el.id = TOAST_ID;
    el.className = 'sk-toast sk-toast--enter ' + meta.cls;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML =
        '<div class="sk-toast-icon" aria-hidden="true">' +
            icone(iconName) +
        '</div>' +
        '<div class="sk-toast-body">' +
            '<h4 class="sk-toast-title">' + escapeHtml(title) + '</h4>' +
            '<p class="sk-toast-msg">' + escapeHtml(message) + '</p>' +
        '</div>' +
        '<button type="button" class="sk-toast-close" aria-label="Fechar">' +
            icone('x') +
        '</button>';

    document.body.appendChild(el);

    el.querySelector('.sk-toast-close').addEventListener('click', () => dismissEl(el));

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            el.classList.remove('sk-toast--enter');
        });
    });

    const visibleMs = o.duracaoMs || (isSticky ? 8000 : 3600);
    hideTimer = setTimeout(() => dismissEl(el), visibleMs);
}

/** Fecha o toast aberto, se houver. */
export function dismiss() {
    if (!temDom()) {
        return;
    }
    dismissEl(/** @type {HTMLElement} */ (document.getElementById(TOAST_ID)));
}

export const SkToast = {
    show,
    dismiss,
    /** @param {string} title @param {string} message @param {{icon?: string, duracaoMs?: number}=} opts */
    success: (title, message, opts) => show('success', title, message, opts),
    /** @param {string} title @param {string} message @param {{icon?: string, duracaoMs?: number}=} opts */
    error: (title, message, opts) => show('error', title, message, opts),
    /** @param {string} title @param {string} message @param {{icon?: string, duracaoMs?: number}=} opts */
    warning: (title, message, opts) => show('warning', title, message, opts),
    /** @param {string} title @param {string} message @param {{icon?: string, duracaoMs?: number}=} opts */
    info: (title, message, opts) => show('info', title, message, opts)
};

export default SkToast;
