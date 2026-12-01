import {forwardRef} from 'react';
import {LazySections as LazySectionsCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

// `className` NAO vai para o core: no React ele fica na <div> container (como
// em todo wrapper), o que ja permite estilizar a raiz. `sectionClassName`,
// `headerClassName` e `renderTitle` vao, e por referencia (memoize funcoes).
const DADOS = [
    'sections', 'emptyText', 'errorText', 'loadingText', 'retryText', 'gridOptions',
    'sectionClassName', 'headerClassName', 'renderTitle'
];
// `loadSection` entra aqui de propósito: vira função estável que chama a
// versão mais nova da prop, então uma arrow inline não re-monta nem recarrega
// nada. Para buscar de novo (ex.: o registro pai mudou), use `ref.reload()`.
const CALLBACKS = ['loadSection', 'onToggle', 'onRowSelect', 'onRowOpen', 'onStatusChange'];

/**
 * Cards recolhíveis, cada um com uma grade somente leitura carregada sob
 * demanda no primeiro expandir.
 *
 *   const ref = useRef();
 *   <LazySections ref={ref}
 *                 sections={[{id: 'pecas', title: 'Peças'}]}
 *                 loadSection={(s, {signal}) => api.listar(s.id, {signal})}
 *                 onRowOpen={(row, section) => abrir(section.id, row)} />
 *   ref.current.reload();
 *
 * Trocar `sections` (mesmo com um array novo a cada render) preserva o estado
 * e o cache de cada seção pelo `id`. O `ref` expõe `{instance, reload,
 * expand, collapse}`.
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').LazySectionsOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, reload: (id?: string|number) => void, expand: (id: string|number) => void, collapse: (id: string|number) => void}>>}
 */
export const LazySections = forwardRef(function LazySections(props, ref) {
    const containerRef = useWrapper({
        criar: () => new LazySectionsCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        metodos: {
            reload: (inst, id) => inst.reload(id),
            expand: (inst, id) => inst.expand(id),
            collapse: (inst, id) => inst.collapse(id)
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default LazySections;
