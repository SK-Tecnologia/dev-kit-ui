import {forwardRef} from 'react';
import {DynamicPanel as DynamicPanelCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = [
    'layout', 'mode', 'activeTab', 'visibleTabs', 'collapsible', 'data',
    'lookupFields', 'descriptionField', 'placeholders', 'idPrefix', 'emptyText', 'texts',
    'autocomplete', 'resolveCode', 'suggestOptions', 'searchModal', 'searchStore'
];
// `load` entra como callback estável: trocar a identidade da função não
// recarrega o layout (use `ref.current.reload()` para isso).
const CALLBACKS = ['load', 'onTabChange', 'onFieldChange', 'onLookupOpen', 'onLookupError', 'lookupSearch', 'onLoad', 'onLoadError'];

/**
 * `lookupSearch` vira callback estável: na forma objeto `{[field]: fn}`, é
 * convertida numa função que lê o objeto do último render.
 */
function comLookupSearch(props) {
    const ls = props.lookupSearch;
    if (ls && typeof ls === 'object') {
        return {...props, lookupSearch: (field) => ls[field] || null};
    }
    return props;
}

/**
 * Painel de abas x grupos x campos a partir de um layout (formato do
 * FieldLayoutEditor), em modo 'tabs' (uma aba por vez) ou 'sections' (várias
 * abas ao mesmo tempo).
 *
 * Como no DynamicFields, `data` é MUTADO no lugar; trocar a referência de
 * `data`/`layout` redesenha.
 *
 *   const painel = useRef(null);
 *   <DynamicPanel ref={painel} layout={layout} data={registro}
 *                 onTabChange={setAba} onFieldChange={() => setSujo(true)} />
 *   painel.current.getValues();
 *   painel.current.setActiveTab('exec');
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').DynamicPanelOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, getValues: () => Object, setActiveTab: (id: string) => boolean, getActiveTab: () => string|null, reload: () => Promise<void>}>>}
 */
export const DynamicPanel = forwardRef(function DynamicPanel(props, ref) {
    const containerRef = useWrapper({
        criar: () => new DynamicPanelCore({}),
        props: comLookupSearch(props),
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        metodos: {
            getValues: (inst) => inst.getValues(),
            setActiveTab: (inst, id) => inst.setActiveTab(id),
            getActiveTab: (inst) => inst.getActiveTab(),
            reload: (inst) => inst.reload()
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default DynamicPanel;
