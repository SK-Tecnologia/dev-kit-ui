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
export const DayBoard: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").DayBoardOptions & {
    dragDrop?: {
        connect: Function;
    };
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
    mountPalette: (el: HTMLElement) => void;
}>>;
export default DayBoard;
