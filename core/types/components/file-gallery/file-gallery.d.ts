export namespace IMAGE_TYPES {
    let PNG: boolean;
    let JPEG: boolean;
    let JPG: boolean;
    let GIF: boolean;
    let WEBP: boolean;
}
export namespace FILE_TYPE_ICONS {
    namespace PDF {
        let icon: string;
        let variant: string;
    }
    namespace DOC {
        let icon_1: string;
        export { icon_1 as icon };
        let variant_1: string;
        export { variant_1 as variant };
    }
    namespace DOCX {
        let icon_2: string;
        export { icon_2 as icon };
        let variant_2: string;
        export { variant_2 as variant };
    }
    namespace XLS {
        let icon_3: string;
        export { icon_3 as icon };
        let variant_3: string;
        export { variant_3 as variant };
    }
    namespace XLSX {
        let icon_4: string;
        export { icon_4 as icon };
        let variant_4: string;
        export { variant_4 as variant };
    }
    namespace CSV {
        let icon_5: string;
        export { icon_5 as icon };
        let variant_5: string;
        export { variant_5 as variant };
    }
    namespace XML {
        let icon_6: string;
        export { icon_6 as icon };
        let variant_6: string;
        export { variant_6 as variant };
    }
    namespace JSON {
        let icon_7: string;
        export { icon_7 as icon };
        let variant_7: string;
        export { variant_7 as variant };
    }
}
/**
 * @typedef {Object} FileGalleryItem
 * @property {string|number=} id chave default do item
 * @property {string=} name rotulo no rodape do cartao e nome sugerido no download
 * @property {string=} type extensao (PNG, PDF, XLSX...)
 * @property {string=} url URL pronta - o componente nao monta endpoint
 */
/**
 * @typedef {Object} FileGalleryOptions
 * @property {FileGalleryItem[]=} items
 * @property {string|number|null=} selectedItemKey
 * @property {string=} emptyText texto do estado vazio
 * @property {(item: FileGalleryItem) => (string|number)=} getItemKey default item.id
 * @property {Record<string, {icon: string, variant: string}>=} iconByType
 * @property {(item: FileGalleryItem|null) => void=} onSelect
 *   recebe null quando o clique DESselecionou o cartao que estava ativo
 * @property {(item: FileGalleryItem) => void=} onDownload quando informado,
 *   substitui o download interno (fetch + Blob). E chamado mesmo para item
 *   sem `url`: o host decide como obter o arquivo
 */
export class FileGallery {
    /**
     * Forca o download (em vez de so abrir numa aba) buscando o conteudo via
     * fetch e disparando um `<a download>` sobre o Blob.
     *
     * Depende de o servidor remoto permitir fetch cross-origin. Se falhar
     * (CORS bloqueado, rede fora), cai para `window.open` como ultimo recurso:
     * o usuario ainda consegue salvar pela propria aba.
     *
     * Cancelamento: passe `{signal}` de um `AbortController`. Abortado, o
     * fetch rejeita com `AbortError` e a funcao devolve false SEM abrir aba
     * - cancelar nao e falha de CORS.
     *
     * Estatico para poder ser reusado fora de uma instancia.
     *
     * @param {string} url URL pronta
     * @param {string=} fileName nome sugerido
     * @param {{signal?: AbortSignal}=} opts
     * @returns {Promise<boolean>} true se baixou via Blob, false se caiu no
     *   fallback ou foi abortado
     */
    static downloadFile(url: string, fileName?: string | undefined, opts?: {
        signal?: AbortSignal;
    } | undefined): Promise<boolean>;
    /** @param {FileGalleryOptions=} options */
    constructor(options?: FileGalleryOptions | undefined);
    /** @type {FileGalleryOptions} */
    options: FileGalleryOptions;
    _host: any;
    _onClique: (ev: any) => void;
    _onTecla: (ev: any) => void;
    /**
     * Monta/remonta no host. Sem binding reativo: chame de novo depois de
     * alterar `.options`.
     * @param {HTMLElement} host
     */
    mount(host: HTMLElement): void;
    /**
     * UM listener no host, que sobrevive ao innerHTML dos cartoes ser refeito
     * a cada selecao. Na origem era um listener por cartao, religado a cada
     * render.
     */
    _wireEvents(): void;
    /** @param {FileGalleryItem} linha */
    _chaveDe(linha: FileGalleryItem): string | number;
    /** @param {string} chave @returns {FileGalleryItem|null} */
    _linhaPorChave(chave: string): FileGalleryItem | null;
    /** Clicar no cartao ja selecionado DESseleciona - e o toggle da origem. */
    _selecionar(chave: any): void;
    _baixar(chave: any): void;
    _render(): void;
    /** @returns {boolean} */
    _ehImagem(tipo: any): boolean;
    _montarCartao(linha: any, chave: any, selecionada: any): string;
    /** Solta o listener do host. */
    destroy(): void;
}
export default FileGallery;
export type FileGalleryItem = {
    /**
     * chave default do item
     */
    id?: (string | number) | undefined;
    /**
     * rotulo no rodape do cartao e nome sugerido no download
     */
    name?: string | undefined;
    /**
     * extensao (PNG, PDF, XLSX...)
     */
    type?: string | undefined;
    /**
     * URL pronta - o componente nao monta endpoint
     */
    url?: string | undefined;
};
export type FileGalleryOptions = {
    items?: FileGalleryItem[] | undefined;
    selectedItemKey?: (string | number | null) | undefined;
    /**
     * texto do estado vazio
     */
    emptyText?: string | undefined;
    /**
     * default item.id
     */
    getItemKey?: ((item: FileGalleryItem) => (string | number)) | undefined;
    iconByType?: Record<string, {
        icon: string;
        variant: string;
    }> | undefined;
    /**
     *   recebe null quando o clique DESselecionou o cartao que estava ativo
     */
    onSelect?: ((item: FileGalleryItem | null) => void) | undefined;
    /**
     * quando informado,
     * substitui o download interno (fetch + Blob). E chamado mesmo para item
     * sem `url`: o host decide como obter o arquivo
     */
    onDownload?: ((item: FileGalleryItem) => void) | undefined;
};
