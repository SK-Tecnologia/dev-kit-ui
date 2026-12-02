/**
 * Testes portados de dev-kit-ui-adapters.test.mjs (addon de manutencao),
 * restritos ao que e generico da plataforma Sankhya.
 */
import {describe, test, expect, vi, beforeEach} from 'vitest';
import * as A from '../src/index.js';
import {normalizeLayout, groupFields, iconSvg, registerIcon, ICONS} from '@sk-tecnologia/dev-kit-ui';
import {dados, fakeStorage} from './helpers.js';

function avisos() {
    return vi.spyOn(console, 'warn').mockImplementation(() => {});
}

function textoAvisos(spy) {
    return spy.mock.calls.map((c) => c.join(' '));
}

describe('datas', () => {
    test('DATA/DATA_HORA/HORA -> date/datetime/time e ida e volta', () => {
        expect(A.mapDateType('DATA')).toBe('date');
        expect(A.mapDateType('DATA_HORA')).toBe('datetime');
        expect(A.mapDateType('HORA')).toBe('time');
        expect(A.mapDateType('datetime')).toBe('datetime');
        expect(A.mapDateType('data_hora')).toBe('datetime');
        for (const t of ['DATA', 'DATA_HORA', 'HORA']) {
            expect(A.fromDateType(A.mapDateType(t))).toBe(t);
        }
    });

    test('tipo desconhecido avisa e cai em date', () => {
        const spy = avisos();
        expect(A.mapDateType('XPTO')).toBe('date');
        expect(textoAvisos(spy).some((a) => a.includes('XPTO'))).toBe(true);
    });
});

describe('tipos do dicionario -> DynamicFields', () => {
    test('mapFieldType', () => {
        const casos = {
            PESQUISA: 'lookup', LISTA: 'list', DATA: 'date', DATA_HORA: 'datetime', HORA: 'time',
            INTEIRO: 'integer', FLOAT: 'decimal', DECIMAL: 'decimal', CLOB: 'textarea', CAIXA_TEXTO: 'textarea',
            TEXTO: 'text', STRING: 'text', CHECKBOX: 'boolean', SIM_NAO: 'boolean', QUALQUER: 'text'
        };
        for (const [tipo, esperado] of Object.entries(casos)) {
            expect(A.mapFieldType({nomeCampo: 'X', tipo}), tipo).toBe(esperado);
        }
        expect(A.mapFieldType({nomeCampo: 'X', dataType: 'inteiro'})).toBe('integer');
        expect(A.mapFieldType({nomeCampo: 'CODMAP', tipo: 'INTEIRO', pesquisa: true})).toBe('lookup');
        expect(A.mapFieldType({nomeCampo: 'DTABERTURA', tipo: 'DATA'}, {forceDatetime: ['DTABERTURA']})).toBe('datetime');
        expect(A.mapFieldType({nomeCampo: 'ATIVO', tipo: 'TEXTO'}, {booleanFields: ['ATIVO']})).toBe('boolean');
    });

    test('toDynamicField e toFieldGroups', () => {
        const campo = {nomeCampo: 'TURNO', rotulo: 'Turno', tipo: 'LISTA', obrigatorio: 'S', protegido: 'N',
            opcoesCombo: [{valor: 'M', descricao: 'Manhã'}], grupo: 'Geral', ordem: 2, tipoValorPadrao: 'FIXO', valorPadrao: 'M'};
        const f = A.toDynamicField(campo);
        expect(dados(f)).toEqual({field: 'TURNO', label: 'Turno', type: 'list', required: true, readOnly: false,
            group: 'Geral', order: 2, visible: true, defaultValue: 'M', options: [{value: 'M', label: 'Manhã'}]});
        expect(f._source).toBe(campo);
        expect(A.toDynamicField({nomeCampo: 'A', somenteLeitura: true}).readOnly).toBe(true);
        expect(A.toDynamicField({nomeCampo: 'A', visivel: 'N'}).visible).toBe(false);
        expect(A.toDynamicField({nomeCampo: 'A', tipoValorPadrao: 'NENHUM', valorPadrao: 'x'}).defaultValue).toBeUndefined();
        const b = A.toDynamicField({nomeCampo: 'ATIVO', tipo: 'CHECKBOX'});
        expect(b.trueValue).toBe('S');
        expect(b.falseValue).toBe('N');
        const g = A.toFieldGroups([{titulo: null, campos: [{nomeCampo: 'NUMOS', tipo: 'INTEIRO'}]}]);
        expect(g[0].title).toBeUndefined();
        expect(g[0].fields[0].type).toBe('integer');
    });

    test('fromTelaLayout gera layout que o normalizeLayout da lib aceita', () => {
        const tela = {abas: [
            {codigo: 'PRINCIPAL', titulo: 'Dados', ordem: 1, icone: 'id-card-outline', campos: [
                {nomeCampo: 'B', label: 'B', ordem: 2, tipo: 'TEXTO'},
                {nomeCampo: 'A', label: 'A', ordem: 1, tipo: 'DATA', grupo: 'G'}]},
            {codigo: 'OCULTA', titulo: 'Oculta', ordem: 2, ativo: false, campos: []}]};
        const r = A.fromTelaLayout(tela);
        expect(r.layout.tabs[0].fields.map((f) => f.field)).toEqual(['A', 'B']);
        expect(r.layout.tabs[0].icon).toBe('id-card');
        expect(r.fieldsByName.A.type).toBe('date');
        const norm = normalizeLayout(r.layout);
        expect(norm.tabs.map((t) => t.id)).toEqual(['PRINCIPAL']);
        expect(groupFields(norm.tabs[0].fields).map((g) => g.title)).toEqual(['G', null]);
        expect(A.fromTelaLayout(tela.abas).layout.tabs).toHaveLength(2);
    });

    test('descriptionFieldFor', () => {
        expect(A.descriptionFieldFor('CODMAP')).toBe('DESCRMAP');
        expect(A.descriptionFieldFor('CODUSUTEC')).toBe('DESCRUSUTEC');
        expect(A.descriptionFieldFor('NUMOS')).toBeNull();
        expect(A.descriptionFieldFor('COD')).toBeNull();
    });

    test('campo cru -> DynamicField -> normalizeLayout/groupFields', () => {
        const crus = [
            {nomeCampo: 'DTABERTURA', rotulo: 'Abertura', ordem: 2, tipo: 'DATA', somenteLeitura: false},
            {nomeCampo: 'CODMAP', rotulo: 'Equipamento', ordem: 1, tipo: 'PESQUISA', protegido: 'S', somenteLeitura: false},
            {nomeCampo: 'OCULTO', rotulo: 'Oculto', ordem: 3, visivel: false},
            {nomeCampo: 'JANELAFIM', rotulo: 'Janela fim', ordem: 4, tipo: 'DATA_HORA', grupo: 'Janela'}
        ];
        const campos = crus.map((cru) => {
            const f = A.toDynamicField(cru, {forceDatetime: ['DTABERTURA']});
            f.readOnly = !!cru.somenteLeitura;
            return f;
        });
        const norm = normalizeLayout({tabs: [{id: '__main', fields: campos}]});
        expect(norm.tabs[0].fields.map((f) => [f.field, f.type, f.readOnly]))
            .toEqual([['CODMAP', 'lookup', false], ['DTABERTURA', 'datetime', false], ['JANELAFIM', 'datetime', false]]);
        const grupos = groupFields(norm.tabs[0].fields);
        expect(grupos.map((g) => g.title)).toEqual([null, 'Janela']);
        expect(A.descriptionFieldFor(grupos[0].fields[0].field)).toBe('DESCRMAP');
    });
});

