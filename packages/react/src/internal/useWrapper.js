import {useImperativeHandle} from 'react';
import {useCallbacks, useMontagem} from './useMontagem.js';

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
export function useWrapper({criar, props, dados, callbacks, ref, montar, depsExtras = [], metodos = {}}) {
    const cbs = useCallbacks(props, callbacks);

    const [containerRef, instanciaRef] = useMontagem(
        criar,
        (inst, el, primeira) => {
            const opcoes = {};
            dados.forEach((k) => {
                if (props[k] !== undefined) {
                    opcoes[k] = props[k];
                }
            });
            Object.assign(opcoes, cbs);
            if (montar) {
                montar(inst, el, opcoes, primeira);
            } else {
                inst.options = opcoes;
                inst.mount(el);
            }
        },
        [...dados.map((k) => props[k]), cbs, ...depsExtras]
    );

    useImperativeHandle(ref, () => {
        const handle = {
            get instance() {
                return instanciaRef.current;
            }
        };
        Object.keys(metodos).forEach((nome) => {
            handle[nome] = (...args) => (instanciaRef.current ? metodos[nome](instanciaRef.current, ...args) : undefined);
        });
        return handle;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return containerRef;
}
