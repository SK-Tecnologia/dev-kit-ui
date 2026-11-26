import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SkDataGrid} from '../src/components/SkDataGrid/SkDataGrid.js';
import {medir} from './helpers.js';

let host;

const COLUNAS = [
    {codCampo: 'NUMERO', label: 'Número', ordem: 1},
    {codCampo: 'TITULO', label: 'Título', ordem: 2},
    {codCampo: 'CUSTO', label: 'Custo', ordem: 3}
];

const LINHAS = [
    {SEQUENCIA: 1, NUMERO: 1001, TITULO: 'Troca de rolamento', CUSTO: 150.5},
    {SEQUENCIA: 2, NUMERO: 1002, TITULO: 'Lubrificação', CUSTO: 40},
    {SEQUENCIA: 3, NUMERO: 1003, TITULO: 'Alinhamento', CUSTO: 300}
];

function montar(options) {
    const g = new SkDataGrid({colunas: COLUNAS, linhas: LINHAS, ...options});
    g.mount(host);
    return g;
}

const ths = () => [...host.querySelectorAll('.sk-data-grid-th')];
const trs = () => [...host.querySelectorAll('.sk-data-grid-tr')];
const celulas = (i) => [...trs()[i].querySelectorAll('.sk-data-grid-td')].map((td) => td.textContent.trim());
const colunaTextos = (cod) => trs().map(
    (tr) => tr.querySelector('[data-coluna="' + cod + '"]').textContent.trim()
);

function dragEvent(tipo, dados, extras) {
    const ev = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
    const store = {'text/plain': dados == null ? '' : String(dados)};
    Object.defineProperty(ev, 'dataTransfer', {
        value: {
            setData: (k, v) => { store[k] = v; },
            getData: (k) => store[k] || '',
            effectAllowed: '',
            dropEffect: ''
        }
    });
    return ev;
}

