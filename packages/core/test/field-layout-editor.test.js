import {describe, it, expect, vi, beforeEach} from 'vitest';
import {FieldLayoutEditor} from '../src/components/field-layout-editor/field-layout-editor.js';
import {medir} from './helpers.js';

const P = 'dk-field-layout-editor';

function sharedTabs() {
    return [
        {
            id: 'main', title: 'Identificação', removable: false, fields: [
                {field: 'CODE', label: 'Código', order: 1, visible: true, required: true},
                {field: 'NAME', label: 'Nome', order: 2, visible: true},
                {field: 'NOTE', label: 'Observação', order: 3, visible: false}
            ]
        },
        {
            id: 'tech', title: 'Dados técnicos', fields: [
                {field: 'POWER', label: 'Potência', order: 1, visible: true, group: 'Motor'},
                {field: 'VOLT', label: 'Tensão', order: 2, visible: false, readOnly: true}
            ]
        },
        {id: 'extra', title: 'Extra', fields: []}
    ];
}

function perTabTabs() {
    return [
        {
            id: 'parts', title: 'Peças', removable: false, fields: [
                {field: 'PART', label: 'Peça', order: 1, visible: true},
                {field: 'QTY', label: 'Quantidade', order: 2, visible: true},
                {field: 'COST', label: 'Custo', visible: false}
            ]
        },
        {
            id: 'checks', title: 'Checklists', fields: [
                {field: 'ITEM', label: 'Item', order: 1, visible: true},
                {field: 'DONE', label: 'Feito', visible: false}
            ]
        },
        {id: 'schedule', title: 'Programação', hasFields: false}
    ];
}

function abrir(extra) {
    const editor = new FieldLayoutEditor();
    editor.open({
        subtitle: 'Equipamento',
        load: (done) => done(sharedTabs()),
        save: () => {},
        ...extra
    });
    return editor;
}

const root = () => document.querySelector('.' + P);
const q = (sel) => root().querySelector(sel);
const qa = (sel) => [...root().querySelectorAll(sel)];
const acao = (nome) => q('[data-action="' + nome + '"]');
const abas = () => qa('.' + P + '-tab').map((el) => el.querySelector('.' + P + '-tab-title').textContent);
const abaAtiva = () => q('.' + P + '-tab--active').getAttribute('data-tab');
const aba = (id) => q('.' + P + '-tab[data-tab="' + id + '"]');
const chips = () => qa('[data-region="canvas"] [data-drop="field"]').map((el) => el.getAttribute('data-field'));
const chip = (field) => q('[data-region="canvas"] [data-field="' + field + '"]');
const disponiveis = () => qa('[data-region="available"] [data-action="pick-field"]').map((el) => el.getAttribute('data-field'));
const card = (field) => q('[data-region="available"] [data-field="' + field + '"]');
const painel = () => q('[data-region="panel"]');
const prop = (nome) => painel().querySelector('[data-prop="' + nome + '"]');
const dialogo = () => q('[data-region="dialog"]');

/** dataTransfer que o jsdom nao fornece nos eventos de drag. */
function arrastar(origem, destino, extras) {
    const store = {};
    const dt = {
        setData: (k, v) => { store[k] = v; },
        getData: (k) => store[k] || '',
        effectAllowed: '',
        dropEffect: ''
    };
    const ev = (tipo) => {
        const e = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
        Object.defineProperty(e, 'dataTransfer', {value: dt});
        return e;
    };
    origem.dispatchEvent(ev('dragstart'));
    const over = ev('dragover');
    destino.dispatchEvent(over);
    const drop = ev('drop');
    destino.dispatchEvent(drop);
    origem.dispatchEvent(ev('dragend'));
    return {over, drop};
}

function digitar(el, valor) {
    el.value = valor;
    el.dispatchEvent(new Event('input', {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
}

function tecla(el, key) {
    el.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}));
}

function salvar(editor) {
    return editor.getLayout().tabs;
}

beforeEach(() => {
    document.body.innerHTML = '';
});

