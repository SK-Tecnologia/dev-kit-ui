import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {LookupSuggest, highlightTerm} from '../src/components/lookup-suggest/lookup-suggest.js';

const EMPRESAS = [
    {code: 1, description: 'EMPRESA PADRAO'},
    {code: 2, description: 'Empório Central'},
    {code: 3, description: 'Distribuidora <Sul>'}
];

function filtrar(term) {
    const t = term.toLowerCase();
    return EMPRESAS.filter((e) => e.description.toLowerCase().includes(t) || String(e.code) === t);
}

function digitar(input, valor) {
    input.value = valor;
    input.dispatchEvent(new Event('input', {bubbles: true}));
}

function tecla(input, key) {
    const ev = new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true});
    input.dispatchEvent(ev);
    return ev;
}

const lista = () => document.querySelector('.dk-lookup-suggest');
const linhas = () => [...document.querySelectorAll('.dk-lookup-suggest-item')];

describe('highlightTerm', () => {
    it('envolve cada ocorrência em <mark>, sem diferenciar maiúsculas', () => {
        expect(highlightTerm('1 - EMPRESA PADRAO', 'em'))
            .toBe('1 - <mark class="dk-lookup-suggest-mark">EM</mark>PRESA PADRAO');
        expect(highlightTerm('ana banana', 'an').match(/<mark/g)).toHaveLength(3);
    });

    it('ignora acentos e preserva o texto original', () => {
        expect(highlightTerm('Óleo lubrificante', 'oleo'))
            .toBe('<mark class="dk-lookup-suggest-mark">Óleo</mark> lubrificante');
    });

    it('escapa o texto (nada vira HTML)', () => {
        const html = highlightTerm('<img src=x onerror=alert(1)>', 'img');
        expect(html).not.toContain('<img');
        expect(html).toContain('&lt;<mark class="dk-lookup-suggest-mark">img</mark>');
    });

    it('termo vazio devolve só o texto escapado', () => {
        expect(highlightTerm('A & B', '')).toBe('A &amp; B');
    });
});

