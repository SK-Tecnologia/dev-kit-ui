import {describe, test, expect, vi} from 'vitest';
import {createServerStore} from '../src/index.js';

function fakeCall(respostas) {
    const request = vi.fn((metodo, req) => {
        const r = respostas[metodo];
        return typeof r === 'function' ? Promise.resolve(r(req)) : Promise.resolve(r || {});
    });
    return {request};
}

describe('createServerStore', () => {
    test('get carrega uma vez e devolve o JSON parseado', async () => {
        const call = fakeCall({obterPreferencias: {valores: {grid: '{"columns":[1]}'}, origem: {grid: 'G'}, podeGlobal: true}});
        const store = createServerStore({call, screen: 'T1'});
        expect(await store.get('grid')).toEqual({columns: [1]});
        expect(await store.get('form')).toBeNull();
        expect(await store.canShare()).toBe(true);
        expect(await store.origin('grid')).toBe('G');
        expect(call.request).toHaveBeenCalledTimes(1);
        expect(call.request).toHaveBeenCalledWith('obterPreferencias', {tela: 'T1'});
    });

    test('set grava no escopo do usuário (padrão) ou global e atualiza o cache', async () => {
        const call = fakeCall({obterPreferencias: {valores: {}}});
        const store = createServerStore({call, screen: 'T1'});
        await store.get('grid');
        await store.set('grid', {columns: []});
        expect(call.request).toHaveBeenLastCalledWith('salvarPreferencia',
            {tela: 'T1', chave: 'grid', valor: '{"columns":[]}', escopo: 'U'});
        expect(await store.get('grid')).toEqual({columns: []});
        await store.set('grid', {columns: [9]}, {scope: 'global'});
        expect(call.request).toHaveBeenLastCalledWith('salvarPreferencia', expect.objectContaining({escopo: 'G'}));
        expect(await store.get('grid')).toEqual({columns: []});
    });

    test('fallback migra o valor do navegador para o servidor', async () => {
        const call = fakeCall({obterPreferencias: {valores: {}}});
        const fallback = {get: vi.fn((k) => (k === 'grid' ? Promise.resolve({columns: [2]}) : null))};
        const store = createServerStore({call, screen: 'T1', fallback});
        expect(await store.get('grid')).toEqual({columns: [2]});
        expect(call.request).toHaveBeenCalledWith('salvarPreferencia', expect.objectContaining({chave: 'grid', valor: '{"columns":[2]}'}));
        expect(await store.get('form')).toBeNull();
    });

    test('remove chama restaurar e recarrega na próxima leitura', async () => {
        const call = fakeCall({obterPreferencias: {valores: {grid: '{}'}}});
        const store = createServerStore({call, screen: 'T1'});
        await store.get('grid');
        await store.remove('grid', {scope: 'global'});
        expect(call.request).toHaveBeenCalledWith('restaurarPreferencia', {tela: 'T1', chave: 'grid', escopo: 'G'});
        await store.get('grid');
        expect(call.request.mock.calls.filter((c) => c[0] === 'obterPreferencias')).toHaveLength(2);
    });

    test('falha na carga não fica em cache; JSON inválido vira null', async () => {
        let falhar = true;
        const call = fakeCall({obterPreferencias: () => {
            if (falhar) {
                throw new Error('fora do ar');
            }
            return {valores: {grid: '{quebrado'}};
        }});
        call.request.mockImplementationOnce(() => Promise.reject(new Error('fora do ar')));
        const store = createServerStore({call, screen: 'T1'});
        await expect(store.get('grid')).rejects.toThrow('fora do ar');
        falhar = false;
        expect(await store.get('grid')).toBeNull();
        expect(await store.canShare()).toBe(false);
    });

    test('exige call e screen', () => {
        expect(() => createServerStore({screen: 'x'})).toThrow(/call/);
        expect(() => createServerStore({call: {request() {}}})).toThrow(/screen/);
    });
});
