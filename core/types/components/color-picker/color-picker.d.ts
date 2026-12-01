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
    /** @type {ColorPickerOptions} */
    options: ColorPickerOptions;
    _el: HTMLDivElement;
    _hsv: {
        h: number;
        s: number;
        v: number;
    };
    _alpha: number;
    _value: string;
    _initial: string;
    _recentOpen: boolean;
    _drag: {
        move: (ev: any) => void;
        up: () => void;
    };
    _onDocPointerDown: (event: any) => void;
    _onKeyDown: (event: any) => void;
    _onScrollResize: () => void;
    /** @param {ColorPickerOptions} options */
    open(options: ColorPickerOptions): void;
    _texts: {
        title: string;
        saturation: string;
        hue: string;
        opacity: string;
        hex: string;
        eyedropper: string;
        recent: string;
    } & Partial<{
        title: string;
        saturation: string;
        hue: string;
        opacity: string;
        hex: string;
        eyedropper: string;
        recent: string;
    }>;
    /** Fecha e avisa `onClose(hex)` com a cor final. */
    close(): void;
    /**
     * @param {boolean} notify dispara `onClose` (so no fechamento de verdade:
     *   nao na reabertura da mesma instancia nem no destroy)
     */
    _teardown(notify: boolean): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    /** Cor atual (a ultima emitida), mesmo depois de fechar. */
    getValue(): string;
    /** Fecha sem disparar `onClose` (desmontagem nao e escolha do usuario). */
    destroy(): void;
    _alphaEnabled(): boolean;
    _paletteOpts(): {
        storageKey: string;
        palette: string[];
        maxRecent: number;
    };
    _setFromHex(hex: any): void;
    _computeHex(): string;
    /** Recalcula o hex, atualiza a UI e avisa o host se a cor mudou. */
    _commit(syncOpts: any): void;
    _createEl(): void;
    _q(sel: any): any;
    /** Leva o estado (hsv + alfa) para a UI. */
    _sync({ hex, opacity }?: {
        hex?: boolean;
        opacity?: boolean;
    }): void;
    _renderRecent(): void;
    _wireLocal(): void;
    _applyHexInput(input: any): void;
    _applyOpacityInput(input: any): void;
    _pickFromScreen(): Promise<void>;
    _onSliderKey(event: any): void;
    _startDrag(area: any, event: any): void;
    _stopDrag(): void;
    _wireGlobals(): void;
    /** Abaixo da ancora, alinhado pela esquerda; sobe se nao couber. */
    _position(): void;
}
export type ColorPickerOptions = {
    /**
     * elemento que abriu (de onde sai a posicao)
     */
    anchorEl: HTMLElement;
    /**
     * cor inicial (#rgb, #rrggbb ou #rrggbbaa); invalida vira #3b82f6
     */
    value?: string | undefined;
    /**
     * a cada mudanca de cor
     */
    onChange?: ((hex: string) => void) | undefined;
    /**
     * ao fechar, com a cor final (nao dispara ao reabrir a mesma instancia nem no destroy)
     */
    onClose?: ((hex: string) => void) | undefined;
    /**
     * mostra opacidade (padrao true); false = sempre #rrggbb
     */
    alpha?: boolean | undefined;
    /**
     * semente das ultimas cores (padrao DEFAULT_COLOR_PALETTE)
     */
    palette?: string[] | undefined;
    /**
     * chave do localStorage das ultimas cores
     */
    storageKey?: string | undefined;
    /**
     * quantas ultimas cores guardar (padrao 16)
     */
    maxRecent?: number | undefined;
    /**
     * mostra a secao de ultimas cores (padrao true)
     */
    showRecent?: boolean | undefined;
    /**
     * textos exibidos
     */
    texts?: Partial<typeof DEFAULT_TEXTS> | undefined;
};
declare namespace DEFAULT_TEXTS {
    let title: string;
    let saturation: string;
    let hue: string;
    let opacity: string;
    let hex: string;
    let eyedropper: string;
    let recent: string;
}
export {};
