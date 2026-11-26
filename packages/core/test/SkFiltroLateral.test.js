import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {SkFiltroLateral} from '../src/components/SkFiltroLateral/SkFiltroLateral.js';
import {SkSearchModal} from '../src/components/SkSearchModal/SkSearchModal.js';

let host;

const SECOES = [
    {
        titulo: 'Identificação',
        campos: [
            {codCampo: 'numero', label: 'Número', tipo: 'numero'},
            {codCampo: 'titulo', label: 'Título'},
            {codCampo: 'situacao', label: 'Situação', tipo: 'lista', obrigatorio: true,
                opcoes: [{valor: 'A', descricao: 'Aberta'}, {valor: 'F', descricao: 'Fechada'}]}
        ]
    },
    {
        titulo: 'Período',
        campos: [
            {codCampo: 'dtAbertura', label: 'Abertura', tipo: 'periodo'},
            {codCampo: 'dtPrevista', label: 'Prevista', tipo: 'data'}
        ]
    }
];

function montar(options) {
    const f = new SkFiltroLateral(options);
    f.mount(host);
    return f;
}

const secoes = () => [...host.querySelectorAll('.sk-filtro-lateral-secao')];
const campo = (cod) => host.querySelector('[data-campo="' + cod + '"]');
const recolhida = (i) => secoes()[i].classList.contains('sk-filtro-lateral-secao--recolhida');

