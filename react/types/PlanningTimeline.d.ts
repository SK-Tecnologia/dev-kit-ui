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
export const PlanningTimeline: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").PlanningTimelineOptions & {
    rows?: any[];
    columns?: any[];
    bars?: any[];
    context?: any;
    dragDrop?: {
        connect: Function;
    };
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
}>>;
export default PlanningTimeline;
