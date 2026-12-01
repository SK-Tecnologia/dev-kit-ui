import {describe, it, expect, vi, beforeEach} from 'vitest';
import {GridColumnConfig} from '../src/components/grid-column-config/grid-column-config.js';
import {medir} from './helpers.js';

const COLUNAS = [
    {field: 'NUMERO', label: 'Número', order: 1, visible: true},
    {field: 'TITULO', label: 'Título', order: 2, visible: true},
    {field: 'SITUACAO', label: 'Situação', order: 3, visible: true},
    {field: 'OBS', label: 'Observação', visible: false},
    {field: 'ANEXO', label: 'Anexos', visible: false}
];

const clonar = (cols) => cols.map((c) => ({...c}));

function abrir(extra) {
    const config = new GridColumnConfig();
    config.open({
        subtitle: 'Ordens de Serviço',
        load: (onDone) => onDone({columns: clonar(COLUNAS)}),
        save: () => {},
        ...extra
    });
    return config;
}

const overlay = () => document.querySelector('.dk-grid-column-config-overlay');
const lista = (nome) => overlay().querySelector('[data-list="' + nome + '"]');
const itens = (nome) => [...lista(nome).querySelectorAll('.dk-grid-column-config-item')];
const rotulos = (nome) => itens(nome).map((el) => el.textContent.trim());
const acao = (nome) => overlay().querySelector('[data-action="' + nome + '"]');
const mover = (nome) => overlay().querySelector('[data-move="' + nome + '"]');
const reordenar = (nome) => overlay().querySelector('[data-reorder="' + nome + '"]');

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
    itens(nomeLista).find((el) => el.getAttribute('data-field') === codigo).click();
}

