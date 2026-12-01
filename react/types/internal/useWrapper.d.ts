/**
 * Esqueleto comum dos wrappers de componentes "options + mount(el)" do core.
 *
 * Separa as props em dois grupos:
 * - `dados`: entram nas deps; mudar uma delas redesenha o componente;
 * - `callbacks`: viram funções estáveis que chamam sempre a versão mais nova
 *   da prop, então passar uma arrow inline não força re-mount.
 *
 * O ref do componente React expõe `instance` (a instância do core, para a
 * API imperativa completa) mais os métodos listados em `metodos`.
 *
 * @param {Object} cfg
 * @param {() => Object} cfg.criar
 * @param {Object} cfg.props
 * @param {string[]} cfg.dados
 * @param {string[]} cfg.callbacks
 * @param {import('react').Ref<any>} cfg.ref
 * @param {(inst: Object, el: HTMLElement, opcoes: Object, primeira: boolean) => void=} cfg.montar
 *   default: `inst.options = opcoes; inst.mount(el)`
 * @param {unknown[]=} cfg.depsExtras
 * @param {Object<string, (inst: Object, ...args: any[]) => any>=} cfg.metodos
 * @returns {{current: HTMLDivElement|null}}
 */
export function useWrapper({ criar, props, dados, callbacks, ref, montar, depsExtras, metodos }: {
    criar: () => any;
    props: any;
    dados: string[];
    callbacks: string[];
    ref: import("react").Ref<any>;
    montar?: ((inst: any, el: HTMLElement, opcoes: any, primeira: boolean) => void) | undefined;
    depsExtras?: unknown[] | undefined;
    metodos?: {
        [x: string]: (inst: any, ...args: any[]) => any;
    } | undefined;
}): {
    current: HTMLDivElement | null;
};
