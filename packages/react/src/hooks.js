import {useCallback, useEffect, useMemo, useRef} from 'react';
import {SkToast, SkTooltip, SkConfirmDialog} from '@sk-ui/core';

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
