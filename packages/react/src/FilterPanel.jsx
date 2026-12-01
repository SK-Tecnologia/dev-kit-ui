import {forwardRef} from 'react';
import {FilterPanel as FilterPanelCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = ['sections', 'footerButtons', 'searchModal', 'texts', 'autocomplete', 'suggestOptions', 'searchStore'];
const CALLBACKS = ['onApply'];

/**
 * Painel lateral de "Filtros rápidos" dirigido por configuração (seções x
 * campos), com accordion, "Aplicar" no topo e botões de rodapé.
 *
 * Não controlado, como um `<form>`: o que o usuário digita vive no DOM, e o
 * React só fica sabendo no `onApply(values)`. `initialValues` e
 * `defaultOpenSection` valem só na montagem (como `defaultValue`); para ler ou
 * limpar depois, use o ref:
 *
 *   const filtros = useRef(null);
 *   <FilterPanel ref={filtros} sections={sections} onApply={recarregar} />
 *   filtros.current.getValues(); filtros.current.clear(); filtros.current.openSection(1);
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').FilterPanelOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, getValues: () => Object, clear: () => void, openSection: (i: number) => void}>>}
 */
export const FilterPanel = forwardRef(function FilterPanel(props, ref) {
    const containerRef = useWrapper({
        criar: () => new FilterPanelCore({
            initialValues: props.initialValues,
            defaultOpenSection: props.defaultOpenSection
        }),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        montar: (inst, el, opcoes) => {
            // Preserva o que o construtor guardou (initialValues/defaultOpenSection).
            inst.options = Object.assign({}, inst.options, opcoes);
            inst.mount(el);
        },
        metodos: {
            getValues: (inst) => inst.getValues(),
            clear: (inst) => inst.clear(),
            openSection: (inst, index) => inst.openSection(index)
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default FilterPanel;
