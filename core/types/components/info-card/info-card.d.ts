/**
 * @typedef {Object} InfoCardOptions
 * @property {string=} icon nome do iconSvg (registry da lib ou alias Ionicons)
 * @property {string} title texto do titulo - ESCAPADO pelo componente (antes
 *   ia cru para o innerHTML). Para HTML no header use `actionsHtml`
 * @property {string=} bodyHtml HTML ja montado pelo host
 * @property {string=} actionsHtml fica a direita do titulo, no header
 * @property {string=} emptyText texto exibido com o corpo vazio
 *   (padrao 'Nenhuma informação.')
 */
export class InfoCard {
    /** @param {InfoCardOptions=} options */
    constructor(options?: InfoCardOptions | undefined);
    /** @type {InfoCardOptions} */
    options: InfoCardOptions;
    /** @type {HTMLElement|null} */
    container: HTMLElement | null;
    /**
     * Desenha o card no container (o card ocupa o container inteiro - quem
     * chama decide o wrapper/gap entre varios cards empilhados). Chamar de novo
     * substitui o conteudo; sem argumento, redesenha no container atual.
     * @param {HTMLElement=} containerEl
     */
    mount(containerEl?: HTMLElement | undefined): void;
    /** Limpa o container. */
    destroy(): void;
}
export default InfoCard;
export type InfoCardOptions = {
    /**
     * nome do iconSvg (registry da lib ou alias Ionicons)
     */
    icon?: string | undefined;
    /**
     * texto do titulo - ESCAPADO pelo componente (antes
     * ia cru para o innerHTML). Para HTML no header use `actionsHtml`
     */
    title: string;
    /**
     * HTML ja montado pelo host
     */
    bodyHtml?: string | undefined;
    /**
     * fica a direita do titulo, no header
     */
    actionsHtml?: string | undefined;
    /**
     * texto exibido com o corpo vazio
     * (padrao 'Nenhuma informação.')
     */
    emptyText?: string | undefined;
};
