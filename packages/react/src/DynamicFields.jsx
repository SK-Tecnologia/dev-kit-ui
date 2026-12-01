import {forwardRef} from 'react';
import {DynamicFields as DynamicFieldsCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = [
    'groups', 'data', 'lookupFields', 'descriptionField', 'placeholders', 'idPrefix', 'emptyText', 'texts',
    'booleanValues'
];
const CALLBACKS = ['onFieldChange', 'onLookupOpen'];

/**
 * Grupos de campos montados a partir de configuração: texto, lookup com
 * lupa, data/hora, lista, número, caixa de texto.
 *
 * Atenção ao contrato do core: o objeto `data` é MUTADO no lugar a cada
 * alteração, e `onFieldChange(field, value)` avisa. Trocar a REFERÊNCIA de
 * `data` (ou de `groups`) redesenha os campos; mutar o mesmo objeto não.
 *
 *   const campos = useRef(null);
 *   <DynamicFields ref={campos} groups={groups} data={registro}
 *                  onFieldChange={() => setSujo(true)} />
 *   campos.current.getValues();
 *
 * @type {import('react').ForwardRefExoticComponent<import('@sk-tecnologia/dev-kit-ui').DynamicFieldsOptions & {className?: string, style?: Object} & import('react').RefAttributes<{instance: any, getValues: () => Object}>>}
 */
export const DynamicFields = forwardRef(function DynamicFields(props, ref) {
    const containerRef = useWrapper({
        criar: () => new DynamicFieldsCore({}),
        props,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        metodos: {
            getValues: (inst) => inst.getValues()
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default DynamicFields;
