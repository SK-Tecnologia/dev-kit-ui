import {describe, it, expect, vi, beforeEach} from 'vitest';
import {
    SkCamposDinamicos, montar, montarCampo, campoDescricaoPadrao, formatarDataExibicao
} from '../src/components/SkCamposDinamicos/SkCamposDinamicos.js';

let host;

const GRUPOS = [
    {
        titulo: 'Identificação',
        campos: [
            {nomeCampo: 'NUMOS', rotulo: 'Número', tipo: 'INTEIRO', somenteLeitura: true},
            {nomeCampo: 'TITULO', rotulo: 'Título', obrigatorio: true},
            {nomeCampo: 'PRIORIDADE', rotulo: 'Prioridade', tipo: 'LISTA',
                opcoesCombo: [{valor: 'A', descricao: 'Alta'}, {valor: 'B', descricao: 'Baixa'}]}
        ]
    },
    {
        titulo: 'Datas e valores',
        campos: [
            {nomeCampo: 'DTABERTURA', rotulo: 'Abertura', tipo: 'DATA'},
            {nomeCampo: 'DTFIM', rotulo: 'Fim', tipo: 'DATA_HORA'},
            {nomeCampo: 'HRINICIO', rotulo: 'Hora', tipo: 'HORA'},
            {nomeCampo: 'CUSTO', rotulo: 'Custo', tipo: 'DECIMAL'},
            {nomeCampo: 'OBS', rotulo: 'Observação', tipo: 'CLOB'}
        ]
    },
    {
        titulo: 'Vínculos',
        campos: [
            {nomeCampo: 'CODMAP', rotulo: 'Equipamento', tipo: 'PESQUISA'},
            {nomeCampo: 'CODPLN', rotulo: 'Plano', pesquisa: true}
        ]
    }
];

function montarComp(options) {
    const c = new SkCamposDinamicos(options);
    c.mount(host);
    return c;
}

const campo = (nome) => host.querySelector('[data-campo="' + nome + '"]');

describe('campoDescricaoPadrao', () => {
    it('COD<X> vira DESCR<X>', () => {
        // Substitui o mapa fixo da origem, que listava CODMAP/CODCHECK/
        // CODPLN/CODUSUTEC/CODPARCTERC um a um — todos seguindo esta regra.
        expect(campoDescricaoPadrao('CODMAP')).toBe('DESCRMAP');
        expect(campoDescricaoPadrao('CODCHECK')).toBe('DESCRCHECK');
        expect(campoDescricaoPadrao('CODPLN')).toBe('DESCRPLN');
        expect(campoDescricaoPadrao('CODUSUTEC')).toBe('DESCRUSUTEC');
        expect(campoDescricaoPadrao('CODPARCTERC')).toBe('DESCRPARCTERC');
    });

    it('campo que não começa com COD não tem descrição derivada', () => {
        expect(campoDescricaoPadrao('TITULO')).toBeNull();
        expect(campoDescricaoPadrao('COD')).toBeNull();
        expect(campoDescricaoPadrao('')).toBeNull();
        expect(campoDescricaoPadrao(null)).toBeNull();
    });
});

describe('formatarDataExibicao', () => {
    it('formata dd/mm/aaaa e com hora', () => {
        expect(formatarDataExibicao('2026-11-12T08:08:42')).toBe('12/11/2026');
        expect(formatarDataExibicao('2026-11-12T08:08:42', true)).toBe('12/11/2026 08:08');
    });

    it('entende o formato cru do Gson', () => {
        // E o valor que chega do backend sem adapter customizado.
        expect(formatarDataExibicao('Nov 12, 2026 8:08:42 AM')).toBe('12/11/2026');
    });

    it('valor vazio vira string vazia', () => {
        expect(formatarDataExibicao(null)).toBe('');
        expect(formatarDataExibicao(undefined)).toBe('');
        expect(formatarDataExibicao('')).toBe('');
    });

    it('valor que não parseia volta como veio, não como "Invalid Date"', () => {
        expect(formatarDataExibicao('não é data')).toBe('não é data');
    });

    it('zero-pad em dia, mês, hora e minuto', () => {
        expect(formatarDataExibicao('2026-01-05T09:07:00', true)).toBe('05/01/2026 09:07');
    });
});