describe('pesquisa e listas', () => {
    test('toSearchItems aceita corpo, {cod,desc,id_oculto} e {codigo,descricao}; ida e volta', () => {
        expect(A.toSearchItems({itens: [{codigo: 1, descricao: 'Um'}]})).toEqual([{code: 1, description: 'Um'}]);
        const antigos = [{cod: 10, desc: 'Dez', id_oculto: 99}, {cod: 0, desc: ''}];
        const novos = A.toSearchItems(antigos);
        expect(novos).toEqual([{code: 10, description: 'Dez', hiddenId: 99}, {code: 0, description: ''}]);
        expect(A.fromSearchItems(novos)).toEqual(antigos);
        expect(A.toSearchItems(null)).toEqual([]);
        expect(A.toSearchItems(novos)).toEqual(novos);
    });

    test('toSearchModalOptions traduz itens, onSelect posicional e onSearch com Promise', async () => {
        const recebidos = [];
        const o = A.toSearchModalOptions({
            title: 'Equipamento', itens: [{cod: 1, desc: 'A'}],
            onSelect: (cod, desc, oculto, ctx) => recebidos.push([cod, desc, oculto, ctx]),
            onSearch: (term) => Promise.resolve({itens: [{codigo: term, descricao: 'X'}]})
        });
        expect(o.title).toBe('Equipamento');
        expect(o.items).toEqual([{code: 1, description: 'A'}]);
        expect(o.itens).toBeUndefined();
        o.onSelect({code: 1, description: 'A', hiddenId: null, context: 'ctx'});
        expect(recebidos).toEqual([[1, 'A', null, 'ctx']]);
        expect(await o.onSearch('7', {isCurrent: () => true})).toEqual([{code: '7', description: 'X'}]);
        const sinc = A.toSearchModalOptions({onSearch: () => [{cod: 2, desc: 'B'}]});
        expect(sinc.onSearch('x')).toEqual([{code: 2, description: 'B'}]);
        expect(A.toSearchModalOptions({onSearch: () => undefined}).onSearch('x')).toBeUndefined();
    });

    test('listas {valor,descricao} <-> {value,label}', () => {
        const antigas = [{valor: 'A', descricao: 'Aberta'}, {valor: 0, descricao: 'Zero'}];
        const novas = A.toListOptions(antigas);
        expect(novas).toEqual([{value: 'A', label: 'Aberta'}, {value: 0, label: 'Zero'}]);
        expect(A.fromListOptions(novas)).toEqual(antigas);
        expect(A.toListOptions(novas)).toEqual(novas);
        expect(A.mapToListOptions({AB: 'Aberta', CN: 'Cancelada'}))
            .toEqual([{value: 'AB', label: 'Aberta'}, {value: 'CN', label: 'Cancelada'}]);
    });

    test('toMenuItems preserva o original', () => {
        expect(A.toMenuItems([{id: 7, descricao: 'Encerrar', extra: 1}]))
            .toEqual([{id: 7, descricao: 'Encerrar', extra: 1, label: 'Encerrar'}]);
    });
});

