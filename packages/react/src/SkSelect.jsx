import {useEffect, useRef} from 'react';
import {SkCustomSelect} from '@sk-ui/core';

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
 * @param {(valor: string) => void} props.onChange
 * @param {Array<{valor: string|number, texto: string}>} props.options
 * @param {boolean=} props.disabled
 * @param {string=} props.id
 * @param {string=} props.className
 * @param {string=} props['aria-label']
 */
export function SkSelect({value, onChange, options, disabled, id, className, ...resto}) {
    const containerRef = useRef(null);
    const selectRef = useRef(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        const select = document.createElement('select');
        select.className = 'sk-form-input';
        if (id) {
            select.id = id;
        }
        if (resto['aria-label']) {
            select.setAttribute('aria-label', resto['aria-label']);
        }
        selectRef.current = select;

        const aoMudar = (e) => onChangeRef.current?.(e.target.value);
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
            opt.value = String(o.valor);
            opt.text = o.texto;
            select.appendChild(opt);
        });
        select.value = value == null ? '' : String(value);
        select.disabled = !!disabled;
        // Re-aplica o widget: o core não observa o <select>, então toda
        // mudança de opções/valor/disabled exige remontar.
        SkCustomSelect(containerRef.current);
    }, [options, value, disabled]);

    return <div ref={containerRef} className={className} />;
}

export default SkSelect;
