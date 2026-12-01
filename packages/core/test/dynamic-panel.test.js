import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {DynamicPanel, normalizeLayout, groupFields} from '../src/components/dynamic-panel/dynamic-panel.js';

let host;

const LAYOUT = {
    tabs: [
        {id: 'exec', title: 'Execução', order: 2, fields: [
            {field: 'startedAt', label: 'Início', type: 'date', order: 1},
            {field: 'notes', label: 'Observação', order: 2}
        ]},
        {id: 'main', title: 'Principal', order: 1, icon: 'settings', fields: [
            {field: 'priority', label: 'Prioridade', group: 'Classificação', order: 3},
            {field: 'title', label: 'Título', group: 'Identificação', order: 1, required: 'S'},
            {field: 'number', label: 'Número', group: 'Identificação', order: 2, readOnly: 'true'},
            {field: 'secret', label: 'Oculto', visible: false, order: 0},
            {field: 'owner', label: 'Responsável', order: 4, defaultValue: 'ana'}
        ]},
        {id: 'hidden', title: 'Escondida', visible: false, fields: [{field: 'x'}]},
        {id: 'empty', title: 'Vazia', order: 3, fields: []}
    ]
};

const $ = (sel) => host.querySelector(sel);
const $$ = (sel) => Array.from(host.querySelectorAll(sel));
const campo = (nome) => $('[data-field="' + nome + '"]');

beforeEach(() => {
    document.body.innerHTML = '';
    host = document.createElement('div');
    document.body.appendChild(host);
});

afterEach(() => {
    document.body.innerHTML = '';
});

describe('normalizeLayout', () => {
    it('ordena abas e campos por order e tira ocultos', () => {
        const {tabs, fields} = normalizeLayout(LAYOUT);
        expect(tabs.map((t) => t.id)).toEqual(['main', 'exec', 'empty']);
        expect(tabs[0].fields.map((f) => f.field)).toEqual(['title', 'number', 'priority', 'owner']);
        expect(Object.keys(fields).sort()).toEqual(['notes', 'number', 'owner', 'priority', 'startedAt', 'title']);
    });

    it('normaliza flags e group, sem mutar a entrada', () => {
        const {fields} = normalizeLayout(LAYOUT);
        expect(fields.title.required).toBe(true);
        expect(fields.number.readOnly).toBe(true);
        expect(fields.notes.group).toBe(null);
        expect(fields.notes.readOnly).toBe(false);
        expect(LAYOUT.tabs[1].fields[1].required).toBe('S');
        expect(LAYOUT.tabs[1].fields[0].field).toBe('priority');
    });

    it('aceita array de abas, null e itens sem order (vão para o fim, estáveis)', () => {
        expect(normalizeLayout(null)).toEqual({tabs: [], fields: {}});
        const {tabs} = normalizeLayout([
            {id: 'b'}, {id: 'a', order: 1}, {id: 'c'}
        ]);
        expect(tabs.map((t) => t.id)).toEqual(['a', 'b', 'c']);
        expect(tabs[1].fields).toEqual([]);
    });

    it('label cai no field', () => {
        const {fields} = normalizeLayout([{id: 't', fields: [{field: 'abc'}]}]);
        expect(fields.abc.label).toBe('abc');
    });
});

describe('groupFields', () => {
    it('agrupa por group na ordem de aparição; sem grupo -> title null', () => {
        const grupos = groupFields([
            {field: 'a', group: 'G1'}, {field: 'b'}, {field: 'c', group: 'G1'}, {field: 'd', group: 'G2'}
        ]);
        expect(grupos.map((g) => g.title)).toEqual(['G1', null, 'G2']);
        expect(grupos[0].fields.map((f) => f.field)).toEqual(['a', 'c']);
        expect(groupFields(null)).toEqual([]);
    });
});

