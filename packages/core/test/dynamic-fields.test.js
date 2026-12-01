import {describe, it, expect, vi, beforeEach} from 'vitest';
import {
    DynamicFields, renderFields, renderField, defaultDescriptionField, formatDisplayDate, wire
} from '../src/components/dynamic-fields/dynamic-fields.js';

let host;

const GRUPOS = [
    {
        title: 'Identificação',
        fields: [
            {field: 'NUMOS', label: 'Número', type: 'integer', readOnly: true},
            {field: 'TITULO', label: 'Título', required: true},
            {field: 'PRIORIDADE', label: 'Prioridade', type: 'list',
                options: [{value: 'A', label: 'Alta'}, {value: 'B', label: 'Baixa'}]}
        ]
    },
    {
        title: 'Datas e valores',
        fields: [
            {field: 'DTABERTURA', label: 'Abertura', type: 'date'},
            {field: 'DTFIM', label: 'Fim', type: 'datetime'},
            {field: 'HRINICIO', label: 'Hora', type: 'time'},
            {field: 'CUSTO', label: 'Custo', type: 'decimal'},
            {field: 'OBS', label: 'Observação', type: 'textarea'}
        ]
    },
    {
        title: 'Vínculos',
        fields: [
            {field: 'CODMAP', label: 'Equipamento', type: 'lookup'},
            {field: 'CODPLN', label: 'Plano', type: 'LOOKUP'}
        ]
    }
];

/** A convenção do dicionário do ERP, entregue pelo host (não é default do core). */
const DESCR_ERP = (f) => (/^COD./.test(f) ? 'DESCR' + f.slice(3) : null);

function montarComp(options) {
    const c = new DynamicFields(options);
    c.mount(host);
    return c;
}

const campo = (nome) => host.querySelector('[data-field="' + nome + '"]');

describe('defaultDescriptionField', () => {
    it('<field> vira <field>Description', () => {
        // A convenção COD<X> -> DESCR<X> do dicionário saiu do core: o host a
        // passa em options.descriptionField (ver DESCR_ERP).
        expect(defaultDescriptionField('equipment')).toBe('equipmentDescription');
        expect(defaultDescriptionField('CODMAP')).toBe('CODMAPDescription');
        expect(defaultDescriptionField('plan')).toBe('planDescription');
        expect(defaultDescriptionField('tech')).toBe('techDescription');
        expect(defaultDescriptionField('partner')).toBe('partnerDescription');
    });

    it('campo vazio não tem descrição derivada', () => {
        expect(defaultDescriptionField('')).toBeNull();
        expect(defaultDescriptionField(undefined)).toBeNull();
        expect(defaultDescriptionField(null)).toBeNull();
        expect(DESCR_ERP('COD')).toBeNull();
    });
});

