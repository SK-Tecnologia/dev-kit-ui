import {useRef} from 'react';
import {isValidHex} from '@sk-tecnologia/dev-kit-ui';
import {useColorPicker} from './hooks.js';

/**
 * Botão com a amostra da cor que abre o `ColorPicker` do core ancorado nele.
 * Controlado: mostra `value` e avisa cada mudança por `onChange(hex)`.
 *
 *   const [cor, setCor] = useState('#3b82f6');
 *   <ColorInput value={cor} onChange={setCor} storageKey="minhaTela.cores"/>
 *
 * Clicar com o popover aberto fecha. As callbacks são lidas sempre do último
 * render, então arrow inline não reabre nada.
 *
 * @param {Object} props
 * @param {string=} props.value cor atual (#rgb, #rrggbb ou #rrggbbaa)
 * @param {(hex: string) => void=} props.onChange
 * @param {(hex: string) => void=} props.onClose ao fechar pelo usuário (não dispara no unmount)
 * @param {boolean=} props.alpha mostra opacidade (padrão true)
 * @param {string[]=} props.palette semente das últimas cores
 * @param {string=} props.storageKey chave do localStorage das últimas cores
 * @param {number=} props.maxRecent
 * @param {boolean=} props.showRecent
 * @param {Object=} props.texts textos do popover
 * @param {boolean=} props.showValue mostra o hex ao lado da amostra (padrão true)
 * @param {string=} props.emptyText texto quando não há cor (padrão 'Sem cor')
 * @param {boolean=} props.disabled
 * @param {string=} props.className
 * @param {string=} props.id
 * @param {string=} props.title
 * @param {string=} props['aria-label']
 */
export function ColorInput(props) {
    const {
        value, disabled, className, id, title,
        showValue = true, emptyText = 'Sem cor'
    } = props;
    const picker = useColorPicker();
    const propsRef = useRef(props);
    propsRef.current = props;

    const valid = isValidHex(value);

    const toggle = (event) => {
        if (picker.isOpen()) {
            picker.close();
            return;
        }
        const p = propsRef.current;
        picker.open({
            anchorEl: event.currentTarget,
            value: p.value,
            alpha: p.alpha,
            palette: p.palette,
            storageKey: p.storageKey,
            maxRecent: p.maxRecent,
            showRecent: p.showRecent,
            texts: p.texts,
            onChange: (hex) => propsRef.current.onChange?.(hex),
            onClose: (hex) => propsRef.current.onClose?.(hex)
        });
    };

    return (
        <button
            type="button"
            id={id}
            className={'dk-color-input' + (className ? ' ' + className : '')}
            disabled={disabled}
            title={title || (valid ? value : emptyText)}
            aria-label={props['aria-label']}
            aria-haspopup="dialog"
            onClick={toggle}
        >
            <span className="dk-color-input-swatch">
                <span style={valid ? {backgroundColor: value} : undefined} />
            </span>
            {showValue ? <span className="dk-color-input-value">{valid ? value : emptyText}</span> : null}
        </button>
    );
}

export default ColorInput;
