import {forwardRef} from 'react';
import {LinkedTabs as LinkedTabsCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

// `tabs` traz funções (load, save, remove...) dentro dos objetos: elas são
// lidas no momento da chamada, então uma aba nova com as mesmas funções não
// recarrega nada (o estado é preservado por `id`). Para buscar de novo, use
// `ref.current.reload()`; para trocar de registro pai, mude `context`.
const DADOS = [
    'tabs', 'display', 'activeTab', 'lookups', 'autocomplete', 'searchStore', 'readOnly', 'getRowKey', 'gridOptions', 'plainGrid', 'fieldLayout',
    'booleanValues', 'fieldTexts', 'texts', 'searchModal', 'confirmDialog', 'errorTitle', 'successTitle'
];
const CALLBACKS = ['onConfigure', 'onTabChange', 'onToggle', 'onCountChange', 'onRowSelect', 'onRowOpen', 'onError', 'onSuccess'];

/**
 * Abas de vínculo de um registro: carga sob demanda, contador e CRUD por aba.
 *
 *   const abas = useRef(null);
 *   <LinkedTabs ref={abas} context={pedido}
 *               tabs={[{id: 'itens', title: 'Itens', fields, load, save, remove}]}
 *               onConfigure={abrirEditor} />
 *   abas.current.reload('itens');
 *
 * Trocar a referência de `context` zera as abas e recarrega as abertas.
 * O `ref` expõe `{instance, reload(id?), save(id), setActiveTab(id), getActiveTab(), getRows(id)}`.
 */
export const LinkedTabs = forwardRef(function LinkedTabs(props, ref) {
    const containerRef = useWrapper({
        criar: () => new LinkedTabsCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        depsExtras: [props.context],
        montar: (inst, el, opcoes, primeira) => {
            const mudouContexto = !primeira && inst.options.context !== props.context;
            inst.options = {...opcoes, context: props.context};
            if (mudouContexto) {
                inst.setContext(props.context);
            }
            inst.mount(el);
        },
        metodos: {
            reload: (inst, id) => inst.reload(id),
            save: (inst, id) => inst.save(id),
            setActiveTab: (inst, id) => inst.setActiveTab(id),
            getActiveTab: (inst) => inst.getActiveTab(),
            getRows: (inst, id) => inst.getRows(id)
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default LinkedTabs;
