import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {GridToolbar} from '../src/components/grid-toolbar/grid-toolbar.js';

let host;

function montar(options) {
    const t = new GridToolbar(options);
    t.mount(host);
    return t;
}

const botao = (acao) => host.querySelector('[data-action="' + acao + '"]');
const input = () => host.querySelector('[data-role="search"]');

describe('GridToolbar', () => {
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
        montar({title: 'Árvore de Ativos', subtitle: 'Gestão de ativos'});

        expect(host.querySelector('.dk-grid-toolbar-title').textContent).toBe('Árvore de Ativos');
        expect(host.querySelector('.dk-grid-toolbar-subtitle').textContent).toBe('Gestão de ativos');
    });

    it('omite título e subtítulo quando não informados', () => {
        montar({});
        expect(host.querySelector('.dk-grid-toolbar-title')).toBeNull();
        expect(host.querySelector('.dk-grid-toolbar-subtitle')).toBeNull();
    });

    it('escapa título e subtítulo', () => {
        montar({title: '<img src=x>', subtitle: 'A & B'});
        expect(host.querySelector('img')).toBeNull();
        expect(host.textContent).toContain('<img src=x>');
        expect(host.textContent).toContain('A & B');
    });

    it('sem nenhuma callback, não renderiza botão algum', () => {
        montar({title: 'x'});
        expect(host.querySelectorAll('button')).toHaveLength(0);
    });

    it.each([
        ['add', 'plus'],
        ['print', 'printer'],
        ['delete', 'trash-2'],
        ['duplicate', 'copy'],
        ['refresh', 'refresh-cw'],
        ['config', 'settings']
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
            config: vi.fn(), duplicate: vi.fn(), print: vi.fn(),
            save: vi.fn()
        };
        montar(cbs);

        Object.keys(cbs).forEach((acao) => {
            botao(acao).click();
            expect(cbs[acao], acao).toHaveBeenCalledTimes(1);
        });
    });

    it('"Salvar" só aparece com a callback save', () => {
        montar({});
        expect(host.querySelector('.dk-toolbar-btn-text')).toBeNull();

        host.innerHTML = '';
        montar({save: () => {}});
        expect(host.querySelector('.dk-toolbar-btn-text').textContent).toBe('Salvar');
    });

    it('respeita a ordem do cluster: print antes de delete', () => {
        montar({add: () => {}, print: () => {}, delete: () => {}, refresh: () => {}});

        const ordem = [...host.querySelectorAll('[data-action]')].map((b) => b.getAttribute('data-action'));
        expect(ordem).toEqual(['add', 'print', 'delete', 'refresh']);
    });

    it('os botões de destaque e perigo recebem o modificador', () => {
        montar({add: () => {}, delete: () => {}});

        expect(botao('add').className).toContain('dk-toolbar-btn--primary');
        expect(botao('delete').className).toContain('dk-toolbar-btn--danger');
    });

    describe('search', () => {
        it('não renderiza sem a option search', () => {
            montar({refresh: () => {}});
            expect(input()).toBeNull();
        });

        it('renderiza com valor e placeholder, ambos escapados', () => {
            montar({search: {value: 'a" x', placeholder: '<b>buscar</b>'}});

            expect(input().value).toBe('a" x');
            expect(input().getAttribute('placeholder')).toBe('<b>buscar</b>');
            expect(host.querySelector('b')).toBeNull();
        });

        it('onChange é debounced', () => {
            const onChange = vi.fn();
            montar({search: {onChange}});

            input().value = 'rol';
            input().dispatchEvent(new Event('input', {bubbles: true}));
            expect(onChange).not.toHaveBeenCalled();

            vi.advanceTimersByTime(200);
            expect(onChange).toHaveBeenCalledWith('rol');
        });

        it('teclas seguidas disparam onChange uma vez só', () => {
            const onChange = vi.fn();
            montar({search: {onChange}});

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
            montar({search: {onChange, debounceMs: 0}});

            input().value = 'x';
            input().dispatchEvent(new Event('input', {bubbles: true}));
            vi.advanceTimersByTime(0);

            expect(onChange).toHaveBeenCalledWith('x');
        });

        it('limpar esvazia o campo, foca e chama onClear', () => {
            const onClear = vi.fn();
            const onChange = vi.fn();
            montar({search: {value: 'rol', onChange, onClear}});

            botao('clearSearch').click();

            expect(input().value).toBe('');
            expect(document.activeElement).toBe(input());
            expect(onClear).toHaveBeenCalledTimes(1);
            expect(onChange).not.toHaveBeenCalled();
        });

        it('sem onClear, limpar chama onChange("")', () => {
            const onChange = vi.fn();
            montar({search: {value: 'rol', onChange}});

            botao('clearSearch').click();

            expect(onChange).toHaveBeenCalledWith('');
        });

        it('Escape no campo limpa', () => {
            const onClear = vi.fn();
            montar({search: {value: 'rol', onClear}});

            input().dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));

            expect(input().value).toBe('');
            expect(onClear).toHaveBeenCalled();
        });

        it('limpar cancela o debounce pendente', () => {
            const onChange = vi.fn();
            const onClear = vi.fn();
            montar({search: {onChange, onClear}});

            input().value = 'rol';
            input().dispatchEvent(new Event('input', {bubbles: true}));
            botao('clearSearch').click();
            vi.advanceTimersByTime(500);

            expect(onChange).not.toHaveBeenCalled();
            expect(onClear).toHaveBeenCalledTimes(1);
        });
    });

    describe('menu de ações', () => {
        it('só aparece com a callback toggleMenu', () => {
            montar({});
            expect(botao('toggleMenu')).toBeNull();

            host.innerHTML = '';
            montar({toggleMenu: () => {}});
            expect(botao('toggleMenu')).toBeTruthy();
        });

        it('fechado por padrão; menuOpen abre', () => {
            montar({toggleMenu: () => {}, menuItems: [{id: 1, label: 'Aprovar'}]});
            expect(host.querySelector('.dk-toolbar-menu')).toBeNull();
            expect(botao('toggleMenu').getAttribute('aria-expanded')).toBe('false');

            host.innerHTML = '';
            montar({toggleMenu: () => {}, menuOpen: true, menuItems: [{id: 1, label: 'Aprovar'}]});
            expect(host.querySelector('.dk-toolbar-menu')).toBeTruthy();
            expect(host.textContent).toContain('Aprovar');
            expect(botao('toggleMenu').getAttribute('aria-expanded')).toBe('true');
        });

        it('menu aberto sem itens mostra o estado vazio', () => {
            montar({toggleMenu: () => {}, menuOpen: true, menuItems: []});
            expect(host.textContent).toContain('Nenhuma ação cadastrada');
        });

        it('clicar num item dispara onMenuItemClick com o item', () => {
            const onMenuItemClick = vi.fn();
            const itens = [{id: 1, label: 'Aprovar'}, {id: 'x2', label: 'Reprovar'}];
            montar({toggleMenu: () => {}, menuOpen: true, menuItems: itens, onMenuItemClick});

            host.querySelectorAll('.dk-toolbar-menu-item')[1].click();

            expect(onMenuItemClick).toHaveBeenCalledWith(itens[1]);
        });

        it('item de menu com id não numérico funciona', () => {
            const onMenuItemClick = vi.fn();
            const itens = [{id: 'aprovar', label: 'Aprovar'}];
            montar({toggleMenu: () => {}, menuOpen: true, menuItems: itens, onMenuItemClick});

            host.querySelector('.dk-toolbar-menu-item').click();

            expect(onMenuItemClick).toHaveBeenCalledWith(itens[0]);
        });

        it('escapa o label do item', () => {
            montar({
                toggleMenu: () => {},
                menuOpen: true,
                menuItems: [{id: 1, label: '<img src=x>'}]
            });
            expect(host.querySelector('img')).toBeNull();
            expect(host.textContent).toContain('<img src=x>');
        });

        it('clicar no item não dispara a callback toggleMenu', () => {
            const toggleMenu = vi.fn();
            const onMenuItemClick = vi.fn();
            montar({
                toggleMenu, menuOpen: true, onMenuItemClick,
                menuItems: [{id: 1, label: 'Aprovar'}]
            });

            host.querySelector('.dk-toolbar-menu-item').click();

            expect(onMenuItemClick).toHaveBeenCalled();
            expect(toggleMenu).not.toHaveBeenCalled();
        });
    });

    describe('extraButtons', () => {
        it('renderiza cada botão extra depois de config, com tooltip e ícone', () => {
            montar({
                config: () => {},
                refresh: () => {},
                extraButtons: [
                    {icon: 'clipboard-list', title: 'Plano', onClick: () => {}},
                    {icon: 'printer', title: 'Etiqueta', onClick: () => {}, variant: 'danger'}
                ]
            });

            const ordem = [...host.querySelectorAll('[data-action]')].map((b) => b.getAttribute('data-action'));
            expect(ordem).toEqual(['refresh', 'config', 'extra', 'extra']);

            const extras = host.querySelectorAll('[data-action="extra"]');
            expect(extras[0].getAttribute('data-dk-tooltip')).toBe('Plano');
            expect(extras[0].getAttribute('aria-label')).toBe('Plano');
            expect(extras[0].querySelector('svg')).toBeTruthy();
            expect(extras[1].className).toContain('dk-toolbar-btn--danger');
        });

        it('clicar dispara o onClick do próprio botão', () => {
            const a = vi.fn();
            const b = vi.fn();
            montar({extraButtons: [{icon: 'copy', title: 'A', onClick: a}, {icon: 'copy', title: 'B', onClick: b}]});

            host.querySelectorAll('[data-action="extra"]')[1].click();

            expect(b).toHaveBeenCalledTimes(1);
            expect(a).not.toHaveBeenCalled();
        });

        it('badge opcional vira contador no canto do botão', () => {
            montar({extraButtons: [{icon: 'filter', title: 'Filtros', onClick: () => {}, badge: 4},
                {icon: 'copy', title: 'B', onClick: () => {}}]});
            const extras = host.querySelectorAll('[data-action="extra"]');
            expect(extras[0].querySelector('.dk-toolbar-btn-badge').textContent).toBe('4');
            expect(extras[1].querySelector('.dk-toolbar-btn-badge')).toBeNull();
        });

        it('disabled desabilita o botão e não dispara', () => {
            const onClick = vi.fn();
            montar({extraButtons: [{icon: 'copy', title: 'A', onClick, disabled: true}]});

            const el = host.querySelector('[data-action="extra"]');
            expect(el.disabled).toBe(true);
            el.click();
            expect(onClick).not.toHaveBeenCalled();
        });

        it('escapa o title', () => {
            montar({extraButtons: [{icon: 'copy', title: '"><img src=x>', onClick: () => {}}]});
            expect(host.querySelector('img')).toBeNull();
        });
    });

    describe('labels', () => {
        it('sobrescreve os textos padrão', () => {
            montar({
                add: () => {}, save: () => {}, toggleMenu: () => {}, menuOpen: true, menuItems: [],
                search: {},
                labels: {add: 'Novo', save: 'Gravar', menu: 'Mais', menuEmpty: 'Vazio', clearSearch: 'Apagar', searchPlaceholder: 'Buscar'}
            });

            expect(botao('add').getAttribute('aria-label')).toBe('Novo');
            expect(botao('save').textContent).toBe('Gravar');
            expect(botao('toggleMenu').getAttribute('aria-label')).toBe('Mais');
            expect(host.querySelector('.dk-toolbar-menu-empty').textContent).toBe('Vazio');
            expect(botao('clearSearch').getAttribute('aria-label')).toBe('Apagar');
            expect(input().getAttribute('placeholder')).toBe('Buscar');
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
        const t = new GridToolbar({add: () => {}});
        expect(() => t.mount(null)).not.toThrow();
    });

    it('destroy solta o listener e cancela o debounce', () => {
        const add = vi.fn();
        const onChange = vi.fn();
        const t = montar({add, search: {onChange}});

        const btnAdd = botao('add');
        const campo = input();
        campo.value = 'x';
        campo.dispatchEvent(new Event('input', {bubbles: true}));

        t.destroy();
        vi.advanceTimersByTime(500);
        btnAdd.click();

        expect(onChange).not.toHaveBeenCalled();
        expect(add).not.toHaveBeenCalled();
        expect(() => t.destroy()).not.toThrow();
    });
});

