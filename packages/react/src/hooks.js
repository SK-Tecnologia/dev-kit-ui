import {useCallback, useEffect, useMemo, useRef} from 'react';
import {SkToast, SkTooltip, SkConfirmDialog, SkTreeResizer} from '@sk-ui/core';

/**
 * Toast global. Nao precisa de provider: o core monta/desmonta o elemento em
 * document.body sozinho.
 *
 *   const toast = useSkToast();
 *   toast.success('Salvo', 'Registro gravado.');
 *
 * @returns {typeof SkToast}
 */
export function useSkToast() {
    return SkToast;
}

/**
 * Liga o tooltip global (atributo data-sk-tooltip) enquanto o componente
 * estiver montado. Chame UMA vez, no componente raiz do app.
 *
 * @param {{atrasoMs?: number, ativo?: boolean}=} opts
 */
export function useSkTooltip(opts) {
    const atrasoMs = opts?.atrasoMs;
    const ativo = opts?.ativo !== false;

    useEffect(() => {
        if (!ativo) {
            return undefined;
        }
        SkTooltip.iniciar(atrasoMs == null ? undefined : {atrasoMs});
        return () => SkTooltip.destruir();
    }, [atrasoMs, ativo]);
}

/**
 * Dialogo de confirmacao com Promise.
 *
 *   const confirmar = useSkConfirm();
 *   if (await confirmar({title: 'Excluir?', type: 'danger'})) { ... }
 *
 * @returns {(opts?: import('@sk-ui/core').SkConfirmDialogOptions) => Promise<boolean>}
 */
export function useSkConfirm() {
    const ref = useRef(null);
    const instancia = useMemo(() => {
        if (!ref.current) {
            ref.current = new SkConfirmDialog();
        }
        return ref.current;
    }, []);

    return useCallback((opts) => instancia.show(opts), [instancia]);
}

/**
 * Painel lateral redimensionável por arrasto, com a largura persistida.
 *
 *   const painelRef = useRef(null);
 *   const trilhoRef = useRef(null);
 *   useSkTreeResizer({painelRef, trilhoRef, storageKey: 'minhaTela.largura'});
 *   // <aside ref={painelRef}/> <div ref={trilhoRef} className="sk-tree-resizer-trilho"/>
 *
 * @param {Object} opts
 * @param {import('react').RefObject<HTMLElement>} opts.painelRef
 * @param {import('react').RefObject<HTMLElement>} opts.trilhoRef
 * @param {string=} opts.storageKey
 * @param {(px: number) => void=} opts.onChange
 * @param {number=} opts.larguraPadrao
 * @param {number=} opts.larguraMin
 * @param {number=} opts.larguraMax
 */
export function useSkTreeResizer({painelRef, trilhoRef, storageKey, onChange, larguraPadrao, larguraMin, larguraMax}) {
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        if (!painelRef.current || !trilhoRef.current) {
            return undefined;
        }
        const resizer = new SkTreeResizer({
            painel: painelRef.current,
            trilho: trilhoRef.current,
            storageKey,
            larguraPadrao,
            larguraMin,
            larguraMax,
            onChange: (px) => onChangeRef.current?.(px)
        });
        resizer.iniciar();
        return () => resizer.destruir();
    }, [painelRef, trilhoRef, storageKey, larguraPadrao, larguraMin, larguraMax]);
}