describe('toolbar e paginacao', () => {
    test('toFormToolbarActions e toFormToolbarState', () => {
        const f = () => {};
        const acoes = A.toFormToolbarActions({alternarModo: f, novoRegistro: f, excluir: f, salvarFormularioToolbar: f,
            alternarMenuBotoes: f, configurarAbas: f, naoFuncao: 1});
        expect(Object.keys(acoes).sort()).toEqual(['add', 'config', 'delete', 'save', 'toggleMenu', 'toggleMode']);
        const st = A.toFormToolbarState({aba: {somenteLeitura: true, bloqueiaNovo: true}, temFormulario: true,
            emFormulario: false, temRegistroSelecionado: true, menuAberto: true, semEngrenagem: true,
            estado: {itens: [1, 2, 3], indiceAtual: 2}, botoesAcao: [{id: 1, descricao: 'X'}]});
        expect(dados(st)).toEqual({readOnly: true, hideAdd: true, hideDelete: false, hasForm: true, formMode: false,
            hasRecord: true, total: 3, currentIndex: 2, menuOpen: true, hideConfig: true,
            menuItems: [{id: 1, descricao: 'X', label: 'X'}]});
    });

    test('toPaginationOptions', () => {
        const chamadas = [];
        const o = A.toPaginationOptions({pagina: 2, tamanhoPagina: 50, total: 120, tamanhos: [20, 50],
            onMudarPagina: (p, t) => chamadas.push([p, t])});
        expect(dados(o)).toEqual({page: 2, pageSize: 50, total: 120, pageSizes: [20, 50]});
        o.onPageChange({page: 3, pageSize: 50});
        expect(chamadas).toEqual([[3, 50]]);
    });
});