describe("DynamicPanel - mode 'tabs'", () => {
    it('desenha a barra de abas e só a aba ativa (primeira por padrão)', () => {
        const p = new DynamicPanel({layout: LAYOUT, data: {title: 'Bomba'}});
        p.mount(host);

        expect($$('[data-tab]').map((b) => b.getAttribute('data-tab'))).toEqual(['main', 'exec', 'empty']);
        expect($('[data-tab="main"]').getAttribute('aria-selected')).toBe('true');
        expect($('[data-tab="main"] svg')).not.toBe(null);
        expect(campo('title').value).toBe('Bomba');
        expect(campo('notes')).toBe(null);
        expect(p.getActiveTab()).toBe('main');
    });

    it('grupos viram seções recolhíveis; sem grupo fica solto', () => {
        new DynamicPanel({layout: LAYOUT}).mount(host);
        const secoes = $$('.dk-dynamic-panel-section');
        expect(secoes.map((s) => s.querySelector('.dk-dynamic-panel-section-title').textContent))
            .toEqual(['Identificação', 'Classificação']);
        expect($('.dk-dynamic-panel-fields--loose [data-field="owner"]')).not.toBe(null);
        expect($('.dk-dynamic-fields-required')).not.toBe(null);
        expect(campo('number').readOnly).toBe(true);
    });

    it('recolher seção não redesenha e sobrevive à troca de aba', () => {
        const p = new DynamicPanel({layout: LAYOUT});
        p.mount(host);
        campo('title').value = 'digitado';

        $('[data-action="toggle-section"][data-section="main::Identificação"]').click();
        const sec = $('.dk-dynamic-panel-section[data-section="main::Identificação"]');
        expect(sec.classList.contains('dk-dynamic-panel-section--collapsed')).toBe(true);
        expect(sec.querySelector('.dk-dynamic-panel-section-body').hidden).toBe(true);
        expect(campo('title').value).toBe('digitado');

        p.setActiveTab('exec');
        p.setActiveTab('main');
        expect($('.dk-dynamic-panel-section[data-section="main::Identificação"]')
            .classList.contains('dk-dynamic-panel-section--collapsed')).toBe(true);
    });

    it('collapsible: false entrega os grupos com título ao DynamicFields', () => {
        new DynamicPanel({layout: LAYOUT, collapsible: false}).mount(host);
        expect($('.dk-dynamic-panel-section')).toBe(null);
        expect($$('.dk-dynamic-fields-group-title').map((e) => e.textContent))
            .toEqual(['Identificação', 'Classificação']);
    });

    it('clique na aba troca e avisa onTabChange; mesma aba/id inválido não', () => {
        const onTabChange = vi.fn();
        const p = new DynamicPanel({layout: LAYOUT, onTabChange});
        p.mount(host);

        $('[data-tab="exec"]').click();
        expect(onTabChange).toHaveBeenCalledWith('exec', expect.objectContaining({id: 'exec', title: 'Execução'}));
        expect(campo('notes')).not.toBe(null);
        expect(campo('title')).toBe(null);

        expect(p.setActiveTab('exec')).toBe(false);
        expect(p.setActiveTab('nada')).toBe(false);
        expect(onTabChange).toHaveBeenCalledTimes(1);
    });

    it('setas do teclado navegam entre abas', () => {
        const p = new DynamicPanel({layout: LAYOUT});
        p.mount(host);
        $('[data-tab="main"]').dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true}));
        expect(p.getActiveTab()).toBe('empty');
        $('[data-tab="empty"]').dispatchEvent(new KeyboardEvent('keydown', {key: 'Home', bubbles: true}));
        expect(p.getActiveTab()).toBe('main');
    });

    it('activeTab inicial, visibleTabs e aba vazia com emptyText', () => {
        const p = new DynamicPanel({layout: LAYOUT, activeTab: 'empty', visibleTabs: ['empty', 'main'], emptyText: 'Nada aqui'});
        p.mount(host);
        expect($$('[data-tab]').map((b) => b.getAttribute('data-tab'))).toEqual(['empty', 'main']);
        expect($('.dk-dynamic-fields-empty').textContent).toBe('Nada aqui');
    });

    it('re-mount com activeTab novo adota a aba; sem abas mostra noTabs', () => {
        const p = new DynamicPanel({layout: LAYOUT});
        p.mount(host);
        p.options.activeTab = 'exec';
        p.mount(host);
        expect(p.getActiveTab()).toBe('exec');

        p.options.layout = {tabs: []};
        p.mount(host);
        expect($('.dk-dynamic-panel-empty').textContent).toBe('Nenhuma aba configurada.');
    });

    it('data é mutado, defaultValue preenche só o vazio, getValues cobre todas as abas', () => {
        const data = {notes: 'obs', owner: undefined};
        const onFieldChange = vi.fn();
        const p = new DynamicPanel({layout: LAYOUT, data, onFieldChange});
        p.mount(host);

        expect(data.owner).toBe('ana');
        campo('title').value = 'Prensa';
        campo('title').dispatchEvent(new Event('change', {bubbles: true}));
        expect(data.title).toBe('Prensa');
        expect(onFieldChange).toHaveBeenCalledWith('title', 'Prensa');

        campo('priority').value = 'A';
        const v = p.getValues();
        expect(v).toEqual(expect.objectContaining({title: 'Prensa', priority: 'A', notes: 'obs', startedAt: '', owner: 'ana'}));
        expect(v.secret).toBeUndefined();
    });

    it('repasse de lookupFields / onLookupOpen', () => {
        const onLookupOpen = vi.fn();
        new DynamicPanel({
            layout: [{id: 't', fields: [{field: 'equip', type: 'lookup'}]}],
            lookupFields: ['equip'],
            onLookupOpen
        }).mount(host);
        $('[data-lookup="equip"]').click();
        expect(onLookupOpen).toHaveBeenCalledWith('equip', {});
    });

    it('getTab / getGroups / getTabs', () => {
        const p = new DynamicPanel({layout: LAYOUT, visibleTabs: ['exec']});
        p.mount(host);
        expect(p.getTabs().map((t) => t.id)).toEqual(['exec']);
        expect(p.getTab('main').title).toBe('Principal');
        expect(p.getTab('hidden')).toBe(null);
        expect(p.getGroups('main').map((g) => g.title)).toEqual(['Identificação', 'Classificação', null]);
        expect(p.getGroups('nada')).toEqual([]);
    });
});

