import {useEffect, useRef, useState} from 'react';
import {CustomSelect} from '@sk-tecnologia/dev-kit-ui';

/**
 * Select estilizado, controlado.
 *
 * O core trabalha sobre um `<select>` nativo existente (esconde-o e insere um
 * widget ao lado). Aqui o `<select>` e suas `<option>` são criados
 * imperativamente dentro de um container que o React trata como folha — o
 * React nunca reconcilia esses filhos, então não há disputa pelo mesmo DOM.
 *
 * @param {Object} props
 * @param {string|number} props.value
 * @param {(value: string) => void} props.onChange
 * @param {Array<{value: string|number, label: string}>} props.options
 * @param {boolean=} props.disabled
 * @param {string=} props.id
 * @param {string=} props.className
 * @param {string=} props['aria-label']
 */
export function Select({value, onChange, options, disabled, id, className, ...resto}) {
    const containerRef = useRef(null);
    const selectRef = useRef(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    /**
     * Contador bombeado a cada escolha do usuário. Serve para forçar o efeito
     * de sincronização a rodar mesmo quando nenhuma prop mudou — é o que faz
     * o componente ser controlado de verdade: se o pai ignorar o `onChange`,
     * o widget volta para o `value` da prop, como um `<input value>` do React.
     */
    const [sincronizacoes, setSincronizacoes] = useState(0);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        const select = document.createElement('select');
        select.className = 'dk-form-input';
        if (id) {
            select.id = id;
        }
        if (resto['aria-label']) {
            select.setAttribute('aria-label', resto['aria-label']);
        }
        selectRef.current = select;

        const aoMudar = (e) => {
            onChangeRef.current?.(e.target.value);
            setSincronizacoes((n) => n + 1);
        };
        select.addEventListener('change', aoMudar);
        container.appendChild(select);

        return () => {
            select.removeEventListener('change', aoMudar);
            container.innerHTML = '';
            selectRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        const select = selectRef.current;
        if (!select) {
            return;
        }
        select.innerHTML = '';
        (options || []).forEach((o) => {
            const opt = document.createElement('option');
            opt.value = String(o.value);
            opt.text = o.label != null ? String(o.label) : String(o.value);
            select.appendChild(opt);
        });
        select.value = value == null ? '' : String(value);
        select.disabled = !!disabled;
        // Re-aplica o widget: o core não observa o <select>, então toda
        // mudança de opções/valor/disabled exige remontar.
        CustomSelect(containerRef.current);
    }, [options, value, disabled, sincronizacoes]);

    return <div ref={containerRef} className={className} />;
}

export default Select;
