/**
 * Fase 4: a lupa dos campos `lookup` abre a SearchModal em cartões quando o
 * campo (ou `lookups[field]`) traz `searchFields`/`loadSearchFields`.
 */
import {describe, it, expect, vi, beforeEach} from 'vitest';
import {openLookup, searchCardsOf, itensDe} from '../src/internal/record.js';
import {SearchModal} from '../src/components/search-modal/search-modal.js';
import {DynamicPanel} from '../src/components/dynamic-panel/dynamic-panel.js';
import {FilterPanel} from '../src/components/filter-panel/filter-panel.js';
import {CrudScreen} from '../src/components/crud-screen/crud-screen.js';

const CAMPOS = [{field: 'CGC', label: 'CNPJ'}, {field: 'UF', label: 'UF'}, {field: 'OBS', label: 'Obs', visible: false}];
const ITENS = [
    {code: 1, description: 'EMPRESA PADRAO', values: {CGC: '111', UF: 'MG'}},
    {code: 2, description: 'FILIAL', values: {CGC: '222', UF: 'GO'}}
];

const flush = async () => {
    for (let i = 0; i < 5; i++) {
        await new Promise((r) => setTimeout(r, 0));
    }
};

function memStore(inicial) {
    const dados = {...(inicial || {})};
    return {dados, get: vi.fn((k) => Promise.resolve(dados[k] || null)), set: vi.fn((k, v) => {
        dados[k] = v;
        return Promise.resolve();
    })};
}

const aberto = () => [...document.querySelectorAll('.dk-search-modal-overlay')].find((o) => !o.classList.contains('dk-hidden'));
const cartoes = () => [...aberto().querySelectorAll('.dk-search-modal-item')];
const rotulos = (c) => [...c.querySelectorAll('dt')].map((d) => d.textContent);

beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
});

describe('searchCardsOf / itensDe', () => {
    it('só liga cartões com searchFields ou loadSearchFields; def vence o campo', () => {
        expect(searchCardsOf({field: 'X'}, {})).toBeNull();
        expect(searchCardsOf({field: 'X'}, {searchFields: CAMPOS})).toMatchObject({fields: CAMPOS, storeKey: 'search.X'});
        const load = () => CAMPOS;
        expect(searchCardsOf({field: 'X', loadSearchFields: load, searchStoreKey: 'pesquisa.T'}, {}))
            .toMatchObject({loadFields: load, storeKey: 'pesquisa.T'});
        expect(searchCardsOf({field: 'X', searchStoreKey: 'a'}, {searchFields: CAMPOS, searchStoreKey: 'b'}).storeKey).toBe('b');
    });

    it('itensDe preserva values', () => {
        expect(itensDe({items: ITENS})[0].values).toEqual({CGC: '111', UF: 'MG'});
        expect(itensDe([{value: 1, label: 'x'}])[0]).not.toHaveProperty('values');
    });
});

describe('openLookup em cartões', () => {
    it('abre em cartões, busca com ctx.fields e grava na escolha', async () => {
        const modal = new SearchModal();
        const search = vi.fn(() => Promise.resolve({items: ITENS}));
        const data = {};
        const onDone = vi.fn();
        const store = memStore({'pesquisa.TSIEMP': ['UF']});
        openLookup(modal, {field: 'CODEMP', label: 'Empresa'},
            {search, searchFields: CAMPOS, searchStoreKey: 'pesquisa.TSIEMP'},
            data, {tela: 'x'}, onDone, vi.fn(), {term: '', store});
        await flush();

        expect(search).toHaveBeenCalledTimes(1);
        expect(search).toHaveBeenCalledWith('', {tela: 'x', fields: ['UF']});
        expect(aberto().classList.contains('dk-search-modal-overlay--cards')).toBe(true);
        expect(rotulos(cartoes()[0])).toEqual(['UF:']);

        cartoes()[1].click();
        expect(data).toEqual({CODEMP: 2, CODEMPDescription: 'FILIAL'});
        expect(onDone).toHaveBeenCalledWith(expect.objectContaining({code: 2, values: {CGC: '222', UF: 'GO'}}));
        modal.destroy();
    });

    it('sem escolha salva usa os campos visíveis; o termo inicial vai para a busca', async () => {
        const modal = new SearchModal();
        const search = vi.fn(() => ITENS);
        openLookup(modal, {field: 'CODEMP'}, {search, loadSearchFields: () => Promise.resolve(CAMPOS)},
            {}, {}, vi.fn(), vi.fn(), {term: '99'});
        await flush();
        expect(search).toHaveBeenCalledWith('99', {fields: ['CGC', 'UF']});
        expect(modal.inputEl.value).toBe('99');
        modal.destroy();
    });

    it('falha da search vai para onError', async () => {
        const modal = new SearchModal();
        const onError = vi.fn();
        openLookup(modal, {field: 'C'}, {search: () => Promise.reject(new Error('offline')), searchFields: CAMPOS},
            {}, {}, vi.fn(), onError);
        await flush();
        expect(onError).toHaveBeenCalledWith('offline');
        modal.destroy();
    });

    it('extra como string (termo) continua aceito; sem searchFields segue em tabela', async () => {
        const modal = new SearchModal();
        openLookup(modal, {field: 'C'}, {search: () => ITENS}, {}, {}, vi.fn(), vi.fn(), 'abc');
        await flush();
        expect(aberto().classList.contains('dk-search-modal-overlay--cards')).toBe(false);
        expect(modal.inputEl.value).toBe('abc');
        modal.destroy();
    });
});