describe("DynamicPanel - mode 'sections'", () => {
    it('várias abas ao mesmo tempo, sem barra; aba sem campos some', () => {
        new DynamicPanel({layout: LAYOUT, mode: 'sections'}).mount(host);
        expect($('[data-tab]')).toBe(null);
        expect($$('.dk-dynamic-panel-section').map((s) => s.getAttribute('data-section'))).toEqual(['main', 'exec']);
        expect(campo('title')).not.toBe(null);
        expect(campo('notes')).not.toBe(null);
        // grupos como subtítulos internos
        expect($$('.dk-dynamic-fields-group-title').map((e) => e.textContent)).toEqual(['Identificação', 'Classificação']);
    });

    it('visibleTabs escolhe e ordena os blocos', () => {
        new DynamicPanel({layout: LAYOUT, mode: 'sections', visibleTabs: ['exec', 'main', 'inexistente']}).mount(host);
        expect($$('.dk-dynamic-panel-section').map((s) => s.getAttribute('data-section'))).toEqual(['exec', 'main']);
    });

    it('collapsible: false = blocos fixos sem botão', () => {
        new DynamicPanel({layout: LAYOUT, mode: 'sections', collapsible: false}).mount(host);
        expect($('[data-action="toggle-section"]')).toBe(null);
        expect($('div.dk-dynamic-panel-section-header')).not.toBe(null);
    });

    it('toggleSection por id da aba, com estado forçado', () => {
        const p = new DynamicPanel({layout: LAYOUT, mode: 'sections'});
        p.mount(host);
        p.toggleSection('exec', true);
        expect($('[data-section="exec"] .dk-dynamic-panel-section-body').hidden).toBe(true);
        expect($('[data-action="toggle-section"][data-section="exec"]').getAttribute('aria-expanded')).toBe('false');
        p.toggleSection('exec', false);
        expect($('[data-section="exec"] .dk-dynamic-panel-section-body').hidden).toBe(false);
    });

    it('sem nenhuma aba com campos mostra o texto vazio', () => {
        new DynamicPanel({layout: [{id: 'a', fields: []}], mode: 'sections', emptyText: 'Vazio'}).mount(host);
        expect($('.dk-dynamic-panel-empty').textContent).toBe('Vazio');
    });

    it('regressão: emptyText/noTabs seguem a mesma regra nos dois modos', () => {
        ['tabs', 'sections'].forEach((mode) => {
            host.innerHTML = '';
            const semAbas = new DynamicPanel({layout: [], mode, emptyText: 'Vazio'});
            semAbas.mount(host);
            expect($('.dk-dynamic-panel-empty').textContent, mode).toBe('Nenhuma aba configurada.');
            semAbas.destroy();

            host.innerHTML = '';
            const vazia = new DynamicPanel({layout: [{id: 'a', fields: []}], mode});
            vazia.mount(host);
            expect(host.textContent, mode).toContain('Nenhum campo configurado nesta aba.');
            expect(host.textContent, mode).not.toContain('Nenhuma aba configurada.');
            vazia.destroy();

            host.innerHTML = '';
            const vaziaTexts = new DynamicPanel({layout: [{id: 'a', fields: []}], mode, texts: {empty: 'Sem campos'}});
            vaziaTexts.mount(host);
            expect(host.textContent, mode).toContain('Sem campos');
            vaziaTexts.destroy();
        });
    });

    it('getValues junta os blocos', () => {
        const p = new DynamicPanel({layout: LAYOUT, mode: 'sections', data: {}});
        p.mount(host);
        campo('title').value = 'A';
        campo('notes').value = 'B';
        expect(p.getValues()).toEqual(expect.objectContaining({title: 'A', notes: 'B'}));
    });
});

