/**
 * SkConfirmDialog.js
 * ----------------------------------------------------------------------------
 * Popup de confirmacao / alerta. Promise:
 *   show({title, message, type, confirmText, cancelText, onlyOk})
 *   -> resolve(true) no confirmar / OK; resolve(false) no cancelar.
 *
 * type: 'danger' | 'warning' | 'info' (default warning)
 * onlyOk: true -> so um botao (bloqueio / aviso), sem Cancelar.
 *
 * Portado de components/SkConfirmDialog/ do addon. Mesma API; mudou:
 *   - icone inline no lugar de <i data-lucide> + lucide CDN;
 *   - Escape fecha o dialogo (antes so clique fora/botao);
 *   - a classe .hidden propria do componente virou .sk-hidden, pra nao colidir
 *     com a .hidden do Tailwind da pagina host.
 */
import './SkConfirmDialog.css';
import {temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const OVERLAY_ID = 'sk-confirm-dialog-overlay';

/**
 * @typedef {Object} SkConfirmDialogOptions
 * @property {string=} title
 * @property {string=} message
 * @property {'danger'|'warning'|'info'=} type
 * @property {string=} confirmText
 * @property {string=} cancelText
 * @property {boolean=} onlyOk
 */

export class SkConfirmDialog {
    constructor() {
        this.overlay = null;
        this.content = null;
        this.titleEl = null;
        this.messageEl = null;
        this.iconWrap = null;
        this.btnCancel = null;
        this.btnConfirm = null;
        this._ensureDom();
    }

    _ensureDom() {
        if (!temDom()) {
            return;
        }
        const existing = document.getElementById(OVERLAY_ID);
        if (existing) {
            this.overlay = existing;
            this.content = existing.querySelector('.sk-confirm-card');
            this.titleEl = existing.querySelector('.sk-confirm-title');
            this.messageEl = existing.querySelector('.sk-confirm-message');
            this.iconWrap = existing.querySelector('.sk-confirm-icon');
            this.btnCancel = existing.querySelector('[data-act="cancelar"]');
            this.btnConfirm = existing.querySelector('[data-act="confirmar"]');
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.className = 'sk-confirm-overlay sk-hidden';
        overlay.innerHTML =
            '<div class="sk-confirm-card" role="dialog" aria-modal="true">' +
                '<div class="sk-confirm-body">' +
                    '<div class="sk-confirm-icon">' + icone('help-circle') + '</div>' +
                    '<h3 class="sk-confirm-title">Confirmação</h3>' +
                    '<p class="sk-confirm-message"></p>' +
                '</div>' +
                '<div class="sk-confirm-actions">' +
                    '<button type="button" class="sk-confirm-btn sk-confirm-btn-ghost" data-act="cancelar">Cancelar</button>' +
                    '<button type="button" class="sk-confirm-btn sk-confirm-btn-primary" data-act="confirmar">Confirmar</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(overlay);

        this.overlay = overlay;
        this.content = overlay.querySelector('.sk-confirm-card');
        this.titleEl = overlay.querySelector('.sk-confirm-title');
        this.messageEl = overlay.querySelector('.sk-confirm-message');
        this.iconWrap = overlay.querySelector('.sk-confirm-icon');
        this.btnCancel = overlay.querySelector('[data-act="cancelar"]');
        this.btnConfirm = overlay.querySelector('[data-act="confirmar"]');
    }

    /**
     * @param {'danger'|'warning'|'info'} type
     * @returns {{icon: string, iconClass: string, confirmClass: string}}
     */
    _tema(type) {
        if (type === 'danger') {
            return {
                icon: 'alert-triangle',
                iconClass: 'sk-confirm-icon--danger',
                confirmClass: 'sk-confirm-btn-danger'
            };
        }
        if (type === 'info') {
            return {
                icon: 'info',
                iconClass: 'sk-confirm-icon--info',
                confirmClass: 'sk-confirm-btn-primary'
            };
        }
        return {
            icon: 'help-circle',
            iconClass: 'sk-confirm-icon--warning',
            confirmClass: 'sk-confirm-btn-primary'
        };
    }

    _setIcon(name) {
        if (!this.iconWrap) {
            return;
        }
        this.iconWrap.innerHTML = icone(name);
    }

    /**
     * @param {SkConfirmDialogOptions=} options
     * @returns {Promise<boolean>}
     */
    show(options) {
        const opts = options || {};
        this._ensureDom();
        if (!this.overlay) {
            return Promise.resolve(false);
        }

        return new Promise((resolve) => {
            const tema = this._tema(opts.type || 'warning');
            const onlyOk = !!opts.onlyOk;

            this.titleEl.textContent = opts.title || 'Confirmação';
            this.messageEl.textContent = opts.message || '';
            this.btnConfirm.textContent = opts.confirmText || (onlyOk ? 'Entendi' : 'Confirmar');
            this.btnCancel.textContent = opts.cancelText || 'Cancelar';

            this.iconWrap.className = 'sk-confirm-icon ' + tema.iconClass;
            this._setIcon(tema.icon);

            this.btnConfirm.className = 'sk-confirm-btn ' + tema.confirmClass;
            this.btnCancel.classList.toggle('sk-hidden', onlyOk);

            const fechar = (resultado) => {
                this.overlay.classList.add('sk-hidden');
                this.btnConfirm.removeEventListener('click', onConfirm);
                this.btnCancel.removeEventListener('click', onCancel);
                this.overlay.removeEventListener('click', onOverlay);
                document.removeEventListener('keydown', onKeydown, true);
                resolve(resultado);
            };
            const onConfirm = () => fechar(true);
            const onCancel = () => fechar(false);
            const onOverlay = (e) => {
                if (e.target === this.overlay) {
                    fechar(onlyOk);
                }
            };
            const onKeydown = (e) => {
                if (e.key === 'Escape') {
                    fechar(onlyOk);
                }
            };

            this.btnConfirm.addEventListener('click', onConfirm);
            this.btnCancel.addEventListener('click', onCancel);
            this.overlay.addEventListener('click', onOverlay);
            document.addEventListener('keydown', onKeydown, true);

            this.overlay.classList.remove('sk-hidden');
            this.btnConfirm.focus();
        });
    }
}

export default SkConfirmDialog;