describe('LookupSuggest', () => {
    let input;

    beforeEach(() => {
        document.body.innerHTML = '<input id="campo">';
        input = document.getElementById('campo');
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    async function abrirCom(opcoes, valor = 'em') {
        const s = new LookupSuggest({search: filtrar, ...opcoes}).connect(input);
        digitar(input, valor);
        await vi.advanceTimersByTimeAsync(300);
        return s;
    }

    it('liga os atributos de combobox e os devolve no disconnect', () => {
        input.setAttribute('autocomplete', 'on');
        const s = new LookupSuggest({search: filtrar}).connect(input);
        expect(input.getAttribute('role')).toBe('combobox');
        expect(input.getAttribute('aria-expanded')).toBe('false');
        expect(input.getAttribute('autocomplete')).toBe('off');
        s.disconnect();
        expect(input.hasAttribute('role')).toBe(false);
        expect(input.getAttribute('autocomplete')).toBe('on');
    });

    it('pesquisa com debounce e abre a lista no body com o termo destacado', async () => {
        const search = vi.fn(filtrar);
        new LookupSuggest({search}).connect(input);

        digitar(input, 'e');
        digitar(input, 'em');
        expect(search).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(300);

        expect(search).toHaveBeenCalledTimes(1);
        expect(search.mock.calls[0][0]).toBe('em');
        expect(search.mock.calls[0][1].limit).toBe(10);
        expect(lista().parentElement).toBe(document.body);
        expect(linhas()).toHaveLength(2);
        expect(linhas()[0].innerHTML).toBe('1 - <mark class="dk-lookup-suggest-mark">EM</mark>PRESA PADRAO');
        expect(input.getAttribute('aria-expanded')).toBe('true');
        expect(input.getAttribute('aria-activedescendant')).toBe(linhas()[0].id);
    });

    it('tem a largura e a posição do input', async () => {
        input.getBoundingClientRect = () => ({top: 100, bottom: 140, left: 30, right: 530, width: 500, height: 40});
        await abrirCom();
        expect(lista().style.width).toBe('500px');
        expect(lista().style.left).toBe('30px');
        expect(lista().style.top).toBe('144px');
    });

    it('abaixo de minChars fecha e não pesquisa', async () => {
        const search = vi.fn(filtrar);
        new LookupSuggest({search, minChars: 3}).connect(input);
        digitar(input, 'em');
        await vi.advanceTimersByTimeAsync(300);
        expect(search).not.toHaveBeenCalled();
        expect(lista()).toBeNull();
    });

    it('setas navegam e Enter escolhe: grava a descrição e chama onSelect', async () => {
        const onSelect = vi.fn();
        await abrirCom({onSelect, context: 'empresa'});

        tecla(input, 'ArrowDown');
        expect(linhas()[1].classList.contains('dk-lookup-suggest-item--active')).toBe(true);
        tecla(input, 'ArrowDown'); // volta ao início
        expect(linhas()[0].classList.contains('dk-lookup-suggest-item--active')).toBe(true);
        tecla(input, 'ArrowUp');
        const ev = tecla(input, 'Enter');

        expect(ev.defaultPrevented).toBe(true);
        expect(onSelect).toHaveBeenCalledWith(EMPRESAS[1], {context: 'empresa', input});
        expect(input.value).toBe('Empório Central');
        expect(lista()).toBeNull();
    });

    it('clique numa linha escolhe; mousedown não tira o foco', async () => {
        const onSelect = vi.fn();
        await abrirCom({onSelect});
        const md = new MouseEvent('mousedown', {bubbles: true, cancelable: true});
        linhas()[0].dispatchEvent(md);
        expect(md.defaultPrevented).toBe(true);
        linhas()[0].click();
        expect(onSelect.mock.calls[0][0].code).toBe(1);
    });

    it('inputValue: null não mexe no input; função define o texto', async () => {
        await abrirCom({inputValue: null});
        tecla(input, 'Enter');
        expect(input.value).toBe('em');

        const s = await abrirCom({inputValue: (i) => i.code + ' - ' + i.description});
        tecla(input, 'Enter');
        expect(input.value).toBe('1 - EMPRESA PADRAO');
        s.destroy();
    });

    it('Tab escolhe o item ativo sem segurar o foco', async () => {
        const onSelect = vi.fn();
        await abrirCom({onSelect});
        const ev = tecla(input, 'Tab');
        expect(ev.defaultPrevented).toBe(false);
        expect(onSelect).toHaveBeenCalledTimes(1);
    });

    it('Escape fecha e só é consumido quando havia lista', async () => {
        await abrirCom();
        const ev = tecla(input, 'Escape');
        expect(ev.defaultPrevented).toBe(true);
        expect(lista()).toBeNull();
        expect(tecla(input, 'Escape').defaultPrevented).toBe(false);
    });

    it('blur fecha a lista', async () => {
        await abrirCom();
        input.dispatchEvent(new Event('blur'));
        expect(lista()).toBeNull();
    });

    it('só desenha a resposta mais recente', async () => {
        const resolvers = [];
        const search = (term) => new Promise((r) => resolvers.push(() => r(filtrar(term))));
        new LookupSuggest({search, debounceMs: 0}).connect(input);

        digitar(input, 'em');
        await vi.advanceTimersByTimeAsync(1);
        digitar(input, 'dist');
        await vi.advanceTimersByTimeAsync(1);

        resolvers[1]();
        await vi.advanceTimersByTimeAsync(0);
        resolvers[0]();
        await vi.advanceTimersByTimeAsync(0);

        expect(linhas()).toHaveLength(1);
        expect(linhas()[0].textContent).toBe('3 - Distribuidora <Sul>');
    });

    it('digitar de novo desmarca o ativo: Enter não escolhe item do termo velho', async () => {
        const onSelect = vi.fn();
        await abrirCom({onSelect});
        digitar(input, 'emx');
        tecla(input, 'Enter');
        expect(onSelect).not.toHaveBeenCalled();
    });

    it('aceita {items}, limita a lista e mostra o texto de vazio', async () => {
        await abrirCom({search: () => Promise.resolve({items: EMPRESAS}), limit: 2});
        expect(linhas()).toHaveLength(2);

        document.body.innerHTML = '<input id="campo">';
        input = document.getElementById('campo');
        await abrirCom({search: () => [], emptyText: 'Nada'});
        expect(lista().textContent).toBe('Nada');
    });

    it('falha da search mostra o erro e chama onError', async () => {
        const onError = vi.fn();
        await abrirCom({search: () => Promise.reject(new Error('Sem conexão')), onError});
        expect(lista().textContent).toBe('Sem conexão');
        expect(onError).toHaveBeenCalledWith('Sem conexão');
    });

    it('ArrowDown com a lista fechada pesquisa na hora', async () => {
        const search = vi.fn(filtrar);
        const s = new LookupSuggest({search}).connect(input);
        input.value = 'emp';
        tecla(input, 'ArrowDown');
        await vi.advanceTimersByTimeAsync(0);
        expect(search).toHaveBeenCalledWith('emp', expect.any(Object));
        expect(s.isOpen()).toBe(true);
    });

    it('connect é idempotente e trocar de input solta o anterior', async () => {
        const search = vi.fn(filtrar);
        const s = new LookupSuggest({search});
        s.connect(input).connect(input);
        digitar(input, 'em');
        await vi.advanceTimersByTimeAsync(300);
        expect(search).toHaveBeenCalledTimes(1);

        const outro = document.createElement('input');
        document.body.appendChild(outro);
        s.connect(outro);
        expect(input.hasAttribute('role')).toBe(false);
        digitar(input, 'dist');
        await vi.advanceTimersByTimeAsync(300);
        expect(search).toHaveBeenCalledTimes(1);
    });

    it('destroy remove a lista e os listeners', async () => {
        const search = vi.fn(filtrar);
        const s = await abrirCom({search});
        s.destroy();
        expect(lista()).toBeNull();
        digitar(input, 'dist');
        await vi.advanceTimersByTimeAsync(300);
        expect(search).toHaveBeenCalledTimes(1);
    });

    it('instâncias diferentes têm listas próprias', async () => {
        const outro = document.createElement('input');
        document.body.appendChild(outro);
        const a = new LookupSuggest({search: filtrar}).connect(input);
        const b = new LookupSuggest({search: filtrar}).connect(outro);
        await a.open('em');
        await b.open('dist');
        expect(document.querySelectorAll('.dk-lookup-suggest')).toHaveLength(2);
        expect(input.getAttribute('aria-controls')).not.toBe(outro.getAttribute('aria-controls'));
    });
});