describe('DynamicPanel - load assíncrono', () => {
    it('mostra carregando, aplica o layout e avisa onLoad', async () => {
        let resolver;
        const load = vi.fn(() => new Promise((r) => { resolver = r; }));
        const onLoad = vi.fn();
        const p = new DynamicPanel({load, onLoad});
        p.mount(host);

        expect($('.dk-dynamic-panel-state').textContent).toContain('Carregando');
        p.mount(host); // re-mount durante a carga não chama load de novo
        expect(load).toHaveBeenCalledTimes(1);

        resolver(LAYOUT);
        await vi.waitFor(() => expect(campo('title')).not.toBe(null));
        expect(onLoad).toHaveBeenCalledWith(expect.objectContaining({tabs: expect.any(Array)}));

        p.mount(host); // layout em cache
        expect(load).toHaveBeenCalledTimes(1);
        expect(campo('title')).not.toBe(null);
    });

    it('erro: mostra estado de erro, avisa onLoadError e "Tentar novamente" recarrega', async () => {
        const load = vi.fn()
            .mockRejectedValueOnce(new Error('falhou'))
            .mockResolvedValueOnce(LAYOUT);
        const onLoadError = vi.fn();
        const p = new DynamicPanel({load, onLoadError});
        p.mount(host);

        await vi.waitFor(() => expect($('.dk-dynamic-panel-state--error')).not.toBe(null));
        expect(onLoadError).toHaveBeenCalledWith(expect.any(Error));

        $('[data-action="retry"]').click();
        await vi.waitFor(() => expect(campo('title')).not.toBe(null));
        expect(load).toHaveBeenCalledTimes(2);
    });

    it('load que lança síncrono vira erro', async () => {
        const p = new DynamicPanel({load: () => { throw new Error('x'); }});
        p.mount(host);
        await vi.waitFor(() => expect($('.dk-dynamic-panel-state--error')).not.toBe(null));
    });

    it('reload() descarta resposta antiga', async () => {
        const resolvers = [];
        const load = vi.fn(() => new Promise((r) => resolvers.push(r)));
        const p = new DynamicPanel({load});
        p.mount(host);
        const segunda = p.reload();

        resolvers[1]([{id: 'novo', fields: [{field: 'b'}]}]);
        await segunda;
        resolvers[0]([{id: 'velho', fields: [{field: 'a'}]}]);
        await Promise.resolve();

        expect(campo('b')).not.toBe(null);
        expect(campo('a')).toBe(null);
    });

    it('layout tem precedência sobre load; reload sem load redesenha', async () => {
        const load = vi.fn();
        const p = new DynamicPanel({layout: LAYOUT, load});
        p.mount(host);
        expect(load).not.toHaveBeenCalled();
        await p.reload();
        expect(campo('title')).not.toBe(null);
    });
});

