import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {Tooltip} from '../src/components/tooltip/tooltip.js';
import {medir, montar, mouse} from './helpers.js';

const balao = () => document.querySelector('.dk-tooltip');
const visivel = () => !!balao()?.classList.contains('dk-tooltip--visible');

/** Entra com o mouse num elemento (o componente escuta em captura no document). */
function passarMouse(el, x = 100, y = 100) {
    mouse(el, 'mouseover', {clientX: x, clientY: y});
}

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    Tooltip.destroy();
    vi.useRealTimers();
});

describe('exibição', () => {
    test('só aparece depois do atraso com o mouse parado', () => {
        Tooltip.init({delayMs: 500});
        const alvo = montar('<span data-dk-tooltip="Criticidade A">A</span>');

        passarMouse(alvo);
        expect(visivel()).toBe(false);

        vi.advanceTimersByTime(499);
        expect(visivel()).toBe(false);

        vi.advanceTimersByTime(1);
        expect(visivel()).toBe(true);
        expect(balao().textContent).toBe('Criticidade A');
    });

    test('ignora elemento sem data-dk-tooltip', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span title="título nativo">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(100);

        expect(visivel()).toBe(false);
    });

    test('encontra o atributo num ancestral do alvo do evento', () => {
        Tooltip.init({delayMs: 10});
        const pai = montar('<span data-dk-tooltip="do pai"><b id="filho">x</b></span>');

        passarMouse(pai.querySelector('#filho'));
        vi.advanceTimersByTime(10);

        expect(balao().textContent).toBe('do pai');
    });

    test('usa textContent — não interpreta HTML do atributo', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="<img src=x onerror=alert(1)>">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);

        expect(balao().querySelector('img')).toBe(null);
        expect(balao().textContent).toBe('<img src=x onerror=alert(1)>');
    });

    test('reaproveita um único balão entre alvos diferentes', () => {
        Tooltip.init({delayMs: 10});
        const a = montar('<span data-dk-tooltip="A">a</span>');
        const b = montar('<span data-dk-tooltip="B">b</span>');

        passarMouse(a);
        vi.advanceTimersByTime(10);
        mouse(a, 'mouseout');
        passarMouse(b);
        vi.advanceTimersByTime(10);

        expect(document.querySelectorAll('.dk-tooltip').length).toBe(1);
        expect(balao().textContent).toBe('B');
    });
});

describe('posicionamento', () => {
    test('segue o cursor, deslocado', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo, 100, 200);
        vi.advanceTimersByTime(10);
        medir(balao(), {width: 80, height: 24});

        mouse(document, 'mousemove', {clientX: 300, clientY: 400});

        expect(balao().style.left).toBe('314px');   // 300 + 14 de deslocamento
        expect(balao().style.top).toBe('414px');
    });

    test('vira para o outro lado quando não cabe à direita/abaixo', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo, 10, 10);
        vi.advanceTimersByTime(10);
        medir(balao(), {width: 200, height: 100});

        // window.innerWidth/Height do jsdom = 1024x768
        mouse(document, 'mousemove', {clientX: 1000, clientY: 760});

        expect(balao().style.left).toBe('786px');   // 1000 - 200 - 14
        expect(balao().style.top).toBe('646px');    // 760 - 100 - 14
    });
});

describe('cancelamento', () => {
    test.each(['mousedown', 'focus'])('%s esconde na hora (o usuário já agiu)', (evento) => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        expect(visivel()).toBe(true);

        alvo.dispatchEvent(new Event(evento, {bubbles: evento !== 'focus'}));
        expect(visivel()).toBe(false);
    });

    test('mousedown antes do atraso cancela o balão pendente', () => {
        Tooltip.init({delayMs: 500});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo);
        mouse(alvo, 'mousedown');
        vi.advanceTimersByTime(1000);

        expect(visivel()).toBe(false);
    });

    test('mouseout esconde', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        mouse(alvo, 'mouseout');

        expect(visivel()).toBe(false);
    });

    test('regressão: passar do elemento para um filho não esconde nem reinicia o atraso', () => {
        Tooltip.init({delayMs: 100});
        const alvo = montar('<button data-dk-tooltip="Excluir"><svg><path></path></svg></button>');
        const icone = alvo.querySelector('svg');

        passarMouse(alvo);
        vi.advanceTimersByTime(60);
        // mouseout no botão com relatedTarget = svg, depois mouseover no svg
        alvo.dispatchEvent(new MouseEvent('mouseout', {bubbles: true, relatedTarget: icone}));
        mouse(icone, 'mouseover', {clientX: 100, clientY: 100});
        vi.advanceTimersByTime(40);

        expect(visivel()).toBe(true);

        // Do filho para fora do botão: esconde.
        icone.dispatchEvent(new MouseEvent('mouseout', {bubbles: true, relatedTarget: document.body}));
        expect(visivel()).toBe(false);
    });

    test('scroll esconde', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        document.dispatchEvent(new Event('scroll'));

        expect(visivel()).toBe(false);
    });
});

describe('ciclo de vida', () => {
    test('init() duas vezes não duplica listeners', () => {
        const espiao = vi.spyOn(document, 'addEventListener');
        Tooltip.init();
        const depoisDaPrimeira = espiao.mock.calls.length;
        Tooltip.init();

        expect(espiao.mock.calls.length).toBe(depoisDaPrimeira);
    });

    test('destroy() remove o balão e solta os listeners', () => {
        Tooltip.init({delayMs: 10});
        const alvo = montar('<span data-dk-tooltip="T">x</span>');
        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        expect(balao()).not.toBe(null);

        Tooltip.destroy();
        expect(balao()).toBe(null);

        // Depois de destruir, passar o mouse não cria balão nenhum.
        passarMouse(alvo);
        vi.advanceTimersByTime(1000);
        expect(balao()).toBe(null);
    });

    test('destroy() sem init() é inofensivo', () => {
        expect(() => Tooltip.destroy()).not.toThrow();
    });

    test('o atraso volta ao padrão depois de destroy()', () => {
        Tooltip.init({delayMs: 10});
        Tooltip.destroy();
        Tooltip.init();
        const alvo = montar('<span data-dk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(1499);
        expect(visivel()).toBe(false);
        vi.advanceTimersByTime(1);
        expect(visivel()).toBe(true);
    });
});
