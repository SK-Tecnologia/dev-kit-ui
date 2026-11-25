import {afterEach, describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef, useState} from 'react';
import {useSkConfirm, useSkToast, useSkTooltip, useSkTreeResizer} from '../src/hooks.js';

afterEach(() => {
    vi.useRealTimers();
});

describe('useSkToast', () => {
    test('devolve a API do core e mostra o toast', () => {
        function Host() {
            const toast = useSkToast();
            return <button onClick={() => toast.success('Salvo', 'ok')}>mostrar</button>;
        }
        render(<Host />);

        fireEvent.click(screen.getByRole('button'));

        const el = document.getElementById('sk-mms-toast');
        expect(el).not.toBe(null);
        expect(el.querySelector('.sk-toast-title').textContent).toBe('Salvo');
    });

    test('a referência é estável entre renders', () => {
        const vistos = [];
        function Host() {
            const [, setN] = useState(0);
            vistos.push(useSkToast());
            return <button onClick={() => setN((n) => n + 1)}>re-render</button>;
        }
        render(<Host />);

        fireEvent.click(screen.getByRole('button'));

        expect(vistos.length).toBeGreaterThan(1);
        expect(vistos[0]).toBe(vistos[1]);
    });
});

describe('useSkConfirm', () => {
    test('abre o diálogo e resolve true no confirmar', async () => {
        let resultado = null;
        function Host() {
            const confirmar = useSkConfirm();
            return (
                <button onClick={async () => {
                    resultado = await confirmar({title: 'Excluir?'});
                }}>
                    perguntar
                </button>
            );
        }
        render(<Host />);

        fireEvent.click(screen.getByText('perguntar'));
        const overlay = document.getElementById('sk-confirm-dialog-overlay');
        expect(overlay.classList.contains('sk-hidden')).toBe(false);

        await act(async () => {
            overlay.querySelector('[data-act="confirmar"]').click();
        });

        expect(resultado).toBe(true);
    });

    test('resolve false no cancelar', async () => {
        let resultado = null;
        function Host() {
            const confirmar = useSkConfirm();
            return <button onClick={async () => {
                resultado = await confirmar({});
            }}>perguntar</button>;
        }
        render(<Host />);

        fireEvent.click(screen.getByText('perguntar'));
        await act(async () => {
            document.querySelector('[data-act="cancelar"]').click();
        });

        expect(resultado).toBe(false);
    });

    test('a função é estável entre renders', () => {
        const vistos = [];
        function Host() {
            const [, setN] = useState(0);
            vistos.push(useSkConfirm());
            return <button onClick={() => setN((n) => n + 1)}>re-render</button>;
        }
        render(<Host />);

        // getByRole('button') pegaria também os botões do overlay do diálogo,
        // que o hook cria em document.body.
        fireEvent.click(screen.getByText('re-render'));

        expect(vistos[0]).toBe(vistos[1]);
    });
});

describe('useSkTooltip', () => {
    test('habilita o tooltip enquanto montado', () => {
        vi.useFakeTimers();
        function Host() {
            useSkTooltip({atrasoMs: 100});
            return <span data-sk-tooltip="dica">alvo</span>;
        }
        render(<Host />);

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(100);
        });

        const balao = document.querySelector('.sk-tooltip');
        expect(balao.classList.contains('sk-tooltip--visivel')).toBe(true);
        expect(balao.textContent).toBe('dica');
    });

    test('desmontar remove o balão e desliga', () => {
        vi.useFakeTimers();
        function Host() {
            useSkTooltip({atrasoMs: 10});
            return <span data-sk-tooltip="dica">alvo</span>;
        }
        const {unmount} = render(<Host />);
        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(10);
        });
        expect(document.querySelector('.sk-tooltip')).not.toBe(null);

        unmount();

        expect(document.querySelector('.sk-tooltip')).toBe(null);
    });

    test('ativo: false não liga nada', () => {
        vi.useFakeTimers();
        function Host() {
            useSkTooltip({ativo: false, atrasoMs: 10});
            return <span data-sk-tooltip="dica">alvo</span>;
        }
        render(<Host />);

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(100);
        });

        expect(document.querySelector('.sk-tooltip')).toBe(null);
    });

    test('sem opções, usa o atraso padrão', () => {
        vi.useFakeTimers();
        function Host() {
            useSkTooltip();
            return <span data-sk-tooltip="dica">alvo</span>;
        }
        render(<Host />);

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(1499);
        });
        expect(document.querySelector('.sk-tooltip')?.classList.contains('sk-tooltip--visivel')).toBeFalsy();

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(document.querySelector('.sk-tooltip').classList.contains('sk-tooltip--visivel')).toBe(true);
    });
});

