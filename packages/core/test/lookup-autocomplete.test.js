/**
 * Autocomplete dos campos `lookup` (internal/lookup-autocomplete.js) como o
 * usuario ve: DynamicFields, DynamicPanel, FilterPanel e o termo inicial da
 * SearchModal.
 */
import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {DynamicFields} from '../src/components/dynamic-fields/dynamic-fields.js';
import {DynamicPanel} from '../src/components/dynamic-panel/dynamic-panel.js';
import {FilterPanel} from '../src/components/filter-panel/filter-panel.js';
import {SearchModal} from '../src/components/search-modal/search-modal.js';

const EMPRESAS = [
    {code: 1, description: 'EMPRESA PADRAO'},
    {code: 2, description: 'Empório Central'},
    {code: 12, description: 'Filial 12'}
];

function buscar(term) {
    const t = String(term).toLowerCase();
    return Promise.resolve(EMPRESAS.filter((e) =>
        !t || e.description.toLowerCase().includes(t) || String(e.code).includes(t)));
}

const GRUPOS = [{fields: [{field: 'CODEMP', label: 'Empresa', type: 'lookup'}]}];

let host;
const q = (sel) => host.querySelector(sel);
const desc = () => q('[data-lookup-suggest="CODEMP"]');
const cod = () => q('[data-lookup-code="CODEMP"]');
const itens = () => [...document.querySelectorAll('.dk-lookup-suggest-item')];

function digitar(input, valor) {
    input.focus();
    input.value = valor;
    input.dispatchEvent(new Event('input', {bubbles: true}));
}

function tecla(input, key) {
    input.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}));
}

function mudar(input, valor) {
    input.value = valor;
    input.dispatchEvent(new Event('change', {bubbles: true}));
}

function sair(input) {
    input.dispatchEvent(new FocusEvent('focusout', {bubbles: true}));
}

