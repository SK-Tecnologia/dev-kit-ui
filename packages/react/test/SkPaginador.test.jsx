import {describe, expect, test, vi} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import {SkPaginador} from '../src/SkPaginador.jsx';

const btn = (acao) => document.querySelector(`[data-acao="${acao}"]`);

/** fireEvent envolve em act(), então o setState do host é aplicado na hora. */
const clicar = (acao) => fireEvent.click(btn(acao));

describe('render', () => {
    test('desenha o paginador do core dentro do container React', () => {
        render(<SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={() => {}} />);

        expect(document.querySelector('.sk-paginador')).not.toBe(null);
        expect(screen.getByText('1–10 de 137')).toBeTruthy();
    });

    test('className vai para o container', () => {
        const {container} = render(
            <SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={() => {}} className="minha" />
        );
        expect(container.firstChild.className).toBe('minha');
    });

    test('não renderiza nada quando cabe em uma página', () => {
        render(<SkPaginador pagina={1} tamanhoPagina={20} total={5} onMudarPagina={() => {}} />);
        expect(document.querySelector('.sk-paginador')).toBe(null);
    });
});

describe('props controladas', () => {
    test('mudar a prop pagina redesenha', () => {
        const {rerender} = render(
            <SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={() => {}} />
        );
        expect(screen.getByText('1–10 de 137')).toBeTruthy();

        rerender(<SkPaginador pagina={5} tamanhoPagina={10} total={137} onMudarPagina={() => {}} />);

        expect(screen.getByText('41–50 de 137')).toBeTruthy();
    });

    test('mudar o total redesenha', () => {
        const {rerender} = render(
            <SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={() => {}} />
        );

        rerender(<SkPaginador pagina={1} tamanhoPagina={10} total={42} onMudarPagina={() => {}} />);

        expect(screen.getByText('1–10 de 42')).toBeTruthy();
    });

    test('avisa a intenção de mudar, sem mudar sozinho (componente controlado)', () => {
        const onMudarPagina = vi.fn();
        render(<SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={onMudarPagina} />);

        clicar('proximo');

        expect(onMudarPagina).toHaveBeenCalledWith({pagina: 2, tamanhoPagina: 10});
        // A prop não mudou, então o texto continua o mesmo.
        expect(screen.getByText('1–10 de 137')).toBeTruthy();
    });

    test('integrado ao estado do React, navega de verdade', () => {
        function Host() {
            const [pagina, setPagina] = useState(1);
            return (
                <SkPaginador
                    pagina={pagina}
                    tamanhoPagina={10}
                    total={137}
                    onMudarPagina={(e) => setPagina(e.pagina)}
                />
            );
        }
        render(<Host />);

        clicar('proximo');
        expect(screen.getByText('11–20 de 137')).toBeTruthy();

        clicar('proximo');
        expect(screen.getByText('21–30 de 137')).toBeTruthy();

        clicar('anterior');
        expect(screen.getByText('11–20 de 137')).toBeTruthy();
    });

    test('re-render não duplica o paginador nem os listeners', () => {
        const onMudarPagina = vi.fn();
        const {rerender} = render(
            <SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={onMudarPagina} />
        );

        rerender(<SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={onMudarPagina} />);
        rerender(<SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={onMudarPagina} />);

        expect(document.querySelectorAll('.sk-paginador').length).toBe(1);
        clicar('proximo');
        expect(onMudarPagina).toHaveBeenCalledTimes(1);
    });
});

describe('desmontagem', () => {
    test('limpa o DOM que o core criou', () => {
        const {unmount} = render(
            <SkPaginador pagina={1} tamanhoPagina={10} total={137} onMudarPagina={() => {}} />
        );

        unmount();

        expect(document.querySelector('.sk-paginador')).toBe(null);
    });
});
