import {describe, it, expect, vi, beforeEach} from 'vitest';
import {SkTree} from '../src/components/SkTree/SkTree.js';
import {SkTreeDragDrop} from '../src/components/SkTree/SkTreeDragDrop.js';
import {SkTreeEstrutura} from '../src/components/SkTree/SkTreeEstrutura.js';

let host;

/** Raízes já com `filhos`, como o SkTreeEstrutura devolve. */
function arvore() {
    const prensa = {codMap: 3, codMapPai: 2, codigo: 'A1.1', descricao: 'Prensa', analitica: 'S', filhos: []};
    const linha1 = {codMap: 2, codMapPai: 1, codigo: 'A1', descricao: 'Linha 1', filhos: [prensa]};
    const norte = {codMap: 1, codMapPai: null, codigo: 'A', descricao: 'Fábrica Norte', filhos: [linha1]};
    const sul = {codMap: 4, codMapPai: null, codigo: 'B', descricao: 'Fábrica Sul', filhos: []};
    return [norte, sul];
}

function montar(options) {
    const t = new SkTree(options);
    t.mount(host);
    return t;
}

const linhas = () => [...host.querySelectorAll('[data-cod-map]')];
const linha = (cod) => host.querySelector('[data-cod-map="' + cod + '"]');
const codsVisiveis = () => linhas().map((el) => el.getAttribute('data-cod-map'));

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

