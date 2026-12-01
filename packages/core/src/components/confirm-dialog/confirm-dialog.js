/**
 * confirm-dialog.js
 * ----------------------------------------------------------------------------
 * Popup de confirmacao / alerta. Promise:
 *   const dialog = new ConfirmDialog();
 *   dialog.open({title, message, type, confirmText, cancelText, onlyOk})
 *   -> resolve(true) no confirmar / OK; resolve(false) no cancelar.
 *   dialog.close();   // fecha programaticamente (resolve como "cancelar")
 *   dialog.isOpen();
 *   dialog.destroy(); // fecha e remove o overlay do body
 *
 * type: 'danger' | 'warning' | 'info' (default warning)
 * onlyOk: true -> so um botao (bloqueio / aviso), sem Cancelar.
 *
 * Portado de components/SkConfirmDialog/ do addon. Mudou:
 *   - show() virou open() (ciclo de vida de modal: open/close/isOpen/destroy);
 *   - atributo de delegacao data-act="confirmar|cancelar" virou
 *     data-action="confirm|cancel";
 *   - iconSvg inline no lugar de <i data-lucide> + lucide CDN;
 *   - Escape fecha o dialogo (antes so clique fora/botao);
 *   - a classe .hidden propria do componente virou .dk-hidden, pra nao colidir
 *     com a .hidden do Tailwind da pagina host;
 *   - cada instancia tem o PROPRIO overlay (`.dk-confirm-overlay
 *     [data-dk-confirm-dialog]`, id `dk-confirm-dialog-<n>`). Antes todas
 *     compartilhavam um #dk-confirm-dialog-overlay e, com duas abertas, um
 *     clique resolvia as duas Promises;
 *   - com mais de um dialogo aberto, Escape fecha so o de cima (o ultimo
 *     aberto) e para a propagacao: o modal/tela de baixo nao recebe a tecla.
 */
