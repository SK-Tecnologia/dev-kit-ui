import {forwardRef} from 'react';
import {ResourceSchedule as ResourceScheduleCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const CALLBACKS = ['onCardSelect', 'onCardMove', 'onCellClick'];

/**
 * Grid "linhas x colunas" com N cartões empilháveis por célula - vários
 * itens no mesmo recurso no mesmo dia. Recebe `rows`, `columns` e `cards`
 * prontos; `context` é o do core (`capacityByCell`, `selectedId`).
 *
 * Para mover cartões, passe um `dragDrop` criado com
 * `useResourceScheduleDragDrop` - ele assume o `onCardMove`:
 *
 *   const dd = useResourceScheduleDragDrop({getCards: () => cards, onCardMove: salvar});
 *   <ResourceSchedule rows={recursos} columns={dias} cards={cards} dragDrop={dd} />
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').ResourceScheduleOptions & {rows?: Object[], columns?: Object[], cards?: Object[], context?: Object, dragDrop?: {connect: Function}, className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const ResourceSchedule = forwardRef(function ResourceSchedule(props, ref) {
    const {rows, columns, cards, context, dragDrop} = props;
    const containerRef = useWrapper({
        criar: () => new ResourceScheduleCore({}),
        props,
        dados: [],
        callbacks: CALLBACKS,
        ref,
        montar: (inst, el, opcoes, primeira) => {
            inst.options = opcoes;
            if (dragDrop) {
                dragDrop.connect(inst);
            }
            if (primeira) {
                inst.mount(el);
            }
            inst.render(rows || [], columns || [], cards || [], context || {});
        },
        depsExtras: [rows, columns, cards, context, dragDrop]
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default ResourceSchedule;