describe('SkTree', () => {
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

            expect(linha('1').querySelector('.sk-tree-codigo').textContent).toBe('A');
            expect(linha('1').querySelector('.sk-tree-descricao').textContent).toBe('Fábrica Norte');
        });

        it('nó sem código não renderiza o elemento de código', () => {
            const t = montar();
            t.render([{codMap: 1, descricao: 'Sem código', filhos: []}], {});

            expect(linha('1').querySelector('.sk-tree-codigo')).toBeNull();
        });

        it('estado vazio', () => {
            const t = montar();
            t.render([], {});

            expect(host.querySelector('.sk-tree-vazio').textContent).toBe('Nenhum nó cadastrado.');
        });

        it('aceita textos de vazio próprios', () => {
            const t = montar({vazio: 'Vazio <b>custom</b>', vazioFiltro: 'Nada achado'});
            t.render([], {});
            expect(host.querySelector('b')).toBeNull();
            expect(host.textContent).toContain('Vazio <b>custom</b>');

            t.render(arvore(), {filtroAtivo: true, visiveis: {}});
            expect(host.textContent).toContain('Nada achado');
        });

        it('agrupador e item recebem classes diferentes', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').className).toContain('sk-tree-linha--agrupador');
            expect(linha('3').className).toContain('sk-tree-linha--item');
        });

        it('indenta por nível via custom property', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').style.getPropertyValue('--sk-tree-indent')).toBe('0px');
            expect(linha('2').style.getPropertyValue('--sk-tree-indent')).toBe('28px');
            expect(linha('3').style.getPropertyValue('--sk-tree-indent')).toBe('56px');
        });

        it('marca o nó selecionado', () => {
            const t = montar();
            t.render(arvore(), {selecionadoCodMap: 2});

            expect(linha('2').className).toContain('sk-tree-linha--selecionada');
            expect(linha('2').getAttribute('aria-selected')).toBe('true');
            expect(linha('1').className).not.toContain('--selecionada');
        });

        it('escapa descrição e código', () => {
            const t = montar();
            t.render([{codMap: 1, codigo: '<b>x</b>', descricao: '<img src=a onerror=alert(1)>', filhos: []}], {});

            expect(host.querySelector('img')).toBeNull();
            expect(host.querySelector('b')).toBeNull();
            expect(host.textContent).toContain('<img src=a onerror=alert(1)>');
        });

        it('escapa o codMap dentro do atributo', () => {
            const t = montar();
            t.render([{codMap: '" onload="alert(1)', descricao: 'x', filhos: []}], {});

            expect(linhas()[0].getAttribute('onload')).toBeNull();
        });
    });

    describe('rótulo', () => {
        it('usa descricao quando existe', () => {
            const t = montar();
            expect(t.rotuloNo({descricao: 'Bomba'})).toBe('Bomba');
        });

        it('em nó analítico cai para descrProd e depois descrBem', () => {
            const t = montar();
            expect(t.rotuloNo({analitica: 'S', descrProd: 'Produto'})).toBe('Produto');
            expect(t.rotuloNo({analitica: 'S', descrBem: 'Bem'})).toBe('Bem');
            expect(t.rotuloNo({analitica: 'S'})).toBe('(sem descrição)');
        });

        it('agrupador sem descrição também cai no placeholder', () => {
            const t = montar();
            expect(t.rotuloNo({})).toBe('(sem descrição)');
        });
    });

    describe('expansão', () => {
        it('chevron só aparece em nó com filhos', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(linha('1').querySelector('[data-expandir]')).toBeTruthy();
            expect(linha('3').querySelector('[data-expandir]')).toBeNull();
            expect(linha('4').querySelector('[data-expandir]')).toBeNull();
        });

        it('expandido:false esconde os filhos', () => {
            const t = montar();
            t.render(arvore(), {expandido: {1: false}});

            expect(codsVisiveis()).toEqual(['1', '4']);
        });

        it('clicar no chevron alterna e avisa', () => {
            const onAlternarExpansao = vi.fn();
            const t = montar({onAlternarExpansao});
            t.render(arvore(), {expandido: {}});

            linha('1').querySelector('[data-expandir]').click();

            expect(onAlternarExpansao).toHaveBeenCalledWith('1', false);
            expect(codsVisiveis()).toEqual(['1', '4']);

            linha('1').querySelector('[data-expandir]').click();
            expect(onAlternarExpansao).toHaveBeenLastCalledWith('1', true);
            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
        });

        it('clicar no chevron não seleciona a linha', () => {
            const onSelecionarNo = vi.fn();
            const t = montar({onSelecionarNo});
            t.render(arvore(), {});

            linha('1').querySelector('[data-expandir]').click();

            expect(onSelecionarNo).not.toHaveBeenCalled();
        });

        it('filtroAtivo força tudo expandido', () => {
            const t = montar();
            t.render(arvore(), {filtroAtivo: true, expandido: {1: false, 2: false}});

            expect(codsVisiveis()).toEqual(['1', '2', '3', '4']);
        });
    });

    describe('filtro', () => {
        it('visiveis esconde os nós de fora', () => {
            const t = montar();
            t.render(arvore(), {visiveis: {1: true, 2: true, 3: true}, filtroAtivo: true});

            expect(codsVisiveis()).toEqual(['1', '2', '3']);
        });

        it('sem filho visível, o chevron some', () => {
            // Importante: o chevron olha para filho VISIVEL, nao para filho.
            const t = montar();
            t.render(arvore(), {visiveis: {1: true, 2: true}, filtroAtivo: true});

            expect(linha('2').querySelector('[data-expandir]')).toBeNull();
            expect(linha('1').querySelector('[data-expandir]')).toBeTruthy();
        });

        it('filtro sem resultado mostra a mensagem específica', () => {
            const t = montar();
            t.render(arvore(), {visiveis: {}, filtroAtivo: true});

            expect(host.textContent).toContain('Nenhum item encontrado para a pesquisa.');
        });
    });

    describe('situação e criticidade', () => {
        it('aplica classe por situação', () => {
            const t = montar();
            t.render([
                {codMap: 1, descricao: 'a', situacao: 'INATIVO', filhos: []},
                {codMap: 2, descricao: 'b', situacao: 'REFORMA', filhos: []},
                {codMap: 3, descricao: 'c', situacao: 'DESATIVADO', filhos: []},
                {codMap: 4, descricao: 'd', situacao: 'ATIVO', filhos: []}
            ], {});

            expect(linha('1').className).toContain('sk-tree-linha--inativo');
            expect(linha('2').className).toContain('sk-tree-linha--reforma');
            expect(linha('3').className).toContain('sk-tree-linha--desativada');
            expect(linha('4').className).not.toMatch(/--(inativo|reforma|desativada)/);
        });

        it('nenhuma cor literal em style inline', () => {
            const t = montar();
            t.render([{codMap: 1, descricao: 'a', situacao: 'INATIVO', filhos: []}], {});

            expect(linha('1').innerHTML).not.toMatch(/style="[^"]*#[0-9a-f]{3,6}/i);
        });

        it('classePorSituacao pode ser substituído', () => {
            const t = montar({classePorSituacao: {PARADO: 'inativo'}});
            t.render([{codMap: 1, descricao: 'a', situacao: 'PARADO', filhos: []}], {});

            expect(linha('1').className).toContain('sk-tree-linha--inativo');
        });

        it('badge de criticidade por valor', () => {
            const t = montar();
            t.render([
                {codMap: 1, descricao: 'a', camposExtras: {CRITICIDADE: 'A'}, filhos: []},
                {codMap: 2, descricao: 'b', camposExtras: {CRITICIDADE: 'C'}, filhos: []},
                {codMap: 3, descricao: 'c', camposExtras: {CRITICIDADE: 'Z'}, filhos: []},
                {codMap: 4, descricao: 'd', filhos: []}
            ], {});

            expect(linha('1').querySelector('.sk-tree-criticidade--a').textContent).toBe('A');
            expect(linha('2').querySelector('.sk-tree-criticidade--c')).toBeTruthy();
            expect(linha('3').querySelector('.sk-tree-criticidade')).toBeNull();
            expect(linha('4').querySelector('.sk-tree-criticidade')).toBeNull();
        });

        it('exibeCritNivel "N" esconde o badge; ausente mostra', () => {
            // Default permissivo: so 'N' explicito esconde, para ambiente onde
            // a coluna ainda nao existe continuar mostrando.
            const t = montar();
            t.render([
                {codMap: 1, descricao: 'a', exibeCritNivel: 'N', camposExtras: {CRITICIDADE: 'A'}, filhos: []},
                {codMap: 2, descricao: 'b', camposExtras: {CRITICIDADE: 'A'}, filhos: []}
            ], {});

            expect(linha('1').querySelector('.sk-tree-criticidade')).toBeNull();
            expect(linha('2').querySelector('.sk-tree-criticidade')).toBeTruthy();
        });
    });

    describe('ícone de nível', () => {
        it('usa options.iconeNivel quando existe', () => {
            const iconeNivel = vi.fn(() => '<svg class="meu-icone"></svg>');
            const t = montar({iconeNivel});
            t.render([{codMap: 1, descricao: 'a', iconeNivel: 'industria', filhos: []}], {});

            expect(iconeNivel).toHaveBeenCalledWith('industria');
            expect(host.querySelector('.meu-icone')).toBeTruthy();
        });

        it('sem catálogo, cai no marcador de fallback', () => {
            const t = montar();
            t.render([{codMap: 1, descricao: 'a', filhos: []}], {});

            expect(host.querySelector('.sk-tree-nivel-icone--fallback')).toBeTruthy();
        });

        it('catálogo que devolve vazio também cai no fallback', () => {
            const t = montar({iconeNivel: () => ''});
            t.render([{codMap: 1, descricao: 'a', filhos: []}], {});

            expect(host.querySelector('.sk-tree-nivel-icone--fallback')).toBeTruthy();
        });
    });

    describe('seleção', () => {
        it('clique dispara onSelecionarNo com o nó', () => {
            const onSelecionarNo = vi.fn();
            const t = montar({onSelecionarNo});
            const dados = arvore();
            t.render(dados, {});

            linha('3').click();

            expect(onSelecionarNo).toHaveBeenCalledWith('3', expect.objectContaining({codMap: 3}));
        });

        it('encontrarNo faz busca em profundidade', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(t.encontrarNo(3).descricao).toBe('Prensa');
            expect(t.encontrarNo('3').descricao).toBe('Prensa');
            expect(t.encontrarNo(99)).toBeNull();
        });
    });

    describe('drag and drop', () => {
        it('nós são arrastáveis por padrão', () => {
            const t = montar();
            t.render(arvore(), {});

            expect(host.querySelectorAll('[draggable="true"]').length).toBe(4);
        });

        it('arrastavel:false remove o draggable', () => {
            const t = montar();
            t.render(arvore(), {arrastavel: false});

            expect(host.querySelector('[draggable="true"]')).toBeNull();
        });

        it('dragstart marca o nó e dragend desmarca', () => {
            const t = montar();
            t.render(arvore(), {});

            const no = host.querySelector('[data-arrastavel="1"]');
            no.dispatchEvent(dragEvent('dragstart', null));
            expect(no.classList.contains('sk-tree-no--arrastando')).toBe(true);

            no.dispatchEvent(dragEvent('dragend', null));
            expect(no.classList.contains('sk-tree-no--arrastando')).toBe(false);
        });

        it('dragover realça o alvo e dragleave limpa', () => {
            const t = montar();
            t.render(arvore(), {});

            const alvo = host.querySelector('[data-arrastavel="4"]');
            alvo.dispatchEvent(dragEvent('dragover', '1'));
            expect(alvo.classList.contains('sk-tree-no--alvo')).toBe(true);

            alvo.dispatchEvent(dragEvent('dragleave', null));
            expect(alvo.classList.contains('sk-tree-no--alvo')).toBe(false);
        });

        it('drop dispara onMoverNo com arrastado e alvo', () => {
            const onMoverNo = vi.fn();
            const t = montar({onMoverNo});
            t.render(arvore(), {});

            host.querySelector('[data-arrastavel="4"]').dispatchEvent(dragEvent('drop', '3'));

            expect(onMoverNo).toHaveBeenCalledWith({arrastado: '3', alvo: '4'});
        });

        it('soltar sobre si mesmo não dispara', () => {
            const onMoverNo = vi.fn();
            const t = montar({onMoverNo});
            t.render(arvore(), {});

            host.querySelector('[data-arrastavel="1"]').dispatchEvent(dragEvent('drop', '1'));

            expect(onMoverNo).not.toHaveBeenCalled();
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

    describe('ciclo de vida', () => {
        it('mount repetido não acumula listener', () => {
            const onSelecionarNo = vi.fn();
            const t = montar({onSelecionarNo});
            t.render(arvore(), {});
            t.mount(host);

            linha('1').click();

            expect(onSelecionarNo).toHaveBeenCalledTimes(1);
        });

        it('mount sem container não quebra', () => {
            const t = new SkTree();
            expect(() => t.mount(null)).not.toThrow();
            expect(() => t.render(arvore(), {})).not.toThrow();
        });

        it('destruir solta os listeners', () => {
            const onSelecionarNo = vi.fn();
            const t = montar({onSelecionarNo});
            t.render(arvore(), {});
            const alvo = linha('1');

            t.destruir();
            alvo.click();

            expect(onSelecionarNo).not.toHaveBeenCalled();
            expect(() => t.destruir()).not.toThrow();
        });
    });
});

describe('SkTreeDragDrop', () => {
    /** Lista flat, que é o que o helper de estrutura consome. */
    function nos() {
        return [
            {codMap: 1, codMapPai: null, filhos: []},
            {codMap: 2, codMapPai: 1, filhos: []},
            {codMap: 3, codMapPai: 2, filhos: []},
            {codMap: 4, codMapPai: null, filhos: []}
        ];
    }

    /** Com `filhos` montado, que é o que ehDescendente percorre. */
    function nosComHierarquia() {
        const lista = nos();
        new SkTreeEstrutura().construirArvore(lista);
        return lista;
    }

    it('move e avisa aposMover', () => {
        const lista = nosComHierarquia();
        const aposMover = vi.fn();
        const dd = new SkTreeDragDrop({obterNos: () => lista, aposMover});

        const r = dd.moverNo(3, 4);

        expect(r.ok).toBe(true);
        expect(lista.find((n) => n.codMap === 3).codMapPai).toBe(4);
        expect(aposMover).toHaveBeenCalledTimes(1);
    });

    it('mover para a raiz usa alvo null', () => {
        const lista = nosComHierarquia();
        const dd = new SkTreeDragDrop({obterNos: () => lista});

        dd.moverNo(3, null);

        expect(lista.find((n) => n.codMap === 3).codMapPai).toBeNull();
    });

    it('recusa mover para dentro do próprio descendente', () => {
        const lista = nosComHierarquia();
        const onErro = vi.fn();
        const aposMover = vi.fn();
        const dd = new SkTreeDragDrop({obterNos: () => lista, onErro, aposMover});

        const r = dd.moverNo(1, 3);

        expect(r.ok).toBe(false);
        expect(r.motivo).toBe('estrutura');
        expect(onErro).toHaveBeenCalledWith('Não é possível mover um nó para dentro dele mesmo.');
        expect(aposMover).not.toHaveBeenCalled();
        expect(lista.find((n) => n.codMap === 1).codMapPai).toBeNull();
    });

    it('validarDestino que recusa DESFAZ o move antes de avisar', () => {
        const lista = nosComHierarquia();
        const aposMover = vi.fn();
        const onDestinoInvalido = vi.fn();
        const dd = new SkTreeDragDrop({
            obterNos: () => lista,
            aposMover,
            onDestinoInvalido,
            validarDestino: () => ({ok: false, mensagens: ['Nível não aceita equipamento']})
        });

        const r = dd.moverNo(3, 4);

        expect(r.ok).toBe(false);
        expect(r.motivo).toBe('destino');
        // O ponto do teste: o pai VOLTOU ao original, entao a arvore nunca
        // chega a ser redesenhada na posicao invalida.
        expect(lista.find((n) => n.codMap === 3).codMapPai).toBe(2);
        expect(aposMover).not.toHaveBeenCalled();
        expect(onDestinoInvalido).toHaveBeenCalledWith(['Nível não aceita equipamento']);
    });

    it('validarDestino que aceita segue adiante', () => {
        const lista = nosComHierarquia();
        const aposMover = vi.fn();
        const dd = new SkTreeDragDrop({
            obterNos: () => lista, aposMover,
            validarDestino: () => ({ok: true})
        });

        expect(dd.moverNo(3, 4).ok).toBe(true);
        expect(aposMover).toHaveBeenCalled();
    });

    it('cria a própria instância de SkTreeEstrutura quando não recebe uma', () => {
        const dd = new SkTreeDragDrop({obterNos: () => nosComHierarquia()});
        expect(dd.estrutura).toBeInstanceOf(SkTreeEstrutura);
    });

    it('reaproveita a instância compartilhada', () => {
        const estrutura = new SkTreeEstrutura();
        const dd = new SkTreeDragDrop({estrutura, obterNos: () => []});
        expect(dd.estrutura).toBe(estrutura);
    });

    it('ligarEm conecta a uma árvore', () => {
        const lista = nosComHierarquia();
        const aposMover = vi.fn();
        const tree = new SkTree();
        new SkTreeDragDrop({obterNos: () => lista, aposMover}).ligarEm(tree);

        tree.options.onMoverNo({arrastado: 3, alvo: 4});

        expect(aposMover).toHaveBeenCalled();
    });

    it('não quebra sem callbacks nem sem nós', () => {
        const dd = new SkTreeDragDrop({});
        expect(() => dd.moverNo(1, 2)).not.toThrow();
        expect(dd.moverNo(1, 2).ok).toBe(false);
    });
});