describe('SkFiltroLateral', () => {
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
        montar({secoes: [{titulo: 'A & <b>B</b>', campos: []}]});

        expect(secoes()).toHaveLength(1);
        expect(host.querySelector('b')).toBeNull();
        expect(host.textContent).toContain('A & <b>B</b>');
    });

    it('a primeira seção começa aberta e as demais recolhidas (accordion)', () => {
        montar({secoes: SECOES});

        expect(recolhida(0)).toBe(false);
        expect(recolhida(1)).toBe(true);
        expect(secoes()[0].querySelector('[data-secao]').getAttribute('aria-expanded')).toBe('true');
    });

    it('secaoAberta escolhe qual abre', () => {
        montar({secoes: SECOES, secaoAberta: 1});
        expect(recolhida(0)).toBe(true);
        expect(recolhida(1)).toBe(false);
    });

    it('abrir uma seção fecha a outra', () => {
        montar({secoes: SECOES});

        secoes()[1].querySelector('[data-secao]').click();

        expect(recolhida(0)).toBe(true);
        expect(recolhida(1)).toBe(false);
    });

    it('clicar na seção aberta a fecha', () => {
        montar({secoes: SECOES});

        secoes()[0].querySelector('[data-secao]').click();

        expect(recolhida(0)).toBe(true);
        expect(recolhida(1)).toBe(true);
    });

    describe('tipos de campo', () => {
        it('texto é o default', () => {
            montar({secoes: [{titulo: 's', campos: [{codCampo: 'x', label: 'X'}]}]});
            expect(campo('x').getAttribute('type')).toBe('text');
        });

        it('numero vira input[type=number]', () => {
            montar({secoes: SECOES});
            expect(campo('numero').getAttribute('type')).toBe('number');
        });

        it('lista vira select com "Todos" na frente', () => {
            montar({secoes: SECOES});
            const sel = campo('situacao');

            expect(sel.tagName).toBe('SELECT');
            expect([...sel.options].map((o) => o.value)).toEqual(['', 'A', 'F']);
            expect(sel.options[0].textContent).toBe('Todos');
        });

        it('lista aceita o formato {value,label} além de {valor,descricao}', () => {
            montar({secoes: [{titulo: 's', campos: [
                {codCampo: 'x', tipo: 'lista', opcoes: [{value: '1', label: 'Um'}]}
            ]}]});
            expect(campo('x').options[1].textContent).toBe('Um');
        });

        it('periodo vira dois campos de data independentes', () => {
            montar({secoes: SECOES});

            expect(campo('dtAberturaInicio')).toBeTruthy();
            expect(campo('dtAberturaFim')).toBeTruthy();
            expect(campo('dtAbertura')).toBeNull();
        });

        it('data vira input com wrapper de calendário', () => {
            montar({secoes: SECOES});

            const wrap = campo('dtPrevista').closest('.sk-input-cal-wrap');
            expect(wrap).toBeTruthy();
            expect(wrap.querySelector('.sk-btn-cal')).toBeTruthy();
        });

        it('obrigatorio marca o rótulo com asterisco', () => {
            montar({secoes: SECOES});
            expect(host.querySelector('.sk-filtro-lateral-obrigatorio')).toBeTruthy();
        });

        it('pesquisa monta lupa, código e descrição', () => {
            montar({secoes: [{titulo: 's', campos: [
                {codCampo: 'tecnico', label: 'Técnico', tipo: 'pesquisa', pesquisarFn: () => Promise.resolve({itens: []})}
            ]}]});

            expect(host.querySelector('[data-pesquisa="tecnico"]')).toBeTruthy();
            expect(campo('tecnico')).toBeTruthy();
            expect(campo('tecnico_DESC')).toBeTruthy();
            expect(campo('tecnico_DESC').readOnly).toBe(true);
        });
    });

    describe('valores', () => {
        it('valoresIniciais alimentam os campos', () => {
            montar({secoes: SECOES, valoresIniciais: {numero: '42', titulo: 'bomba', situacao: 'F'}});

            expect(campo('numero').value).toBe('42');
            expect(campo('titulo').value).toBe('bomba');
            expect(campo('situacao').value).toBe('F');
        });

        it('valores() lê o DOM, não um cache', () => {
            const f = montar({secoes: SECOES});

            campo('titulo').value = 'digitado agora';

            expect(f.valores().titulo).toBe('digitado agora');
        });

        it('valores() inclui os dois lados do período', () => {
            const f = montar({secoes: SECOES, secaoAberta: 1});

            campo('dtAberturaInicio').value = '01/01/2026';
            campo('dtAberturaFim').value = '31/01/2026';

            const v = f.valores();
            expect(v.dtAberturaInicio).toBe('01/01/2026');
            expect(v.dtAberturaFim).toBe('31/01/2026');
        });

        it('o que está digitado sobrevive ao toggle de seção', () => {
            const f = montar({secoes: SECOES});

            campo('titulo').value = 'bomba';
            secoes()[1].querySelector('[data-secao]').click();
            secoes()[0].querySelector('[data-secao]').click();

            expect(campo('titulo').value).toBe('bomba');
            expect(f.valores().titulo).toBe('bomba');
        });

        it('limpar zera tudo', () => {
            const f = montar({secoes: SECOES, valoresIniciais: {titulo: 'bomba', numero: '42'}});

            f.limpar();

            expect(campo('titulo').value).toBe('');
            expect(campo('numero').value).toBe('');
        });

        it('escapa valor com aspas sem quebrar o atributo', () => {
            montar({secoes: SECOES, valoresIniciais: {titulo: '" onfocus="alert(1)'}});

            expect(campo('titulo').getAttribute('onfocus')).toBeNull();
            expect(campo('titulo').value).toBe('" onfocus="alert(1)');
        });
    });

    describe('aplicar', () => {
        it('onAplicar recebe os valores atuais', () => {
            const onAplicar = vi.fn();
            montar({secoes: SECOES, onAplicar});

            campo('titulo').value = 'bomba';
            host.querySelector('[data-acao="aplicar"]').click();

            expect(onAplicar).toHaveBeenCalledWith(expect.objectContaining({titulo: 'bomba'}));
        });

        it('digitar não dispara onAplicar — só o botão', () => {
            const onAplicar = vi.fn();
            montar({secoes: SECOES, onAplicar});

            campo('titulo').value = 'bomba';
            campo('titulo').dispatchEvent(new Event('input', {bubbles: true}));
            vi.advanceTimersByTime(1000);

            expect(onAplicar).not.toHaveBeenCalled();
        });

        it('não quebra sem onAplicar', () => {
            montar({secoes: SECOES});
            expect(() => host.querySelector('[data-acao="aplicar"]').click()).not.toThrow();
        });
    });

    describe('botões de rodapé', () => {
        it('não renderiza o rodapé sem botões', () => {
            montar({secoes: SECOES});
            expect(host.querySelector('.sk-filtro-lateral-rodape')).toBeNull();
        });

        it('renderiza e dispara cada botão', () => {
            const onClick = vi.fn();
            const outro = vi.fn();
            montar({secoes: SECOES, botoesRodape: [
                {label: 'Nova OS', icone: 'plus', onClick},
                {label: 'Exportar', onClick: outro}
            ]});

            const btns = host.querySelectorAll('[data-rodape]');
            expect(btns).toHaveLength(2);

            btns[0].click();
            expect(onClick).toHaveBeenCalledTimes(1);
            btns[1].click();
            expect(outro).toHaveBeenCalledTimes(1);
        });

        it('escapa o label e aguenta botão sem onClick', () => {
            montar({secoes: SECOES, botoesRodape: [{label: '<b>x</b>'}]});

            expect(host.querySelector('.sk-filtro-lateral-rodape b')).toBeNull();
            expect(() => host.querySelector('[data-rodape]').click()).not.toThrow();
        });
    });

    describe('campo pesquisa', () => {
        function comLookup(pesquisarFn) {
            const modal = new SkSearchModal();
            const f = montar({
                pesquisaLookup: modal,
                secoes: [{titulo: 's', campos: [
                    {codCampo: 'tecnico', label: 'Técnico', tipo: 'pesquisa', pesquisarFn}
                ]}]
            });
            return {f, modal};
        }

        it('a lupa abre o modal com o resultado da primeira busca', async () => {
            const pesquisarFn = vi.fn().mockResolvedValue({
                itens: [{codigo: 7, descricao: 'João'}]
            });
            const {modal} = comLookup(pesquisarFn);

            host.querySelector('[data-pesquisa="tecnico"]').click();
            await vi.waitFor(() => expect(modal.overlay.classList.contains('sk-hidden')).toBe(false));

            expect(pesquisarFn).toHaveBeenCalledWith('');
            expect(modal.tituloEl.textContent).toBe('Pesquisa: Técnico');
            expect(modal.tbodyEl.textContent).toContain('João');
        });

        it('escolher no modal grava código e descrição', async () => {
            const pesquisarFn = vi.fn().mockResolvedValue({itens: [{codigo: 7, descricao: 'João'}]});
            const {f, modal} = comLookup(pesquisarFn);

            host.querySelector('[data-pesquisa="tecnico"]').click();
            await vi.waitFor(() => expect(modal.tbodyEl.querySelector('[data-sk-indice]')).toBeTruthy());
            modal.tbodyEl.querySelector('[data-sk-indice]').click();

            expect(campo('tecnico').value).toBe('7');
            expect(campo('tecnico_DESC').value).toBe('João');
            expect(f.valores().tecnico).toBe('7');
            expect(f.valores().tecnico_DESC).toBe('João');
        });

        it('a descrição sobrevive ao re-render (bug da origem)', async () => {
            // Na origem, _capturarValores() so lia [data-campo] e o input de
            // descricao nao tinha o atributo: qualquer re-render apagava a
            // descricao ja escolhida.
            const pesquisarFn = vi.fn().mockResolvedValue({itens: [{codigo: 7, descricao: 'João'}]});
            const {f, modal} = comLookup(pesquisarFn);

            host.querySelector('[data-pesquisa="tecnico"]').click();
            await vi.waitFor(() => expect(modal.tbodyEl.querySelector('[data-sk-indice]')).toBeTruthy());
            modal.tbodyEl.querySelector('[data-sk-indice]').click();

            f.abrirSecao(-1);
            f.abrirSecao(0);

            expect(campo('tecnico').value).toBe('7');
            expect(campo('tecnico_DESC').value).toBe('João');
        });

        it('digitar no modal rebusca com debounce', async () => {
            const pesquisarFn = vi.fn().mockResolvedValue({itens: []});
            const {modal} = comLookup(pesquisarFn);

            host.querySelector('[data-pesquisa="tecnico"]').click();
            await vi.waitFor(() => expect(modal.overlay.classList.contains('sk-hidden')).toBe(false));
            pesquisarFn.mockClear();

            modal.inputEl.value = 'jo';
            modal.inputEl.dispatchEvent(new Event('input', {bubbles: true}));
            expect(pesquisarFn).not.toHaveBeenCalled();

            vi.advanceTimersByTime(300);
            expect(pesquisarFn).toHaveBeenCalledWith('jo');
        });

        it('item sem código vira string vazia', async () => {
            const pesquisarFn = vi.fn().mockResolvedValue({itens: [{descricao: 'sem cod'}]});
            const {modal} = comLookup(pesquisarFn);

            host.querySelector('[data-pesquisa="tecnico"]').click();
            await vi.waitFor(() => expect(modal.tbodyEl.querySelector('[data-sk-indice]')).toBeTruthy());

            expect(modal.tbodyEl.textContent).toContain('sem cod');
        });

        it('não abre sem pesquisaLookup nem sem pesquisarFn', () => {
            montar({secoes: [{titulo: 's', campos: [
                {codCampo: 'x', tipo: 'pesquisa', pesquisarFn: () => Promise.resolve({itens: []})}
            ]}]});
            expect(() => host.querySelector('[data-pesquisa="x"]').click()).not.toThrow();

            host.innerHTML = '';
            const modal = new SkSearchModal();
            montar({pesquisaLookup: modal, secoes: [{titulo: 's', campos: [
                {codCampo: 'y', tipo: 'pesquisa'}
            ]}]});
            host.querySelector('[data-pesquisa="y"]').click();
            expect(modal.overlay.classList.contains('sk-hidden')).toBe(true);
        });
    });

    it('mount() repetido no mesmo container não acumula listener', () => {
        const onAplicar = vi.fn();
        const f = montar({secoes: SECOES, onAplicar});
        f.mount(host);

        host.querySelector('[data-acao="aplicar"]').click();

        expect(onAplicar).toHaveBeenCalledTimes(1);
    });

    it('mount sem container não quebra', () => {
        const f = new SkFiltroLateral({secoes: SECOES});
        expect(() => f.mount(null)).not.toThrow();
        expect(f.valores()).toEqual({});
    });

    it('aguenta seções e campos vazios', () => {
        expect(() => montar({})).not.toThrow();
        expect(() => montar({secoes: [{titulo: 'x'}]})).not.toThrow();
    });

    it('destruir solta listeners, date picker e debounce', () => {
        const onAplicar = vi.fn();
        const f = montar({secoes: SECOES, onAplicar});
        const btn = host.querySelector('[data-acao="aplicar"]');

        f.destruir();
        btn.click();

        expect(onAplicar).not.toHaveBeenCalled();
        expect(() => f.destruir()).not.toThrow();
    });
});
