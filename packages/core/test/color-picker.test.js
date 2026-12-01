import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {ColorPicker} from '../src/components/color-picker/color-picker.js';
import {medir} from './helpers.js';

function criarAncora({top = 100, left = 100, width = 30, height = 30} = {}) {
    const btn = document.createElement('button');
    document.body.appendChild(btn);
    medir(btn, {top, left, width, height});
    return btn;
}

const pop = () => document.querySelector('.dk-color-picker');
const q = (sel) => pop().querySelector(sel);

/** jsdom não tem PointerEvent em todas as versões; o tipo é o que importa. */
function pointer(alvo, tipo, {x = 0, y = 0} = {}) {
    alvo.dispatchEvent(new MouseEvent(tipo, {bubbles: true, cancelable: true, clientX: x, clientY: y}));
}

function trocar(input, valor) {
    input.value = valor;
    input.dispatchEvent(new Event('change', {bubbles: true}));
}

function tecla(alvo, key, extra) {
    alvo.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true, ...extra}));
}

describe('ColorPicker', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        localStorage.clear();
        window.innerWidth = 1024;
        window.innerHeight = 768;
    });

    afterEach(() => {
        delete window.EyeDropper;
    });

    it('não cria DOM antes de open()', () => {
        const p = new ColorPicker();
        expect(pop()).toBeNull();
        expect(p.isOpen()).toBe(false);
    });

    it('abre no body com o valor inicial nos campos', () => {
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora(), value: '#FF000080'});

        expect(p.isOpen()).toBe(true);
        expect(pop().parentElement).toBe(document.body);
        expect(pop().getAttribute('role')).toBe('dialog');
        expect(q('[data-field="hex"]').value).toBe('#ff000080');
        expect(q('[data-field="opacity"]').value).toBe('50%');
        expect(q('[data-action="hue"]').getAttribute('aria-valuenow')).toBe('0');
        expect(p.getValue()).toBe('#ff000080');
    });

    it('valor inválido cai no padrão', () => {
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora(), value: 'azul'});
        expect(q('[data-field="hex"]').value).toBe('#3b82f6');
    });

    it('posiciona abaixo da âncora, alinhado pela esquerda', () => {
        new ColorPicker().open({anchorEl: criarAncora({top: 100, left: 100, height: 30})});
        expect(pop().style.top).toBe('138px');
        expect(pop().style.left).toBe('100px');
        expect(pop().style.width).toBe('260px');
    });

    it('sobe quando falta espaço embaixo e encosta na direita', () => {
        new ColorPicker().open({anchorEl: criarAncora({top: 700, left: 1000, height: 30})});
        expect(pop().style.top).toBe((700 - 8 - 340) + 'px');
        expect(pop().style.left).toBe((1024 - 260 - 8) + 'px');
    });

    it('reposiciona no resize', () => {
        const ancora = criarAncora({top: 100, left: 100});
        new ColorPicker().open({anchorEl: ancora});
        medir(ancora, {top: 200, left: 50, width: 30, height: 30});
        window.dispatchEvent(new Event('resize'));
        expect(pop().style.top).toBe('238px');
        expect(pop().style.left).toBe('50px');
    });

    it('campo hex emite onChange; inválido é revertido', () => {
        const onChange = vi.fn();
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora(), value: '#000000', onChange});

        trocar(q('[data-field="hex"]'), '00ff00');
        expect(onChange).toHaveBeenLastCalledWith('#00ff00');
        expect(q('[data-field="hex"]').value).toBe('#00ff00');

        trocar(q('[data-field="hex"]'), 'zzz');
        expect(q('[data-field="hex"]').value).toBe('#00ff00');
        expect(onChange).toHaveBeenCalledTimes(1);

        trocar(q('[data-field="hex"]'), '#00FF00');
        expect(onChange).toHaveBeenCalledTimes(1); // mesma cor não reemite
    });

    it('campo de opacidade', () => {
        const onChange = vi.fn();
        new ColorPicker().open({anchorEl: criarAncora(), value: '#000000', onChange});

        trocar(q('[data-field="opacity"]'), '50%');
        expect(onChange).toHaveBeenLastCalledWith('#00000080');
        trocar(q('[data-field="opacity"]'), 'abc');
        expect(q('[data-field="opacity"]').value).toBe('50%');
        trocar(q('[data-field="opacity"]'), '150');
        expect(onChange).toHaveBeenLastCalledWith('#000000');
    });

    it('alpha:false esconde opacidade e descarta o alfa do valor', () => {
        const onChange = vi.fn();
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora(), value: '#ff000080', alpha: false, onChange});

        expect(q('[data-action="alpha"]')).toBeNull();
        expect(q('[data-field="opacity"]')).toBeNull();
        expect(q('[data-field="hex"]').value).toBe('#ff0000');
        trocar(q('[data-field="hex"]'), '#0000ff80');
        expect(onChange).toHaveBeenLastCalledWith('#0000ff');
    });

    it('arrasto no quadrado S/V, na matiz e na opacidade (Pointer Events)', () => {
        const onChange = vi.fn();
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora(), value: '#ff0000', onChange});

        const sv = medir(q('[data-action="sv"]'), {top: 0, left: 0, width: 200, height: 100});
        pointer(sv, 'pointerdown', {x: 200, y: 100}); // s=100, v=0 → preto
        expect(onChange).toHaveBeenLastCalledWith('#000000');
        pointer(document, 'pointermove', {x: 200, y: 0}); // v=100 → vermelho
        expect(onChange).toHaveBeenLastCalledWith('#ff0000');
        pointer(document, 'pointerup');
        pointer(document, 'pointermove', {x: 0, y: 100});
        expect(onChange).toHaveBeenLastCalledWith('#ff0000'); // soltou: não segue

        const hue = medir(q('[data-action="hue"]'), {top: 0, left: 0, width: 360, height: 12});
        pointer(hue, 'pointerdown', {x: 240, y: 5});
        pointer(document, 'pointerup');
        expect(onChange).toHaveBeenLastCalledWith('#0000ff');

        const alpha = medir(q('[data-action="alpha"]'), {top: 0, left: 0, width: 100, height: 12});
        pointer(alpha, 'pointerdown', {x: 50, y: 5});
        pointer(document, 'pointercancel');
        expect(onChange).toHaveBeenLastCalledWith('#0000ff80');
    });

    it('sliders respondem a teclado', () => {
        const onChange = vi.fn();
        new ColorPicker().open({anchorEl: criarAncora(), value: '#ff0000', onChange});

        tecla(q('[data-action="hue"]'), 'ArrowRight', {shiftKey: true});
        expect(q('[data-action="hue"]').getAttribute('aria-valuenow')).toBe('10');
        tecla(q('[data-action="hue"]'), 'ArrowLeft', {shiftKey: true});
        expect(onChange).toHaveBeenLastCalledWith('#ff0000');

        tecla(q('[data-action="alpha"]'), 'ArrowDown');
        expect(q('[data-field="opacity"]').value).toBe('99%');
        tecla(q('[data-action="alpha"]'), 'ArrowUp', {shiftKey: true});
        expect(q('[data-field="opacity"]').value).toBe('100%');

        tecla(q('[data-action="sv"]'), 'ArrowDown', {shiftKey: true});
        expect(onChange).toHaveBeenLastCalledWith('#e60000');
        tecla(q('[data-action="sv"]'), 'ArrowLeft');
        tecla(q('[data-action="sv"]'), 'Enter'); // ignorado
        tecla(q('[data-field="hex"]'), 'ArrowLeft'); // fora dos sliders
        expect(q('[data-action="sv"]').getAttribute('aria-valuetext')).toBe('99% / 90%');
    });

    it('fecha em Escape e em clique-fora, não no clique na âncora nem dentro', () => {
        const onClose = vi.fn();
        const ancora = criarAncora();
        const p = new ColorPicker();
        p.open({anchorEl: ancora, value: '#123456', onClose});

        pointer(ancora, 'pointerdown');
        pointer(q('[data-field="hex"]'), 'pointerdown');
        expect(p.isOpen()).toBe(true);

        pointer(document.body, 'pointerdown');
        expect(p.isOpen()).toBe(false);
        expect(onClose).toHaveBeenCalledWith('#123456');

        p.open({anchorEl: ancora});
        tecla(document, 'Escape');
        expect(p.isOpen()).toBe(false);
        expect(pop()).toBeNull();
    });

    it('um aberto por vez na página', () => {
        const a = new ColorPicker();
        const b = new ColorPicker();
        a.open({anchorEl: criarAncora()});
        b.open({anchorEl: criarAncora()});
        expect(a.isOpen()).toBe(false);
        expect(b.isOpen()).toBe(true);
        expect(document.querySelectorAll('.dk-color-picker').length).toBe(1);
    });

    it('últimas cores: semente na paleta, clique aplica, grava ao fechar se mudou', () => {
        const onChange = vi.fn();
        const p = new ColorPicker();
        const opts = {anchorEl: criarAncora(), value: '#000000', onChange, storageKey: 'tela.cores', palette: ['#111111', '#222222']};
        p.open(opts);

        const swatches = pop().querySelectorAll('[data-color]');
        expect([...swatches].map((s) => s.dataset.color)).toEqual(['#111111', '#222222']);
        swatches[1].click();
        expect(onChange).toHaveBeenLastCalledWith('#222222');

        p.close();
        expect(JSON.parse(localStorage.getItem('tela.cores'))).toEqual(['#222222', '#111111']);

        // reabrir sem mudar nada não grava a cor inicial
        p.open({...opts, value: '#abcdef'});
        p.close();
        expect(JSON.parse(localStorage.getItem('tela.cores'))).toEqual(['#222222', '#111111']);
    });

    it('recolhe/expande as últimas cores; showRecent:false omite a seção', () => {
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora()});
        const toggle = q('[data-action="toggle-recent"]');
        toggle.click();
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(q('[data-role="recent"]').classList.contains('dk-hidden')).toBe(true);
        toggle.click();
        expect(q('[data-role="recent"]').classList.contains('dk-hidden')).toBe(false);

        p.open({anchorEl: criarAncora(), showRecent: false, texts: {hex: 'HEX'}});
        expect(q('[data-role="recent"]')).toBeNull();
        expect(q('.dk-color-picker-field-label').textContent).toBe('HEX');
    });

    it('conta-gotas só aparece com window.EyeDropper e aplica a cor', async () => {
        const p = new ColorPicker();
        p.open({anchorEl: criarAncora()});
        expect(q('[data-action="eyedropper"]')).toBeNull();

        const onChange = vi.fn();
        window.EyeDropper = class {
            open() {
                return Promise.resolve({sRGBHex: '#abcdef'});
            }
        };
        p.open({anchorEl: criarAncora(), value: '#00000080', onChange});
        q('[data-action="eyedropper"]').click();
        await new Promise((r) => setTimeout(r, 0));
        expect(onChange).toHaveBeenLastCalledWith('#abcdef');

        window.EyeDropper = class {
            open() {
                return Promise.reject(new Error('cancelado'));
            }
        };
        q('[data-action="eyedropper"]').click();
        await new Promise((r) => setTimeout(r, 0));
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('destroy fecha e solta os listeners, sem disparar onClose', () => {
        const p = new ColorPicker();
        const onClose = vi.fn();
        p.open({anchorEl: criarAncora(), onClose});
        p.destroy();
        expect(pop()).toBeNull();
        expect(onClose).not.toHaveBeenCalled();
        tecla(document, 'Escape');
        window.dispatchEvent(new Event('resize'));
        expect(onClose).not.toHaveBeenCalled();
        p.close(); // idempotente
        expect(onClose).not.toHaveBeenCalled();
    });

    it('regressão: reabrir a mesma instância não dispara o onClose anterior', () => {
        const p = new ColorPicker();
        const primeiro = vi.fn();
        const segundo = vi.fn();
        p.open({anchorEl: criarAncora(), value: '#111111', onClose: primeiro});
        p.open({anchorEl: criarAncora(), value: '#222222', onClose: segundo});

        expect(primeiro).not.toHaveBeenCalled();
        expect(document.querySelectorAll('.dk-color-picker')).toHaveLength(1);

        p.close();
        expect(segundo).toHaveBeenCalledWith('#222222');
        expect(primeiro).not.toHaveBeenCalled();
    });

    it('abrir OUTRA instância fecha a anterior com onClose', () => {
        const a = new ColorPicker();
        const b = new ColorPicker();
        const onCloseA = vi.fn();
        a.open({anchorEl: criarAncora(), value: '#111111', onClose: onCloseA});
        b.open({anchorEl: criarAncora()});
        expect(onCloseA).toHaveBeenCalledWith('#111111');
        b.destroy();
    });

    it('sem âncora não posiciona, mas abre', () => {
        const p = new ColorPicker();
        p.open();
        expect(p.isOpen()).toBe(true);
        expect(pop().style.top).toBe('');
        p.destroy();
    });
});