describe('FieldLayoutEditor - ciclo de vida', () => {
    it('abre no body com título, subtítulo e a primeira aba ativa', () => {
        const editor = abrir();
        expect(editor.isOpen()).toBe(true);
        expect(root().parentElement).toBe(document.body);
        expect(q('h2').textContent).toBe('Configuração da Tela');
        expect(q('.' + P + '-subtitle').textContent).toBe('Equipamento');
        expect(abas()).toEqual(['Identificação', 'Dados técnicos', 'Extra']);
        expect(abaAtiva()).toBe('main');
        expect(chips()).toEqual(['CODE', 'NAME']);
    });

    it('aceita title e textos próprios', () => {
        abrir({title: 'Layout do cadastro', texts: {save: 'Gravar'}});
        expect(q('h2').textContent).toBe('Layout do cadastro');
        expect(acao('save').textContent).toBe('Gravar');
    });

    it('mostra "carregando" até o load responder e aceita {tabs}', () => {
        let responder;
        abrir({load: (done) => { responder = done; }});
        expect(q('[data-region="canvas"]').textContent).toContain('Carregando');
        expect(acao('save').disabled).toBe(true);

        responder({tabs: sharedTabs()});
        expect(chips()).toEqual(['CODE', 'NAME']);
        expect(acao('save').disabled).toBe(false);
    });

    it('erro no load aparece no corpo e bloqueia salvar', () => {
        abrir({load: (done) => done(null, 'Sem permissão')});
        expect(q('.' + P + '-state--error').textContent).toBe('Sem permissão');
        expect(acao('save').disabled).toBe(true);
    });

    it('regressão: load que devolve Promise', async () => {
        abrir({load: () => Promise.resolve({tabs: sharedTabs()})});
        expect(q('[data-region="canvas"]').textContent).toContain('Carregando');
        await Promise.resolve();
        await Promise.resolve();
        expect(chips()).toEqual(['CODE', 'NAME']);
    });

    it('regressão: load com Promise rejeitada mostra o erro', async () => {
        const primeiro = abrir({load: () => Promise.reject(new Error('Offline'))});
        await Promise.resolve();
        await Promise.resolve();
        expect(q('.' + P + '-state--error').textContent).toBe('Offline');
        primeiro.destroy();

        abrir({load: () => Promise.reject()});
        await Promise.resolve();
        await Promise.resolve();
        expect(q('.' + P + '-state--error').textContent).toBe('Falha ao carregar a configuração.');
    });

    it('load async que responde por done (Promise resolve undefined) não zera as abas', async () => {
        let responder;
        abrir({load: async (done) => { responder = done; }});
        await Promise.resolve();
        await Promise.resolve();
        expect(q('[data-region="canvas"]').textContent).toContain('Carregando');
        responder(sharedTabs());
        expect(chips()).toEqual(['CODE', 'NAME']);
    });

    it('sem load explica o problema', () => {
        abrir({load: undefined});
        expect(q('.' + P + '-state--error').textContent).toContain('Nenhuma função de carregamento');
    });

    it('cancel e voltar fecham e chamam onClose', () => {
        const onClose = vi.fn();
        const editor = abrir({onClose});
        acao('cancel').click();
        expect(editor.isOpen()).toBe(false);
        expect(root()).toBe(null);
        expect(onClose).toHaveBeenCalledTimes(1);

        abrir({onClose});
        acao('close').click();
        expect(onClose).toHaveBeenCalledTimes(2);
    });

    it('reabrir não duplica overlay nem dispara onClose; destroy limpa', () => {
        const onClose = vi.fn();
        const editor = abrir({onClose});
        editor.open({load: (done) => done(sharedTabs()), onClose});
        expect(document.querySelectorAll('.' + P).length).toBe(1);
        expect(onClose).not.toHaveBeenCalled();

        editor.destroy();
        expect(editor.isOpen()).toBe(false);
        expect(onClose).toHaveBeenCalledTimes(1);
        editor.close();
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('load que responde depois de fechar é ignorado', () => {
        let responder;
        const editor = abrir({load: (done) => { responder = done; }});
        editor.close();
        expect(() => responder(sharedTabs())).not.toThrow();
        expect(root()).toBe(null);
    });

    it('escapa títulos e labels vindos do host', () => {
        abrir({
            subtitle: '<img src=x onerror=alert(1)>',
            load: (done) => done([{id: 'a"b', title: '<b>x</b>', fields: [{field: 'F"1', label: '<i>y</i>', visible: true}]}])
        });
        expect(root().querySelector('img')).toBe(null);
        expect(root().querySelector('b')).toBe(null);
        expect(root().querySelector('i')).toBe(null);
        expect(chips()).toEqual(['F"1']);
        expect(abaAtiva()).toBe('a"b');
        expect(q('.' + P + '-tab').textContent).toContain('<b>x</b>');
    });
});

describe('FieldLayoutEditor - fieldScope shared', () => {
    it('painel lateral reúne os ocultos de TODAS as abas, com o nome da aba', () => {
        abrir();
        expect(disponiveis()).toEqual(['NOTE', 'VOLT']);
        expect(card('VOLT').textContent).toContain('Dados técnicos');
        expect(card('VOLT').classList.contains(P + '-chip--readonly')).toBe(true);
        expect(chip('CODE').querySelector('.' + P + '-chip').classList.contains(P + '-chip--required')).toBe(true);
    });

    it('busca filtra sem acento e sem caixa', () => {
        abrir();
        digitar(q('[data-role="search"]'), 'tensao');
        expect(disponiveis()).toEqual(['VOLT']);
        digitar(q('[data-role="search"]'), '');
        expect(disponiveis()).toEqual(['NOTE', 'VOLT']);
    });

    it('marcar e enviar traz o campo de outra aba para a aba ativa, no fim', () => {
        const editor = abrir();
        expect(acao('show-picked').disabled).toBe(true);
        card('VOLT').click();
        expect(card('VOLT').getAttribute('aria-pressed')).toBe('true');
        card('NOTE').click();
        card('NOTE').click();
        expect(acao('show-picked').disabled).toBe(false);

        acao('show-picked').click();

        expect(chips()).toEqual(['CODE', 'NAME', 'VOLT']);
        expect(disponiveis()).toEqual(['NOTE']);
        const [main, tech] = salvar(editor);
        expect(main.fields.find((f) => f.field === 'VOLT')).toMatchObject({visible: true, order: 3, readOnly: true});
        expect(tech.fields.map((f) => f.field)).toEqual(['POWER']);
    });

    it('duplo clique no cartão mostra o campo na aba ativa', () => {
        abrir();
        card('NOTE').dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
        expect(chips()).toEqual(['CODE', 'NAME', 'NOTE']);
    });

    it('ações do chip: antes/depois reordena entre visíveis e ocultar devolve ao painel', () => {
        const editor = abrir();
        chip('NAME').querySelector('[data-action="field-before"]').click();
        expect(chips()).toEqual(['NAME', 'CODE']);
        chip('NAME').querySelector('[data-action="field-before"]').click();
        expect(chips()).toEqual(['NAME', 'CODE']);
        chip('NAME').querySelector('[data-action="field-after"]').click();
        expect(chips()).toEqual(['CODE', 'NAME']);

        chip('CODE').querySelector('[data-action="field-hide"]').click();
        expect(chips()).toEqual(['NAME']);
        expect(disponiveis()).toContain('CODE');
        const main = salvar(editor)[0];
        expect(main.fields.find((f) => f.field === 'NAME').order).toBe(1);
        expect(main.fields.find((f) => f.field === 'CODE').visible).toBe(false);
    });

    it('arrastar cartão para OUTRA aba torna visível lá, sem abrir a aba', () => {
        const editor = abrir();
        const {over, drop} = arrastar(card('NOTE'), aba('tech'));
        expect(over.defaultPrevented).toBe(true);
        expect(drop.defaultPrevented).toBe(true);
        expect(abaAtiva()).toBe('main');
        const tech = salvar(editor)[1];
        expect(tech.fields.find((f) => f.field === 'NOTE')).toMatchObject({visible: true, order: 2});
        expect(salvar(editor)[0].fields.some((f) => f.field === 'NOTE')).toBe(false);
    });

    it('arrastar chip visível para outra aba muda o campo de aba', () => {
        const editor = abrir();
        arrastar(chip('NAME'), aba('extra'));
        expect(chips()).toEqual(['CODE']);
        aba('extra').click();
        expect(chips()).toEqual(['NAME']);
        expect(salvar(editor)[2].fields[0]).toMatchObject({field: 'NAME', visible: true, order: 1});
    });

    it('arrastar para a área da aba ativa mostra o campo', () => {
        abrir();
        arrastar(card('VOLT'), q('[data-region="canvas"]'));
        expect(chips()).toEqual(['CODE', 'NAME', 'VOLT']);
    });

    it('arrastar chip para o painel lateral oculta o campo', () => {
        abrir();
        arrastar(chip('CODE'), q('[data-region="available"]'));
        expect(chips()).toEqual(['NAME']);
        expect(disponiveis()).toEqual(['CODE', 'NOTE', 'VOLT']);
    });

    it('soltar o chip sobre ele mesmo, ou cartão oculto no painel, é recusado', () => {
        abrir();
        const {over} = arrastar(chip('CODE'), chip('CODE'));
        expect(over.defaultPrevented).toBe(false);
        const r = arrastar(card('NOTE'), q('[data-region="available"]'));
        expect(r.over.defaultPrevented).toBe(false);
    });

    it('soltar sobre outro chip reordena antes/depois conforme o lado', () => {
        abrir();
        medir(chip('CODE'), {left: 0, width: 100, height: 40});
        arrastar(chip('NAME'), chip('CODE'), {clientX: 10});
        expect(chips()).toEqual(['NAME', 'CODE']);

        medir(chip('NAME'), {left: 0, width: 100, height: 40});
        arrastar(chip('CODE'), chip('NAME'), {clientX: 10});
        expect(chips()).toEqual(['CODE', 'NAME']);

        medir(chip('CODE'), {left: 0, width: 100, height: 40});
        arrastar(card('VOLT'), chip('CODE'), {clientX: 90});
        expect(chips()).toEqual(['CODE', 'VOLT', 'NAME']);
    });

    it('indicador de antes/depois aparece no dragover e some no dragend', () => {
        abrir();
        medir(chip('CODE'), {left: 0, width: 100, height: 40});
        const dt = {setData() {}, getData: () => '', effectAllowed: '', dropEffect: ''};
        const ev = (tipo, extra) => {
            const e = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extra});
            Object.defineProperty(e, 'dataTransfer', {value: dt});
            return e;
        };
        chip('NAME').dispatchEvent(ev('dragstart'));
        expect(chip('NAME').classList.contains(P + '-dragging')).toBe(true);
        chip('CODE').dispatchEvent(ev('dragover', {clientX: 5}));
        expect(chip('CODE').classList.contains(P + '-drop-before')).toBe(true);
        chip('NAME').dispatchEvent(ev('dragend'));
        expect(chip('CODE').classList.contains(P + '-drop-before')).toBe(false);
        expect(chip('NAME').classList.contains(P + '-dragging')).toBe(false);
    });

    it('arrastar aba sobre aba reordena as abas', () => {
        const editor = abrir();
        medir(aba('main'), {left: 0, width: 100, height: 40});
        arrastar(aba('extra'), aba('main'), {clientX: 10});
        expect(abas()).toEqual(['Extra', 'Identificação', 'Dados técnicos']);
        expect(salvar(editor).map((t) => [t.id, t.order])).toEqual([['extra', 1], ['main', 2], ['tech', 3]]);
    });

    it('navegar e mover a aba ativa pelos botões', () => {
        abrir();
        expect(acao('prev-tab').disabled).toBe(true);
        acao('next-tab').click();
        expect(abaAtiva()).toBe('tech');
        expect(chips()).toEqual(['POWER']);
        expect(q('.' + P + '-group-title').textContent).toBe('Motor');

        acao('move-tab-right').click();
        expect(abas()).toEqual(['Identificação', 'Extra', 'Dados técnicos']);
        expect(acao('move-tab-right').disabled).toBe(true);
        acao('move-tab-left').click();
        acao('move-tab-left').click();
        expect(abas()).toEqual(['Dados técnicos', 'Identificação', 'Extra']);
        acao('prev-tab').click();
        expect(abaAtiva()).toBe('tech');
    });

    it('allowReorderTabs: false esconde os botões e ignora arrasto de aba', () => {
        abrir({allowReorderTabs: false});
        expect(acao('move-tab-left')).toBe(null);
        expect(aba('main').getAttribute('draggable')).toBe(null);
    });

    it('painel de propriedades edita nome, agrupamento, obrigatório, protegido e valor padrão', () => {
        const editor = abrir();
        expect(painel().hidden).toBe(true);
        chip('NAME').querySelector('[data-action="select-field"]').click();
        expect(painel().hidden).toBe(false);
        expect(chip('NAME').classList.contains(P + '-chip-wrap--selected')).toBe(true);

        digitar(prop('label'), 'Nome completo');
        expect(chip('NAME').textContent).toContain('Nome completo');
        digitar(prop('group'), '  Geral ');
        expect(q('.' + P + '-group-title').textContent).toBe('Geral');

        prop('required').checked = true;
        prop('required').dispatchEvent(new Event('change', {bubbles: true}));
        expect(chip('NAME').querySelector('.' + P + '-chip').classList.contains(P + '-chip--required')).toBe(true);
        prop('readOnly').checked = true;
        prop('readOnly').dispatchEvent(new Event('change', {bubbles: true}));
        expect(chip('NAME').querySelector('.' + P + '-chip').classList.contains(P + '-chip--readonly')).toBe(true);

        const linha = painel().querySelector('[data-role="default-value-row"]');
        expect(linha.hidden).toBe(true);
        prop('defaultValueMode').value = 'fixed';
        prop('defaultValueMode').dispatchEvent(new Event('change', {bubbles: true}));
        expect(linha.hidden).toBe(false);
        // grava a cada tecla, sem precisar de blur antes de salvar
        prop('defaultValue').value = 'ABC';
        prop('defaultValue').dispatchEvent(new Event('input', {bubbles: true}));

        expect(salvar(editor)[0].fields.find((f) => f.field === 'NAME')).toMatchObject({
            label: 'Nome completo', group: 'Geral', required: true, readOnly: true, defaultValue: 'ABC'
        });

        prop('defaultValueMode').value = 'none';
        prop('defaultValueMode').dispatchEvent(new Event('change', {bubbles: true}));
        expect(linha.hidden).toBe(true);
        expect(salvar(editor)[0].fields.find((f) => f.field === 'NAME').defaultValue).toBe(null);
    });

    it('valor fixo vazio sai como null', () => {
        const editor = abrir();
        chip('NAME').querySelector('[data-action="select-field"]').click();
        prop('defaultValueMode').value = 'fixed';
        prop('defaultValueMode').dispatchEvent(new Event('change', {bubbles: true}));
        expect(salvar(editor)[0].fields.find((f) => f.field === 'NAME').defaultValue).toBe(null);
    });

    it('seletor "Aba" muda o campo de aba e fecha o painel', () => {
        const editor = abrir();
        chip('CODE').querySelector('[data-action="select-field"]').click();
        expect([...prop('tab').options].map((o) => o.value)).toEqual(['main', 'tech', 'extra']);
        prop('tab').value = 'tech';
        prop('tab').dispatchEvent(new Event('change', {bubbles: true}));
        expect(chips()).toEqual(['NAME']);
        expect(painel().hidden).toBe(true);
        expect(salvar(editor)[1].fields.find((f) => f.field === 'CODE')).toMatchObject({visible: true, order: 2});
    });

    it('clicar de novo no chip, fechar painel, ou ocultar o campo esconde o painel', () => {
        abrir();
        const sel = () => chip('NAME').querySelector('[data-action="select-field"]');
        sel().click();
        sel().click();
        expect(painel().hidden).toBe(true);
        sel().click();
        acao('close-panel').click();
        expect(painel().hidden).toBe(true);
        sel().click();
        chip('NAME').querySelector('[data-action="field-hide"]').click();
        expect(painel().hidden).toBe(true);
    });

    it('properties restringe o painel e aceita propriedades do host', () => {
        const editor = abrir({
            properties: ['label', {key: 'width', label: 'Largura', type: 'select', options: [{value: '50'}, {value: '100', label: 'Inteira'}]},
                {key: 'hint', label: 'Dica'}, {key: 'bold', type: 'checkbox', label: 'Negrito'}]
        });
        chip('NAME').querySelector('[data-action="select-field"]').click();
        expect(prop('group')).toBe(null);
        expect(prop('tab')).toBe(null);
        expect(prop('required')).toBe(null);
        prop('width').value = '100';
        prop('width').dispatchEvent(new Event('change', {bubbles: true}));
        digitar(prop('hint'), 'Nome do cliente');
        prop('bold').checked = true;
        prop('bold').dispatchEvent(new Event('change', {bubbles: true}));
        expect(salvar(editor)[0].fields.find((f) => f.field === 'NAME')).toMatchObject({
            width: '100', hint: 'Nome do cliente', bold: true
        });
    });

    it('aba não removível não é excluída e explica o motivo', () => {
        const editor = abrir();
        expect(acao('remove-tab').getAttribute('aria-disabled')).toBe('true');
        acao('remove-tab').click();
        expect(abas().length).toBe(3);
        expect(q('[data-region="error"]').textContent).toContain('"Identificação" não pode ser excluída');
        expect(salvar(editor).length).toBe(3);
    });

    it('excluir aba devolve os campos dela ao painel (ocultos na primeira aba restante)', () => {
        const editor = abrir();
        aba('tech').click();
        acao('remove-tab').click();
        acao('dialog-next').click();
        expect(abas()).toEqual(['Identificação', 'Extra']);
        expect(abaAtiva()).toBe('main');
        expect(disponiveis()).toEqual(['NOTE', 'POWER', 'VOLT']);
        const main = salvar(editor)[0];
        expect(main.fields.find((f) => f.field === 'POWER').visible).toBe(false);
    });

    it('regressão: excluir aba pede confirmação; cancelar/Escape mantêm a aba', () => {
        const editor = abrir({texts: {removeTabConfirm: 'Apagar "{title}"?', removeTabConfirmOk: 'Apagar'}});
        aba('tech').click();
        acao('remove-tab').click();

        expect(dialogo().hidden).toBe(false);
        expect(dialogo().textContent).toContain('Apagar "Dados técnicos"?');
        expect(dialogo().textContent).toContain('Campos disponíveis');
        expect(acao('dialog-next').textContent).toBe('Apagar');
        expect(abas().length).toBe(3);

        acao('dialog-cancel').click();
        expect(abas().length).toBe(3);

        acao('remove-tab').click();
        tecla(acao('dialog-next'), 'Escape');
        expect(dialogo().hidden).toBe(true);
        expect(editor.isOpen()).toBe(true);
        expect(abas().length).toBe(3);
    });

    it('Escape sem diálogo aberto não fecha o editor', () => {
        const onClose = vi.fn();
        const editor = abrir({onClose});
        tecla(q('[data-role="search"]'), 'Escape');
        expect(editor.isOpen()).toBe(true);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('não exclui a última aba', () => {
        abrir({load: (done) => done([{id: 'only', title: 'Única', fields: []}])});
        acao('remove-tab').click();
        expect(abas()).toEqual(['Única']);
        expect(q('[data-region="error"]').textContent).toContain('pelo menos uma aba');
    });

    it('"+" sem onCreateTab cria uma aba local vazia após pedir o título', () => {
        const editor = abrir();
        acao('add-tab').click();
        expect(dialogo().hidden).toBe(false);
        const input = dialogo().querySelector('[data-role="dialog-title"]');
        expect(document.activeElement).toBe(input);

        acao('dialog-next').click();
        expect(dialogo().hidden).toBe(false);

        input.value = 'Anexos';
        input.dispatchEvent(new Event('input', {bubbles: true}));
        tecla(input, 'Enter');

        expect(dialogo().hidden).toBe(true);
        expect(abas()).toEqual(['Identificação', 'Dados técnicos', 'Extra', 'Anexos']);
        const nova = salvar(editor)[3];
        expect(nova).toMatchObject({title: 'Anexos', isNew: true, removable: true, fields: [], order: 4});
        expect(abaAtiva()).toBe(nova.id);
    });

    it('cancelar / Escape / clique fora fecham o diálogo sem criar', () => {
        abrir();
        acao('add-tab').click();
        acao('dialog-cancel').click();
        expect(dialogo().hidden).toBe(true);
        acao('add-tab').click();
        tecla(dialogo().querySelector('input'), 'Escape');
        expect(dialogo().hidden).toBe(true);
        acao('add-tab').click();
        dialogo().click();
        expect(dialogo().hidden).toBe(true);
        expect(abas().length).toBe(3);
    });

    it('allowAddTab: false some com o "+"', () => {
        abrir({allowAddTab: false});
        expect(acao('add-tab')).toBe(null);
    });

    it('duplo clique na aba renomeia', () => {
        const editor = abrir();
        aba('tech').querySelector('.' + P + '-tab-title').dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
        const input = dialogo().querySelector('[data-role="dialog-title"]');
        expect(input.value).toBe('Dados técnicos');
        expect(acao('dialog-next').textContent).toBe('Salvar');
        input.value = 'Técnico';
        acao('dialog-next').click();
        expect(abas()[1]).toBe('Técnico');
        expect(salvar(editor)[1].title).toBe('Técnico');
    });

    it('allowRenameTab: false ignora o duplo clique', () => {
        abrir({allowRenameTab: false});
        aba('tech').dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
        expect(dialogo().hidden).toBe(true);
    });

    it('sem tabProperties não há barra de aba no modo shared', () => {
        abrir();
        expect(q('.' + P + '-tab-bar')).toBe(null);
    });
});

describe('FieldLayoutEditor - salvar', () => {
    it('entrega o layout final e fecha no ok', () => {
        const onClose = vi.fn();
        const save = vi.fn((layout, ok) => ok());
        const editor = abrir({save, onClose});
        chip('CODE').querySelector('[data-action="field-hide"]').click();

        acao('save').click();

        expect(save).toHaveBeenCalledTimes(1);
        const layout = save.mock.calls[0][0];
        expect(layout.tabs.map((t) => t.id)).toEqual(['main', 'tech', 'extra']);
        expect(layout.tabs[0]).toMatchObject({id: 'main', title: 'Identificação', order: 1, removable: false, visible: true});
        // visiveis em ordem, depois os ocultos
        expect(layout.tabs[0].fields.map((f) => [f.field, f.visible, f.order])).toEqual([
            ['NAME', true, 1], ['CODE', false, 1], ['NOTE', false, 3]
        ]);
        expect(layout.tabs[0].fields[1]).toMatchObject({required: true, readOnly: false, group: null, defaultValue: null});
        expect(editor.isOpen()).toBe(false);
        expect(onClose).toHaveBeenCalled();
    });

    it('preserva propriedades extras do host em abas e campos', () => {
        const save = vi.fn();
        abrir({
            save,
            load: (done) => done([{id: 1, title: 'A', source: 'X', fields: [{field: 'F', width: 50, visible: true}]}])
        });
        acao('save').click();
        expect(save.mock.calls[0][0].tabs[0]).toMatchObject({id: '1', source: 'X'});
        expect(save.mock.calls[0][0].tabs[0].fields[0]).toMatchObject({field: 'F', width: 50});
    });

    it('enquanto salva trava o botão; falha mostra erro, chama onError e reabilita', () => {
        let falhar;
        const onError = vi.fn();
        const save = vi.fn((layout, ok, fail) => { falhar = fail; });
        const editor = abrir({save, onError});
        acao('save').click();
        expect(acao('save').disabled).toBe(true);
        expect(acao('save').textContent).toBe('Salvando...');
        acao('save').click();
        expect(save).toHaveBeenCalledTimes(1);

        falhar('Timeout');

        expect(editor.isOpen()).toBe(true);
        expect(acao('save').disabled).toBe(false);
        expect(acao('save').textContent).toBe('Salvar');
        expect(q('[data-region="error"]').textContent).toBe('Timeout');
        expect(onError).toHaveBeenCalledWith('Timeout');
    });

    it('regressão: save que devolve Promise resolvida fecha', async () => {
        const onClose = vi.fn();
        const editor = abrir({save: () => Promise.resolve(), onClose});
        acao('save').click();
        await Promise.resolve();
        await Promise.resolve();
        expect(editor.isOpen()).toBe(false);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('regressão: save que devolve Promise rejeitada mostra o erro', async () => {
        const onError = vi.fn();
        const editor = abrir({save: () => Promise.reject(new Error('Sem rede')), onError});
        acao('save').click();
        await Promise.resolve();
        await Promise.resolve();
        expect(editor.isOpen()).toBe(true);
        expect(q('[data-region="error"]').textContent).toBe('Sem rede');
        expect(onError).toHaveBeenCalledWith('Sem rede');
        expect(acao('save').disabled).toBe(false);
    });

    it('save por callback E Promise: só a primeira resposta vale', async () => {
        const onError = vi.fn();
        const editor = abrir({save: (l, ok) => { ok(); return Promise.reject(new Error('x')); }, onError});
        acao('save').click();
        await Promise.resolve();
        await Promise.resolve();
        expect(editor.isOpen()).toBe(false);
        expect(onError).not.toHaveBeenCalled();
    });

    it('falha sem mensagem usa o texto padrão', () => {
        abrir({save: (l, ok, fail) => fail()});
        acao('save').click();
        expect(q('[data-region="error"]').textContent).toBe('Falha ao salvar a configuração.');
    });
});

describe('FieldLayoutEditor - fieldScope mixed', () => {
    function mixedTabs() {
        const form = sharedTabs().slice(0, 2).map((t) => ({...t, sharedFields: true}));
        return form.concat(perTabTabs().slice(0, 2));
    }
    function abrirMixed(extra) {
        return abrir({fieldScope: 'mixed', load: (done) => done(mixedTabs()), ...extra});
    }

    it('seções (sharedFields) dividem os ocultos; abas de vínculo só os próprios', () => {
        abrirMixed();
        expect(root().getAttribute('data-scope')).toBe('mixed');
        expect(abas()).toEqual(['Identificação', 'Dados técnicos', 'Peças', 'Checklists']);
        expect(disponiveis()).toEqual(['NOTE', 'VOLT']);
        aba('parts').click();
        expect(disponiveis()).toEqual(['COST']);
    });

    it('campo troca de seção, mas não vai para uma aba de vínculo (nem vem dela)', () => {
        const editor = abrirMixed();
        let r = arrastar(chip('NAME'), aba('tech'));
        expect(r.drop.defaultPrevented).toBe(true);
        r = arrastar(chip('CODE'), aba('parts'));
        expect(r.drop.defaultPrevented).toBe(false);
        aba('parts').click();
        r = arrastar(chip('PART'), aba('main'));
        expect(r.drop.defaultPrevented).toBe(false);
        const salvo = salvar(editor);
        expect(salvo[0].fields.map((f) => f.field)).toEqual(['CODE', 'NOTE']);
        expect(salvo[1].fields.map((f) => f.field)).toContain('NAME');
        expect(salvo[2].fields.map((f) => f.field)).toEqual(['PART', 'QTY', 'COST']);
        expect(salvo[0].sharedFields).toBe(true);
    });

    it('"Aba" nas propriedades só lista as seções, e só aparece para campo de seção', () => {
        abrirMixed();
        chip('NAME').querySelector('[data-action="select-field"]').click();
        expect([...prop('tab').options].map((o) => o.value)).toEqual(['main', 'tech']);
        aba('parts').click();
        chip('PART').querySelector('[data-action="select-field"]').click();
        expect(prop('tab')).toBe(null);
    });

    it('a última seção não pode ser excluída (os campos iriam junto)', () => {
        const editor = abrir({fieldScope: 'mixed', load: (done) => done([{...sharedTabs()[1], sharedFields: true}].concat(perTabTabs().slice(0, 1)))});
        acao('remove-tab').click();
        if (dialogo() && dialogo().querySelector('[data-action="dialog-next"]')) {
            acao('dialog-next').click();
        }
        expect(abas()).toEqual(['Dados técnicos', 'Peças']);
        expect(salvar(editor)[0].fields.map((f) => f.field)).toEqual(['POWER', 'VOLT']);
    });
});

describe('FieldLayoutEditor - fieldScope perTab', () => {
    function abrirPerTab(extra) {
        return abrir({fieldScope: 'perTab', load: (done) => done(perTabTabs()), ...extra});
    }

    it('painel lateral mostra só os ocultos da aba ativa, sem o nome da aba', () => {
        abrirPerTab();
        expect(root().getAttribute('data-scope')).toBe('perTab');
        expect(disponiveis()).toEqual(['COST']);
        expect(card('COST').querySelector('.' + P + '-chip-meta')).toBe(null);
        aba('checks').click();
        expect(disponiveis()).toEqual(['DONE']);
        expect(chips()).toEqual(['ITEM']);
    });

    it('não move campo entre abas: soltar em outra aba é recusado', () => {
        const editor = abrirPerTab();
        const {over, drop} = arrastar(chip('PART'), aba('checks'));
        expect(over.defaultPrevented).toBe(false);
        expect(drop.defaultPrevented).toBe(false);
        expect(salvar(editor)[1].fields.map((f) => f.field)).toEqual(['ITEM', 'DONE']);
    });

    it('arrastar do painel para a área ou sobre um chip mostra e reordena na própria aba', () => {
        const editor = abrirPerTab();
        medir(chip('PART'), {left: 0, width: 100, height: 40});
        arrastar(card('COST'), chip('PART'), {clientX: 10});
        expect(chips()).toEqual(['COST', 'PART', 'QTY']);
        arrastar(chip('QTY'), q('[data-region="available"]'));
        expect(chips()).toEqual(['COST', 'PART']);
        arrastar(card('QTY'), q('[data-region="canvas"]'));
        expect(chips()).toEqual(['COST', 'PART', 'QTY']);
        expect(salvar(editor)[0].fields.map((f) => f.order)).toEqual([1, 2, 3]);
    });

    it('o painel de propriedades não oferece "Aba"', () => {
        abrirPerTab();
        chip('PART').querySelector('[data-action="select-field"]').click();
        expect(prop('label')).not.toBe(null);
        expect(prop('tab')).toBe(null);
    });

    it('excluir aba leva os campos junto', () => {
        const editor = abrirPerTab();
        aba('checks').click();
        acao('remove-tab').click();
        expect(dialogo().textContent).toContain('serão descartados');
        acao('dialog-next').click();
        expect(abas()).toEqual(['Peças', 'Programação']);
        expect(salvar(editor)[0].fields.map((f) => f.field)).toEqual(['PART', 'QTY', 'COST']);
    });

    it('aba sem campos (hasFields: false) mostra só a barra e o aviso', () => {
        abrirPerTab();
        aba('schedule').click();
        expect(chips()).toEqual([]);
        expect(q('[data-region="canvas"]').textContent).toContain('não tem campos configuráveis');
        expect(q('[data-region="available"]').textContent).toContain('não tem campos configuráveis');
        expect(acao('show-picked').disabled).toBe(true);
    });

    it('barra da aba: ocultar/mostrar a aba inteira', () => {
        const editor = abrirPerTab();
        expect(q('.' + P + '-tab-bar').textContent).toContain('Peças');
        acao('toggle-tab-visible').click();
        expect(aba('parts').classList.contains(P + '-tab--hidden')).toBe(true);
        expect(aba('parts').textContent).toContain('(oculta)');
        expect(acao('toggle-tab-visible').textContent).toBe('Mostrar aba');
        expect(salvar(editor)[0].visible).toBe(false);
        acao('toggle-tab-visible').click();
        expect(salvar(editor)[0].visible).toBe(true);
    });

    it('galeria de ícones só com tabIcons; escolher grava tab.icon', () => {
        const editor = abrirPerTab({tabIcons: ['settings', 'calendar', 'nao-existe']});
        expect(q('[data-action="set-tab-icon"]')).toBe(null);
        acao('toggle-icon-picker').click();
        const opcoes = qa('[data-action="set-tab-icon"]');
        expect(opcoes.map((b) => b.getAttribute('data-icon'))).toEqual(['settings', 'calendar']);
        opcoes[1].click();
        expect(q('[data-action="set-tab-icon"]')).toBe(null);
        expect(salvar(editor)[0].icon).toBe('calendar');
        expect(aba('parts').querySelector('svg')).not.toBe(null);
    });

    it('sem tabIcons a barra não oferece ícone', () => {
        abrirPerTab();
        expect(acao('toggle-icon-picker')).toBe(null);
    });

    it('sem onCreateTab o "+" some', () => {
        abrirPerTab();
        expect(acao('add-tab')).toBe(null);
    });

    it('assistente: título → origem → campo de ligação → onCreateTab; ok(tab) insere a aba', () => {
        const searchSources = vi.fn((term, done) => done([
            {id: 'T1', label: 'Tabela 1', description: 'Primeira'},
            {id: 'T2', label: 'Tabela 2'}
        ].filter((s) => !term || s.label.indexOf(term) !== -1)));
        const listSourceFields = vi.fn((source, done) => done([{field: 'ID'}, {field: 'PARENT', label: 'Pai'}]));
        const onCreateTab = vi.fn((data, ok) => ok({id: 'new', title: data.title, fields: [{field: 'A', visible: false}]}));
        const editor = abrirPerTab({
            searchSources, listSourceFields, onCreateTab, defaultKeyField: 'PARENT', tabIcons: ['settings', 'calendar']
        });

        acao('add-tab').click();
        expect(acao('dialog-next').textContent).toBe('Avançar');
        dialogo().querySelector('[data-icon="calendar"]').click();
        dialogo().querySelector('[data-role="dialog-title"]').value = 'Medições';
        acao('dialog-next').click();

        expect(dialogo().querySelector('[data-step]').getAttribute('data-step')).toBe('source');
        expect(searchSources).toHaveBeenCalledWith('', expect.any(Function));
        expect(qa('[data-action="dialog-pick-source"]').length).toBe(2);

        // sem origem escolhida nao avanca
        acao('dialog-next').click();
        expect(dialogo().textContent).toContain('Escolha uma origem.');

        digitar(dialogo().querySelector('[data-role="dialog-source-search"]'), '2');
        expect(qa('[data-action="dialog-pick-source"]').length).toBe(1);
        q('[data-action="dialog-pick-source"]').click();
        expect(q('[data-action="dialog-pick-source"]').getAttribute('aria-pressed')).toBe('true');
        acao('dialog-next').click();

        expect(listSourceFields).toHaveBeenCalledWith(expect.objectContaining({id: 'T2'}), expect.any(Function));
        const select = dialogo().querySelector('[data-role="dialog-key-field"]');
        expect(select.value).toBe('PARENT');
        expect(acao('dialog-next').textContent).toBe('Criar aba');
        acao('dialog-next').click();

        expect(onCreateTab).toHaveBeenCalledWith(
            {title: 'Medições', icon: 'calendar', source: expect.objectContaining({id: 'T2'}), keyField: 'PARENT'},
            expect.any(Function), expect.any(Function)
        );
        expect(dialogo().hidden).toBe(true);
        expect(abas()).toEqual(['Peças', 'Checklists', 'Programação', 'Medições']);
        expect(abaAtiva()).toBe('new');
        expect(disponiveis()).toEqual(['A']);
        expect(salvar(editor)[3].id).toBe('new');
    });

    it('assistente sem searchSources cria direto do título; ok() sem aba recarrega pelo load', () => {
        let versao = 0;
        const load = vi.fn((done) => {
            versao += 1;
            const tabs = perTabTabs();
            if (versao > 1) {
                tabs.push({id: 'novo', title: 'Do servidor', fields: []});
            }
            done(tabs);
        });
        const onCreateTab = vi.fn((data, ok) => ok());
        abrirPerTab({load, onCreateTab});

        acao('add-tab').click();
        expect(acao('dialog-next').textContent).toBe('Criar aba');
        const input = dialogo().querySelector('[data-role="dialog-title"]');
        input.value = 'Medições';
        tecla(input, 'Enter');

        expect(onCreateTab).toHaveBeenCalledWith({title: 'Medições', icon: null, source: null, keyField: null},
            expect.any(Function), expect.any(Function));
        expect(load).toHaveBeenCalledTimes(2);
        expect(abas()).toEqual(['Peças', 'Checklists', 'Programação', 'Do servidor']);
    });

    it('searchSources por Promise e allowCreateWithoutSource', async () => {
        const onCreateTab = vi.fn();
        abrirPerTab({
            searchSources: () => Promise.resolve([{id: 'V1', label: 'View 1'}]),
            onCreateTab,
            allowCreateWithoutSource: true
        });
        acao('add-tab').click();
        dialogo().querySelector('[data-role="dialog-title"]').value = 'Livre';
        acao('dialog-next').click();
        await Promise.resolve();
        await Promise.resolve();
        expect(qa('[data-action="dialog-pick-source"]').length).toBe(1);
        // sem listSourceFields o passo de origem ja e o ultimo
        expect(acao('dialog-next').textContent).toBe('Criar aba');

        acao('dialog-skip-source').click();
        expect(onCreateTab).toHaveBeenCalledWith({title: 'Livre', icon: null, source: null, keyField: null},
            expect.any(Function), expect.any(Function));
        expect(acao('dialog-next').disabled).toBe(true);
    });

    it('falha no onCreateTab mantém o diálogo com o erro e chama onError', () => {
        const onError = vi.fn();
        abrirPerTab({onCreateTab: (data, ok, fail) => fail('Sem permissão'), onError});
        acao('add-tab').click();
        dialogo().querySelector('[data-role="dialog-title"]').value = 'X';
        acao('dialog-next').click();
        expect(dialogo().hidden).toBe(false);
        expect(dialogo().textContent).toContain('Sem permissão');
        expect(acao('dialog-next').disabled).toBe(false);
        expect(onError).toHaveBeenCalledWith('Sem permissão');
        expect(abas().length).toBe(3);
    });

    it('tabProperties: [] desliga a barra da aba', () => {
        abrirPerTab({tabProperties: []});
        expect(q('.' + P + '-tab-bar')).toBe(null);
    });
});

describe('FieldLayoutEditor - propriedades do host (lacuna L15)', () => {
    const tabProp = (nome) => q('[data-tab-prop="' + nome + '"]');

    it("properties aceita type 'number' (grava Number; vazio = null) e 'textarea'", () => {
        const editor = abrir({
            properties: ['label', {key: 'width', label: 'Largura', type: 'number'},
                {key: 'help', label: 'Ajuda', type: 'textarea', placeholder: 'Texto de ajuda'}]
        });
        chip('NAME').querySelector('[data-action="select-field"]').click();
        expect(prop('width').type).toBe('number');
        expect(prop('help').tagName).toBe('TEXTAREA');
        expect(prop('help').getAttribute('placeholder')).toBe('Texto de ajuda');

        prop('width').value = '120';
        prop('width').dispatchEvent(new Event('change', {bubbles: true}));
        prop('help').value = 'linha 1\nlinha 2 </textarea>';
        prop('help').dispatchEvent(new Event('input', {bubbles: true}));

        const campo = () => salvar(editor)[0].fields.find((f) => f.field === 'NAME');
        expect(campo()).toMatchObject({width: 120, help: 'linha 1\nlinha 2 </textarea>'});

        prop('width').value = '';
        prop('width').dispatchEvent(new Event('change', {bubbles: true}));
        expect(campo().width).toBe(null);

        // Reabrir o painel redesenha o textarea com o valor escapado.
        acao('close-panel').click();
        chip('NAME').querySelector('[data-action="select-field"]').click();
        expect(prop('help').value).toBe('linha 1\nlinha 2 </textarea>');
    });

    it('tabProperties aceita propriedades próprias {key, label, type} gravadas na aba', () => {
        const editor = abrir({
            tabProperties: ['visible',
                {key: 'readOnly', label: 'Somente leitura', type: 'checkbox'},
                {key: 'origin', label: 'Origem', type: 'select', options: [{value: 'A'}, {value: 'B', label: 'Banco'}]},
                {key: 'maxRows', label: 'Linhas', type: 'number'},
                {key: 'note', label: 'Nota'}]
        });
        expect(q('.' + P + '-tab-bar')).not.toBe(null);
        expect(acao('toggle-tab-visible')).not.toBe(null);

        tabProp('readOnly').checked = true;
        tabProp('readOnly').dispatchEvent(new Event('change', {bubbles: true}));
        tabProp('origin').value = 'B';
        tabProp('origin').dispatchEvent(new Event('change', {bubbles: true}));
        tabProp('maxRows').value = '7';
        tabProp('maxRows').dispatchEvent(new Event('input', {bubbles: true}));
        tabProp('note').value = 'abc';
        tabProp('note').dispatchEvent(new Event('input', {bubbles: true}));

        expect(salvar(editor)[0]).toMatchObject({readOnly: true, origin: 'B', maxRows: 7, note: 'abc'});
        expect(salvar(editor)[1].readOnly).toBeUndefined();

        // Cada aba mostra os próprios valores.
        aba('tech').click();
        expect(tabProp('readOnly').checked).toBe(false);
        aba('main').click();
        expect(tabProp('readOnly').checked).toBe(true);
        expect(tabProp('origin').value).toBe('B');
    });

    it('chaves extras do host voltam intactas no save, mesmo após editar e mover o campo', () => {
        const save = vi.fn((layout, ok) => ok());
        const fonte = {table: 'T1', key: 'ID'};
        const editor = abrir({
            save,
            load: (done) => done([
                {id: 'a', title: 'A', _source: fonte, readOnlyOrigin: 'S', fields: [
                    {field: 'F', label: 'F', visible: true, defaultValueType: 'fixed', _source: fonte, protected: true},
                    {field: 'G', label: 'G', visible: true}
                ]},
                {id: 'b', title: 'B', fields: []}
            ])
        });
        chip('F').querySelector('[data-action="select-field"]').click();
        prop('label').value = 'Novo';
        prop('label').dispatchEvent(new Event('change', {bubbles: true}));
        prop('tab').value = 'b';
        prop('tab').dispatchEvent(new Event('change', {bubbles: true}));

        editor.getLayout();
        acao('save').click();
        const layout = save.mock.calls[0][0];
        expect(layout.tabs[0]).toMatchObject({_source: fonte, readOnlyOrigin: 'S'});
        expect(layout.tabs[1].fields[0]).toMatchObject({
            field: 'F', label: 'Novo', defaultValueType: 'fixed', _source: fonte, protected: true
        });
    });
});
