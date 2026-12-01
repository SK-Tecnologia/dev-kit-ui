import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {createRef} from 'react';
import {DayBoard} from '../src/DayBoard.jsx';
import {useDayBoardDragDrop} from '../src/hooks.js';

const COLUNAS = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'programadas', backlog: true},
    {key: '2026-11-30', topLabel: 'SEG', dayLabel: '30/11'}
];
const CARTOES = [
    {id: 'c1', columnKey: 'backlog', title: 'Tarefa 1'},
    {id: 'c2', columnKey: '2026-11-30', title: 'Tarefa 2', chips: [{id: 'r1', text: 'Ana', highlighted: true}]}
];
const RECURSOS = [{id: 'r1', title: 'Ana'}, {id: 'r2', title: 'Bruno'}];
const cartao = (id) => document.querySelector('[data-card-id="' + id + '"]');

describe('DayBoard', () => {
    test('desenha colunas, cartões e a paleta', () => {
        render(<DayBoard columns={COLUNAS} cards={CARTOES} resources={RECURSOS} />);
        expect(document.querySelectorAll('[data-column-key]').length).toBe(2);
        expect(document.querySelectorAll('[data-card-id]').length).toBe(2);
        expect(document.querySelectorAll('[data-resource-id]').length).toBe(2);
    });

    test('trocar os cartões redesenha', () => {
        const {rerender} = render(<DayBoard columns={COLUNAS} cards={CARTOES} />);
        rerender(<DayBoard columns={COLUNAS} cards={[CARTOES[0]]} />);
        expect(document.querySelectorAll('[data-card-id]').length).toBe(1);
    });

    test('selectedId e texts entram como dados', () => {
        const {rerender} = render(<DayBoard columns={COLUNAS} cards={[]} />);
        rerender(<DayBoard columns={COLUNAS} cards={CARTOES} selectedId="c1" texts={{emptyChips: 'Solte aqui'}} />);
        expect(cartao('c1').classList.contains('dk-day-board-card--selected')).toBe(true);
        expect(cartao('c1').textContent).toContain('Solte aqui');
    });

    test('clique no cartão e nos botões do chip avisam (callback inline)', () => {
        const onCardSelect = vi.fn();
        const onChipRemove = vi.fn();
        const onChipHighlight = vi.fn();
        render(<DayBoard columns={COLUNAS} cards={CARTOES}
            onCardSelect={(id) => onCardSelect(id)}
            onChipRemove={(e) => onChipRemove(e)}
            onChipHighlight={(e) => onChipHighlight(e)} />);

        fireEvent.click(cartao('c1'));
        fireEvent.click(document.querySelector('[data-action="chip-remove"]'));
        fireEvent.click(document.querySelector('[data-action="chip-highlight"]'));

        expect(onCardSelect).toHaveBeenCalledWith('c1');
        expect(onChipRemove).toHaveBeenCalledWith({cardId: 'c2', chipId: 'r1'});
        expect(onChipHighlight).toHaveBeenCalledWith({cardId: 'c2', chipId: 'r1', highlighted: true});
    });

    test('sem onChipRemove não há X', () => {
        render(<DayBoard columns={COLUNAS} cards={CARTOES} />);
        expect(document.querySelector('[data-action="chip-remove"]')).toBe(null);
    });

    test('dragDrop aplica as regras de movimento e de recurso', () => {
        const ref = createRef();
        const onCardMove = vi.fn();
        const onResourceDrop = vi.fn();
        function Host() {
            const dd = useDayBoardDragDrop({getCards: () => CARTOES, onCardMove, onResourceDrop});
            return <DayBoard ref={ref} columns={COLUNAS} cards={CARTOES} dragDrop={dd} />;
        }
        render(<Host />);
        const opts = () => ref.current.instance.options;

        act(() => {
            opts().onCardMove({cardId: 'c1', columnKey: 'backlog'});
            opts().onResourceDrop({resourceId: 'r1', cardId: 'c2'});
        });
        expect(onCardMove).not.toHaveBeenCalled();
        expect(onResourceDrop).not.toHaveBeenCalled();

        act(() => {
            opts().onCardMove({cardId: 'c1', columnKey: '2026-11-30'});
            opts().onResourceDrop({resourceId: 'r2', cardId: 'c2'});
        });
        expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({cardId: 'c1', columnKey: '2026-11-30'}));
        expect(onResourceDrop).toHaveBeenCalledWith(expect.objectContaining({resourceId: 'r2', cardId: 'c2'}));
    });

    test('ref.mountPalette leva a paleta para outro elemento', () => {
        const ref = createRef();
        render(<DayBoard ref={ref} columns={COLUNAS} cards={CARTOES} resources={RECURSOS} />);
        const lateral = document.body.appendChild(document.createElement('div'));

        act(() => ref.current.mountPalette(lateral));

        expect(lateral.querySelectorAll('[data-resource-id]').length).toBe(2);
        expect(document.querySelector('.dk-day-board-sidebar')).toBe(null);
    });

    test('unmount limpa', () => {
        const {unmount} = render(<DayBoard columns={COLUNAS} cards={CARTOES} />);
        unmount();
        expect(cartao('c1')).toBe(null);
    });
});
