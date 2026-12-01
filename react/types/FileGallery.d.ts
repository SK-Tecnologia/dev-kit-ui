/**
 * Mosaico de documentos: imagem vira miniatura, os demais tipos viram ícone
 * por extensão. Clicar no cartão só SELECIONA; baixar é pelo botão próprio.
 *
 *   <FileGallery items={anexos} selectedItemKey={sel}
 *                onSelect={(item) => setSel(item?.id ?? null)}
 *                onDownload={(item) => baixar(item.url)} />
 *
 * Sem `onDownload`, o core baixa sozinho por `fetch(item.url)`.
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').FileGalleryOptions & {onSelect?: Function, onDownload?: Function, className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const FileGallery: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").FileGalleryOptions & {
    onSelect?: Function;
    onDownload?: Function;
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
}>>;
export default FileGallery;
