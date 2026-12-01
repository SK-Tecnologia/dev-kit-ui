import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {createRef} from 'react';
import {ResourceSchedule} from '../src/ResourceSchedule.jsx';
import {useResourceScheduleDragDrop} from '../src/hooks.js';

const LINHAS = [{id: 't1', title: 'Ana Lima'}, {id: 't2', title: 'Bruno Sá'}];
const COLUNAS = [
    {key: 'backlog', topLabel: 'Não', dayLabel: 'alocadas', backlog: true},
    {key: '2026-11-23', topLabel: 'SEG', dayLabel: '23'}
];
const CARTOES = [
    {id: 1, rowId: 't1', columnKey: 'backlog', title: 'OS 1001'},
    {id: 2, rowId: 't1', columnKey: '2026-11-23', title: 'OS 1002'}
];
const cartao = (id) => document.querySelector('[data-card-id="' + id + '"]');

describe('ResourceSchedule', () => {
    test('desenha linhas e cartões', () => {
        render(<ResourceSchedule rows={LINHAS} columns={COLUNAS} cards={CARTOES} />);
        expect(document.querySelectorAll('[data-card-id]').length).toBe(2);
        expect(document.body.textContent).toContain('Ana Lima');
    });

    test('trocar os cartões redesenha', () => {
        const {rerender} = render(<ResourceSchedule rows={LINHAS} columns={COLUNAS} cards={CARTOES} />);
        rerender(<ResourceSchedule rows={LINHAS} columns={COLUNAS} cards={[CARTOES[0]]} />);
        expect(document.querySelectorAll('[data-card-id]').length).toBe(1);
    });

    test('clique no cartão avisa', () => {
        const onCardSelect = vi.fn();
        render(<ResourceSchedule rows={LINHAS} columns={COLUNAS} cards={CARTOES} onCardSelect={onCardSelect} />);

        fireEvent.click(cartao(2));

        expect(onCardSelect).toHaveBeenCalledWith('2');
    });

    test('dragDrop traduz o destino e ignora soltar no mesmo lugar', () => {
        const ref = createRef();
        const onCardMove = vi.fn();
        function Host() {
            const dd = useResourceScheduleDragDrop({getCards: () => CARTOES, onCardMove});
            return <ResourceSchedule ref={ref} rows={LINHAS} columns={COLUNAS} cards={CARTOES} dragDrop={dd} />;
        }
        render(<Host />);

        act(() => {
            ref.current.instance.options.onCardMove({cardId: '2', rowId: 't1', columnKey: '2026-11-23'});
        });
        expect(onCardMove).not.toHaveBeenCalled();

        act(() => {
            ref.current.instance.options.onCardMove({cardId: '2', rowId: 't2', columnKey: '2026-11-23'});
        });
        expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({cardId: '2', rowId: 't2'}));
    });

    test('unmount limpa', () => {
        const {unmount} = render(<ResourceSchedule rows={LINHAS} columns={COLUNAS} cards={CARTOES} />);
        unmount();
        expect(cartao(1)).toBe(null);
    });
});
