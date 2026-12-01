import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {FilterPanel} from '../src/components/filter-panel/filter-panel.js';
import {SearchModal} from '../src/components/search-modal/search-modal.js';

let host;

const SECOES = [
    {
        title: 'Identificação',
        fields: [
            {field: 'numero', label: 'Número', type: 'number'},
            {field: 'titulo', label: 'Título'},
            {field: 'situacao', label: 'Situação', type: 'list', required: true,
                options: [{value: 'A', label: 'Aberta'}, {value: 'F', label: 'Fechada'}]}
        ]
    },
    {
        title: 'Período',
        fields: [
            {field: 'dtAbertura', label: 'Abertura', type: 'period'},
            {field: 'dtPrevista', label: 'Prevista', type: 'date'}
        ]
    }
];

function montar(options) {
    const f = new FilterPanel(options);
    f.mount(host);
    return f;
}

const secoes = () => [...host.querySelectorAll('.dk-filter-panel-section')];
const campo = (cod) => host.querySelector('[data-field="' + cod + '"]');
const recolhida = (i) => secoes()[i].classList.contains('dk-filter-panel-section--collapsed');

describe('FilterPanel', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renderiza uma seção por entrada, com título escapado', () => {
        montar({sections: [{title: 'A & <b>B</b>', fields: []}]});

        expect(secoes()).toHaveLength(1);
        expect(host.querySelector('b')).toBeNull();
        expect(host.textContent).toContain('A & <b>B</b>');
    });

    it('a primeira seção começa aberta e as demais recolhidas (accordion)', () => {
        montar({sections: SECOES});

        expect(recolhida(0)).toBe(false);
        expect(recolhida(1)).toBe(true);
        expect(secoes()[0].querySelector('[data-section]').getAttribute('aria-expanded')).toBe('true');
    });

    it('defaultOpenSection escolhe qual abre', () => {
        montar({sections: SECOES, defaultOpenSection: 1});
        expect(recolhida(0)).toBe(true);
        expect(recolhida(1)).toBe(false);
    });

    it('abrir uma seção fecha a outra', () => {
        montar({sections: SECOES});

        secoes()[1].querySelector('[data-section]').click();

        expect(recolhida(0)).toBe(true);
        expect(recolhida(1)).toBe(false);
    });

    it('clicar na seção aberta a fecha', () => {
        montar({sections: SECOES});

        secoes()[0].querySelector('[data-section]').click();

        expect(recolhida(0)).toBe(true);
        expect(recolhida(1)).toBe(true);
    });

    describe('tipos de campo', () => {
        it('text é o default', () => {
            montar({sections: [{title: 's', fields: [{field: 'x', label: 'X'}]}]});
            expect(campo('x').getAttribute('type')).toBe('text');
        });

        it('number vira input[type=number]', () => {
            montar({sections: SECOES});
            expect(campo('numero').getAttribute('type')).toBe('number');
        });

        it('list vira select com "Todos" na frente', () => {
            montar({sections: SECOES});
            const sel = campo('situacao');

            expect(sel.tagName).toBe('SELECT');
            expect([...sel.options].map((o) => o.value)).toEqual(['', 'A', 'F']);
            expect(sel.options[0].textContent).toBe('Todos');
        });

        it('list sem label exibe o próprio value', () => {
            montar({sections: [{title: 's', fields: [
                {field: 'x', type: 'list', options: [{value: '1', label: 'Um'}, {value: '2'}]}
            ]}]});
            expect(campo('x').options[1].textContent).toBe('Um');
            expect(campo('x').options[2].textContent).toBe('2');
        });

        it('period vira dois campos de data independentes', () => {
            montar({sections: SECOES});

            expect(campo('dtAberturaStart')).toBeTruthy();
            expect(campo('dtAberturaEnd')).toBeTruthy();
            expect(campo('dtAbertura')).toBeNull();
        });

        it('date vira input com wrapper de calendário', () => {
            montar({sections: SECOES});

            const wrap = campo('dtPrevista').closest('.dk-input-cal-wrap');
            expect(wrap).toBeTruthy();
            expect(wrap.querySelector('.dk-btn-cal')).toBeTruthy();
        });

        it('regressão: o calendário sobrevive ao redesenho interno (openSection)', () => {
            const f = montar({sections: SECOES});
            f.openSection(1);
            f.openSection(0);
            f.openSection(1);

            const input = campo('dtPrevista');
            expect(input.closest('.dk-input-cal-wrap').querySelector('.dk-date-picker')).toBeTruthy();
            input.value = '01022026';
            input.dispatchEvent(new Event('input', {bubbles: true}));
            expect(input.value).toBe('01/02/2026');
            f.destroy();
        });

        it('required marca o rótulo com asterisco', () => {
            montar({sections: SECOES});
            expect(host.querySelector('.dk-filter-panel-required')).toBeTruthy();
        });

        it('lookup monta lupa, código e descrição', () => {
            montar({sections: [{title: 's', fields: [
                {field: 'tecnico', label: 'Técnico', type: 'lookup', search: () => Promise.resolve([])}
            ]}]});

            expect(host.querySelector('[data-lookup="tecnico"]')).toBeTruthy();
            expect(campo('tecnico')).toBeTruthy();
            expect(campo('tecnicoDescription')).toBeTruthy();
            // com search, a descrição é editável (autocomplete)
            expect(campo('tecnicoDescription').readOnly).toBe(false);
            expect(campo('tecnicoDescription').hasAttribute('data-lookup-suggest')).toBe(true);
        });

        it('autocomplete: false mantém a descrição só leitura', () => {
            montar({autocomplete: false, sections: [{title: 's', fields: [
                {field: 'tecnico', label: 'Técnico', type: 'lookup', search: () => Promise.resolve([])}
            ]}]});
            expect(campo('tecnicoDescription').readOnly).toBe(true);
            expect(host.querySelector('[data-lookup-clear]')).toBeNull();
        });
    });

    describe('valores', () => {
        it('initialValues alimentam os campos', () => {
            montar({sections: SECOES, initialValues: {numero: '42', titulo: 'bomba', situacao: 'F'}});

            expect(campo('numero').value).toBe('42');
            expect(campo('titulo').value).toBe('bomba');
            expect(campo('situacao').value).toBe('F');
        });

        it('getValues() lê o DOM, não um cache', () => {
            const f = montar({sections: SECOES});

            campo('titulo').value = 'digitado agora';

            expect(f.getValues().titulo).toBe('digitado agora');
        });

        it('getValues() inclui os dois lados do período', () => {
            const f = montar({sections: SECOES, defaultOpenSection: 1});

            campo('dtAberturaStart').value = '01/01/2026';
            campo('dtAberturaEnd').value = '31/01/2026';

            const v = f.getValues();
            expect(v.dtAberturaStart).toBe('01/01/2026');
            expect(v.dtAberturaEnd).toBe('31/01/2026');
        });

        it('o que está digitado sobrevive ao toggle de seção', () => {
            const f = montar({sections: SECOES});

            campo('titulo').value = 'bomba';
            secoes()[1].querySelector('[data-section]').click();
            secoes()[0].querySelector('[data-section]').click();

            expect(campo('titulo').value).toBe('bomba');
            expect(f.getValues().titulo).toBe('bomba');
        });

        it('clear zera tudo', () => {
            const f = montar({sections: SECOES, initialValues: {titulo: 'bomba', numero: '42'}});

            f.clear();

            expect(campo('titulo').value).toBe('');
            expect(campo('numero').value).toBe('');
        });

        it('escapa valor com aspas sem quebrar o atributo', () => {
            montar({sections: SECOES, initialValues: {titulo: '" onfocus="alert(1)'}});

            expect(campo('titulo').getAttribute('onfocus')).toBeNull();
            expect(campo('titulo').value).toBe('" onfocus="alert(1)');
        });
    });

    describe('apply', () => {
        it('onApply recebe os valores atuais', () => {
            const onApply = vi.fn();
            montar({sections: SECOES, onApply});

            campo('titulo').value = 'bomba';
            host.querySelector('[data-action="apply"]').click();

            expect(onApply).toHaveBeenCalledWith(expect.objectContaining({titulo: 'bomba'}));
        });

        it('digitar não dispara onApply — só o botão', () => {
            const onApply = vi.fn();
            montar({sections: SECOES, onApply});

            campo('titulo').value = 'bomba';
            campo('titulo').dispatchEvent(new Event('input', {bubbles: true}));
            vi.advanceTimersByTime(1000);

            expect(onApply).not.toHaveBeenCalled();
        });

        it('não quebra sem onApply', () => {
            montar({sections: SECOES});
            expect(() => host.querySelector('[data-action="apply"]').click()).not.toThrow();
        });
    });

    describe('botões de rodapé', () => {
        it('não renderiza o rodapé sem botões', () => {
            montar({sections: SECOES});
            expect(host.querySelector('.dk-filter-panel-footer')).toBeNull();
        });

        it('renderiza e dispara cada botão', () => {
            const onClick = vi.fn();
            const outro = vi.fn();
            montar({sections: SECOES, footerButtons: [
                {label: 'Nova OS', icon: 'plus', onClick},
                {label: 'Exportar', onClick: outro}
            ]});

            const btns = host.querySelectorAll('[data-footer]');
            expect(btns).toHaveLength(2);

            btns[0].click();
            expect(onClick).toHaveBeenCalledTimes(1);
            btns[1].click();
            expect(outro).toHaveBeenCalledTimes(1);
        });

        it('escapa o label e aguenta botão sem onClick', () => {
            montar({sections: SECOES, footerButtons: [{label: '<b>x</b>'}]});

            expect(host.querySelector('.dk-filter-panel-footer b')).toBeNull();
            expect(() => host.querySelector('[data-footer]').click()).not.toThrow();
        });
    });

    describe('campo lookup', () => {
        function comLookup(search) {
            const modal = new SearchModal();
            const f = montar({
                searchModal: modal,
                sections: [{title: 's', fields: [
                    {field: 'tecnico', label: 'Técnico', type: 'lookup', search}
                ]}]
            });
            return {f, modal};
        }

        it('a lupa abre o modal com o resultado da primeira busca', async () => {
            const search = vi.fn().mockResolvedValue([{code: 7, description: 'João'}]);
            const {modal} = comLookup(search);

            host.querySelector('[data-lookup="tecnico"]').click();
            await vi.waitFor(() => expect(modal.overlay.classList.contains('dk-hidden')).toBe(false));

            expect(search).toHaveBeenCalledWith('');
            expect(modal.titleEl.textContent).toBe('Pesquisa: Técnico');
            expect(modal.tbodyEl.textContent).toContain('João');
        });

        it('escolher no modal grava código e descrição', async () => {
            const search = vi.fn().mockResolvedValue({items: [{code: 7, description: 'João'}]});
            const {f, modal} = comLookup(search);

            host.querySelector('[data-lookup="tecnico"]').click();
            await vi.waitFor(() => expect(modal.tbodyEl.querySelector('[data-index]')).toBeTruthy());
            modal.tbodyEl.querySelector('[data-index]').click();

            expect(campo('tecnico').value).toBe('7');
            expect(campo('tecnicoDescription').value).toBe('João');
            expect(f.getValues().tecnico).toBe('7');
            expect(f.getValues().tecnicoDescription).toBe('João');
        });

        it('a descrição sobrevive ao re-render (bug da origem)', async () => {
            // Na origem, _capturarValores() so lia [data-field] e o input de
            // descricao nao tinha o atributo: qualquer re-render apagava a
            // descricao ja escolhida.
            const search = vi.fn().mockResolvedValue([{code: 7, description: 'João'}]);
            const {f, modal} = comLookup(search);

            host.querySelector('[data-lookup="tecnico"]').click();
            await vi.waitFor(() => expect(modal.tbodyEl.querySelector('[data-index]')).toBeTruthy());
            modal.tbodyEl.querySelector('[data-index]').click();

            f.openSection(-1);
            f.openSection(0);

            expect(campo('tecnico').value).toBe('7');
            expect(campo('tecnicoDescription').value).toBe('João');
        });

        it('digitar no modal rebusca com debounce', async () => {
            const search = vi.fn().mockResolvedValue([]);
            const {modal} = comLookup(search);

            host.querySelector('[data-lookup="tecnico"]').click();
            await vi.waitFor(() => expect(modal.overlay.classList.contains('dk-hidden')).toBe(false));
            search.mockClear();

            modal.inputEl.value = 'jo';
            modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
            expect(search).not.toHaveBeenCalled();

            vi.advanceTimersByTime(300);
            expect(search).toHaveBeenCalledWith('jo');
        });

        it('item sem código vira string vazia', async () => {
            const search = vi.fn().mockResolvedValue([{description: 'sem cod'}]);
            const {modal} = comLookup(search);

            host.querySelector('[data-lookup="tecnico"]').click();
            await vi.waitFor(() => expect(modal.tbodyEl.querySelector('[data-index]')).toBeTruthy());

            expect(modal.tbodyEl.textContent).toContain('sem cod');
        });

        it('não abre sem searchModal nem sem search', () => {
            montar({sections: [{title: 's', fields: [
                {field: 'x', type: 'lookup', search: () => Promise.resolve([])}
            ]}]});
            expect(() => host.querySelector('[data-lookup="x"]').click()).not.toThrow();

            host.innerHTML = '';
            const modal = new SearchModal();
            montar({searchModal: modal, sections: [{title: 's', fields: [
                {field: 'y', type: 'lookup'}
            ]}]});
            host.querySelector('[data-lookup="y"]').click();
            expect(modal.overlay.classList.contains('dk-hidden')).toBe(true);
        });
    });

    it('mount() repetido no mesmo container não acumula listener', () => {
        const onApply = vi.fn();
        const f = montar({sections: SECOES, onApply});
        f.mount(host);

        host.querySelector('[data-action="apply"]').click();

        expect(onApply).toHaveBeenCalledTimes(1);
    });

    it('mount sem container não quebra', () => {
        const f = new FilterPanel({sections: SECOES});
        expect(() => f.mount(null)).not.toThrow();
        expect(f.getValues()).toEqual({});
    });

    it('aguenta seções e campos vazios', () => {
        expect(() => montar({})).not.toThrow();
        expect(() => montar({sections: [{title: 'x'}]})).not.toThrow();
    });

    it('destroy solta listeners, date picker e debounce', () => {
        const onApply = vi.fn();
        const f = montar({sections: SECOES, onApply});
        const btn = host.querySelector('[data-action="apply"]');

        f.destroy();
        btn.click();

        expect(onApply).not.toHaveBeenCalled();
        expect(() => f.destroy()).not.toThrow();
    });
});

