import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {useRef, useState} from 'react';
import {useLookupSuggest} from '../src/hooks.js';

const EMPRESAS = [{code: 1, description: 'EMPRESA PADRAO'}, {code: 2, description: 'Empório Central'}];

function Campo({onSelect, search = (t) => EMPRESAS.filter((e) => e.description.toLowerCase().includes(t.toLowerCase()))}) {
    const ref = useRef(null);
    const [escolhido, setEscolhido] = useState('');
    // arrow inline a cada render: o controller não pode ser recriado
    useLookupSuggest(ref, {
        search,
        debounceMs: 0,
        onSelect: (item) => {
            setEscolhido(String(item.code));
            onSelect?.(item);
        }
    });
    return (
        <div>
            <input ref={ref} data-testid="campo" />
            <span data-testid="escolhido">{escolhido}</span>
        </div>
    );
}

async function digitar(input, valor) {
    fireEvent.input(input, {target: {value: valor}});
    await act(async () => {
        await new Promise((r) => setTimeout(r, 5));
    });
}

describe('useLookupSuggest', () => {
    test('liga o autocomplete ao input e escolhe com Enter', async () => {
        const onSelect = vi.fn();
        const {getByTestId} = render(<Campo onSelect={onSelect} />);
        const input = getByTestId('campo');
        expect(input.getAttribute('role')).toBe('combobox');

        await digitar(input, 'em');
        expect(document.querySelectorAll('.dk-lookup-suggest-item')).toHaveLength(2);

        fireEvent.keyDown(input, {key: 'Enter'});
        expect(onSelect).toHaveBeenCalledWith(EMPRESAS[0]);
        expect(getByTestId('escolhido').textContent).toBe('1');
        expect(input.value).toBe('EMPRESA PADRAO');
    });

    test('re-render não duplica listener (uma busca por termo)', async () => {
        const search = vi.fn(() => EMPRESAS);
        const {getByTestId, rerender} = render(<Campo search={search} />);
        rerender(<Campo search={search} />);
        await digitar(getByTestId('campo'), 'e');
        expect(search).toHaveBeenCalledTimes(1);
    });

    test('unmount remove a lista e devolve o input', async () => {
        const {getByTestId, unmount} = render(<Campo />);
        await digitar(getByTestId('campo'), 'em');
        expect(document.querySelector('.dk-lookup-suggest')).not.toBeNull();
        unmount();
        expect(document.querySelector('.dk-lookup-suggest')).toBeNull();
    });
});