describe('grade', () => {
    test('toGridColumns: codCampo -> field, html opt-in, ida e volta', () => {
        const fmt = (l) => l.X;
        const antigas = [
            {codCampo: 'NUMOS', label: 'OS', ordem: 1, visivel: true},
            {codCampo: 'STATUS', label: 'Status', ordem: 2, formatar: fmt, editavel: false},
            {codCampo: 'CUSTO', label: 'Custo', ordem: 3, visivel: false, editavel: true, ordenavel: false, larguraPadrao: 90}
        ];
        const cols = A.toGridColumns(antigas, {html: ['STATUS']});
        expect(dados(cols)).toEqual([
            {field: 'NUMOS', label: 'OS', order: 1, visible: true, editable: false},
            {field: 'STATUS', label: 'Status', order: 2, visible: true, editable: false, html: true},
            {field: 'CUSTO', label: 'Custo', order: 3, visible: false, editable: true, sortable: false, defaultWidth: 90}
        ]);
        expect(cols[1].format).toBe(fmt);
        const volta = A.fromGridColumns(cols);
        expect(volta.map((c) => c.codCampo)).toEqual(['NUMOS', 'STATUS', 'CUSTO']);
        expect(volta[1].formatar).toBe(fmt);
        expect(volta[2].visivel).toBe(false);
        const jaNova = {field: 'X', label: 'X'};
        expect(A.toGridColumns([jaNova])[0]).toBe(jaNova);
    });

    test('rowKey e toGridOptions (SEQUENCIA -> getRowKey)', () => {
        expect(A.rowKey('SEQUENCIA')({SEQUENCIA: 5})).toBe(5);
        expect(A.rowKey('SEQUENCIA')(null)).toBeNull();
        const linhas = [{SEQUENCIA: 1}];
        const onSel = () => {};
        const o = A.toGridOptions({colunas: [{codCampo: 'A', label: 'A'}], linhas, vazio: 'Nada',
            chaveArmazenamento: 'os-PECAS', chaveLinha: 'SEQUENCIA', onSelecionarLinha: onSel,
            selecaoMultipla: true, linhasSelecionadasChaves: [1], simples: false, totais: {A: 1}});
        expect(o.rows).toBe(linhas);
        expect(o.emptyText).toBe('Nada');
        expect(o.storageKey).toBe('os-PECAS');
        expect(o.getRowKey({SEQUENCIA: 9})).toBe(9);
        expect(o.onRowSelect).toBe(onSel);
        expect(o.multiSelect).toBe(true);
        expect(o.selectedRowKeys).toEqual([1]);
        expect(o.plain).toBe(false);
        expect(o.totals).toEqual({A: 1});
        expect(o.columns[0].field).toBe('A');
        const fn = (l) => l.NUMOS;
        expect(A.toGridOptions({chaveLinha: fn}).getRowKey).toBe(fn);
    });

    test('GridColumnConfig ida e volta', () => {
        const cfg = A.toColumnConfig({colunas: [{codCampo: 'A', label: 'A', ordem: 1, visivel: true}, {codCampo: 'B', label: 'B', ordem: 2, visivel: false}],
            colunasPadrao: [{codCampo: 'A', label: 'A', ordem: 1}], mostrarSomenteSelecionadas: true});
        expect(cfg).toEqual({columns: [{field: 'A', label: 'A', order: 1, visible: true}, {field: 'B', label: 'B', order: 2, visible: false}],
            defaultColumns: [{field: 'A', label: 'A', order: 1, visible: true}], showOnlySelected: true});
        const salvo = A.fromColumnConfig({columns: [{field: 'A', order: 1, visible: true}, {field: 'B', order: 2, visible: false}], showOnlySelected: false});
        expect(salvo).toEqual({colunas: [{codCampo: 'A', ordem: 1, visivel: true}, {codCampo: 'B', ordem: 2, visivel: false}], mostrarSomenteSelecionadas: false});
        expect(A.fromColumnConfig(cfg).colunas.map((c) => c.codCampo)).toEqual(['A', 'B']);
        expect(A.toColumnConfig({colunas: []}).defaultColumns).toBeUndefined();
    });
});

