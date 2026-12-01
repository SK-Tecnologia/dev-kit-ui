import {forwardRef} from 'react';
import {FileGallery as FileGalleryCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = ['items', 'selectedItemKey', 'emptyText', 'getItemKey', 'iconByType'];
const CALLBACKS = ['onSelect', 'onDownload'];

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
export const FileGallery = forwardRef(function FileGallery(props, ref) {
    const containerRef = useWrapper({
        criar: () => new FileGalleryCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default FileGallery;
