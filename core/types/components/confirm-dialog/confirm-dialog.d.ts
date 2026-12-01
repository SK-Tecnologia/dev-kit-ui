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
    overlay: HTMLDivElement;
    content: Element;
    titleEl: Element;
    messageEl: Element;
    iconWrap: Element;
    btnCancel: Element;
    btnConfirm: Element;
    /** @type {((resultado: boolean) => void)|null} */
    _fechar: ((resultado: boolean) => void) | null;
    _ensureDom(): void;
    /**
     * @param {'danger'|'warning'|'info'} type
     * @returns {{icon: string, iconClass: string, confirmClass: string}}
     */
    _tema(type: "danger" | "warning" | "info"): {
        icon: string;
        iconClass: string;
        confirmClass: string;
    };
    _setIcon(name: any): void;
    /**
     * @param {ConfirmDialogOptions=} options
     * @returns {Promise<boolean>}
     */
    open(options?: ConfirmDialogOptions | undefined): Promise<boolean>;
    /**
     * Fecha o dialogo aberto por esta instancia, resolvendo a Promise de
     * open() com `false` (como "cancelar"). Seguro sem dialogo aberto.
     */
    close(): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    /**
     * Fecha (resolvendo false) e remove o overlay DESTA instancia do body. Um
     * open() depois recria o DOM; outras instancias nao sao afetadas.
     */
    destroy(): void;
}
export default ConfirmDialog;
export type ConfirmDialogOptions = {
    title?: string | undefined;
    message?: string | undefined;
    type?: ("danger" | "warning" | "info") | undefined;
    confirmText?: string | undefined;
    cancelText?: string | undefined;
    onlyOk?: boolean | undefined;
};
