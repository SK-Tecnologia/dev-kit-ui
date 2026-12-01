import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {FileGallery} from '../src/components/file-gallery/file-gallery.js';

const ITENS = [
    {id: 1, name: 'Manual.pdf', type: 'PDF', url: 'https://x/manual.pdf'},
    {id: 2, name: 'Planilha.xlsx', type: 'XLSX', url: 'https://x/p.xlsx'},
    {id: 3, name: 'Foto da bomba', type: 'PNG', url: 'https://x/foto.png'},
    {id: 4, name: 'Config', type: 'XML', url: 'https://x/c.xml'},
    {id: 5, name: 'Desconhecido', type: 'ZZZ', url: 'https://x/z'}
];

let host;

function montar(options) {
    const g = new FileGallery(options);
    g.mount(host);
    return g;
}

const cartoes = () => [...host.querySelectorAll('.dk-file-gallery-card')];

describe('FileGallery', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('monta um cartão por item', () => {
        montar({items: ITENS});
        expect(cartoes()).toHaveLength(5);
        expect(host.textContent).toContain('Manual.pdf');
    });

    it('renderiza o estado vazio', () => {
        montar({items: []});
        expect(cartoes()).toHaveLength(0);
        expect(host.textContent).toContain('Nenhum item');
    });

    it('aceita texto de vazio próprio e o escapa', () => {
        montar({items: [], emptyText: 'Sem anexos <b>neste</b> ativo'});
        expect(host.querySelector('b')).toBeNull();
        expect(host.textContent).toContain('Sem anexos <b>neste</b> ativo');
    });

    it('imagem vira miniatura; os demais tipos viram ícone', () => {
        montar({items: ITENS});

        const foto = cartoes()[2];
        expect(foto.querySelector('.dk-file-gallery-thumb img').getAttribute('src'))
            .toBe('https://x/foto.png');

        expect(cartoes()[0].querySelector('.dk-file-gallery-thumb')).toBeNull();
        expect(cartoes()[0].querySelector('.dk-file-gallery-icon')).toBeTruthy();
    });

    it('aplica a variante de cor por tipo e cai no padrão no tipo desconhecido', () => {
        montar({items: ITENS});
        const variante = (i) => cartoes()[i].querySelector('.dk-file-gallery-icon').className;

        expect(variante(0)).toContain('dk-file-gallery-icon--pdf');
        expect(variante(1)).toContain('dk-file-gallery-icon--xls');
        expect(variante(3)).toContain('dk-file-gallery-icon--xml');
        expect(variante(4)).toContain('dk-file-gallery-icon--default');
    });

    it('nenhuma cor literal em style inline', () => {
        montar({items: ITENS});
        cartoes().forEach((c) => {
            expect(c.innerHTML).not.toMatch(/style="[^"]*#[0-9a-f]{3,6}/i);
        });
    });

    it('iconByType sobrescreve o mapa padrão', () => {
        montar({
            items: [{id: 1, name: 'x', type: 'DWG'}],
            iconByType: {DWG: {icon: 'settings', variant: 'xml'}}
        });
        expect(cartoes()[0].querySelector('.dk-file-gallery-icon').className)
            .toContain('dk-file-gallery-icon--xml');
    });

    it('clicar seleciona e dispara onSelect com a linha', () => {
        const onSelect = vi.fn();
        const g = montar({items: ITENS, onSelect});

        cartoes()[1].click();

        expect(onSelect).toHaveBeenCalledWith(ITENS[1]);
        expect(g.options.selectedItemKey).toBe('2');
        expect(cartoes()[1].classList.contains('dk-file-gallery-card--active')).toBe(true);
        expect(cartoes()[1].getAttribute('aria-pressed')).toBe('true');
        expect(cartoes()[1].querySelector('.dk-file-gallery-check')).toBeTruthy();
    });

    it('clicar no cartão já selecionado desseleciona e devolve null', () => {
        const onSelect = vi.fn();
        const g = montar({items: ITENS, onSelect});

        cartoes()[1].click();
        cartoes()[1].click();

        expect(onSelect).toHaveBeenLastCalledWith(null);
        expect(g.options.selectedItemKey).toBeNull();
        expect(cartoes()[1].classList.contains('dk-file-gallery-card--active')).toBe(false);
    });

    it('seleção inicial vem de selectedItemKey', () => {
        montar({items: ITENS, selectedItemKey: 3});
        expect(cartoes()[2].classList.contains('dk-file-gallery-card--active')).toBe(true);
    });

    it('getItemKey troca a chave usada', () => {
        const onSelect = vi.fn();
        montar({
            items: [{ID: 'a', name: 'A'}, {ID: 'b', name: 'B'}],
            getItemKey: (l) => l.ID,
            onSelect
        });

        cartoes()[1].click();
        expect(onSelect).toHaveBeenCalledWith({ID: 'b', name: 'B'});
    });

    it('os listeners não acumulam quando o render refaz os cartões', () => {
        const onSelect = vi.fn();
        montar({items: ITENS, onSelect});

        // Cada clique re-renderiza; na origem isso empilhava listener por cartao.
        cartoes()[0].click();
        cartoes()[1].click();
        cartoes()[2].click();

        expect(onSelect).toHaveBeenCalledTimes(3);
    });

    it('mount() duas vezes no mesmo host não duplica listener', () => {
        const onSelect = vi.fn();
        const g = montar({items: ITENS, onSelect});
        g.mount(host);

        cartoes()[0].click();

        expect(onSelect).toHaveBeenCalledTimes(1);
    });

    it('o botão de baixar não seleciona o cartão', () => {
        const onSelect = vi.fn();
        const onDownload = vi.fn();
        const g = montar({items: ITENS, onSelect, onDownload});

        cartoes()[0].querySelector('[data-action="download"]').click();

        expect(onDownload).toHaveBeenCalledWith(ITENS[0]);
        expect(onSelect).not.toHaveBeenCalled();
        expect(g.options.selectedItemKey).toBeUndefined();
    });

    it('sem onDownload usa o download interno', async () => {
        const spy = vi.spyOn(FileGallery, 'downloadFile').mockResolvedValue(true);
        montar({items: ITENS});

        cartoes()[0].querySelector('[data-action="download"]').click();

        expect(spy).toHaveBeenCalledWith('https://x/manual.pdf', 'Manual.pdf');
    });

    it('item sem url: onDownload é chamado (o host decide)', () => {
        const onDownload = vi.fn();
        const item = {id: 1, name: 'sem link', type: 'PDF'};
        montar({items: [item], onDownload});

        cartoes()[0].querySelector('[data-action="download"]').click();

        expect(onDownload).toHaveBeenCalledWith(item);
    });

    it('item sem url e sem onDownload: não tenta o download interno', () => {
        const spy = vi.spyOn(FileGallery, 'downloadFile').mockResolvedValue(true);
        montar({items: [{id: 1, name: 'sem link', type: 'PDF'}]});

        cartoes()[0].querySelector('[data-action="download"]').click();

        expect(spy).not.toHaveBeenCalled();
    });

    it('Enter e Espaço no cartão selecionam e mantêm o foco', () => {
        const onSelect = vi.fn();
        const g = montar({items: ITENS, onSelect});

        const tecla = (el, key) => {
            const ev = new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true});
            el.dispatchEvent(ev);
            return ev;
        };

        const ev = tecla(cartoes()[1], 'Enter');
        expect(onSelect).toHaveBeenLastCalledWith(ITENS[1]);
        expect(ev.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(cartoes()[1]);

        tecla(cartoes()[1], ' ');
        expect(onSelect).toHaveBeenLastCalledWith(null);
        expect(g.options.selectedItemKey).toBeNull();

        // Outras teclas e o botão de baixar não selecionam.
        tecla(cartoes()[0], 'a');
        tecla(cartoes()[0].querySelector('[data-action="download"]'), 'Enter');
        expect(onSelect).toHaveBeenCalledTimes(2);

        g.destroy();
        tecla(cartoes()[0], 'Enter');
        expect(onSelect).toHaveBeenCalledTimes(2);
    });

    it('item sem name mostra "(sem descrição)"', () => {
        montar({items: [{id: 1, type: 'PDF'}]});
        expect(host.textContent).toContain('(sem descrição)');
    });

    it('escapa descrição e link', () => {
        montar({items: [{
            id: 1,
            name: '<img src=x onerror=alert(1)>',
            type: 'PNG',
            url: '" onerror="alert(1)'
        }]});

        // A unica <img> presente e a miniatura legitima, com o src escapado.
        const imgs = host.querySelectorAll('img');
        expect(imgs).toHaveLength(1);
        expect(imgs[0].getAttribute('onerror')).toBeNull();
        expect(host.textContent).toContain('<img src=x onerror=alert(1)>');
    });

    it('mount sem host não quebra', () => {
        const g = new FileGallery({items: ITENS});
        expect(() => g.mount(null)).not.toThrow();
    });

    it('destroy solta o listener', () => {
        const onSelect = vi.fn();
        const g = montar({items: ITENS, onSelect});
        const cartao = cartoes()[0];

        g.destroy();
        cartao.click();

        expect(onSelect).not.toHaveBeenCalled();
        expect(() => g.destroy()).not.toThrow();
    });

    describe('downloadFile', () => {
        it('baixa via Blob quando o fetch responde ok', async () => {
            // O jsdom nao navega: sem este stub, o click() do <a download>
            // despeja "Not implemented: navigation" no stderr do teste.
            const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click')
                .mockImplementation(() => {});
            const blob = new Blob(['x']);
            global.fetch = vi.fn().mockResolvedValue({ok: true, blob: () => Promise.resolve(blob)});
            URL.createObjectURL = vi.fn(() => 'blob:fake');
            URL.revokeObjectURL = vi.fn();
            const open = vi.spyOn(window, 'open').mockImplementation(() => null);

            const ok = await FileGallery.downloadFile('https://x/a.pdf', 'a.pdf');

            expect(ok).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith('https://x/a.pdf', {mode: 'cors'});
            expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:fake');
            expect(open).not.toHaveBeenCalled();
            expect(clickSpy).toHaveBeenCalledTimes(1);
            // Nenhum <a> temporario sobra no DOM.
            expect(document.querySelectorAll('a[download]')).toHaveLength(0);
        });

        it('cai para window.open quando o fetch falha (CORS)', async () => {
            global.fetch = vi.fn().mockRejectedValue(new Error('CORS'));
            const open = vi.spyOn(window, 'open').mockImplementation(() => null);

            const ok = await FileGallery.downloadFile('https://x/a.pdf', 'a.pdf');

            expect(ok).toBe(false);
            expect(open).toHaveBeenCalledWith('https://x/a.pdf', '_blank', 'noopener');
        });

        it('AbortError não cai no window.open', async () => {
            const erro = new Error('abortado');
            erro.name = 'AbortError';
            global.fetch = vi.fn().mockRejectedValue(erro);
            const open = vi.spyOn(window, 'open').mockImplementation(() => null);
            const ctrl = new AbortController();

            const ok = await FileGallery.downloadFile('https://x/a.pdf', 'a.pdf', {signal: ctrl.signal});

            expect(ok).toBe(false);
            expect(global.fetch).toHaveBeenCalledWith('https://x/a.pdf', {mode: 'cors', signal: ctrl.signal});
            expect(open).not.toHaveBeenCalled();
        });

        it('signal já abortado também não abre aba', async () => {
            global.fetch = vi.fn().mockRejectedValue(new Error('qualquer'));
            const open = vi.spyOn(window, 'open').mockImplementation(() => null);
            const ctrl = new AbortController();
            ctrl.abort();

            expect(await FileGallery.downloadFile('https://x/a.pdf', 'a.pdf', {signal: ctrl.signal})).toBe(false);
            expect(open).not.toHaveBeenCalled();
        });

        it('cai para window.open quando o status não é ok', async () => {
            global.fetch = vi.fn().mockResolvedValue({ok: false, status: 404});
            const open = vi.spyOn(window, 'open').mockImplementation(() => null);

            const ok = await FileGallery.downloadFile('https://x/a.pdf');

            expect(ok).toBe(false);
            expect(open).toHaveBeenCalled();
        });
    });
});
