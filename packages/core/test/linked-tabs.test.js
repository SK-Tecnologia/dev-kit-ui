import {describe, it, expect, vi, beforeEach} from 'vitest';
import {LinkedTabs} from '../src/components/linked-tabs/linked-tabs.js';

let host;
const flush = () => new Promise((r) => setTimeout(r, 0));

const CAMPOS = [
    {field: 'DATA', label: 'Data', required: true, order: 1},
    {field: 'TIPO', label: 'Tipo', type: 'list', options: [{value: 'A', label: 'Alfa'}], order: 2},
    {field: 'OBS', label: 'Obs', visible: false}
];

function adiada() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return {promise, resolve, reject};
}

function confirmSim() {
    return {open: vi.fn(() => Promise.resolve(true))};
}

const painel = (id) => [...host.querySelectorAll('[data-panel]')].find((p) => p.getAttribute('data-panel') === id);
const aba = (id) => [...host.querySelectorAll('.dk-linked-tabs-tab')].find((b) => b.getAttribute('data-tab') === id);
const contador = (id) => [...host.querySelectorAll('[data-count-for]')].find((c) => c.getAttribute('data-count-for') === id);
const acao = (id, nome) => painel(id).querySelector('[data-slot="toolbar"] button[data-action="' + nome + '"]');

function montar(options) {
    const lt = new LinkedTabs({
        context: {pai: 7},
        onError: vi.fn(),
        onSuccess: vi.fn(),
        confirmDialog: confirmSim(),
        ...options
    });
    lt.mount(host);
    return lt;
}