describe('localStorage', () => {
    let storage;
    beforeEach(() => {
        storage = fakeStorage({
            'mms-vinculos-col-widths-os-PECAS': '{"CODPROD":120}',
            'mms-vinculos-col-widths-mms-os-listagem': '{"NUMOS":80}',
            'dk-data-grid-col-widths-mms-os-listagem': '{"NUMOS":200}',
            'mms.arvoreAtivos.larguraArvore': '380',
            'outra-chave': 'x'
        });
    });
    const PREFIXO = 'mms-vinculos-col-widths-';

    test('migrateGridWidths copia sem sobrescrever e sem apagar a antiga', () => {
        expect(A.migrateGridWidths('os-PECAS', PREFIXO, storage)).toBe(true);
        expect(storage.getItem('dk-data-grid-col-widths-os-PECAS')).toBe('{"CODPROD":120}');
        expect(storage.getItem('mms-vinculos-col-widths-os-PECAS')).toBe('{"CODPROD":120}');
        expect(A.migrateGridWidths('mms-os-listagem', PREFIXO, storage)).toBe(false);
        expect(storage.getItem('dk-data-grid-col-widths-mms-os-listagem')).toBe('{"NUMOS":200}');
        expect(A.migrateGridWidths('inexistente', PREFIXO, storage)).toBe(false);
        expect(A.migrateGridWidths('os-PECAS', '', storage)).toBe(false);
    });

    test('migrateStorageKey usa o localStorage global por padrao', () => {
        vi.stubGlobal('localStorage', storage);
        expect(A.migrateStorageKey('mms.arvoreAtivos.larguraArvore', 'arvore.tree-width')).toBe(true);
        expect(storage.getItem('arvore.tree-width')).toBe('380');
        expect(A.migrateStorageKey('mms.arvoreAtivos.larguraArvore', 'arvore.tree-width')).toBe(false);
    });

    test('migrateLegacyStorage varre tudo uma vez (prefixos de grade e pares de chaves)', () => {
        const opts = {storage, gridPrefixes: [PREFIXO], keys: {'mms.arvoreAtivos.larguraArvore': 'arvore.tree-width'}};
        expect(A.migrateLegacyStorage(opts).sort()).toEqual(['arvore.tree-width', 'dk-data-grid-col-widths-os-PECAS']);
        expect(A.migrateLegacyStorage(opts)).toEqual([]);
        expect(A.migrateLegacyStorage({storage, keys: [{legacy: 'outra-chave', key: 'nova'}]})).toEqual(['nova']);
    });

    test('storage que lanca ou ausente nao quebra', () => {
        const ruim = {getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); }, get length() { throw new Error('x'); }};
        expect(A.migrateGridWidths('a', PREFIXO, ruim)).toBe(false);
        expect(A.migrateLegacyStorage({storage: ruim, gridPrefixes: [PREFIXO]})).toEqual([]);
        vi.stubGlobal('localStorage', undefined);
        expect(A.migrateStorageKey('a', 'b')).toBe(false);
        expect(A.migrateLegacyStorage()).toEqual([]);
    });

    test('createLocalStoreWithLegacy le a chave antiga uma vez, converte e grava no formato novo', async () => {
        storage.setItem('mms-os-colunas', JSON.stringify({colunas: [{codCampo: 'A', ordem: 1, visivel: true}], mostrarSomenteSelecionadas: true}));
        const store = A.createLocalStoreWithLegacy('ordens', {
            grid: {key: 'mms-os-colunas', transform: A.toColumnConfig},
            form: 'layout-antigo'
        }, {storage});
        const grid = await store.get('grid');
        expect(grid).toEqual({columns: [{field: 'A', label: undefined, order: 1, visible: true}], showOnlySelected: true});
        expect(JSON.parse(storage.getItem('dk-ordens:grid')).showOnlySelected).toBe(true);
        expect(storage.getItem('mms-os-colunas')).not.toBeNull();
        expect(await store.get('form')).toBeNull();
        storage.setItem('layout-antigo', '{"tabs":[]}');
        expect(await store.get('form')).toEqual({tabs: []});
        await store.set('form', {tabs: [{id: 'x'}]});
        expect(await store.get('form')).toEqual({tabs: [{id: 'x'}]});
        await store.remove('form');
        expect(storage.getItem('dk-ordens:form')).toBeNull();
        expect(await store.get('linkedTabs')).toBeNull();
    });

    test('createLocalStoreWithLegacy usa as mesmas chaves do createLocalStore do core', async () => {
        const {createLocalStore} = await import('@sk-tecnologia/dev-kit-ui');
        vi.stubGlobal('localStorage', storage);
        await createLocalStore('tela').set('grid', {columns: []});
        expect(await A.createLocalStoreWithLegacy('tela').get('grid')).toEqual({columns: []});
        await A.createLocalStoreWithLegacy('tela').set('form', {tabs: []});
        expect(await createLocalStore('tela').get('form')).toEqual({tabs: []});
    });

    test('createLocalStoreWithLegacy sem storage nao lanca', async () => {
        vi.stubGlobal('localStorage', undefined);
        const store = A.createLocalStoreWithLegacy(null, {grid: 'x'});
        expect(await store.get('grid')).toBeNull();
        await expect(store.set('grid', 1)).resolves.toBeUndefined();
        await expect(store.remove('grid')).resolves.toBeUndefined();
    });
});

describe('filtros', () => {
    test('toFilterSections: tipos, opcoes e pesquisarFn -> search', async () => {
        const secoes = A.toFilterSections([{titulo: 'Geral', campos: [
            {codCampo: 'status', label: 'Status', tipo: 'lista', opcoes: [{valor: 'AB', descricao: 'Aberta'}]},
            {codCampo: 'dtAbertura', label: 'Abertura', tipo: 'periodo', obrigatorio: true},
            {codCampo: 'codMap', label: 'Equip.', tipo: 'pesquisa', pesquisarFn: (t) => Promise.resolve({itens: [{codigo: 1, descricao: t}]})}
        ]}]);
        expect(secoes[0].title).toBe('Geral');
        expect(secoes[0].fields.map((f) => f.type)).toEqual(['list', 'period', 'lookup']);
        expect(secoes[0].fields[0].options).toEqual([{value: 'AB', label: 'Aberta'}]);
        expect(secoes[0].fields[1].required).toBe(true);
        expect(await secoes[0].fields[2].search('abc')).toEqual([{code: 1, description: 'abc'}]);
        expect(A.mapFilterType('period')).toBe('period');
        expect(A.mapFilterType(undefined)).toBe('text');
    });

    test('valores Start/End/Description <-> Inicio/Fim/_DESC (ida e volta)', () => {
        const novos = {dtAberturaStart: '01/11/2026', dtAberturaEnd: '30/11/2026', codMap: '5', codMapDescription: 'Prensa', status: 'AB'};
        const antigos = A.fromFilterValues(novos);
        expect(antigos).toEqual({dtAberturaInicio: '01/11/2026', dtAberturaFim: '30/11/2026', codMap: '5', codMap_DESC: 'Prensa', status: 'AB'});
        expect(A.toFilterValues(antigos)).toEqual(novos);
    });

    test('toFilterPanelOptions entrega chaves antigas no onAplicar', () => {
        const modal = {open() {}, renderData() {}};
        let recebido;
        const o = A.toFilterPanelOptions({pesquisaLookup: modal, secoes: [], valoresIniciais: {dtInicio: 'x'},
            botoesRodape: [{label: 'Novo', icone: 'add-outline', onClick: () => {}}], onAplicar: (v) => { recebido = v; }});
        expect(o.searchModal).toBe(modal);
        expect(o.initialValues).toEqual({dtStart: 'x'});
        expect(o.footerButtons[0].icon).toBe('add-outline');
        o.onApply({dtStart: 'a'});
        expect(recebido).toEqual({dtInicio: 'a'});
        const moderno = A.toFilterPanelOptions({secoes: [], onAplicar: (v) => { recebido = v; }}, {legacyValues: false});
        moderno.onApply({dtStart: 'b'});
        expect(recebido).toEqual({dtStart: 'b'});
    });
});

