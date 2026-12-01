import {describe, it, expect, vi, beforeEach} from 'vitest';
import {CrudScreen} from '../src/components/crud-screen/crud-screen.js';

let host;
const flush = async () => {
    for (let i = 0; i < 5; i++) {
        await new Promise((r) => setTimeout(r, 0));
    }
};

const LINHAS = [
    {id: 1, cliente: 'Ana', status: 'A'},
    {id: 2, cliente: 'Bia', status: 'F'}
];
const SCHEMA = {fields: [
    {field: 'cliente', label: 'Cliente', required: true},
    {field: 'status', label: 'Status', type: 'list', options: [{value: 'A', label: 'Aberto'}, {value: 'F', label: 'Fechado'}]},
    {field: 'obs', label: 'Observação', visible: false}
]};

function memStore(inicial) {
    const dados = {...(inicial || {})};
    return {
        dados,
        get: vi.fn((k) => Promise.resolve(dados[k] == null ? null : JSON.parse(JSON.stringify(dados[k])))),
        set: vi.fn((k, v) => {
            dados[k] = v;
            return Promise.resolve();
        })
    };
}

const btn = (nome) => host.querySelector('[data-slot="toolbar"] button[data-action="' + nome + '"]');
const ths = () => [...host.querySelectorAll('[data-slot="list"] th')].map((t) => t.textContent.trim()).filter(Boolean);
const trs = () => [...host.querySelectorAll('[data-slot="list"] .dk-data-grid-tr')];

function montar(options) {
    const tela = new CrudScreen({
        title: 'Pedidos',
        subtitle: 'Todos os pedidos',
        columns: [{field: 'id', label: 'Número'}, {field: 'cliente', label: 'Cliente'}, {field: 'status', label: 'Status'}],
        loadList: vi.fn(() => ({rows: LINHAS.slice(), total: 2})),
        schema: SCHEMA,
        saveRecord: vi.fn((data) => ({...data, id: data.id || 3})),
        deleteRecords: vi.fn(),
        store: memStore(),
        confirmDialog: {open: vi.fn(() => Promise.resolve(true))},
        onError: vi.fn(),
        onSuccess: vi.fn(),
        ...options
    });
    tela.mount(host);
    return tela;
}

