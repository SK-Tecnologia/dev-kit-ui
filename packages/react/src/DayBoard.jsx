import {forwardRef} from 'react';
import {DayBoard as DayBoardCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = ['columns', 'cards', 'resources', 'selectedId', 'texts'];
const CALLBACKS = ['onCardSelect', 'onCardMove', 'onResourceDrop', 'onChipRemove', 'onChipHighlight'];

/**
 * Quadro "uma coluna por dia": cartões arrastáveis entre colunas e uma paleta
 * de recursos que, soltos num cartão, viram chips nele. Com `resources`, a
 * paleta sai à esquerda das colunas; para desenhá-la em outro lugar use
 * `ref.current.mountPalette(el)`.
 *
 * Para as regras de arrasto (soltar na mesma coluna, recurso já alocado),
 * passe um `dragDrop` criado com `useDayBoardDragDrop` - ele assume o
 * `onCardMove` e o `onResourceDrop`:
 *
 *   const dd = useDayBoardDragDrop({getCards: () => cards, onCardMove: mover, onResourceDrop: alocar});
 *   <DayBoard columns={dias} cards={cards} resources={recursos} dragDrop={dd}
 *             onChipRemove={remover} onChipHighlight={destacar} />
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').DayBoardOptions & {dragDrop?: {connect: Function}, className?: string, style?: Object} & import('react').RefAttributes<{instance: any, mountPalette: (el: HTMLElement) => void}>>}
 */
export const DayBoard = forwardRef(function DayBoard(props, ref) {
    const {dragDrop} = props;
    const containerRef = useWrapper({
        criar: () => new DayBoardCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        montar: (inst, el, opcoes) => {
            inst.options = opcoes;
            if (dragDrop) {
                dragDrop.connect(inst);
            }
            inst.mount(el);
        },
        depsExtras: [dragDrop],
        metodos: {
            mountPalette: (inst, el) => inst.mountPalette(el)
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default DayBoard;
