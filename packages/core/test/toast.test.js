import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {Toast} from '../src/components/toast/toast.js';

const ID = '#dk-toast';
const toastEl = () => document.querySelector(ID);

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    Toast.dismiss();
    vi.runAllTimers();
    vi.useRealTimers();
});

describe('render', () => {
    test('monta o toast no body com título, mensagem e tipo', () => {
        Toast.success('Salvo', 'Árvore gravada.');

        const el = toastEl();
        expect(el).not.toBe(null);
        expect(el.parentElement).toBe(document.body);
        expect(el.classList.contains('dk-toast--success')).toBe(true);
        expect(el.querySelector('.dk-toast-title').textContent).toBe('Salvo');
        expect(el.querySelector('.dk-toast-msg').textContent).toBe('Árvore gravada.');
    });

    test.each([
        ['success', 'dk-toast--success', 'status'],
        ['error', 'dk-toast--error', 'alert'],
        ['warning', 'dk-toast--warning', 'status'],
        ['info', 'dk-toast--info', 'status']
    ])('%s aplica a classe e o role corretos', (tipo, classe, role) => {
        Toast[tipo]('T', 'M');

        expect(toastEl().classList.contains(classe)).toBe(true);
        // Só erro interrompe leitor de tela; o resto é status educado.
        expect(toastEl().getAttribute('role')).toBe(role);
    });

    test('tipo desconhecido cai em info em vez de quebrar', () => {
        Toast.show('inexistente', 'T', 'M');
        expect(toastEl().classList.contains('dk-toast--info')).toBe(true);
    });

    test('renderiza o ícone inline, sem depender de CDN', () => {
        Toast.info('T', 'M');

        const svg = toastEl().querySelector('.dk-toast-icon svg');
        expect(svg).not.toBe(null);
        expect(toastEl().querySelector('[data-lucide]')).toBe(null);
    });

    test('opts.icon troca o glifo', () => {
        Toast.success('Duplicar', 'Cópia criada.', {icon: 'copy'});

        const svg = toastEl().querySelector('.dk-toast-icon svg');
        // "copy" tem <rect>, "check" não — é o jeito de distinguir sem acoplar ao path.
        expect(svg.querySelector('rect')).not.toBe(null);
    });

    test('escapa HTML do título e da mensagem', () => {
        Toast.info('<img src=x onerror="alert(1)">', '<b>negrito</b>');

        const titulo = toastEl().querySelector('.dk-toast-title');
        expect(titulo.querySelector('img')).toBe(null);
        expect(titulo.textContent).toBe('<img src=x onerror="alert(1)">');
        expect(toastEl().querySelector('.dk-toast-msg').querySelector('b')).toBe(null);
    });

    test('só existe um toast por vez — o novo substitui o anterior', () => {
        Toast.info('Primeiro', 'A');
        Toast.error('Segundo', 'B');

        expect(document.querySelectorAll(ID).length).toBe(1);
        expect(toastEl().querySelector('.dk-toast-title').textContent).toBe('Segundo');
    });
});

describe('ciclo de vida', () => {
    test('fecha sozinho depois de 3,6 s', () => {
        Toast.success('T', 'M');

        vi.advanceTimersByTime(3599);
        expect(toastEl()).not.toBe(null);

        vi.advanceTimersByTime(1);     // dispara o dismiss
        vi.advanceTimersByTime(400);   // espera a animação de saída
        expect(toastEl()).toBe(null);
    });

    test.each(['error', 'warning'])('%s fica 8 s (sticky), não 3,6 s', (tipo) => {
        Toast[tipo]('T', 'M');

        vi.advanceTimersByTime(3600 + 400);
        expect(toastEl()).not.toBe(null);

        vi.advanceTimersByTime(8000 - 3600);
        vi.advanceTimersByTime(400);
        expect(toastEl()).toBe(null);
    });

    test('durationMs sobrescreve o tempo visível', () => {
        Toast.info('T', 'M', {durationMs: 100});

        vi.advanceTimersByTime(100 + 400);
        expect(toastEl()).toBe(null);
    });

    test('regressão: durationMs: 0 não fecha sozinho', () => {
        Toast.success('T', 'M', {durationMs: 0});

        vi.advanceTimersByTime(60000);
        expect(toastEl()).not.toBe(null);

        toastEl().querySelector('.dk-toast-close').click();
        vi.advanceTimersByTime(400);
        expect(toastEl()).toBe(null);
    });

    test('durationMs negativo cai no padrão', () => {
        Toast.info('T', 'M', {durationMs: -5});
        vi.advanceTimersByTime(3600 + 400);
        expect(toastEl()).toBe(null);
    });

    test('o botão X fecha antes do tempo', () => {
        Toast.info('T', 'M');

        toastEl().querySelector('.dk-toast-close').click();
        vi.advanceTimersByTime(400);

        expect(toastEl()).toBe(null);
    });

    test('dismiss() fecha programaticamente e é seguro sem toast aberto', () => {
        Toast.info('T', 'M');
        Toast.dismiss();
        vi.advanceTimersByTime(400);
        expect(toastEl()).toBe(null);

        expect(() => Toast.dismiss()).not.toThrow();
    });

    test('substituir um toast cancela o timer do anterior', () => {
        Toast.info('Primeiro', 'A');
        vi.advanceTimersByTime(3000);

        Toast.info('Segundo', 'B');
        // Se o timer antigo tivesse sobrevivido, ele fecharia o novo em 600ms.
        vi.advanceTimersByTime(1000);

        expect(toastEl()).not.toBe(null);
        expect(toastEl().querySelector('.dk-toast-title').textContent).toBe('Segundo');
    });
});