describe('SkDataGrid', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        localStorage.clear();
    });

    describe('render', () => {
        it('monta cabeçalho e uma linha por registro', () => {
            montar();

            expect(host.querySelector('table')).toBeTruthy();
            expect(trs()).toHaveLength(3);
            expect(celulas(0)).toContain('1001');
            expect(celulas(0)).toContain('Troca de rolamento');
        });

        it('respeita ordem e visibilidade das colunas', () => {
            montar({colunas: [
                {codCampo: 'C', label: 'Terceira', ordem: 3},
                {codCampo: 'A', label: 'Primeira', ordem: 1},
                {codCampo: 'X', label: 'Oculta', ordem: 2, visivel: false}
            ]});

            const labels = ths().map((th) => th.textContent.trim());
            expect(labels[0]).toContain('Primeira');
            expect(labels[1]).toContain('Terceira');
            expect(host.textContent).not.toContain('Oculta');
        });

        it('renderiza o estado vazio com colspan', () => {
            montar({linhas: []});

            const vazio = host.querySelector('.sk-data-grid-vazio');
            expect(vazio.textContent).toBe('Nenhum registro');
            expect(Number(vazio.getAttribute('colspan'))).toBeGreaterThanOrEqual(3);
        });

        it('aceita texto de vazio próprio e o escapa', () => {
            montar({linhas: [], vazio: 'Nada <b>aqui</b>'});
            expect(host.querySelector('.sk-data-grid-vazio b')).toBeNull();
            expect(host.textContent).toContain('Nada <b>aqui</b>');
        });

        it('usa formatar() no texto da célula', () => {
            montar({colunas: [{codCampo: 'CUSTO', label: 'Custo',
                formatar: (l) => 'R$ ' + l.CUSTO.toFixed(2)}]});

            expect(colunaTextos('CUSTO')).toEqual(['R$ 150.50', 'R$ 40.00', 'R$ 300.00']);
        });

        it('escapa label e valor por padrão', () => {
            montar({
                colunas: [{codCampo: 'X', label: '<img src=a>'}],
                linhas: [{SEQUENCIA: 1, X: '<script>alert(1)</script>'}]
            });

            expect(host.querySelector('img')).toBeNull();
            expect(host.querySelector('script')).toBeNull();
            expect(host.textContent).toContain('<img src=a>');
        });

        it('html:true deixa formatar() devolver markup', () => {
            montar({colunas: [{codCampo: 'X', label: 'X', html: true,
                formatar: () => '<b class="tag">ok</b>'}],
                linhas: [{SEQUENCIA: 1, X: 1}]});

            expect(host.querySelector('b.tag')).toBeTruthy();
        });

        it('valor nulo vira célula vazia', () => {
            montar({linhas: [{SEQUENCIA: 1, NUMERO: null, TITULO: undefined, CUSTO: 0}]});
            expect(colunaTextos('NUMERO')).toEqual(['']);
            expect(colunaTextos('CUSTO')).toEqual(['0']);
        });

        it('chaveLinha troca a chave usada', () => {
            montar({chaveLinha: (l) => l.NUMERO});
            expect(trs()[0].getAttribute('data-linha')).toBe('1001');
        });
    });

    describe('seleção simples', () => {
        it('clique seleciona e devolve a linha', () => {
            const onSelecionarLinha = vi.fn();
            const g = montar({onSelecionarLinha});

            trs()[1].click();

            expect(onSelecionarLinha).toHaveBeenCalledWith(LINHAS[1]);
            expect(g.options.linhaSelecionadaChave).toBe('2');
            expect(trs()[1].classList.contains('sk-data-grid-tr--selecionada')).toBe(true);
        });

        it('clicar de novo desseleciona e devolve null', () => {
            const onSelecionarLinha = vi.fn();
            const g = montar({onSelecionarLinha});

            trs()[1].click();
            trs()[1].click();

            expect(onSelecionarLinha).toHaveBeenLastCalledWith(null);
            expect(g.options.linhaSelecionadaChave).toBeNull();
        });

        it('duplo clique dispara onAbrirLinha', () => {
            const onAbrirLinha = vi.fn();
            montar({onAbrirLinha});

            trs()[2].dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));

            expect(onAbrirLinha).toHaveBeenCalledWith(LINHAS[2]);
        });

        it('sem onAbrirLinha, duplo clique não faz nada a mais', () => {
            const onSelecionarLinha = vi.fn();
            montar({onSelecionarLinha});

            expect(() => trs()[0].dispatchEvent(new MouseEvent('dblclick', {bubbles: true})))
                .not.toThrow();
        });
    });

    describe('seleção múltipla', () => {
        it('não renderiza a coluna de checkbox por padrão', () => {
            montar();
            expect(host.querySelector('[data-selecao]')).toBeNull();
        });

        it('marca uma linha e notifica', () => {
            const onAlterarSelecaoMultipla = vi.fn();
            montar({selecaoMultipla: true, onAlterarSelecaoMultipla});

            const cb = host.querySelector('[data-selecao="linha"]');
            cb.checked = true;
            cb.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onAlterarSelecaoMultipla).toHaveBeenCalledWith(['1']);
        });

        it('desmarca removendo só aquela chave', () => {
            const onAlterarSelecaoMultipla = vi.fn();
            montar({selecaoMultipla: true, linhasSelecionadasChaves: ['1', '2'], onAlterarSelecaoMultipla});

            const cb = host.querySelector('[data-selecao="linha"]');
            cb.checked = false;
            cb.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onAlterarSelecaoMultipla).toHaveBeenCalledWith(['2']);
        });

        it('"todas" marca só as linhas exibidas e preserva as de fora', () => {
            const onAlterarSelecaoMultipla = vi.fn();
            const g = montar({
                selecaoMultipla: true,
                linhasSelecionadasChaves: ['99'],
                onAlterarSelecaoMultipla
            });
            g.filtros.TITULO = {condicao: 'contem', valorCondicao: 'lubri'};
            g.mount(host);

            const todas = host.querySelector('[data-selecao="todas"]');
            todas.checked = true;
            todas.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onAlterarSelecaoMultipla).toHaveBeenCalledWith(['99', '2']);
        });

        it('"todas" desmarcando remove só as exibidas', () => {
            const onAlterarSelecaoMultipla = vi.fn();
            montar({
                selecaoMultipla: true,
                linhasSelecionadasChaves: ['1', '2', '3', '99'],
                onAlterarSelecaoMultipla
            });

            const todas = host.querySelector('[data-selecao="todas"]');
            todas.checked = false;
            todas.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onAlterarSelecaoMultipla).toHaveBeenCalledWith(['99']);
        });

        it('o checkbox do cabeçalho fica indeterminado em seleção parcial', () => {
            montar({selecaoMultipla: true, linhasSelecionadasChaves: ['1']});

            const todas = host.querySelector('[data-selecao="todas"]');
            expect(todas.indeterminate).toBe(true);
            expect(todas.checked).toBe(false);
        });

        it('o checkbox do cabeçalho fica marcado com tudo selecionado', () => {
            montar({selecaoMultipla: true, linhasSelecionadasChaves: ['1', '2', '3']});

            const todas = host.querySelector('[data-selecao="todas"]');
            expect(todas.checked).toBe(true);
            expect(todas.indeterminate).toBe(false);
        });

        it('clicar no checkbox não seleciona nem abre a linha', () => {
            const onSelecionarLinha = vi.fn();
            const onAbrirLinha = vi.fn();
            montar({selecaoMultipla: true, onSelecionarLinha, onAbrirLinha});

            host.querySelector('[data-selecao="linha"]').click();

            expect(onSelecionarLinha).not.toHaveBeenCalled();
            expect(onAbrirLinha).not.toHaveBeenCalled();
        });
    });

    describe('ordenação', () => {
        it('clique no cabeçalho alterna ASC, DESC e nenhuma', () => {
            const onOrdenar = vi.fn();
            montar({onOrdenar});

            const btn = () => host.querySelector('[data-ordenar="CUSTO"]');

            btn().click();
            expect(onOrdenar).toHaveBeenLastCalledWith({codCampo: 'CUSTO', direcao: 'ASC'});
            expect(colunaTextos('CUSTO')).toEqual(['40', '150.5', '300']);

            btn().click();
            expect(onOrdenar).toHaveBeenLastCalledWith({codCampo: 'CUSTO', direcao: 'DESC'});
            expect(colunaTextos('CUSTO')).toEqual(['300', '150.5', '40']);

            btn().click();
            expect(onOrdenar).toHaveBeenLastCalledWith(null);
            expect(colunaTextos('CUSTO')).toEqual(['150.5', '40', '300']);
        });

        it('trocar de coluna recomeça em ASC', () => {
            montar();

            host.querySelector('[data-ordenar="CUSTO"]').click();
            host.querySelector('[data-ordenar="CUSTO"]').click();
            host.querySelector('[data-ordenar="TITULO"]').click();

            expect(colunaTextos('TITULO')).toEqual(
                ['Alinhamento', 'Lubrificação', 'Troca de rolamento']
            );
        });

        it('ordena texto com acento pela regra do pt-BR', () => {
            montar({linhas: [
                {SEQUENCIA: 1, TITULO: 'Óleo'},
                {SEQUENCIA: 2, TITULO: 'Água'},
                {SEQUENCIA: 3, TITULO: 'Bomba'}
            ]});

            host.querySelector('[data-ordenar="TITULO"]').click();
            expect(colunaTextos('TITULO')).toEqual(['Água', 'Bomba', 'Óleo']);
        });

        it('ordena pelo valor BRUTO, não pelo formatar', () => {
            montar({colunas: [{codCampo: 'CUSTO', label: 'Custo',
                formatar: (l) => 'R$ ' + l.CUSTO}]});

            host.querySelector('[data-ordenar="CUSTO"]').click();
            // Por texto formatado seria 'R$ 150.5' < 'R$ 300' < 'R$ 40'.
            expect(colunaTextos('CUSTO')).toEqual(['R$ 40', 'R$ 150.5', 'R$ 300']);
        });

        it('nulo vai para o início no crescente', () => {
            montar({linhas: [
                {SEQUENCIA: 1, CUSTO: 10},
                {SEQUENCIA: 2, CUSTO: null},
                {SEQUENCIA: 3, CUSTO: 5}
            ]});

            host.querySelector('[data-ordenar="CUSTO"]').click();
            expect(colunaTextos('CUSTO')).toEqual(['', '5', '10']);
        });

        it('ordenavel:false desliga em todas; coluna.ordenavel:false só nela', () => {
            montar({ordenavel: false});
            expect(host.querySelector('[data-ordenar]')).toBeNull();

            host.innerHTML = '';
            montar({colunas: [
                {codCampo: 'A', label: 'A'},
                {codCampo: 'B', label: 'B', ordenavel: false}
            ]});
            expect(host.querySelector('[data-ordenar="A"]')).toBeTruthy();
            expect(host.querySelector('[data-ordenar="B"]')).toBeNull();
        });
    });

    describe('filtro por coluna', () => {
        it('o funil aparece por padrão e some com filtravel:false', () => {
            montar();
            expect(host.querySelector('[data-filtro="NUMERO"]')).toBeTruthy();

            host.innerHTML = '';
            montar({filtravel: false});
            expect(host.querySelector('[data-filtro]')).toBeNull();
        });

        it('abre o popover com os valores distintos e a contagem', () => {
            montar({linhas: [
                {SEQUENCIA: 1, TITULO: 'A'},
                {SEQUENCIA: 2, TITULO: 'A'},
                {SEQUENCIA: 3, TITULO: 'B'}
            ]});

            const btn = host.querySelector('[data-filtro="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            const popover = document.querySelector('.sk-filtro-coluna');
            expect(popover).toBeTruthy();
            expect(popover.textContent).toContain('2');
            expect(popover.querySelectorAll('[data-valor]')).toHaveLength(2);
        });

        it('o funil acende quando a coluna está filtrada', () => {
            const g = montar();
            g.filtros.TITULO = {condicao: 'contem', valorCondicao: 'lubri'};
            g.mount(host);

            expect(host.querySelector('[data-filtro="TITULO"]').className)
                .toContain('sk-data-grid-filtro-btn--ativo');
            expect(host.querySelector('[data-filtro="NUMERO"]').className)
                .not.toContain('--ativo');
        });

        it.each([
            ['contem', 'lubri', ['Lubrificação']],
            ['igual', 'Alinhamento', ['Alinhamento']],
            ['diferente', 'Alinhamento', ['Troca de rolamento', 'Lubrificação']]
        ])('condição %s filtra por texto', (condicao, valorCondicao, esperado) => {
            const g = montar();
            g.filtros.TITULO = {condicao, valorCondicao};
            g.mount(host);

            expect(colunaTextos('TITULO')).toEqual(esperado);
        });

        it.each([
            ['maior', '100', ['150.5', '300']],
            ['maior_igual', '150.5', ['150.5', '300']],
            ['menor', '100', ['40']],
            ['menor_igual', '40', ['40']],
            ['igual', '40', ['40']]
        ])('condição %s compara numericamente', (condicao, valorCondicao, esperado) => {
            const g = montar();
            g.filtros.CUSTO = {condicao, valorCondicao};
            g.mount(host);

            expect(colunaTextos('CUSTO')).toEqual(esperado);
        });

        it('aceita vírgula como separador decimal', () => {
            const g = montar();
            g.filtros.CUSTO = {condicao: 'maior', valorCondicao: '150,4'};
            g.mount(host);

            expect(colunaTextos('CUSTO')).toEqual(['150.5', '300']);
        });

        it('comparação de grandeza sobre texto não numérico não passa nada', () => {
            const g = montar();
            g.filtros.TITULO = {condicao: 'maior', valorCondicao: 'abc'};
            g.mount(host);

            expect(trs()).toHaveLength(0);
        });

        it('vazio e nao_vazio ignoram valorCondicao', () => {
            const g = montar({linhas: [
                {SEQUENCIA: 1, TITULO: 'A'},
                {SEQUENCIA: 2, TITULO: ''},
                {SEQUENCIA: 3, TITULO: null},
                {SEQUENCIA: 4, TITULO: '   '}
            ]});

            g.filtros.TITULO = {condicao: 'vazio'};
            g.mount(host);
            expect(trs()).toHaveLength(3);

            g.filtros.TITULO = {condicao: 'nao_vazio'};
            g.mount(host);
            expect(trs()).toHaveLength(1);
        });

        it('condição sem valorCondicao não filtra nada', () => {
            const g = montar();
            g.filtros.TITULO = {condicao: 'igual', valorCondicao: ''};
            g.mount(host);

            expect(trs()).toHaveLength(3);
        });

        it('valoresSelecionados filtra pelo valor BRUTO', () => {
            const g = montar();
            g.filtros.NUMERO = {condicao: 'contem', valorCondicao: '', valoresSelecionados: ['1001', '1003']};
            g.mount(host);

            expect(colunaTextos('NUMERO')).toEqual(['1001', '1003']);
        });

        it('condição e lista se combinam por E', () => {
            const g = montar();
            g.filtros.CUSTO = {
                condicao: 'maior', valorCondicao: '100',
                valoresSelecionados: ['150.5', '40']
            };
            g.mount(host);

            expect(colunaTextos('CUSTO')).toEqual(['150.5']);
        });

        it('filtros de colunas diferentes se combinam por E', () => {
            const g = montar();
            g.filtros.CUSTO = {condicao: 'maior', valorCondicao: '50'};
            g.filtros.TITULO = {condicao: 'contem', valorCondicao: 'a'};
            g.mount(host);

            expect(colunaTextos('TITULO')).toEqual(['Troca de rolamento', 'Alinhamento']);
        });

        it('a contagem do funil ignora o filtro da própria coluna (igual Excel)', () => {
            const g = montar();
            g.filtros.TITULO = {condicao: 'contem', valorCondicao: 'lubri'};
            g.mount(host);

            const btn = host.querySelector('[data-filtro="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            // As 3 opcoes continuam na lista, mesmo a grade exibindo 1 linha.
            expect(document.querySelectorAll('.sk-filtro-coluna [data-valor]')).toHaveLength(3);
        });

        it('a contagem do funil respeita os filtros das OUTRAS colunas', () => {
            const g = montar();
            g.filtros.CUSTO = {condicao: 'maior', valorCondicao: '100'};
            g.mount(host);

            const btn = host.querySelector('[data-filtro="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            expect(document.querySelectorAll('.sk-filtro-coluna [data-valor]')).toHaveLength(2);
        });

        it('aplicar no popover guarda o filtro e avisa onFiltrar', () => {
            const onFiltrar = vi.fn();
            const g = montar({onFiltrar});

            const btn = host.querySelector('[data-filtro="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            const campo = document.querySelector('.sk-filtro-coluna [data-acao="valor-condicao"]');
            campo.value = 'lubri';
            campo.dispatchEvent(new Event('input', {bubbles: true}));
            document.querySelector('.sk-filtro-coluna [data-acao="aplicar"]').click();

            expect(onFiltrar).toHaveBeenCalledWith('TITULO', expect.objectContaining({
                valorCondicao: 'lubri'
            }));
            expect(g.filtros.TITULO).toBeTruthy();
            expect(colunaTextos('TITULO')).toEqual(['Lubrificação']);
        });

        it('limpar no popover remove o filtro e avisa com null', () => {
            const onFiltrar = vi.fn();
            const g = montar({onFiltrar});
            g.filtros.TITULO = {condicao: 'contem', valorCondicao: 'lubri'};
            g.mount(host);

            const btn = host.querySelector('[data-filtro="TITULO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();
            document.querySelector('.sk-filtro-coluna [data-acao="limpar"]').click();

            expect(onFiltrar).toHaveBeenCalledWith('TITULO', null);
            expect(g.filtros.TITULO).toBeUndefined();
            expect(trs()).toHaveLength(3);
        });

        it('clicar no funil não seleciona a linha', () => {
            const onSelecionarLinha = vi.fn();
            montar({onSelecionarLinha});

            const btn = host.querySelector('[data-filtro="NUMERO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();

            expect(onSelecionarLinha).not.toHaveBeenCalled();
        });
    });

    describe('redimensionar coluna', () => {
        it('aplica largura inline por padrão e não com simples:true', () => {
            montar();
            expect(ths()[0].style.width).toBe('160px');

            host.innerHTML = '';
            montar({simples: true});
            expect(ths()[0].style.width).toBe('');
        });

        it('larguraPadrao da coluna vence o default', () => {
            montar({colunas: [{codCampo: 'A', label: 'A', larguraPadrao: 240}]});
            expect(ths()[0].style.width).toBe('240px');
        });

        it('não aplica max-width (a coluna precisa poder crescer)', () => {
            montar();
            expect(ths()[0].style.maxWidth).toBe('');
        });

        it('arrastar o handle muda a largura sem re-render', () => {
            montar();
            const th = ths()[0];
            const handle = th.querySelector('[data-resize="NUMERO"]');

            handle.dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            expect(document.body.classList.contains('sk-data-grid-resizing')).toBe(true);

            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            expect(th.style.width).toBe('210px');
            // O MESMO <th> continua no DOM: nao houve re-render.
            expect(ths()[0]).toBe(th);

            document.dispatchEvent(new MouseEvent('mouseup'));
            expect(document.body.classList.contains('sk-data-grid-resizing')).toBe(false);
        });

        it('respeita a largura mínima', () => {
            montar();
            const th = ths()[0];

            th.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 500}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 0}));

            expect(th.style.width).toBe('64px');
        });

        it('persiste no localStorage com chaveArmazenamento', () => {
            montar({chaveArmazenamento: 'teste-os'});

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            document.dispatchEvent(new MouseEvent('mouseup'));

            const salvo = JSON.parse(localStorage.getItem('sk-data-grid-col-widths-teste-os'));
            expect(salvo.NUMERO).toBe(210);
        });

        it('relê a largura salva ao montar', () => {
            localStorage.setItem('sk-data-grid-col-widths-teste-os', JSON.stringify({NUMERO: 300}));
            montar({chaveArmazenamento: 'teste-os'});

            expect(ths()[0].style.width).toBe('300px');
        });

        it('sem chaveArmazenamento, a largura não é persistida', () => {
            montar();

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 150}));
            document.dispatchEvent(new MouseEvent('mouseup'));

            expect(localStorage.length).toBe(0);
        });

        it('largura salva abaixo do mínimo é ignorada', () => {
            localStorage.setItem('sk-data-grid-col-widths-x', JSON.stringify({NUMERO: 10}));
            montar({chaveArmazenamento: 'x'});

            expect(ths()[0].style.width).toBe('160px');
        });

        it('os listeners de document só existem durante o arrasto', () => {
            const spyAdd = vi.spyOn(document, 'addEventListener');
            const g = montar();

            // Nada de mousemove/mouseup em document so por montar.
            const tiposNoMount = spyAdd.mock.calls.map((c) => c[0]);
            expect(tiposNoMount).not.toContain('mousemove');

            host.querySelector('[data-resize="NUMERO"]')
                .dispatchEvent(new MouseEvent('mousedown', {bubbles: true, clientX: 100}));
            expect(spyAdd.mock.calls.map((c) => c[0])).toContain('mousemove');

            document.dispatchEvent(new MouseEvent('mouseup'));
            // Apos soltar, mover o mouse nao mexe em mais nada.
            const larguraAntes = ths()[0].style.width;
            document.dispatchEvent(new MouseEvent('mousemove', {clientX: 900}));
            expect(ths()[0].style.width).toBe(larguraAntes);

            g.destruir();
            spyAdd.mockRestore();
        });
    });

    describe('reordenar colunas', () => {
        it('os <th> só ficam arrastáveis com reordenavelColunas', () => {
            montar();
            expect(host.querySelector('[draggable="true"]')).toBeNull();

            host.innerHTML = '';
            montar({reordenavelColunas: true, onReordenarColuna: () => {}});
            expect(ths()[0].getAttribute('draggable')).toBe('true');
        });

        it('soltar antes do alvo devolve a nova ordem', () => {
            const onReordenarColuna = vi.fn();
            montar({reordenavelColunas: true, onReordenarColuna});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'CUSTO', {clientX: 20}));

            expect(onReordenarColuna).toHaveBeenCalledWith(['CUSTO', 'NUMERO', 'TITULO']);
        });

        it('soltar depois do alvo devolve a nova ordem', () => {
            const onReordenarColuna = vi.fn();
            montar({reordenavelColunas: true, onReordenarColuna});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'CUSTO', {clientX: 80}));

            expect(onReordenarColuna).toHaveBeenCalledWith(['NUMERO', 'CUSTO', 'TITULO']);
        });

        it('soltar sobre si mesmo não notifica', () => {
            const onReordenarColuna = vi.fn();
            montar({reordenavelColunas: true, onReordenarColuna});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'NUMERO', {clientX: 20}));

            expect(onReordenarColuna).not.toHaveBeenCalled();
        });

        it('a grade não reordena sozinha — só avisa', () => {
            const onReordenarColuna = vi.fn();
            montar({reordenavelColunas: true, onReordenarColuna});

            const alvo = ths()[0];
            medir(alvo, {top: 0, left: 0, width: 100, height: 30});
            alvo.dispatchEvent(dragEvent('drop', 'CUSTO', {clientX: 20}));

            expect(ths()[0].textContent).toContain('Número');
        });

        it('arrastar começando no ordenar/filtro/resize é cancelado', () => {
            montar({reordenavelColunas: true, onReordenarColuna: () => {}});

            const btnOrdenar = host.querySelector('[data-ordenar="NUMERO"]');
            const ev = dragEvent('dragstart', null);
            btnOrdenar.dispatchEvent(ev);

            expect(ev.defaultPrevented).toBe(true);
            expect(ths()[0].classList.contains('sk-data-grid-th--arrastando')).toBe(false);
        });
    });

    describe('edição inline', () => {
        it('coluna editavel vira input numérico', () => {
            montar({colunas: [{codCampo: 'CUSTO', label: 'Custo', editavel: true}]});

            const input = host.querySelector('[data-editar="CUSTO"]');
            expect(input.getAttribute('type')).toBe('number');
            expect(input.value).toBe('150.5');
        });

        it('change dispara onEditarCelula com o valor numérico', () => {
            const onEditarCelula = vi.fn();
            montar({colunas: [{codCampo: 'CUSTO', label: 'Custo', editavel: true}], onEditarCelula});

            const input = host.querySelector('[data-editar="CUSTO"]');
            input.value = '99.9';
            input.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onEditarCelula).toHaveBeenCalledWith(LINHAS[0], 'CUSTO', 99.9);
        });

        it('campo esvaziado vira null', () => {
            const onEditarCelula = vi.fn();
            montar({colunas: [{codCampo: 'CUSTO', label: 'Custo', editavel: true}], onEditarCelula});

            const input = host.querySelector('[data-editar="CUSTO"]');
            input.value = '';
            input.dispatchEvent(new Event('change', {bubbles: true}));

            expect(onEditarCelula).toHaveBeenCalledWith(LINHAS[0], 'CUSTO', null);
        });

        it('clicar no input não seleciona a linha', () => {
            const onSelecionarLinha = vi.fn();
            montar({colunas: [{codCampo: 'CUSTO', label: 'Custo', editavel: true}], onSelecionarLinha});

            host.querySelector('[data-editar="CUSTO"]').click();

            expect(onSelecionarLinha).not.toHaveBeenCalled();
        });
    });

    describe('ações da linha', () => {
        it('cada linha ganha os botões de acoesLinha', () => {
            montar({acoesLinha: () => [
                {icone: 'copy', titulo: 'Duplicar'},
                {icone: 'trash-2', titulo: 'Excluir', variante: 'perigo'}
            ]});

            const botoes = trs()[0].querySelectorAll('[data-acao-linha]');
            expect(botoes).toHaveLength(2);
            expect(botoes[1].className).toContain('sk-data-grid-acao-btn--perigo');
            expect(botoes[0].getAttribute('data-sk-tooltip')).toBe('Duplicar');
        });

        it('clicar dispara o onClick da ação com a linha, sem selecionar', () => {
            const onClick = vi.fn();
            const onSelecionarLinha = vi.fn();
            montar({acoesLinha: () => [{icone: 'copy', onClick}], onSelecionarLinha});

            trs()[1].querySelector('[data-acao-linha]').click();

            expect(onClick).toHaveBeenCalledWith(LINHAS[1]);
            expect(onSelecionarLinha).not.toHaveBeenCalled();
        });

        it('acoesLinha devolvendo lista vazia rende uma célula vazia', () => {
            montar({acoesLinha: () => []});

            expect(trs()[0].querySelector('.sk-data-grid-td--acoes')).toBeTruthy();
            expect(trs()[0].querySelector('[data-acao-linha]')).toBeNull();
        });

        it('escapa o titulo da ação dentro do atributo', () => {
            montar({acoesLinha: () => [{icone: 'copy', titulo: '" onmouseover="alert(1)'}]});

            const btn = trs()[0].querySelector('[data-acao-linha]');
            expect(btn.getAttribute('onmouseover')).toBeNull();
            expect(btn.getAttribute('data-sk-tooltip')).toBe('" onmouseover="alert(1)');
        });
    });

    describe('totais', () => {
        it('sem a option, não há tfoot', () => {
            montar();
            expect(host.querySelector('tfoot')).toBeNull();
        });

        it('objeto de totais vira a linha de rodapé', () => {
            montar({totais: {CUSTO: 'R$ 490,50'}});

            const tfoot = host.querySelector('tfoot');
            expect(tfoot).toBeTruthy();
            expect(tfoot.textContent).toContain('R$ 490,50');
        });

        it('função de totais recebe as linhas JÁ FILTRADAS', () => {
            const totais = vi.fn(() => ({CUSTO: 'x'}));
            const g = montar({totais});
            g.filtros.CUSTO = {condicao: 'maior', valorCondicao: '100'};
            g.mount(host);

            const linhasRecebidas = totais.mock.calls[totais.mock.calls.length - 1][0];
            expect(linhasRecebidas).toHaveLength(2);
        });

        it('o rodapé repete a largura das colunas, para alinhar', () => {
            montar({totais: {CUSTO: '1'}});

            const td = host.querySelector('tfoot [data-coluna="NUMERO"]');
            expect(td.style.width).toBe('160px');
        });

        it('escapa o valor do total', () => {
            montar({totais: {CUSTO: '<b>x</b>'}});
            expect(host.querySelector('tfoot b')).toBeNull();
        });
    });

    describe('modo simples', () => {
        it('aplica a classe e liga a linha filler', () => {
            montar({simples: true});

            expect(host.querySelector('table').className).toContain('sk-data-grid--simples');
            expect(host.querySelector('.sk-data-grid-tr-filler')).toBeTruthy();
        });

        it('desliga resize e filtro por padrão, mas ordenação continua', () => {
            montar({simples: true});

            expect(host.querySelector('[data-resize]')).toBeNull();
            expect(host.querySelector('[data-filtro]')).toBeNull();
            expect(host.querySelector('[data-ordenar]')).toBeTruthy();
        });

        it('redimensionavel e filtravel podem ser religados', () => {
            montar({simples: true, redimensionavel: true, filtravel: true});

            expect(host.querySelector('[data-resize]')).toBeTruthy();
            expect(host.querySelector('[data-filtro]')).toBeTruthy();
        });

        it('o filler também aparece no estado vazio', () => {
            montar({simples: true, linhas: []});
            expect(host.querySelector('.sk-data-grid-tr-filler')).toBeTruthy();
        });
    });

    describe('configurar colunas', () => {
        it('a engrenagem só aparece com onConfigurar e sem simples', () => {
            montar();
            expect(host.querySelector('[data-acao="configurar"]')).toBeNull();

            host.innerHTML = '';
            montar({onConfigurar: () => {}});
            expect(host.querySelector('[data-acao="configurar"]')).toBeTruthy();

            host.innerHTML = '';
            montar({onConfigurar: () => {}, simples: true});
            expect(host.querySelector('[data-acao="configurar"]')).toBeNull();
        });

        it('clicar na engrenagem dispara onConfigurar, sem selecionar linha', () => {
            const onConfigurar = vi.fn();
            const onSelecionarLinha = vi.fn();
            montar({onConfigurar, onSelecionarLinha});

            host.querySelector('[data-acao="configurar"]').click();

            expect(onConfigurar).toHaveBeenCalledTimes(1);
            expect(onSelecionarLinha).not.toHaveBeenCalled();
        });
    });

    describe('ciclo de vida', () => {
        it('mount() repetido não acumula listener', () => {
            const onSelecionarLinha = vi.fn();
            const g = montar({onSelecionarLinha});
            g.mount(host);
            g.mount(host);

            trs()[0].click();

            expect(onSelecionarLinha).toHaveBeenCalledTimes(1);
        });

        it('mount sem container não quebra', () => {
            const g = new SkDataGrid({colunas: COLUNAS, linhas: LINHAS});
            expect(() => g.mount(null)).not.toThrow();
        });

        it('destruir solta os listeners e fecha o popover de filtro', () => {
            const onSelecionarLinha = vi.fn();
            const g = montar({onSelecionarLinha});

            const btn = host.querySelector('[data-filtro="NUMERO"]');
            medir(btn, {top: 10, left: 100, width: 20, height: 20});
            btn.click();
            expect(document.querySelector('.sk-filtro-coluna')).toBeTruthy();

            const tr = trs()[0];
            g.destruir();
            tr.click();

            expect(document.querySelector('.sk-filtro-coluna')).toBeNull();
            expect(onSelecionarLinha).not.toHaveBeenCalled();
            expect(() => g.destruir()).not.toThrow();
        });

        it('aguenta options vazias', () => {
            const g = new SkDataGrid();
            expect(() => g.mount(host)).not.toThrow();
            expect(host.querySelector('.sk-data-grid-vazio')).toBeTruthy();
        });
    });
});
