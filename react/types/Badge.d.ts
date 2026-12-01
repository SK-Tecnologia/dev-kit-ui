/**
 * Etiqueta de status — o mesmo `.dk-badge` de `renderBadge()` do core, em JSX.
 * Não há instância do core por trás: `renderBadge` é função pura de HTML, e
 * em React o elemento é desenhado direto (o texto é escapado pelo React).
 *
 *   <Badge variant="success">Fechada</Badge>
 *   <Badge text="Lubrificação" color="#7c3aed" background="#f5f3ff" />
 *
 * Em célula de `<DataGrid>`, `columns[].format` devolve string: use
 * `renderBadge` do core com `html: true`.
 *
 * @param {Object} props
 * @param {string|number=} props.text usado quando não há children
 * @param {'neutral'|'info'|'success'|'warning'|'danger'|'brand'=} props.variant default 'neutral'
 * @param {string=} props.color vira `--dk-badge-color`
 * @param {string=} props.background vira `--dk-badge-bg`
 * @param {string=} props.title
 * @param {string=} props.className
 * @param {import('react').ReactNode=} props.children
 */
export function Badge({ text, variant, color, background, title, className, children }: {
    text?: (string | number) | undefined;
    variant?: ("neutral" | "info" | "success" | "warning" | "danger" | "brand") | undefined;
    color?: string | undefined;
    background?: string | undefined;
    title?: string | undefined;
    className?: string | undefined;
    children?: import("react").ReactNode | undefined;
}): import("react").JSX.Element;
export default Badge;