describe('componentes', () => {
    it('DynamicPanel: lupa de campo com searchFields abre em cartões e grava no searchStore', async () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const store = memStore();
        const data = {};
        const p = new DynamicPanel({
            layout: {tabs: [{id: 't', title: 'T', fields: [
                {field: 'CODEMP', label: 'Empresa', type: 'lookup', search: () => ITENS, searchFields: CAMPOS}
            ]}]},
            data,
            searchStore: store
        });
        p.mount(host);
        host.querySelector('[data-lookup="CODEMP"]').click();
        await flush();

        expect(cartoes()).toHaveLength(2);
        expect(store.get).toHaveBeenCalledWith('search.CODEMP');
        await p._modal().setDisplayFields(['CGC']);
        expect(store.dados['search.CODEMP']).toEqual(['CGC']);
        cartoes()[0].click();
        expect(data.CODEMP).toBe(1);
        p.destroy();
    });

    it('FilterPanel: lookup com searchFields abre em cartões com a search do campo', async () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const modal = new SearchModal();
        const search = vi.fn(() => ITENS);
        const f = new FilterPanel({searchModal: modal, sections: [{title: 's', fields: [
            {field: 'CODEMP', label: 'Empresa', type: 'lookup', search, searchFields: CAMPOS}
        ]}]});
        f.mount(host);
        host.querySelector('[data-lookup="CODEMP"]').click();
        await flush();

        expect(search).toHaveBeenCalledWith('', {fields: ['CGC', 'UF']});
        cartoes()[1].click();
        expect(f.getValues()).toMatchObject({CODEMP: '2', CODEMPDescription: 'FILIAL'});
        f.destroy();
        modal.destroy();
    });

    it('CrudScreen: lookups[field].searchFields usa o store da tela', async () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const store = memStore({'pesquisa.TSIEMP': ['CGC']});
        const search = vi.fn(() => ITENS);
        const tela = new CrudScreen({
            title: 'Pedidos',
            columns: [{field: 'id', label: 'Número'}],
            loadList: () => ({rows: [{id: 1, empresa: ''}], total: 1}),
            schema: {fields: [{field: 'empresa', label: 'Empresa', type: 'lookup'}]},
            lookups: {empresa: {search, searchFields: CAMPOS, searchStoreKey: 'pesquisa.TSIEMP'}},
            store
        });
        tela.mount(host);
        await flush();
        await tela.openRecord({id: 1, empresa: ''});
        await flush();
        host.querySelector('[data-slot="panel"] [data-lookup="empresa"]').click();
        await flush();

        expect(store.get).toHaveBeenCalledWith('pesquisa.TSIEMP');
        expect(search).toHaveBeenLastCalledWith('', expect.objectContaining({fields: ['CGC']}));
        expect(rotulos(cartoes()[0])).toEqual(['CNPJ:']);
        cartoes()[0].click();
        expect(tela.getRecord().empresa).toBe(1);
        tela.destroy();
    });
});