describe('GridColumnConfig', () => {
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

    it('title sobrescreve o título padrão e é escapado', () => {
        abrir({title: 'Colunas <b>da</b> lista'});

        expect(overlay().querySelector('h3 b')).toBeNull();
        expect(overlay().querySelector('h3').textContent).toBe('Colunas <b>da</b> lista');
    });

    it('separa as colunas em disponíveis (invisíveis) e selecionadas (visíveis)', () => {
        abrir();

        expect(rotulos('selected')).toEqual(['Número', 'Título', 'Situação']);
        expect(rotulos('available')).toEqual(['Anexos', 'Observação']);
    });

    it('disponíveis saem em ordem alfabética; selecionadas na ordem configurada', () => {
        abrir({
            load: (onDone) => onDone({columns: [
                {field: 'C', label: 'Zebra', visible: false},
                {field: 'A', label: 'Abacaxi', visible: false},
                {field: 'X', label: 'Terceira', order: 3, visible: true},
                {field: 'Y', label: 'Primeira', order: 1, visible: true}
            ]})
        });

        expect(rotulos('available')).toEqual(['Abacaxi', 'Zebra']);
        expect(rotulos('selected')).toEqual(['Primeira', 'Terceira']);
    });

    it('mostra o estado de carregando antes do onDone', () => {
        const config = new GridColumnConfig();
        config.open({load: () => {}, save: () => {}});

        expect(overlay().textContent).toContain('Carregando...');
    });

    it('mostra o erro devolvido pelo load', () => {
        abrir({load: (onDone) => onDone(null, 'Sem permissão')});

        expect(overlay().querySelector('.dk-grid-column-config-state--error').textContent)
            .toBe('Sem permissão');
    });

    it('sem função load, avisa em vez de quebrar', () => {
        const config = new GridColumnConfig();
        config.open({save: () => {}});

        expect(overlay().textContent).toContain('Nenhuma função de carregamento');
    });

    describe('seleção e movimentação', () => {
        it('clicar num item alterna a seleção', () => {
            abrir();

            selecionar('available', 'OBS');
            const item = itens('available').find((el) => el.getAttribute('data-field') === 'OBS');
            expect(item.classList.contains('dk-grid-column-config-item--active')).toBe(true);
            expect(item.getAttribute('aria-selected')).toBe('true');

            selecionar('available', 'OBS');
            expect(itens('available')
                .find((el) => el.getAttribute('data-field') === 'OBS')
                .classList.contains('dk-grid-column-config-item--active')).toBe(false);
        });

        it('› move a seleção para selecionadas, no fim da lista', () => {
            abrir();

            selecionar('available', 'OBS');
            mover('toSelected').click();

            expect(rotulos('selected')).toEqual(['Número', 'Título', 'Situação', 'Observação']);
            expect(rotulos('available')).toEqual(['Anexos']);
        });

        it('‹ devolve a seleção para disponíveis', () => {
            abrir();

            selecionar('selected', 'TITULO');
            mover('toAvailable').click();

            expect(rotulos('selected')).toEqual(['Número', 'Situação']);
            expect(rotulos('available')).toEqual(['Anexos', 'Observação', 'Título']);
        });

        it('» move todas as disponíveis e « devolve todas', () => {
            abrir();

            mover('allToSelected').click();
            expect(rotulos('available')).toEqual([]);
            expect(itens('selected')).toHaveLength(5);

            mover('allToAvailable').click();
            expect(itens('selected')).toHaveLength(0);
            expect(itens('available')).toHaveLength(5);
        });

        it('duplo clique move um item só', () => {
            abrir();

            const item = itens('available').find((el) => el.getAttribute('data-field') === 'OBS');
            item.dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));

            expect(rotulos('selected')).toContain('Observação');
        });

        it('mover desmarca o item', () => {
            abrir();

            selecionar('available', 'OBS');
            mover('toSelected').click();

            const movido = itens('selected').find((el) => el.getAttribute('data-field') === 'OBS');
            expect(movido.classList.contains('dk-grid-column-config-item--active')).toBe(false);
        });

        it('mover várias de uma vez preserva a ordem do pedido', () => {
            abrir();

            selecionar('available', 'ANEXO');
            selecionar('available', 'OBS');
            mover('toSelected').click();

            expect(rotulos('selected')).toEqual(
                ['Número', 'Título', 'Situação', 'Anexos', 'Observação']
            );
        });
    });

    describe('habilitação dos botões', () => {
        it('mover um item exige seleção', () => {
            abrir();

            expect(mover('toSelected').disabled).toBe(true);
            expect(mover('toAvailable').disabled).toBe(true);

            selecionar('available', 'OBS');
            expect(mover('toSelected').disabled).toBe(false);
        });

        it('mover todas exige a lista não vazia', () => {
            abrir();
            expect(mover('allToSelected').disabled).toBe(false);

            mover('allToSelected').click();
            expect(mover('allToSelected').disabled).toBe(true);
        });

        it('reordenar exige seleção nas selecionadas', () => {
            abrir();

            ['top', 'up', 'down', 'bottom']
                .forEach((d) => expect(reordenar(d).disabled, d).toBe(true));

            selecionar('selected', 'TITULO');
            ['top', 'up', 'down', 'bottom']
                .forEach((d) => expect(reordenar(d).disabled, d).toBe(false));
        });
    });

    describe('reorder', () => {
        it('↑ sobe uma posição', () => {
            abrir();
            selecionar('selected', 'SITUACAO');
            reordenar('up').click();

            expect(rotulos('selected')).toEqual(['Número', 'Situação', 'Título']);
        });

        it('↓ desce uma posição', () => {
            abrir();
            selecionar('selected', 'NUMERO');
            reordenar('down').click();

            expect(rotulos('selected')).toEqual(['Título', 'Número', 'Situação']);
        });

        it('⇈ leva ao topo e ⇊ ao fim', () => {
            abrir();
            selecionar('selected', 'SITUACAO');
            reordenar('top').click();
            expect(rotulos('selected')).toEqual(['Situação', 'Número', 'Título']);

            reordenar('bottom').click();
            expect(rotulos('selected')).toEqual(['Número', 'Título', 'Situação']);
        });

        it('o primeiro item não sobe e o último não desce', () => {
            abrir();

            selecionar('selected', 'NUMERO');
            reordenar('up').click();
            expect(rotulos('selected')).toEqual(['Número', 'Título', 'Situação']);

            selecionar('selected', 'NUMERO');
            selecionar('selected', 'SITUACAO');
            reordenar('down').click();
            expect(rotulos('selected')[2]).toBe('Situação');
        });

        it('seleção múltipla sobe como bloco, sem se atropelar', () => {
            // E o motivo de "up" varrer do inicio para o fim: no sentido
            // errado, a de cima empurraria a de baixo e o bloco se desmontaria.
            abrir({
                load: (onDone) => onDone({columns: [
                    {field: 'A', label: 'A', order: 1, visible: true},
                    {field: 'B', label: 'B', order: 2, visible: true},
                    {field: 'C', label: 'C', order: 3, visible: true},
                    {field: 'D', label: 'D', order: 4, visible: true}
                ]})
            });

            selecionar('selected', 'C');
            selecionar('selected', 'D');
            reordenar('up').click();

            expect(rotulos('selected')).toEqual(['A', 'C', 'D', 'B']);
        });

        it('seleção múltipla desce como bloco', () => {
            abrir({
                load: (onDone) => onDone({columns: [
                    {field: 'A', label: 'A', order: 1, visible: true},
                    {field: 'B', label: 'B', order: 2, visible: true},
                    {field: 'C', label: 'C', order: 3, visible: true},
                    {field: 'D', label: 'D', order: 4, visible: true}
                ]})
            });

            selecionar('selected', 'A');
            selecionar('selected', 'B');
            reordenar('down').click();

            expect(rotulos('selected')).toEqual(['C', 'A', 'B', 'D']);
        });
    });

    describe('busca', () => {
        it('filtra a lista sem perder o foco do campo', () => {
            abrir();

            const busca = overlay().querySelector('[data-search="selected"]');
            busca.focus();
            busca.value = 'tít';
            busca.dispatchEvent(new Event('input', {bubbles: true}));

            expect(rotulos('selected')).toEqual(['Título']);
            expect(overlay().querySelector('[data-search="selected"]')).toBe(busca);
            expect(document.activeElement).toBe(busca);
        });

        it('busca sem resultado mostra o vazio', () => {
            abrir();

            const busca = overlay().querySelector('[data-search="available"]');
            busca.value = 'zzz';
            busca.dispatchEvent(new Event('input', {bubbles: true}));

            expect(lista('available').textContent).toContain('Nenhuma coluna disponível');
        });

        it('"mover todas" respeita o filtro da busca', () => {
            abrir();

            const busca = overlay().querySelector('[data-search="available"]');
            busca.value = 'anexo';
            busca.dispatchEvent(new Event('input', {bubbles: true}));
            mover('allToSelected').click();

            expect(rotulos('selected')).toContain('Anexos');
            // "Observação" nao estava filtrada para dentro, entao continua la.
            busca.value = '';
            busca.dispatchEvent(new Event('input', {bubbles: true}));
            expect(rotulos('available')).toEqual(['Observação']);
        });
    });

    describe('drag and drop', () => {
        it('arrastar de disponíveis para a área vazia das selecionadas move', () => {
            abrir();

            const alvo = lista('selected');
            alvo.dispatchEvent(dragEvent('drop', {field: 'OBS', source: 'available'}));

            expect(rotulos('selected')).toContain('Observação');
        });

        it('arrastar de selecionadas para disponíveis remove', () => {
            abrir();

            lista('available').dispatchEvent(dragEvent('drop', {field: 'TITULO', source: 'selected'}));

            expect(rotulos('selected')).toEqual(['Número', 'Situação']);
        });

        it('soltar sobre um item das selecionadas reordena antes dele', () => {
            abrir();

            const alvo = itens('selected').find((el) => el.getAttribute('data-field') === 'NUMERO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {field: 'SITUACAO', source: 'selected'}, {clientY: 105}));

            expect(rotulos('selected')).toEqual(['Situação', 'Número', 'Título']);
        });

        it('soltar na metade de baixo reordena depois dele', () => {
            abrir();

            const alvo = itens('selected').find((el) => el.getAttribute('data-field') === 'NUMERO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {field: 'SITUACAO', source: 'selected'}, {clientY: 125}));

            expect(rotulos('selected')).toEqual(['Número', 'Situação', 'Título']);
        });

        it('arrastar de disponíveis sobre um item traz e já posiciona', () => {
            abrir();

            const alvo = itens('selected').find((el) => el.getAttribute('data-field') === 'NUMERO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {field: 'OBS', source: 'available'}, {clientY: 105}));

            expect(rotulos('selected')).toEqual(['Observação', 'Número', 'Título', 'Situação']);
        });

        it('soltar o item sobre si mesmo não faz nada', () => {
            abrir();

            const alvo = itens('selected').find((el) => el.getAttribute('data-field') === 'TITULO');
            medir(alvo, {top: 100, left: 0, width: 200, height: 30});
            alvo.dispatchEvent(dragEvent('drop',
                {field: 'TITULO', source: 'selected'}, {clientY: 105}));

            expect(rotulos('selected')).toEqual(['Número', 'Título', 'Situação']);
        });

        it('drop com payload inválido não quebra', () => {
            abrir();
            expect(() => lista('selected').dispatchEvent(dragEvent('drop', null))).not.toThrow();
            expect(rotulos('selected')).toEqual(['Número', 'Título', 'Situação']);
        });

        it('dragstart marca o item e dragend desmarca', () => {
            abrir();

            const item = itens('selected')[0];
            item.dispatchEvent(dragEvent('dragstart', null));
            expect(item.classList.contains('dk-grid-column-config-item--dragging')).toBe(true);

            item.dispatchEvent(dragEvent('dragend', null));
            expect(item.classList.contains('dk-grid-column-config-item--dragging')).toBe(false);
        });
    });

    describe('restaurar padrão', () => {
        it('volta às defaultColumns', () => {
            abrir({
                load: (onDone) => onDone({
                    columns: clonar(COLUNAS),
                    defaultColumns: [
                        {field: 'NUMERO', label: 'Número', order: 1, visible: true},
                        {field: 'OBS', label: 'Observação', order: 2, visible: true}
                    ]
                })
            });

            mover('allToAvailable').click();
            acao('restore').click();

            expect(rotulos('selected')).toEqual(['Número', 'Observação']);
        });

        it('limpa busca e seleção', () => {
            abrir({load: (onDone) => onDone({columns: clonar(COLUNAS), defaultColumns: clonar(COLUNAS)})});

            const busca = overlay().querySelector('[data-search="selected"]');
            busca.value = 'tít';
            busca.dispatchEvent(new Event('input', {bubbles: true}));
            selecionar('selected', 'TITULO');

            acao('restore').click();

            expect(overlay().querySelector('[data-search="selected"]').value).toBe('');
            expect(reordenar('up').disabled).toBe(true);
        });

        it('sem defaultColumns, usa o estado atual como padrão', () => {
            abrir();
            expect(() => acao('restore').click()).not.toThrow();
        });
    });

    describe('save', () => {
        it('envia as colunas com ordem e visibilidade', () => {
            const salvar = vi.fn();
            abrir({save: salvar});

            selecionar('available', 'OBS');
            mover('toSelected').click();
            acao('save').click();

            const dados = salvar.mock.calls[0][0];
            expect(dados.columns).toContainEqual({field: 'OBS', order: 4, visible: true});
            expect(dados.showOnlySelected).toBe(false);

            // Coluna invisivel sem ordem propria recebe a posicao dela no
            // array como fallback - nao 0, que o host nao saberia ordenar.
            const anexo = dados.columns.find((c) => c.field === 'ANEXO');
            expect(anexo.visible).toBe(false);
            expect(anexo.order).toBeGreaterThan(0);
        });

        it('fecha no sucesso', () => {
            abrir({save: (dados, onSucesso) => onSucesso()});
            acao('save').click();

            expect(overlay()).toBeNull();
        });

        it('no erro reabilita o botão e chama onError', () => {
            const onError = vi.fn();
            abrir({save: (dados, onSucesso, erro) => erro('Timeout'), onError});

            acao('save').click();

            expect(onError).toHaveBeenCalledWith('Timeout');
            expect(overlay()).toBeTruthy();
            expect(acao('save').disabled).toBe(false);
            expect(acao('save').textContent).toBe('Salvar');
        });

        it('mostra "Salvando..." enquanto não resolve e ignora clique duplo', () => {
            const salvar = vi.fn();
            abrir({save: salvar});

            acao('save').click();
            expect(acao('save').textContent).toBe('Salvando...');
            expect(acao('save').disabled).toBe(true);

            acao('save').click();
            expect(salvar).toHaveBeenCalledTimes(1);
        });

        it('sem função save, não quebra', () => {
            const config = new GridColumnConfig();
            config.open({load: (onDone) => onDone({columns: clonar(COLUNAS)})});

            expect(() => acao('save').click()).not.toThrow();
        });
    });

    describe('share', () => {
        it('o checkbox vem desabilitado com tooltip explicando', () => {
            abrir();

            const cb = overlay().querySelector('[data-role="share"]');
            expect(cb.disabled).toBe(true);
            expect(cb.closest('label').getAttribute('data-dk-tooltip'))
                .toContain('salva neste navegador');
        });

        it('allowSharing habilita e o valor vai no save', () => {
            const salvar = vi.fn();
            abrir({allowSharing: true, save: salvar});

            const cb = overlay().querySelector('[data-role="share"]');
            expect(cb.disabled).toBe(false);
            cb.checked = true;
            acao('save').click();

            expect(salvar.mock.calls[0][0].showOnlySelected).toBe(true);
        });
    });

    describe('close', () => {
        it('o X, o Cancelar, o Escape e o clique no overlay fecham', () => {
            abrir();
            acao('close').click();
            expect(overlay()).toBeNull();

            abrir();
            acao('cancel').click();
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
            overlay().querySelector('.dk-grid-column-config').click();
            expect(overlay()).toBeTruthy();
        });

        it('dispara onClose', () => {
            const onClose = vi.fn();
            const config = abrir({onClose});
            config.close();

            expect(onClose).toHaveBeenCalled();
        });

        it('onClose não dispara ao abrir nem em destroy() sem nada aberto', () => {
            const onClose = vi.fn();
            const config = abrir({onClose});
            expect(onClose).not.toHaveBeenCalled();

            config.close();
            expect(onClose).toHaveBeenCalledTimes(1);
            config.destroy();
            config.close();
            expect(onClose).toHaveBeenCalledTimes(1);

            const vazio = new GridColumnConfig();
            const outro = vi.fn();
            vazio.options = {onClose: outro};
            vazio.destroy();
            expect(outro).not.toHaveBeenCalled();
        });

        it('reabrir aberto avisa o onClose antigo, não o novo', () => {
            const antigo = vi.fn();
            const novo = vi.fn();
            const config = abrir({onClose: antigo});
            config.open({load: (onDone) => onDone({columns: clonar(COLUNAS)}), save: () => {}, onClose: novo});
            expect(antigo).toHaveBeenCalledTimes(1);
            expect(novo).not.toHaveBeenCalled();
        });

        it('a mesma instância reabrindo não acumula overlay', () => {
            const config = abrir();
            config.open({
                load: (onDone) => onDone({columns: clonar(COLUNAS)}),
                save: () => {}
            });

            expect(document.querySelectorAll('.dk-grid-column-config-overlay')).toHaveLength(1);
        });

        it('reabrir descarta a seleção e a busca da sessão anterior', () => {
            const config = abrir();
            selecionar('selected', 'TITULO');

            config.open({
                load: (onDone) => onDone({columns: clonar(COLUNAS)}),
                save: () => {}
            });

            expect(reordenar('up').disabled).toBe(true);
            expect(overlay().querySelector('[data-search="selected"]').value).toBe('');
        });

        it('close e destroy são idempotentes', () => {
            const config = abrir();
            config.close();

            expect(() => config.close()).not.toThrow();
            expect(() => config.destroy()).not.toThrow();
            expect(config.isOpen()).toBe(false);
        });
    });

    it('escapa label e field vindos do banco', () => {
        abrir({
            subtitle: '<img src=x>',
            load: (onDone) => onDone({columns: [
                {field: '" onload="alert(1)', label: 'A & <b>B</b>', visible: false}
            ]})
        });

        expect(overlay().querySelector('img')).toBeNull();
        expect(overlay().querySelector('b')).toBeNull();
        expect(overlay().textContent).toContain('A & <b>B</b>');
        expect(itens('available')[0].getAttribute('onload')).toBeNull();
    });

    it('coluna sem label cai no field', () => {
        abrir({load: (onDone) => onDone({columns: [{field: 'SEM_LABEL', visible: true}]})});
        expect(rotulos('selected')).toEqual(['SEM_LABEL']);
    });

    it('a seção recolhe e expande', () => {
        abrir();

        const header = overlay().querySelector('[data-toggle-section="columns"]');
        header.click();

        const secao = overlay().querySelector('[data-section="columns"]');
        expect(secao.classList.contains('dk-grid-column-config-section--collapsed')).toBe(true);
        expect(header.getAttribute('aria-expanded')).toBe('false');

        header.click();
        expect(secao.classList.contains('dk-grid-column-config-section--collapsed')).toBe(false);
    });

    it('aguenta lista de colunas vazia', () => {
        abrir({load: (onDone) => onDone({columns: []})});

        expect(lista('available').textContent).toContain('Nenhuma coluna disponível');
        expect(lista('selected').textContent).toContain('Nenhuma coluna selecionada');
        expect(mover('allToSelected').disabled).toBe(true);
    });
});