describe('SkCamposDinamicos', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('estrutura', () => {
        it('monta um bloco por grupo, com título', () => {
            montarComp({grupos: GRUPOS, dados: {}});

            expect(host.querySelectorAll('.sk-campos-dinamicos-grupo')).toHaveLength(3);
            expect(host.querySelector('.sk-campos-dinamicos-grupo-titulo').textContent)
                .toBe('Identificação');
        });

        it('grupo sem título não renderiza o cabeçalho', () => {
            montarComp({grupos: [{campos: [{nomeCampo: 'X'}]}], dados: {}});
            expect(host.querySelector('.sk-campos-dinamicos-grupo-titulo')).toBeNull();
        });

        it('estado vazio sem grupos', () => {
            montarComp({grupos: [], dados: {}});
            expect(host.textContent).toContain('Nenhum campo configurado nesta aba.');
        });

        it('texto de vazio próprio, escapado', () => {
            montarComp({grupos: [], vazio: 'Sem campos <b>aqui</b>'});
            expect(host.querySelector('b')).toBeNull();
            expect(host.textContent).toContain('Sem campos <b>aqui</b>');
        });

        it('rótulo usa rotulo, descricao, label ou o nome do campo', () => {
            montarComp({grupos: [{campos: [
                {nomeCampo: 'A', rotulo: 'Por rotulo'},
                {nomeCampo: 'B', descricao: 'Por descricao'},
                {nomeCampo: 'C', label: 'Por label'},
                {nomeCampo: 'D'}
            ]}], dados: {}});

            const labels = [...host.querySelectorAll('.sk-form-label')].map((l) => l.textContent.trim());
            expect(labels).toEqual(['Por rotulo', 'Por descricao', 'Por label', 'D']);
        });

        it('obrigatório marca o rótulo com asterisco', () => {
            montarComp({grupos: GRUPOS, dados: {}});
            expect(host.querySelectorAll('.sk-campos-dinamicos-obrigatorio')).toHaveLength(1);
        });

        it('escapa o rótulo', () => {
            montarComp({grupos: [{campos: [{nomeCampo: 'A', rotulo: '<img src=x>'}]}], dados: {}});
            expect(host.querySelector('img')).toBeNull();
        });
    });

    describe('tipos de campo', () => {
        it('texto é o default', () => {
            montarComp({grupos: GRUPOS, dados: {}});
            expect(campo('TITULO').getAttribute('type')).toBe('text');
        });

        it('INTEIRO e DECIMAL viram number, só o decimal com step', () => {
            montarComp({grupos: GRUPOS, dados: {}});

            expect(campo('NUMOS').getAttribute('type')).toBe('number');
            expect(campo('NUMOS').getAttribute('step')).toBeNull();
            expect(campo('CUSTO').getAttribute('step')).toBe('0.01');
        });

        it('LISTA vira select com "Selecione..." e marca o valor atual', () => {
            montarComp({grupos: GRUPOS, dados: {PRIORIDADE: 'B'}});

            const sel = campo('PRIORIDADE');
            expect(sel.tagName).toBe('SELECT');
            expect(sel.options[0].textContent).toBe('Selecione...');
            expect(sel.value).toBe('B');
        });

        it('LISTA aceita {value,label} além de {valor,descricao}', () => {
            montarComp({grupos: [{campos: [
                {nomeCampo: 'X', tipo: 'LISTA', opcoes: [{value: '1', label: 'Um'}]}
            ]}], dados: {}});

            expect(campo('X').options[1].textContent).toBe('Um');
        });

        it('CLOB vira textarea', () => {
            montarComp({grupos: GRUPOS, dados: {OBS: 'linha 1'}});

            expect(campo('OBS').tagName).toBe('TEXTAREA');
            expect(campo('OBS').value).toBe('linha 1');
        });

        it('</textarea> no valor não escapa da tag', () => {
            // Na origem, o conteudo do textarea passava pela funcao de ATRIBUTO,
            // que nao escapava `<`: um `</textarea>` fechava a tag e derramava
            // o resto como markup.
            montarComp({grupos: [{campos: [{nomeCampo: 'X', tipo: 'CLOB'}]}],
                dados: {X: '</textarea><img src=a onerror=alert(1)>'}});

            expect(host.querySelector('img')).toBeNull();
            expect(campo('X').value).toBe('</textarea><img src=a onerror=alert(1)>');
        });

        it('DATA, DATA_HORA e HORA ganham wrapper de calendário com o tipo certo', () => {
            montarComp({grupos: GRUPOS, dados: {}});

            const wrap = (nome) => campo(nome).closest('.sk-input-cal-wrap');
            expect(wrap('DTABERTURA').getAttribute('data-tipo-data')).toBe('DATA');
            expect(wrap('DTFIM').getAttribute('data-tipo-data')).toBe('DATA_HORA');
            expect(wrap('HRINICIO').getAttribute('data-tipo-data')).toBe('HORA');
            expect(wrap('DTABERTURA').querySelector('.sk-btn-cal')).toBeTruthy();
        });

        it('placeholder de data varia com o tipo', () => {
            montarComp({grupos: GRUPOS, dados: {}});

            expect(campo('DTABERTURA').getAttribute('placeholder')).toBe('dd/mm/aaaa');
            expect(campo('DTFIM').getAttribute('placeholder')).toBe('dd/mm/aaaa hh:mm');
            expect(campo('HRINICIO').getAttribute('placeholder')).toBe('hh:mm');
        });

        it('camposComHora força a hora num campo DATA', () => {
            montarComp({
                grupos: GRUPOS,
                dados: {DTABERTURA: '2026-11-12T08:08:42'},
                camposComHora: ['DTABERTURA']
            });

            expect(campo('DTABERTURA').value).toBe('12/11/2026 08:08');
            expect(campo('DTABERTURA').getAttribute('placeholder')).toBe('dd/mm/aaaa hh:mm');
        });

        it('HORA não passa pela formatação de data', () => {
            montarComp({grupos: GRUPOS, dados: {HRINICIO: '08:30'}});
            expect(campo('HRINICIO').value).toBe('08:30');
        });
    });

    describe('campo de pesquisa', () => {
        it('monta lupa, código e descrição', () => {
            montarComp({grupos: GRUPOS, dados: {CODMAP: '7', DESCRMAP: 'Prensa'}});

            expect(host.querySelector('[data-campo-lupa="CODMAP"]')).toBeTruthy();
            expect(campo('CODMAP').value).toBe('7');
            expect(campo('DESCRMAP').value).toBe('Prensa');
            expect(campo('DESCRMAP').readOnly).toBe(true);
        });

        it('pesquisa:true equivale a tipo PESQUISA', () => {
            montarComp({grupos: GRUPOS, dados: {}});
            expect(host.querySelector('[data-campo-lupa="CODPLN"]')).toBeTruthy();
        });

        it('a lupa só habilita para quem está em camposComLupa', () => {
            montarComp({grupos: GRUPOS, dados: {}, camposComLupa: ['CODMAP']});

            expect(host.querySelector('[data-campo-lupa="CODMAP"]').disabled).toBe(false);
            expect(host.querySelector('[data-campo-lupa="CODPLN"]').disabled).toBe(true);
        });

        it('campo somenteLeitura desabilita a lupa mesmo estando na lista', () => {
            montarComp({
                grupos: [{campos: [{nomeCampo: 'CODMAP', tipo: 'PESQUISA', somenteLeitura: true}]}],
                dados: {}, camposComLupa: ['CODMAP']
            });

            expect(host.querySelector('[data-campo-lupa="CODMAP"]').disabled).toBe(true);
        });

        it('clicar na lupa habilitada dispara aoAbrirLupa', () => {
            const aoAbrirLupa = vi.fn();
            montarComp({grupos: GRUPOS, dados: {}, camposComLupa: ['CODMAP'], aoAbrirLupa});

            host.querySelector('[data-campo-lupa="CODMAP"]').click();

            expect(aoAbrirLupa).toHaveBeenCalledWith('CODMAP');
        });

        it('lupa desabilitada não dispara', () => {
            const aoAbrirLupa = vi.fn();
            montarComp({grupos: GRUPOS, dados: {}, aoAbrirLupa});

            host.querySelector('[data-campo-lupa="CODMAP"]').click();

            expect(aoAbrirLupa).not.toHaveBeenCalled();
        });

        it('descricaoPorCampo pode ser objeto ou função', () => {
            montarComp({
                grupos: [{campos: [{nomeCampo: 'XPTO', tipo: 'PESQUISA'}]}],
                dados: {NOME_XPTO: 'Valor'},
                descricaoPorCampo: {XPTO: 'NOME_XPTO'}
            });
            expect(campo('NOME_XPTO').value).toBe('Valor');

            host.innerHTML = '';
            montarComp({
                grupos: [{campos: [{nomeCampo: 'XPTO', tipo: 'PESQUISA'}]}],
                dados: {OUTRO: 'Fn'},
                descricaoPorCampo: () => 'OUTRO'
            });
            expect(campo('OUTRO').value).toBe('Fn');
        });

        it('campo sem descrição derivada não ganha data-campo na descrição', () => {
            montarComp({grupos: [{campos: [{nomeCampo: 'XPTO', tipo: 'PESQUISA'}]}], dados: {}});

            const desc = host.querySelector('.sk-campos-dinamicos-lookup-desc');
            expect(desc.getAttribute('data-campo')).toBeNull();
        });
    });

    describe('valores e eventos', () => {
        it('change grava em dados e avisa onCampoAlterado', () => {
            const dados = {TITULO: 'antes'};
            const onCampoAlterado = vi.fn();
            montarComp({grupos: GRUPOS, dados, onCampoAlterado});

            campo('TITULO').value = 'depois';
            campo('TITULO').dispatchEvent(new Event('change', {bubbles: true}));

            expect(dados.TITULO).toBe('depois');
            expect(onCampoAlterado).toHaveBeenCalledWith('TITULO', 'depois');
        });

        it('campo somenteLeitura não grava', () => {
            const dados = {NUMOS: '1'};
            const onCampoAlterado = vi.fn();
            montarComp({grupos: GRUPOS, dados, onCampoAlterado});

            campo('NUMOS').value = '999';
            campo('NUMOS').dispatchEvent(new Event('change', {bubbles: true}));

            expect(dados.NUMOS).toBe('1');
            expect(onCampoAlterado).not.toHaveBeenCalled();
        });

        it('valores() lê o DOM, inclusive o não commitado', () => {
            const c = montarComp({grupos: GRUPOS, dados: {}});

            campo('TITULO').value = 'digitado';

            expect(c.valores().TITULO).toBe('digitado');
        });

        it('somenteLeitura marca readonly/disabled conforme o tipo', () => {
            montarComp({grupos: [{campos: [
                {nomeCampo: 'A', somenteLeitura: true},
                {nomeCampo: 'B', tipo: 'LISTA', somenteLeitura: true, opcoesCombo: []},
                {nomeCampo: 'C', tipo: 'CLOB', somenteLeitura: true}
            ]}], dados: {}});

            expect(campo('A').readOnly).toBe(true);
            expect(campo('B').disabled).toBe(true);
            expect(campo('C').readOnly).toBe(true);
        });

        it('placeholders por campo', () => {
            montarComp({
                grupos: GRUPOS, dados: {},
                placeholders: {NUMOS: 'Gerado ao salvar'}
            });

            expect(campo('NUMOS').getAttribute('placeholder')).toBe('Gerado ao salvar');
        });

        it('escapa valor com aspas sem quebrar o atributo', () => {
            montarComp({grupos: GRUPOS, dados: {TITULO: '" onfocus="alert(1)'}});

            expect(campo('TITULO').getAttribute('onfocus')).toBeNull();
            expect(campo('TITULO').value).toBe('" onfocus="alert(1)');
        });
    });

    describe('prefixo de id', () => {
        it('usa sk-campo- por padrão', () => {
            montarComp({grupos: GRUPOS, dados: {}});
            expect(campo('DTABERTURA').id).toBe('sk-campo-DTABERTURA');
        });

        it('prefixoId pode ser trocado', () => {
            // Na origem era 'os_data_' fixo — "os" de Ordem de Serviço, dentro
            // de um componente genérico.
            montarComp({grupos: GRUPOS, dados: {}, prefixoId: 'minhatela-'});
            expect(campo('DTABERTURA').id).toBe('minhatela-DTABERTURA');
        });
    });

    describe('ciclo de vida', () => {
        it('mount repetido não acumula listener', () => {
            const onCampoAlterado = vi.fn();
            const c = montarComp({grupos: GRUPOS, dados: {}, onCampoAlterado});
            c.mount(host);

            campo('TITULO').value = 'x';
            campo('TITULO').dispatchEvent(new Event('change', {bubbles: true}));

            expect(onCampoAlterado).toHaveBeenCalledTimes(1);
        });

        it('destruir solta listeners e date picker', () => {
            const onCampoAlterado = vi.fn();
            const c = montarComp({grupos: GRUPOS, dados: {}, onCampoAlterado});
            const alvo = campo('TITULO');

            c.destruir();
            alvo.value = 'x';
            alvo.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onCampoAlterado).not.toHaveBeenCalled();
            expect(() => c.destruir()).not.toThrow();
            expect(c.valores()).toEqual({});
        });

        it('mount sem container não quebra', () => {
            const c = new SkCamposDinamicos({grupos: GRUPOS});
            expect(() => c.mount(null)).not.toThrow();
        });

        it('aguenta options vazias', () => {
            expect(() => montarComp({})).not.toThrow();
            expect(() => montarComp({grupos: [{titulo: 'x'}]})).not.toThrow();
        });
    });

    describe('funções puras', () => {
        it('montar devolve HTML sem precisar de instância', () => {
            const html = montar(GRUPOS, {TITULO: 'x'});

            expect(html).toContain('data-campo="TITULO"');
            expect(html).toContain('Identificação');
        });

        it('montarCampo devolve um campo só', () => {
            const html = montarCampo({nomeCampo: 'A', rotulo: 'Rótulo'}, {A: '1'});

            expect(html).toContain('data-campo="A"');
            expect(html).toContain('Rótulo');
        });

        it('aguentam argumentos vazios', () => {
            expect(montar()).toContain('Nenhum campo configurado');
            expect(() => montarCampo({nomeCampo: 'A'}, {})).not.toThrow();
        });
    });
});