describe('icones', () => {
    const registro = {iconSvg, registerIcon};

    test('toda a galeria de abas tem glifo na lib depois do registro', () => {
        A.registerIcons(registro);
        expect(A.TAB_ICONS).toHaveLength(20);
        for (const nome of A.TAB_ICONS) {
            expect(iconSvg(nome), nome).toBeTruthy();
        }
    });

    test('registerIcons e idempotente, nao sobrescreve icone da lib e sem registro e no-op', () => {
        A.registerIcons(registro);
        expect(A.registerIcons(registro)).toEqual([]);
        expect(ICONS.box).toBeTruthy();
        expect(ICONS.grid.includes('rect')).toBe(true);
        expect(A.registerIcons()).toEqual([]);
        expect(A.registerIcons({})).toEqual([]);
    });

    test('icones de nivel: catalogo, legado e fallback, todos desenhados pela lib', () => {
        expect(A.LEVEL_ICONS.map((i) => i.code)).toEqual(['factory', 'list', 'cube', 'construct', 'settings']);
        for (const item of A.LEVEL_ICONS) {
            expect(A.mapLevelIcon(item.code)).toBe(item.icon);
            expect(iconSvg(item.icon), item.icon).not.toBe('');
        }
        expect(A.mapLevelIcon('fa-gear')).toBe('level-settings');
        expect(A.mapLevelIcon('cube-outline')).toBe('level-cube');
        expect(A.mapLevelIcon(' map ')).toBe('level-list');
        expect(A.mapLevelIcon(null)).toBe('level-factory');
        expect(A.mapLevelIcon('inexistente')).toBe('level-factory');
        // O SVG original (solido, viewBox do Font Awesome).
        expect(iconSvg('level-factory')).toContain('viewBox="0 0 576 512"');
        expect(iconSvg('level-factory')).toContain('dk-icon--solid');
    });

    test('Ionicons -> lib -> Ionicons e deterministico', () => {
        for (const ion of Object.keys(A.ION_TO_DK)) {
            expect(A.toIonIcon(A.mapIonIcon(ion)), ion).toBe(ion);
        }
        expect(A.mapIonIcon('locate-outline')).toBe('locate');
        expect(A.mapIonIcon('cube-outline')).toBe('box');
        expect(A.mapIonIcon('flash-outline')).toBe('zap');
        expect(A.toIonIcon('zap')).toBe('flash-outline');
        expect(A.mapIonIcon(null)).toBeNull();
        expect(A.toIonIcon(undefined)).toBeUndefined();
    });

    test('com window.DevKitUI carregado: nome desconhecido passa e avisa; os do mapa nao avisam', () => {
        A.registerIcons(registro);
        vi.stubGlobal('DevKitUI', {icons: registro});
        const spy = avisos();
        for (const ion of Object.keys(A.ION_TO_DK)) {
            A.mapIonIcon(ion);
        }
        expect(spy).not.toHaveBeenCalled();
        expect(A.mapIonIcon('rocket-outline')).toBe('rocket-outline');
        expect(textoAvisos(spy).some((a) => a.includes('rocket-outline'))).toBe(true);
        expect(A.toIonIcon('settings')).toBe('settings-outline');
        expect(A.toIonIcon('qualquer')).toBe('qualquer');
    });
});

