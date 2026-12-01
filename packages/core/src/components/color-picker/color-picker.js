/**
 * color-picker.js
 * ----------------------------------------------------------------------------
 * Popover de selecao de cor livre: quadrado de saturacao/brilho, slider de
 * matiz, slider de opacidade, campo hex (+ opacidade em %), conta-gotas
 * (quando o navegador tem `window.EyeDropper`) e "Ultimas cores".
 *
 *   const picker = new ColorPicker();
 *   botao.addEventListener('click', () => picker.open({
 *       anchorEl: botao,
 *       value: '#3b82f6',
 *       onChange: (hex) => aplicar(hex),
 *       onClose: (hex) => salvar(hex)
 *   }));
 *
 * O popover e `position: fixed` em `document.body`, posicionado pelo
 * `getBoundingClientRect()` da ancora (mesmo esquema do ColumnFilter): abre
 * abaixo e alinhado pela esquerda, sobe quando falta espaco embaixo, e
 * REPOSICIONA no scroll/resize. Fecha em clique-fora e Escape. So um
 * ColorPicker fica aberto por vez na pagina - abrir outro fecha o anterior.
 *
 * Portado de docs/components/SkColorPickerPopover (DRE). Mudou:
 *   - funcao solta `abrirColorPicker(gatilho, cor, onChange)` virou a classe
 *     com open/close/isOpen/destroy da CONVENCOES;
 *   - Tailwind e `<ion-icon>` sairam: CSS proprio `.dk-color-picker-*` com
 *     tokens `--dk-*` e SVG inline;
 *   - a chave do localStorage e a paleta sao opcoes (`storageKey`, `palette`)
 *     em vez de constantes do DRE;
 *   - `alpha: false` esconde o slider e o campo de opacidade e o valor sai
 *     sempre #rrggbb (no legado o alfa era obrigatorio);
 *   - onChange so dispara quando o hex muda de fato (o legado disparava a
 *     cada pixel do arrasto, mesmo sem mudar a cor);
 *   - a cor so entra nas "ultimas cores" se o usuario mudou algo (o legado
 *     gravava a cor inicial toda vez que fechava);
 *   - sliders acessiveis por teclado (setas; Shift = passo maior);
 *   - `onClose(hex)` novo - so no fechamento de verdade (close(), clique
 *     fora, Escape, abrir outro ColorPicker); reabrir a mesma instancia e
 *     `destroy()` nao disparam.
 */
