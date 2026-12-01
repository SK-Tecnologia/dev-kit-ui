import {describe, it, expect, beforeEach} from 'vitest';
import {
    mergeSchemaLayout,
    normalizeSchema,
    toLayoutOverrides,
    mergeLinkedTabs,
    toLinkedTabsEditorTabs,
    validateRequired,
    createLocalStore,
    isTruthyFlag
} from '../src/components/field-schema/field-schema.js';

const SCHEMA = {
    tabs: [{id: 'id', title: 'Identificação'}, {id: 'tec', title: 'Técnico'}],
    fields: [
        {field: 'CODIGO', label: 'Código', type: 'text', required: true, order: 1, tab: 'id'},
        {field: 'DESCRICAO', label: 'Descrição', order: 2, tab: 'id'},
        {field: 'TIPO', label: 'Tipo', type: 'list', options: [{value: 'A'}], order: 3, tab: 'id', visible: false},
        {field: 'POTENCIA', label: 'Potência', type: 'decimal', tab: 'tec'}
    ]
};

const campos = (layout, aba) => layout.tabs.find((t) => t.id === aba).fields;

describe('field-schema', () => {
    describe('normalizeSchema', () => {
        it('aceita array, descarta sem field e repetidos', () => {
            const s = normalizeSchema([{field: 'A'}, {label: 'x'}, {field: 'A', label: 'dup'}, {field: 2}]);
            expect(s.fields.map((f) => f.field)).toEqual(['A', '2']);
            expect(s.fields[0].label).toBeUndefined();
            expect(s.tabs).toEqual([]);
        });
    });

    describe('mergeSchemaLayout sem layout salvo', () => {
        it('semeia as abas do esquema com o visible do próprio esquema', () => {
            const l = mergeSchemaLayout(SCHEMA, null);
            expect(l.tabs.map((t) => t.id)).toEqual(['id', 'tec']);
            expect(campos(l, 'id').map((f) => [f.field, f.visible, f.order])).toEqual([
                ['CODIGO', true, 1], ['DESCRICAO', true, 2], ['TIPO', false, null]
            ]);
            expect(campos(l, 'tec')[0].field).toBe('POTENCIA');
            expect(campos(l, 'id')[0].tab).toBeUndefined();
        });

        it('sem abas no esquema cria a aba padrão', () => {
            const l = mergeSchemaLayout([{field: 'A'}], null, {defaultTabTitle: 'Geral'});
            expect(l.tabs).toHaveLength(1);
            expect(l.tabs[0]).toMatchObject({id: 'main', title: 'Geral', order: 1});
        });
    });

    describe('mergeSchemaLayout com layout salvo', () => {
        const SALVO = {tabs: [
            {id: 'tec', title: 'Dados técnicos', icon: 'cpu', fields: [
                {field: 'DESCRICAO', label: 'Nome', order: 2, visible: true, group: 'G'},
                {field: 'CODIGO', order: 1, visible: true, required: false, readOnly: true},
                {field: 'SUMIU', order: 3, visible: true}
            ]},
            {id: 'id', title: 'Identificação', fields: []}
        ]};

        it('segue ordem/rótulo/aba do layout e descarta campo que saiu do esquema', () => {
            const l = mergeSchemaLayout(SCHEMA, SALVO);
            expect(l.tabs.map((t) => [t.id, t.title, t.order])).toEqual([['tec', 'Dados técnicos', 1], ['id', 'Identificação', 2]]);
            const tec = campos(l, 'tec');
            expect(tec.map((f) => f.field)).toEqual(['CODIGO', 'DESCRICAO', 'POTENCIA']);
            expect(tec[1]).toMatchObject({label: 'Nome', group: 'G', order: 2, visible: true});
        });

        it('layout só aperta required/readOnly; type e options vêm do esquema', () => {
            const l = mergeSchemaLayout(SCHEMA, SALVO);
            const codigo = campos(l, 'tec')[0];
            expect(codigo.required).toBe(true);
            expect(codigo.readOnly).toBe(true);
            expect(codigo.type).toBe('text');
        });

        it('campo novo do esquema entra oculto na aba de origem', () => {
            const l = mergeSchemaLayout(SCHEMA, SALVO);
            const potencia = campos(l, 'tec').find((f) => f.field === 'POTENCIA');
            expect(potencia.visible).toBe(false);
            const tipo = campos(l, 'id').find((f) => f.field === 'TIPO');
            expect(tipo).toMatchObject({visible: false, options: [{value: 'A'}]});
        });

        it('aceita o layout como array de abas e aba nova do esquema vai para o fim', () => {
            const l = mergeSchemaLayout(SCHEMA, [{id: 'id', fields: [{field: 'CODIGO', visible: true}]}]);
            expect(l.tabs.map((t) => t.id)).toEqual(['id', 'tec']);
        });
    });

    it('toLayoutOverrides guarda só apresentação', () => {
        const l = mergeSchemaLayout(SCHEMA, null);
        l.tabs[0].source = 'TAB';
        const o = toLayoutOverrides(l, {keepTabKeys: ['source']});
        expect(o.tabs[0]).toMatchObject({id: 'id', title: 'Identificação', order: 1, source: 'TAB'});
        expect(o.tabs[0].fields[2]).toEqual({field: 'TIPO', label: 'Tipo', order: null, visible: false, required: false, readOnly: false});
        expect(mergeSchemaLayout(SCHEMA, o)).toEqual(mergeSchemaLayout(SCHEMA, o));
    });

    it('validateRequired ignora oculto e somente leitura', () => {
        const fields = [
            {field: 'A', label: 'Alfa', required: true},
            {field: 'B', required: 'S'},
            {field: 'C', required: true, readOnly: true},
            {field: 'D', required: true, visible: false},
            {field: 'E', required: true}
        ];
        expect(validateRequired(fields, {A: '  ', E: 0})).toEqual([{field: 'A', label: 'Alfa'}, {field: 'B', label: 'B'}]);
    });

    it('isTruthyFlag', () => {
        expect([true, 'S', 'Y', 1, '1', 'true'].every(isTruthyFlag)).toBe(true);
        expect([false, 'N', 0, null, undefined, ''].some(isTruthyFlag)).toBe(false);
    });

    describe('createLocalStore', () => {
        beforeEach(() => localStorage.clear());

        it('grava e lê JSON sob o namespace', async () => {
            const s = createLocalStore('pedidos');
            expect(await s.get('grid')).toBeNull();
            await s.set('grid', {columns: [1]});
            expect(localStorage.getItem('dk-pedidos:grid')).toBe('{"columns":[1]}');
            expect(await s.get('grid')).toEqual({columns: [1]});
            await s.remove('grid');
            expect(await s.get('grid')).toBeNull();
        });

        it('JSON inválido devolve null', async () => {
            localStorage.setItem('dk-x:k', '{');
            expect(await createLocalStore('x').get('k')).toBeNull();
        });
    });

    it('aba salva sem título/ícone herda os do esquema', () => {
        const layout = mergeSchemaLayout(
            {tabs: [{id: 'main', title: 'Dados da OS', icon: 'file-text'}], fields: [{field: 'A', tab: 'main'}]},
            {tabs: [{id: 'main', fields: [{field: 'A'}]}]});
        expect(layout.tabs[0].title).toBe('Dados da OS');
        expect(layout.tabs[0].icon).toBe('file-text');
        const renomeada = mergeSchemaLayout(
            {tabs: [{id: 'main', title: 'Dados', icon: 'file-text'}], fields: [{field: 'A', tab: 'main'}]},
            {tabs: [{id: 'main', title: 'Meu título', fields: [{field: 'A'}]}]});
        expect(renomeada.tabs[0].title).toBe('Meu título');
    });
});

