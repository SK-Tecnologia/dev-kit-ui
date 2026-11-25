/**
 * SkTreeResizer.js
 * ----------------------------------------------------------------------------
 * Redimensiona um painel lateral arrastando um trilho vertical e persiste a
 * largura no localStorage para reabrir no mesmo tamanho. Duplo clique no
 * trilho restaura o padrao.
 *
 *   const resizer = new SkTreeResizer({
 *       painel: '#arvoreAside',        // id, seletor ou o proprio elemento
 *       trilho: '#arvoreHandle',
 *       storageKey: 'minhaTela.larguraArvore',
 *       onChange: (px) => { ... }
 *   });
 *   resizer.iniciar();
 *   // ...
 *   resizer.destruir();
 *
 * Portado de components/SkTree/SkTreeResizer.js do addon. Mudou:
 *   - `painel`/`trilho` aceitam elemento, seletor ou id (antes era so id, e
 *     o elemento era re-buscado por getElementById a cada mousemove);
 *   - `larguraMin`/`larguraMax`/`larguraPadrao` configuraveis (eram
 *     constantes 260/720/420 do modulo);
 *   - `destruir()` solta os listeners (faltava, e vazava em React);
 *   - a classe aplicada no body durante o arrasto e `sk-resizing`;
 *     `arvore-resizing` continua sendo aplicada junto, por compatibilidade
 *     com qualquer CSS de tela que ainda dependa dela.
 *
 * Os nomes antigos de opcao (`asideId`, `handleId`) continuam aceitos.
 */
import './SkTreeResizer.css';
import {temDom} from '../../internal/dom.js';

const CHAVE_STORAGE_PADRAO = 'mms.arvoreAtivos.larguraArvore';
const LARGURA_PADRAO = 420;
const LARGURA_MIN = 260;
const LARGURA_MAX = 720;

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

export class SkTreeResizer {
    /**
     * @param {Object} opts
     * @param {HTMLElement|string} opts.painel painel redimensionado
     * @param {HTMLElement|string} opts.trilho elemento arrastavel
     * @param {string=} opts.storageKey chave do localStorage; telas
     *   diferentes devem usar chaves diferentes para nao compartilhar largura
     * @param {(px: number) => void=} opts.onChange
     * @param {number=} opts.larguraPadrao
     * @param {number=} opts.larguraMin
     * @param {number=} opts.larguraMax
     * @param {string=} opts.asideId alias legado de `painel`
     * @param {string=} opts.handleId alias legado de `trilho`
     */
    constructor(opts) {
        const o = opts || {};
        this.painel = o.painel != null ? o.painel : o.asideId;
        this.trilho = o.trilho != null ? o.trilho : o.handleId;
        this.onChange = o.onChange || null;
        this.storageKey = o.storageKey || CHAVE_STORAGE_PADRAO;
        this.larguraPadrao = o.larguraPadrao || LARGURA_PADRAO;
        this.larguraMin = o.larguraMin || LARGURA_MIN;
        this.larguraMax = o.larguraMax || LARGURA_MAX;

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
        const max = Math.min(this.larguraMax, maxJanela > this.larguraMin ? maxJanela : this.larguraMax);
        return Math.max(this.larguraMin, Math.min(max, Math.round(px)));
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
        return this.larguraPadrao;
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
     * Le a largura salva, aplica no painel e liga o trilho.
     * @returns {number} largura aplicada (ou a salva, se os elementos nao existirem)
     */
    iniciar() {
        this._painelEl = resolverEl(this.painel);
        this._trilhoEl = resolverEl(this.trilho);
        if (!this._painelEl || !this._trilhoEl) {
            return this._lerSalva();
        }
        const largura = this._aplicar(this._lerSalva());
        this._trilhoEl.addEventListener('mousedown', this._onDown);
        this._trilhoEl.addEventListener('dblclick', this._onReset);
        return largura;
    }

    /** Solta todos os listeners (inclusive os de document, se arrastando). */
    destruir() {
        if (this._trilhoEl) {
            this._trilhoEl.removeEventListener('mousedown', this._onDown);
            this._trilhoEl.removeEventListener('dblclick', this._onReset);
        }
        document.removeEventListener('mousemove', this._onMove);
        document.removeEventListener('mouseup', this._onUp);
        document.body.classList.remove('sk-resizing', 'arvore-resizing');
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
        document.body.classList.add('sk-resizing', 'arvore-resizing');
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
        document.body.classList.remove('sk-resizing', 'arvore-resizing');
        document.removeEventListener('mousemove', this._onMove);
        document.removeEventListener('mouseup', this._onUp);
        if (this._painelEl) {
            this._persistir(this._limitar(this._painelEl.getBoundingClientRect().width));
        }
    }

    /** Duplo clique no trilho restaura a largura padrao. */
    _onReset(event) {
        event.preventDefault();
        if (!this._painelEl) {
            return;
        }
        this._persistir(this._aplicar(this.larguraPadrao));
    }
}

SkTreeResizer.LARGURA_PADRAO = LARGURA_PADRAO;

export default SkTreeResizer;
