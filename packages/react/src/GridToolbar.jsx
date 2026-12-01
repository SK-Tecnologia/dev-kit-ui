import {forwardRef} from 'react';
import {GridToolbar as GridToolbarCore} from '@sk-tecnologia/dev-kit-ui';
import {useCallbacks} from './internal/useMontagem.js';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = ['title', 'subtitle', 'menuOpen', 'menuItems', 'extraButtons', 'labels'];
const CALLBACKS = [
    'onMenuItemClick', 'add', 'save', 'delete', 'duplicate', 'refresh', 'config', 'toggleMenu', 'print'
];

/**
 * Barra de ações de listagem: título/subtítulo, pesquisa e botões-ícone.
 * CADA BOTÃO SÓ APARECE SE A CALLBACK FOR PASSADA (`add`, `save`, `delete`,
 * `duplicate`, `refresh`, `config`, `toggleMenu`, `print`). Botões próprios da
 * tela vão em `extraButtons: [{icon, title, onClick}]`.
 *
 *   <GridToolbar title="Ordens" add={novo} refresh={recarregar}
 *                search={{value: termo, onChange: setTermo}} />
 *
 * `search.onChange`/`onClear` podem ser inline; só `value`, `placeholder`
 * e `debounceMs` redesenham a barra - e o foco/cursor do campo de pesquisa
 * sobrevive ao redesenho. `extraButtons` e `labels` são comparados por
 * referência: memoize-os se a tela re-renderiza com frequência.
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').GridToolbarOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const GridToolbar = forwardRef(function GridToolbar(props, ref) {
    const p = props.search;
    const cbsPesquisa = useCallbacks(p || {}, ['onChange', 'onClear']);
    const temPesquisa = !!p;

    const containerRef = useWrapper({
        criar: () => new GridToolbarCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        montar: (inst, el, opcoes) => {
            if (temPesquisa) {
                opcoes.search = Object.assign(
                    {value: p.value, placeholder: p.placeholder, debounceMs: p.debounceMs},
                    cbsPesquisa
                );
            }
            inst.options = opcoes;
            inst.mount(el);
        },
        depsExtras: [temPesquisa, p?.value, p?.placeholder, p?.debounceMs, cbsPesquisa]
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default GridToolbar;
