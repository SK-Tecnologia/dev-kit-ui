import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {SkGridToolbar} from '../src/components/SkGridToolbar/SkGridToolbar.js';

let host;

function montar(options) {
    const t = new SkGridToolbar(options);
    t.mount(host);
    return t;
}

const botao = (acao) => host.querySelector('[data-acao="' + acao + '"]');
const input = () => host.querySelector('[data-papel="pesquisa"]');

describe('SkGridToolbar', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renderiza título e subtítulo', () => {
        montar({titulo: 'Árvore de Ativos', subtitulo: 'Gestão de ativos'});

        expect(host.querySelector('.sk-grid-toolbar-titulo').textContent).toBe('Árvore de Ativos');
        expect(host.querySelector('.sk-grid-toolbar-subtitulo').textContent).toBe('Gestão de ativos');
    });

    it('omite título e subtítulo quando não informados', () => {
        montar({});
        expect(host.querySelector('.sk-grid-toolbar-titulo')).toBeNull();
        expect(host.querySelector('.sk-grid-toolbar-subtitulo')).toBeNull();
    });

    it('escapa título e subtítulo', () => {
        montar({titulo: '<img src=x>', subtitulo: 'A & B'});
        expect(host.querySelector('img')).toBeNull();
        expect(host.textContent).toContain('<img src=x>');
        expect(host.textContent).toContain('A & B');
    });

    it('sem nenhuma callback, não renderiza botão algum', () => {
        montar({titulo: 'x'});
        expect(host.querySelectorAll('button')).toHaveLength(0);
    });

    it.each([
        ['add', 'plus'],
        ['imprimir', 'printer'],
        ['delete', 'trash-2'],
        ['duplicate', 'copy'],
        ['refresh', 'refresh-cw'],
        ['config', 'settings'],
        ['planoManutencao', 'clipboard-list']
    ])('%s só renderiza quando a callback é passada', (acao) => {
        montar({});
        expect(botao(acao)).toBeNull();

        host.innerHTML = '';
        montar({[acao]: () => {}});
        expect(botao(acao)).toBeTruthy();
    });

    it('cada botão dispara a própria callback', () => {
        const cbs = {
            add: vi.fn(), delete: vi.fn(), refresh: vi.fn(),
            config: vi.fn(), duplicate: vi.fn(), imprimir: vi.fn(),
            planoManutencao: vi.fn(), save: vi.fn()
        };
        montar(cbs);

        Object.keys(cbs).forEach((acao) => {
            botao(acao).click();
            expect(cbs[acao], acao).toHaveBeenCalledTimes(1);
        });
    });

    it('"Salvar" só aparece com a callback save', () => {
        montar({});
        expect(host.querySelector('.sk-toolbar-btn-texto')).toBeNull();

        host.innerHTML = '';
        montar({save: () => {}});
        expect(host.querySelector('.sk-toolbar-btn-texto').textContent).toBe('Salvar');
    });

    it('respeita a ordem do cluster: imprimir antes de excluir', () => {
        montar({add: () => {}, imprimir: () => {}, delete: () => {}, refresh: () => {}});

        const ordem = [...host.querySelectorAll('[data-acao]')].map((b) => b.getAttribute('data-acao'));
        expect(ordem).toEqual(['add', 'imprimir', 'delete', 'refresh']);
    });

    it('os botões de destaque e perigo recebem o modificador', () => {
        montar({add: () => {}, delete: () => {}});

        expect(botao('add').className).toContain('sk-toolbar-btn--destaque-escuro');
        expect(botao('delete').className).toContain('sk-toolbar-btn--perigo');
    });

    describe('pesquisa', () => {
        it('não renderiza sem a option pesquisa', () => {
            montar({refresh: () => {}});
            expect(input()).toBeNull();
        });

        it('renderiza com valor e placeholder, ambos escapados', () => {
            montar({pesquisa: {valor: 'a" x', placeholder: '<b>buscar</b>'}});

            expect(input().value).toBe('a" x');
            expect(input().getAttribute('placeholder')).toBe('<b>buscar</b>');
            expect(host.querySelector('b')).toBeNull();
        });

        it('onChange é debounced', () => {
            const onChange = vi.fn();
            montar({pesquisa: {onChange}});

            input().value = 'rol';
            input().dispatchEvent(new Event('input', {bubbles: true}));
            expect(onChange).not.toHaveBeenCalled();

            vi.advanceTimersByTime(200);
            expect(onChange).toHaveBeenCalledWith('rol');
        });

        it('teclas seguidas disparam onChange uma vez só', () => {
            const onChange = vi.fn();
            montar({pesquisa: {onChange}});

            ['r', 'ro', 'rol'].forEach((v) => {
                input().value = v;
                input().dispatchEvent(new Event('input', {bubbles: true}));
                vi.advanceTimersByTime(50);
            });
            vi.advanceTimersByTime(200);

            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledWith('rol');
        });

        it('debounceMs configura o atraso', () => {
            const onChange = vi.fn();
            montar({pesquisa: {onChange, debounceMs: 0}});

            input().value = 'x';
            input().dispatchEvent(new Event('input', {bubbles: true}));
            vi.advanceTimersByTime(0);

            expect(onChange).toHaveBeenCalledWith('x');
        });

        it('limpar esvazia o campo, foca e chama onLimpar', () => {
            const onLimpar = vi.fn();
            const onChange = vi.fn();
            montar({pesquisa: {valor: 'rol', onChange, onLimpar}});

            botao('limparPesquisa').click();

            expect(input().value).toBe('');
            expect(document.activeElement).toBe(input());
            expect(onLimpar).toHaveBeenCalledTimes(1);
            expect(onChange).not.toHaveBeenCalled();
        });

        it('sem onLimpar, limpar chama onChange("")', () => {
            const onChange = vi.fn();
            montar({pesquisa: {valor: 'rol', onChange}});

            botao('limparPesquisa').click();

            expect(onChange).toHaveBeenCalledWith('');
        });

        it('Escape no campo limpa', () => {
            const onLimpar = vi.fn();
            montar({pesquisa: {valor: 'rol', onLimpar}});

            input().dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));

            expect(input().value).toBe('');
            expect(onLimpar).toHaveBeenCalled();
        });

        it('limpar cancela o debounce pendente', () => {
            const onChange = vi.fn();
            const onLimpar = vi.fn();
            montar({pesquisa: {onChange, onLimpar}});

            input().value = 'rol';
            input().dispatchEvent(new Event('input', {bubbles: true}));
            botao('limparPesquisa').click();
            vi.advanceTimersByTime(500);

            expect(onChange).not.toHaveBeenCalled();
            expect(onLimpar).toHaveBeenCalledTimes(1);
        });
    });

    describe('menu de ações', () => {
        it('só aparece com a callback actions', () => {
            montar({});
            expect(botao('actions')).toBeNull();

            host.innerHTML = '';
            montar({actions: () => {}});
            expect(botao('actions')).toBeTruthy();
        });

        it('fechado por padrão; menuAberto abre', () => {
            montar({actions: () => {}, menuItens: [{id: 1, descricao: 'Aprovar'}]});
            expect(host.querySelector('.sk-toolbar-menu')).toBeNull();
            expect(botao('actions').getAttribute('aria-expanded')).toBe('false');

            host.innerHTML = '';
            montar({actions: () => {}, menuAberto: true, menuItens: [{id: 1, descricao: 'Aprovar'}]});
            expect(host.querySelector('.sk-toolbar-menu')).toBeTruthy();
            expect(host.textContent).toContain('Aprovar');
            expect(botao('actions').getAttribute('aria-expanded')).toBe('true');
        });

        it('menu aberto sem itens mostra o estado vazio', () => {
            montar({actions: () => {}, menuAberto: true, menuItens: []});
            expect(host.textContent).toContain('Nenhuma ação cadastrada');
        });

        it('clicar num item dispara onMenuItemClick com o item', () => {
            const onMenuItemClick = vi.fn();
            const itens = [{id: 1, descricao: 'Aprovar'}, {id: 'x2', descricao: 'Reprovar'}];
            montar({actions: () => {}, menuAberto: true, menuItens: itens, onMenuItemClick});

            host.querySelectorAll('.sk-toolbar-menu-item')[1].click();

            expect(onMenuItemClick).toHaveBeenCalledWith(itens[1]);
        });

        it('item de menu com id não numérico funciona', () => {
            const onMenuItemClick = vi.fn();
            const itens = [{id: 'aprovar', descricao: 'Aprovar'}];
            montar({actions: () => {}, menuAberto: true, menuItens: itens, onMenuItemClick});

            host.querySelector('.sk-toolbar-menu-item').click();

            expect(onMenuItemClick).toHaveBeenCalledWith(itens[0]);
        });

        it('escapa a descrição do item', () => {
            montar({
                actions: () => {},
                menuAberto: true,
                menuItens: [{id: 1, descricao: '<img src=x>'}]
            });
            expect(host.querySelector('img')).toBeNull();
            expect(host.textContent).toContain('<img src=x>');
        });

        it('clicar no item não dispara a callback actions', () => {
            const actions = vi.fn();
            const onMenuItemClick = vi.fn();
            montar({
                actions, menuAberto: true, onMenuItemClick,
                menuItens: [{id: 1, descricao: 'Aprovar'}]
            });

            host.querySelector('.sk-toolbar-menu-item').click();

            expect(onMenuItemClick).toHaveBeenCalled();
            expect(actions).not.toHaveBeenCalled();
        });
    });

    it('mount() repetido não acumula listener', () => {
        const add = vi.fn();
        const t = montar({add});
        t.mount(host);
        t.mount(host);

        botao('add').click();

        expect(add).toHaveBeenCalledTimes(1);
    });

    it('mount sem container não quebra', () => {
        const t = new SkGridToolbar({add: () => {}});
        expect(() => t.mount(null)).not.toThrow();
    });

    it('destruir solta o listener e cancela o debounce', () => {
        const add = vi.fn();
        const onChange = vi.fn();
        const t = montar({add, pesquisa: {onChange}});

        const btnAdd = botao('add');
        const campo = input();
        campo.value = 'x';
        campo.dispatchEvent(new Event('input', {bubbles: true}));

        t.destruir();
        vi.advanceTimersByTime(500);
        btnAdd.click();

        expect(onChange).not.toHaveBeenCalled();
        expect(add).not.toHaveBeenCalled();
        expect(() => t.destruir()).not.toThrow();
    });
});
