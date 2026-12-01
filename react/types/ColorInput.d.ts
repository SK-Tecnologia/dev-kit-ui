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
export function ColorInput(props?: {
    value?: string | undefined;
    onChange?: ((hex: string) => void) | undefined;
    onClose?: ((hex: string) => void) | undefined;
    alpha?: boolean | undefined;
    palette?: string[] | undefined;
    storageKey?: string | undefined;
    maxRecent?: number | undefined;
    showRecent?: boolean | undefined;
    texts?: any | undefined;
    showValue?: boolean | undefined;
    emptyText?: string | undefined;
    disabled?: boolean | undefined;
    className?: string | undefined;
    id?: string | undefined;
    title?: string | undefined;
}): import("react").JSX.Element;
export default ColorInput;
