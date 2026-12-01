export class LookupAutocomplete {
    /** @param {LookupAutocompleteHost} host */
    constructor(host: LookupAutocompleteHost);
    host: LookupAutocompleteHost;
    _container: any;
    /** @type {Map<string, LookupSuggest>} */
    _suggests: Map<string, LookupSuggest>;
    _resolucao: number;
    _onClick(ev: any): void;
    _onFocusOut(ev: any): void;
    _onChange(ev: any): void;
    /**
     * Liga os listeners delegados no container (uma vez) e conecta os
     * autocompletes ao DOM atual. Chamar depois de CADA render.
     * @param {HTMLElement} container
     */
    refresh(container: HTMLElement): void;
    /**
     * Grava a escolha no DOM (codigo, descricao e a descricao "gravada") e
     * avisa o dono. `item` null limpa.
     * @param {string} field
     * @param {{code: *, description: *}|null} item
     */
    pick(field: string, item: {
        code: any;
        description: any;
    } | null): void;
    destroy(): void;
    _soltar(): void;
}
export type LookupAutocompleteHost = {
    getSearch: (field: string) => ((term: string, s: {
        limit: number;
        isCurrent: () => boolean;
    }) => any) | null;
    onPick: (field: string, item: {
        code: any;
        description: any;
    } | null, descriptionField: string | null) => void;
    onOpenLookup?: ((field: string, term: string) => void) | undefined;
    onError?: ((message: string) => void) | undefined;
    /**
     * default true
     */
    resolveCode?: (() => boolean) | undefined;
    /**
     * opcoes extras do LookupSuggest (texts, limit...)
     */
    suggestOptions?: (() => any) | undefined;
};
import { LookupSuggest } from '../components/lookup-suggest/lookup-suggest.js';
