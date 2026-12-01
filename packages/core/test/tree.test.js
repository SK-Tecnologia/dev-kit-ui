import {describe, it, expect, vi, beforeEach} from 'vitest';
import {Tree} from '../src/components/tree/tree.js';
import {TreeDragDrop} from '../src/components/tree/tree-drag-drop.js';
import {TreeStructure} from '../src/components/tree/tree-structure.js';

let host;

/** Raízes já com `children`, como o TreeStructure devolve. */
function arvore() {
    const prensa = {id: 3, parentId: 2, code: 'A1.1', label: 'Prensa', leaf: true, children: []};
    const linha1 = {id: 2, parentId: 1, code: 'A1', label: 'Linha 1', children: [prensa]};
    const norte = {id: 1, parentId: null, code: 'A', label: 'Fábrica Norte', children: [linha1]};
    const sul = {id: 4, parentId: null, code: 'B', label: 'Fábrica Sul', children: []};
    return [norte, sul];
}

function montar(options) {
    const t = new Tree(options);
    t.mount(host);
    return t;
}

const linhas = () => [...host.querySelectorAll('[data-node-id]')];
const linha = (cod) => host.querySelector('[data-node-id="' + cod + '"]');
const codsVisiveis = () => linhas().map((el) => el.getAttribute('data-node-id'));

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

