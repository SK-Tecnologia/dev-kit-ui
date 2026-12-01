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
    constructor(opts: {
        panel: HTMLElement | string;
        handle: HTMLElement | string;
        storageKey?: string | undefined;
        onChange?: ((px: number) => void) | undefined;
        defaultWidth?: number | undefined;
        minWidth?: number | undefined;
        maxWidth?: number | undefined;
    });
    panel: any;
    handle: any;
    onChange: any;
    storageKey: any;
    defaultWidth: any;
    minWidth: any;
    maxWidth: any;
    _painelEl: HTMLElement;
    _trilhoEl: HTMLElement;
    _arrastando: boolean;
    _inicioX: number;
    _inicioW: number;
    _onDown(event: any): void;
    _onMove(event: any): void;
    _onUp(): void;
    /** Duplo clique na alca restaura a largura padrao. */
    _onReset(event: any): void;
    _limitar(px: any): number;
    _lerSalva(): any;
    _persistir(px: any): void;
    _aplicar(px: any): number;
    /**
     * Le a largura salva, aplica no painel e liga a alca.
     * @returns {number} largura aplicada (ou a salva, se os elementos nao existirem)
     */
    init(): number;
    /** Solta todos os listeners (inclusive os de document, se arrastando). */
    destroy(): void;
}
export namespace TreeResizer {
    export { DEFAULT_WIDTH };
}
export default TreeResizer;
declare const DEFAULT_WIDTH: 420;
