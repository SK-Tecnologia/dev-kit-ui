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
export function InfoCard({ icon, title, bodyHtml, actionsHtml, emptyText, children, className }: {
    icon?: string | undefined;
    title: string;
    bodyHtml?: string | undefined;
    actionsHtml?: string | undefined;
    emptyText?: string | undefined;
    children?: import("react").ReactNode | undefined;
    className?: string | undefined;
}): import("react").JSX.Element;
export default InfoCard;
