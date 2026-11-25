import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {SkInfoCard as SkInfoCardCore} from '@sk-ui/core';

/**
 * Card "ícone + título + corpo".
 *
 * Em React prefira `children` (JSX de verdade, escapado pelo React) a
 * `corpoHtml` — este existe para paridade com o core e injeta HTML cru, então
 * só passe conteúdo que você mesmo gerou.
 *
 * Com `children`, o core desenha só o chassi (header + área de corpo vazia) e
 * o React renderiza os filhos dentro dela via portal — sem innerHTML, sem
 * perder estado nem eventos do React.
 *
 * O portal aponta para um `<div>` NOSSO, criado uma única vez e reanexado ao
 * corpo a cada remontagem do chassi. Apontar direto para o
 * `.sk-info-card-corpo` do core não serve: o core recria esse nó a cada
 * `mount()`, e trocar o container de um portal faz o React desmontar e montar
 * os children de novo — qualquer estado dentro do card se perderia só porque
 * o título mudou.
 *
 * @param {Object} props
 * @param {string=} props.icone nome do ícone no registry do core
 * @param {string} props.titulo
 * @param {string=} props.corpoHtml HTML cru (ignorado quando há children)
 * @param {string=} props.acoesHtml HTML cru para a área de ações do header
 * @param {import('react').ReactNode=} props.children
 * @param {string=} props.className
 */
export function SkInfoCard({icone, titulo, corpoHtml, acoesHtml, children, className}) {
    const containerRef = useRef(null);
    const instanciaRef = useRef(null);
    const portalRef = useRef(null);
    const [pronto, setPronto] = useState(false);
    const usaChildren = children != null;

    if (usaChildren && !portalRef.current && typeof document !== 'undefined') {
        portalRef.current = document.createElement('div');
        // display:contents para o nó de ancoragem não criar uma caixa a mais
        // entre o corpo do card e o conteúdo.
        portalRef.current.style.display = 'contents';
    }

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

        if (usaChildren) {
            container.querySelector('.sk-info-card-corpo').appendChild(portalRef.current);
            setPronto(true);
        } else {
            setPronto(false);
        }
    }, [icone, titulo, corpoHtml, acoesHtml, usaChildren]);

    return (
        <div ref={containerRef} className={className}>
            {pronto && portalRef.current ? createPortal(children, portalRef.current) : null}
        </div>
    );
}

export default SkInfoCard;
