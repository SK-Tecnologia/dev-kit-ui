import {forwardRef} from 'react';
import {PlanningTimeline as PlanningTimelineCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = ['warningTooltip'];
const CALLBACKS = ['onBarSelect', 'onCellClick', 'onBarMove'];

/**
 * Grid "linhas x colunas de data" com barras arrastáveis (metade direita de
 * uma tela Gantt). Recebe `rows`, `columns` e `bars` prontos e desenha;
 * `context` é o do core (`selectedId`).
 *
 * Para mover barras preservando a duração, passe um `dragDrop` criado com
 * `usePlanningTimelineDragDrop` - ele assume o `onBarMove`:
 *
 *   const dd = usePlanningTimelineDragDrop({getBars: () => bars, onBarMove: salvar});
 *   <PlanningTimeline rows={rows} columns={columns} bars={bars} dragDrop={dd} />
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').PlanningTimelineOptions & {rows?: Object[], columns?: Object[], bars?: Object[], context?: Object, dragDrop?: {connect: Function}, className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const PlanningTimeline = forwardRef(function PlanningTimeline(props, ref) {
    const {rows, columns, bars, context, dragDrop} = props;
    const containerRef = useWrapper({
        criar: () => new PlanningTimelineCore({}),
        props,
        dados: DADOS,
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
            inst.render(rows || [], columns || [], bars || [], context || {});
        },
        depsExtras: [rows, columns, bars, context, dragDrop]
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default PlanningTimeline;
