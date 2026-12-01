/**
 * internal/lookup-autocomplete.js
 * ----------------------------------------------------------------------------
 * Comportamento de campo `lookup` (codigo + descricao) com autocomplete,
 * compartilhado por DynamicFields e FilterPanel. Nao e exportado pelo pacote.
 *
 * Contrato de markup (quem desenha e o componente dono):
 *
 *   <div data-lookup-wrap="CODEMP">
 *     <input data-lookup-code="CODEMP">                  codigo
 *     <input data-lookup-suggest="CODEMP" value="...">   descricao editavel;
 *                                                        o `value` do HTML e a
 *                                                        descricao gravada
 *     <button data-lookup-clear="CODEMP">                limpar
 *   </div>
 *
 * O que este helper faz:
 *   - liga um LookupSuggest em cada descricao (de novo a cada render);
 *   - na escolha, preenche codigo e descricao no DOM e avisa o dono (`onPick`);
 *   - blur na descricao: vazia limpa o campo; texto solto volta a descricao
 *     gravada (nao fica texto que nao e registro);
 *   - codigo digitado (`change`): um resultado com codigo igual preenche a
 *     descricao; senao limpa e abre a lupa ja filtrada (`onOpenLookup`);
 *   - botao limpar.
 */
import './lookup-autocomplete.css';
import {LookupSuggest} from '../components/lookup-suggest/lookup-suggest.js';

const LIMITE_CODIGO = 20;

/**
 * @typedef {Object} LookupAutocompleteHost
 * @property {(field: string) => ((term: string, s: {limit: number, isCurrent: () => boolean}) => *)|null} getSearch
 * @property {(field: string, item: {code: *, description: *}|null, descriptionField: string|null) => void} onPick
 * @property {(field: string, term: string) => void=} onOpenLookup
 * @property {(message: string) => void=} onError
 * @property {() => boolean=} resolveCode default true
 * @property {() => Object=} suggestOptions opcoes extras do LookupSuggest (texts, limit...)
 */

/** Primeiro elemento com `attr` igual a `valor` (sem montar seletor com o nome do campo). */
function porAtributo(raiz, attr, valor) {
    const lista = raiz.querySelectorAll('[' + attr + ']');
    for (let i = 0; i < lista.length; i++) {
        if (lista[i].getAttribute(attr) === valor) {
            return lista[i];
        }
    }
    return null;
}

export class LookupAutocomplete {
    /** @param {LookupAutocompleteHost} host */
    constructor(host) {
        this.host = host;
        this._container = null;
        /** @type {Map<string, LookupSuggest>} */
        this._suggests = new Map();
        this._resolucao = 0;
        this._onClick = this._onClick.bind(this);
        this._onFocusOut = this._onFocusOut.bind(this);
        this._onChange = this._onChange.bind(this);
    }

    /**
     * Liga os listeners delegados no container (uma vez) e conecta os
     * autocompletes ao DOM atual. Chamar depois de CADA render.
     * @param {HTMLElement} container
     */
    refresh(container) {
        if (!container) {
            return;
        }
        if (this._container !== container) {
            this._soltar();
            this._container = container;
            container.addEventListener('click', this._onClick);
            container.addEventListener('focusout', this._onFocusOut);
            container.addEventListener('change', this._onChange);
        }
        const vistos = new Set();
        container.querySelectorAll('input[data-lookup-suggest]').forEach((input) => {
            const field = input.getAttribute('data-lookup-suggest');
            vistos.add(field);
            let s = this._suggests.get(field);
            if (!s) {
                s = new LookupSuggest({
                    search: (term, ctx) => {
                        const fn = this.host.getSearch(field);
                        return fn ? fn(term, {limit: ctx.limit, isCurrent: ctx.isCurrent}) : [];
                    },
                    onSelect: (item) => this.pick(field, item),
                    onError: (m) => this.host.onError && this.host.onError(m),
                    inputValue: null
                });
                this._suggests.set(field, s);
            }
            if (typeof this.host.suggestOptions === 'function') {
                Object.assign(s.options, this.host.suggestOptions() || {});
            }
            s.connect(input);
        });
        this._suggests.forEach((s, field) => {
            if (!vistos.has(field)) {
                s.destroy();
                this._suggests.delete(field);
            }
        });
    }

