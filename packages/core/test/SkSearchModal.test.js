import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SkSearchModal} from '../src/components/SkSearchModal/SkSearchModal.js';

const DADOS = [
    {cod: '1001', desc: 'Rolamento 6205'},
    {cod: '1002', desc: 'Correia dentada'},
    {cod: '2010', desc: 'Óleo lubrificante', id_oculto: 'OL-99'}
];

/** O overlay e unico no body; cada teste comeca de um DOM limpo. */
function criar() {
    return new SkSearchModal();
}

function linhas(modal) {
    return [...modal.tbodyEl.querySelectorAll('[data-sk-indice]')];
}

describe('SkSearchModal', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('constrói o próprio DOM no body (amarra #2)', () => {
        const modal = criar();

        expect(document.getElementById('modalPesquisa')).toBeTruthy();
        expect(document.getElementById('modalPesquisaTitle')).toBeTruthy();
        expect(document.getElementById('inputPesquisaModal')).toBeTruthy();
        expect(document.getElementById('modalPesquisaBody')).toBeTruthy();
        expect(document.getElementById('btnFecharModalPesquisa')).toBeTruthy();
        expect(modal.overlay.classList.contains('sk-hidden')).toBe(true);
    });

    it('reaproveita o overlay existente em vez de duplicar', () => {
        criar();
        criar();
        expect(document.querySelectorAll('#modalPesquisa')).toHaveLength(1);
    });

    it('não publica função global de seleção', () => {
        criar();
        expect(window.selecionarItemPesquisa).toBeUndefined();
    });

    it('abre com título, dados e foco no campo', () => {
        const modal = criar();
        modal.open({titulo: 'Pesquisa: Produto', dados: DADOS});

        expect(modal.overlay.classList.contains('sk-hidden')).toBe(false);
        expect(modal.tituloEl.textContent).toBe('Pesquisa: Produto');
        expect(linhas(modal)).toHaveLength(3);
        expect(document.activeElement).toBe(modal.inputEl);
    });

    it('usa "Pesquisa" como título padrão', () => {
        const modal = criar();
        modal.open({dados: []});
        expect(modal.tituloEl.textContent).toBe('Pesquisa');
    });

    it('renderiza o estado vazio', () => {
        const modal = criar();
        modal.open({dados: []});

        expect(linhas(modal)).toHaveLength(0);
        expect(modal.tbodyEl.textContent).toContain('Nenhum registro encontrado');
    });

    it('filtra client-side por código, descrição e id_oculto', () => {
        const modal = criar();
        modal.open({dados: DADOS});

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
        modal.open({dados: DADOS});

        modal.inputEl.value = 'correia';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        modal.inputEl.value = '';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));

        expect(linhas(modal)).toHaveLength(3);
    });

    it('onPesquisar substitui o filtro interno', () => {
        const onPesquisar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, onPesquisar});

        modal.inputEl.value = 'qualquer';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));

        expect(onPesquisar).toHaveBeenCalledWith('qualquer');
        // A lista NAO foi filtrada internamente: quem manda e o host.
        expect(linhas(modal)).toHaveLength(3);
    });

    it('clique na linha devolve cod, desc, idOculto e contexto, e fecha', () => {
        const onSelecionar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, contexto: {campo: 'produto'}, onSelecionar});

        linhas(modal)[2].click();

        expect(onSelecionar).toHaveBeenCalledWith({
            cod: '2010',
            desc: 'Óleo lubrificante',
            idOculto: 'OL-99',
            contexto: {campo: 'produto'}
        });
        expect(modal.overlay.classList.contains('sk-hidden')).toBe(true);
    });

    it('idOculto e contexto viram null quando não informados', () => {
        const onSelecionar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, onSelecionar});

        linhas(modal)[0].click();

        expect(onSelecionar).toHaveBeenCalledWith(
            expect.objectContaining({idOculto: null, contexto: null})
        );
    });

    it('o clique resolve o índice da lista VISÍVEL, não da original', () => {
        const onSelecionar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, onSelecionar});

        modal.inputEl.value = '2010';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        linhas(modal)[0].click();

        expect(onSelecionar).toHaveBeenCalledWith(
            expect.objectContaining({cod: '2010'})
        );
    });

    it('escapa código e descrição vindos do banco', () => {
        const modal = criar();
        modal.open({dados: [{cod: '<img src=x>', desc: 'A & B <script>'}]});

        expect(modal.tbodyEl.querySelector('img')).toBeNull();
        expect(modal.tbodyEl.querySelector('script')).toBeNull();
        expect(modal.tbodyEl.textContent).toContain('A & B <script>');
    });

    it('Escape fecha', () => {
        const modal = criar();
        modal.open({dados: DADOS});

        modal.overlay.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));

        expect(modal.overlay.classList.contains('sk-hidden')).toBe(true);
    });

    it('clique no overlay fecha; clique no card não', () => {
        const modal = criar();
        modal.open({dados: DADOS});

        modal.overlay.querySelector('.sk-search-card').click();
        expect(modal.overlay.classList.contains('sk-hidden')).toBe(false);

        modal.overlay.click();
        expect(modal.overlay.classList.contains('sk-hidden')).toBe(true);
    });

    it('Enter escolhe quando sobrou um único resultado', () => {
        const onSelecionar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, onSelecionar});

        modal.inputEl.value = 'correia';
        modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));

        expect(onSelecionar).toHaveBeenCalledWith(expect.objectContaining({cod: '1002'}));
    });

    it('Enter não escolhe com mais de um resultado', () => {
        const onSelecionar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, onSelecionar});

        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));

        expect(onSelecionar).not.toHaveBeenCalled();
    });

    it('devolve o foco a quem abriu', () => {
        const botao = document.createElement('button');
        document.body.appendChild(botao);
        botao.focus();

        const modal = criar();
        modal.open({dados: DADOS});
        modal.close();

        expect(document.activeElement).toBe(botao);
    });

    it('dispara onFechar', () => {
        const onFechar = vi.fn();
        const modal = criar();
        modal.open({dados: DADOS, onFechar});
        modal.close();

        expect(onFechar).toHaveBeenCalledTimes(1);
    });

    it('aceita rótulos de coluna e placeholder próprios', () => {
        const modal = criar();
        modal.open({
            dados: DADOS,
            rotuloCodigo: 'Matrícula',
            rotuloDescricao: 'Nome',
            placeholder: 'Buscar técnico...'
        });

        const ths = modal.overlay.querySelectorAll('.sk-search-th');
        expect(ths[0].textContent).toBe('Matrícula');
        expect(ths[1].textContent).toBe('Nome');
        expect(modal.inputEl.getAttribute('placeholder')).toBe('Buscar técnico...');
    });

    it('destruir remove o overlay do DOM', () => {
        const modal = criar();
        modal.destruir();

        expect(document.getElementById('modalPesquisa')).toBeNull();
        expect(() => modal.renderData(DADOS)).not.toThrow();
        expect(() => modal.close()).not.toThrow();
    });

    it('clique fora de uma linha não seleciona', () => {
        const onSelecionar = vi.fn();
        const modal = criar();
        modal.open({dados: [], onSelecionar});

        modal.tbodyEl.querySelector('.sk-search-vazio').click();

        expect(onSelecionar).not.toHaveBeenCalled();
    });
});