describe('DynamicPanel - ciclo de vida', () => {
    it('mount idempotente: um clique, um onTabChange', () => {
        const onTabChange = vi.fn();
        const p = new DynamicPanel({layout: LAYOUT, onTabChange});
        p.mount(host);
        p.mount(host);
        $('[data-tab="exec"]').click();
        expect(onTabChange).toHaveBeenCalledTimes(1);
    });

    it('mount em outro container solta o antigo; mount(null) não quebra', () => {
        const onTabChange = vi.fn();
        const p = new DynamicPanel({layout: LAYOUT, onTabChange});
        p.mount(host);
        const antigo = host.querySelector('[data-tab="exec"]');
        const outro = document.createElement('div');
        document.body.appendChild(outro);
        p.mount(outro);
        antigo.click();
        expect(onTabChange).not.toHaveBeenCalled();
        p.mount(null);
    });

    it('destroy solta listeners, limpa o DOM e ignora carga pendente', async () => {
        let resolver;
        const onLoad = vi.fn();
        const p = new DynamicPanel({load: () => new Promise((r) => { resolver = r; }), onLoad});
        p.mount(host);
        p.destroy();
        expect(host.innerHTML).toBe('');

        resolver(LAYOUT);
        await Promise.resolve();
        await Promise.resolve();
        expect(onLoad).not.toHaveBeenCalled();
        expect(host.innerHTML).toBe('');
        expect(p.getValues()).toEqual({});
    });

    it('sem data usa objeto interno; texts sobrescrevem', () => {
        const p = new DynamicPanel({layout: [], texts: {noTabs: 'Sem abas'}});
        p.mount(host);
        expect($('.dk-dynamic-panel-empty').textContent).toBe('Sem abas');
        expect(DynamicPanel.DEFAULT_TEXTS.retry).toBe('Tentar novamente');
    });

    it('escapa títulos', () => {
        new DynamicPanel({layout: [{id: 'x', title: '<img src=x onerror=1>', fields: []}]}).mount(host);
        expect($('img')).toBe(null);
    });
});

describe('DynamicPanel - campo lookup com search', () => {
    it('abre a pesquisa sozinho, grava código e descrição e avisa onFieldChange', async () => {
        let abertura = null;
        const modal = {
            open: vi.fn((o) => { abertura = o; }),
            isOpen: () => true,
            renderData: vi.fn()
        };
        const search = vi.fn(() => Promise.resolve([{code: '7', description: 'Planta'}]));
        const data = {};
        const onFieldChange = vi.fn();
        const painel = new DynamicPanel({
            mode: 'sections', data, searchModal: modal, onFieldChange,
            layout: {tabs: [{id: 'a', title: 'A', fields: [
                {field: 'CODNIVEL', label: 'Nível', type: 'lookup', descriptionField: 'DESCRNIVEL', search}
            ]}]}
        });
        painel.mount(host);

        const lupa = $('[data-lookup="CODNIVEL"]');
        expect(lupa.disabled).toBe(false);
        lupa.click();
        expect(modal.open).toHaveBeenCalledTimes(1);
        await new Promise((r) => setTimeout(r, 0));
        expect(search).toHaveBeenCalled();
        expect(modal.renderData).toHaveBeenCalled();

        abertura.onSelect({code: '7', description: 'Planta'});
        expect(data.CODNIVEL).toBe('7');
        expect(data.DESCRNIVEL).toBe('Planta');
        expect(onFieldChange).toHaveBeenCalledWith('CODNIVEL', '7');
    });

    it('com onLookupOpen do host, o painel não abre a pesquisa', () => {
        const modal = {open: vi.fn(), isOpen: () => true, renderData: vi.fn()};
        const onLookupOpen = vi.fn();
        new DynamicPanel({
            mode: 'sections', searchModal: modal, onLookupOpen,
            layout: {tabs: [{id: 'a', fields: [{field: 'COD', type: 'lookup', search: () => []}]}]}
        }).mount(host);
        $('[data-lookup="COD"]').click();
        expect(onLookupOpen).toHaveBeenCalledWith('COD', {});
        expect(modal.open).not.toHaveBeenCalled();
    });
});
