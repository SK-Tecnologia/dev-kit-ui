import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import {Pagination} from '../src/Pagination.jsx';

const btn = (acao) => document.querySelector(`[data-action="${acao}"]`);

/** fireEvent envolve em act(), então o setState do host é aplicado na hora. */
const clicar = (acao) => fireEvent.click(btn(acao));

describe('render', () => {
    test('desenha o paginador do core dentro do container React', () => {
        render(<Pagination page={1} pageSize={10} total={137} onPageChange={() => {}} />);

        expect(document.querySelector('.dk-pagination')).not.toBe(null);
        expect(screen.getByText('1–10 de 137')).toBeTruthy();
    });

    test('className vai para o container', () => {
        const {container} = render(
            <Pagination page={1} pageSize={10} total={137} onPageChange={() => {}} className="minha" />
        );
        expect(container.firstChild.className).toBe('minha');
    });

    test('uma página só mantém o seletor de tamanho', () => {
        render(<Pagination page={1} pageSize={100} total={80} onPageChange={() => {}} />);
        expect(document.querySelector('[data-action="size"]')).not.toBe(null);
        expect(document.querySelector('[data-action="next"]')).toBe(null);
    });

    test('não renderiza nada quando cabe em uma página', () => {
        render(<Pagination page={1} pageSize={20} total={5} onPageChange={() => {}} />);
        expect(document.querySelector('.dk-pagination')).toBe(null);
    });
});

describe('props controladas', () => {
    test('mudar a prop page redesenha', () => {
        const {rerender} = render(
            <Pagination page={1} pageSize={10} total={137} onPageChange={() => {}} />
        );
        expect(screen.getByText('1–10 de 137')).toBeTruthy();

        rerender(<Pagination page={5} pageSize={10} total={137} onPageChange={() => {}} />);

        expect(screen.getByText('41–50 de 137')).toBeTruthy();
    });

    test('mudar o total redesenha', () => {
        const {rerender} = render(
            <Pagination page={1} pageSize={10} total={137} onPageChange={() => {}} />
        );

        rerender(<Pagination page={1} pageSize={10} total={42} onPageChange={() => {}} />);

        expect(screen.getByText('1–10 de 42')).toBeTruthy();
    });

    test('avisa a intenção de mudar, sem mudar sozinho (componente controlado)', () => {
        const onPageChange = vi.fn();
        render(<Pagination page={1} pageSize={10} total={137} onPageChange={onPageChange} />);

        clicar('next');

        expect(onPageChange).toHaveBeenCalledWith({page: 2, pageSize: 10});
        // A prop não mudou, então o texto continua o mesmo.
        expect(screen.getByText('1–10 de 137')).toBeTruthy();
    });

    test('integrado ao estado do React, navega de verdade', () => {
        function Host() {
            const [pagina, setPagina] = useState(1);
            return (
                <Pagination
                    page={pagina}
                    pageSize={10}
                    total={137}
                    onPageChange={(e) => setPagina(e.page)}
                />
            );
        }
        render(<Host />);

        clicar('next');
        expect(screen.getByText('11–20 de 137')).toBeTruthy();

        clicar('next');
        expect(screen.getByText('21–30 de 137')).toBeTruthy();

        clicar('prev');
        expect(screen.getByText('11–20 de 137')).toBeTruthy();
    });

    test('re-render não duplica o paginador nem os listeners', () => {
        const onPageChange = vi.fn();
        const {rerender} = render(
            <Pagination page={1} pageSize={10} total={137} onPageChange={onPageChange} />
        );

        rerender(<Pagination page={1} pageSize={10} total={137} onPageChange={onPageChange} />);
        rerender(<Pagination page={1} pageSize={10} total={137} onPageChange={onPageChange} />);

        expect(document.querySelectorAll('.dk-pagination').length).toBe(1);
        clicar('next');
        expect(onPageChange).toHaveBeenCalledTimes(1);
    });
});

describe('desmontagem', () => {
    test('limpa o DOM que o core criou', () => {
        const {unmount} = render(
            <Pagination page={1} pageSize={10} total={137} onPageChange={() => {}} />
        );

        unmount();

        expect(document.querySelector('.dk-pagination')).toBe(null);
    });
});