describe('Tree', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    describe('render', () => {
        it('desenha a hierarquia inteira quando tudo está expandido', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
            expect(host.textContent).toContain('Fábrica Norte');
            expect(host.textContent).toContain('Prensa');
        });

        it('mostra código e descrição', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').querySelector('.dk-tree-code').textContent).toBe('A');
            expect(linha('1').querySelector('.dk-tree-label').textContent).toBe('Fábrica Norte');
        });

        it('nó sem código não renderiza o elemento de código', () => {
            const t = montar();
            t.render([{id: 1, label: 'Sem código', children: []}], {});

            expect(linha('1').querySelector('.dk-tree-code')).toBeNull();
        });

        it('estado vazio', () => {
            const t = montar();
            t.render([], {});

            expect(host.querySelector('.dk-tree-empty').textContent).toBe('Nenhum nó cadastrado.');
        });

        it('aceita textos de vazio próprios', () => {
            const t = montar({emptyText: 'Vazio <b>custom</b>', emptyFilterText: 'Nada achado'});
            t.render([], {});
            expect(host.querySelector('b')).toBeNull();
            expect(host.textContent).toContain('Vazio <b>custom</b>');

            t.render(arvore(), {filterActive: true, visible: {}});
            expect(host.textContent).toContain('Nada achado');
        });

        it('agrupador e item recebem classes diferentes', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').className).toContain('dk-tree-row--group');
            expect(linha('3').className).toContain('dk-tree-row--leaf');
        });

        it('indenta por nível via custom property', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').style.getPropertyValue('--dk-tree-indent')).toBe('0px');
            expect(linha('2').style.getPropertyValue('--dk-tree-indent')).toBe('28px');
            expect(linha('3').style.getPropertyValue('--dk-tree-indent')).toBe('56px');
        });

        it('marca o nó selecionado', () => {
            const t = montar();
            t.render(arvore(), {selectedId: 2});

            expect(linha('2').className).toContain('dk-tree-row--selected');
            expect(linha('2').getAttribute('aria-selected')).toBe('true');
            expect(linha('1').className).not.toContain('--selected');
        });

        it('escapa descrição e código', () => {
            const t = montar();
            t.render([{id: 1, code: '<b>x</b>', label: '<img src=a onerror=alert(1)>', children: []}], {});

            expect(host.querySelector('img')).toBeNull();
            expect(host.querySelector('b')).toBeNull();
            expect(host.textContent).toContain('<img src=a onerror=alert(1)>');
        });

        it('escapa o id dentro do atributo', () => {
            const t = montar();
            t.render([{id: '" onload="alert(1)', label: 'x', children: []}], {});

            expect(linhas()[0].getAttribute('onload')).toBeNull();
        });
    });

    describe('rótulo', () => {
        it('usa label quando existe', () => {
            const t = montar();
            expect(t.getLabel({label: 'Bomba'})).toBe('Bomba');
        });

        it('folha sem label cai no placeholder', () => {
            const t = montar();
            expect(t.getLabel({leaf: true})).toBe('(sem descrição)');
            expect(t.getLabel({leaf: true, label: ''})).toBe('(sem descrição)');
        });

        it('agrupador sem label também cai no placeholder, que é configurável', () => {
            expect(montar().getLabel({})).toBe('(sem descrição)');
            expect(new Tree({untitledText: 'Sem nome'}).getLabel({})).toBe('Sem nome');
        });
    });

    describe('expansão', () => {
        it('chevron só aparece em nó com children', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').querySelector('[data-toggle]')).toBeTruthy();
            expect(linha('3').querySelector('[data-toggle]')).toBeNull();
            expect(linha('4').querySelector('[data-toggle]')).toBeNull();
        });

        it('expanded:false esconde os children', () => {
            const t = montar();
            t.render(arvore(), {expanded: {1: false}});

            expect(codsVisiveis()).toEqual(['1', '4']);
        });

        it('clicar no chevron alterna e avisa', () => {
            const onNodeToggle = vi.fn();
            const t = montar({onNodeToggle});
            t.render(arvore(), {expanded: {}});

            linha('1').querySelector('[data-toggle]').click();

            expect(onNodeToggle).toHaveBeenCalledWith('1', false);
            expect(codsVisiveis()).toEqual(['1', '4']);

            linha('1').querySelector('[data-toggle]').click();
            expect(onNodeToggle).toHaveBeenLastCalledWith('1', true);
            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
        });

        it('clicar no chevron não seleciona a linha', () => {
            const onNodeSelect = vi.fn();
            const t = montar({onNodeSelect});
            t.render(arvore(), {});

            linha('1').querySelector('[data-toggle]').click();

            expect(onNodeSelect).not.toHaveBeenCalled();
        });

        it('não muta o context.expanded do host; o estado fica interno', () => {
            const onNodeToggle = vi.fn();
            const t = montar({onNodeToggle});
            const expanded = Object.freeze({});
            const ctx = {expanded};
            t.render(arvore(), ctx);

            linha('1').querySelector('[data-toggle]').click();

            expect(expanded).toEqual({});
            expect(ctx.expanded).toBe(expanded);
            expect(onNodeToggle).toHaveBeenCalledWith('1', false);
            expect(codsVisiveis()).toEqual(['1', '4']);

            // Re-render com o MESMO objeto (ou mount) preserva o estado interno...
            t.render(arvore(), {expanded});
            t.mount(host);
            expect(codsVisiveis()).toEqual(['1', '4']);

            // ...e um objeto novo do host assume o controle.
            t.render(arvore(), {expanded: {}});
            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
        });

        it('filterActive força tudo expandido', () => {
            const t = montar();
            t.render(arvore(), {filterActive: true, expanded: {1: false, 2: false}});

            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
        });
    });

    describe('filtro', () => {
        it('visible esconde os nós de fora', () => {
            const t = montar();
            t.render(arvore(), {visible: {1: true, 2: true, 3: true}, filterActive: true});

            expect(codsVisiveis()).toEqual(['1', '2', '3']);
        });

        it('sem filho visível, o chevron some', () => {
            // Importante: o chevron olha para filho VISIVEL, nao para filho.
            const t = montar();
            t.render(arvore(), {visible: {1: true, 2: true}, filterActive: true});

            expect(linha('2').querySelector('[data-toggle]')).toBeNull();
            expect(linha('1').querySelector('[data-toggle]')).toBeTruthy();
        });

        it('filtro sem resultado mostra a mensagem específica', () => {
            const t = montar();
            t.render(arvore(), {visible: {}, filterActive: true});

            expect(host.textContent).toContain('Nenhum item encontrado para a pesquisa.');
        });
    });

    describe('status e badge', () => {
        const statusClass = {INATIVO: 'danger', REFORMA: 'warning', DESATIVADO: 'muted'};

        it('aplica classe por status via statusClass', () => {
            const t = montar({statusClass});
            t.render([
                {id: 1, label: 'a', status: 'INATIVO', children: []},
                {id: 2, label: 'b', status: 'REFORMA', children: []},
                {id: 3, label: 'c', status: 'DESATIVADO', children: []},
                {id: 4, label: 'd', status: 'ATIVO', children: []}
            ], {});

            expect(linha('1').className).toContain('dk-tree-row--danger');
            expect(linha('2').className).toContain('dk-tree-row--warning');
            expect(linha('3').className).toContain('dk-tree-row--muted');
            expect(linha('4').className).not.toMatch(/--(danger|warning|muted)/);
        });

        it('nenhuma cor literal em style inline', () => {
            const t = montar({statusClass});
            t.render([{id: 1, label: 'a', status: 'INATIVO', children: []}], {});

            expect(linha('1').innerHTML).not.toMatch(/style="[^"]*#[0-9a-f]{3,6}/i);
        });

        it('sem statusClass, status não gera classe (o core não conhece valores de domínio)', () => {
            const t = montar();
            t.render([{id: 1, label: 'a', status: 'INATIVO', children: []}], {});

            expect(linha('1').className).not.toMatch(/--(danger|warning|muted|inativo)/);
        });

        it('badge com texto e variante', () => {
            const t = montar();
            t.render([
                {id: 1, label: 'a', badge: {text: 'A', variant: 'danger', tooltip: 'Criticidade A'}, children: []},
                {id: 2, label: 'b', badge: {text: 'C'}, children: []},
                {id: 3, label: 'c', badge: {text: 'Z', variant: 'inexistente'}, children: []},
                {id: 4, label: 'd', children: []}
            ], {});

            const b1 = linha('1').querySelector('.dk-tree-badge--danger');
            expect(b1.textContent).toBe('A');
            expect(b1.getAttribute('data-dk-tooltip')).toBe('Criticidade A');
            expect(linha('2').querySelector('.dk-tree-badge--neutral')).toBeTruthy();
            expect(linha('3').querySelector('.dk-tree-badge--neutral')).toBeTruthy();
            expect(linha('4').querySelector('.dk-tree-badge')).toBeNull();
        });

        it('badge sem texto não aparece e o texto é escapado', () => {
            const t = montar();
            t.render([
                {id: 1, label: 'a', badge: {text: '', variant: 'danger'}, children: []},
                {id: 2, label: 'b', badge: {text: '<b>x</b>'}, children: []}
            ], {});

            expect(linha('1').querySelector('.dk-tree-badge')).toBeNull();
            expect(linha('2').querySelector('b')).toBeNull();
            expect(linha('2').querySelector('.dk-tree-badge').textContent).toBe('<b>x</b>');
        });
    });

    describe('ícone', () => {
        it('usa options.getIcon quando existe', () => {
            const getIcon = vi.fn(() => '<svg class="meu-icone"></svg>');
            const t = montar({getIcon});
            t.render([{id: 1, label: 'a', icon: 'industria', children: []}], {});

            expect(getIcon).toHaveBeenCalledWith(expect.objectContaining({id: 1, icon: 'industria'}));
            expect(host.querySelector('.meu-icone')).toBeTruthy();
        });

        it('icon com nome da biblioteca renderiza o ícone embutido', () => {
            const t = montar();
            t.render([{id: 1, label: 'a', icon: 'chevron-right', children: []}], {});

            expect(linha('1').querySelector('svg.dk-tree-icon')).toBeTruthy();
        });

        it('sem ícone, cai no marcador de fallback', () => {
            const t = montar();
            t.render([{id: 1, label: 'a', children: []}], {});

            expect(host.querySelector('.dk-tree-icon--placeholder')).toBeTruthy();
        });

        it('getIcon que devolve vazio também cai no fallback', () => {
            const t = montar({getIcon: () => ''});
            t.render([{id: 1, label: 'a', children: []}], {});

            expect(host.querySelector('.dk-tree-icon--placeholder')).toBeTruthy();
        });
    });

    describe('seleção', () => {
        it('clique dispara onNodeSelect com o nó', () => {
            const onNodeSelect = vi.fn();
            const t = montar({onNodeSelect});
            const dados = arvore();
            t.render(dados, {});

            linha('3').click();

            expect(onNodeSelect).toHaveBeenCalledWith('3', expect.objectContaining({id: 3}));
        });

        it('findNode faz busca em profundidade', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(t.findNode(3).label).toBe('Prensa');
            expect(t.findNode('3').label).toBe('Prensa');
            expect(t.findNode(99)).toBeNull();
        });
    });

    describe('drag and drop', () => {
        it('nós são arrastáveis por padrão', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(host.querySelectorAll('[draggable="true"]').length).toBe(4);
        });

        it('draggable:false remove o draggable', () => {
            const t = montar();
            t.render(arvore(), {draggable: false});

            expect(host.querySelector('[draggable="true"]')).toBeNull();
        });

        it('dragstart marca o nó e dragend desmarca', () => {
            const t = montar();
            t.render(arvore(), {});

            const no = host.querySelector('[data-drag-id="1"]');
            no.dispatchEvent(dragEvent('dragstart', null));
            expect(no.classList.contains('dk-tree-node--dragging')).toBe(true);

            no.dispatchEvent(dragEvent('dragend', null));
            expect(no.classList.contains('dk-tree-node--dragging')).toBe(false);
        });

        it('dragover realça o alvo e dragleave limpa', () => {
            const t = montar();
            t.render(arvore(), {});

            const alvo = host.querySelector('[data-drag-id="4"]');
            alvo.dispatchEvent(dragEvent('dragover', '1'));
            expect(alvo.classList.contains('dk-tree-node--drop-target')).toBe(true);

            alvo.dispatchEvent(dragEvent('dragleave', null));
            expect(alvo.classList.contains('dk-tree-node--drop-target')).toBe(false);
        });

        it('drop dispara onNodeMove com arrastado e alvo', () => {
            const onNodeMove = vi.fn();
            const t = montar({onNodeMove});
            t.render(arvore(), {});

            host.querySelector('[data-drag-id="4"]').dispatchEvent(dragEvent('drop', '3'));

            expect(onNodeMove).toHaveBeenCalledWith({sourceId: '3', targetId: '4'});
        });

        it('soltar na área vazia do container move para a raiz (targetId null)', () => {
            const onNodeMove = vi.fn();
            const t = montar({onNodeMove});
            t.render(arvore(), {});

            const over = dragEvent('dragover', '3');
            host.dispatchEvent(over);
            expect(over.defaultPrevented).toBe(true);
            expect(host.classList.contains('dk-tree--drop-root')).toBe(true);

            host.dispatchEvent(dragEvent('drop', '3'));
            expect(onNodeMove).toHaveBeenCalledWith({sourceId: '3', targetId: null});
            expect(host.classList.contains('dk-tree--drop-root')).toBe(false);
        });

        it('com draggable:false a área vazia não aceita drop', () => {
            const onNodeMove = vi.fn();
            const t = montar({onNodeMove});
            t.render(arvore(), {draggable: false});

            const over = dragEvent('dragover', '3');
            host.dispatchEvent(over);
            expect(over.defaultPrevented).toBe(false);
            host.dispatchEvent(dragEvent('drop', '3'));
            expect(onNodeMove).not.toHaveBeenCalled();
        });

        it('soltar na raiz com TreeDragDrop conectado zera o parentId', () => {
            const lista = [
                {id: 1, parentId: null, label: 'A'},
                {id: 2, parentId: 1, label: 'B'}
            ];
            const estrutura = new TreeStructure();
            const t = montar();
            new TreeDragDrop({structure: estrutura, getNodes: () => lista}).connect(t);
            t.render(estrutura.buildTree(lista), {});

            host.dispatchEvent(dragEvent('drop', '2'));
            expect(lista[1].parentId).toBeNull();
        });

        it('soltar sobre si mesmo não dispara', () => {
            const onNodeMove = vi.fn();
            const t = montar({onNodeMove});
            t.render(arvore(), {});

            host.querySelector('[data-drag-id="1"]').dispatchEvent(dragEvent('drop', '1'));

            expect(onNodeMove).not.toHaveBeenCalled();
        });

        it('folha aceita drop por padrão (dropOnLeaf true)', () => {
            const onNodeMove = vi.fn();
            const t = montar({onNodeMove});
            t.render(arvore(), {});

            const over = dragEvent('dragover', '4');
            host.querySelector('[data-drag-id="3"]').dispatchEvent(over);
            expect(over.defaultPrevented).toBe(true);
            host.querySelector('[data-drag-id="3"]').dispatchEvent(dragEvent('drop', '4'));
            expect(onNodeMove).toHaveBeenCalledWith({sourceId: '4', targetId: '3'});
        });

        it('dropOnLeaf:false recusa folha como alvo (sem realce, sem onNodeMove, sem cair na raiz)', () => {
            const onNodeMove = vi.fn();
            const t = montar({onNodeMove, dropOnLeaf: false});
            t.render(arvore(), {});

            const folha = host.querySelector('[data-drag-id="3"]');
            const over = dragEvent('dragover', '4');
            folha.dispatchEvent(over);
            expect(over.defaultPrevented).toBe(false);
            expect(folha.classList.contains('dk-tree-node--drop-target')).toBe(false);
            expect(host.classList.contains('dk-tree--drop-root')).toBe(false);

            folha.dispatchEvent(dragEvent('drop', '4'));
            expect(onNodeMove).not.toHaveBeenCalled();

            // Agrupador continua aceitando.
            host.querySelector('[data-drag-id="2"]').dispatchEvent(dragEvent('drop', '4'));
            expect(onNodeMove).toHaveBeenCalledWith({sourceId: '4', targetId: '2'});
        });

        it('não publica nada em window (amarra #1 desatada)', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(window.MmsArvoreAtivosCtrl).toBeUndefined();
            expect(host.innerHTML).not.toContain('onclick=');
            expect(host.innerHTML).not.toContain('ondragstart=');
            expect(host.innerHTML).not.toContain('window.');
        });
    });

    describe('getRowMetrics (contrato data-node-id)', () => {
        it('sem container devolve objeto vazio', () => {
            expect(new Tree().getRowMetrics()).toEqual({});
        });

        it('mede só as linhas desenhadas, relativo ao container e somando o scroll', () => {
            const t = montar();
            t.render(arvore(), {expanded: {2: false}});
            host.getBoundingClientRect = () => ({top: 100, height: 300});
            host.scrollTop = 10;
            linhas().forEach((el, i) => {
                el.getBoundingClientRect = () => ({top: 100 + i * 32, height: 32});
            });

            const m = t.getRowMetrics();

            // 3 (Prensa) está dentro de 2, recolhido: não aparece.
            expect(Object.keys(m).sort()).toEqual(['1', '2', '4']);
            expect(m['1']).toEqual({top: 10, height: 32});
            expect(m['2']).toEqual({top: 42, height: 32});
        });

        it('cada linha expõe data-node-id na .dk-tree-row', () => {
            const t = montar();
            t.render(arvore(), {});
            expect(host.querySelector('.dk-tree-row[data-node-id="3"]')).not.toBeNull();
        });
    });

    describe('acessibilidade e teclado', () => {
        const tecla = (el, key) => {
            const ev = new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true});
            el.dispatchEvent(ev);
            return ev;
        };
        const focado = () => document.activeElement.getAttribute('data-node-id');

        it('container ganha role=tree e só uma linha fica no Tab', () => {
            const t = montar();
            t.render(arvore(), {selectedId: 2});

            expect(host.getAttribute('role')).toBe('tree');
            const tabs = linhas().filter((l) => l.getAttribute('tabindex') === '0');
            expect(tabs.map((l) => l.getAttribute('data-node-id'))).toEqual(['2']);
            expect(linha('1').getAttribute('aria-level')).toBe('1');
            expect(linha('3').getAttribute('aria-level')).toBe('3');
            expect(linha('1').getAttribute('aria-expanded')).toBe('true');
            expect(linha('3').hasAttribute('aria-expanded')).toBe(false);
            expect(host.querySelector('.dk-tree-children').getAttribute('role')).toBe('group');
        });

        it('setas cima/baixo andam entre linhas visíveis; Home/End nas pontas', () => {
            const t = montar();
            t.render(arvore(), {expanded: {2: false}});
            linha('1').focus();

            expect(tecla(linha('1'), 'ArrowDown').defaultPrevented).toBe(true);
            expect(focado()).toBe('2');
            tecla(linha('2'), 'ArrowDown');
            expect(focado()).toBe('4');   // 3 está recolhido
            tecla(linha('4'), 'ArrowDown');
            expect(focado()).toBe('4');
            tecla(linha('4'), 'ArrowUp');
            expect(focado()).toBe('2');
            tecla(linha('2'), 'Home');
            expect(focado()).toBe('1');
            tecla(linha('1'), 'End');
            expect(focado()).toBe('4');
            expect(linha('4').getAttribute('tabindex')).toBe('0');
            expect(linha('1').getAttribute('tabindex')).toBe('-1');
        });

        it('direita expande/desce, esquerda recolhe/sobe (com onNodeToggle)', () => {
            const onNodeToggle = vi.fn();
            const t = montar({onNodeToggle});
            t.render(arvore(), {expanded: {1: false}});
            linha('1').focus();

            tecla(linha('1'), 'ArrowRight');
            expect(onNodeToggle).toHaveBeenLastCalledWith('1', true);
            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
            expect(focado()).toBe('1');   // o foco sobrevive ao redesenho

            tecla(linha('1'), 'ArrowRight');
            expect(focado()).toBe('2');
            tecla(linha('2'), 'ArrowRight');
            expect(focado()).toBe('3');
            tecla(linha('3'), 'ArrowRight');   // folha: nada
            expect(focado()).toBe('3');

            tecla(linha('3'), 'ArrowLeft');
            expect(focado()).toBe('2');
            tecla(linha('2'), 'ArrowLeft');
            expect(onNodeToggle).toHaveBeenLastCalledWith('2', false);
            expect(codsVisiveis()).toEqual(['1', '2', '4']);
            expect(focado()).toBe('2');
            tecla(linha('2'), 'ArrowLeft');
            expect(focado()).toBe('1');
            tecla(linha('1'), 'ArrowLeft');
            expect(codsVisiveis()).toEqual(['1', '4']);
        });

        it('Enter e Espaço selecionam', () => {
            const onNodeSelect = vi.fn();
            const t = montar({onNodeSelect});
            t.render(arvore(), {});

            tecla(linha('4'), 'Enter');
            expect(onNodeSelect).toHaveBeenLastCalledWith('4', expect.objectContaining({id: 4}));
            expect(tecla(linha('2'), ' ').defaultPrevented).toBe(true);
            expect(onNodeSelect).toHaveBeenLastCalledWith('2', expect.objectContaining({id: 2}));
            tecla(linha('2'), 'x');
            expect(onNodeSelect).toHaveBeenCalledTimes(2);
        });

        it('Enter no chevron fica com o botão (não seleciona)', () => {
            const onNodeSelect = vi.fn();
            const t = montar({onNodeSelect});
            t.render(arvore(), {});

            tecla(linha('1').querySelector('[data-toggle]'), 'Enter');
            expect(onNodeSelect).not.toHaveBeenCalled();
        });
    });

    describe('ciclo de vida', () => {
        it('mount repetido não acumula listener', () => {
            const onNodeSelect = vi.fn();
            const t = montar({onNodeSelect});
            t.render(arvore(), {});
            t.mount(host);

            linha('1').click();

            expect(onNodeSelect).toHaveBeenCalledTimes(1);
        });

        it('mount sem container não quebra', () => {
            const t = new Tree();
            expect(() => t.mount(null)).not.toThrow();
            expect(() => t.render(arvore(), {})).not.toThrow();
        });

        it('destroy solta os listeners', () => {
            const onNodeSelect = vi.fn();
            const t = montar({onNodeSelect});
            t.render(arvore(), {});
            const alvo = linha('1');

            t.destroy();
            alvo.click();

            expect(onNodeSelect).not.toHaveBeenCalled();
            expect(() => t.destroy()).not.toThrow();
        });
    });
});

