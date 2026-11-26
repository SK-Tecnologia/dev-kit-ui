import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SkGridColumnConfig} from '../src/components/SkGridColumnConfig/SkGridColumnConfig.js';
import {medir} from './helpers.js';

const COLUNAS = [
    {codCampo: 'NUMERO', label: 'Número', ordem: 1, visivel: true},
    {codCampo: 'TITULO', label: 'Título', ordem: 2, visivel: true},
    {codCampo: 'SITUACAO', label: 'Situação', ordem: 3, visivel: true},
    {codCampo: 'OBS', label: 'Observação', visivel: false},
    {codCampo: 'ANEXO', label: 'Anexos', visivel: false}
];

const clonar = (cols) => cols.map((c) => ({...c}));

function abrir(extra) {
    const config = new SkGridColumnConfig();
    config.open({
        titulo: 'Ordens de Serviço',
        carregar: (onDone) => onDone({colunas: clonar(COLUNAS)}),
        salvar: () => {},
        ...extra
    });
    return config;
}

const overlay = () => document.querySelector('.sk-grid-column-config-overlay');
const lista = (nome) => overlay().querySelector('[data-lista="' + nome + '"]');
const itens = (nome) => [...lista(nome).querySelectorAll('.sk-grid-column-config-item')];
const rotulos = (nome) => itens(nome).map((el) => el.textContent.trim());
const acao = (nome) => overlay().querySelector('[data-acao="' + nome + '"]');
const mover = (nome) => overlay().querySelector('[data-mover="' + nome + '"]');
const reordenar = (nome) => overlay().querySelector('[data-reordenar="' + nome + '"]');

