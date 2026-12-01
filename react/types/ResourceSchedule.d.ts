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
export const ResourceSchedule: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").ResourceScheduleOptions & {
    rows?: any[];
    columns?: any[];
    cards?: any[];
    context?: any;
    dragDrop?: {
        connect: Function;
    };
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
}>>;
export default ResourceSchedule;