    /**
     * Grava a escolha no DOM (codigo, descricao e a descricao "gravada") e
     * avisa o dono. `item` null limpa.
     * @param {string} field
     * @param {{code: *, description: *}|null} item
     */
    pick(field, item) {
        const wrap = this._container && porAtributo(this._container, 'data-lookup-wrap', field);
        const codigo = wrap && porAtributo(wrap, 'data-lookup-code', field);
        const desc = wrap && porAtributo(wrap, 'data-lookup-suggest', field);
        const cod = item && item.code != null ? String(item.code) : '';
        const texto = item && item.description != null ? String(item.description) : '';
        if (codigo) {
            codigo.value = cod;
        }
        if (desc) {
            desc.value = texto;
            desc.defaultValue = texto; // passa a ser a descricao gravada
        }
        this.host.onPick(field, item ? {code: item.code == null ? '' : item.code, description: texto} : null,
            desc ? desc.getAttribute('data-field') : null);
    }

    destroy() {
        this._soltar();
        this._suggests.forEach((s) => s.destroy());
        this._suggests.clear();
        this._container = null;
    }

    /* ------------------------------------------------------------- eventos */

    _onClick(ev) {
        const btn = ev.target.closest('[data-lookup-clear]');
        if (!btn || btn.disabled || !this._container.contains(btn)) {
            return;
        }
        const field = btn.getAttribute('data-lookup-clear');
        this.pick(field, null);
        const desc = porAtributo(this._container, 'data-lookup-suggest', field);
        if (desc) {
            desc.focus();
        }
    }

    _onFocusOut(ev) {
        const desc = ev.target;
        if (!desc || !desc.hasAttribute || !desc.hasAttribute('data-lookup-suggest')) {
            return;
        }
        const field = desc.getAttribute('data-lookup-suggest');
        if (!String(desc.value || '').trim()) {
            const wrap = porAtributo(this._container, 'data-lookup-wrap', field);
            const codigo = wrap && porAtributo(wrap, 'data-lookup-code', field);
            if ((codigo && codigo.value) || desc.defaultValue) {
                this.pick(field, null);
            } else {
                desc.value = '';
            }
        } else if (desc.value !== desc.defaultValue) {
            desc.value = desc.defaultValue;
        }
    }

    _onChange(ev) {
        const codigo = ev.target;
        if (!codigo || !codigo.hasAttribute || !codigo.hasAttribute('data-lookup-code')) {
            return;
        }
        const field = codigo.getAttribute('data-lookup-code');
        const valor = String(codigo.value || '').trim();
        if (!valor) {
            this.pick(field, null);
            return;
        }
        if (this.host.resolveCode && this.host.resolveCode() === false) {
            return;
        }
        const fn = this.host.getSearch(field);
        if (!fn) {
            return;
        }
        const minha = ++this._resolucao;
        const isCurrent = () => minha === this._resolucao && !!this._container;
        let p;
        try {
            p = Promise.resolve(fn(valor, {limit: LIMITE_CODIGO, isCurrent}));
        } catch (e) {
            p = Promise.reject(e);
        }
        p.then((r) => {
            if (!isCurrent()) {
                return;
            }
            const lista = Array.isArray(r) ? r : ((r && r.items) || []);
            const iguais = lista.filter((it) => it && String(it.code != null ? it.code : it.value) === valor);
            if (iguais.length === 1) {
                const it = iguais[0];
                this.pick(field, {
                    code: it.code != null ? it.code : it.value,
                    description: it.description != null ? it.description : it.label
                });
                return;
            }
            // Codigo que nao e de nenhum registro: nao fica gravado. A lupa
            // abre ja filtrada pelo que foi digitado.
            this.pick(field, null);
            if (typeof this.host.onOpenLookup === 'function') {
                this.host.onOpenLookup(field, valor);
            }
        }, (e) => {
            if (isCurrent() && this.host.onError) {
                this.host.onError((e && e.message) || String(e || 'Falha na pesquisa.'));
            }
        });
    }

    _soltar() {
        if (this._container) {
            this._container.removeEventListener('click', this._onClick);
            this._container.removeEventListener('focusout', this._onFocusOut);
            this._container.removeEventListener('change', this._onChange);
        }
    }
}
