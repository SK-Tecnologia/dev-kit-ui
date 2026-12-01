import {afterEach, describe, expect, test, vi} from 'vitest';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef, useState} from 'react';
import {useConfirm, useToast, useTooltip, useTreeResizer} from '../src/hooks.js';

afterEach(() => {
    vi.useRealTimers();
});

describe('useToast', () => {
    test('devolve a API do core e mostra o toast', () => {
        function Host() {
            const toast = useToast();
            return <button onClick={() => toast.success('Salvo', 'ok')}>mostrar</button>;
        }
        render(<Host />);

        fireEvent.click(screen.getByRole('button'));

        const el = document.getElementById('dk-toast');
        expect(el).not.toBe(null);
        expect(el.querySelector('.dk-toast-title').textContent).toBe('Salvo');
    });

    test('a referência é estável entre renders', () => {
        const vistos = [];
        function Host() {
            const [, setN] = useState(0);
            vistos.push(useToast());
            return <button onClick={() => setN((n) => n + 1)}>re-render</button>;
        }
        render(<Host />);

        fireEvent.click(screen.getByRole('button'));

        expect(vistos.length).toBeGreaterThan(1);
        expect(vistos[0]).toBe(vistos[1]);
    });
});

describe('useConfirm', () => {
    test('abre o diálogo e resolve true no confirmar', async () => {
        let resultado = null;
        function Host() {
            const confirmar = useConfirm();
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
        const overlay = document.querySelector('[data-dk-confirm-dialog]');
        expect(overlay.classList.contains('dk-hidden')).toBe(false);

        await act(async () => {
            overlay.querySelector('[data-action="confirm"]').click();
        });

        expect(resultado).toBe(true);
    });

    test('resolve false no cancelar', async () => {
        let resultado = null;
        function Host() {
            const confirmar = useConfirm();
            return <button onClick={async () => {
                resultado = await confirmar({});
            }}>perguntar</button>;
        }
        render(<Host />);

        fireEvent.click(screen.getByText('perguntar'));
        await act(async () => {
            document.querySelector('[data-action="cancel"]').click();
        });

        expect(resultado).toBe(false);
    });

    test('desmontar com o diálogo aberto fecha e resolve false', async () => {
        let promessa = null;
        function Host() {
            const confirmar = useConfirm();
            return <button onClick={() => {
                promessa = confirmar({});
            }}>perguntar</button>;
        }
        const {unmount} = render(<Host />);

        fireEvent.click(screen.getByText('perguntar'));
        unmount();

        expect(await promessa).toBe(false);
        expect(document.querySelector('[data-dk-confirm-dialog]').classList.contains('dk-hidden')).toBe(true);
    });

    test('a função é estável entre renders', () => {
        const vistos = [];
        function Host() {
            const [, setN] = useState(0);
            vistos.push(useConfirm());
            return <button onClick={() => setN((n) => n + 1)}>re-render</button>;
        }
        render(<Host />);

        // getByRole('button') pegaria também os botões do overlay do diálogo,
        // que o hook cria em document.body.
        fireEvent.click(screen.getByText('re-render'));

        expect(vistos[0]).toBe(vistos[1]);
    });
});

describe('useTooltip', () => {
    test('habilita o tooltip enquanto montado', () => {
        vi.useFakeTimers();
        function Host() {
            useTooltip({delayMs: 100});
            return <span data-dk-tooltip="dica">alvo</span>;
        }
        render(<Host />);

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(100);
        });

        const balao = document.querySelector('.dk-tooltip');
        expect(balao.classList.contains('dk-tooltip--visible')).toBe(true);
        expect(balao.textContent).toBe('dica');
    });

    test('desmontar remove o balão e desliga', () => {
        vi.useFakeTimers();
        function Host() {
            useTooltip({delayMs: 10});
            return <span data-dk-tooltip="dica">alvo</span>;
        }
        const {unmount} = render(<Host />);
        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(10);
        });
        expect(document.querySelector('.dk-tooltip')).not.toBe(null);

        unmount();

        expect(document.querySelector('.dk-tooltip')).toBe(null);
    });

    test('regressão: o primeiro unmount não desliga para os outros', () => {
        vi.useFakeTimers();
        function A() {
            useTooltip({delayMs: 10});
            return null;
        }
        function B() {
            useTooltip({delayMs: 10});
            return <span data-dk-tooltip="dica">alvo</span>;
        }
        const a = render(<A />);
        render(<B />);

        a.unmount();

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(10);
        });
        const balao = document.querySelector('.dk-tooltip');
        expect(balao?.classList.contains('dk-tooltip--visible')).toBe(true);
    });

    test('enabled: false não liga nada', () => {
        vi.useFakeTimers();
        function Host() {
            useTooltip({enabled: false, delayMs: 10});
            return <span data-dk-tooltip="dica">alvo</span>;
        }
        render(<Host />);

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(100);
        });

        expect(document.querySelector('.dk-tooltip')).toBe(null);
    });

    test('sem opções, usa o atraso padrão', () => {
        vi.useFakeTimers();
        function Host() {
            useTooltip();
            return <span data-dk-tooltip="dica">alvo</span>;
        }
        render(<Host />);

        fireEvent.mouseOver(screen.getByText('alvo'), {clientX: 10, clientY: 10});
        act(() => {
            vi.advanceTimersByTime(1499);
        });
        expect(document.querySelector('.dk-tooltip')?.classList.contains('dk-tooltip--visible')).toBeFalsy();

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(document.querySelector('.dk-tooltip').classList.contains('dk-tooltip--visible')).toBe(true);
    });
});

describe('useTreeResizer', () => {
    /** Host com painel + trilho, igual ao uso documentado. */
    function Split({storageKey = 'teste.largura', ...resto}) {
        const panelRef = useRef(null);
        const handleRef = useRef(null);
        const [largura, setLargura] = useState(null);
        useTreeResizer({panelRef, handleRef, storageKey, onChange: setLargura, ...resto});
        return (
            <div style={{display: 'flex'}}>
                <aside ref={panelRef} data-testid="painel" />
                <div ref={handleRef} data-testid="trilho" className="dk-tree-resizer-handle" />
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
        const {getByTestId} = render(<Split defaultWidth={280} minWidth={100} maxWidth={400} />);
        expect(getByTestId('painel').style.width).toBe('280px');
    });

    test('arrastar o trilho redimensiona', () => {
        const {getByTestId} = render(<Split defaultWidth={300} minWidth={100} maxWidth={600} />);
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
        const {getByTestId, unmount} = render(<Split defaultWidth={300} minWidth={100} maxWidth={600} />);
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
            const panelRef = useRef(null);
            const handleRef = useRef(null);
            useTreeResizer({panelRef, handleRef});
            return <div />;
        }
        expect(() => render(<Vazio />)).not.toThrow();
    });
});