describe('GridToolbar - menu "Botões adicionais"', () => {
    it('raio com os botões da tabela e clique próprio', () => {
        const el = document.createElement('div');
        document.body.appendChild(el);
        const onButtonsItemClick = vi.fn();
        const t = new GridToolbar({toggleButtonsMenu: () => {}, buttonsItems: [{id: 'B', label: 'Botão'}],
            buttonsMenuOpen: true, onButtonsItemClick});
        t.mount(el);
        expect(el.querySelector('[data-action="toggleButtonsMenu"]')).not.toBe(null);
        el.querySelector('[data-buttons-item="B"]').click();
        expect(onButtonsItemClick).toHaveBeenCalledWith(expect.objectContaining({id: 'B'}));
        t.options = {};
        t.mount(el);
        expect(el.querySelector('[data-action="toggleButtonsMenu"]')).toBe(null);
    });

    describe('tableButtons (menu de botões adicionais gerido pela barra)', () => {
        it('carrega os itens na primeira abertura e executa com as linhas de getRows', async () => {
            vi.useRealTimers();
            const load = vi.fn(() => Promise.resolve([{id: 'B1', label: 'Recalcular'}, {id: 'B2', label: 'Lançar', disabled: true}]));
            const onClick = vi.fn();
            montar({tableButtons: {load, onClick, getRows: () => [{CODMAP: 'A1'}, null]}});

            expect(botao('toggleButtonsMenu')).not.toBe(null);
            botao('toggleButtonsMenu').click();
            await new Promise((r) => setTimeout(r, 0));
            expect(load).toHaveBeenCalledTimes(1);
            expect(host.textContent).toContain('Recalcular');

            host.querySelector('[data-buttons-item="B2"]').click();
            expect(onClick).not.toHaveBeenCalled();

            host.querySelector('[data-buttons-item="B1"]').click();
            expect(onClick).toHaveBeenCalledWith(expect.objectContaining({id: 'B1'}), {rows: [{CODMAP: 'A1'}]});
            expect(host.querySelector('.dk-toolbar-menu--open, [data-buttons-item]')).toBe(null);

            botao('toggleButtonsMenu').click();
            await new Promise((r) => setTimeout(r, 0));
            expect(load).toHaveBeenCalledTimes(1);
        });

        it('fecha ao clicar fora e recarrega com reloadTableButtons', async () => {
            vi.useRealTimers();
            const load = vi.fn(() => []);
            const t = montar({tableButtons: {load, onClick: vi.fn()}});
            botao('toggleButtonsMenu').click();
            await new Promise((r) => setTimeout(r, 0));
            expect(host.textContent).toContain('Nenhum botão cadastrado para esta tabela');

            document.body.click();
            expect(host.textContent).not.toContain('Nenhum botão cadastrado para esta tabela');

            t.reloadTableButtons();
            botao('toggleButtonsMenu').click();
            await new Promise((r) => setTimeout(r, 0));
            expect(load).toHaveBeenCalledTimes(2);
        });

        it('buttonsItems do host tem precedência sobre tableButtons', () => {
            const load = vi.fn();
            montar({buttonsItems: [{id: 'X', label: 'Do host'}], buttonsMenuOpen: true, tableButtons: {load, onClick: vi.fn()}});
            expect(host.textContent).toContain('Do host');
            expect(load).not.toHaveBeenCalled();
        });
    });
});
