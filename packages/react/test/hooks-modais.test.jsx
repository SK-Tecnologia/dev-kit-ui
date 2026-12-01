import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {useSearchModal, useColumnFilter, useGridColumnConfig} from '../src/hooks.js';
import {useColorPicker} from '../src/hooks.js';
import {useFieldLayoutEditor} from '../src/hooks.js';

/** Renderiza um host que guarda a API do hook em `api.current`. */
function montarHook(useHook) {
    const api = {current: null, vistos: []};
    function Host() {
        api.current = useHook();
        api.vistos.push(api.current);
        return <button type="button" id="ancora">ancora</button>;
    }
    const r = render(<Host />);
    return {api, ...r};
}

describe('useSearchModal', () => {
    test('não cria DOM antes do primeiro open', () => {
        montarHook(useSearchModal);
        expect(document.querySelector('[data-dk-search-modal]')).toBe(null);
    });

    test('abre, lista e devolve o item escolhido', () => {
        const {api} = montarHook(useSearchModal);
        const onSelect = vi.fn();

        act(() => {
            api.current.open({title: 'Pesquisa: Produto', items: [{code: 1, description: 'Rolamento'}], onSelect});
        });
        expect(screen.getByText('Pesquisa: Produto')).toBeTruthy();
        expect(api.current.isOpen()).toBe(true);

        fireEvent.click(document.querySelector('[data-index]'));

        expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({code: 1, description: 'Rolamento'}));
        expect(api.current.isOpen()).toBe(false);
    });

    test('renderData troca a lista (busca no servidor)', () => {
        const {api} = montarHook(useSearchModal);
        act(() => {
            api.current.open({items: []});
            api.current.renderData([{code: 9, description: 'Correia'}, {code: 8, description: 'Polia'}]);
        });
        expect(document.querySelectorAll('[data-index]').length).toBe(2);
        expect(api.current.instance()).toBeTruthy();
        act(() => api.current.close());
    });

    test('API estável e DOM removido no unmount', () => {
        const {api, rerender, unmount} = montarHook(useSearchModal);
        act(() => api.current.open({items: []}));
        rerender(<div />);
        expect(api.vistos[0]).toBe(api.vistos[api.vistos.length - 1]);

        unmount();

        expect(document.querySelector('[data-dk-search-modal]')).toBe(null);
    });

    test('regressão: dois hooks têm overlays independentes', () => {
        const a = montarHook(useSearchModal);
        const b = montarHook(useSearchModal);
        const onSelect = vi.fn();
        act(() => a.api.current.open({items: []}));
        act(() => a.api.current.close());
        a.unmount();

        act(() => b.api.current.open({items: [{code: 7, description: 'Polia'}], onSelect}));
        expect(b.api.current.isOpen()).toBe(true);
        fireEvent.click(b.api.current.instance().tbodyEl.querySelector('[data-index]'));
        expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({code: 7}));
        b.unmount();
    });
});

describe('useSearchModal - cartões', () => {
    test('expõe os métodos de campos exibidos', async () => {
        const {api} = montarHook(useSearchModal);
        act(() => api.current.open({items: [{code: 1, description: 'A', values: {X: 'x', Y: 'y'}}],
            fields: [{field: 'X', label: 'Xis'}, {field: 'Y', label: 'Ípsilon'}]}));
        await act(async () => {
            await new Promise((r) => setTimeout(r, 0));
        });
        expect(api.current.getDisplayFields()).toEqual(['X', 'Y']);
        await act(() => api.current.setDisplayFields(['Y']));
        expect([...document.querySelectorAll('.dk-search-modal-item dt')].map((d) => d.textContent)).toEqual(['Ípsilon:']);
        act(() => api.current.close());
    });
});

describe('useColumnFilter', () => {
    const VALORES = [{value: 'S', label: 'Sim', count: 2}, {value: 'N', label: 'Não', count: 1}];

    test('abre ancorado, aplica e fecha', () => {
        const {api} = montarHook(useColumnFilter);
        const onApply = vi.fn();

        act(() => {
            api.current.open({anchorEl: document.getElementById('ancora'), label: 'Reservado', values: VALORES, onApply});
        });
        expect(api.current.isOpen()).toBe(true);

        const campo = document.querySelector('.dk-column-filter [data-action="condition-value"]');
        campo.value = 'sim';
        fireEvent.input(campo);
        fireEvent.click(document.querySelector('.dk-column-filter [data-action="apply"]'));

        expect(onApply).toHaveBeenCalledWith(expect.objectContaining({condition: 'contains', conditionValue: 'sim'}));
        expect(api.current.isOpen()).toBe(false);

        act(() => {
            api.current.open({anchorEl: document.getElementById('ancora'), values: VALORES});
        });
        act(() => api.current.close());
        expect(api.current.isOpen()).toBe(false);
        expect(api.current.instance()).toBeTruthy();
    });

    test('unmount fecha o popover', () => {
        const {api, unmount} = montarHook(useColumnFilter);
        act(() => api.current.open({anchorEl: document.getElementById('ancora'), values: VALORES}));

        unmount();

        expect(document.querySelector('.dk-column-filter')).toBe(null);
    });
});

