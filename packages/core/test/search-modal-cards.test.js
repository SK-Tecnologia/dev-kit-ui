import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {SearchModal} from '../src/components/search-modal/search-modal.js';
import {GridColumnConfig} from '../src/components/grid-column-config/grid-column-config.js';

const CAMPOS = [
    {field: 'RAZAOSOCIAL', label: 'Razão Social'},
    {field: 'CGC', label: 'CNPJ/CPF'},
    {field: 'COOPERATIVA', label: 'Cooperativa', type: 'boolean'},
    {field: 'INSCESTAD', label: 'Inscrição Estadual'},
    {field: 'TELEFONE', label: 'Telefone'},
    {field: 'TIPO', label: 'Tipo', type: 'list', options: [{value: 'M', label: 'Matriz'}, {value: 'F', label: 'Filial'}]},
    {field: 'DTCAD', label: 'Cadastro', type: 'date'},
    {field: 'CAPITAL', label: 'Capital', type: 'decimal'},
    {field: 'EMAIL', label: 'E-mail'},
    {field: 'OBS', label: 'Observação', visible: false}
];

const ITENS = [
    {code: 1, description: 'DISTRIBUIDORA HOMOLOGACAO', values: {
        RAZAOSOCIAL: 'DISTRIBUIDORA HOSPITALAR HOMOLOG LTDA', CGC: '11222333000181', COOPERATIVA: 'N',
        INSCESTAD: '109876543', TELEFONE: '', TIPO: 'M', DTCAD: '2024-03-05', CAPITAL: 1500.5, EMAIL: 'a@b.c'
    }},
    {code: 2, description: 'Filial <Sul>', values: {RAZAOSOCIAL: 'Filial Sul SA', TIPO: 'F', COOPERATIVA: 'S'}}
];

/** Store em memória com o contrato {get, set} (valor ou Promise). */
function memoria(inicial) {
    const dados = {...(inicial || {})};
    return {dados, get: vi.fn((k) => dados[k] || null), set: vi.fn((k, v) => {
        dados[k] = v;
    })};
}

