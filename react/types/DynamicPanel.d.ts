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
export const DynamicPanel: import("react").ForwardRefExoticComponent<import("@sk-tecnologia/dev-kit-ui").DynamicPanelOptions & {
    className?: string;
    style?: any;
} & import("react").RefAttributes<{
    instance: any;
    getValues: () => any;
    setActiveTab: (id: string) => boolean;
    getActiveTab: () => string | null;
    reload: () => Promise<void>;
}>>;
export default DynamicPanel;
