import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SkAgendaTecnicos} from '../src/components/SkAgendaTecnicos/SkAgendaTecnicos.js';
import {SkAgendaTecnicosDragDrop} from '../src/components/SkAgendaTecnicos/SkAgendaTecnicosDragDrop.js';

let host;

const LINHAS = [
    {id: 'sem', titulo: 'Sem responsável', semDropTarget: true},
    {id: 't1', titulo: 'Ana Lima', subtitulo: 'Mecânica', badges: ['NR-10', 'Solda']},
    {id: 't2', titulo: 'Bruno Sá'}
];

const COLUNAS = [
    {key: 'backlog', rotuloTopo: 'Não', rotuloDia: 'alocadas', backlog: true},
    {key: '2026-11-23', rotuloTopo: 'SEG', rotuloDia: '23'},
    {key: '2026-11-24', rotuloTopo: 'TER', rotuloDia: '24', hoje: true},
    {key: '2026-11-25', rotuloTopo: 'SÁB', rotuloDia: '25', fimDeSemana: true}
];

const CARTOES = [
    {id: 1, linhaId: 'sem', colunaKey: 'backlog', titulo: 'OS 1001', tag: 'PRV', tagCor: '#22c55e'},
    {id: 2, linhaId: 't1', colunaKey: '2026-11-23', titulo: 'OS 1002', linha2: 'Prensa'},
    {id: 3, linhaId: 't1', colunaKey: '2026-11-23', titulo: 'OS 1003'},
    {id: 4, linhaId: 't2', colunaKey: '2026-11-24', titulo: 'OS 1004',
        atrasada: true, statusTexto: 'Em execução', statusCor: '#3b82f6',
        badges: [{texto: 'Rolamento'}, {texto: 'Correia', faltante: true}]}
];

function montar(options) {
    const a = new SkAgendaTecnicos(options);
    a.mount(host);
    return a;
}

const cartoes = () => [...host.querySelectorAll('[data-cartao]')];
const cartao = (id) => host.querySelector('[data-cartao="' + id + '"]');
const celula = (linhaId, colunaKey) =>
    host.querySelector('[data-celula-linha="' + linhaId + '"][data-celula-coluna="' + colunaKey + '"]');
const linhaEl = (id) => host.querySelector('[data-linha-id="' + id + '"]');

function dragEvent(tipo, dados, extras) {
    const ev = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
    const store = {'text/plain': dados == null ? '' : String(dados)};
    Object.defineProperty(ev, 'dataTransfer', {
        value: {
            setData: (k, v) => { store[k] = v; },
            getData: (k) => store[k] || '',
            effectAllowed: '', dropEffect: ''
        }
    });
    return ev;
}

