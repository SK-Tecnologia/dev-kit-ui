import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {SkInfoCard as SkInfoCardCore} from '@sk-ui/core';

/**
 * Card "icone + titulo + corpo".
 *
 * Em React prefira `children` (JSX de verdade, escapado pelo React) a
 * `corpoHtml` - este existe para paridade com o core e injeta HTML cru, entao
 * so passe conteudo que voce mesmo gerou.
 *
 * Com `children`, o core desenha so o chassi (header + area de corpo vazia) e
 * o React renderiza os filhos dentro dela via portal - sem innerHTML, sem
 * perder estado nem eventos do React.
 *
 * @param {Object} props
 * @param {string=} props.icone nome do icone no registry do core
 * @param {string} props.titulo
 * @param {string=} props.corpoHtml HTML cru (ignorado quando ha children)
 * @param {string=} props.acoesHtml HTML cru para a area de acoes do header
 * @param {import('react').ReactNode=} props.children
 * @param {string=} props.className
 */
export function SkInfoCard({icone, titulo, corpoHtml, acoesHtml, children, className}) {
    const containerRef = useRef(null);
    const instanciaRef = useRef(null);
    const [corpoEl, setCorpoEl] = useState(null);
    const usaChildren = children != null;

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }
        if (!instanciaRef.current) {
            instanciaRef.current = new SkInfoCardCore(container);
        }
        instanciaRef.current.container = container;
        instanciaRef.current.mount({
            icone,
            titulo,
            acoesHtml,
            corpoHtml: usaChildren ? '' : (corpoHtml || '')
        });
        setCorpoEl(usaChildren ? container.querySelector('.sk-info-card-corpo') : null);
    }, [icone, titulo, corpoHtml, acoesHtml, usaChildren]);

    return (
        <div ref={containerRef} className={className}>
            {corpoEl ? createPortal(children, corpoEl) : null}
        </div>
    );
}

export default SkInfoCard;
