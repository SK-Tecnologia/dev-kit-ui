import {useEffect, useMemo, useRef} from 'react';

/**
 * Peças internas compartilhadas pelos wrappers. Não são exportadas pelo
 * pacote: o contrato público é o de cada componente.
 */

/**
 * Ref que sempre aponta para o valor do último render. É o que permite
 * passar ao core callbacks ESTÁVEIS (criados uma vez) que mesmo assim chamam
 * a versão mais nova da prop - sem isso, toda função inline do pai mudaria a
 * identidade a cada render e forçaria um re-mount do componente imperativo.
 *
 * @template T
 * @param {T} valor
 * @returns {{current: T}}
 */
export function useUltimo(valor) {
    const ref = useRef(valor);
    ref.current = valor;
    return ref;
}

/**
 * Callbacks estáveis para as props-função listadas em `nomes`.
 *
 * Só entram no objeto as que o pai passou: vários componentes do core
 * decidem o que desenhar pela PRESENÇA da callback (o GridToolbar só mostra
 * o botão "Adicionar" se houver `add`). Por isso a identidade do objeto muda
 * quando o conjunto de callbacks presentes muda, e só nesse caso.
 *
 * @param {Object} props
 * @param {string[]} nomes
 * @returns {Object<string, Function>}
 */
export function useCallbacks(props, nomes) {
    const propsRef = useUltimo(props);
    const presentes = nomes.filter((n) => typeof props[n] === 'function');
    const assinatura = presentes.join('|');

    return useMemo(() => {
        const callbacks = {};
        presentes.forEach((nome) => {
            callbacks[nome] = (...args) => {
                const fn = propsRef.current[nome];
                return typeof fn === 'function' ? fn(...args) : undefined;
            };
        });
        return callbacks;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [assinatura]);
}

/**
 * Re-renderizar via innerHTML derruba o foco: se o usuário está digitando
 * num campo do componente quando uma prop muda, o campo é recriado e o
 * cursor some. Aqui o foco (e a seleção) é devolvido ao campo equivalente
 * no DOM novo, achado pela mesma posição entre os campos do container.
 *
 * @param {HTMLElement} container
 * @param {() => void} redesenhar
 */
export function preservandoFoco(container, redesenhar) {
    const ativo = typeof document !== 'undefined' ? document.activeElement : null;
    if (!ativo || ativo === container || !container.contains(ativo)) {
        redesenhar();
        return;
    }

    const seletor = 'input, select, textarea, button';
    const indice = Array.prototype.indexOf.call(container.querySelectorAll(seletor), ativo);
    const temSelecao = typeof ativo.selectionStart === 'number';
    const inicio = temSelecao ? ativo.selectionStart : null;
    const fim = temSelecao ? ativo.selectionEnd : null;

    redesenhar();

    const novo = indice >= 0 ? container.querySelectorAll(seletor)[indice] : null;
    if (!novo || typeof novo.focus !== 'function') {
        return;
    }
    novo.focus();
    if (temSelecao && typeof novo.setSelectionRange === 'function') {
        try {
            novo.setSelectionRange(inicio, fim);
        } catch (e) {
            // type="number" e afins não aceitam seleção - o foco já basta.
        }
    }
}

/**
 * Ciclo de vida de um componente imperativo do core (construtor + mount(el)
 * + destruir()) dentro do React.
 *
 * - a instância é criada no primeiro efeito, não no render, para o render
 *   continuar puro (StrictMode monta, desmonta e monta de novo);
 * - `montar` roda a cada mudança de `deps`;
 * - no unmount chama `destruir()` (solta listeners de document/window, fecha
 *   popovers) e limpa o DOM que o core escreveu no container.
 *
 * @template T
 * @param {() => T} criar
 * @param {(inst: T, el: HTMLElement, primeira: boolean) => void} montar
 * @param {unknown[]} deps
 * @returns {[{current: HTMLDivElement|null}, {current: T|null}]}
 */
export function useMontagem(criar, montar, deps) {
    const containerRef = useRef(null);
    const instanciaRef = useRef(null);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) {
            return;
        }
        const primeira = !instanciaRef.current;
        if (primeira) {
            instanciaRef.current = criar();
        }
        preservandoFoco(el, () => montar(instanciaRef.current, el, primeira));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    useEffect(() => () => {
        destruirInstancia(instanciaRef.current);
        if (containerRef.current) {
            containerRef.current.innerHTML = '';
        }
        instanciaRef.current = null;
    }, []);

    return [containerRef, instanciaRef];
}

/**
 * Chama o `destroy()` da instância do core (CONVENCOES.md). Enquanto a
 * migração para a API em inglês não termina, aceita também o `destruir()`
 * antigo.
 *
 * @param {any} inst
 */
function destruirInstancia(inst) {
    if (!inst) {
        return;
    }
    if (typeof inst.destroy === 'function') {
        inst.destroy();
    } else if (typeof inst.destruir === 'function') {
        inst.destruir();
    }
}

/**
 * Instância imperativa sem container (modais e popovers que se penduram no
 * document.body), criada sob demanda e destruída no unmount.
 *
 * @template T
 * @param {() => T} criar
 * @returns {() => T} getter - cria na primeira chamada
 */
export function useInstanciaSobDemanda(criar) {
    const ref = useRef(null);

    useEffect(() => () => {
        destruirInstancia(ref.current);
        ref.current = null;
    }, []);

    return useMemo(() => () => {
        if (!ref.current) {
            ref.current = criar();
        }
        return ref.current;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
}