describe('formatDisplayDate', () => {
    it('formata dd/mm/aaaa e com hora', () => {
        expect(formatDisplayDate('2026-11-12T08:08:42')).toBe('12/11/2026');
        expect(formatDisplayDate('2026-11-12T08:08:42', true)).toBe('12/11/2026 08:08');
    });

    it('entende o formato cru do Gson', () => {
        // E o valor que chega do backend sem adapter customizado.
        expect(formatDisplayDate('Nov 12, 2026 8:08:42 AM')).toBe('12/11/2026');
    });

    it('valor vazio vira string vazia', () => {
        expect(formatDisplayDate(null)).toBe('');
        expect(formatDisplayDate(undefined)).toBe('');
        expect(formatDisplayDate('')).toBe('');
    });

    it('valor que não parseia volta como veio, não como "Invalid Date"', () => {
        expect(formatDisplayDate('não é data')).toBe('não é data');
    });

    it('zero-pad em dia, mês, hora e minuto', () => {
        expect(formatDisplayDate('2026-01-05T09:07:00', true)).toBe('05/01/2026 09:07');
    });

    it('regressão: dd/mm/aaaa já formatado passa direto (não vira mm/dd)', () => {
        expect(formatDisplayDate('05/01/2026')).toBe('05/01/2026');
        expect(formatDisplayDate('13/01/2026')).toBe('13/01/2026');
        expect(formatDisplayDate('05/01/2026 09:07', true)).toBe('05/01/2026 09:07');
        expect(formatDisplayDate('05/01/2026', true)).toBe('05/01/2026 00:00');
    });

    it('regressão: ISO só data é lida como data local, não UTC', () => {
        expect(formatDisplayDate('2026-01-05')).toBe('05/01/2026');
        expect(formatDisplayDate('2026-01-05', true)).toBe('05/01/2026 00:00');
        expect(formatDisplayDate('2026-01-05 23:59', true)).toBe('05/01/2026 23:59');
    });

    it('ISO com fuso explícito vira horário local', () => {
        const esperado = new Date(Date.UTC(2026, 0, 5, 12, 0));
        const p2 = (n) => String(n).padStart(2, '0');
        expect(formatDisplayDate('2026-01-05T12:00:00Z', true)).toBe(
            p2(esperado.getDate()) + '/' + p2(esperado.getMonth() + 1) + '/' + esperado.getFullYear()
            + ' ' + p2(esperado.getHours()) + ':' + p2(esperado.getMinutes()));
    });

    it('Gson com PM, Date e timestamp', () => {
        expect(formatDisplayDate('Jan 5, 2026 8:08:42 PM', true)).toBe('05/01/2026 20:08');
        expect(formatDisplayDate('Jan 5, 2026 12:08:42 AM', true)).toBe('05/01/2026 00:08');
        expect(formatDisplayDate(new Date(2026, 0, 5, 9, 7), true)).toBe('05/01/2026 09:07');
        expect(formatDisplayDate(new Date(2026, 0, 5).getTime())).toBe('05/01/2026');
    });

    it('data inexistente não é "corrigida"', () => {
        expect(formatDisplayDate('31/02/2026')).toBe('31/02/2026');
        expect(formatDisplayDate('2026-02-31')).toBe('2026-02-31');
    });
});

