import {afterEach, describe, expect, test} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';
import {ICONS, iconSvg, registerIcon, renderIcons} from '../src/icons/index.js';
import {montar} from './helpers.js';

const originais = {...ICONS};

afterEach(() => {
    // registerIcon muta o registry compartilhado entre testes.
    Object.keys(ICONS).forEach((k) => {
        if (!(k in originais)) {
            delete ICONS[k];
        } else {
            ICONS[k] = originais[k];
        }
    });
});

describe('iconSvg()', () => {
    test('devolve um SVG com a classe e o viewBox da lib', () => {
        const svg = iconSvg('check');

        expect(svg).toMatch(/^<svg class="dk-icon" viewBox="0 0 24 24" aria-hidden="true">/);
        expect(svg).toContain('</svg>');
        expect(svg).toContain(ICONS.check);
    });

    test('nome desconhecido devolve string vazia, não quebra o render', () => {
        expect(iconSvg('nao-existe')).toBe('');
        expect(iconSvg('')).toBe('');
        expect(iconSvg(null)).toBe('');
        expect(iconSvg(undefined)).toBe('');
    });

    test('classe extra é acrescentada, não substitui a dk-icon', () => {
        expect(iconSvg('x', {classe: 'minha-classe'}))
            .toContain('class="dk-icon minha-classe"');
    });

    test('tamanho vira estilo inline', () => {
        expect(iconSvg('x', {tamanho: '1.5rem'})).toContain('style="width:1.5rem;height:1.5rem"');
        expect(iconSvg('x')).not.toContain('style=');
    });

    test('className/size são os nomes oficiais; size numérico vira px', () => {
        expect(iconSvg('x', {className: 'a b'})).toContain('class="dk-icon a b"');
        expect(iconSvg('x', {size: '20px'})).toContain('style="width:20px;height:20px"');
        expect(iconSvg('x', {size: 32})).toContain('style="width:32px;height:32px"');
        // className/size vencem o alias antigo quando os dois vêm.
        expect(iconSvg('x', {className: 'novo', classe: 'velho'})).toContain('class="dk-icon novo"');
    });

    test('classe e tamanho são escapados (sem quebrar o atributo)', () => {
        const svg = iconSvg('x', {className: '" onmouseover="alert(1)', size: '1px" onload="alert(1)'});
        const el = document.createElement('div');
        el.innerHTML = svg;
        const no = el.firstElementChild;
        expect(no.getAttribute('onmouseover')).toBeNull();
        expect(no.getAttribute('onload')).toBeNull();
        expect(no.getAttribute('class')).toBe('dk-icon " onmouseover="alert(1)');
        // Medida que sairia da declaração CSS é descartada.
        expect(no.hasAttribute('style')).toBe(false);
        expect(iconSvg('x', {size: '1px;background:red'})).not.toContain('style=');
        expect(iconSvg('x', {tamanho: '<b>'})).not.toContain('<b>');
    });

    test('o registry não declara a mesma chave duas vezes', () => {
        const fonte = readFileSync(
            resolve(dirname(fileURLToPath(import.meta.url)), '../src/icons/index.js'), 'utf8'
        );
        const bloco = fonte.slice(fonte.indexOf('export const ICONS = {'), fonte.indexOf('\n};', fonte.indexOf('export const ICONS = {')));
        const chaves = [...bloco.matchAll(/^\s*'([a-z0-9-]+)':/gm)].map((m) => m[1]);
        expect(chaves.length).toBeGreaterThan(15);
        const repetidas = chaves.filter((c, i) => chaves.indexOf(c) !== i);
        expect(repetidas).toEqual([]);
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
        ['ellipsis-vertical', 'more-vertical'],
        ['locate-outline', 'locate'],
        ['people-outline', 'users'],
        ['people', 'users'],
        ['star-outline', 'star'],
        ['layers-outline', 'layers'],
        ['id-card-outline', 'id-card'],
        ['construct-outline', 'wrench'],
        ['chatbox-ellipses-outline', 'message-square-more'],
        ['cash-outline', 'banknote'],
        ['grid-outline', 'grid']
    ])('alias Ionicons %s resolve para %s', (alias, canonico) => {
        expect(iconSvg(alias)).toBe(iconSvg(canonico));
    });

    test('todo ícone do registry rende um SVG válido', () => {
        const nomes = Object.keys(ICONS);
        expect(nomes.length).toBeGreaterThan(15);

        nomes.forEach((nome) => {
            const el = document.createElement('div');
            el.innerHTML = iconSvg(nome);
            const svg = el.firstElementChild;
            expect(svg, nome).not.toBe(null);
            expect(svg.tagName.toLowerCase(), nome).toBe('svg');
            expect(svg.children.length, nome).toBeGreaterThan(0);
        });
    });
});