const cartoes = (m) => [...m.listEl.querySelectorAll('[data-index]')];
const rotulos = (cartao) => [...cartao.querySelectorAll('dt')].map((dt) => dt.textContent);
const valores = (cartao) => [...cartao.querySelectorAll('dd')].map((dd) => dd.textContent);
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('SearchModal - layout cards', () => {
    let modal;

    beforeEach(() => {
        document.body.innerHTML = '';
        modal = new SearchModal();
    });

    afterEach(() => {
        modal.destroy();
    });

    it('sem fields continua tabela (compatível)', () => {
        modal.open({items: ITENS});
        expect(modal.overlay.querySelector('.dk-search-modal-table').hidden).toBe(false);
        expect(modal.listEl.hidden).toBe(true);
        expect(modal.searchBtn.hidden).toBe(true);
        expect(modal.configBtn.hidden).toBe(true);
    });

    it('com fields: cartões, botão Pesquisar, engrenagem e contador', async () => {
        modal.open({title: 'Empresa', items: ITENS, fields: CAMPOS});
        await tick();

        expect(modal.overlay.classList.contains('dk-search-modal-overlay--cards')).toBe(true);
        expect(modal.overlay.querySelector('.dk-search-modal-table').hidden).toBe(true);
        expect(modal.searchBtn.hidden).toBe(false);
        expect(modal.configBtn.hidden).toBe(false);
        expect(modal.countEl.textContent).toBe('2 registros encontrados');
        expect(cartoes(modal)).toHaveLength(2);
        expect(cartoes(modal)[0].querySelector('.dk-search-modal-item-title').textContent)
            .toBe('1 DISTRIBUIDORA HOMOLOGACAO');
    });

    it('mostra os 8 primeiros campos visíveis, com rótulo e valor formatado', async () => {
        modal.open({items: ITENS, fields: CAMPOS});
        await tick();
        const c = cartoes(modal)[0];

        expect(rotulos(c)).toEqual(['Razão Social:', 'CNPJ/CPF:', 'Cooperativa:', 'Inscrição Estadual:',
            'Telefone:', 'Tipo:', 'Cadastro:', 'Capital:']);
        expect(valores(c)).toEqual(['DISTRIBUIDORA HOSPITALAR HOMOLOG LTDA', '11222333000181', 'Não', '109876543',
            '', 'Matriz', '05/03/2024', '1.500,50']);
        expect(modal.getDisplayFields()).toHaveLength(8);
    });

    it('escapa código, descrição e valores', async () => {
        modal.open({items: [{code: '<b>', description: 'x', values: {RAZAOSOCIAL: '<img src=x>'}}], fields: CAMPOS});
        await tick();
        expect(modal.listEl.querySelector('img')).toBeNull();
        expect(modal.listEl.querySelector('b')).toBeNull();
    });

    it('sem nenhum campo de apresentação (todos visible: false), usa os primeiros', async () => {
        modal.open({items: ITENS, fields: CAMPOS.map((f) => ({...f, visible: false}))});
        await tick();
        expect(modal.getDisplayFields()).toHaveLength(8);
        expect(rotulos(cartoes(modal)[0])[0]).toBe('Razão Social:');
    });

    it('displayFields define campos e ordem; format por campo', async () => {
        const fields = CAMPOS.map((f) => (f.field === 'CGC' ? {...f, format: (v) => 'doc ' + v} : f));
        modal.open({items: ITENS, fields, displayFields: ['CGC', 'TIPO']});
        await tick();
        expect(rotulos(cartoes(modal)[0])).toEqual(['CNPJ/CPF:', 'Tipo:']);
        expect(valores(cartoes(modal)[0])[0]).toBe('doc 11222333000181');
    });

    it('modo button: digitar não busca; Enter e o botão buscam com os campos exibidos', async () => {
        const onSearch = vi.fn(() => [ITENS[1]]);
        modal.open({fields: CAMPOS, displayFields: ['RAZAOSOCIAL'], onSearch});
        await tick();

        modal.inputEl.value = 'sul';
        modal.inputEl.dispatchEvent(new Event('input'));
        expect(onSearch).not.toHaveBeenCalled();

        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
        expect(onSearch).toHaveBeenCalledWith('sul', expect.objectContaining({fields: ['RAZAOSOCIAL']}));
        expect(cartoes(modal)).toHaveLength(1);

        modal.searchBtn.click();
        expect(onSearch).toHaveBeenCalledTimes(2);
    });

    it('Enter com um resultado já pesquisado escolhe; seleção traz values', async () => {
        const onSelect = vi.fn();
        modal.open({fields: CAMPOS, onSearch: () => [ITENS[0]], onSelect});
        await tick();
        modal.inputEl.value = 'dist';
        modal.searchBtn.click();
        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
        expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({code: 1, values: ITENS[0].values}));
    });

    it('clique no cartão seleciona e fecha', async () => {
        const onSelect = vi.fn();
        modal.open({items: ITENS, fields: CAMPOS, onSelect});
        await tick();
        cartoes(modal)[1].querySelector('dd').click();
        expect(onSelect.mock.calls[0][0].code).toBe(2);
        expect(modal.isOpen()).toBe(false);
    });

    it('setas: do campo para o 1º cartão, entre cartões e de volta ao campo', async () => {
        modal.open({items: ITENS, fields: CAMPOS});
        await tick();
        modal.inputEl.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
        expect(document.activeElement).toBe(cartoes(modal)[0]);
        cartoes(modal)[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
        expect(document.activeElement).toBe(cartoes(modal)[1]);
        cartoes(modal)[1].dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp', bubbles: true}));
        cartoes(modal)[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp', bubbles: true}));
        expect(document.activeElement).toBe(modal.inputEl);
    });

    it('filtro local no modo cards também olha os values', async () => {
        modal.open({items: ITENS, fields: CAMPOS});
        await tick();
        modal.inputEl.value = 'hospitalar';
        modal.searchBtn.click();
        expect(cartoes(modal)).toHaveLength(1);
        expect(modal.countEl.textContent).toBe('1 registro encontrado');
    });

    it('loadFields + store: lê a escolha salva e faz a busca inicial com ela (searchOnOpen)', async () => {
        const store = memoria({'pesquisa.TSIEMP': ['CGC', 'TELEFONE']});
        const onSearch = vi.fn(() => ITENS);
        modal.open({
            loadFields: () => Promise.resolve(CAMPOS), store, storeKey: 'pesquisa.TSIEMP',
            searchOnOpen: true, onSearch
        });
        expect(modal.countEl.textContent).toBe('Pesquisando...');
        await tick();
        await tick();

        expect(store.get).toHaveBeenCalledWith('pesquisa.TSIEMP');
        expect(onSearch).toHaveBeenCalledTimes(1);
        expect(onSearch).toHaveBeenCalledWith('', expect.objectContaining({fields: ['CGC', 'TELEFONE']}));
        expect(rotulos(cartoes(modal)[0])).toEqual(['CNPJ/CPF:', 'Telefone:']);
    });

    it('setDisplayFields grava no store, avisa e refaz a última busca', async () => {
        const store = memoria();
        const onDisplayFieldsChange = vi.fn();
        const onSearch = vi.fn(() => ITENS);
        modal.open({fields: CAMPOS, store, storeKey: 'k', onSearch, onDisplayFieldsChange, searchOnOpen: true});
        await tick();
        await tick();

        await modal.setDisplayFields(['TIPO', 'CGC']);
        expect(store.dados.k).toEqual(['TIPO', 'CGC']);
        expect(onDisplayFieldsChange).toHaveBeenCalledWith(['TIPO', 'CGC']);
        expect(onSearch).toHaveBeenLastCalledWith('', expect.objectContaining({fields: ['TIPO', 'CGC']}));
        expect(rotulos(cartoes(modal)[0])).toEqual(['Tipo:', 'CNPJ/CPF:']);
    });

    it('a engrenagem abre o seletor com limite de 8 e salvar aplica a escolha', async () => {
        const store = memoria();
        modal.open({title: 'Empresa', items: ITENS, fields: CAMPOS, store, storeKey: 'k'});
        await tick();

        modal.configBtn.click();
        await tick();
        const cfg = document.querySelector('.dk-grid-column-config-overlay');
        expect(cfg).toBeTruthy();
        expect(cfg.textContent).toContain('Campos da pesquisa');
        expect(cfg.textContent).toContain('Máximo de 8 campos.');
        expect(cfg.querySelector('[data-role="share"]')).toBeNull();
        // 8 exibidos: a lista está cheia, mover para "exibidos" bloqueado
        expect(cfg.querySelectorAll('[data-list="selected"] [data-field]')).toHaveLength(8);
        expect(cfg.querySelector('[data-move="allToSelected"]').disabled).toBe(true);

        // tira o CGC e salva
        cfg.querySelector('[data-list="selected"] [data-field="CGC"]').click();
        cfg.querySelector('[data-move="toAvailable"]').click();
        cfg.querySelector('[data-action="save"]').click();
        await tick();

        expect(document.querySelector('.dk-grid-column-config-overlay')).toBeNull();
        expect(store.dados.k).not.toContain('CGC');
        expect(store.dados.k).toHaveLength(7);
        expect(rotulos(cartoes(modal)[0])).not.toContain('CNPJ/CPF:');
    });

    it('falha ao gravar a escolha vai para onError e o seletor continua aberto', async () => {
        const onError = vi.fn();
        const store = {get: () => null, set: () => Promise.reject(new Error('Chave inválida: pesquisa:X'))};
        modal.open({items: ITENS, fields: CAMPOS, store, storeKey: 'k', onError});
        await tick();
        modal.openFieldConfig();
        await tick();
        document.querySelector('.dk-grid-column-config-overlay [data-action="save"]').click();
        await tick();
        await tick();
        expect(onError).toHaveBeenCalledWith('Chave inválida: pesquisa:X');
        expect(document.querySelector('.dk-grid-column-config-overlay')).toBeTruthy();
    });

    it('fechar o modal fecha o seletor junto', async () => {
        modal.open({items: ITENS, fields: CAMPOS});
        modal.openFieldConfig();
        await tick();
        modal.close();
        expect(document.querySelector('.dk-grid-column-config-overlay')).toBeNull();
    });

    it('sem fields conhecidos, usa as chaves de values', async () => {
        modal.open({items: ITENS, layout: 'cards'});
        await tick();
        expect(rotulos(cartoes(modal)[0])[0]).toBe('RAZAOSOCIAL:');
        expect(modal.configBtn.hidden).toBe(false);
    });

    it('configurable: false esconde a engrenagem; searchMode typing busca a cada tecla', async () => {
        const onSearch = vi.fn(() => []);
        modal.open({fields: CAMPOS, configurable: false, searchMode: 'typing', onSearch});
        expect(modal.configBtn.hidden).toBe(true);
        expect(modal.searchBtn.hidden).toBe(true);
        modal.inputEl.value = 'a';
        modal.inputEl.dispatchEvent(new Event('input'));
        expect(onSearch).toHaveBeenCalledTimes(1);
    });
});

describe('GridColumnConfig - maxVisible e textos', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    function abrir(extra) {
        const cfg = new GridColumnConfig();
        cfg.open({
            load: (done) => done({columns: [
                {field: 'a', label: 'A', visible: true, order: 1},
                {field: 'b', label: 'B', visible: false},
                {field: 'c', label: 'C', visible: false}
            ]}),
            ...(extra || {})
        });
        return cfg;
    }
    const sel = () => [...document.querySelectorAll('[data-list="selected"] [data-field]')].map((e) => e.getAttribute('data-field'));

    it('"selecionar todas" respeita o limite', () => {
        abrir({maxVisible: 2});
        document.querySelector('[data-move="allToSelected"]').click();
        expect(sel()).toEqual(['a', 'b']);
        expect(document.querySelector('[data-move="allToSelected"]').disabled).toBe(true);
        expect(document.querySelector('[data-role="limit"]').classList.contains('dk-grid-column-config-limit--full')).toBe(true);
    });

    it('texts trocam rótulos (escapados) e showSharing: false esconde o checkbox', () => {
        abrir({texts: {available: 'Campos <livres>', section: 'Campos'}, showSharing: false});
        const html = document.querySelector('.dk-grid-column-config-overlay').innerHTML;
        expect(html).toContain('Campos &lt;livres&gt;');
        expect(document.querySelector('[data-role="share"]')).toBeNull();
    });

    it('sem maxVisible nada muda', () => {
        abrir();
        document.querySelector('[data-move="allToSelected"]').click();
        expect(sel()).toEqual(['a', 'b', 'c']);
        expect(document.querySelector('[data-role="limit"]')).toBeNull();
        expect(document.querySelector('[data-role="share"]')).toBeTruthy();
    });
});
