import {BADGE_VARIANTS} from '@sk-tecnologia/dev-kit-ui';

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
export function Badge({text, variant, color, background, title, className, children}) {
    const conteudo = children != null ? children : text;
    if (conteudo == null || conteudo === '') {
        return null;
    }
    const v = BADGE_VARIANTS.includes(variant) ? variant : 'neutral';
    const style = {};
    if (color) {
        style['--dk-badge-color'] = color;
    }
    if (background) {
        style['--dk-badge-bg'] = background;
    }
    return (
        <span className={'dk-badge dk-badge--' + v + (className ? ' ' + className : '')}
              style={Object.keys(style).length ? style : undefined}
              title={title}>
            {conteudo}
        </span>
    );
}

export default Badge;