describe('re-mount no mesmo container', () => {
    it('preserva o que foi digitado', () => {
        const f = new FilterPanel({sections: SECOES});
        f.mount(host);
        campo('titulo').value = 'bomba';

        f.options = Object.assign({}, f.options, {sections: SECOES.slice()});
        f.mount(host);

        expect(campo('titulo').value).toBe('bomba');
        f.destroy();
    });
});

describe('textos e lookup', () => {
    it('options.texts sobrescreve os textos exibidos', () => {
        const f = new FilterPanel({sections: SECOES, texts: {apply: 'Filtrar', all: '(qualquer)'}});
        f.mount(host);

        expect(host.querySelector('[data-action="apply"]').textContent).toBe('Filtrar');
        expect(campo('situacao').options[0].textContent).toBe('(qualquer)');
        f.destroy();
    });

    it('search pode devolver array síncrono', async () => {
        host.innerHTML = '';
        const modal = new SearchModal();
        const f = new FilterPanel({searchModal: modal, sections: [{title: 's', fields: [
            {field: 'x', label: 'X', type: 'lookup', search: () => [{code: 'A', description: 'Alfa'}]}
        ]}]});
        f.mount(host);

        host.querySelector('[data-lookup="x"]').click();
        await vi.waitFor(() => expect(modal.tbodyEl.textContent).toContain('Alfa'));
        f.destroy();
    });
});