import './confirm-dialog.css';
import {temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

/** Contador para ids unicos por instancia. */
let sequencia = 0;

/**
 * Pilha dos dialogos abertos (de qualquer instancia), do mais antigo ao mais
 * recente. So o topo trata Escape.
 * @type {ConfirmDialog[]}
 */
const abertos = [];

/**
 * @typedef {Object} ConfirmDialogOptions
 * @property {string=} title
 * @property {string=} message
 * @property {'danger'|'warning'|'info'=} type
 * @property {string=} confirmText
 * @property {string=} cancelText
 * @property {boolean=} onlyOk
 */

export class ConfirmDialog {
    constructor() {
        this.overlay = null;
        this.content = null;
        this.titleEl = null;
        this.messageEl = null;
        this.iconWrap = null;
        this.btnCancel = null;
        this.btnConfirm = null;
        /** @type {((resultado: boolean) => void)|null} */
        this._fechar = null;
        this._ensureDom();
    }

    _ensureDom() {
        if (!temDom()) {
            return;
        }
        if (this.overlay) {
            // O host pode ter limpado o body (SPA trocando de tela): o overlay
            // desta instancia volta para o body com os mesmos listeners.
            if (!this.overlay.isConnected) {
                document.body.appendChild(this.overlay);
            }
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = 'dk-confirm-dialog-' + (++sequencia);
        overlay.className = 'dk-confirm-overlay dk-hidden';
        overlay.setAttribute('data-dk-confirm-dialog', '');
        overlay.innerHTML =
            '<div class="dk-confirm-card" role="dialog" aria-modal="true" aria-labelledby="' + overlay.id + '-title">' +
                '<div class="dk-confirm-body">' +
                    '<div class="dk-confirm-icon">' + iconSvg('help-circle') + '</div>' +
                    '<h3 class="dk-confirm-title" id="' + overlay.id + '-title">Confirmação</h3>' +
                    '<p class="dk-confirm-message"></p>' +
                '</div>' +
                '<div class="dk-confirm-actions">' +
                    '<button type="button" class="dk-confirm-btn dk-confirm-btn-ghost" data-action="cancel">Cancelar</button>' +
                    '<button type="button" class="dk-confirm-btn dk-confirm-btn-primary" data-action="confirm">Confirmar</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(overlay);

        this.overlay = overlay;
        this.content = overlay.querySelector('.dk-confirm-card');
        this.titleEl = overlay.querySelector('.dk-confirm-title');
        this.messageEl = overlay.querySelector('.dk-confirm-message');
        this.iconWrap = overlay.querySelector('.dk-confirm-icon');
        this.btnCancel = overlay.querySelector('[data-action="cancel"]');
        this.btnConfirm = overlay.querySelector('[data-action="confirm"]');
    }

    /**
     * @param {'danger'|'warning'|'info'} type
     * @returns {{icon: string, iconClass: string, confirmClass: string}}
     */
    _tema(type) {
        if (type === 'danger') {
            return {
                icon: 'alert-triangle',
                iconClass: 'dk-confirm-icon--danger',
                confirmClass: 'dk-confirm-btn-danger'
            };
        }
        if (type === 'info') {
            return {
                icon: 'info',
                iconClass: 'dk-confirm-icon--info',
                confirmClass: 'dk-confirm-btn-primary'
            };
        }
        return {
            icon: 'help-circle',
            iconClass: 'dk-confirm-icon--warning',
            confirmClass: 'dk-confirm-btn-primary'
        };
    }

    _setIcon(name) {
        if (!this.iconWrap) {
            return;
        }
        this.iconWrap.innerHTML = iconSvg(name);
    }

    /**
     * @param {ConfirmDialogOptions=} options
     * @returns {Promise<boolean>}
     */
    open(options) {
        const opts = options || {};
        if (this._fechar) {
            this._fechar(false);
        }
        this._ensureDom();
        if (!this.overlay) {
            return Promise.resolve(false);
        }
        // O dialogo aberto por ultimo fica por cima (ultimo filho do body).
        if (this.overlay.nextSibling) {
            document.body.appendChild(this.overlay);
        }

        return new Promise((resolve) => {
            const tema = this._tema(opts.type || 'warning');
            const onlyOk = !!opts.onlyOk;

            this.titleEl.textContent = opts.title || 'Confirmação';
            this.messageEl.textContent = opts.message || '';
            this.btnConfirm.textContent = opts.confirmText || (onlyOk ? 'Entendi' : 'Confirmar');
            this.btnCancel.textContent = opts.cancelText || 'Cancelar';

            this.iconWrap.className = 'dk-confirm-icon ' + tema.iconClass;
            this._setIcon(tema.icon);

            this.btnConfirm.className = 'dk-confirm-btn ' + tema.confirmClass;
            this.btnCancel.classList.toggle('dk-hidden', onlyOk);

            const fechar = (resultado) => {
                this._fechar = null;
                const pos = abertos.indexOf(this);
                if (pos !== -1) {
                    abertos.splice(pos, 1);
                }
                this.overlay.classList.add('dk-hidden');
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
                // Com dois dialogos abertos, so o de cima trata a tecla.
                if (e.key !== 'Escape' || abertos[abertos.length - 1] !== this) {
                    return;
                }
                // Tratado aqui: ninguem mais (modal de baixo, atalho da tela)
                // reage ao mesmo Escape.
                e.preventDefault();
                e.stopImmediatePropagation();
                fechar(onlyOk);
            };

            this._fechar = fechar;
            abertos.push(this);
            this.btnConfirm.addEventListener('click', onConfirm);
            this.btnCancel.addEventListener('click', onCancel);
            this.overlay.addEventListener('click', onOverlay);
            document.addEventListener('keydown', onKeydown, true);

            this.overlay.classList.remove('dk-hidden');
            this.btnConfirm.focus();
        });
    }

    /**
     * Fecha o dialogo aberto por esta instancia, resolvendo a Promise de
     * open() com `false` (como "cancelar"). Seguro sem dialogo aberto.
     */
    close() {
        if (this._fechar) {
            this._fechar(false);
        }
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this._fechar;
    }

    /**
     * Fecha (resolvendo false) e remove o overlay DESTA instancia do body. Um
     * open() depois recria o DOM; outras instancias nao sao afetadas.
     */
    destroy() {
        this.close();
        if (this.overlay && this.overlay.parentElement) {
            this.overlay.parentElement.removeChild(this.overlay);
        }
        this.overlay = null;
        this.content = null;
        this.titleEl = null;
        this.messageEl = null;
        this.iconWrap = null;
        this.btnCancel = null;
        this.btnConfirm = null;
    }
}

export default ConfirmDialog;
