import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {SkTooltip} from '../src/components/SkTooltip/SkTooltip.js';
import {medir, montar, mouse} from './helpers.js';

const balao = () => document.querySelector('.sk-tooltip');
const visivel = () => !!balao()?.classList.contains('sk-tooltip--visivel');

/** Entra com o mouse num elemento (o componente escuta em captura no document). */
function passarMouse(el, x = 100, y = 100) {
    mouse(el, 'mouseover', {clientX: x, clientY: y});
}

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    SkTooltip.destruir();
    vi.useRealTimers();
});

describe('exibição', () => {
    test('só aparece depois do atraso com o mouse parado', () => {
        SkTooltip.iniciar({atrasoMs: 500});
        const alvo = montar('<span data-sk-tooltip="Criticidade A">A</span>');

        passarMouse(alvo);
        expect(visivel()).toBe(false);

        vi.advanceTimersByTime(499);
        expect(visivel()).toBe(false);

        vi.advanceTimersByTime(1);
        expect(visivel()).toBe(true);
        expect(balao().textContent).toBe('Criticidade A');
    });

    test('ignora elemento sem data-sk-tooltip', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span title="título nativo">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(100);

        expect(visivel()).toBe(false);
    });

    test('encontra o atributo num ancestral do alvo do evento', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const pai = montar('<span data-sk-tooltip="do pai"><b id="filho">x</b></span>');

        passarMouse(pai.querySelector('#filho'));
        vi.advanceTimersByTime(10);

        expect(balao().textContent).toBe('do pai');
    });

    test('usa textContent — não interpreta HTML do atributo', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="<img src=x onerror=alert(1)>">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);

        expect(balao().querySelector('img')).toBe(null);
        expect(balao().textContent).toBe('<img src=x onerror=alert(1)>');
    });

    test('reaproveita um único balão entre alvos diferentes', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const a = montar('<span data-sk-tooltip="A">a</span>');
        const b = montar('<span data-sk-tooltip="B">b</span>');

        passarMouse(a);
        vi.advanceTimersByTime(10);
        mouse(a, 'mouseout');
        passarMouse(b);
        vi.advanceTimersByTime(10);

        expect(document.querySelectorAll('.sk-tooltip').length).toBe(1);
        expect(balao().textContent).toBe('B');
    });
});

describe('posicionamento', () => {
    test('segue o cursor, deslocado', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

        passarMouse(alvo, 100, 200);
        vi.advanceTimersByTime(10);
        medir(balao(), {width: 80, height: 24});

        mouse(document, 'mousemove', {clientX: 300, clientY: 400});

        expect(balao().style.left).toBe('314px');   // 300 + 14 de deslocamento
        expect(balao().style.top).toBe('414px');
    });

    test('vira para o outro lado quando não cabe à direita/abaixo', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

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
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        expect(visivel()).toBe(true);

        alvo.dispatchEvent(new Event(evento, {bubbles: evento !== 'focus'}));
        expect(visivel()).toBe(false);
    });

    test('mousedown antes do atraso cancela o balão pendente', () => {
        SkTooltip.iniciar({atrasoMs: 500});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

        passarMouse(alvo);
        mouse(alvo, 'mousedown');
        vi.advanceTimersByTime(1000);

        expect(visivel()).toBe(false);
    });

    test('mouseout esconde', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        mouse(alvo, 'mouseout');

        expect(visivel()).toBe(false);
    });

    test('scroll esconde', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        document.dispatchEvent(new Event('scroll'));

        expect(visivel()).toBe(false);
    });
});

describe('ciclo de vida', () => {
    test('iniciar() duas vezes não duplica listeners', () => {
        const espiao = vi.spyOn(document, 'addEventListener');
        SkTooltip.iniciar();
        const depoisDaPrimeira = espiao.mock.calls.length;
        SkTooltip.iniciar();

        expect(espiao.mock.calls.length).toBe(depoisDaPrimeira);
    });

    test('destruir() remove o balão e solta os listeners', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        const alvo = montar('<span data-sk-tooltip="T">x</span>');
        passarMouse(alvo);
        vi.advanceTimersByTime(10);
        expect(balao()).not.toBe(null);

        SkTooltip.destruir();
        expect(balao()).toBe(null);

        // Depois de destruir, passar o mouse não cria balão nenhum.
        passarMouse(alvo);
        vi.advanceTimersByTime(1000);
        expect(balao()).toBe(null);
    });

    test('destruir() sem iniciar() é inofensivo', () => {
        expect(() => SkTooltip.destruir()).not.toThrow();
    });

    test('o atraso volta ao padrão depois de destruir', () => {
        SkTooltip.iniciar({atrasoMs: 10});
        SkTooltip.destruir();
        SkTooltip.iniciar();
        const alvo = montar('<span data-sk-tooltip="T">x</span>');

        passarMouse(alvo);
        vi.advanceTimersByTime(1499);
        expect(visivel()).toBe(false);
        vi.advanceTimersByTime(1);
        expect(visivel()).toBe(true);
    });
});
