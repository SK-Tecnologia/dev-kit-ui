/**
 * helpers.js
 * ----------------------------------------------------------------------------
 * jsdom não faz layout: `getBoundingClientRect()` devolve tudo zero e
 * `offsetWidth`/`offsetHeight` são sempre 0. Vários componentes decidem
 * posicionamento em cima disso (abrir para cima, alinhar à direita, fugir para
 * a viewport), então `medir()` fixa um retângulo no elemento em vez de
 * espalhar mock por teste.
 */

/**
 * @param {HTMLElement} el
 * @param {{top?: number, left?: number, width?: number, height?: number}} r
 * @returns {HTMLElement} o próprio elemento, para encadear
 */
export function medir(el, r) {
    const top = r.top || 0;
    const left = r.left || 0;
    const width = r.width || 0;
    const height = r.height || 0;
    el.getBoundingClientRect = () => ({
        top,
        left,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON() {}
    });
    Object.defineProperty(el, 'offsetWidth', {configurable: true, get: () => width});
    Object.defineProperty(el, 'offsetHeight', {configurable: true, get: () => height});
    return el;
}

/**
 * Monta HTML no body e devolve o primeiro elemento.
 * @param {string} html
 * @returns {HTMLElement}
 */
export function montar(html) {
    const div = document.createElement('div');
    div.innerHTML = html.trim();
    const el = div.firstElementChild;
    document.body.appendChild(el);
    return el;
}

/**
 * Dispara um evento de mouse com coordenadas (um `new Event` não carrega
 * clientX/clientY, e os componentes de arrasto dependem deles).
 *
 * @param {EventTarget} alvo
 * @param {string} tipo
 * @param {{clientX?: number, clientY?: number, button?: number}=} opts
 */
export function mouse(alvo, tipo, opts) {
    const o = opts || {};
    alvo.dispatchEvent(new MouseEvent(tipo, {
        bubbles: true,
        cancelable: true,
        clientX: o.clientX || 0,
        clientY: o.clientY || 0,
        button: o.button || 0
    }));
}

/**
 * Dispara uma tecla.
 * @param {EventTarget} alvo
 * @param {string} key
 * @param {string=} tipo default 'keydown'
 */
export function tecla(alvo, key, tipo) {
    alvo.dispatchEvent(new KeyboardEvent(tipo || 'keydown', {
        key,
        bubbles: true,
        cancelable: true
    }));
}