/** dataTransfer que o jsdom não fornece nos eventos de drag. */
function dragEvent(tipo, dados, extras) {
    const ev = new MouseEvent(tipo, {bubbles: true, cancelable: true, ...extras});
    const store = {'text/plain': dados == null ? '' : JSON.stringify(dados)};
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

function selecionar(nomeLista, codigo) {
    itens(nomeLista).find((el) => el.getAttribute('data-codigo') === codigo).click();
}

describe('SkGridColumnConfig', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('abre com overlay no body, título e subtítulo', () => {
        abrir();

        expect(overlay()).toBeTruthy();
        expect(overlay().parentElement).toBe(document.body);
        expect(overlay().textContent).toContain('Configuração da grade');
        expect(overlay().textContent).toContain('Ordens de Serviço');
    });

    it('separa as colunas em disponíveis (invisíveis) e selecionadas (visíveis)', () => {
        abrir();

        expect(rotulos('selecionadas')).toEqual(['Número', 'Título', 'Situação']);
        expect(rotulos('disponiveis')).toEqual(['Anexos', 'Observação']);
    });

    it('disponíveis saem em ordem alfabética; selecionadas na ordem configurada', () => {
        abrir({
            carregar: (onDone) => onDone({colunas: [
                {codCampo: 'C', label: 'Zebra', visivel: false},
                {codCampo: 'A', label: 'Abacaxi', visivel: false},
                {codCampo: 'X', label: 'Terceira', ordem: 3, visivel: true},
                {codCampo: 'Y', label: 'Primeira', ordem: 1, visivel: true}
            ]})
        });

        expect(rotulos('disponiveis')).toEqual(['Abacaxi', 'Zebra']);
        expect(rotulos('selecionadas')).toEqual(['Primeira', 'Terceira']);
    });

    it('mostra o estado de carregando antes do onDone', () => {
        const config = new SkGridColumnConfig();
        config.open({carregar: () => {}, salvar: () => {}});

        expect(overlay().textContent).toContain('Carregando...');
    });

    it('mostra o erro devolvido pelo carregar', () => {
        abrir({carregar: (onDone) => onDone(null, 'Sem permissão')});

        expect(overlay().querySelector('.sk-grid-column-config-estado--erro').textContent)
            .toBe('Sem permissão');
    });

    it('sem função carregar, avisa em vez de quebrar', () => {
        const config = new SkGridColumnConfig();
        config.open({salvar: () => {}});

        expect(overlay().textContent).toContain('Nenhuma função de carregamento');
    });

    describe('seleção e movimentação', () => {
        it('clicar num item alterna a seleção', () => {
            abrir();

            selecionar('disponiveis', 'OBS');
            const item = itens('disponiveis').find((el) => el.getAttribute('data-codigo') === 'OBS');
            expect(item.classList.contains('sk-grid-column-config-item--ativo')).toBe(true);
            expect(item.getAttribute('aria-selected')).toBe('true');

            selecionar('disponiveis', 'OBS');
            expect(itens('disponiveis')
                .find((el) => el.getAttribute('data-codigo') === 'OBS')
                .classList.contains('sk-grid-column-config-item--ativo')).toBe(false);
        });

        it('› move a seleção para selecionadas, no fim da lista', () => {
            abrir();

            selecionar('disponiveis', 'OBS');
            mover('paraSelecionadas').click();

            expect(rotulos('selecionadas')).toEqual(['Número', 'Título', 'Situação', 'Observação']);
            expect(rotulos('disponiveis')).toEqual(['Anexos']);
        });

        it('‹ devolve a seleção para disponíveis', () => {
            abrir();

            selecionar('selecionadas', 'TITULO');
            mover('paraDisponiveis').click();

            expect(rotulos('selecionadas')).toEqual(['Número', 'Situação']);
            expect(rotulos('disponiveis')).toEqual(['Anexos', 'Observação', 'Título']);
        });

        it('» move todas as disponíveis e « devolve todas', () => {
            abrir();

            mover('todasParaSelecionadas').click();
            expect(rotulos('disponiveis')).toEqual([]);
            expect(itens('selecionadas')).toHaveLength(5);

            mover('todasParaDisponiveis').click();
            expect(itens('selecionadas')).toHaveLength(0);
            expect(itens('disponiveis')).toHaveLength(5);
        });

        it('duplo clique move um item só', () => {
            abrir();

            const item = itens('disponiveis').find((el) => el.getAttribute('data-codigo') === 'OBS');
            item.dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));

            expect(rotulos('selecionadas')).toContain('Observação');
        });

        it('mover desmarca o item', () => {
            abrir();

            selecionar('disponiveis', 'OBS');
            mover('paraSelecionadas').click();

            const movido = itens('selecionadas').find((el) => el.getAttribute('data-codigo') === 'OBS');
            expect(movido.classList.contains('sk-grid-column-config-item--ativo')).toBe(false);
        });

        it('mover várias de uma vez preserva a ordem do pedido', () => {
            abrir();

            selecionar('disponiveis', 'ANEXO');
            selecionar('disponiveis', 'OBS');
            mover('paraSelecionadas').click();

            expect(rotulos('selecionadas')).toEqual(
                ['Número', 'Título', 'Situação', 'Anexos', 'Observação']
            );
        });
    });

    describe('habilitação dos botões', () => {
        it('mover um item exige seleção', () => {
            abrir();

            expect(mover('paraSelecionadas').disabled).toBe(true);
            expect(mover('paraDisponiveis').disabled).toBe(true);

            selecionar('disponiveis', 'OBS');
            expect(mover('paraSelecionadas').disabled).toBe(false);
        });

        it('mover todas exige a lista não vazia', () => {
            abrir();
            expect(mover('todasParaSelecionadas').disabled).toBe(false);

            mover('todasParaSelecionadas').click();
            expect(mover('todasParaSelecionadas').disabled).toBe(true);
        });

        it('reordenar exige seleção nas selecionadas', () => {
            abrir();

            ['topo', 'subir', 'descer', 'fim']
                .forEach((d) => expect(reordenar(d).disabled, d).toBe(true));

            selecionar('selecionadas', 'TITULO');
            ['topo', 'subir', 'descer', 'fim']
                .forEach((d) => expect(reordenar(d).disabled, d).toBe(false));
        });
    });

    describe('reordenar', () => {
        it('↑ sobe uma posição', () => {
            abrir();
            selecionar('selecionadas', 'SITUACAO');
            reordenar('subir').click();

            expect(rotulos('selecionadas')).toEqual(['Número', 'Situação', 'Título']);
        });

        it('↓ desce uma posição', () => {
            abrir();
            selecionar('selecionadas', 'NUMERO');
            reordenar('descer').click();

            expect(rotulos('selecionadas')).toEqual(['Título', 'Número', 'Situação']);
        });

        it('⇈ leva ao topo e ⇊ ao fim', () => {
            abrir();
            selecionar('selecionadas', 'SITUACAO');
            reordenar('topo').click();
            expect(rotulos('selecionadas')).toEqual(['Situação', 'Número', 'Título']);

            reordenar('fim').click();
            expect(rotulos('selecionadas')).toEqual(['Número', 'Título', 'Situação']);
        });

        it('o primeiro item não sobe e o último não desce', () => {
            abrir();

            selecionar('selecionadas', 'NUMERO');
            reordenar('subir').click();
            expect(rotulos('selecionadas')).toEqual(['Número', 'Título', 'Situação']);

            selecionar('selecionadas', 'NUMERO');
            selecionar('selecionadas', 'SITUACAO');
            reordenar('descer').click();
            expect(rotulos('selecionadas')[2]).toBe('Situação');
        });

        it('seleção múltipla sobe como bloco, sem se atropelar', () => {
            // E o motivo de "subir" varrer do inicio para o fim: no sentido
            // errado, a de cima empurraria a de baixo e o bloco se desmontaria.
            abrir({
                carregar: (onDone) => onDone({colunas: [
                    {codCampo: 'A', label: 'A', ordem: 1, visivel: true},
                    {codCampo: 'B', label: 'B', ordem: 2, visivel: true},
                    {codCampo: 'C', label: 'C', ordem: 3, visivel: true},
                    {codCampo: 'D', label: 'D', ordem: 4, visivel: true}
                ]})
            });

            selecionar('selecionadas', 'C');
            selecionar('selecionadas', 'D');
            reordenar('subir').click();

            expect(rotulos('selecionadas')).toEqual(['A', 'C', 'D', 'B']);
        });

        it('seleção múltipla desce como bloco', () => {
            abrir({
                carregar: (onDone) => onDone({colunas: [
                    {codCampo: 'A', label: 'A', ordem: 1, visivel: true},
                    {codCampo: 'B', label: 'B', ordem: 2, visivel: true},
                    {codCampo: 'C', label: 'C', ordem: 3, visivel: true},
                    {codCampo: 'D', label: 'D', ordem: 4, visivel: true}
                ]})
            });

            selecionar('selecionadas', 'A');
            selecionar('selecionadas', 'B');
            reordenar('descer').click();

            expect(rotulos('selecionadas')).toEqual(['C', 'A', 'B', 'D']);
        });
    });

    describe('busca', () => {
        it('filtra a lista sem perder o foco do campo', () => {
            abrir();

            const busca = overlay().querySelector('[data-busca="selecionadas"]');
            busca.focus();
            busca.value = 'tít';
            busca.dispatchEvent(new Event('input', {bubbles: true}));

            expect(rotulos('selecionadas')).toEqual(['Título']);
            expect(overlay().querySelector('[data-busca="selecionadas"]')).toBe(busca);
            expect(document.activeElement).toBe(busca);
        });

        it('busca sem resultado mostra o vazio', () => {
            abrir();

            const busca = overlay().querySelector('[data-busca="disponiveis"]');
            busca.value = 'zzz';
            busca.dispatchEvent(new Event('input', {bubbles: true}));

            expect(lista('disponiveis').textContent).toContain('Nenhuma coluna disponível');
        });

        it('"mover todas" respeita o filtro da busca', () => {
            abrir();

            const busca = overlay().querySelector('[data-busca="disponiveis"]');
            busca.value = 'anexo';
            busca.dispatchEvent(new Event('input', {bubbles: true}));
            mover('todasParaSelecionadas').click();

            expect(rotulos('selecionadas')).toContain('Anexos');
            // "Observação" nao estava filtrada para dentro, entao continua la.
            busca.value = '';
            busca.dispatchEvent(new Event('input', {bubbles: true}));
            expect(rotulos('disponiveis')).toEqual(['Observação']);
        });
    });

    describe('drag and drop', () => {
        it('arrastar de disponíveis para a área vazia das selecionadas move', () => {
            abrir();

            const alvo = lista('selecionadas');
            alvo.dispatchEvent(dragEvent('drop', {codigo: 'OBS', origem: 'disponiveis'}));

            expect(rotulos('selecionadas')).toContain('Observação');
        });

        it('arrastar de selecionadas para disponíveis remove', () => {
            abrir();

            lista('disponiveis').dispatchEvent(dragEvent('drop', {codigo: 'TITULO', origem: 'selecionadas'}));

            expect(rotulos('selecionadas')).toEqual(['Número', 'Situação']);
        });

        it('soltar sobre um item das selecionadas reordena antes dele', () => {
            abrir();

            const alvo = itens('selecionadas').find((el) => el.getAttribute('data-codigo') === 'NUMERO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {codigo: 'SITUACAO', origem: 'selecionadas'}, {clientY: 105}));

            expect(rotulos('selecionadas')).toEqual(['Situação', 'Número', 'Título']);
        });

        it('soltar na metade de baixo reordena depois dele', () => {
            abrir();

            const alvo = itens('selecionadas').find((el) => el.getAttribute('data-codigo') === 'NUMERO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {codigo: 'SITUACAO', origem: 'selecionadas'}, {clientY: 125}));

            expect(rotulos('selecionadas')).toEqual(['Número', 'Situação', 'Título']);
        });

        it('arrastar de disponíveis sobre um item traz e já posiciona', () => {
            abrir();

            const alvo = itens('selecionadas').find((el) => el.getAttribute('data-codigo') === 'NUMERO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {codigo: 'OBS', origem: 'disponiveis'}, {clientY: 105}));

            expect(rotulos('selecionadas')).toEqual(['Observação', 'Número', 'Título', 'Situação']);
        });

        it('soltar o item sobre si mesmo não faz nada', () => {
            abrir();

            const alvo = itens('selecionadas').find((el) => el.getAttribute('data-codigo') === 'TITULO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {codigo: 'TITULO', origem: 'selecionadas'}, {clientY: 105}));

            expect(rotulos('selecionadas')).toEqual(['Número', 'Título', 'Situação']);
        });

        it('drop com payload inválido não quebra', () => {
            abrir();
            expect(() => lista('selecionadas').dispatchEvent(dragEvent('drop', null))).not.toThrow();
            expect(rotulos('selecionadas')).toEqual(['Número', 'Título', 'Situação']);
        });

        it('dragstart marca o item e dragend desmarca', () => {
            abrir();

            const item = itens('selecionadas')[0];
            item.dispatchEvent(dragEvent('dragstart', null));
            expect(item.classList.contains('sk-arrastando')).toBe(true);

            item.dispatchEvent(dragEvent('dragend', null));
            expect(item.classList.contains('sk-arrastando')).toBe(false);
        });
    });

    describe('restaurar padrão', () => {
        it('volta às colunasPadrao', () => {
            abrir({
                carregar: (onDone) => onDone({
                    colunas: clonar(COLUNAS),
                    colunasPadrao: [
                        {codCampo: 'NUMERO', label: 'Número', ordem: 1, visivel: true},
                        {codCampo: 'OBS', label: 'Observação', ordem: 2, visivel: true}
                    ]
                })
            });

            mover('todasParaDisponiveis').click();
            acao('restaurar').click();

            expect(rotulos('selecionadas')).toEqual(['Número', 'Observação']);
        });

        it('limpa busca e seleção', () => {
            abrir({carregar: (onDone) => onDone({colunas: clonar(COLUNAS), colunasPadrao: clonar(COLUNAS)})});

            const busca = overlay().querySelector('[data-busca="selecionadas"]');
            busca.value = 'tít';
            busca.dispatchEvent(new Event('input', {bubbles: true}));
            selecionar('selecionadas', 'TITULO');

            acao('restaurar').click();

            expect(overlay().querySelector('[data-busca="selecionadas"]').value).toBe('');
            expect(reordenar('subir').disabled).toBe(true);
        });

        it('sem colunasPadrao, usa o estado atual como padrão', () => {
            abrir();
            expect(() => acao('restaurar').click()).not.toThrow();
        });
    });

    describe('salvar', () => {
        it('envia as colunas com ordem e visibilidade', () => {
            const salvar = vi.fn();
            abrir({salvar});

            selecionar('disponiveis', 'OBS');
            mover('paraSelecionadas').click();
            acao('salvar').click();

            const dados = salvar.mock.calls[0][0];
            expect(dados.colunas).toContainEqual({codCampo: 'OBS', ordem: 4, visivel: true});
            expect(dados.mostrarSomenteSelecionadas).toBe(false);

            // Coluna invisivel sem ordem propria recebe a posicao dela no
            // array como fallback - nao 0, que o host nao saberia ordenar.
            const anexo = dados.colunas.find((c) => c.codCampo === 'ANEXO');
            expect(anexo.visivel).toBe(false);
            expect(anexo.ordem).toBeGreaterThan(0);
        });

        it('fecha no sucesso', () => {
            abrir({salvar: (dados, onSucesso) => onSucesso()});
            acao('salvar').click();

            expect(overlay()).toBeNull();
        });

        it('no erro reabilita o botão e chama onErro', () => {
            const onErro = vi.fn();
            abrir({salvar: (dados, onSucesso, erro) => erro('Timeout'), onErro});

            acao('salvar').click();

            expect(onErro).toHaveBeenCalledWith('Timeout');
            expect(overlay()).toBeTruthy();
            expect(acao('salvar').disabled).toBe(false);
            expect(acao('salvar').textContent).toBe('Salvar');
        });

        it('mostra "Salvando..." enquanto não resolve e ignora clique duplo', () => {
            const salvar = vi.fn();
            abrir({salvar});

            acao('salvar').click();
            expect(acao('salvar').textContent).toBe('Salvando...');
            expect(acao('salvar').disabled).toBe(true);

            acao('salvar').click();
            expect(salvar).toHaveBeenCalledTimes(1);
        });

        it('sem função salvar, não quebra', () => {
            const config = new SkGridColumnConfig();
            config.open({carregar: (onDone) => onDone({colunas: clonar(COLUNAS)})});

            expect(() => acao('salvar').click()).not.toThrow();
        });
    });

    describe('compartilhar', () => {
        it('o checkbox vem desabilitado com tooltip explicando', () => {
            abrir();

            const cb = overlay().querySelector('[data-papel="compartilhar"]');
            expect(cb.disabled).toBe(true);
            expect(cb.closest('label').getAttribute('data-sk-tooltip'))
                .toContain('salva neste navegador');
        });

        it('permitirCompartilhar habilita e o valor vai no salvar', () => {
            const salvar = vi.fn();
            abrir({permitirCompartilhar: true, salvar});

            const cb = overlay().querySelector('[data-papel="compartilhar"]');
            expect(cb.disabled).toBe(false);
            cb.checked = true;
            acao('salvar').click();

            expect(salvar.mock.calls[0][0].mostrarSomenteSelecionadas).toBe(true);
        });
    });

    describe('fechar', () => {
        it('o X, o Cancelar, o Escape e o clique no overlay fecham', () => {
            abrir();
            acao('fechar').click();
            expect(overlay()).toBeNull();

            abrir();
            acao('cancelar').click();
            expect(overlay()).toBeNull();

            abrir();
            document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));
            expect(overlay()).toBeNull();

            abrir();
            overlay().click();
            expect(overlay()).toBeNull();
        });

        it('clique dentro do modal não fecha', () => {
            abrir();
            overlay().querySelector('.sk-grid-column-config').click();
            expect(overlay()).toBeTruthy();
        });

        it('dispara onFechar', () => {
            const onFechar = vi.fn();
            const config = abrir({onFechar});
            config.close();

            expect(onFechar).toHaveBeenCalled();
        });

        it('a mesma instância reabrindo não acumula overlay', () => {
            const config = abrir();
            config.open({
                carregar: (onDone) => onDone({colunas: clonar(COLUNAS)}),
                salvar: () => {}
            });

            expect(document.querySelectorAll('.sk-grid-column-config-overlay')).toHaveLength(1);
        });

        it('reabrir descarta a seleção e a busca da sessão anterior', () => {
            const config = abrir();
            selecionar('selecionadas', 'TITULO');

            config.open({
                carregar: (onDone) => onDone({colunas: clonar(COLUNAS)}),
                salvar: () => {}
            });

            expect(reordenar('subir').disabled).toBe(true);
            expect(overlay().querySelector('[data-busca="selecionadas"]').value).toBe('');
        });

        it('close e destruir são idempotentes', () => {
            const config = abrir();
            config.close();

            expect(() => config.close()).not.toThrow();
            expect(() => config.destruir()).not.toThrow();
            expect(config.estaAberto()).toBe(false);
        });
    });

    it('escapa label e codCampo vindos do banco', () => {
        abrir({
            titulo: '<img src=x>',
            carregar: (onDone) => onDone({colunas: [
                {codCampo: '" onload="alert(1)', label: 'A & <b>B</b>', visivel: false}
            ]})
        });

        expect(overlay().querySelector('img')).toBeNull();
        expect(overlay().querySelector('b')).toBeNull();
        expect(overlay().textContent).toContain('A & <b>B</b>');
        expect(itens('disponiveis')[0].getAttribute('onload')).toBeNull();
    });

    it('coluna sem label cai no codCampo', () => {
        abrir({carregar: (onDone) => onDone({colunas: [{codCampo: 'SEM_LABEL', visivel: true}]})});
        expect(rotulos('selecionadas')).toEqual(['SEM_LABEL']);
    });

    it('a seção recolhe e expande', () => {
        abrir();

        const header = overlay().querySelector('[data-toggle-secao="colunas"]');
        header.click();

        const secao = overlay().querySelector('[data-secao="colunas"]');
        expect(secao.classList.contains('sk-grid-column-config-secao--fechada')).toBe(true);
        expect(header.getAttribute('aria-expanded')).toBe('false');

        header.click();
        expect(secao.classList.contains('sk-grid-column-config-secao--fechada')).toBe(false);
    });

    it('aguenta lista de colunas vazia', () => {
        abrir({carregar: (onDone) => onDone({colunas: []})});

        expect(lista('disponiveis').textContent).toContain('Nenhuma coluna disponível');
        expect(lista('selecionadas').textContent).toContain('Nenhuma coluna selecionada');
        expect(mover('todasParaSelecionadas').disabled).toBe(true);
    });
});
