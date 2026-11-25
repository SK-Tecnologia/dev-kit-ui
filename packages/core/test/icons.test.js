import {afterEach, describe, expect, test} from 'vitest';
import {ICONES, icone, registrarIcone, renderizarIcones} from '../src/icons/index.js';
import {montar} from './helpers.js';

const originais = {...ICONES};

afterEach(() => {
    // registrarIcone muta o registry compartilhado entre testes.
    Object.keys(ICONES).forEach((k) => {
        if (!(k in originais)) {
            delete ICONES[k];
        } else {
            ICONES[k] = originais[k];
        }
    });
});

describe('icone()', () => {
    test('devolve um SVG com a classe e o viewBox da lib', () => {
        const svg = icone('check');

        expect(svg).toMatch(/^<svg class="sk-icon" viewBox="0 0 24 24" aria-hidden="true">/);
        expect(svg).toContain('</svg>');
        expect(svg).toContain(ICONES.check);
    });

    test('nome desconhecido devolve string vazia, não quebra o render', () => {
        expect(icone('nao-existe')).toBe('');
        expect(icone('')).toBe('');
        expect(icone(null)).toBe('');
        expect(icone(undefined)).toBe('');
    });

    test('classe extra é acrescentada, não substitui a sk-icon', () => {
        expect(icone('x', {classe: 'minha-classe'}))
            .toContain('class="sk-icon minha-classe"');
    });

    test('tamanho vira estilo inline', () => {
        expect(icone('x', {tamanho: '1.5rem'})).toContain('style="width:1.5rem;height:1.5rem"');
        expect(icone('x')).not.toContain('style=');
    });

    test.each([
        ['chevron-back', 'chevron-left'],
        ['chevron-forward', 'chevron-right'],
        ['close', 'x'],
        ['checkmark', 'check'],
        ['time', 'clock'],
        ['information-circle-outline', 'info'],
        ['warning-outline', 'alert-triangle'],
        ['trash-outline', 'trash-2'],
        ['ellipsis-vertical', 'more-vertical']
    ])('alias Ionicons %s resolve para %s', (alias, canonico) => {
        expect(icone(alias)).toBe(icone(canonico));
    });

    test('todo ícone do registry rende um SVG válido', () => {
        const nomes = Object.keys(ICONES);
        expect(nomes.length).toBeGreaterThan(15);

        nomes.forEach((nome) => {
            const el = document.createElement('div');
            el.innerHTML = icone(nome);
            const svg = el.firstElementChild;
            expect(svg, nome).not.toBe(null);
            expect(svg.tagName.toLowerCase(), nome).toBe('svg');
            expect(svg.children.length, nome).toBeGreaterThan(0);
        });
    });
});

describe('registrarIcone()', () => {
    test('acrescenta um glifo novo', () => {
        registrarIcone('meu-glifo', '<path d="M0 0h24v24H0z"/>');

        expect(icone('meu-glifo')).toContain('M0 0h24v24H0z');
    });

    test('sobrescreve um existente', () => {
        registrarIcone('check', '<circle cx="1" cy="1" r="1"/>');

        expect(icone('check')).toContain('circle');
    });
});

describe('renderizarIcones()', () => {
    test('troca data-sk-icon pelo SVG', () => {
        const raiz = montar('<div><i data-sk-icon="check"></i></div>');

        renderizarIcones(raiz);

        expect(raiz.querySelector('svg')).not.toBe(null);
        expect(raiz.querySelector('[data-sk-icon]')).toBe(null);
    });

    test.each([
        ['<i data-lucide="check"></i>', 'data-lucide'],
        ['<ion-icon name="checkmark"></ion-icon>', 'ion-icon']
    ])('converte markup legado %s', (html, seletorAntigo) => {
        const raiz = montar(`<div>${html}</div>`);

        renderizarIcones(raiz);

        expect(raiz.querySelector('svg')).not.toBe(null);
        expect(raiz.querySelector(seletorAntigo === 'ion-icon' ? 'ion-icon' : '[data-lucide]')).toBe(null);
    });

    test('preserva a classe do elemento original', () => {
        const raiz = montar('<div><i class="minha" data-sk-icon="check"></i></div>');

        renderizarIcones(raiz);

        expect(raiz.querySelector('svg').getAttribute('class')).toBe('sk-icon minha');
    });

    test('deixa intacto o elemento com ícone desconhecido', () => {
        const raiz = montar('<div><i data-sk-icon="nao-existe"></i></div>');

        renderizarIcones(raiz);

        expect(raiz.querySelector('[data-sk-icon]')).not.toBe(null);
        expect(raiz.querySelector('svg')).toBe(null);
    });

    test('sem raiz, varre o document', () => {
        montar('<div><i data-sk-icon="check"></i></div>');

        renderizarIcones();

        expect(document.querySelector('svg')).not.toBe(null);
    });

    test('converte vários de uma vez', () => {
        const raiz = montar(`
            <div>
                <i data-sk-icon="check"></i>
                <i data-lucide="x"></i>
                <ion-icon name="chevron-back"></ion-icon>
            </div>
        `);

        renderizarIcones(raiz);

        expect(raiz.querySelectorAll('svg').length).toBe(3);
    });
});