describe('LinkedTabs', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        localStorage.clear();
    });

    it('desenha as abas visíveis em ordem e carrega só a ativa', async () => {
        const loadA = vi.fn(() => [{id: 1, DATA: '01/12/2026', TIPO: 'A'}]);
        const loadB = vi.fn(() => []);
        montar({tabs: [
            {id: 'b', title: 'Bravo', order: 2, load: loadB},
            {id: 'a', title: 'Alfa', order: 1, fields: CAMPOS, load: loadA},
            {id: 'x', title: 'Oculta', visible: false}
        ]});
        await flush();

        expect([...host.querySelectorAll('.dk-linked-tabs-tab')].map((b) => b.textContent)).toEqual(['Alfa1', 'Bravo']);
        expect(loadA).toHaveBeenCalledWith(expect.objectContaining({context: {pai: 7}}));
        expect(loadB).not.toHaveBeenCalled();
        expect(contador('a').textContent).toBe('1');
        expect(contador('b').hidden).toBe(true);
        const ths = [...painel('a').querySelectorAll('th')].map((t) => t.textContent.trim());
        expect(ths.join('|')).toContain('Data');
        expect(ths.join('|')).not.toContain('Obs');
        expect(painel('a').textContent).toContain('Alfa');
    });

    it('trocar de aba carrega sob demanda e dispara onTabChange', async () => {
        const loadB = vi.fn(() => ({rows: [{id: 1}], count: 42}));
        const onTabChange = vi.fn();
        montar({onTabChange, tabs: [{id: 'a', title: 'A', load: () => []}, {id: 'b', title: 'B', load: loadB}]});
        aba('b').click();
        await flush();
        expect(loadB).toHaveBeenCalledTimes(1);
        expect(onTabChange).toHaveBeenCalledWith('b', expect.objectContaining({id: 'b'}));
        expect(painel('a').hidden).toBe(true);
        expect(contador('b').textContent).toBe('42');
        aba('a').click();
        aba('b').click();
        await flush();
        expect(loadB).toHaveBeenCalledTimes(1);
    });

    it('erro de carga mostra tentar novamente', async () => {
        let falhar = true;
        montar({tabs: [{id: 'a', title: 'A', load: () => (falhar ? Promise.reject(new Error('sem acesso')) : [])}]});
        await flush();
        expect(painel('a').textContent).toContain('sem acesso');
        falhar = false;
        painel('a').querySelector('[data-action="retry"]').click();
        await flush();
        expect(painel('a').querySelector('[role="alert"]')).toBeNull();
    });

    it('resposta atrasada depois de setContext é descartada', async () => {
        const d = adiada();
        const load = vi.fn().mockReturnValueOnce(d.promise).mockReturnValueOnce([{id: 9}]);
        const lt = montar({tabs: [{id: 'a', title: 'A', load}]});
        lt.setContext({pai: 8});
        await flush();
        d.resolve([{id: 1}, {id: 2}]);
        await flush();
        expect(lt.getRows('a')).toEqual([{id: 9}]);
        expect(load.mock.calls[1][0].context).toEqual({pai: 8});
    });

    it('aba somente leitura mostra só Atualizar', async () => {
        montar({tabs: [{id: 'a', title: 'A', load: () => []}]});
        await flush();
        expect(acao('a', 'refresh')).not.toBeNull();
        expect(acao('a', 'add')).toBeNull();
        expect(acao('a', 'config')).toBeNull();
    });

    it('engrenagem chama onConfigure', async () => {
        const onConfigure = vi.fn();
        montar({onConfigure, tabs: [{id: 'a', title: 'A', load: () => []}]});
        await flush();
        acao('a', 'config').click();
        expect(onConfigure).toHaveBeenCalledWith(expect.objectContaining({id: 'a'}));
    });

    describe('CRUD', () => {
        function crud(extra) {
            const linhas = [{id: 1, DATA: '01/12/2026', TIPO: 'A'}, {id: 2, DATA: '02/12/2026'}];
            const tab = {
                id: 'a', title: 'A', fields: CAMPOS,
                load: vi.fn(() => linhas.slice()),
                save: vi.fn((row) => ({...row, id: row.id || 3})),
                remove: vi.fn(),
                newRow: () => ({DATA: '03/12/2026'}),
                ...extra
            };
            const lt = montar({tabs: [tab]});
            return {lt, tab};
        }

        it('incluir abre o formulário com newRow e salvar chama save e recarrega', async () => {
            const {lt, tab} = crud();
            await flush();
            acao('a', 'add').click();
            expect(lt.getFormRow('a')).toEqual({DATA: '03/12/2026'});
            const input = painel('a').querySelector('[data-field="DATA"]');
            expect(input).not.toBeNull();
            expect(await lt.save('a')).toBe(true);
            expect(tab.save).toHaveBeenCalledWith(expect.objectContaining({DATA: '03/12/2026'}),
                expect.objectContaining({isNew: true, context: {pai: 7}}));
            expect(tab.load).toHaveBeenCalledTimes(2);
            expect(lt.getFormRow('a')).toBeNull();
            expect(lt.options.onSuccess).toHaveBeenCalled();
        });

        it('formulário alinhado por padrão; fieldLayout grid volta às colunas', async () => {
            const {lt} = crud();
            await flush();
            acao('a', 'add').click();
            expect(painel('a').querySelector('.dk-linked-tabs-form').classList.contains('dk-dynamic-fields--aligned')).toBe(true);
            lt.options.fieldLayout = 'grid';
            lt.mount(host);
            acao('a', 'add').click();
            expect(painel('a').querySelector('.dk-linked-tabs-form').classList.contains('dk-dynamic-fields--aligned')).toBe(false);
        });

        it('obrigatório vazio não salva', async () => {
            const {lt, tab} = crud({newRow: () => ({})});
            await flush();
            acao('a', 'add').click();
            expect(await lt.save('a')).toBe(false);
            expect(tab.save).not.toHaveBeenCalled();
            expect(lt.options.onError).toHaveBeenCalledWith(expect.stringContaining('Data'));
        });

        it('validate do host barra o save', async () => {
            const {lt, tab} = crud({validate: (row) => (row.TIPO ? null : 'Informe o tipo')});
            await flush();
            acao('a', 'add').click();
            expect(await lt.save('a')).toBe(false);
            expect(lt.options.onError).toHaveBeenCalledWith('Informe o tipo');
            expect(tab.save).not.toHaveBeenCalled();
        });

        it('duplo clique abre o formulário e navegar percorre as linhas', async () => {
            const {lt} = crud();
            await flush();
            painel('a').querySelector('.dk-data-grid-tr').dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
            expect(lt.getFormRow('a').id).toBe(1);
            acao('a', 'next').click();
            expect(lt.getFormRow('a').id).toBe(2);
            acao('a', 'first').click();
            expect(lt.getFormRow('a').id).toBe(1);
            acao('a', 'toggleMode').click();
            expect(lt.getFormRow('a')).toBeNull();
        });

        it('excluir confirma e chama remove com a linha selecionada', async () => {
            const {lt, tab} = crud();
            await flush();
            painel('a').querySelectorAll('.dk-data-grid-tr')[1].click();
            acao('a', 'delete').click();
            await flush();
            await flush();
            expect(lt.options.confirmDialog.open).toHaveBeenCalled();
            expect(tab.remove).toHaveBeenCalledWith([expect.objectContaining({id: 2})], expect.objectContaining({context: {pai: 7}}));
        });

        it('erro do save vira onError e mantém o formulário', async () => {
            const {lt} = crud({save: () => Promise.reject(new Error('Conflito'))});
            await flush();
            acao('a', 'add').click();
            expect(await lt.save('a')).toBe(false);
            expect(lt.options.onError).toHaveBeenCalledWith('Conflito');
            expect(lt.getFormRow('a')).not.toBeNull();
        });

        it('lupa abre a pesquisa e grava código e descrição', async () => {
            const searchModal = {open: vi.fn(), renderData: vi.fn(), isOpen: () => true};
            const search = vi.fn(() => [{code: 5, description: 'Vazamento'}]);
            const lt = montar({
                searchModal,
                lookups: {DEF: {search, descriptionField: 'DESCRDEF'}},
                tabs: [{id: 'a', title: 'A', fields: [{field: 'DEF', label: 'Defeito', type: 'lookup'}],
                    load: () => [], save: vi.fn()}]
            });
            await flush();
            acao('a', 'add').click();
            painel('a').querySelector('.dk-dynamic-fields-lookup-btn').click();
            expect(searchModal.open).toHaveBeenCalled();
            await flush();
            expect(search).toHaveBeenCalledWith('', expect.anything());
            expect(searchModal.renderData).toHaveBeenCalledWith([{code: 5, description: 'Vazamento', hiddenId: undefined}]);
            searchModal.open.mock.calls[0][0].onSelect({code: 5, description: 'Vazamento'});
            expect(lt.getFormRow('a')).toMatchObject({DEF: 5, DESCRDEF: 'Vazamento'});
        });
    });

    it('aba com render desenha o corpo próprio e controla o contador', async () => {
        const destroy = vi.fn();
        const lt = montar({tabs: [{id: 'd', title: 'Docs', render: (el, ctx) => {
            el.innerHTML = '<p>galeria</p>';
            ctx.setCount(3);
            return {destroy};
        }}]});
        expect(painel('d').textContent).toContain('galeria');
        expect(contador('d').textContent).toBe('3');
        lt.destroy();
        expect(destroy).toHaveBeenCalled();
    });

    it('modo cards: recolhido não carrega; expandir carrega', async () => {
        const load = vi.fn(() => [{id: 1}]);
        montar({display: 'cards', tabs: [{id: 'a', title: 'A', subtitle: 'sub', load}, {id: 'b', title: 'B', expanded: true, load: () => []}]});
        await flush();
        expect(load).not.toHaveBeenCalled();
        expect(host.querySelector('.dk-linked-tabs-card-subtitle').textContent).toBe('sub');
        host.querySelector('[data-action="toggle-card"][data-tab="a"]').click();
        await flush();
        expect(load).toHaveBeenCalledTimes(1);
        expect(painel('a').hidden).toBe(false);
    });

    it('coluna de data formata o valor do servidor (Gson) como dd/mm/aaaa', async () => {
        montar({tabs: [{id: 'a', title: 'A', fields: [{field: 'D', label: 'Data', type: 'date'}],
            load: () => [{id: 1, D: 'Dec 5, 2026 12:00:00 AM'}]}]});
        await flush();
        expect(painel('a').querySelector('.dk-data-grid-tr').textContent).toContain('05/12/2026');
    });

    it('tableButtons: raio na faixa da aba, com a linha selecionada', async () => {
        const load = vi.fn(() => [{id: 'X', label: 'Gerar etiqueta'}]);
        const onClick = vi.fn();
        montar({tabs: [{id: 'a', title: 'Alfa', fields: CAMPOS, load: () => [{id: 1, DATA: '01/12/2026'}, {id: 2}],
            save: vi.fn(), tableButtons: {load, onClick}}]});
        await flush();
        painel('a').querySelector('.dk-data-grid-tr').click();
        acao('a', 'toggleButtonsMenu').click();
        await flush();
        await flush();
        painel('a').querySelector('[data-buttons-item="X"]').click();
        expect(load).toHaveBeenCalledTimes(1);
        expect(onClick).toHaveBeenCalledWith(expect.objectContaining({id: 'X'}),
            expect.objectContaining({context: {pai: 7}, rows: [expect.objectContaining({id: 1})]}));
    });

    it('sem abas mostra o texto noTabs', () => {
        montar({tabs: []});
        expect(host.textContent).toContain('Nenhuma aba configurada.');
    });

    it('card: moldura com cabeçalho recolhível em volta da barra de abas', async () => {
        const load = vi.fn(() => [{id: 1}]);
        const onCardToggle = vi.fn();
        const lt = montar({
            card: {title: 'Recursos do Ativo', subtitle: 'Peças e planos', icon: 'layers', collapsed: true},
            onCardToggle,
            tabs: [{id: 'a', title: 'Alfa', fields: CAMPOS, load}]
        });
        await flush();
        const frame = host.querySelector('.dk-linked-tabs-frame');
        expect(frame.querySelector('.dk-linked-tabs-card-title').textContent).toContain('Recursos do Ativo');
        expect(frame.querySelector('.dk-linked-tabs-card-subtitle').textContent).toBe('Peças e planos');
        expect(frame.classList.contains('dk-linked-tabs-card--collapsed')).toBe(true);
        expect(load).not.toHaveBeenCalled();

        host.querySelector('[data-action="toggle-frame"]').click();
        await flush();
        expect(onCardToggle).toHaveBeenCalledWith(false);
        expect(load).toHaveBeenCalledTimes(1);
        expect(host.querySelector('.dk-linked-tabs-frame-body').hidden).toBe(false);
        expect(lt.setCardCollapsed()).toBe(true);
        expect(host.querySelector('.dk-linked-tabs-frame-body').hidden).toBe(true);
    });

    it('card é ignorado no modo cards', () => {
        montar({display: 'cards', card: {title: 'Moldura'}, tabs: [{id: 'a', title: 'Alfa', load: () => []}]});
        expect(host.querySelector('.dk-linked-tabs-frame')).toBe(null);
    });

    it('gallery: modo grade em mosaico, seleção liga Excluir', async () => {
        const remove = vi.fn(() => Promise.resolve());
        montar({tabs: [{
            id: 'docs', title: 'Documentos', fields: CAMPOS,
            getRowKey: (r) => r.SEQ,
            load: () => [{SEQ: 1, DESCR: 'Manual', TIPO: 'PDF', LINK: 'http://x/m.pdf'}, {SEQ: 2, DESCR: 'Foto', TIPO: 'PNG', LINK: 'http://x/f.png'}],
            gallery: {toItem: (r) => ({id: r.SEQ, name: r.DESCR, type: r.TIPO, url: r.LINK})},
            save: vi.fn(), remove
        }]});
        await flush();
        expect(painel('docs').querySelector('.dk-data-grid')).toBe(null);
        const cartoes = painel('docs').querySelectorAll('.dk-file-gallery-card, [data-item-key]');
        expect(cartoes.length).toBeGreaterThan(0);
        expect(painel('docs').textContent).toContain('Manual');
        expect(acao('docs', 'delete').disabled).toBe(true);
        cartoes[0].click();
        expect(acao('docs', 'delete').disabled).toBe(false);
    });
});
