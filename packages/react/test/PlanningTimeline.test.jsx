import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render} from '@testing-library/react';
import {createRef, useState} from 'react';
import {PlanningTimeline} from '../src/PlanningTimeline.jsx';
import {usePlanningTimelineDragDrop} from '../src/hooks.js';

const LINHAS = [{id: 'a'}, {id: 'b'}];
const COLUNAS = [
    {date: '2026-11-23', topLabel: 'SEG', dayLabel: '23'},
    {date: '2026-11-24', topLabel: 'TER', dayLabel: '24'},
    {date: '2026-11-25', topLabel: 'QUA', dayLabel: '25'}
];
const BARRAS = [{id: 1, rowId: 'a', start: '2026-11-23', end: '2026-11-24', label: 'Parada'}];
const barra = (id) => document.querySelector('[data-bar-id="' + id + '"]');

describe('PlanningTimeline', () => {
    test('desenha cabeçalho e barras', () => {
        render(<PlanningTimeline rows={LINHAS} columns={COLUNAS} bars={BARRAS} />);
        expect(document.querySelectorAll('.dk-planning-timeline-header-col').length).toBe(3);
        expect(barra('1')).not.toBe(null);
    });

    test('trocar as barras redesenha', () => {
        const {rerender} = render(<PlanningTimeline rows={LINHAS} columns={COLUNAS} bars={BARRAS} />);
        rerender(<PlanningTimeline rows={LINHAS} columns={COLUNAS} bars={[]} />);
        expect(barra('1')).toBe(null);
    });

    test('clique na barra avisa', () => {
        const onBarSelect = vi.fn();
        render(<PlanningTimeline rows={LINHAS} columns={COLUNAS} bars={BARRAS} onBarSelect={onBarSelect} />);

        fireEvent.click(barra('1'));

        expect(onBarSelect).toHaveBeenCalledWith('1');
    });

    test('dragDrop move a barra preservando a duração', () => {
        const ref = createRef();
        const onBarMove = vi.fn();
        function Host() {
            const [barras] = useState(BARRAS);
            const dd = usePlanningTimelineDragDrop({getBars: () => barras, onBarMove});
            return <PlanningTimeline ref={ref} rows={LINHAS} columns={COLUNAS} bars={barras} dragDrop={dd} />;
        }
        render(<Host />);

        act(() => {
            ref.current.instance.options.onBarMove({barId: '1', rowId: 'b', date: '2026-11-24'});
        });

        expect(onBarMove).toHaveBeenCalledWith(expect.objectContaining({
            barId: '1', rowId: 'b', start: '2026-11-24', end: '2026-11-25'
        }));
    });

    test('unmount limpa', () => {
        const {unmount} = render(<PlanningTimeline rows={LINHAS} columns={COLUNAS} bars={BARRAS} />);
        unmount();
        expect(document.querySelector('.dk-planning-timeline-grid')).toBe(null);
    });
});