describe('mergeLinkedTabs / toLinkedTabsEditorTabs', () => {
    const TABS = [
        {id: 'A', title: 'Alfa', load: () => [], fields: [{field: 'X', label: 'X'}, {field: 'Y', label: 'Y'}]},
        {id: 'B', title: 'Bravo', visible: false},
        {id: 'C', title: 'Charlie', render: () => {}}
    ];

    it('aplica título, ordem, visível e campos salvos e mantém as funções', () => {
        const r = mergeLinkedTabs(TABS, {tabs: [
            {id: 'C', order: 1, title: 'Galeria'},
            {id: 'A', order: 2, fields: [{field: 'Y', label: 'Ípsilon', order: 1}, {field: 'X', visible: false}]}
        ]});
        expect(r.map((t) => t.id)).toEqual(['C', 'A']);
        expect(r[0].title).toBe('Galeria');
        expect(typeof r[1].load).toBe('function');
        expect(r[1].fields.filter((f) => f.visible).map((f) => f.label)).toEqual(['Ípsilon']);
    });

    it('includeHidden mantém as ocultas e o formato do editor tira funções', () => {
        const r = mergeLinkedTabs(TABS, null, {includeHidden: true});
        expect(r.map((t) => t.id)).toEqual(['A', 'B', 'C']);
        const ed = toLinkedTabsEditorTabs(r);
        expect(ed[0].hasFields).toBe(true);
        expect(ed[2].hasFields).toBe(false);
        expect(ed[1].visible).toBe(false);
        expect('load' in ed[0]).toBe(false);
        expect(JSON.parse(JSON.stringify(ed))).toEqual(ed);
    });
});