describe('TreeDragDrop', () => {
    /** Lista flat, que é o que o helper de estrutura consome. */
    function nos() {
        return [
            {id: 1, parentId: null, children: []},
            {id: 2, parentId: 1, children: []},
            {id: 3, parentId: 2, children: []},
            {id: 4, parentId: null, children: []}
        ];
    }

    /** Com `children` montado, que é o que isDescendant percorre. */
    function nosComHierarquia() {
        const lista = nos();
        new TreeStructure().buildTree(lista);
        return lista;
    }

    it('move e avisa onNodeMove', () => {
        const lista = nosComHierarquia();
        const onNodeMove = vi.fn();
        const dd = new TreeDragDrop({getNodes: () => lista, onNodeMove});

        const r = dd.moveNode(3, 4);

        expect(r.ok).toBe(true);
        expect(lista.find((n) => n.id === 3).parentId).toBe(4);
        expect(onNodeMove).toHaveBeenCalledTimes(1);
    });

    it('mover para a raiz usa alvo null', () => {
        const lista = nosComHierarquia();
        const dd = new TreeDragDrop({getNodes: () => lista});

        dd.moveNode(3, null);

        expect(lista.find((n) => n.id === 3).parentId).toBeNull();
    });

    it('recusa mover para dentro do próprio descendente', () => {
        const lista = nosComHierarquia();
        const onError = vi.fn();
        const onNodeMove = vi.fn();
        const dd = new TreeDragDrop({getNodes: () => lista, onError, onNodeMove});

        const r = dd.moveNode(1, 3);

        expect(r.ok).toBe(false);
        expect(r.reason).toBe('structure');
        expect(onError).toHaveBeenCalledWith('Não é possível mover um nó para dentro dele mesmo.');
        expect(onNodeMove).not.toHaveBeenCalled();
        expect(lista.find((n) => n.id === 1).parentId).toBeNull();
    });

    it('validateTarget que recusa DESFAZ o move antes de avisar', () => {
        const lista = nosComHierarquia();
        const onNodeMove = vi.fn();
        const onInvalidTarget = vi.fn();
        const dd = new TreeDragDrop({
            getNodes: () => lista,
            onNodeMove,
            onInvalidTarget,
            validateTarget: () => ({ok: false, messages: ['Nível não aceita equipamento']})
        });

        const r = dd.moveNode(3, 4);

        expect(r.ok).toBe(false);
        expect(r.reason).toBe('target');
        // O ponto do teste: o pai VOLTOU ao original, entao a arvore nunca
        // chega a ser redesenhada na posicao invalida.
        expect(lista.find((n) => n.id === 3).parentId).toBe(2);
        expect(onNodeMove).not.toHaveBeenCalled();
        expect(onInvalidTarget).toHaveBeenCalledWith(['Nível não aceita equipamento']);
    });

    it('validateTarget que aceita segue adiante', () => {
        const lista = nosComHierarquia();
        const onNodeMove = vi.fn();
        const dd = new TreeDragDrop({
            getNodes: () => lista, onNodeMove,
            validateTarget: () => ({ok: true})
        });

        expect(dd.moveNode(3, 4).ok).toBe(true);
        expect(onNodeMove).toHaveBeenCalled();
    });

    it('cria a própria instância de TreeStructure quando não recebe uma', () => {
        const dd = new TreeDragDrop({getNodes: () => nosComHierarquia()});
        expect(dd.structure).toBeInstanceOf(TreeStructure);
    });

    it('reaproveita a instância compartilhada', () => {
        const structure = new TreeStructure();
        const dd = new TreeDragDrop({structure, getNodes: () => []});
        expect(dd.structure).toBe(structure);
    });

    it('connect conecta a uma árvore', () => {
        const lista = nosComHierarquia();
        const onNodeMove = vi.fn();
        const tree = new Tree();
        new TreeDragDrop({getNodes: () => lista, onNodeMove}).connect(tree);

        tree.options.onNodeMove({sourceId: 3, targetId: 4});

        expect(onNodeMove).toHaveBeenCalled();
    });

    it('não quebra sem callbacks nem sem nós', () => {
        const dd = new TreeDragDrop({});
        expect(() => dd.moveNode(1, 2)).not.toThrow();
        expect(dd.moveNode(1, 2).ok).toBe(false);
    });
});

describe('integração com TreeDragDrop e id numérico', () => {
    it('arrastar no DOM move o nó numérico', () => {
        const nos = [
            {id: 1, parentId: null, label: 'A'},
            {id: 2, parentId: 1, label: 'B'},
            {id: 3, parentId: null, label: 'C'}
        ];
        const structure = new TreeStructure();
        const onNodeMove = vi.fn();
        const t = montar();
        new TreeDragDrop({structure, getNodes: () => nos, onNodeMove}).connect(t);
        t.render(structure.buildTree(nos), {});

        t.options.onNodeMove({sourceId: '2', targetId: '3'});

        expect(onNodeMove).toHaveBeenCalledTimes(1);
        expect(nos[1].parentId).toBe(3);
    });
});
