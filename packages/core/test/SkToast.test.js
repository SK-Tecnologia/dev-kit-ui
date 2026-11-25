import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {SkToast} from '../src/components/SkToast/SkToast.js';

const ID = '#sk-mms-toast';
const toastEl = () => document.querySelector(ID);

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    SkToast.dismiss();
    vi.runAllTimers();
    vi.useRealTimers();
});

describe('render', () => {
    test('monta o toast no body com título, mensagem e tipo', () => {
        SkToast.success('Salvo', 'Árvore gravada.');

        const el = toastEl();
        expect(el).not.toBe(null);
        expect(el.parentElement).toBe(document.body);
        expect(el.classList.contains('sk-toast--success')).toBe(true);
        expect(el.querySelector('.sk-toast-title').textContent).toBe('Salvo');
        expect(el.querySelector('.sk-toast-msg').textContent).toBe('Árvore gravada.');
    });

    test.each([
        ['success', 'sk-toast--success', 'status'],
        ['error', 'sk-toast--error', 'alert'],
        ['warning', 'sk-toast--warning', 'status'],
        ['info', 'sk-toast--info', 'status']
    ])('%s aplica a classe e o role corretos', (tipo, classe, role) => {
        SkToast[tipo]('T', 'M');

        expect(toastEl().classList.contains(classe)).toBe(true);
        // Só erro interrompe leitor de tela; o resto é status educado.
        expect(toastEl().getAttribute('role')).toBe(role);
    });

    test('tipo desconhecido cai em info em vez de quebrar', () => {
        SkToast.show('inexistente', 'T', 'M');
        expect(toastEl().classList.contains('sk-toast--info')).toBe(true);
    });

    test('renderiza o ícone inline, sem depender de CDN', () => {
        SkToast.info('T', 'M');

        const svg = toastEl().querySelector('.sk-toast-icon svg');
        expect(svg).not.toBe(null);
        expect(toastEl().querySelector('[data-lucide]')).toBe(null);
    });

    test('opts.icon troca o glifo', () => {
        SkToast.success('Duplicar', 'Cópia criada.', {icon: 'copy'});

        const svg = toastEl().querySelector('.sk-toast-icon svg');
        // "copy" tem <rect>, "check" não — é o jeito de distinguir sem acoplar ao path.
        expect(svg.querySelector('rect')).not.toBe(null);
    });

    test('escapa HTML do título e da mensagem', () => {
        SkToast.info('<img src=x onerror="alert(1)">', '<b>negrito</b>');

        const titulo = toastEl().querySelector('.sk-toast-title');
        expect(titulo.querySelector('img')).toBe(null);
        expect(titulo.textContent).toBe('<img src=x onerror="alert(1)">');
        expect(toastEl().querySelector('.sk-toast-msg').querySelector('b')).toBe(null);
    });

    test('só existe um toast por vez — o novo substitui o anterior', () => {
        SkToast.info('Primeiro', 'A');
        SkToast.error('Segundo', 'B');

        expect(document.querySelectorAll(ID).length).toBe(1);
        expect(toastEl().querySelector('.sk-toast-title').textContent).toBe('Segundo');
    });
});

describe('ciclo de vida', () => {
    test('fecha sozinho depois de 3,6 s', () => {
        SkToast.success('T', 'M');

        vi.advanceTimersByTime(3599);
        expect(toastEl()).not.toBe(null);

        vi.advanceTimersByTime(1);     // dispara o dismiss
        vi.advanceTimersByTime(400);   // espera a animação de saída
        expect(toastEl()).toBe(null);
    });

    test.each(['error', 'warning'])('%s fica 8 s (sticky), não 3,6 s', (tipo) => {
        SkToast[tipo]('T', 'M');

        vi.advanceTimersByTime(3600 + 400);
        expect(toastEl()).not.toBe(null);

        vi.advanceTimersByTime(8000 - 3600);
        vi.advanceTimersByTime(400);
        expect(toastEl()).toBe(null);
    });

    test('duracaoMs sobrescreve o tempo visível', () => {
        SkToast.info('T', 'M', {duracaoMs: 100});

        vi.advanceTimersByTime(100 + 400);
        expect(toastEl()).toBe(null);
    });

    test('o botão X fecha antes do tempo', () => {
        SkToast.info('T', 'M');

        toastEl().querySelector('.sk-toast-close').click();
        vi.advanceTimersByTime(400);

        expect(toastEl()).toBe(null);
    });

    test('dismiss() fecha programaticamente e é seguro sem toast aberto', () => {
        SkToast.info('T', 'M');
        SkToast.dismiss();
        vi.advanceTimersByTime(400);
        expect(toastEl()).toBe(null);

        expect(() => SkToast.dismiss()).not.toThrow();
    });

    test('substituir um toast cancela o timer do anterior', () => {
        SkToast.info('Primeiro', 'A');
        vi.advanceTimersByTime(3000);

        SkToast.info('Segundo', 'B');
        // Se o timer antigo tivesse sobrevivido, ele fecharia o novo em 600ms.
        vi.advanceTimersByTime(1000);

        expect(toastEl()).not.toBe(null);
        expect(toastEl().querySelector('.sk-toast-title').textContent).toBe('Segundo');
    });
});