describe('DynamicFields', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('estrutura', () => {
        it('monta um bloco por grupo, com título', () => {
            montarComp({groups: GRUPOS, data: {}});

            expect(host.querySelectorAll('.dk-dynamic-fields-group')).toHaveLength(3);
            expect(host.querySelector('.dk-dynamic-fields-group-title').textContent)
                .toBe('Identificação');
        });

        it('grupo sem título não renderiza o cabeçalho', () => {
            montarComp({groups: [{fields: [{field: 'X'}]}], data: {}});
            expect(host.querySelector('.dk-dynamic-fields-group-title')).toBeNull();
        });

        it('estado vazio sem grupos', () => {
            montarComp({groups: [], data: {}});
            expect(host.textContent).toContain('Nenhum campo configurado nesta aba.');
        });

        it('texto de vazio próprio, escapado', () => {
            montarComp({groups: [], emptyText: 'Sem campos <b>aqui</b>'});
            expect(host.querySelector('b')).toBeNull();
            expect(host.textContent).toContain('Sem campos <b>aqui</b>');
        });

        it('rótulo usa label ou o nome do campo', () => {
            montarComp({groups: [{fields: [
                {field: 'C', label: 'Por label'},
                {field: 'D'}
            ]}], data: {}});

            const labels = [...host.querySelectorAll('.dk-form-label')].map((l) => l.textContent.trim());
            expect(labels).toEqual(['Por label', 'D']);
        });

        it('obrigatório marca o rótulo com asterisco', () => {
            montarComp({groups: GRUPOS, data: {}});
            expect(host.querySelectorAll('.dk-dynamic-fields-required')).toHaveLength(1);
        });

        it('escapa o rótulo', () => {
            montarComp({groups: [{fields: [{field: 'A', label: '<img src=x>'}]}], data: {}});
            expect(host.querySelector('img')).toBeNull();
        });
    });

    describe('tipos de campo', () => {
        it('texto é o default', () => {
            montarComp({groups: GRUPOS, data: {}});
            expect(campo('TITULO').getAttribute('type')).toBe('text');
        });

        it('integer e decimal viram number, só o decimal com step', () => {
            montarComp({groups: GRUPOS, data: {}});

            expect(campo('NUMOS').getAttribute('type')).toBe('number');
            expect(campo('NUMOS').getAttribute('step')).toBeNull();
            expect(campo('CUSTO').getAttribute('step')).toBe('0.01');
        });

        it('list vira select com "Selecione..." e marca o valor atual', () => {
            montarComp({groups: GRUPOS, data: {PRIORIDADE: 'B'}});

            const sel = campo('PRIORIDADE');
            expect(sel.tagName).toBe('SELECT');
            expect(sel.options[0].textContent).toBe('Selecione...');
            expect(sel.value).toBe('B');
        });

        it('list sem label exibe o próprio value', () => {
            montarComp({groups: [{fields: [
                {field: 'X', type: 'list', options: [{value: '1', label: 'Um'}, {value: '2'}]}
            ]}], data: {}});

            expect(campo('X').options[1].textContent).toBe('Um');
            expect(campo('X').options[2].textContent).toBe('2');
        });

        it('textarea vira textarea', () => {
            montarComp({groups: GRUPOS, data: {OBS: 'linha 1'}});

            expect(campo('OBS').tagName).toBe('TEXTAREA');
            expect(campo('OBS').value).toBe('linha 1');
        });

        it('</textarea> no valor não escapa da tag', () => {
            // Na origem, o conteudo do textarea passava pela funcao de ATRIBUTO,
            // que nao escapava `<`: um `</textarea>` fechava a tag e derramava
            // o resto como markup.
            montarComp({groups: [{fields: [{field: 'X', type: 'textarea'}]}],
                data: {X: '</textarea><img src=a onerror=alert(1)>'}});

            expect(host.querySelector('img')).toBeNull();
            expect(campo('X').value).toBe('</textarea><img src=a onerror=alert(1)>');
        });

        it('date, datetime e time ganham wrapper de calendário com o tipo certo', () => {
            montarComp({groups: GRUPOS, data: {}});

            const wrap = (nome) => campo(nome).closest('.dk-input-cal-wrap');
            expect(wrap('DTABERTURA').getAttribute('data-date-type')).toBe('date');
            expect(wrap('DTFIM').getAttribute('data-date-type')).toBe('datetime');
            expect(wrap('HRINICIO').getAttribute('data-date-type')).toBe('time');
            expect(wrap('DTABERTURA').querySelector('.dk-btn-cal')).toBeTruthy();
        });

        it('placeholder de data varia com o tipo', () => {
            montarComp({groups: GRUPOS, data: {}});

            expect(campo('DTABERTURA').getAttribute('placeholder')).toBe('dd/mm/aaaa');
            expect(campo('DTFIM').getAttribute('placeholder')).toBe('dd/mm/aaaa hh:mm');
            expect(campo('HRINICIO').getAttribute('placeholder')).toBe('hh:mm');
        });

        it('datetime formata o valor cru com a hora', () => {
            // Substitui o antigo camposComHora (campo "DATA" que guardava hora):
            // o host declara type 'datetime'.
            montarComp({groups: GRUPOS, data: {DTFIM: '2026-11-12T08:08:42', DTABERTURA: '2026-11-12T08:08:42'}});

            expect(campo('DTFIM').value).toBe('12/11/2026 08:08');
            expect(campo('DTABERTURA').value).toBe('12/11/2026');
        });

        it('time não passa pela formatação de data', () => {
            montarComp({groups: GRUPOS, data: {HRINICIO: '08:30'}});
            expect(campo('HRINICIO').value).toBe('08:30');
        });
    });

    describe('campo de pesquisa', () => {
        it('monta lupa, código e descrição', () => {
            montarComp({groups: GRUPOS, data: {CODMAP: '7', DESCRMAP: 'Prensa'}, descriptionField: DESCR_ERP});

            expect(host.querySelector('[data-lookup="CODMAP"]')).toBeTruthy();
            expect(campo('CODMAP').value).toBe('7');
            expect(campo('DESCRMAP').value).toBe('Prensa');
            expect(campo('DESCRMAP').readOnly).toBe(true);
        });

        it('type não diferencia maiúsculas', () => {
            montarComp({groups: GRUPOS, data: {}});
            expect(host.querySelector('[data-lookup="CODPLN"]')).toBeTruthy();
        });

        it('a lupa só habilita para quem está em lookupFields', () => {
            montarComp({groups: GRUPOS, data: {}, lookupFields: ['CODMAP']});

            expect(host.querySelector('[data-lookup="CODMAP"]').disabled).toBe(false);
            expect(host.querySelector('[data-lookup="CODPLN"]').disabled).toBe(true);
        });

        it('campo readOnly desabilita a lupa mesmo estando na lista', () => {
            montarComp({
                groups: [{fields: [{field: 'CODMAP', type: 'lookup', readOnly: true}]}],
                data: {}, lookupFields: ['CODMAP']
            });

            expect(host.querySelector('[data-lookup="CODMAP"]').disabled).toBe(true);
        });

        it('clicar na lupa habilitada dispara onLookupOpen', () => {
            const onLookupOpen = vi.fn();
            montarComp({groups: GRUPOS, data: {}, lookupFields: ['CODMAP'], onLookupOpen});

            host.querySelector('[data-lookup="CODMAP"]').click();

            expect(onLookupOpen).toHaveBeenCalledWith('CODMAP', {});
        });

        it('lupa desabilitada não dispara', () => {
            const onLookupOpen = vi.fn();
            montarComp({groups: GRUPOS, data: {}, onLookupOpen});

            host.querySelector('[data-lookup="CODMAP"]').click();

            expect(onLookupOpen).not.toHaveBeenCalled();
        });

        it('descriptionField pode ser objeto ou função', () => {
            montarComp({
                groups: [{fields: [{field: 'XPTO', type: 'lookup'}]}],
                data: {NOME_XPTO: 'Valor'},
                descriptionField: {XPTO: 'NOME_XPTO'}
            });
            expect(campo('NOME_XPTO').value).toBe('Valor');

            host.innerHTML = '';
            montarComp({
                groups: [{fields: [{field: 'XPTO', type: 'lookup'}]}],
                data: {OUTRO: 'Fn'},
                descriptionField: () => 'OUTRO'
            });
            expect(campo('OUTRO').value).toBe('Fn');
        });

        it('campo sem descrição derivada não ganha data-field na descrição', () => {
            montarComp({groups: [{fields: [{field: 'XPTO', type: 'lookup'}]}], data: {}, descriptionField: DESCR_ERP});

            const desc = host.querySelector('.dk-dynamic-fields-lookup-description');
            expect(desc.getAttribute('data-field')).toBeNull();
        });
    });

    describe('valores e eventos', () => {
        it('change grava em data e avisa onFieldChange', () => {
            const data = {TITULO: 'antes'};
            const onFieldChange = vi.fn();
            montarComp({groups: GRUPOS, data, onFieldChange});

            campo('TITULO').value = 'depois';
            campo('TITULO').dispatchEvent(new Event('change', {bubbles: true}));

            expect(data.TITULO).toBe('depois');
            expect(onFieldChange).toHaveBeenCalledWith('TITULO', 'depois');
        });

        it('campo readOnly não grava', () => {
            const data = {NUMOS: '1'};
            const onFieldChange = vi.fn();
            montarComp({groups: GRUPOS, data, onFieldChange});

            campo('NUMOS').value = '999';
            campo('NUMOS').dispatchEvent(new Event('change', {bubbles: true}));

            expect(data.NUMOS).toBe('1');
            expect(onFieldChange).not.toHaveBeenCalled();
        });

        it('getValues() lê o DOM, inclusive o não commitado', () => {
            const c = montarComp({groups: GRUPOS, data: {}});

            campo('TITULO').value = 'digitado';

            expect(c.getValues().TITULO).toBe('digitado');
        });

        it('readOnly marca readonly/disabled conforme o tipo', () => {
            montarComp({groups: [{fields: [
                {field: 'A', readOnly: true},
                {field: 'B', type: 'list', readOnly: true, options: []},
                {field: 'C', type: 'textarea', readOnly: true}
            ]}], data: {}});

            expect(campo('A').readOnly).toBe(true);
            expect(campo('B').disabled).toBe(true);
            expect(campo('C').readOnly).toBe(true);
        });

        it('placeholders por campo', () => {
            montarComp({
                groups: GRUPOS, data: {},
                placeholders: {NUMOS: 'Gerado ao salvar'}
            });

            expect(campo('NUMOS').getAttribute('placeholder')).toBe('Gerado ao salvar');
        });

        it('escapa valor com aspas sem quebrar o atributo', () => {
            montarComp({groups: GRUPOS, data: {TITULO: '" onfocus="alert(1)'}});

            expect(campo('TITULO').getAttribute('onfocus')).toBeNull();
            expect(campo('TITULO').value).toBe('" onfocus="alert(1)');
        });
    });

    describe('prefixo de id', () => {
        it('usa dk-field- por padrão', () => {
            montarComp({groups: GRUPOS, data: {}});
            expect(campo('DTABERTURA').id).toBe('dk-field-DTABERTURA');
        });

        it('idPrefix pode ser trocado', () => {
            // Na origem era 'os_data_' fixo — "os" de Ordem de Serviço, dentro
            // de um componente genérico.
            montarComp({groups: GRUPOS, data: {}, idPrefix: 'minhatela-'});
            expect(campo('DTABERTURA').id).toBe('minhatela-DTABERTURA');
        });
    });

    describe('ciclo de vida', () => {
        it('mount repetido não acumula listener', () => {
            const onFieldChange = vi.fn();
            const c = montarComp({groups: GRUPOS, data: {}, onFieldChange});
            c.mount(host);

            campo('TITULO').value = 'x';
            campo('TITULO').dispatchEvent(new Event('change', {bubbles: true}));

            expect(onFieldChange).toHaveBeenCalledTimes(1);
        });

        it('destroy solta listeners e date picker', () => {
            const onFieldChange = vi.fn();
            const c = montarComp({groups: GRUPOS, data: {}, onFieldChange});
            const alvo = campo('TITULO');

            c.destroy();
            alvo.value = 'x';
            alvo.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onFieldChange).not.toHaveBeenCalled();
            expect(() => c.destroy()).not.toThrow();
            expect(c.getValues()).toEqual({});
        });

        it('mount sem container não quebra', () => {
            const c = new DynamicFields({groups: GRUPOS});
            expect(() => c.mount(null)).not.toThrow();
        });

        it('aguenta options vazias', () => {
            expect(() => montarComp({})).not.toThrow();
            expect(() => montarComp({groups: [{title: 'x'}]})).not.toThrow();
        });
    });

    describe('funções puras', () => {
        it('renderFields devolve HTML sem precisar de instância', () => {
            const html = renderFields(GRUPOS, {TITULO: 'x'});

            expect(html).toContain('data-field="TITULO"');
            expect(html).toContain('Identificação');
        });

        it('renderField devolve um campo só', () => {
            const html = renderField({field: 'A', label: 'Rótulo'}, {A: '1'});

            expect(html).toContain('data-field="A"');
            expect(html).toContain('Rótulo');
        });

        it('aguentam argumentos vazios', () => {
            expect(renderFields()).toContain('Nenhum campo configurado');
            expect(() => renderField({field: 'A'}, {})).not.toThrow();
        });
    });
});

