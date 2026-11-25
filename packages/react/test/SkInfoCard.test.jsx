import {describe, expect, test} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import {SkInfoCard} from '../src/SkInfoCard.jsx';

const corpo = () => document.querySelector('.sk-info-card-corpo');

describe('render', () => {
    test('desenha o chassi do core com o título', () => {
        render(<SkInfoCard titulo="Conflitos" corpoHtml="<p>Nenhum</p>" />);

        expect(document.querySelector('.sk-info-card')).not.toBe(null);
        expect(screen.getByText('Conflitos')).toBeTruthy();
        expect(corpo().innerHTML).toBe('<p>Nenhum</p>');
    });

    test('ícone vira SVG inline', () => {
        render(<SkInfoCard icone="info" titulo="T" />);
        expect(document.querySelector('svg.sk-info-card-icone')).not.toBe(null);
    });

    test('className vai para o container', () => {
        const {container} = render(<SkInfoCard titulo="T" className="minha" />);
        expect(container.firstChild.className).toBe('minha');
    });

    test('acoesHtml aparece no header', () => {
        render(<SkInfoCard titulo="T" acoesHtml='<button id="limpar">Limpar</button>' />);
        expect(document.querySelector('.sk-info-card-acoes #limpar')).not.toBe(null);
    });
});

describe('children (portal)', () => {
    test('renderiza JSX de verdade dentro do corpo', () => {
        render(
            <SkInfoCard titulo="T">
                <p>Conteúdo React</p>
            </SkInfoCard>
        );

        expect(screen.getByText('Conteúdo React')).toBeTruthy();
        expect(corpo().querySelector('p').textContent).toBe('Conteúdo React');
    });

    test('children têm precedência sobre corpoHtml', () => {
        render(
            <SkInfoCard titulo="T" corpoHtml="<p>ignorado</p>">
                <p>vencedor</p>
            </SkInfoCard>
        );

        expect(corpo().textContent).toBe('vencedor');
    });

    test('children mantêm estado e eventos do React (não é innerHTML)', () => {
        function Contador() {
            const [n, setN] = useState(0);
            return <button onClick={() => setN(n + 1)}>cliques: {n}</button>;
        }
        render(
            <SkInfoCard titulo="T">
                <Contador />
            </SkInfoCard>
        );

        fireEvent.click(screen.getByRole('button'));
        fireEvent.click(screen.getByRole('button'));

        expect(screen.getByRole('button').textContent).toBe('cliques: 2');
    });

    test('mudar o título não derruba o estado dos children', () => {
        function Contador() {
            const [n, setN] = useState(0);
            return <button onClick={() => setN(n + 1)}>n={n}</button>;
        }
        function Host() {
            const [titulo, setTitulo] = useState('Antes');
            return (
                <>
                    <button onClick={() => setTitulo('Depois')}>trocar título</button>
                    <SkInfoCard titulo={titulo}>
                        <Contador />
                    </SkInfoCard>
                </>
            );
        }
        render(<Host />);

        fireEvent.click(screen.getByText('n=0'));
        expect(screen.getByText('n=1')).toBeTruthy();

        fireEvent.click(screen.getByText('trocar título'));

        expect(screen.getByText('Depois')).toBeTruthy();
        expect(screen.getByText('n=1')).toBeTruthy();
    });

    test('atualizar children atualiza o corpo', () => {
        const {rerender} = render(<SkInfoCard titulo="T"><p>antes</p></SkInfoCard>);
        expect(corpo().textContent).toBe('antes');

        rerender(<SkInfoCard titulo="T"><p>depois</p></SkInfoCard>);

        expect(corpo().textContent).toBe('depois');
    });
});

describe('remontagem', () => {
    test('re-render não duplica o card', () => {
        const {rerender} = render(<SkInfoCard titulo="T" corpoHtml="x" />);

        rerender(<SkInfoCard titulo="T2" corpoHtml="y" />);
        rerender(<SkInfoCard titulo="T3" corpoHtml="z" />);

        expect(document.querySelectorAll('.sk-info-card').length).toBe(1);
        expect(screen.getByText('T3')).toBeTruthy();
    });

    test('desmontar limpa o DOM', () => {
        const {unmount} = render(<SkInfoCard titulo="T" corpoHtml="x" />);
        unmount();
        expect(document.querySelector('.sk-info-card')).toBe(null);
    });
});