beforeEach(() => {
    document.body.innerHTML = '';
    host = document.createElement('div');
    document.body.appendChild(host);
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

describe('DynamicFields com lookupSearch', () => {
    function montar(extra) {
        const data = {CODEMP: '', CODEMPDescription: ''};
        const onFieldChange = vi.fn();
        const onLookupOpen = vi.fn();
        const c = new DynamicFields({
            groups: GRUPOS, data, lookupFields: ['CODEMP'],
            lookupSearch: {CODEMP: buscar}, onFieldChange, onLookupOpen, ...(extra || {})
        });
        c.mount(host);
        return {c, data, onFieldChange, onLookupOpen};
    }

    it('descrição fica editável, com placeholder de pesquisa e botão limpar', () => {
        montar();
        expect(desc().readOnly).toBe(false);
        expect(desc().getAttribute('placeholder')).toBe('Digite para pesquisar...');
        expect(desc().getAttribute('role')).toBe('combobox');
        expect(q('[data-lookup-clear="CODEMP"]')).toBeTruthy();
    });

    it('sem lookupSearch, fora de lookupFields, readOnly ou autocomplete: false, continua só leitura', () => {
        new DynamicFields({groups: GRUPOS, data: {}, lookupFields: ['CODEMP']}).mount(host);
        expect(q('[data-lookup-suggest]')).toBeNull();

        new DynamicFields({groups: GRUPOS, data: {}, lookupSearch: {CODEMP: buscar}}).mount(host);
        expect(q('[data-lookup-suggest]')).toBeNull();

        new DynamicFields({groups: [{fields: [{field: 'CODEMP', type: 'lookup', readOnly: true}]}],
            data: {}, lookupFields: ['CODEMP'], lookupSearch: {CODEMP: buscar}}).mount(host);
        expect(q('[data-lookup-suggest]')).toBeNull();

        new DynamicFields({groups: GRUPOS, data: {}, lookupFields: ['CODEMP'],
            lookupSearch: {CODEMP: buscar}, autocomplete: false}).mount(host);
        expect(q('[data-lookup-suggest]')).toBeNull();

        new DynamicFields({groups: [{fields: [{field: 'CODEMP', type: 'lookup', autocomplete: false}]}],
            data: {}, lookupFields: ['CODEMP'], lookupSearch: () => buscar}).mount(host);
        expect(q('[data-lookup-suggest]')).toBeNull();
    });

    it('digitar sugere; Enter grava código e descrição em data e chama onFieldChange', async () => {
        const {data, onFieldChange} = montar();
        digitar(desc(), 'emp');
        await vi.advanceTimersByTimeAsync(300);

        expect(itens()).toHaveLength(2);
        tecla(desc(), 'Enter');

        expect(data.CODEMP).toBe(1);
        expect(data.CODEMPDescription).toBe('EMPRESA PADRAO');
        expect(cod().value).toBe('1');
        expect(desc().value).toBe('EMPRESA PADRAO');
        expect(onFieldChange).toHaveBeenCalledWith('CODEMP', 1);
    });

    it('a descrição digitada não vira valor: change é ignorado e o blur restaura a gravada', async () => {
        const data = {CODEMP: 2, CODEMPDescription: 'Empório Central'};
        const onFieldChange = vi.fn();
        const c = new DynamicFields({groups: GRUPOS, data, lookupFields: ['CODEMP'], lookupSearch: {CODEMP: buscar}, onFieldChange});
        c.mount(host);

        digitar(desc(), 'xyz');
        mudar(desc(), 'xyz');
        expect(c.getValues().CODEMPDescription).toBe('Empório Central');
        sair(desc());

        expect(desc().value).toBe('Empório Central');
        expect(data.CODEMPDescription).toBe('Empório Central');
        expect(onFieldChange).not.toHaveBeenCalled();
    });

    it('apagar a descrição e sair limpa o campo', () => {
        const data = {CODEMP: 2, CODEMPDescription: 'Empório Central'};
        const onFieldChange = vi.fn();
        new DynamicFields({groups: GRUPOS, data, lookupFields: ['CODEMP'], lookupSearch: {CODEMP: buscar}, onFieldChange}).mount(host);

        digitar(desc(), '');
        sair(desc());

        expect(data.CODEMP).toBe('');
        expect(data.CODEMPDescription).toBe('');
        expect(cod().value).toBe('');
        expect(onFieldChange).toHaveBeenCalledWith('CODEMP', '');
    });

    it('botão limpar zera código e descrição', () => {
        const data = {CODEMP: 2, CODEMPDescription: 'Empório Central'};
        new DynamicFields({groups: GRUPOS, data, lookupFields: ['CODEMP'], lookupSearch: {CODEMP: buscar}}).mount(host);
        q('[data-lookup-clear="CODEMP"]').click();
        expect(data.CODEMP).toBe('');
        expect(desc().value).toBe('');
    });

    it('código digitado com registro único preenche a descrição', async () => {
        const {data, onFieldChange} = montar();
        mudar(cod(), '12');
        await vi.advanceTimersByTimeAsync(0);

        expect(data.CODEMP).toBe(12);
        expect(data.CODEMPDescription).toBe('Filial 12');
        expect(desc().value).toBe('Filial 12');
        expect(onFieldChange).toHaveBeenCalledTimes(1);
    });

    it('código sem registro limpa e abre a lupa filtrada', async () => {
        const {data, onLookupOpen} = montar();
        mudar(cod(), '99');
        await vi.advanceTimersByTimeAsync(0);

        expect(data.CODEMP).toBe('');
        expect(cod().value).toBe('');
        expect(onLookupOpen).toHaveBeenCalledWith('CODEMP', {term: '99'});
    });

    it('resolveCode: false grava o código digitado como antes', async () => {
        const search = vi.fn(buscar);
        const {data} = montar({resolveCode: false, lookupSearch: {CODEMP: search}});
        mudar(cod(), '99');
        await vi.advanceTimersByTimeAsync(0);
        expect(data.CODEMP).toBe('99');
        expect(search).not.toHaveBeenCalled();
    });

    it('re-mount reconecta o autocomplete no input novo; destroy solta tudo', async () => {
        const {c} = montar();
        c.mount(host);
        digitar(desc(), 'emp');
        await vi.advanceTimersByTimeAsync(300);
        expect(itens()).toHaveLength(2);

        c.destroy();
        expect(document.querySelector('.dk-lookup-suggest')).toBeNull();
        expect(desc().hasAttribute('role')).toBe(false);
    });

    it('falha ao resolver o código vai para onLookupError', async () => {
        const onLookupError = vi.fn();
        montar({lookupSearch: {CODEMP: () => Promise.reject(new Error('offline'))}, onLookupError});
        mudar(cod(), '1');
        await vi.advanceTimersByTimeAsync(0);
        expect(onLookupError).toHaveBeenCalledWith('offline');
    });
});

describe('DynamicPanel', () => {
    it('campo com search ganha autocomplete com o contexto {field, data, limit}', async () => {
        const search = vi.fn(buscar);
        const data = {};
        const p = new DynamicPanel({
            layout: {tabs: [{id: 't', title: 'T', fields: [{field: 'CODEMP', label: 'Empresa', type: 'lookup', search}]}]},
            data
        });
        p.mount(host);

        digitar(desc(), 'emp');
        await vi.advanceTimersByTimeAsync(300);
        expect(search).toHaveBeenCalledWith('emp', expect.objectContaining({field: 'CODEMP', data, limit: 10}));

        tecla(desc(), 'Enter');
        expect(data.CODEMP).toBe(1);
        expect(data.CODEMPDescription).toBe('EMPRESA PADRAO');
        p.destroy();
    });

    it('código sem registro abre a SearchModal com o termo', async () => {
        const modal = new SearchModal();
        const search = vi.fn(buscar);
        const p = new DynamicPanel({
            layout: {tabs: [{id: 't', title: 'T', fields: [{field: 'CODEMP', label: 'Empresa', type: 'lookup', search}]}]},
            data: {},
            searchModal: modal
        });
        p.mount(host);

        mudar(cod(), '9');
        await vi.advanceTimersByTimeAsync(0);

        expect(modal.isOpen()).toBe(true);
        expect(modal.inputEl.value).toBe('9');
        expect(search).toHaveBeenLastCalledWith('9', expect.objectContaining({field: 'CODEMP'}));
        p.destroy();
        modal.destroy();
    });
});

describe('FilterPanel', () => {
    it('sugere pela search do campo e guarda código + descrição', async () => {
        const f = new FilterPanel({sections: [{title: 's', fields: [
            {field: 'CODEMP', label: 'Empresa', type: 'lookup', search: buscar}
        ]}]});
        f.mount(host);

        digitar(desc(), 'central');
        await vi.advanceTimersByTimeAsync(300);
        expect(itens()).toHaveLength(1);
        tecla(desc(), 'Enter');

        expect(f.getValues()).toMatchObject({CODEMP: '2', CODEMPDescription: 'Empório Central'});
        // sobrevive ao re-render interno (toggle de seção)
        f.openSection(0);
        expect(desc().value).toBe('Empório Central');
        f.destroy();
    });

    it('código sem registro abre a pesquisa filtrada', async () => {
        const modal = new SearchModal();
        const search = vi.fn(buscar);
        const f = new FilterPanel({searchModal: modal, sections: [{title: 's', fields: [
            {field: 'CODEMP', label: 'Empresa', type: 'lookup', search}
        ]}]});
        f.mount(host);

        mudar(cod(), '77');
        await vi.advanceTimersByTimeAsync(0);

        expect(search).toHaveBeenLastCalledWith('77');
        expect(modal.isOpen()).toBe(true);
        expect(modal.inputEl.value).toBe('77');
        f.destroy();
        modal.destroy();
    });
});

describe('SearchModal.term', () => {
    it('abre com o termo no campo e, com items locais, já filtrado', () => {
        const m = new SearchModal();
        m.open({items: EMPRESAS, term: 'filial'});
        expect(m.inputEl.value).toBe('filial');
        expect(m.tbodyEl.querySelectorAll('[data-index]')).toHaveLength(1);
        m.destroy();
    });
});