describe('DynamicFields — textos, tipos desconhecidos e wire', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    it('options.texts sobrescreve os textos exibidos', () => {
        montarComp({groups: GRUPOS, data: {}, texts: {selectPlaceholder: 'Escolha', codePlaceholder: 'Code'}});

        expect(campo('PRIORIDADE').options[0].textContent).toBe('Escolha');
        expect(campo('CODMAP').getAttribute('placeholder')).toBe('Code');
    });

    it('tipo do dicionário não é reconhecido: cai em text', () => {
        montarComp({groups: [{fields: [{field: 'X', type: 'INTEIRO'}]}], data: {}});
        expect(campo('X').getAttribute('type')).toBe('text');
    });

    it('lookup usa <field>Description por padrão', () => {
        montarComp({groups: [{fields: [{field: 'equip', type: 'lookup'}]}], data: {equipDescription: 'Prensa'}});
        expect(campo('equipDescription').value).toBe('Prensa');
    });

    it('wire liga eventos em HTML montado por fora', () => {
        const data = {};
        const onFieldChange = vi.fn();
        host.innerHTML = renderFields(GRUPOS, data);
        const inst = wire(host, data, {onFieldChange});

        campo('TITULO').value = 'x';
        campo('TITULO').dispatchEvent(new Event('change', {bubbles: true}));

        expect(data.TITULO).toBe('x');
        expect(onFieldChange).toHaveBeenCalledWith('TITULO', 'x');
        inst.destroy();
    });

    it('regressão: wire liga o calendário, como o mount()', () => {
        const data = {};
        host.innerHTML = renderFields(GRUPOS, data);
        const inst = wire(host, data, {});

        const wrap = campo('DTABERTURA').closest('.dk-input-cal-wrap');
        expect(wrap.querySelector('.dk-date-picker')).not.toBeNull();
        campo('DTABERTURA').value = '01022026';
        campo('DTABERTURA').dispatchEvent(new Event('input', {bubbles: true}));
        expect(campo('DTABERTURA').value).toBe('01/02/2026');
        inst.destroy();
    });

    it('regressão: mount() repetido mantém o calendário nos inputs novos', () => {
        const c = montarComp({groups: GRUPOS, data: {}});
        c.mount(host);
        c.mount(host);

        const input = campo('DTABERTURA');
        expect(input.closest('.dk-input-cal-wrap').querySelector('.dk-date-picker')).not.toBeNull();
        input.value = '01022026';
        input.dispatchEvent(new Event('input', {bubbles: true}));
        expect(input.value).toBe('01/02/2026');
        c.destroy();
    });

    it('regressão: lista seleciona valor numérico ou string (compara como texto)', () => {
        const grupos = [{fields: [{field: 'N', type: 'list',
            options: [{value: 1, label: 'Um'}, {value: 2, label: 'Dois'}]}]}];
        montarComp({groups: grupos, data: {N: '2'}});
        expect(campo('N').value).toBe('2');

        montarComp({groups: grupos, data: {N: 1}});
        expect(campo('N').value).toBe('1');
    });

    it('regressão: label 0 ou \'\' não cai no value', () => {
        const grupos = [{fields: [{field: 'N', type: 'list',
            options: [{value: 'z', label: 0}, {value: 'v', label: ''}, {value: 'x'}]}]}];
        montarComp({groups: grupos, data: {}});
        const textos = [...campo('N').options].slice(1).map((o) => o.textContent);
        expect(textos).toEqual(['0', '', 'x']);
    });
});

