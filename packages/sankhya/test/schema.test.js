import {describe, test, expect} from 'vitest';
import {schemaFromRenderizarTela, schemaFromConfiguracao, linkedTabsFromConfiguracao} from '../src/index.js';
import {mergeSchemaLayout, toLayoutOverrides, normalizeSchema} from '@sk-tecnologia/dev-kit-ui';
import {dados} from './helpers.js';

const renderizarTela = {
    codigo: 'MMS_OS',
    nomeTab: 'TCSOSE',
    abas: [
        {codigo: 'COMPLEMENTO', titulo: 'Complemento', tipoExibicao: 'CARTAO', icone: 'document-text-outline', campos: [
            {nomeCampo: 'OBS', label: 'Observação', tipo: 'CLOB', obrigatorio: false, somenteLeitura: false, ordem: 1}
        ]},
        {codigo: 'PRINCIPAL', titulo: 'Dados', tipoExibicao: 'CARTAO', campos: [
            {nomeCampo: 'CODPARC', label: 'Parceiro', tipo: 'INTEIRO', pesquisa: true, obrigatorio: true, somenteLeitura: false,
                grupo: 'Geral', ordem: 2, valorPadrao: null, tipoValorPadrao: 'NENHUM', opcoesCombo: []},
            {nomeCampo: 'STATUS', label: 'Status', tipo: 'LISTA', obrigatorio: false, somenteLeitura: true, grupo: 'Geral', ordem: 1,
                opcoesCombo: [{valor: 'A', descricao: 'Aberta', padrao: true}, {valor: 'F', descricao: 'Fechada'}],
                valorPadrao: 'A', tipoValorPadrao: 'FIXO'},
            {nomeCampo: 'ATIVO', label: 'Ativo', tipo: 'SIM_NAO', ordem: 3},
            {nomeCampo: 'DTPREV', label: 'Previsão', tipo: 'DATA_HORA', ordem: 4},
            {nomeCampo: 'NUMOS', label: 'OS', tipo: 'INTEIRO', pesquisa: true, ordem: 5},
            {label: 'sem nome', tipo: 'TEXTO'}
        ]}
    ]
};