describe('CrudScreen', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        localStorage.clear();
    });

    describe('listagem', () => {
        it('desenha título, carrega a primeira página e mostra as linhas', async () => {
            const tela = montar();
            await flush();
            expect(host.querySelector('.dk-crud-screen-title').textContent).toBe('Pedidos');
            expect(tela.options.loadList).toHaveBeenCalledWith(expect.objectContaining({page: 1, pageSize: 20, filters: {}}));
            expect(trs()).toHaveLength(2);
            expect(tela.getMode()).toBe('list');
        });

        it('aplica a configuração de colunas salva', async () => {
            montar({store: memStore({grid: {columns: [
                {field: 'cliente', order: 1, visible: true}, {field: 'id', order: 2, visible: true}, {field: 'status', order: 3, visible: false}
            ]}})});
            await flush();
            expect(ths()).toEqual(['Cliente', 'Número']);
        });

        it('erro na carga vira onError', async () => {
            const tela = montar({loadList: () => Promise.reject(new Error('Fora do ar'))});
            await flush();
            expect(tela.options.onError).toHaveBeenCalledWith('Fora do ar');
        });

        it('filtros: botão abre a lateral e aplicar recarrega na página 1 com os valores', async () => {
            const tela = montar({filters: [{title: 'Filtros', fields: [{field: 'cliente', label: 'Cliente'}]}]});
            await flush();
            const filtro = host.querySelector('[data-slot="toolbar"] button[data-action="extra"]');
            expect(host.querySelector('[data-slot="filters"]').hidden).toBe(true);
            filtro.click();
            expect(host.querySelector('[data-slot="filters"]').hidden).toBe(false);
            await tela.applyFilters({cliente: 'Ana'});
            expect(tela.options.loadList).toHaveBeenLastCalledWith(expect.objectContaining({page: 1, filters: {cliente: 'Ana'}}));
            expect(host.querySelector('[data-slot="toolbar"] .dk-toolbar-btn-badge, [data-slot="toolbar"] [class*="badge"]').textContent).toBe('1');
        });

        it('a lateral de filtros continua aberta no cadastro e só o botão a fecha', async () => {
            const tela = montar({filtersOpen: true, filters: [{title: 'Filtros', fields: [{field: 'cliente', label: 'Cliente'}]}]});
            await flush();
            await tela.openRecord(LINHAS[0]);
            expect(host.querySelector('[data-slot="filters"]').hidden).toBe(false);
            host.querySelector('[data-slot="toolbar"] button[data-action="extra"]').click();
            expect(host.querySelector('[data-slot="filters"]').hidden).toBe(true);
            await tela.backToList();
            expect(host.querySelector('[data-slot="filters"]').hidden).toBe(true);
        });

        it('resposta atrasada não sobrescreve a mais nova', async () => {
            let resolver;
            const loadList = vi.fn()
                .mockReturnValueOnce(new Promise((r) => {
                    resolver = r;
                }))
                .mockReturnValueOnce([{id: 9, cliente: 'Zé'}]);
            const tela = montar({loadList});
            await flush();
            await tela.reload();
            resolver([{id: 1}, {id: 2}]);
            await flush();
            expect(trs()).toHaveLength(1);
        });
    });

    describe('cadastro', () => {
        it('duplo clique abre o registro com o formulário do esquema', async () => {
            const onModeChange = vi.fn();
            const tela = montar({onModeChange});
            await flush();
            trs()[0].dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
            await flush();
            expect(tela.getMode()).toBe('form');
            expect(host.querySelector('[data-slot="form"]').hidden).toBe(false);
            expect(host.querySelector('[data-slot="list"]').hidden).toBe(true);
            expect(host.querySelector('[data-slot="panel"] [data-field="cliente"]').value).toBe('Ana');
            expect(host.querySelector('[data-slot="panel"] [data-field="obs"]')).toBeNull();
            expect(onModeChange).toHaveBeenCalledWith('form', expect.anything());
        });

        it('loadRecord do host define o registro aberto', async () => {
            const tela = montar({loadRecord: (row) => ({...row, cliente: 'Ana Maria'})});
            await flush();
            await tela.openRecord(LINHAS[0]);
            expect(tela.getRecord().cliente).toBe('Ana Maria');
        });

        it('carregamento dinâmico: loadSchema roda uma vez e funde com o layout salvo', async () => {
            const loadSchema = vi.fn(() => Promise.resolve(SCHEMA));
            const tela = montar({schema: undefined, loadSchema, store: memStore({form: {tabs: [{id: 'main', fields: [
                {field: 'status', label: 'Situação', visible: true, order: 1}
            ]}]}})});
            await flush();
            await tela.openRecord(LINHAS[0]);
            await tela.backToList();
            await tela.openRecord(LINHAS[1]);
            expect(loadSchema).toHaveBeenCalledTimes(1);
            const campos = tela.getLayout().tabs[0].fields;
            expect(campos.map((f) => [f.field, f.visible])).toEqual([['status', true], ['cliente', false], ['obs', false]]);
            expect(campos[0]).toMatchObject({label: 'Situação', type: 'list'});
        });

        it('novo + salvar: valida obrigatório e chama saveRecord', async () => {
            const tela = montar({newRecord: () => ({status: 'A'})});
            await flush();
            btn('add').click();
            await flush();
            expect(tela.isNewRecord()).toBe(true);
            expect(await tela.save()).toBe(false);
            expect(tela.options.onError).toHaveBeenCalledWith(expect.stringContaining('Cliente'));
            const input = host.querySelector('[data-slot="panel"] [data-field="cliente"]');
            input.value = 'Caio';
            input.dispatchEvent(new Event('change', {bubbles: true}));
            expect(await tela.save()).toBe(true);
            expect(tela.options.saveRecord).toHaveBeenCalledWith(expect.objectContaining({cliente: 'Caio', status: 'A'}),
                expect.objectContaining({isNew: true}));
            expect(tela.isNewRecord()).toBe(false);
            expect(tela.getRecord().id).toBe(3);
        });

        it('validate do host barra o save', async () => {
            const tela = montar({validate: (d) => (d.cliente === 'Ana' ? 'Cliente bloqueado' : null)});
            await flush();
            await tela.openRecord(LINHAS[0]);
            expect(await tela.save()).toBe(false);
            expect(tela.options.onError).toHaveBeenCalledWith('Cliente bloqueado');
        });

        it('voltar recarrega a lista depois de salvar', async () => {
            const tela = montar();
            await flush();
            await tela.openRecord(LINHAS[0]);
            await tela.save();
            await tela.backToList();
            expect(tela.options.loadList).toHaveBeenCalledTimes(2);
            expect(tela.getMode()).toBe('list');
        });

        it('navegar percorre as linhas da página', async () => {
            const tela = montar();
            await flush();
            await tela.openRecord(LINHAS[0]);
            btn('next').click();
            await flush();
            expect(tela.getRecord().id).toBe(2);
            btn('first').click();
            await flush();
            expect(tela.getRecord().id).toBe(1);
        });

        it('excluir no cadastro confirma, chama deleteRecords e volta', async () => {
            const tela = montar();
            await flush();
            await tela.openRecord(LINHAS[1]);
            await tela.deleteSelected();
            expect(tela.options.confirmDialog.open).toHaveBeenCalled();
            expect(tela.options.deleteRecords).toHaveBeenCalledWith([expect.objectContaining({id: 2})], expect.anything());
            expect(tela.getMode()).toBe('list');
        });

        it('renderHeader desenha o resumo e é destruído ao voltar', async () => {
            const destroy = vi.fn();
            const tela = montar({renderHeader: (el, ctx) => {
                el.textContent = 'OS ' + ctx.record.id;
                return {destroy};
            }});
            await flush();
            await tela.openRecord(LINHAS[0]);
            expect(host.querySelector('[data-slot="record-header"]').textContent).toBe('OS 1');
            await tela.backToList();
            expect(destroy).toHaveBeenCalled();
        });
    });

    describe('abas de vínculo', () => {
        it('recebem o registro como contexto e somem em registro novo', async () => {
            const load = vi.fn(() => [{id: 1, item: 'X'}]);
            const tela = montar({linkedTabs: {tabs: [{id: 'itens', title: 'Itens', fields: [{field: 'item', label: 'Item'}], load}]}});
            await flush();
            await tela.openRecord(LINHAS[0]);
            await flush();
            expect(load).toHaveBeenCalledWith(expect.objectContaining({context: expect.objectContaining({id: 1})}));
            expect(host.querySelector('[data-slot="linked"]').textContent).toContain('Itens');
            await tela.backToList();
            await tela.newRecord();
            expect(host.querySelector('[data-slot="linked"]').hidden).toBe(true);
        });

        it('engrenagem das abas fica na faixa principal: sem esquema abre o editor de abas', async () => {
            const tela = montar({schema: undefined, linkedTabs: {tabs: [{id: 'itens', title: 'Itens', fields: [{field: 'x'}], load: () => []}]}});
            await flush();
            await tela.openRecord(LINHAS[0]);
            await flush();
            expect(host.querySelector('[data-slot="linked"] [data-action="config"]')).toBeNull();
            const gear = btn('config');
            expect(gear.getAttribute('aria-label') || gear.getAttribute('data-dk-tooltip') || gear.title).toContain('Configurar abas');
            gear.click();
            await flush();
            expect([...document.querySelectorAll('.dk-field-layout-editor-tab')].map((t) => t.textContent.trim())).toEqual(['Itens']);
        });

        it('com formulário e abas, a engrenagem abre um editor só com as seções e as abas', async () => {
            const store = memStore();
            const tela = montar({store, linkedTabs: {tabs: [{id: 'itens', title: 'Itens', fields: [{field: 'x', label: 'X'}], load: () => []}]}});
            await flush();
            await tela.openRecord(LINHAS[0]);
            await flush();
            btn('config').click();
            await flush();
            expect(host.querySelector('.dk-crud-screen-config-menu')).toBeNull();
            const editor = document.querySelector('.dk-field-layout-editor');
            expect(editor.getAttribute('data-scope')).toBe('mixed');
            expect([...document.querySelectorAll('.dk-field-layout-editor-tab')].map((t) => t.textContent.trim()))
                .toEqual(['Dados', 'Itens']);
            document.querySelector('.dk-field-layout-editor [data-action="save"]').click();
            await flush();
            expect(store.set).toHaveBeenCalledWith('form', expect.objectContaining({tabs: [expect.objectContaining({id: expect.any(String)})]}));
            expect(store.set).toHaveBeenCalledWith('linkedTabs', {tabs: [expect.objectContaining({id: 'itens', title: 'Itens'})]});
            const form = store.dados.form.tabs[0];
            expect(form._dkPart).toBeUndefined();
            expect(form.sharedFields).toBeUndefined();
            expect(document.querySelector('.dk-field-layout-editor')).toBeNull();
        });

        it("configureIn: 'tabs' devolve a engrenagem para dentro das abas", async () => {
            const tela = montar({schema: undefined, linkedTabs: {configureIn: 'tabs', tabs: [{id: 'itens', title: 'Itens', load: () => []}]}});
            await flush();
            await tela.openRecord(LINHAS[0]);
            await flush();
            expect(host.querySelector('[data-slot="linked"] [data-action="config"]')).not.toBeNull();
            expect(host.querySelector('.dk-crud-screen-toolbar > .dk-form-toolbar [data-action="config"]')).toBeNull();
        });

        it('loadTabs soma abas dinâmicas e a configuração salva renomeia/oculta', async () => {
            const tela = montar({
                store: memStore({linkedTabs: {tabs: [{id: 'itens', title: 'Produtos', order: 2}, {id: 'gen', title: 'Genérica', order: 1, visible: false}]}}),
                linkedTabs: {
                    tabs: [{id: 'itens', title: 'Itens', load: () => []}],
                    loadTabs: () => [{id: 'gen', title: 'Gen', load: () => []}, {id: 'outra', title: 'Outra', load: () => []}]
                }
            });
            await flush();
            await tela.openRecord(LINHAS[0]);
            await flush();
            const titulos = [...host.querySelectorAll('.dk-linked-tabs-tab-title')].map((e) => e.textContent);
            expect(titulos).toEqual(['Produtos', 'Outra']);
            expect(tela.getLinkedTabs(true).map((t) => t.id)).toEqual(['gen', 'itens', 'outra']);
        });
    });

    describe('configurações', () => {
        it('configuração da grade salva no store e redesenha', async () => {
            const tela = montar();
            await flush();
            btn('config').click();
            await flush();
            const dialogo = document.querySelector('.dk-grid-column-config');
            expect(dialogo).not.toBeNull();
            const selecionadas = [...document.querySelectorAll('.dk-grid-column-config-item')].find((i) => i.textContent.includes('Status'));
            selecionadas.dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
            [...document.querySelectorAll('.dk-grid-column-config-btn')].find((b) => b.textContent.trim() === 'Salvar').click();
            await flush();
            expect(tela.store.set).toHaveBeenCalledWith('grid', expect.objectContaining({columns: expect.any(Array)}));
            expect(ths()).not.toContain('Status');
        });

        it('compartilhar colunas grava também o padrão global quando o store permite', async () => {
            const store = memStore();
            store.canShare = vi.fn(() => Promise.resolve(true));
            const tela = montar({store});
            await flush();
            await tela.openGridConfig();
            const chk = document.querySelector('.dk-grid-column-config input[type="checkbox"]');
            expect(chk.disabled).toBe(false);
            chk.checked = true;
            chk.dispatchEvent(new Event('change', {bubbles: true}));
            [...document.querySelectorAll('.dk-grid-column-config-btn')].find((b) => b.textContent.trim() === 'Salvar').click();
            await flush();
            expect(store.set).toHaveBeenCalledWith('grid', expect.objectContaining({showOnlySelected: true}));
            expect(store.set).toHaveBeenCalledWith('grid', expect.anything(), {scope: 'global'});
        });

        it('sem permissão de compartilhar, o checkbox fica desabilitado e nada vai para o global', async () => {
            const store = memStore();
            store.canShare = () => Promise.resolve(false);
            const tela = montar({store});
            await flush();
            await tela.openGridConfig();
            expect(document.querySelector('.dk-grid-column-config input[type="checkbox"]').disabled).toBe(true);
        });

        it('configuração do formulário grava só apresentação no store', async () => {
            const tela = montar();
            await flush();
            await tela.openRecord(LINHAS[0]);
            await tela.openFormConfig();
            await flush();
            expect(document.querySelector('.dk-field-layout-editor')).not.toBeNull();
            [...document.querySelectorAll('.dk-field-layout-editor-btn--primary')].find((b) => /Salvar/.test(b.textContent)).click();
            await flush();
            const salvo = tela.store.set.mock.calls.find((c) => c[0] === 'form')[1];
            expect(salvo.tabs[0].fields[0]).not.toHaveProperty('options');
            expect(salvo.tabs[0].fields.map((f) => f.field)).toEqual(['cliente', 'status', 'obs']);
        });

        it('linkedTabs.editor.save persiste no lugar do store e recarrega as abas dinâmicas', async () => {
            const save = vi.fn(() => Promise.resolve());
            const loadTabs = vi.fn(() => [{id: 'gen', title: 'Gen', _source: {codigo: 'GEN'}, fields: [{field: 'X', label: 'X'}], load: () => []}]);
            const tela = montar({linkedTabs: {tabs: [], loadTabs, editor: {save}}});
            await flush();
            await tela.openRecord(LINHAS[0]);
            await flush();
            tela.openLinkedTabsConfig();
            await flush();
            [...document.querySelectorAll('.dk-field-layout-editor-btn--primary')].find((b) => /Salvar/.test(b.textContent)).click();
            await flush();
            expect(save).toHaveBeenCalledWith([expect.objectContaining({id: 'gen', _source: {codigo: 'GEN'}})],
                expect.objectContaining({overrides: expect.objectContaining({tabs: expect.any(Array)})}));
            expect(tela.store.set).not.toHaveBeenCalledWith('linkedTabs', expect.anything());
            expect(loadTabs).toHaveBeenCalledTimes(2);
        });

        it('store padrão usa localStorage com o storageKey', async () => {
            const tela = montar({store: undefined, storageKey: 'pedidos'});
            await flush();
            await tela.store.set('grid', {columns: []});
            expect(localStorage.getItem('dk-pedidos:grid')).toBe('{"columns":[]}');
        });
    });

    it('multiSelect: o checkbox da linha fica marcado ao clicar', async () => {
        montar({multiSelect: true});
        await flush();
        const caixas = () => [...host.querySelectorAll('[data-slot="list"] .dk-data-grid-td--select input')];
        caixas()[0].click();
        expect(caixas().map((c) => c.checked)).toEqual([true, false]);
        caixas()[1].click();
        expect(caixas().map((c) => c.checked)).toEqual([true, true]);
        caixas()[0].click();
        expect(caixas().map((c) => c.checked)).toEqual([false, true]);
        expect(btn('delete').disabled).toBe(false);
    });

    it('pagination: false tira a paginação e carrega numa vez só', async () => {
        const tela = montar({pagination: false});
        await flush();
        expect(host.querySelector('[data-slot="pagination"]').innerHTML).toBe('');
        expect(tela.options.loadList).toHaveBeenCalledWith(expect.objectContaining({pageSize: 1000}));
    });

    it('tableButtons: raio carrega os botões uma vez e passa as linhas selecionadas', async () => {
        const load = vi.fn(() => Promise.resolve([{id: 'B1', label: 'Recalcular'}]));
        const onClick = vi.fn();
        montar({multiSelect: true, tableButtons: {load, onClick}});
        await flush();
        host.querySelectorAll('[data-slot="list"] .dk-data-grid-td--select input')[1].click();
        btn('toggleButtonsMenu').click();
        await flush();
        btn('toggleButtonsMenu').click();
        btn('toggleButtonsMenu').click();
        await flush();
        expect(load).toHaveBeenCalledTimes(1);
        host.querySelector('[data-buttons-item="B1"]').click();
        expect(onClick).toHaveBeenCalledWith(expect.objectContaining({id: 'B1'}),
            expect.objectContaining({rows: [expect.objectContaining({id: 2})]}));
    });

    it('destroy limpa o container', async () => {
        const tela = montar();
        await flush();
        tela.destroy();
        expect(host.innerHTML).toBe('');
    });
});
