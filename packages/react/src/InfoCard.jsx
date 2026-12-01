import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {InfoCard as InfoCardCore} from '@sk-tecnologia/dev-kit-ui';

/**
 * Card "ícone + título + corpo".
 *
 * Em React prefira `children` (JSX de verdade, escapado pelo React) a
 * `bodyHtml` — este existe para paridade com o core e injeta HTML cru, então
 * só passe conteúdo que você mesmo gerou.
 *
 * Com `children`, o core desenha só o chassi (header + área de corpo vazia) e
 * o React renderiza os filhos dentro dela via portal — sem innerHTML, sem
 * perder estado nem eventos do React.
 *
 * O portal aponta para um `<div>` NOSSO, criado uma única vez e reanexado ao
 * corpo a cada remontagem do chassi. Apontar direto para o
 * `.dk-info-card-body` do core não serve: o core recria esse nó a cada
 * `mount()`, e trocar o container de um portal faz o React desmontar e montar
 * os children de novo — qualquer estado dentro do card se perderia só porque
 * o título mudou.
 *
 * `emptyText` também vale com children: quando eles não renderizam nada
 * (`null`, `false`, lista vazia, componente que devolve `null`), o corpo ganha
 * a classe `dk-info-card-body--empty` e o texto aparece. Um MutationObserver
 * no nó do portal acompanha mudanças feitas pelos próprios children.
 *
 * @param {Object} props
 * @param {string=} props.icon nome do ícone no registry do core
 * @param {string} props.title
 * @param {string=} props.bodyHtml HTML cru (ignorado quando há children)
 * @param {string=} props.actionsHtml HTML cru para a área de ações do header
 * @param {string=} props.emptyText texto exibido com o corpo vazio
 * @param {import('react').ReactNode=} props.children
 * @param {string=} props.className
 */
export function InfoCard({icon, title, bodyHtml, actionsHtml, emptyText, children, className}) {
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
        portalRef.current.className = 'dk-info-card-portal';
    }

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }
        if (!instanciaRef.current) {
            instanciaRef.current = new InfoCardCore();
        }
        instanciaRef.current.options = {
            icon,
            title,
            actionsHtml,
            emptyText,
            bodyHtml: usaChildren ? '' : (bodyHtml || '')
        };
        instanciaRef.current.mount(container);

        if (usaChildren) {
            container.querySelector('.dk-info-card-body').appendChild(portalRef.current);
            setPronto(true);
        } else {
            setPronto(false);
        }
    }, [icon, title, bodyHtml, actionsHtml, emptyText, usaChildren]);

    // Com children, o nó do portal está sempre no corpo e o `:empty` do CSS
    // nunca casa: marca o vazio por classe, olhando o que o React renderizou.
    useEffect(() => {
        const portal = portalRef.current;
        if (!usaChildren || !pronto || !portal) {
            return undefined;
        }
        const atualizar = () => {
            const corpo = portal.parentElement;
            if (corpo) {
                corpo.classList.toggle('dk-info-card-body--empty', portal.childNodes.length === 0);
            }
        };
        atualizar();
        if (typeof MutationObserver === 'undefined') {
            return undefined;
        }
        const observador = new MutationObserver(atualizar);
        observador.observe(portal, {childList: true});
        return () => observador.disconnect();
    });

    return (
        <div ref={containerRef} className={className}>
            {pronto && portalRef.current ? createPortal(children, portalRef.current) : null}
        </div>
    );
}

export default InfoCard;
