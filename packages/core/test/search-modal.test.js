import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SearchModal} from '../src/components/search-modal/search-modal.js';

const DADOS = [
    {code: '1001', description: 'Rolamento 6205'},
    {code: '1002', description: 'Correia dentada'},
    {code: '2010', description: 'Óleo lubrificante', hiddenId: 'OL-99'}
];

/** Cada instancia cria o proprio overlay; cada teste comeca de um DOM limpo. */
function criar() {
    return new SearchModal();
}

function linhas(modal) {
    return [...modal.tbodyEl.querySelectorAll('[data-index]')];
}

describe('SearchModal', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('constrói o próprio DOM no body (amarra #2)', () => {
        const modal = criar();

        expect(modal.overlay.parentElement).toBe(document.body);
        expect(modal.overlay.hasAttribute('data-dk-search-modal')).toBe(true);
        expect(modal.titleEl).toBeTruthy();
        expect(modal.inputEl).toBeTruthy();
        expect(modal.tbodyEl).toBeTruthy();
        expect(modal.closeBtn).toBeTruthy();
        expect(modal.overlay.classList.contains('dk-hidden')).toBe(true);
        // aria-labelledby aponta para o titulo da propria instancia
        const card = modal.overlay.querySelector('[role="dialog"]');
        expect(document.getElementById(card.getAttribute('aria-labelledby'))).toBe(modal.titleEl);
    });

    it('cada instância tem o próprio overlay, com ids únicos', () => {
        const a = criar();
        const b = criar();
        expect(document.querySelectorAll('[data-dk-search-modal]')).toHaveLength(2);
        expect(a.overlay).not.toBe(b.overlay);
        expect(a.overlay.id).not.toBe(b.overlay.id);
    });

    it('regressão: a segunda instância tem listeners próprios', () => {
        const selA = vi.fn();
        const selB = vi.fn();
        const a = criar();
        const b = criar();
        a.open({items: DADOS, onSelect: selA});
        a.close();
        b.open({items: DADOS, onSelect: selB});

        b.inputEl.value = 'correia';
        b.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(linhas(b)).toHaveLength(1);
        linhas(b)[0].click();

        expect(selB).toHaveBeenCalledWith(expect.objectContaining({code: '1002'}));
        expect(selA).not.toHaveBeenCalled();
        expect(b.isOpen()).toBe(false);
    });

    it('regressão: destroy de uma instância não derruba a outra', () => {
        const a = criar();
        const b = criar();
        a.destroy();

        expect(b.overlay.isConnected).toBe(true);
        b.open({items: DADOS});
        expect(b.isOpen()).toBe(true);
        expect(linhas(b)).toHaveLength(3);
    });

    it('Enter ou Espaço na linha focada seleciona', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onSelect});

        const linha = linhas(modal)[1];
        linha.focus();
        linha.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
        expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({code: '1002'}));

        modal.open({items: DADOS, onSelect});
        linhas(modal)[2].dispatchEvent(new KeyboardEvent('keydown', {key: ' ', bubbles: true}));
        expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({code: '2010'}));
        expect(onSelect).toHaveBeenCalledTimes(2);
    });

    it('onSearch que devolve Promise: resposta fora de ordem é descartada', async () => {
        const resolvers = {};
        const modal = criar();
        modal.open({
            items: [],
            onSearch: (term) => new Promise((resolve) => { resolvers[term] = resolve; })
        });

        modal.inputEl.value = 'a';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        modal.inputEl.value = 'ab';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));

        resolvers.ab([DADOS[0]]);
        await Promise.resolve();
        await Promise.resolve();
        expect(linhas(modal)).toHaveLength(1);

        // a resposta antiga ('a') chega depois e NAO sobrescreve
        resolvers.a(DADOS);
        await Promise.resolve();
        await Promise.resolve();
        expect(linhas(modal)).toHaveLength(1);
        expect(modal.tbodyEl.textContent).toContain('Rolamento');
    });

    it('onSearch recebe isCurrent() para quem usa renderData manualmente', () => {
        const chamadas = [];
        const modal = criar();
        modal.open({items: [], onSearch: (term, busca) => chamadas.push(busca)});

        modal.inputEl.value = 'a';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(chamadas[0].isCurrent()).toBe(true);

        modal.inputEl.value = 'ab';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(chamadas[0].isCurrent()).toBe(false);
        expect(chamadas[1].isCurrent()).toBe(true);

        modal.close();
        expect(chamadas[1].isCurrent()).toBe(false);
    });

    it('onSearch que devolve lista síncrona desenha na hora', () => {
        const modal = criar();
        modal.open({items: [], onSearch: () => [DADOS[1]]});
        modal.inputEl.value = 'x';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(linhas(modal)).toHaveLength(1);
    });

    it('não publica função global de seleção', () => {
        criar();
        expect(window.selecionarItemPesquisa).toBeUndefined();
    });

    it('abre com título, dados e foco no campo', () => {
        const modal = criar();
        modal.open({title: 'Pesquisa: Produto', items: DADOS});

        expect(modal.overlay.classList.contains('dk-hidden')).toBe(false);
        expect(modal.titleEl.textContent).toBe('Pesquisa: Produto');
        expect(linhas(modal)).toHaveLength(3);
        expect(document.activeElement).toBe(modal.inputEl);
    });

    it('usa "Pesquisa" como título padrão', () => {
        const modal = criar();
        modal.open({items: []});
        expect(modal.titleEl.textContent).toBe('Pesquisa');
    });

    it('renderiza o estado vazio', () => {
        const modal = criar();
        modal.open({items: []});

        expect(linhas(modal)).toHaveLength(0);
        expect(modal.tbodyEl.textContent).toContain('Nenhum registro encontrado');
    });

    it('filtra client-side por código, descrição e hiddenId', () => {
        const modal = criar();
        modal.open({items: DADOS});

        modal.inputEl.value = 'correia';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(linhas(modal)).toHaveLength(1);
        expect(modal.tbodyEl.textContent).toContain('Correia dentada');

        modal.inputEl.value = '1001';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(linhas(modal)).toHaveLength(1);

        modal.inputEl.value = 'ol-99';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        expect(linhas(modal)).toHaveLength(1);
        expect(modal.tbodyEl.textContent).toContain('Óleo lubrificante');
    });

    it('termo vazio volta a lista inteira', () => {
        const modal = criar();
        modal.open({items: DADOS});

        modal.inputEl.value = 'correia';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        modal.inputEl.value = '';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));

        expect(linhas(modal)).toHaveLength(3);
    });

    it('onSearch substitui o filtro interno', () => {
        const onSearch = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onSearch});

        modal.inputEl.value = 'qualquer';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));

        expect(onSearch).toHaveBeenCalledWith('qualquer', expect.objectContaining({isCurrent: expect.any(Function)}));
        // A lista NAO foi filtrada internamente: quem manda e o host.
        expect(linhas(modal)).toHaveLength(3);
    });

    it('clique na linha devolve code, description, hiddenId e context, e fecha', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, context: {campo: 'produto'}, onSelect});

        linhas(modal)[2].click();

        expect(onSelect).toHaveBeenCalledWith({
            code: '2010',
            description: 'Óleo lubrificante',
            hiddenId: 'OL-99',
            context: {campo: 'produto'},
            values: null
        });
        expect(modal.overlay.classList.contains('dk-hidden')).toBe(true);
    });

    it('hiddenId e context viram null quando não informados', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onSelect});

        linhas(modal)[0].click();

        expect(onSelect).toHaveBeenCalledWith(
            expect.objectContaining({hiddenId: null, context: null})
        );
    });

    it('o clique resolve o índice da lista VISÍVEL, não da original', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onSelect});

        modal.inputEl.value = '2010';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        linhas(modal)[0].click();

        expect(onSelect).toHaveBeenCalledWith(
            expect.objectContaining({code: '2010'})
        );
    });

    it('escapa código e descrição vindos do banco', () => {
        const modal = criar();
        modal.open({items: [{code: '<img src=x>', description: 'A & B <script>'}]});

        expect(modal.tbodyEl.querySelector('img')).toBeNull();
        expect(modal.tbodyEl.querySelector('script')).toBeNull();
        expect(modal.tbodyEl.textContent).toContain('A & B <script>');
    });

    it('Escape fecha', () => {
        const modal = criar();
        modal.open({items: DADOS});

        modal.overlay.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));

        expect(modal.overlay.classList.contains('dk-hidden')).toBe(true);
    });

    it('clique no overlay fecha; clique no card não', () => {
        const modal = criar();
        modal.open({items: DADOS});

        modal.overlay.querySelector('.dk-search-modal-card').click();
        expect(modal.overlay.classList.contains('dk-hidden')).toBe(false);

        modal.overlay.click();
        expect(modal.overlay.classList.contains('dk-hidden')).toBe(true);
    });

    it('Enter escolhe quando sobrou um único resultado', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onSelect});

        modal.inputEl.value = 'correia';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));

        expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({code: '1002'}));
    });

    it('Enter não escolhe com mais de um resultado', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onSelect});

        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));

        expect(onSelect).not.toHaveBeenCalled();
    });

    it('devolve o foco a quem abriu', () => {
        const botao = document.createElement('button');
        document.body.appendChild(botao);
        botao.focus();

        const modal = criar();
        modal.open({items: DADOS});
        modal.close();

        expect(document.activeElement).toBe(botao);
    });

    it('dispara onClose', () => {
        const onClose = vi.fn();
        const modal = criar();
        modal.open({items: DADOS, onClose});
        modal.close();

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('aceita rótulos de coluna e placeholder próprios', () => {
        const modal = criar();
        modal.open({
            items: DADOS,
            codeLabel: 'Matrícula',
            descriptionLabel: 'Nome',
            placeholder: 'Buscar técnico...'
        });

        const ths = modal.overlay.querySelectorAll('.dk-search-modal-th');
        expect(ths[0].textContent).toBe('Matrícula');
        expect(ths[1].textContent).toBe('Nome');
        expect(modal.inputEl.getAttribute('placeholder')).toBe('Buscar técnico...');
    });

    it('destroy remove o overlay do DOM', () => {
        const modal = criar();
        modal.destroy();

        expect(document.querySelector('[data-dk-search-modal]')).toBeNull();
        expect(() => modal.renderData(DADOS)).not.toThrow();
        expect(() => modal.close()).not.toThrow();
    });

    it('clique fora de uma linha não seleciona', () => {
        const onSelect = vi.fn();
        const modal = criar();
        modal.open({items: [], onSelect});

        modal.tbodyEl.querySelector('.dk-search-modal-empty').click();

        expect(onSelect).not.toHaveBeenCalled();
    });

    it('isOpen reflete o estado do overlay', () => {
        const modal = criar();
        expect(modal.isOpen()).toBe(false);
        modal.open({items: DADOS});
        expect(modal.isOpen()).toBe(true);
        modal.close();
        expect(modal.isOpen()).toBe(false);
    });

    it('aceita textos próprios para vazio e ação da linha', () => {
        const modal = criar();
        modal.open({items: [], emptyText: 'Nada aqui'});
        expect(modal.tbodyEl.textContent).toBe('Nada aqui');

        modal.open({items: DADOS, selectText: 'Escolher'});
        expect(modal.tbodyEl.querySelector('.dk-search-modal-select-btn').textContent).toBe('Escolher');
    });

    it('reabrir sem placeholder volta ao padrão', () => {
        const modal = criar();
        modal.open({items: DADOS, placeholder: 'Outro'});
        modal.open({items: DADOS});
        expect(modal.inputEl.getAttribute('placeholder')).toBe(SearchModal.DEFAULTS.placeholder);
    });
});
