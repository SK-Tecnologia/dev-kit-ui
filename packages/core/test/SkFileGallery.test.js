import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {SkFileGallery} from '../src/components/SkFileGallery/SkFileGallery.js';

const ITENS = [
    {SEQUENCIA: 1, DESCRICAO: 'Manual.pdf', TIPO: 'PDF', LINK: 'https://x/manual.pdf'},
    {SEQUENCIA: 2, DESCRICAO: 'Planilha.xlsx', TIPO: 'XLSX', LINK: 'https://x/p.xlsx'},
    {SEQUENCIA: 3, DESCRICAO: 'Foto da bomba', TIPO: 'PNG', LINK: 'https://x/foto.png'},
    {SEQUENCIA: 4, DESCRICAO: 'Config', TIPO: 'XML', LINK: 'https://x/c.xml'},
    {SEQUENCIA: 5, DESCRICAO: 'Desconhecido', TIPO: 'ZZZ', LINK: 'https://x/z'}
];

let host;

function montar(options) {
    const g = new SkFileGallery(options);
    g.mount(host);
    return g;
}

const cartoes = () => [...host.querySelectorAll('.sk-file-gallery-card')];

describe('SkFileGallery', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('monta um cartão por item', () => {
        montar({itens: ITENS});
        expect(cartoes()).toHaveLength(5);
        expect(host.textContent).toContain('Manual.pdf');
    });

    it('renderiza o estado vazio', () => {
        montar({itens: []});
        expect(cartoes()).toHaveLength(0);
        expect(host.textContent).toContain('Nenhum item');
    });

    it('aceita texto de vazio próprio e o escapa', () => {
        montar({itens: [], vazio: 'Sem anexos <b>neste</b> ativo'});
        expect(host.querySelector('b')).toBeNull();
        expect(host.textContent).toContain('Sem anexos <b>neste</b> ativo');
    });

    it('imagem vira miniatura; os demais tipos viram ícone', () => {
        montar({itens: ITENS});

        const foto = cartoes()[2];
        expect(foto.querySelector('.sk-file-gallery-thumb img').getAttribute('src'))
            .toBe('https://x/foto.png');

        expect(cartoes()[0].querySelector('.sk-file-gallery-thumb')).toBeNull();
        expect(cartoes()[0].querySelector('.sk-file-gallery-icone')).toBeTruthy();
    });

    it('aplica a variante de cor por tipo e cai no padrão no tipo desconhecido', () => {
        montar({itens: ITENS});
        const variante = (i) => cartoes()[i].querySelector('.sk-file-gallery-icone').className;

        expect(variante(0)).toContain('sk-file-gallery-icone--pdf');
        expect(variante(1)).toContain('sk-file-gallery-icone--xls');
        expect(variante(3)).toContain('sk-file-gallery-icone--xml');
        expect(variante(4)).toContain('sk-file-gallery-icone--padrao');
    });

    it('nenhuma cor literal em style inline', () => {
        montar({itens: ITENS});
        cartoes().forEach((c) => {
            expect(c.innerHTML).not.toMatch(/style="[^"]*#[0-9a-f]{3,6}/i);
        });
    });

    it('iconePorTipo sobrescreve o mapa padrão', () => {
        montar({
            itens: [{SEQUENCIA: 1, DESCRICAO: 'x', TIPO: 'DWG'}],
            iconePorTipo: {DWG: {icone: 'settings', variante: 'xml'}}
        });
        expect(cartoes()[0].querySelector('.sk-file-gallery-icone').className)
            .toContain('sk-file-gallery-icone--xml');
    });

    it('clicar seleciona e dispara onSelecionarLinha com a linha', () => {
        const onSelecionarLinha = vi.fn();
        const g = montar({itens: ITENS, onSelecionarLinha});

        cartoes()[1].click();

        expect(onSelecionarLinha).toHaveBeenCalledWith(ITENS[1]);
        expect(g.options.linhaSelecionadaChave).toBe('2');
        expect(cartoes()[1].classList.contains('sk-file-gallery-card--ativa')).toBe(true);
        expect(cartoes()[1].getAttribute('aria-pressed')).toBe('true');
        expect(cartoes()[1].querySelector('.sk-file-gallery-check')).toBeTruthy();
    });

    it('clicar no cartão já selecionado desseleciona e devolve null', () => {
        const onSelecionarLinha = vi.fn();
        const g = montar({itens: ITENS, onSelecionarLinha});

        cartoes()[1].click();
        cartoes()[1].click();

        expect(onSelecionarLinha).toHaveBeenLastCalledWith(null);
        expect(g.options.linhaSelecionadaChave).toBeNull();
        expect(cartoes()[1].classList.contains('sk-file-gallery-card--ativa')).toBe(false);
    });

    it('seleção inicial vem de linhaSelecionadaChave', () => {
        montar({itens: ITENS, linhaSelecionadaChave: 3});
        expect(cartoes()[2].classList.contains('sk-file-gallery-card--ativa')).toBe(true);
    });

    it('chaveLinha troca a chave usada', () => {
        const onSelecionarLinha = vi.fn();
        montar({
            itens: [{ID: 'a', DESCRICAO: 'A'}, {ID: 'b', DESCRICAO: 'B'}],
            chaveLinha: (l) => l.ID,
            onSelecionarLinha
        });

        cartoes()[1].click();
        expect(onSelecionarLinha).toHaveBeenCalledWith({ID: 'b', DESCRICAO: 'B'});
    });

    it('os listeners não acumulam quando o render refaz os cartões', () => {
        const onSelecionarLinha = vi.fn();
        montar({itens: ITENS, onSelecionarLinha});

        // Cada clique re-renderiza; na origem isso empilhava listener por cartao.
        cartoes()[0].click();
        cartoes()[1].click();
        cartoes()[2].click();

        expect(onSelecionarLinha).toHaveBeenCalledTimes(3);
    });

    it('mount() duas vezes no mesmo host não duplica listener', () => {
        const onSelecionarLinha = vi.fn();
        const g = montar({itens: ITENS, onSelecionarLinha});
        g.mount(host);

        cartoes()[0].click();

        expect(onSelecionarLinha).toHaveBeenCalledTimes(1);
    });

    it('o botão de baixar não seleciona o cartão', () => {
        const onSelecionarLinha = vi.fn();
        const onBaixar = vi.fn();
        const g = montar({itens: ITENS, onSelecionarLinha, onBaixar});

        cartoes()[0].querySelector('[data-acao="baixar"]').click();

        expect(onBaixar).toHaveBeenCalledWith(ITENS[0]);
        expect(onSelecionarLinha).not.toHaveBeenCalled();
        expect(g.options.linhaSelecionadaChave).toBeUndefined();
    });

    it('sem onBaixar usa o download interno', async () => {
        const spy = vi.spyOn(SkFileGallery, 'baixarArquivo').mockResolvedValue(true);
        montar({itens: ITENS});

        cartoes()[0].querySelector('[data-acao="baixar"]').click();

        expect(spy).toHaveBeenCalledWith('https://x/manual.pdf', 'Manual.pdf');
    });

    it('não baixa item sem LINK', () => {
        const onBaixar = vi.fn();
        montar({itens: [{SEQUENCIA: 1, DESCRICAO: 'sem link', TIPO: 'PDF'}], onBaixar});

        cartoes()[0].querySelector('[data-acao="baixar"]').click();

        expect(onBaixar).not.toHaveBeenCalled();
    });

    it('item sem DESCRICAO mostra "(sem descrição)"', () => {
        montar({itens: [{SEQUENCIA: 1, TIPO: 'PDF'}]});
        expect(host.textContent).toContain('(sem descrição)');
    });

    it('escapa descrição e link', () => {
        montar({itens: [{
            SEQUENCIA: 1,
            DESCRICAO: '<img src=x onerror=alert(1)>',
            TIPO: 'PNG',
            LINK: '" onerror="alert(1)'
        }]});

        // A unica <img> presente e a miniatura legitima, com o src escapado.
        const imgs = host.querySelectorAll('img');
        expect(imgs).toHaveLength(1);
        expect(imgs[0].getAttribute('onerror')).toBeNull();
        expect(host.textContent).toContain('<img src=x onerror=alert(1)>');
    });

    it('mount sem host não quebra', () => {
        const g = new SkFileGallery({itens: ITENS});
        expect(() => g.mount(null)).not.toThrow();
    });

    it('destruir solta o listener', () => {
        const onSelecionarLinha = vi.fn();
        const g = montar({itens: ITENS, onSelecionarLinha});
        const cartao = cartoes()[0];

        g.destruir();
        cartao.click();

        expect(onSelecionarLinha).not.toHaveBeenCalled();
        expect(() => g.destruir()).not.toThrow();
    });

    describe('baixarArquivo', () => {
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

            const ok = await SkFileGallery.baixarArquivo('https://x/a.pdf', 'a.pdf');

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

            const ok = await SkFileGallery.baixarArquivo('https://x/a.pdf', 'a.pdf');

            expect(ok).toBe(false);
            expect(open).toHaveBeenCalledWith('https://x/a.pdf', '_blank', 'noopener');
        });

        it('cai para window.open quando o status não é ok', async () => {
            global.fetch = vi.fn().mockResolvedValue({ok: false, status: 404});
            const open = vi.spyOn(window, 'open').mockImplementation(() => null);

            const ok = await SkFileGallery.baixarArquivo('https://x/a.pdf');

            expect(ok).toBe(false);
            expect(open).toHaveBeenCalled();
        });
    });
});