describe('useGridColumnConfig', () => {
    const load = (done) => done({columns: [{field: 'A', label: 'A', order: 1, visible: true}]});

    test('abre com o carregamento e fecha', () => {
        const {api} = montarHook(useGridColumnConfig);

        act(() => api.current.open({subtitle: 'OS', load, save: () => {}}));
        expect(api.current.isOpen()).toBe(true);
        expect(document.querySelector('.dk-grid-column-config-overlay')).not.toBe(null);

        act(() => api.current.close());
        expect(api.current.isOpen()).toBe(false);
        expect(api.current.instance()).toBeTruthy();
    });

    test('unmount fecha o modal', () => {
        const {api, unmount} = montarHook(useGridColumnConfig);
        act(() => api.current.open({load, save: () => {}}));

        unmount();

        expect(document.querySelector('.dk-grid-column-config-overlay')).toBe(null);
    });
});

describe('useColorPicker', () => {
    test('não cria DOM antes do primeiro open; isOpen/close sem instância', () => {
        const {api} = montarHook(useColorPicker);
        expect(document.querySelector('.dk-color-picker')).toBe(null);
        expect(api.current.isOpen()).toBe(false);
        api.current.close();
    });

    test('abre ancorado, emite onChange e fecha', () => {
        const {api} = montarHook(useColorPicker);
        const onChange = vi.fn();

        act(() => {
            api.current.open({anchorEl: document.getElementById('ancora'), value: '#000000', onChange});
        });
        expect(api.current.isOpen()).toBe(true);

        const campo = document.querySelector('.dk-color-picker [data-field="hex"]');
        campo.value = '#ff0000';
        fireEvent.change(campo);
        expect(onChange).toHaveBeenCalledWith('#ff0000');

        act(() => api.current.close());
        expect(api.current.isOpen()).toBe(false);
        expect(api.current.instance()).toBeTruthy();
    });

    test('API estável e popover removido no unmount', () => {
        const {api, rerender, unmount} = montarHook(useColorPicker);
        act(() => api.current.open({anchorEl: document.getElementById('ancora')}));
        rerender(<div />);
        expect(api.vistos[0]).toBe(api.vistos[api.vistos.length - 1]);

        unmount();

        expect(document.querySelector('.dk-color-picker')).toBe(null);
    });
});

describe('useFieldLayoutEditor', () => {
    const load = (done) => done([
        {id: 'main', title: 'Principal', fields: [
            {field: 'A', label: 'Campo A', visible: true},
            {field: 'B', label: 'Campo B', visible: false}
        ]}
    ]);

    test('abre, edita, salva o layout e fecha', () => {
        const {api} = montarHook(useFieldLayoutEditor);
        const save = vi.fn((layout, ok) => ok());

        act(() => api.current.open({fieldScope: 'perTab', load, save}));
        expect(api.current.isOpen()).toBe(true);
        expect(document.querySelector('.dk-field-layout-editor')).not.toBe(null);

        fireEvent.doubleClick(document.querySelector('.dk-field-layout-editor [data-field="B"]'));
        expect(api.current.getLayout().tabs[0].fields.map((f) => [f.field, f.visible])).toEqual([['A', true], ['B', true]]);

        fireEvent.click(document.querySelector('.dk-field-layout-editor [data-action="save"]'));
        expect(save).toHaveBeenCalledWith(
            expect.objectContaining({tabs: [expect.objectContaining({id: 'main'})]}),
            expect.any(Function), expect.any(Function)
        );
        expect(api.current.isOpen()).toBe(false);
        expect(api.current.instance()).toBeTruthy();
    });

    test('API estável; close e unmount removem o editor', () => {
        const {api, rerender, unmount} = montarHook(useFieldLayoutEditor);
        act(() => api.current.open({load, save: () => {}}));
        act(() => api.current.close());
        expect(api.current.isOpen()).toBe(false);

        act(() => api.current.open({load, save: () => {}}));
        rerender(<div />);
        expect(api.vistos[0]).toBe(api.vistos[api.vistos.length - 1]);

        unmount();

        expect(document.querySelector('.dk-field-layout-editor')).toBe(null);
    });
});
