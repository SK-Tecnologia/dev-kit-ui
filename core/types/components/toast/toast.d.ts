/**
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {string} title
 * @param {string} message
 * @param {{icon?: string, durationMs?: number}=} opts icon sobrescreve o glifo
 *   (ex.: 'copy' no Duplicar); durationMs sobrescreve o tempo visivel
 *   (default 3600 ms; 8000 ms para error/warning). `durationMs: 0` = o toast
 *   nao fecha sozinho, so no X ou com dismiss().
 */
export function show(type: "success" | "error" | "warning" | "info", title: string, message: string, opts?: {
    icon?: string;
    durationMs?: number;
} | undefined): void;
/** Fecha o toast aberto, se houver. */
export function dismiss(): void;
export namespace Toast {
    export { show };
    export { dismiss };
    export function success(title: string, message: string, opts?: {
        icon?: string;
        durationMs?: number;
    } | undefined): void;
    export function error(title: string, message: string, opts?: {
        icon?: string;
        durationMs?: number;
    } | undefined): void;
    export function warning(title: string, message: string, opts?: {
        icon?: string;
        durationMs?: number;
    } | undefined): void;
    export function info(title: string, message: string, opts?: {
        icon?: string;
        durationMs?: number;
    } | undefined): void;
}
export default Toast;
