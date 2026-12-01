import {describe, expect, test} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import {InfoCard} from '../src/InfoCard.jsx';

const corpo = () => document.querySelector('.dk-info-card-body');

describe('render', () => {
    test('desenha o chassi do core com o título', () => {
        render(<InfoCard title="Conflitos" bodyHtml="<p>Nenhum</p>" />);

        expect(document.querySelector('.dk-info-card')).not.toBe(null);
        expect(screen.getByText('Conflitos')).toBeTruthy();
        expect(corpo().innerHTML).toBe('<p>Nenhum</p>');
    });

    test('ícone vira SVG inline', () => {
        render(<InfoCard icon="info" title="T" />);
        expect(document.querySelector('svg.dk-info-card-icon')).not.toBe(null);
    });

    test('className vai para o container', () => {
        const {container} = render(<InfoCard title="T" className="minha" />);
        expect(container.firstChild.className).toBe('minha');
    });

    test('actionsHtml aparece no header', () => {
        render(<InfoCard title="T" actionsHtml='<button id="limpar">Limpar</button>' />);
        expect(document.querySelector('.dk-info-card-actions #limpar')).not.toBe(null);
    });

    test('emptyText vai para o corpo', () => {
        render(<InfoCard title="T" emptyText="Nada aqui" />);
        expect(corpo().getAttribute('data-empty-text')).toBe('Nada aqui');
    });
});

describe('children (portal)', () => {
    test('renderiza JSX de verdade dentro do corpo', () => {
        render(
            <InfoCard title="T">
                <p>Conteúdo React</p>
            </InfoCard>
        );

        expect(screen.getByText('Conteúdo React')).toBeTruthy();
        expect(corpo().querySelector('p').textContent).toBe('Conteúdo React');
    });

    test('children têm precedência sobre bodyHtml', () => {
        render(
            <InfoCard title="T" bodyHtml="<p>ignorado</p>">
                <p>vencedor</p>
            </InfoCard>
        );

        expect(corpo().textContent).toBe('vencedor');
    });

    test('children mantêm estado e eventos do React (não é innerHTML)', () => {
        function Contador() {
            const [n, setN] = useState(0);
            return <button onClick={() => setN(n + 1)}>cliques: {n}</button>;
        }
        render(
            <InfoCard title="T">
                <Contador />
            </InfoCard>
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
                    <InfoCard title={titulo}>
                        <Contador />
                    </InfoCard>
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
        const {rerender} = render(<InfoCard title="T"><p>antes</p></InfoCard>);
        expect(corpo().textContent).toBe('antes');

        rerender(<InfoCard title="T"><p>depois</p></InfoCard>);

        expect(corpo().textContent).toBe('depois');
    });
});

describe('emptyText com children', () => {
    test('regressão: children que não renderizam nada mostram o emptyText', () => {
        render(<InfoCard title="T" emptyText="Nada aqui">{false}</InfoCard>);

        expect(corpo().classList.contains('dk-info-card-body--empty')).toBe(true);
        expect(corpo().getAttribute('data-empty-text')).toBe('Nada aqui');
    });

    test('children com conteúdo não marcam vazio', () => {
        render(<InfoCard title="T" emptyText="Nada aqui"><p>algo</p></InfoCard>);
        expect(corpo().classList.contains('dk-info-card-body--empty')).toBe(false);
    });

    test('acompanha children que esvaziam e voltam (estado interno)', async () => {
        let alternar;
        function Lista() {
            const [itens, setItens] = useState(['a']);
            alternar = () => setItens((v) => (v.length ? [] : ['b']));
            return itens.map((i) => <p key={i}>{i}</p>);
        }
        render(<InfoCard title="T" emptyText="Vazio"><Lista /></InfoCard>);
        expect(corpo().classList.contains('dk-info-card-body--empty')).toBe(false);

        await act(async () => alternar());
        expect(corpo().classList.contains('dk-info-card-body--empty')).toBe(true);

        await act(async () => alternar());
        expect(corpo().classList.contains('dk-info-card-body--empty')).toBe(false);
    });
});

describe('remontagem', () => {
    test('re-render não duplica o card', () => {
        const {rerender} = render(<InfoCard title="T" bodyHtml="x" />);

        rerender(<InfoCard title="T2" bodyHtml="y" />);
        rerender(<InfoCard title="T3" bodyHtml="z" />);

        expect(document.querySelectorAll('.dk-info-card').length).toBe(1);
        expect(screen.getByText('T3')).toBeTruthy();
    });

    test('desmontar limpa o DOM', () => {
        const {unmount} = render(<InfoCard title="T" bodyHtml="x" />);
        unmount();
        expect(document.querySelector('.dk-info-card')).toBe(null);
    });
});