describe('layout de tela e abas (FieldLayoutEditor/DynamicPanel)', () => {
    const abasTela = [
        {codigo: 'ABA_1700000000000', titulo: 'Extra', ordem: 2, tipoExibicao: 'CARTAO', campos: []},
        {codigo: 'PRINCIPAL', titulo: 'Identificação', ordem: 1, tipoExibicao: 'CARTAO', campos: [
            {nomeCampo: 'DESCRICAO', label: 'Descrição', ordem: 1, visivel: true, grupo: 'Geral', obrigatorio: true,
                protegido: false, tipoValorPadrao: 'NENHUM', valorPadrao: null, largura: 50},
            {nomeCampo: 'SITUACAO', label: 'Situação', ordem: 2, visivel: false, grupo: null, obrigatorio: false,
                protegido: true, tipoValorPadrao: 'FIXO', valorPadrao: 'ATIVO', largura: null}
        ]}
    ];

    test('MTL_TELA* -> tabs (ordem, removable, defaultValue)', () => {
        const {tabs} = A.toLayoutTabs(abasTela);
        expect(tabs.map((t) => [t.id, t.removable])).toEqual([['PRINCIPAL', false], ['ABA_1700000000000', true]]);
        expect(dados(tabs[0].fields[1])).toEqual({field: 'SITUACAO', label: 'Situação', order: 2, visible: false, group: null,
            required: false, readOnly: true, defaultValue: 'ATIVO'});
        expect(tabs[0].fields[0].defaultValue).toBeNull();
        expect(tabs[0].hasFields).toBe(true);
    });

    test('ida e volta MTL_TELA* preserva tipoExibicao/largura e nomeCampo', () => {
        const volta = A.fromLayoutTabs(A.toLayoutTabs(abasTela));
        expect(volta).toEqual([abasTela[1], abasTela[0]].map((a) => ({...a, ativo: true})));
    });

    test('edicao no editor: renomear, ocultar, valor padrao, campo e aba novos (new-tab-* -> ABA_<ts>)', () => {
        const layout = A.toLayoutTabs(abasTela);
        layout.tabs[0].fields[0].label = 'Nome';
        layout.tabs[0].fields[1].defaultValue = null;
        layout.tabs[0].fields.push({field: 'CODMAP', label: 'Código', order: 3, visible: true, group: null, required: false, readOnly: false, defaultValue: 'X'});
        layout.tabs.push({id: 'new-tab-1', title: 'Nova Aba', fields: [], visible: true, isNew: true, order: 3});
        const volta = A.fromLayoutTabs(layout, {now: () => 1800000000000});
        expect(volta[0].campos[0].label).toBe('Nome');
        expect([volta[0].campos[1].tipoValorPadrao, volta[0].campos[1].valorPadrao]).toEqual(['NENHUM', null]);
        expect(volta[0].campos[2]).toEqual({nomeCampo: 'CODMAP', label: 'Código', ordem: 3, visivel: true, grupo: null,
            obrigatorio: false, protegido: false, tipoValorPadrao: 'FIXO', valorPadrao: 'X'});
        expect(volta[2].codigo).toBe('ABA_1800000000002');
        expect(volta[2].ordem).toBe(3);
        expect(A.fromLayoutTabs({tabs: [{id: 'X', title: 'X', fields: [{field: 'F'}]}]}, {fieldKey: 'codCampo'})[0].campos[0].codCampo).toBe('F');
        expect(A.fromLayoutTabs([{id: 'Y', title: 'Y', fields: [{field: 'F'}]}])[0].campos[0].nomeCampo).toBe('F');
    });

    const abasVinculo = [
        {codigo: 'PECAS', titulo: 'Peças', ordem: 1, origem: 'FIXA', somenteLeitura: false, icone: 'cube-outline', ativo: true, temCampos: true,
            campos: [{codCampo: 'CODPROD', label: 'Produto', ordem: 1, visivel: true, grupo: null, obrigatorio: false, protegido: false,
                tipoValorPadrao: 'NENHUM', valorPadrao: null}]},
        {codigo: 'GEN_5', titulo: 'Fotos', ordem: 2, origem: 'GENERICA', somenteLeitura: true, icone: 'attach-outline', ativo: false,
            temCampos: false, tabela: 'TSIANX', campos: []}
    ];

    test('abas de vinculo (perTab): icone Ionicons -> lib e volta, codCampo preservado', () => {
        const layout = A.toLayoutTabs(abasVinculo);
        expect(layout.tabs.map((t) => [t.icon, t.removable, t.visible, t.hasFields]))
            .toEqual([['box', false, true, true], ['paperclip', true, false, false]]);
        expect(A.fromLayoutTabs(layout)).toEqual(abasVinculo);
        layout.tabs[1].icon = 'folder';
        expect(A.fromLayoutTabs(layout)[1].icone).toBe('folder-outline');
        layout.tabs[1].icon = null;
        expect(A.fromLayoutTabs(layout)[1].icone).toBeNull();
        layout.tabs[0].fields.push({field: 'QTD', label: 'Qtd', visible: true});
        expect(A.fromLayoutTabs(layout)[0].campos[1].codCampo).toBe('QTD');
    });

    test('isFixed customizado', () => {
        const {tabs} = A.toLayoutTabs(abasTela, {isFixed: () => true});
        expect(tabs.map((t) => t.removable)).toEqual([false, false]);
        expect(A.isFixedTab({codigo: 'ABA_123'})).toBe(false);
        expect(A.isFixedTab({codigo: 'PRINCIPAL'})).toBe(true);
        expect(A.isFixedTab({codigo: 'ABA_1', origem: 'GENERICA'})).toBe(false);
    });

    test('toFieldLayoutEditorOptions: load/save/searchSources/listSourceFields/onCreateTab', () => {
        let salvo;
        let criado;
        let tabelaPedida;
        const o = A.toFieldLayoutEditorOptions({
            titulo: 'Vínculos', colChavePadrao: 'NUMOS', permiteSemTabela: true,
            carregar: (done) => done(abasVinculo),
            salvar: (abas, ok) => { salvo = abas; ok(); },
            pesquisarTabelas: (termo, done) => done([{codigo: 'TGFPRO', descricao: 'Produtos'}]),
            listarCamposTabela: (tabela, done) => { tabelaPedida = tabela; done([{codigo: 'CODPROD', descricao: 'Produto'}]); },
            criarAba: (d, ok) => { criado = d; ok(); }
        });
        expect(o.fieldScope).toBe('perTab');
        expect(o.defaultKeyField).toBe('NUMOS');
        expect(o.allowCreateWithoutSource).toBe(true);
        expect(o.tabIcons).toHaveLength(20);
        let layout;
        o.load((l) => { layout = l; });
        expect(layout.tabs).toHaveLength(2);
        let okChamado = false;
        o.save(layout, () => { okChamado = true; }, () => {});
        expect(okChamado).toBe(true);
        expect(salvo).toEqual(abasVinculo);
        let fontes;
        o.searchSources('pro', (i) => { fontes = i; });
        expect(fontes).toEqual([{id: 'TGFPRO', label: 'TGFPRO', description: 'Produtos'}]);
        let campos;
        o.listSourceFields(fontes[0], (i) => { campos = i; });
        expect(tabelaPedida).toBe('TGFPRO');
        expect(campos).toEqual([{field: 'CODPROD', label: 'Produto'}]);
        let okCriar = false;
        o.onCreateTab({title: 'Peças extra', icon: 'box', source: fontes[0], keyField: 'NUMOS'}, () => { okCriar = true; }, () => {});
        expect(criado).toEqual({titulo: 'Peças extra', tabela: 'TGFPRO', colChave: 'NUMOS', icone: 'cube-outline'});
        expect(okCriar).toBe(true);
        let erro;
        A.toFieldLayoutEditorOptions({carregar: (d) => d(null, 'falhou')}).load((l, e) => { erro = [l, e]; });
        expect(erro).toEqual([null, 'falhou']);
        expect(A.toFieldLayoutEditorOptions({titulo: 'Tela'}).fieldScope).toBe('shared');
        expect(A.toFieldLayoutEditorOptions({titulo: 'Tela'}).tabIcons).toBeUndefined();
    });

    test('fromCreateTabData sem origem', () => {
        expect(A.fromCreateTabData({title: 'Livre', icon: null, source: null, keyField: null}))
            .toEqual({titulo: 'Livre', tabela: null, colChave: null, icone: null});
    });
});

