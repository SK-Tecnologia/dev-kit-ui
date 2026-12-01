import {describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render, waitFor} from '@testing-library/react';
import {createRef} from 'react';
import {LazySections} from '../src/LazySections.jsx';

const COLUNAS = [{field: 'NOME', label: 'Nome', order: 1}];
const linhasDe = (id) => [{id: 1, NOME: 'linha-' + id}];
const secoes = () => [
    {id: 'a', title: 'Peças', columns: COLUNAS},
    {id: 'b', title: 'Horas', columns: COLUNAS}
];
const item = (id) => document.querySelector('[data-section="' + id + '"]');
const header = (id) => item(id).querySelector('.dk-lazy-sections-header');
const trs = (id) => [...item(id).querySelectorAll('.dk-data-grid-tr')];

describe('LazySections', () => {
    test('desenha os cards e carrega sob demanda', async () => {
        const loadSection = vi.fn((s) => Promise.resolve({rows: linhasDe(s.id)}));
        render(<LazySections sections={secoes()} loadSection={loadSection} />);

        expect(document.querySelectorAll('.dk-lazy-sections-item')).toHaveLength(2);
        expect(loadSection).not.toHaveBeenCalled();

        fireEvent.click(header('a'));

        await waitFor(() => expect(trs('a')).toHaveLength(1));
        expect(trs('a')[0].textContent).toContain('linha-a');
        expect(loadSection).toHaveBeenCalledTimes(1);
    });

    test('className e style vão para o container', () => {
        const {container} = render(
            <LazySections sections={[]} loadSection={() => []} className="s" style={{height: 10}} />
        );
        expect(container.firstChild.className).toContain('s');
        expect(container.firstChild.style.height).toBe('10px');
    });

    test('re-render com sections e loadSection inline novos não recarrega nem perde o estado', async () => {
        const chamadas = vi.fn();
        const Host = ({n}) => (
            <LazySections
                sections={secoes()}
                loadSection={(s) => {
                    chamadas(s.id, n);
                    return Promise.resolve({rows: linhasDe(s.id + n)});
                }}
                onToggle={() => {}}
            />
        );
        const {rerender} = render(<Host n={1} />);
        fireEvent.click(header('a'));
        await waitFor(() => expect(trs('a')).toHaveLength(1));

        rerender(<Host n={2} />);

        expect(chamadas).toHaveBeenCalledTimes(1);
        expect(trs('a')[0].textContent).toContain('linha-a1');
        expect(header('a').getAttribute('aria-expanded')).toBe('true');

        // a carga seguinte usa a versão mais nova da prop
        fireEvent.click(header('b'));
        await waitFor(() => expect(trs('b')).toHaveLength(1));
        expect(chamadas).toHaveBeenLastCalledWith('b', 2);
    });

    test('callbacks recebem a linha e a seção', async () => {
        const onToggle = vi.fn();
        const onRowOpen = vi.fn();
        const onRowSelect = vi.fn();
        render(
            <LazySections sections={secoes()} loadSection={(s) => ({rows: linhasDe(s.id)})}
                          onToggle={onToggle} onRowOpen={onRowOpen} onRowSelect={onRowSelect} />
        );
        fireEvent.click(header('b'));
        await waitFor(() => expect(trs('b')).toHaveLength(1));

        fireEvent.click(trs('b')[0]);
        fireEvent.doubleClick(trs('b')[0]);

        expect(onToggle).toHaveBeenCalledWith('b', true);
        expect(onRowSelect).toHaveBeenCalledWith(expect.objectContaining({NOME: 'linha-b'}), expect.objectContaining({id: 'b'}));
        expect(onRowOpen).toHaveBeenCalledWith(expect.objectContaining({NOME: 'linha-b'}), expect.objectContaining({id: 'b'}));
    });

    test('ref expõe instance, expand, collapse e reload', async () => {
        const ref = createRef();
        let versao = 1;
        const loadSection = vi.fn((s) => Promise.resolve({rows: linhasDe(s.id + versao)}));
        render(<LazySections ref={ref} sections={secoes()} loadSection={loadSection} />);

        expect(ref.current.instance).toBeTruthy();
        act(() => ref.current.expand('a'));
        await waitFor(() => expect(trs('a')).toHaveLength(1));

        versao = 2;
        act(() => ref.current.reload());
        await waitFor(() => expect(trs('a')[0].textContent).toContain('linha-a2'));

        act(() => ref.current.collapse('a'));
        expect(header('a').getAttribute('aria-expanded')).toBe('false');
    });

    test('sectionClassName, headerClassName e renderTitle chegam ao core; className fica no container', () => {
        const {container} = render(
            <LazySections className="host" sections={secoes()} loadSection={() => []}
                          sectionClassName="card" headerClassName="card-header"
                          renderTitle={(s) => '<b class="t">' + s.id + '</b>'} />
        );
        expect(container.firstChild.className).toBe('host');
        expect(item('a').classList.contains('card')).toBe(true);
        expect(header('a').classList.contains('card-header')).toBe(true);
        expect(header('a').querySelector('.t').textContent).toBe('a');
    });

    test('unmount chama destroy e descarta carga pendente', async () => {
        const ref = createRef();
        let resolver;
        const {unmount} = render(
            <LazySections ref={ref} sections={secoes()} loadSection={() => new Promise((r) => { resolver = r; })} />
        );
        fireEvent.click(header('a'));
        const destroy = vi.spyOn(ref.current.instance, 'destroy');

        unmount();
        resolver({rows: linhasDe('a')});
        await Promise.resolve();

        expect(destroy).toHaveBeenCalled();
        expect(document.querySelector('.dk-lazy-sections-item')).toBeNull();
    });
});