import './color-picker.css';
import {escapeAttr, escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {hexToRgba, hsvToHex, hsvToRgb, isValidHex, rgbToHsv, rgbaToHex} from './color-utils.js';
import {addRecentColor, getRecentColors} from './color-palette.js';

const WIDTH = 260;
const MARGIN = 8;
const GAP = 8;
/** Altura usada quando o navegador ainda nao mediu o popover (ou no jsdom). */
const ESTIMATED_HEIGHT = 340;
const FALLBACK_COLOR = '#3b82f6';

const DEFAULT_TEXTS = {
    title: 'Seletor de cor',
    saturation: 'Saturação e brilho',
    hue: 'Matiz',
    opacity: 'Opacidade',
    hex: 'Hex',
    eyedropper: 'Conta-gotas',
    recent: 'Últimas cores'
};



/** @type {ColorPicker|null} o unico aberto na pagina */
let openInstance = null;

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * @typedef {Object} ColorPickerOptions
 * @property {HTMLElement} anchorEl elemento que abriu (de onde sai a posicao)
 * @property {string=} value cor inicial (#rgb, #rrggbb ou #rrggbbaa); invalida vira #3b82f6
 * @property {(hex: string) => void=} onChange a cada mudanca de cor
 * @property {(hex: string) => void=} onClose ao fechar, com a cor final (nao dispara ao reabrir a mesma instancia nem no destroy)
 * @property {boolean=} alpha mostra opacidade (padrao true); false = sempre #rrggbb
 * @property {string[]=} palette semente das ultimas cores (padrao DEFAULT_COLOR_PALETTE)
 * @property {string=} storageKey chave do localStorage das ultimas cores
 * @property {number=} maxRecent quantas ultimas cores guardar (padrao 16)
 * @property {boolean=} showRecent mostra a secao de ultimas cores (padrao true)
 * @property {Partial<typeof DEFAULT_TEXTS>=} texts textos exibidos
 */

export class ColorPicker {
    constructor() {
        /** @type {ColorPickerOptions} */
        this.options = {};
        this._el = null;
        this._hsv = {h: 0, s: 0, v: 0};
        this._alpha = 1;
        this._value = FALLBACK_COLOR;
        this._initial = FALLBACK_COLOR;
        this._recentOpen = true;
        this._drag = null;

        this._onDocPointerDown = null;
        this._onKeyDown = null;
        this._onScrollResize = null;
    }

    /** @param {ColorPickerOptions} options */
    open(options) {
        if (!temDom()) {
            return;
        }
        // Reabrir a mesma instancia troca de sessao sem avisar onClose: o
        // usuario nao fechou nada (ex.: o mesmo botao reabrindo noutro campo).
        this._teardown(false);
        if (openInstance && openInstance !== this) {
            openInstance.close();
        }

        this.options = options || {};
        this._texts = Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
        const start = isValidHex(this.options.value) ? this.options.value.trim() : FALLBACK_COLOR;
        this._setFromHex(start);
        this._value = this._computeHex();
        this._initial = this._value;
        this._recentOpen = true;

        this._createEl();
        this._sync();
        this._renderRecent();
        this._position();
        this._wireGlobals();
        openInstance = this;
    }

    /** Fecha e avisa `onClose(hex)` com a cor final. */
    close() {
        this._teardown(true);
    }

    /**
     * @param {boolean} notify dispara `onClose` (so no fechamento de verdade:
     *   nao na reabertura da mesma instancia nem no destroy)
     */
    _teardown(notify) {
        if (!this._el) {
            return;
        }
        this._stopDrag();
        document.removeEventListener('pointerdown', this._onDocPointerDown, true);
        document.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('scroll', this._onScrollResize, true);
        window.removeEventListener('resize', this._onScrollResize);
        this._onDocPointerDown = this._onKeyDown = this._onScrollResize = null;

        if (this._el.parentElement) {
            this._el.parentElement.removeChild(this._el);
        }
        this._el = null;
        if (openInstance === this) {
            openInstance = null;
        }

        const value = this._value;
        if (value !== this._initial && this.options.showRecent !== false) {
            addRecentColor(value, this._paletteOpts());
        }
        if (notify && typeof this.options.onClose === 'function') {
            this.options.onClose(value);
        }
    }

    /** @returns {boolean} */
    isOpen() {
        return !!this._el;
    }

    /** Cor atual (a ultima emitida), mesmo depois de fechar. */
    getValue() {
        return this._value;
    }

    /** Fecha sem disparar `onClose` (desmontagem nao e escolha do usuario). */
    destroy() {
        this._teardown(false);
        this.options = {};
    }

    /* ------------------------------------------------------------- estado */

    _alphaEnabled() {
        return this.options.alpha !== false;
    }

    _paletteOpts() {
        return {
            storageKey: this.options.storageKey,
            palette: this.options.palette,
            maxRecent: this.options.maxRecent
        };
    }

    _setFromHex(hex) {
        const rgba = hexToRgba(hex);
        this._hsv = rgbToHsv(rgba);
        this._alpha = this._alphaEnabled() ? rgba.a : 1;
    }

    _computeHex() {
        return hsvToHex({...this._hsv, a: this._alphaEnabled() ? this._alpha : 1});
    }

    /** Recalcula o hex, atualiza a UI e avisa o host se a cor mudou. */
    _commit(syncOpts) {
        const hex = this._computeHex();
        this._sync(syncOpts);
        if (hex !== this._value) {
            this._value = hex;
            if (typeof this.options.onChange === 'function') {
                this.options.onChange(hex);
            }
        }
    }

    /* --------------------------------------------------------------- DOM */

    _createEl() {
        const t = this._texts;
        const alpha = this._alphaEnabled();
        const eyedropper = typeof window.EyeDropper === 'function';

        const el = document.createElement('div');
        el.className = 'dk-color-picker';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', t.title);
        el.innerHTML = ''
            + '<div class="dk-color-picker-sv" data-action="sv" role="slider" tabindex="0"'
            + ' aria-label="' + escapeAttr(t.saturation) + '">'
            + '<div class="dk-color-picker-sv-thumb"></div></div>'
            + '<div class="dk-color-picker-row">'
            + (eyedropper
                ? '<button type="button" class="dk-color-picker-eyedropper" data-action="eyedropper"'
                + ' title="' + escapeAttr(t.eyedropper) + '" aria-label="' + escapeAttr(t.eyedropper) + '">'
                + iconSvg('pipette') + '</button>'
                : '')
            + '<div class="dk-color-picker-slider dk-color-picker-hue" data-action="hue" role="slider" tabindex="0"'
            + ' aria-label="' + escapeAttr(t.hue) + '" aria-valuemin="0" aria-valuemax="360">'
            + '<div class="dk-color-picker-thumb"></div></div>'
            + '</div>'
            + (alpha
                ? '<div class="dk-color-picker-slider dk-color-picker-alpha" data-action="alpha" role="slider" tabindex="0"'
                + ' aria-label="' + escapeAttr(t.opacity) + '" aria-valuemin="0" aria-valuemax="100">'
                + '<div class="dk-color-picker-alpha-fill"></div><div class="dk-color-picker-thumb"></div></div>'
                : '')
            + '<div class="dk-color-picker-fields">'
            + '<span class="dk-color-picker-field-label">' + escapeHtml(t.hex) + '</span>'
            + '<input type="text" class="dk-color-picker-input dk-color-picker-hex" data-field="hex"'
            + ' maxlength="' + (alpha ? 9 : 7) + '" spellcheck="false" autocomplete="off" aria-label="' + escapeAttr(t.hex) + '">'
            + (alpha
                ? '<input type="text" class="dk-color-picker-input dk-color-picker-opacity" data-field="opacity"'
                + ' maxlength="4" spellcheck="false" autocomplete="off" aria-label="' + escapeAttr(t.opacity) + '">'
                : '')
            + '</div>'
            + (this.options.showRecent !== false
                ? '<button type="button" class="dk-color-picker-recent-toggle" data-action="toggle-recent" aria-expanded="true">'
                + '<span>' + escapeHtml(t.recent) + '</span>' + iconSvg('chevron-down', {classe: 'dk-color-picker-chevron'})
                + '</button>'
                + '<div class="dk-color-picker-swatches" data-role="recent"></div>'
                : '');

        document.body.appendChild(el);
        this._el = el;
        this._wireLocal();
    }

    _q(sel) {
        return this._el ? this._el.querySelector(sel) : null;
    }

    /** Leva o estado (hsv + alfa) para a UI. */
    _sync({hex = true, opacity = true} = {}) {
        if (!this._el) {
            return;
        }
        const {h, s, v} = this._hsv;
        const rgb = hsvToRgb(this._hsv);
        const opaque = rgbaToHex({...rgb, a: 1});
        const pureHue = hsvToHex({h, s: 100, v: 100});
        const rgbCss = Math.round(rgb.r) + ',' + Math.round(rgb.g) + ',' + Math.round(rgb.b);

        const sv = this._q('[data-action="sv"]');
        sv.style.backgroundColor = pureHue;
        sv.setAttribute('aria-valuetext', Math.round(s) + '% / ' + Math.round(v) + '%');
        const svThumb = sv.firstChild;
        svThumb.style.left = s + '%';
        svThumb.style.top = (100 - v) + '%';
        svThumb.style.backgroundColor = opaque;

        const hue = this._q('[data-action="hue"]');
        hue.setAttribute('aria-valuenow', String(Math.round(h)));
        hue.lastChild.style.left = (h / 360 * 100) + '%';
        hue.lastChild.style.backgroundColor = pureHue;

        const alpha = this._q('[data-action="alpha"]');
        if (alpha) {
            alpha.setAttribute('aria-valuenow', String(Math.round(this._alpha * 100)));
            alpha.firstChild.style.background = 'linear-gradient(to right, rgba(' + rgbCss + ',0), ' + opaque + ')';
            alpha.lastChild.style.left = (this._alpha * 100) + '%';
            alpha.lastChild.style.backgroundColor = 'rgba(' + rgbCss + ',' + this._alpha + ')';
        }

        if (hex) {
            this._q('[data-field="hex"]').value = this._computeHex();
        }
        const op = this._q('[data-field="opacity"]');
        if (op && opacity) {
            op.value = Math.round(this._alpha * 100) + '%';
        }
    }

    _renderRecent() {
        const grid = this._q('[data-role="recent"]');
        if (!grid) {
            return;
        }
        grid.innerHTML = getRecentColors(this._paletteOpts()).map((c) => (
            '<button type="button" class="dk-color-picker-swatch" data-color="' + escapeAttr(c) + '"'
            + ' title="' + escapeAttr(c) + '" aria-label="' + escapeAttr(c) + '">'
            + '<span style="background-color:' + escapeAttr(c) + '"></span></button>'
        )).join('');
    }

    /* ------------------------------------------------------------ eventos */

    _wireLocal() {
        const el = this._el;

        el.addEventListener('pointerdown', (event) => {
            const area = event.target.closest('[data-action="sv"],[data-action="hue"],[data-action="alpha"]');
            if (!area || !el.contains(area)) {
                return;
            }
            event.preventDefault();
            if (typeof area.focus === 'function') {
                area.focus();
            }
            this._startDrag(area, event);
        });

        el.addEventListener('click', (event) => {
            const btn = event.target.closest('button');
            if (!btn || !el.contains(btn)) {
                return;
            }
            if (btn.dataset.color) {
                this._setFromHex(btn.dataset.color);
                this._commit();
            } else if (btn.dataset.action === 'toggle-recent') {
                this._recentOpen = !this._recentOpen;
                btn.setAttribute('aria-expanded', String(this._recentOpen));
                btn.classList.toggle('dk-color-picker-recent-toggle--closed', !this._recentOpen);
                this._q('[data-role="recent"]').classList.toggle('dk-hidden', !this._recentOpen);
            } else if (btn.dataset.action === 'eyedropper') {
                this._pickFromScreen();
            }
        });

        el.addEventListener('keydown', (event) => this._onSliderKey(event));

        el.addEventListener('change', (event) => {
            const field = event.target.dataset && event.target.dataset.field;
            if (field === 'hex') {
                this._applyHexInput(event.target);
            } else if (field === 'opacity') {
                this._applyOpacityInput(event.target);
            }
        });
    }

    _applyHexInput(input) {
        let value = input.value.trim();
        if (value && value[0] !== '#') {
            value = '#' + value;
        }
        if (!isValidHex(value)) {
            input.value = this._computeHex();
            return;
        }
        this._setFromHex(value);
        this._commit();
    }

    _applyOpacityInput(input) {
        const n = parseInt(input.value.replace('%', '').trim(), 10);
        if (isNaN(n)) {
            input.value = Math.round(this._alpha * 100) + '%';
            return;
        }
        this._alpha = clamp(n, 0, 100) / 100;
        this._commit();
    }

    async _pickFromScreen() {
        try {
            const result = await new window.EyeDropper().open();
            if (this._el && result && isValidHex(result.sRGBHex)) {
                this._setFromHex(result.sRGBHex);
                this._alpha = 1;
                this._commit();
            }
        } catch (e) {
            // usuario cancelou o conta-gotas (Esc) - nada a fazer
        }
    }

    _onSliderKey(event) {
        const action = event.target.dataset && event.target.dataset.action;
        if (action !== 'sv' && action !== 'hue' && action !== 'alpha') {
            return;
        }
        const dir = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[event.key];
        if (!dir) {
            return;
        }
        event.preventDefault();
        const big = event.shiftKey;
        if (action === 'sv') {
            const step = big ? 10 : 1;
            this._hsv.s = clamp(this._hsv.s + dir[0] * step, 0, 100);
            this._hsv.v = clamp(this._hsv.v + dir[1] * step, 0, 100);
        } else if (action === 'hue') {
            const delta = (dir[0] || dir[1]) * (big ? 10 : 1);
            this._hsv.h = clamp(this._hsv.h + delta, 0, 360);
        } else {
            const delta = (dir[0] || dir[1]) * (big ? 0.1 : 0.01);
            this._alpha = Math.round(clamp(this._alpha + delta, 0, 1) * 100) / 100;
        }
        this._commit();
    }

    _startDrag(area, event) {
        this._stopDrag();
        const action = area.dataset.action;
        const move = (ev) => {
            const rect = area.getBoundingClientRect();
            const x = rect.width ? clamp((ev.clientX - rect.left) / rect.width, 0, 1) : 0;
            const y = rect.height ? clamp((ev.clientY - rect.top) / rect.height, 0, 1) : 0;
            if (action === 'sv') {
                this._hsv.s = x * 100;
                this._hsv.v = (1 - y) * 100;
            } else if (action === 'hue') {
                this._hsv.h = x * 360;
            } else {
                this._alpha = Math.round(x * 100) / 100;
            }
            this._commit();
        };
        const up = () => this._stopDrag();
        this._drag = {move, up};
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
        document.addEventListener('pointercancel', up);
        move(event);
    }

    _stopDrag() {
        if (!this._drag) {
            return;
        }
        document.removeEventListener('pointermove', this._drag.move);
        document.removeEventListener('pointerup', this._drag.up);
        document.removeEventListener('pointercancel', this._drag.up);
        this._drag = null;
    }

    _wireGlobals() {
        this._onDocPointerDown = (event) => {
            const anchor = this.options.anchorEl;
            const inside = this._el && this._el.contains(event.target);
            const onAnchor = anchor && anchor.contains(event.target);
            if (!inside && !onAnchor) {
                this.close();
            }
        };
        this._onKeyDown = (event) => {
            if (event.key === 'Escape') {
                this.close();
            }
        };
        this._onScrollResize = () => this._position();

        // Captura: pega o pointerdown antes de qualquer stopPropagation. O
        // clique que ABRIU nao fecha porque o listener so e ligado depois.
        document.addEventListener('pointerdown', this._onDocPointerDown, true);
        document.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('scroll', this._onScrollResize, true);
        window.addEventListener('resize', this._onScrollResize);
    }

    /** Abaixo da ancora, alinhado pela esquerda; sobe se nao couber. */
    _position() {
        if (!this._el || !this.options.anchorEl) {
            return;
        }
        const rect = this.options.anchorEl.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const height = this._el.offsetHeight || ESTIMATED_HEIGHT;

        let left = rect.left;
        if (left + WIDTH > vw - MARGIN) {
            left = vw - WIDTH - MARGIN;
        }
        left = Math.max(MARGIN, left);

        let top = rect.bottom + GAP;
        if (top + height > vh - MARGIN && rect.top - GAP - height >= MARGIN) {
            top = rect.top - GAP - height;
        }
        top = Math.max(MARGIN, top);

        this._el.style.width = WIDTH + 'px';
        this._el.style.left = left + 'px';
        this._el.style.top = top + 'px';
    }
}
