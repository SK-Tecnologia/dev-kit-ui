/**
 * tree-resizer.js
 * ----------------------------------------------------------------------------
 * Redimensiona um painel lateral arrastando uma alca vertical e persiste a
 * largura no localStorage para reabrir no mesmo tamanho. Duplo clique na
 * alca restaura o padrao.
 *
 *   const resizer = new TreeResizer({
 *       panel: '#arvoreAside',        // id, seletor ou o proprio elemento
 *       handle: '#arvoreHandle',
 *       storageKey: 'minhaTela.larguraArvore',
 *       onChange: (px) => { ... }
 *   });
 *   resizer.init();
 *   // ...
 *   resizer.destroy();
 *
 * Portado de components/SkTree/SkTreeResizer.js do addon. Mudou:
 *   - `panel`/`handle` aceitam elemento, seletor ou id (antes era so id, e
 *     o elemento era re-buscado por getElementById a cada mousemove);
 *   - `minWidth`/`maxWidth`/`defaultWidth` configuraveis (eram constantes
 *     260/720/420 do modulo);
 *   - `destroy()` solta os listeners (faltava, e vazava em React);
 *   - a classe aplicada no body durante o arrasto e `dk-resizing`.
 */
import './tree-resizer.css';
import {temDom} from '../../internal/dom.js';

const DEFAULT_STORAGE_KEY = 'dk-tree-resizer.width';
const DEFAULT_WIDTH = 420;
const MIN_WIDTH = 260;
const MAX_WIDTH = 720;

/**
 * Aceita elemento, seletor CSS ou id nu ('arvoreAside').
 * @param {HTMLElement|string} alvo
 * @returns {HTMLElement|null}
 */
function resolverEl(alvo) {
    if (!alvo || !temDom()) {
        return null;
    }
    if (typeof alvo !== 'string') {
        return alvo;
    }
    if (/^[#.\[]/.test(alvo)) {
        return document.querySelector(alvo);
    }
    return document.getElementById(alvo);
}

export class TreeResizer {
    /**
     * @param {Object} opts
     * @param {HTMLElement|string} opts.panel painel redimensionado
     * @param {HTMLElement|string} opts.handle elemento arrastavel
     * @param {string=} opts.storageKey chave do localStorage; telas
     *   diferentes devem usar chaves diferentes para nao compartilhar largura
     * @param {(px: number) => void=} opts.onChange
     * @param {number=} opts.defaultWidth
     * @param {number=} opts.minWidth
     * @param {number=} opts.maxWidth
     */
    constructor(opts) {
        const o = opts || {};
        this.panel = o.panel;
        this.handle = o.handle;
        this.onChange = o.onChange || null;
        this.storageKey = o.storageKey || DEFAULT_STORAGE_KEY;
        this.defaultWidth = o.defaultWidth || DEFAULT_WIDTH;
        this.minWidth = o.minWidth || MIN_WIDTH;
        this.maxWidth = o.maxWidth || MAX_WIDTH;

        this._painelEl = null;
        this._trilhoEl = null;
        this._arrastando = false;
        this._inicioX = 0;
        this._inicioW = 0;

        this._onDown = this._onDown.bind(this);
        this._onMove = this._onMove.bind(this);
        this._onUp = this._onUp.bind(this);
        this._onReset = this._onReset.bind(this);
    }

    _limitar(px) {
        const maxJanela = Math.floor(window.innerWidth * 0.65);
        const max = Math.min(this.maxWidth, maxJanela > this.minWidth ? maxJanela : this.maxWidth);
        return Math.max(this.minWidth, Math.min(max, Math.round(px)));
    }

    _lerSalva() {
        try {
            const valor = parseInt(localStorage.getItem(this.storageKey), 10);
            if (isFinite(valor)) {
                return this._limitar(valor);
            }
        } catch (e) {
            // localStorage indisponivel (modo privado, cookies bloqueados) - usa padrao
        }
        return this.defaultWidth;
    }

    _persistir(px) {
        try {
            localStorage.setItem(this.storageKey, String(px));
        } catch (e) {
            // ignora quota / modo privado
        }
    }

    _aplicar(px) {
        const w = this._limitar(px);
        this._painelEl.style.width = w + 'px';
        this._painelEl.style.minWidth = w + 'px';
        this._painelEl.style.maxWidth = w + 'px';
        if (this.onChange) {
            this.onChange(w);
        }
        return w;
    }

    /**
     * Le a largura salva, aplica no painel e liga a alca.
     * @returns {number} largura aplicada (ou a salva, se os elementos nao existirem)
     */
    init() {
        this._painelEl = resolverEl(this.panel);
        this._trilhoEl = resolverEl(this.handle);
        if (!this._painelEl || !this._trilhoEl) {
            return this._lerSalva();
        }
        const largura = this._aplicar(this._lerSalva());
        this._trilhoEl.addEventListener('mousedown', this._onDown);
        this._trilhoEl.addEventListener('dblclick', this._onReset);
        return largura;
    }

    /** Solta todos os listeners (inclusive os de document, se arrastando). */
    destroy() {
        if (this._trilhoEl) {
            this._trilhoEl.removeEventListener('mousedown', this._onDown);
            this._trilhoEl.removeEventListener('dblclick', this._onReset);
        }
        document.removeEventListener('mousemove', this._onMove);
        document.removeEventListener('mouseup', this._onUp);
        document.body.classList.remove('dk-resizing');
        this._arrastando = false;
        this._painelEl = null;
        this._trilhoEl = null;
    }

    _onDown(event) {
        if (event.button !== 0 || !this._painelEl) {
            return;
        }
        event.preventDefault();
        this._arrastando = true;
        this._inicioX = event.clientX;
        this._inicioW = this._painelEl.getBoundingClientRect().width;
        document.body.classList.add('dk-resizing');
        document.addEventListener('mousemove', this._onMove);
        document.addEventListener('mouseup', this._onUp);
    }

    _onMove(event) {
        if (!this._arrastando || !this._painelEl) {
            return;
        }
        this._aplicar(this._inicioW + (event.clientX - this._inicioX));
    }

    _onUp() {
        if (!this._arrastando) {
            return;
        }
        this._arrastando = false;
        document.body.classList.remove('dk-resizing');
        document.removeEventListener('mousemove', this._onMove);
        document.removeEventListener('mouseup', this._onUp);
        if (this._painelEl) {
            this._persistir(this._limitar(this._painelEl.getBoundingClientRect().width));
        }
    }

    /** Duplo clique na alca restaura a largura padrao. */
    _onReset(event) {
        event.preventDefault();
        if (!this._painelEl) {
            return;
        }
        this._persistir(this._aplicar(this.defaultWidth));
    }
}

TreeResizer.DEFAULT_WIDTH = DEFAULT_WIDTH;

export default TreeResizer;