describe('useSkTreeResizer', () => {
    /** Host com painel + trilho, igual ao uso documentado. */
    function Split({storageKey = 'teste.largura', ...resto}) {
        const painelRef = useRef(null);
        const trilhoRef = useRef(null);
        const [largura, setLargura] = useState(null);
        useSkTreeResizer({painelRef, trilhoRef, storageKey, onChange: setLargura, ...resto});
        return (
            <div style={{display: 'flex'}}>
                <aside ref={painelRef} data-testid="painel" />
                <div ref={trilhoRef} data-testid="trilho" className="sk-tree-resizer-trilho" />
                <span data-testid="largura">{largura ?? '—'}</span>
            </div>
        );
    }

    test('aplica a largura salva ao montar e informa pelo onChange', () => {
        localStorage.setItem('teste.largura', '350');
        const {getByTestId} = render(<Split />);

        expect(getByTestId('painel').style.width).toBe('350px');
        expect(getByTestId('largura').textContent).toBe('350');
    });

    test('usa o padrão customizado', () => {
        const {getByTestId} = render(<Split larguraPadrao={280} larguraMin={100} larguraMax={400} />);
        expect(getByTestId('painel').style.width).toBe('280px');
    });

    test('arrastar o trilho redimensiona', () => {
        const {getByTestId} = render(<Split larguraPadrao={300} larguraMin={100} larguraMax={600} />);
        const painel = getByTestId('painel');
        // jsdom não faz layout: o retângulo acompanha o style que o resizer
        // acabou de aplicar (é o que o browser faria, e o mouseup lê daqui
        // para persistir).
        painel.getBoundingClientRect = () => {
            const width = parseInt(painel.style.width, 10) || 300;
            return {top: 0, left: 0, width, height: 400, right: width, bottom: 400, x: 0, y: 0, toJSON() {}};
        };

        fireEvent.mouseDown(getByTestId('trilho'), {clientX: 0, button: 0});
        fireEvent.mouseMove(document, {clientX: 60});
        fireEvent.mouseUp(document);

        expect(painel.style.width).toBe('360px');
        expect(localStorage.getItem('teste.largura')).toBe('360');
    });

    test('desmontar solta os listeners', () => {
        const {getByTestId, unmount} = render(<Split larguraPadrao={300} larguraMin={100} larguraMax={600} />);
        const painel = getByTestId('painel');
        const trilho = getByTestId('trilho');
        painel.getBoundingClientRect = () => {
            const width = parseInt(painel.style.width, 10) || 300;
            return {top: 0, left: 0, width, height: 400, right: width, bottom: 400, x: 0, y: 0, toJSON() {}};
        };

        unmount();
        fireEvent.mouseDown(trilho, {clientX: 0, button: 0});
        fireEvent.mouseMove(document, {clientX: 100});

        expect(painel.style.width).toBe('300px');
    });

    test('sem refs preenchidas, não quebra', () => {
        function Vazio() {
            const painelRef = useRef(null);
            const trilhoRef = useRef(null);
            useSkTreeResizer({painelRef, trilhoRef});
            return <div />;
        }
        expect(() => render(<Vazio />)).not.toThrow();
    });
});
