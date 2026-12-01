import {forwardRef} from 'react';
import {FormToolbar as FormToolbarCore} from '@sk-tecnologia/dev-kit-ui';
import {useCallbacks} from './internal/useMontagem.js';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = [
    'readOnly', 'hideAdd', 'hideDelete', 'hasForm', 'formMode',
    'hasRecord', 'total', 'currentIndex', 'hideConfig', 'menuOpen', 'menuItems', 'labels',
    'extraButtons', 'icons'
];

/**
 * Faixa de botões de formulário: alternar grade/formulário, CRUD, navegação
 * entre registros, engrenagem e menu de ações.
 *
 * Só desenha e dispara: o estado (índice, modo, total) vem das props.
 * `actions` é o mapa ação → callback do core (`toggleMode`, `add`, `first`,
 * `previous`, `next`, `last`, `duplicate`, `save`, `delete`, `refresh`,
 * `config`, `toggleMenu`); pode ser um objeto novo a cada render, assim como
 * `onMenuItemClick(item)`.
 *
 * Botões próprios da tela vão em `extraButtons: [{icon, title, onClick,
 * variant, disabled, badge}]` (mesmo formato do GridToolbar; `badge` é um
 * contador no canto). `icons` troca ícones por ação e o do toggleMode por
 * estado (`{toGrid, toForm}`). Os dois são comparados por referência:
 * memoize-os se a tela re-renderiza com frequência.
 *
 *   <FormToolbar hasForm formMode={modo === 'form'} total={12}
 *                currentIndex={i} hasRecord actions={{next: () => setI(i + 1)}} />
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').FormToolbarOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any}>>}
 */
export const FormToolbar = forwardRef(function FormToolbar(props, ref) {
    const actions = props.actions || {};
    const acoesEstaveis = useCallbacks(actions, Object.keys(actions));

    const containerRef = useWrapper({
        criar: () => new FormToolbarCore({}),
        props,
        dados: DADOS,
        callbacks: ['onMenuItemClick'],
        ref,
        montar: (inst, el, opcoes) => {
            opcoes.actions = acoesEstaveis;
            inst.options = opcoes;
            inst.mount(el);
        },
        depsExtras: [acoesEstaveis]
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default FormToolbar;