describe('SkAgendaTecnicos', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('estrutura', () => {
        it('monta cabeçalho e uma linha por item', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(host.querySelectorAll('.sk-agenda-cabecalho-col')).toHaveLength(5); // 1 rótulo + 4
            expect(host.querySelectorAll('.sk-agenda-linha')).toHaveLength(3);
        });

        it('sem colunas, não desenha nada', () => {
            const a = montar();
            a.render(LINHAS, [], CARTOES);

            expect(host.innerHTML).toBe('');
        });

        it('a coluna de backlog é mais larga que a de dia', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const template = linhaEl('t1').style.gridTemplateColumns;
            expect(template).toContain('minmax(200px, 240px)');   // rótulo
            expect(template).toContain('minmax(190px, 230px)');   // backlog
            expect(template).toContain('minmax(120px, 1fr)');     // dia
        });

        it('marca hoje, fim de semana e backlog no cabeçalho', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const cabs = host.querySelectorAll('.sk-agenda-cabecalho .sk-agenda-cabecalho-col');
            expect(cabs[1].className).toContain('sk-agenda-backlog');
            expect(cabs[3].className).toContain('sk-agenda-hoje');
            expect(cabs[4].className).toContain('sk-agenda-fimdesemana');
        });

        it('rótulo da linha com título, subtítulo e badges', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const rotulo = linhaEl('t1').querySelector('.sk-agenda-rotulo-col');
            expect(rotulo.querySelector('.sk-agenda-rotulo-titulo').textContent).toBe('Ana Lima');
            expect(rotulo.querySelector('.sk-agenda-rotulo-subtitulo').textContent).toBe('Mecânica');
            expect(rotulo.querySelectorAll('.sk-agenda-badge')).toHaveLength(2);
        });

        it('linha sem subtítulo nem badges não renderiza os blocos', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, []);

            const rotulo = linhaEl('t2').querySelector('.sk-agenda-rotulo-col');
            expect(rotulo.querySelector('.sk-agenda-rotulo-subtitulo')).toBeNull();
            expect(rotulo.querySelector('.sk-agenda-rotulo-badges')).toBeNull();
        });

        it('escapa título e subtítulo', () => {
            const a = montar();
            a.render([{id: 'x', titulo: '<img src=a>', subtitulo: 'A & B'}], COLUNAS, []);

            expect(host.querySelector('img')).toBeNull();
            expect(host.textContent).toContain('<img src=a>');
        });
    });

    describe('cartões', () => {
        it('empilha N cartões na mesma célula', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(celula('t1', '2026-11-23').querySelectorAll('[data-cartao]')).toHaveLength(2);
        });

        it('monta tag, título, linha2, badges, atrasada e status', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            const c = cartao(4);
            expect(c.querySelector('.sk-agenda-cartao-titulo').textContent).toBe('OS 1004');
            expect(c.querySelectorAll('.sk-agenda-badge')).toHaveLength(2);
            expect(c.querySelector('.sk-agenda-badge--faltante').textContent).toBe('Correia');
            expect(c.querySelector('.sk-agenda-cartao-atrasada').textContent).toContain('Atrasada');
            expect(c.querySelector('.sk-agenda-cartao-status').textContent).toContain('Em execução');

            expect(cartao(2).querySelector('.sk-agenda-cartao-linha2').textContent).toBe('Prensa');
            expect(cartao(1).querySelector('.sk-agenda-cartao-tag').textContent).toBe('PRV');
        });

        it('atrasadaTexto pode ser trocado', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, linhaId: 't1', colunaKey: 'backlog', titulo: 'x',
                    atrasada: true, atrasadaTexto: '3 dias em atraso'}
            ]);

            expect(cartao(9).textContent).toContain('3 dias em atraso');
        });

        it('cor da tag e do status vêm do dado, escapadas', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, linhaId: 't1', colunaKey: 'backlog', titulo: 'x',
                    tag: 'T', tagCor: '" onload="alert(1)', statusTexto: 's', statusCor: '#000'}
            ]);

            const tag = cartao(9).querySelector('.sk-agenda-cartao-tag');
            expect(tag.getAttribute('onload')).toBeNull();
            expect(cartao(9).querySelector('.sk-agenda-status-ponto').style.background).toBe('rgb(0, 0, 0)');
        });

        it('marca o cartão selecionado', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES, {selecionadoId: 2});

            expect(cartao(2).className).toContain('sk-agenda-cartao--selecionado');
            expect(cartao(3).className).not.toContain('--selecionado');
        });

        it('escapa o título do cartão', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, linhaId: 't1', colunaKey: 'backlog', titulo: '<script>x</script>'}
            ]);

            expect(host.querySelector('script')).toBeNull();
        });
    });

    describe('capacidade', () => {
        it('mostra a capacidade da célula pela chave linhaId::colunaKey', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES, {
                capacidadePorCelula: {'t1::2026-11-23': '6h / 8h'}
            });

            expect(celula('t1', '2026-11-23').querySelector('.sk-agenda-capacidade').textContent)
                .toBe('6h / 8h');
        });

        it('backlog nunca mostra capacidade', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES, {
                capacidadePorCelula: {'t1::backlog': '99h'}
            });

            expect(celula('t1', 'backlog').querySelector('.sk-agenda-capacidade')).toBeNull();
        });
    });

    describe('linha que só é origem de arrasto', () => {
        it('semDropTarget recebe a classe e não vira alvo', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(linhaEl('sem').className).toContain('sk-agenda-linha--sem-destino');
            // Sem os data-celula-*, ela nunca casa no dragover/drop.
            expect(celula('sem', 'backlog')).toBeNull();
            expect(celula('t1', 'backlog')).toBeTruthy();
        });

        it('mas os cartões dela continuam arrastáveis', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(cartao(1).getAttribute('draggable')).toBe('true');
        });

        it('drop sobre ela não dispara onMoverCartao', () => {
            const onMoverCartao = vi.fn();
            const a = montar({onMoverCartao});
            a.render(LINHAS, COLUNAS, CARTOES);

            const celulaSem = linhaEl('sem').querySelector('.sk-agenda-celula');
            celulaSem.dispatchEvent(dragEvent('drop', '2'));

            expect(onMoverCartao).not.toHaveBeenCalled();
        });
    });

    describe('eventos', () => {
        it('clicar no cartão dispara onSelecionarCartao', () => {
            const onSelecionarCartao = vi.fn();
            const onClicarCelula = vi.fn();
            const a = montar({onSelecionarCartao, onClicarCelula});
            a.render(LINHAS, COLUNAS, CARTOES);

            cartao(2).click();

            expect(onSelecionarCartao).toHaveBeenCalledWith('2');
            expect(onClicarCelula).not.toHaveBeenCalled();
        });

        it('clicar na célula vazia dispara onClicarCelula', () => {
            const onClicarCelula = vi.fn();
            const a = montar({onClicarCelula});
            a.render(LINHAS, COLUNAS, CARTOES);

            celula('t2', '2026-11-25').click();

            expect(onClicarCelula).toHaveBeenCalledWith('t2', '2026-11-25');
        });

        it('drop dispara onMoverCartao com destino', () => {
            const onMoverCartao = vi.fn();
            const a = montar({onMoverCartao});
            a.render(LINHAS, COLUNAS, CARTOES);

            celula('t2', '2026-11-24').dispatchEvent(dragEvent('drop', '2'));

            expect(onMoverCartao).toHaveBeenCalledWith({
                cartaoId: '2', linhaId: 't2', colunaKey: '2026-11-24'
            });
        });

        it('dragstart marca o cartão, dragend desmarca', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            cartao(2).dispatchEvent(dragEvent('dragstart', null));
            expect(cartao(2).classList.contains('sk-agenda-cartao--arrastando')).toBe(true);

            cartao(2).dispatchEvent(dragEvent('dragend', null));
            expect(cartao(2).classList.contains('sk-agenda-cartao--arrastando')).toBe(false);
        });

        it('dragover realça a célula; dragleave limpa', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            const alvo = celula('t1', '2026-11-24');
            alvo.dispatchEvent(dragEvent('dragover', '2'));
            expect(alvo.classList.contains('sk-agenda-celula--alvo')).toBe(true);

            alvo.dispatchEvent(dragEvent('dragleave', null));
            expect(alvo.classList.contains('sk-agenda-celula--alvo')).toBe(false);
        });

        it('cartão arrastavel:false não recebe draggable', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, [
                {id: 9, linhaId: 't1', colunaKey: 'backlog', titulo: 'x', arrastavel: false}
            ]);

            expect(cartao(9).getAttribute('draggable')).toBeNull();
        });

        it('não publica nada em window (amarra #1 desatada)', () => {
            const a = montar();
            a.render(LINHAS, COLUNAS, CARTOES);

            expect(window.SkAgendaTecnicosCtrl).toBeUndefined();
            expect(host.innerHTML).not.toContain('ondragover=');
            expect(host.innerHTML).not.toContain('window.');
        });
    });

    it('mount repetido não acumula listener', () => {
        const onSelecionarCartao = vi.fn();
        const a = montar({onSelecionarCartao});
        a.render(LINHAS, COLUNAS, CARTOES);
        a.mount(host);

        cartao(2).click();

        expect(onSelecionarCartao).toHaveBeenCalledTimes(1);
    });

    it('destruir solta os listeners', () => {
        const onSelecionarCartao = vi.fn();
        const a = montar({onSelecionarCartao});
        a.render(LINHAS, COLUNAS, CARTOES);
        const alvo = cartao(2);

        a.destruir();
        alvo.click();

        expect(onSelecionarCartao).not.toHaveBeenCalled();
    });

    it('mount sem container não quebra', () => {
        const a = new SkAgendaTecnicos();
        expect(() => a.mount(null)).not.toThrow();
        expect(() => a.render(LINHAS, COLUNAS, CARTOES)).not.toThrow();
    });
});

