/**
 * Converte qualquer rejeicao/resposta de erro do ServiceProxy em `Error`.
 * @param {*} e
 * @param {string=} fallback
 * @returns {Error}
 */
export function toServiceError(e: any, fallback?: string | undefined): Error;
/**
 * Corpo util de uma resposta do ServiceProxy: `responseBody.body` (ou `{}`
 * quando vazio). Resposta sem `responseBody` passa igual.
 * @param {*} r
 */
export function unwrapResponse(r: any): any;
/**
 * @typedef {Object} ServiceCallerOptions
 * @property {Object=} callOptions terceiro argumento padrao do `callService`
 *   (ex.: `{ignorePopUpErrorMsgs: true}`); o da chamada mescla por cima
 * @property {string=} errorMessage mensagem quando o servidor nao manda nenhuma
 * @property {(response: *) => *=} unwrap troca o unwrapResponse
 */
/**
 * @param {{callService: (name: string, body: Object, opts?: Object) => PromiseLike<*>}} serviceProxy
 *   o `ServiceProxy` da tela (Add-on Studio)
 * @param {string=} serviceName prefixo `addon@ControllerSP`; o metodo vai depois de um ponto
 * @param {ServiceCallerOptions=} opts
 * @returns {((method: string, body?: Object, callOptions?: Object) => Promise<*>) & {request: (method: string, request?: *, callOptions?: Object) => Promise<*>}}
 */
export function createServiceCaller(serviceProxy: {
    callService: (name: string, body: any, opts?: any) => PromiseLike<any>;
}, serviceName?: string | undefined, opts?: ServiceCallerOptions | undefined): ((method: string, body?: any, callOptions?: any) => Promise<any>) & {
    request: (method: string, request?: any, callOptions?: any) => Promise<any>;
};
export type ServiceCallerOptions = {
    /**
     * terceiro argumento padrao do `callService`
     * (ex.: `{ignorePopUpErrorMsgs: true}`); o da chamada mescla por cima
     */
    callOptions?: any | undefined;
    /**
     * mensagem quando o servidor nao manda nenhuma
     */
    errorMessage?: string | undefined;
    /**
     * troca o unwrapResponse
     */
    unwrap?: ((response: any) => any) | undefined;
};