describe('schemaFromRenderizarTela', () => {
    test('campos com tipo, opcoes, obrigatoriedade, aba e descricao de lookup', () => {
        const s = schemaFromRenderizarTela(renderizarTela);
        expect(dados(s.tabs)).toEqual([
            {id: 'COMPLEMENTO', title: 'Complemento', order: 1, icon: 'file-text', display: 'CARTAO', removable: false},
            {id: 'PRINCIPAL', title: 'Dados', order: 2, display: 'CARTAO', removable: false}
        ]);
        expect(s.fields.map((f) => [f.field, f.type, f.tab])).toEqual([
            ['OBS', 'textarea', 'COMPLEMENTO'],
            ['STATUS', 'list', 'PRINCIPAL'], ['CODPARC', 'lookup', 'PRINCIPAL'], ['ATIVO', 'boolean', 'PRINCIPAL'],
            ['DTPREV', 'datetime', 'PRINCIPAL'], ['NUMOS', 'lookup', 'PRINCIPAL']
        ]);
        const porNome = Object.fromEntries(s.fields.map((f) => [f.field, f]));
        expect(dados(porNome.STATUS)).toEqual({field: 'STATUS', label: 'Status', type: 'list', required: false, readOnly: true,
            group: 'Geral', order: 1, visible: true, defaultValue: 'A', tab: 'PRINCIPAL',
            options: [{value: 'A', label: 'Aberta'}, {value: 'F', label: 'Fechada'}]});
        expect(porNome.CODPARC.required).toBe(true);
        expect(porNome.CODPARC.descriptionField).toBe('DESCRPARC');
        expect(porNome.CODPARC.defaultValue).toBeUndefined();
        expect(porNome.NUMOS.descriptionField).toBeUndefined();
        expect([porNome.ATIVO.trueValue, porNome.ATIVO.falseValue]).toEqual(['S', 'N']);
        expect(porNome.STATUS._source).toBe(renderizarTela.abas[1].campos[1]);
    });

    test('opcoes: descriptionField, keepSource, forceDatetime e array de abas', () => {
        const s = schemaFromRenderizarTela(renderizarTela.abas, {
            descriptionField: (f) => f + '_DESC', keepSource: false, forceDatetime: ['OBS']
        });
        const porNome = Object.fromEntries(s.fields.map((f) => [f.field, f]));
        expect(porNome.NUMOS.descriptionField).toBe('NUMOS_DESC');
        expect(porNome.OBS.type).toBe('datetime');
        expect('_source' in porNome.OBS).toBe(false);
        expect('_source' in s.tabs[0]).toBe(false);
        expect(schemaFromRenderizarTela(null)).toEqual({fields: [], tabs: []});
    });

    test('vale como loadSchema do CrudScreen: mergeSchemaLayout com e sem layout salvo', () => {
        const schema = schemaFromRenderizarTela(renderizarTela);
        expect(normalizeSchema(schema).fields).toHaveLength(6);
        const semSalvo = mergeSchemaLayout(schema, null);
        expect(semSalvo.tabs.map((t) => t.id)).toEqual(['COMPLEMENTO', 'PRINCIPAL']);
        expect(semSalvo.tabs[1].fields.map((f) => f.field)).toEqual(['STATUS', 'CODPARC', 'ATIVO', 'DTPREV', 'NUMOS']);
        // usuario esconde ATIVO e tenta relaxar o readOnly de STATUS
        const editado = JSON.parse(JSON.stringify(toLayoutOverrides(semSalvo)));
        editado.tabs[1].fields = editado.tabs[1].fields.filter((f) => f.field !== 'ATIVO');
        editado.tabs[1].fields.find((f) => f.field === 'STATUS').readOnly = false;
        const comSalvo = mergeSchemaLayout(schema, editado);
        const ativo = comSalvo.tabs[1].fields.find((f) => f.field === 'ATIVO');
        expect(ativo.visible).toBe(false);
        expect(comSalvo.tabs[1].fields.find((f) => f.field === 'STATUS').readOnly).toBe(true);
        expect(comSalvo.tabs[1].fields.find((f) => f.field === 'STATUS').type).toBe('list');
    });
});

describe('schemaFromConfiguracao', () => {
    test('CampoConfiguracaoResponse: protegido -> readOnly, visivel, valor padrao FIXO; aba ABA_<n> removivel', () => {
        const abas = [
            {codigo: 'PRINCIPAL', titulo: 'Dados', ordem: 1, campos: [
                {nomeCampo: 'B', label: 'B', ordem: 2, visivel: false, grupo: null, obrigatorio: false, protegido: true,
                    tipoValorPadrao: 'NENHUM', valorPadrao: 'x', largura: 50},
                {nomeCampo: 'A', label: 'A', ordem: 1, visivel: true, grupo: 'G', obrigatorio: true, protegido: false,
                    tipoValorPadrao: 'FIXO', valorPadrao: '10'}
            ]},
            {codigo: 'ABA_1700000000000', titulo: 'Extra', ordem: 2, ativo: false, icone: 'time-outline', campos: []}
        ];
        const s = schemaFromConfiguracao({abas}, {booleanFields: ['B']});
        expect(dados(s.fields)).toEqual([
            {field: 'A', label: 'A', type: 'text', required: true, readOnly: false, group: 'G', order: 1, visible: true,
                defaultValue: '10', tab: 'PRINCIPAL'},
            {field: 'B', label: 'B', type: 'boolean', required: false, readOnly: true, group: null, order: 2, visible: false,
                trueValue: 'S', falseValue: 'N', tab: 'PRINCIPAL'}
        ]);
        expect(dados(s.tabs)).toEqual([
            {id: 'PRINCIPAL', title: 'Dados', order: 1, removable: false},
            {id: 'ABA_1700000000000', title: 'Extra', order: 2, icon: 'clock', visible: false, removable: true}
        ]);
        expect(schemaFromConfiguracao(abas).fields).toHaveLength(2);
    });
});

