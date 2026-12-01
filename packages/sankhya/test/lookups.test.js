import {describe, test, expect, vi} from 'vitest';
import {toSearchItems, toSearchFields, createLookupSource} from '../src/index.js';

describe('toSearchItems com valores', () => {
    test('valores do backend viram values', () => {
        expect(toSearchItems({itens: [{codigo: 1, descricao: 'EMPRESA', valores: {CGC: '111'}}]}))
            .toEqual([{code: 1, description: 'EMPRESA', values: {CGC: '111'}}]);
        expect(toSearchItems([{cod: 2, desc: 'x'}])[0]).not.toHaveProperty('values');
    });
});

describe('toSearchFields', () => {
    test('campos do dicionário -> SearchModalField (tipo, opções, apresentação)', () => {
        expect(toSearchFields({tabelaAlvo: 'TSIEMP', campos: [
            {nome: 'RAZAOSOCIAL', descricao: 'Razão Social', tipo: 'TEXTO', apresentacao: 'S'},
            {nome: 'DTCAD', descricao: 'Cadastro', tipo: 'DATA', apresentacao: 'N'},
            {nome: 'TIPO', descricao: 'Tipo', tipo: 'TEXTO', opcoes: [{valor: 'M', descricao: 'Matriz'}]},
            {nome: 'CAPITAL', descricao: 'Capital', tipo: 'FLOAT'},
            {nome: 'COOP', descricao: 'Cooperativa', tipo: 'CHECKBOX'},
            {nome: 'CODPARC', descricao: 'Parceiro', tipo: 'PESQUISA', pesquisa: true},
            {descricao: 'sem nome'}
        ]})).toEqual([
            {field: 'RAZAOSOCIAL', label: 'Razão Social', type: 'text', visible: true},
            {field: 'DTCAD', label: 'Cadastro', type: 'date', visible: false},
            {field: 'TIPO', label: 'Tipo', type: 'list', options: [{value: 'M', label: 'Matriz'}]},
            {field: 'CAPITAL', label: 'Capital', type: 'decimal'},
            {field: 'COOP', label: 'Cooperativa', type: 'boolean'},
            {field: 'CODPARC', label: 'Parceiro', type: 'text'}
        ]);
    });

    test('aceita array e formato já traduzido', () => {
        expect(toSearchFields([{field: 'X', label: 'Xis', type: 'text'}])).toEqual([{field: 'X', label: 'Xis', type: 'text'}]);
        expect(toSearchFields(null)).toEqual([]);
    });
});

describe('createLookupSource', () => {
    function caller(respostas) {
        const request = vi.fn((metodo) => Promise.resolve(respostas[metodo]));
        return {request};
    }

    test('search chama pesquisar com tabela, campo, termo, campos e limite', async () => {
        const call = caller({pesquisar: {itens: [{codigo: 1, descricao: 'A', valores: {UF: 'MG'}}]}});
        const src = createLookupSource({call, table: 'TGFCAB', field: 'CODEMP', targetTable: 'TSIEMP'});

        const itens = await src.search('em', {fields: ['UF'], limit: 10, tela: 'ignorado'});
        expect(call.request).toHaveBeenCalledWith('pesquisar',
            {tabela: 'TGFCAB', campo: 'CODEMP', termo: 'em', campos: ['UF'], limite: 10});
        expect(itens).toEqual([{code: 1, description: 'A', values: {UF: 'MG'}}]);
        expect(src.searchStoreKey).toBe('pesquisa:TSIEMP');

        await src.search(null);
        expect(call.request).toHaveBeenLastCalledWith('pesquisar', {tabela: 'TGFCAB', campo: 'CODEMP', termo: ''});
    });

    test('loadSearchFields chama camposPesquisa uma vez (cache) e converte', async () => {
        const call = caller({camposPesquisa: {campos: [{nome: 'UF', descricao: 'UF', tipo: 'TEXTO'}]}});
        const src = createLookupSource({call, table: 'TGFCAB', field: 'CODEMP'});
        expect(await src.loadSearchFields()).toEqual([{field: 'UF', label: 'UF', type: 'text'}]);
        await src.loadSearchFields();
        expect(call.request).toHaveBeenCalledTimes(1);
        expect(call.request).toHaveBeenCalledWith('camposPesquisa', {tabela: 'TGFCAB', campo: 'CODEMP'});
        expect(src.searchStoreKey).toBe('pesquisa:TGFCAB.CODEMP');
    });

    test('falha em camposPesquisa não fica em cache', async () => {
        const request = vi.fn()
            .mockReturnValueOnce(Promise.reject(new Error('offline')))
            .mockReturnValueOnce(Promise.resolve({campos: []}));
        const src = createLookupSource({call: {request}, table: 'T', field: 'C'});
        await expect(src.loadSearchFields()).rejects.toThrow('offline');
        await expect(src.loadSearchFields()).resolves.toEqual([]);
    });

    test('cards: false, methods e validação', () => {
        const call = caller({});
        const src = createLookupSource({call, table: 'T', field: 'C', cards: false, title: 'Pesquisa: Empresa',
            methods: {search: 'buscar'}});
        expect(src.loadSearchFields).toBeUndefined();
        expect(src.title).toBe('Pesquisa: Empresa');
        src.search('x');
        expect(call.request).toHaveBeenCalledWith('buscar', expect.anything());
        expect(() => createLookupSource({table: 'T', field: 'C'})).toThrow(/call/);
        expect(() => createLookupSource({call})).toThrow(/table/);
    });
});
