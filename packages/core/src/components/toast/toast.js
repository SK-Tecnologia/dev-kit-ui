/**
 * toast.js
 * ----------------------------------------------------------------------------
 * Toast no rodape esquerdo: iconSvg em contorno (sem fundo preenchido),
 * destaque maior no glifo, X para fechar, auto-fecha (exceto com
 * `durationMs: 0`).
 *
 *   Toast.success('Salvo', 'Arvore gravada.');
 *   Toast.error('Erro', 'Falha ao salvar.');
 *   Toast.warning('Botao de Teste', 'Mensagem da STP.');
 *   Toast.info('Info', 'Detalhe.');
 *   Toast.show('success', 'Duplicar', 'Copia criada.', {icon: 'copy'});
 *
 * Portado de components/SkToast/ do modulo-manutecao-skms-all-addon. Mesma API
 * publica e mesmo comportamento; as unicas mudancas sao:
 *   - iconSvg inline (icons/index.js) no lugar de <i data-lucide> + lucide CDN;
 *   - dismiss() exportado, pra o host fechar o toast programaticamente
 *     (o wrapper React precisa disso no unmount).
 */
import './toast.css';
import {escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const TOAST_ID = 'dk-toast';

const TIPOS = {
    success: {cls: 'dk-toast--success', icon: 'check'},
    error: {cls: 'dk-toast--error', icon: 'alert-circle'},
    warning: {cls: 'dk-toast--warning', icon: 'alert-triangle'},
    info: {cls: 'dk-toast--info', icon: 'info'}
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
    el.classList.add('dk-toast--leave');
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
 * @param {{icon?: string, durationMs?: number}=} opts icon sobrescreve o glifo
 *   (ex.: 'copy' no Duplicar); durationMs sobrescreve o tempo visivel
 *   (default 3600 ms; 8000 ms para error/warning). `durationMs: 0` = o toast
 *   nao fecha sozinho, so no X ou com dismiss().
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
    el.className = 'dk-toast dk-toast--enter ' + meta.cls;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML =
        '<div class="dk-toast-icon" aria-hidden="true">' +
            iconSvg(iconName) +
        '</div>' +
        '<div class="dk-toast-body">' +
            '<h4 class="dk-toast-title">' + escapeHtml(title) + '</h4>' +
            '<p class="dk-toast-msg">' + escapeHtml(message) + '</p>' +
        '</div>' +
        '<button type="button" class="dk-toast-close" aria-label="Fechar">' +
            iconSvg('x') +
        '</button>';

    document.body.appendChild(el);

    el.querySelector('.dk-toast-close').addEventListener('click', () => dismissEl(el));

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            el.classList.remove('dk-toast--enter');
        });
    });

    // durationMs: 0 = nao fecha sozinho (so no X ou em dismiss()). Valor
    // ausente ou invalido cai no padrao do tipo.
    if (o.durationMs === 0) {
        return;
    }
    const visibleMs = typeof o.durationMs === 'number' && o.durationMs > 0
        ? o.durationMs
        : (isSticky ? 8000 : 3600);
    hideTimer = setTimeout(() => dismissEl(el), visibleMs);
}

/** Fecha o toast aberto, se houver. */
export function dismiss() {
    if (!temDom()) {
        return;
    }
    dismissEl(/** @type {HTMLElement} */ (document.getElementById(TOAST_ID)));
}

export const Toast = {
    show,
    dismiss,
    /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
    success: (title, message, opts) => show('success', title, message, opts),
    /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
    error: (title, message, opts) => show('error', title, message, opts),
    /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
    warning: (title, message, opts) => show('warning', title, message, opts),
    /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
    info: (title, message, opts) => show('info', title, message, opts)
};

export default Toast;