describe('linkedTabsFromConfiguracao', () => {
    const abas = [
        {codigo: 'PECAS', titulo: 'Peças', ordem: 2, tabela: 'MMS_PECA', somenteLeitura: false, origem: 'FIXA', icone: 'cube-outline',
            ativo: true, temCampos: true, campos: [
                {codCampo: 'QTD', label: 'Qtd', ordem: 2, visivel: true, grupo: null, obrigatorio: true, protegido: false, tipo: 'FLOAT'},
                {codCampo: 'CODPROD', label: 'Produto', ordem: 1, visivel: true, obrigatorio: true, protegido: false, tipo: 'PESQUISA', pesquisa: true},
                {codCampo: 'UN', label: 'Unidade', ordem: 3, visivel: false, tipo: 'LISTA', opcoesCombo: [{valor: 'UN', descricao: 'Unidade'}]}
            ]},
        {codigo: 'GEN_5', titulo: 'Fotos', ordem: 1, origem: 'GENERICA', somenteLeitura: true, icone: 'attach-outline', ativo: false,
            temCampos: false, tabela: 'TSIANX', campos: []},
        {codigo: 7, titulo: 'Sem ordem', origem: 'GENERICA', temCampos: true}
    ];

    test('abas -> LinkedTab {id,title,icon,visible,order,readOnly,removable,fields,_source}', () => {
        const tabs = linkedTabsFromConfiguracao(abas);
        expect(tabs.map((t) => [t.id, t.icon, t.visible, t.order, t.readOnly, t.removable])).toEqual([
            ['PECAS', 'box', true, 2, false, false],
            ['GEN_5', 'paperclip', false, 1, true, true],
            ['7', undefined, true, 3, false, true]
        ]);
        expect(tabs[0].fields.map((f) => [f.field, f.type, f.required, f.visible])).toEqual([
            ['CODPROD', 'lookup', true, true], ['QTD', 'decimal', true, true], ['UN', 'list', false, false]
        ]);
        expect(tabs[0].fields[0].descriptionField).toBe('DESCRPROD');
        expect(tabs[0].fields[2].options).toEqual([{value: 'UN', label: 'Unidade'}]);
        expect('fields' in tabs[1]).toBe(false);
        expect(tabs[2].fields).toEqual([]);
        expect(tabs[0]._source).toBe(abas[0]);
    });

    test('handlers ligam load/save/remove por aba; keepSource false', async () => {
        const tabs = linkedTabsFromConfiguracao({abas}, {
            keepSource: false,
            handlers: (aba) => (aba.temCampos ? {load: () => Promise.resolve([{id: aba.codigo}]), save: () => null} : {render: () => {}})
        });
        expect(await tabs[0].load({context: {}})).toEqual([{id: 'PECAS'}]);
        expect(typeof tabs[0].save).toBe('function');
        expect(typeof tabs[1].render).toBe('function');
        expect('_source' in tabs[0]).toBe(false);
        expect(linkedTabsFromConfiguracao(null)).toEqual([]);
    });

    test('campos das abas passam pelo mergeSchemaLayout como o CrudScreen faz', () => {
        const [pecas] = linkedTabsFromConfiguracao(abas);
        const merged = mergeSchemaLayout({fields: pecas.fields}, [{id: 'x', fields: [{field: 'QTD', order: 1, visible: true}]}]);
        expect(merged.tabs[0].fields.map((f) => [f.field, f.visible])).toEqual([['QTD', true], ['CODPROD', false], ['UN', false]]);
    });
    test('campoDescricao do servidor vence a convenção CODxxx -> DESCRxxx', () => {
        const s = schemaFromRenderizarTela([{codigo: '__main', titulo: 'Dados', campos: [
            {nomeCampo: 'CODDCSDEFEITO', label: 'Defeito', tipo: 'PESQUISA', pesquisa: true, campoDescricao: 'DESCRDEFEITO'},
            {nomeCampo: 'CODUSUTEC', label: 'Técnico', tipo: 'PESQUISA', pesquisa: true}
        ]}]);
        expect(s.fields[0].descriptionField).toBe('DESCRDEFEITO');
        expect(s.fields[1].descriptionField).toBe('DESCRUSUTEC');
    });
});