describe('SkAgendaTecnicosDragDrop', () => {
    const lista = () => [
        {id: 1, linhaId: 't1', colunaKey: '2026-11-23'},
        {id: 2, linhaId: 't2', colunaKey: 'backlog'}
    ];

    it('avisa aposMover com o destino', () => {
        const aposMover = vi.fn();
        const dd = new SkAgendaTecnicosDragDrop({obterCartoes: lista, aposMover});

        const r = dd.moverCartao(1, 't2', '2026-11-24');

        expect(r.ok).toBe(true);
        expect(aposMover).toHaveBeenCalledWith(expect.objectContaining({
            cartaoId: 1, linhaId: 't2', colunaKey: '2026-11-24'
        }));
    });

    it('soltar no mesmo lugar não é movimento', () => {
        const aposMover = vi.fn();
        const dd = new SkAgendaTecnicosDragDrop({obterCartoes: lista, aposMover});

        const r = dd.moverCartao(1, 't1', '2026-11-23');

        expect(r).toEqual({ok: false, motivo: 'sem-mudanca'});
        expect(aposMover).not.toHaveBeenCalled();
    });

    it('mudar só de coluna, ou só de linha, é movimento', () => {
        const aposMover = vi.fn();
        const dd = new SkAgendaTecnicosDragDrop({obterCartoes: lista, aposMover});

        expect(dd.moverCartao(1, 't1', '2026-11-24').ok).toBe(true);
        expect(dd.moverCartao(1, 't2', '2026-11-23').ok).toBe(true);
    });

    it('cartão inexistente não move', () => {
        const aposMover = vi.fn();
        const dd = new SkAgendaTecnicosDragDrop({obterCartoes: lista, aposMover});

        expect(dd.moverCartao(99, 't1', 'x').motivo).toBe('sem-cartao');
        expect(aposMover).not.toHaveBeenCalled();
    });

    it('argumento faltando não move', () => {
        const dd = new SkAgendaTecnicosDragDrop({obterCartoes: lista});

        expect(dd.moverCartao(null, 't1', 'x').ok).toBe(false);
        expect(dd.moverCartao(1, null, 'x').ok).toBe(false);
        expect(dd.moverCartao(1, 't1', null).ok).toBe(false);
    });

    it('sem obterCartoes, qualquer drop é movimento', () => {
        const aposMover = vi.fn();
        const dd = new SkAgendaTecnicosDragDrop({aposMover});

        expect(dd.moverCartao(1, 't1', 'x').ok).toBe(true);
        expect(aposMover).toHaveBeenCalledWith(expect.objectContaining({cartao: null}));
    });

    it('ligarEm conecta a uma agenda', () => {
        const aposMover = vi.fn();
        const agenda = new SkAgendaTecnicos();
        new SkAgendaTecnicosDragDrop({obterCartoes: lista, aposMover}).ligarEm(agenda);

        agenda.options.onMoverCartao({cartaoId: 1, linhaId: 't2', colunaKey: 'x'});

        expect(aposMover).toHaveBeenCalled();
    });

    it('não quebra sem callbacks', () => {
        const dd = new SkAgendaTecnicosDragDrop();
        expect(() => dd.moverCartao(1, 'a', 'b')).not.toThrow();
    });
});