describe('abas genericas (LazySections)', () => {
    test('toLazySections filtra inativas e ordena; colunas so visiveis', () => {
        const secoes = A.toLazySections([
            {codigo: 'B', titulo: 'B', ordem: 2, tabela: 'TAB_B', icone: 'cash-outline'},
            {codigo: 'A', titulo: 'A', ordem: 1},
            {codigo: 'C', titulo: 'C', ordem: 0, ativo: false}
        ]);
        expect(dados(secoes)).toEqual([
            {id: 'A', title: 'A', subtitle: 'Aba personalizada - sem tabela vinculada ainda', icon: 'table'},
            {id: 'B', title: 'B', subtitle: 'Aba personalizada - TAB_B', icon: 'banknote'}
        ]);
        expect(secoes[1]._source.tabela).toBe('TAB_B');
        expect(A.toLazyColumns([{codCampo: 'Y', label: 'Y', ordem: 2}, {codCampo: 'X', label: 'X', ordem: 1}, {codCampo: 'Z', visivel: false}]))
            .toEqual([{field: 'X', label: 'X', order: 1}, {field: 'Y', label: 'Y', order: 2}]);
    });

    test('textos e icone padrao trocaveis', () => {
        const s = A.toLazySection({codigo: 'A', titulo: 'A', tabela: 'T'}, {texts: {withSource: 'Tabela {source}'}, defaultIcon: 'grid'});
        expect([s.subtitle, s.icon]).toEqual(['Tabela T', 'grid']);
    });
});