describe('DynamicFields — tipo boolean (lacuna L6)', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    const marcar = (el, checked) => {
        el.checked = checked;
        el.dispatchEvent(new Event('change', {bubbles: true}));
    };

    it('desenha checkbox marcado conforme o valor (padrão true/false)', () => {
        montarComp({groups: [{fields: [{field: 'ATIVO', type: 'boolean'}, {field: 'X', type: 'BOOLEAN'}]}],
            data: {ATIVO: true, X: false}});
        expect(campo('ATIVO').type).toBe('checkbox');
        expect(campo('ATIVO').checked).toBe(true);
        expect(campo('X').checked).toBe(false);
    });

    it('grava true/false de verdade (não texto) em data e no onFieldChange', () => {
        const data = {ATIVO: false};
        const onFieldChange = vi.fn();
        montarComp({groups: [{fields: [{field: 'ATIVO', type: 'boolean'}]}], data, onFieldChange});

        marcar(campo('ATIVO'), true);
        expect(data.ATIVO).toBe(true);
        expect(onFieldChange).toHaveBeenLastCalledWith('ATIVO', true);

        marcar(campo('ATIVO'), false);
        expect(data.ATIVO).toBe(false);
    });

    it("trueValue/falseValue no campo aceitam 'S'/'N'", () => {
        const data = {ATIVO: 'S'};
        montarComp({groups: [{fields: [{field: 'ATIVO', type: 'boolean', trueValue: 'S', falseValue: 'N'}]}], data});
        expect(campo('ATIVO').checked).toBe(true);

        marcar(campo('ATIVO'), false);
        expect(data.ATIVO).toBe('N');
    });

    it('options.booleanValues vale para todos os campos boolean sem valor próprio', () => {
        const data = {A: 'N', B: 1};
        const c = montarComp({
            groups: [{fields: [{field: 'A', type: 'boolean'}, {field: 'B', type: 'boolean', trueValue: 1, falseValue: 0}]}],
            data,
            booleanValues: {trueValue: 'S', falseValue: 'N'}
        });
        expect(campo('A').checked).toBe(false);
        expect(campo('B').checked).toBe(true);

        marcar(campo('A'), true);
        expect(data.A).toBe('S');
        expect(c.getValues()).toEqual({A: 'S', B: 1});
    });

    it('readOnly desabilita o checkbox e não grava', () => {
        const data = {ATIVO: true};
        montarComp({groups: [{fields: [{field: 'ATIVO', type: 'boolean', readOnly: true}]}], data});
        expect(campo('ATIVO').disabled).toBe(true);
        marcar(campo('ATIVO'), false);
        expect(data.ATIVO).toBe(true);
    });

    it('renderField puro escapa os valores nos atributos', () => {
        const html = renderField({field: 'F', type: 'boolean', trueValue: '"><x', falseValue: 'N'}, {F: '"><x'});
        host.innerHTML = html;
        expect(host.querySelector('x')).toBeNull();
        expect(campo('F').checked).toBe(true);
    });
});
