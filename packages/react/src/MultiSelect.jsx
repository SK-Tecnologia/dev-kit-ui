import {forwardRef, useState} from 'react';
import {MultiSelect as MultiSelectCore} from '@sk-tecnologia/dev-kit-ui';
import {useWrapper} from './internal/useWrapper.js';

const DADOS = [
    'options', 'value', 'placeholder', 'allLabel', 'selectAllLabel', 'showSelectAll', 'selectedText',
    'searchable', 'searchPlaceholder', 'emptyText', 'maxTagCount', 'disabled'
];
const CALLBACKS = ['onChange'];

/**
 * Dropdown de seleção múltipla, controlado: `value` vem do estado do pai e
 * `onChange(values)` avisa a intenção de mudar. Se o pai ignorar o
 * `onChange`, a marcação volta para o `value` da prop (como um `<input value>`
 * do React) - a lista continua aberta durante esse vai-e-volta.
 *
 *   const [sit, setSit] = useState(['A']);
 *   <MultiSelect options={[{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}]}
 *                value={sit} onChange={setSit} searchable />
 *
 * Todas as opções de `MultiSelectOptions` do core são aceitas como props com
 * o mesmo nome. O `ref` expõe `{instance, open(), close(), getValues()}`.
 *
 * @type {import('react').ForwardRefExoticComponent<Object & import('react').RefAttributes<Object>>}
 */
export const MultiSelect = forwardRef(function MultiSelect(props, ref) {
    // Bombeado a cada mudança do usuário: força o re-mount com o `value` da
    // prop mesmo quando o pai não atualiza o estado.
    const [sincronizacoes, setSincronizacoes] = useState(0);

    const propsComSync = {
        ...props,
        onChange: (values) => {
            if (typeof props.onChange === 'function') {
                props.onChange(values);
            }
            setSincronizacoes((n) => n + 1);
        }
    };

    const containerRef = useWrapper({
        criar: () => new MultiSelectCore({}),
        props: propsComSync,
        dados: DADOS,
        callbacks: CALLBACKS,
        ref,
        depsExtras: [sincronizacoes],
        metodos: {
            open: (inst) => inst.open(),
            close: (inst) => inst.close(),
            getValues: (inst) => inst.getValues()
        }
    });
    return <div ref={containerRef} className={props.className} style={props.style} />;
});

export default MultiSelect;