describe('ícones comuns (lacuna L7)', () => {
    test.each(['locate', 'users', 'star', 'star-filled', 'layers', 'id-card', 'wrench',
        'message-square', 'message-square-more', 'banknote', 'grid'])('%s está no registro', (nome) => {
        expect(ICONS[nome], nome).toBeTruthy();
        expect(iconSvg(nome)).toContain('<svg');
    });

    test('star-filled é preenchido; star é só traço', () => {
        expect(iconSvg('star-filled')).toContain('fill="currentColor"');
        expect(iconSvg('star')).not.toContain('fill=');
    });
});

describe('registerIcon()', () => {
    test('acrescenta um glifo novo', () => {
        registerIcon('meu-glifo', '<path d="M0 0h24v24H0z"/>');

        expect(iconSvg('meu-glifo')).toContain('M0 0h24v24H0z');
    });

    test('sobrescreve um existente', () => {
        registerIcon('check', '<circle cx="1" cy="1" r="1"/>');

        expect(iconSvg('check')).toContain('circle');
    });
});

describe('renderIcons()', () => {
    test('troca data-dk-icon pelo SVG', () => {
        const raiz = montar('<div><i data-dk-icon="check"></i></div>');

        renderIcons(raiz);

        expect(raiz.querySelector('svg')).not.toBe(null);
        expect(raiz.querySelector('[data-dk-icon]')).toBe(null);
    });

    test.each([
        ['<i data-lucide="check"></i>', 'data-lucide'],
        ['<ion-icon name="checkmark"></ion-icon>', 'ion-icon']
    ])('converte markup legado %s', (html, seletorAntigo) => {
        const raiz = montar(`<div>${html}</div>`);

        renderIcons(raiz);

        expect(raiz.querySelector('svg')).not.toBe(null);
        expect(raiz.querySelector(seletorAntigo === 'ion-icon' ? 'ion-icon' : '[data-lucide]')).toBe(null);
    });

    test('preserva a classe do elemento original', () => {
        const raiz = montar('<div><i class="minha" data-dk-icon="check"></i></div>');

        renderIcons(raiz);

        expect(raiz.querySelector('svg').getAttribute('class')).toBe('dk-icon minha');
    });

    test('deixa intacto o elemento com ícone desconhecido', () => {
        const raiz = montar('<div><i data-dk-icon="nao-existe"></i></div>');

        renderIcons(raiz);

        expect(raiz.querySelector('[data-dk-icon]')).not.toBe(null);
        expect(raiz.querySelector('svg')).toBe(null);
    });

    test('sem raiz, varre o document', () => {
        montar('<div><i data-dk-icon="check"></i></div>');

        renderIcons();

        expect(document.querySelector('svg')).not.toBe(null);
    });

    test('converte vários de uma vez', () => {
        const raiz = montar(`
            <div>
                <i data-dk-icon="check"></i>
                <i data-lucide="x"></i>
                <ion-icon name="chevron-back"></ion-icon>
            </div>
        `);

        renderIcons(raiz);

        expect(raiz.querySelectorAll('svg').length).toBe(3);
    });
});

describe('ícones sólidos (viewBox próprio)', () => {
    test('level-* saem com o viewBox original e a classe dk-icon--solid', () => {
        const svg = iconSvg('level-settings', {className: 'dk-tree-icon'});
        expect(svg).toMatch(/^<svg class="dk-icon dk-icon--solid dk-tree-icon" viewBox="0 0 512 512"/);
        expect(iconSvg('level-list')).toContain('viewBox="0 0 448 512"');
        for (const n of ['level-factory', 'level-list', 'level-cube', 'level-construct', 'level-settings']) {
            expect(ICONS[n], n).toBeTruthy();
        }
    });

    test('registerIcon com viewBox registra sólido; sem viewBox volta ao traço', () => {
        registerIcon('meu-solido', '<path d="M0 0h10v10z"/>', {viewBox: '0 0 10 10'});
        expect(iconSvg('meu-solido')).toContain('class="dk-icon dk-icon--solid" viewBox="0 0 10 10"');
        registerIcon('meu-solido', '<path d="M0 0h10v10z"/>');
        expect(iconSvg('meu-solido')).toContain('class="dk-icon" viewBox="0 0 24 24"');
    });
});
