import {describe, it, expect, vi, beforeEach} from 'vitest';
import {
    FormToolbar, renderLeft, renderRight, renderActionsMenu
} from '../src/components/form-toolbar/form-toolbar.js';

let host;

function montar(options) {
    const t = new FormToolbar(options);
    t.mount(host);
    return t;
}

const botao = (acao) => host.querySelector('[data-action="' + acao + '"]');
const acoesVisiveis = () => [...host.querySelectorAll('[data-action]')].map((b) => b.getAttribute('data-action'));

/** Estado tipico de aba editavel, em formulario, com registro carregado. */
const BASE = {
    hasForm: true,
    formMode: true,
    hasRecord: true,
    total: 10,
    currentIndex: 3
};

describe('FormToolbar', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    it('monta os dois lados da faixa', () => {
        montar(BASE);
        expect(host.querySelector('.dk-form-toolbar-left')).toBeTruthy();
        expect(host.querySelector('.dk-form-toolbar-right')).toBeTruthy();
    });

    it('aba editável em formulário mostra o conjunto completo', () => {
        montar(BASE);
        expect(acoesVisiveis()).toEqual([
            'toggleMode', 'add', 'first', 'previous', 'next', 'last',
            'delete', 'duplicate', 'save', 'refresh',
            'toggleMenu', 'config'
        ]);
    });

    it('readOnly deixa só Atualizar (e a engrenagem)', () => {
        montar({...BASE, readOnly: true});
        expect(acoesVisiveis()).toEqual(['refresh', 'toggleMenu', 'config']);
    });

    it('readOnly não tem ações de edição; engrenagem e menu seguem as próprias opções', () => {
        montar({...BASE, readOnly: true, hideConfig: true});
        expect(acoesVisiveis()).toEqual(['refresh', 'toggleMenu']);

        montar({...BASE, readOnly: true, hasForm: false});
        expect(acoesVisiveis()).toEqual(['refresh', 'config']);

        for (const edicao of ['toggleMode', 'add', 'first', 'previous', 'next', 'last', 'delete', 'duplicate', 'save']) {
            montar({...BASE, readOnly: true});
            expect(acoesVisiveis()).not.toContain(edicao);
        }
    });

    it('hideAdd esconde Adicionar e Duplicar, mantendo o resto', () => {
        montar({...BASE, hideAdd: true});
        const a = acoesVisiveis();

        expect(a).not.toContain('add');
        expect(a).not.toContain('duplicate');
        expect(a).toContain('delete');
        expect(a).toContain('save');
        expect(a).toContain('next');
    });

    it('hideDelete esconde só Excluir', () => {
        montar({...BASE, hideDelete: true});
        const a = acoesVisiveis();

        expect(a).not.toContain('delete');
        expect(a).toContain('add');
        expect(a).toContain('duplicate');
    });

    it('sem formulário some a navegação, o alternar modo, o salvar e o duplicar', () => {
        montar({...BASE, hasForm: false});
        const a = acoesVisiveis();

        ['toggleMode', 'first', 'previous', 'next', 'last',
            'duplicate', 'save', 'toggleMenu']
            .forEach((x) => expect(a, x).not.toContain(x));

        expect(a).toContain('add');
        expect(a).toContain('delete');
        expect(a).toContain('refresh');
    });

    it('o tooltip de alternarModo muda com o modo', () => {
        montar(BASE);
        expect(botao('toggleMode').getAttribute('data-dk-tooltip')).toBe('Ver como grade');

        host.innerHTML = '';
        montar({...BASE, formMode: false});
        expect(botao('toggleMode').getAttribute('data-dk-tooltip')).toBe('Editar em formulário');
    });

    describe('habilitação da navegação', () => {
        it('no primeiro registro, voltar fica desabilitado', () => {
            montar({...BASE, currentIndex: 0});
            expect(botao('first').disabled).toBe(true);
            expect(botao('previous').disabled).toBe(true);
            expect(botao('next').disabled).toBe(false);
        });

        it('no último registro real, próximo continua habilitado (há o novo em branco)', () => {
            montar({...BASE, currentIndex: 9, total: 10});
            expect(botao('next').disabled).toBe(false);
            expect(botao('last').disabled).toBe(true);
        });

        it('no registro novo em branco, "Último" continua habilitado', () => {
            // Bug corrigido na origem em 2026-11-10: currentIndex === total e o
            // registro novo ainda nao salvo; ha um ultimo registro real para
            // voltar, entao o botao NAO pode ficar desabilitado.
            montar({...BASE, currentIndex: 10, total: 10});
            expect(botao('last').disabled).toBe(false);
            expect(botao('next').disabled).toBe(true);
        });

        it('fora do formulário, toda a navegação fica desabilitada', () => {
            montar({...BASE, formMode: false});
            ['first', 'previous', 'next', 'last']
                .forEach((a) => expect(botao(a).disabled, a).toBe(true));
        });

        it('sem registros, "Último" fica desabilitado', () => {
            montar({...BASE, total: 0, currentIndex: 0});
            expect(botao('last').disabled).toBe(true);
        });
    });

    describe('habilitação de ação', () => {
        it('excluir exige registro selecionado', () => {
            montar({...BASE, hasRecord: false});
            expect(botao('delete').disabled).toBe(true);

            host.innerHTML = '';
            montar(BASE);
            expect(botao('delete').disabled).toBe(false);
        });

        it('duplicar exige registro de verdade, não só estar em formulário', () => {
            // Bug corrigido na origem em 2026-11-10: antes bastava formMode.
            montar({...BASE, hasRecord: false});
            expect(botao('duplicate').disabled).toBe(true);
        });

        it('salvar exige estar em formulário', () => {
            montar({...BASE, formMode: false});
            expect(botao('save').disabled).toBe(true);
        });
    });

    it('hideConfig esconde o configurarAbas', () => {
        montar({...BASE, hideConfig: true});
        expect(botao('config')).toBeNull();
        expect(botao('toggleMenu')).toBeTruthy();
    });

    it('cada botão dispara a ação correspondente', () => {
        const actions = {
            toggleMode: vi.fn(), add: vi.fn(), first: vi.fn(),
            previous: vi.fn(), next: vi.fn(), last: vi.fn(),
            duplicate: vi.fn(), save: vi.fn(),
            delete: vi.fn(), refresh: vi.fn(), config: vi.fn(),
            toggleMenu: vi.fn()
        };
        montar({...BASE, actions});

        Object.keys(actions).forEach((nome) => {
            botao(nome).click();
            expect(actions[nome], nome).toHaveBeenCalledTimes(1);
        });
    });

    it('botão desabilitado não dispara ação', () => {
        const previous = vi.fn();
        montar({...BASE, currentIndex: 0, actions: {previous}});

        botao('previous').click();

        expect(previous).not.toHaveBeenCalled();
    });

    it('não quebra sem o mapa de ações', () => {
        montar(BASE);
        expect(() => botao('refresh').click()).not.toThrow();
    });

    describe('menu de ações', () => {
        it('abre com menuOpen e lista os botões de ação', () => {
            montar({...BASE, menuOpen: true, menuItems: [{id: 7, label: 'Encerrar OS'}]});

            expect(host.querySelector('.dk-toolbar-menu')).toBeTruthy();
            expect(host.textContent).toContain('Encerrar OS');
        });

        it('menu "Botões adicionais" (raio) depois da engrenagem, com os itens próprios', () => {
            const onButtonsItemClick = vi.fn();
            const onMenuItemClick = vi.fn();
            montar({...BASE, menuOpen: true, menuItems: [{id: 1, label: 'Ação'}],
                buttonsMenuOpen: true, buttonsItems: [{id: 1, label: 'Botão da tabela'}], onButtonsItemClick, onMenuItemClick});
            const acoes = [...host.querySelectorAll('.dk-form-toolbar-right [data-action]')].map((b) => b.getAttribute('data-action'));
            expect(acoes.slice(-3)).toEqual(['toggleMenu', 'config', 'toggleButtonsMenu']);
            host.querySelector('[data-buttons-item="1"]').click();
            expect(onButtonsItemClick).toHaveBeenCalledWith(expect.objectContaining({label: 'Botão da tabela'}));
            expect(onMenuItemClick).not.toHaveBeenCalled();
        });

        it('sem buttonsItems não há raio; lista vazia mostra o aviso', () => {
            montar({...BASE});
            expect(host.querySelector('[data-action="toggleButtonsMenu"]')).toBe(null);
            montar({...BASE, buttonsItems: [], buttonsMenuOpen: true});
            expect(host.textContent).toContain('Nenhum botão cadastrado para esta tabela');
        });

        it('clique fora fecha o menu aberto (chama a ação de alternar)', () => {
            const toggleMenu = vi.fn();
            const toggleButtonsMenu = vi.fn();
            montar({...BASE, menuOpen: true, menuItems: [{id: 1, label: 'X'}], buttonsItems: [], buttonsMenuOpen: true,
                actions: {toggleMenu, toggleButtonsMenu}});
            host.querySelector('.dk-toolbar-menu-item').click();
            expect(toggleMenu).not.toHaveBeenCalled();
            document.body.click();
            expect(toggleMenu).toHaveBeenCalledTimes(1);
            expect(toggleButtonsMenu).toHaveBeenCalledTimes(1);
            document.body.click();
            expect(toggleMenu).toHaveBeenCalledTimes(1);
        });

        it('botão do menu tem a seta para baixo', () => {
            montar({...BASE, menuOpen: false, menuItems: [{id: 1, label: 'X'}]});
            const btn = host.querySelector('[data-action="toggleMenu"]');
            expect(btn.classList.contains('dk-toolbar-btn--menu')).toBe(true);
            expect(btn.querySelector('.dk-toolbar-menu-caret svg')).not.toBe(null);
        });

        it('item do menu com ícone, desabilitado e tooltip não dispara o clique', () => {
            const onMenuItemClick = vi.fn();
            montar({...BASE, menuOpen: true, onMenuItemClick, menuItems: [
                {id: 1, label: 'Programar', icon: 'calendar'},
                {id: 2, label: 'Cancelar', disabled: true, title: 'Só em OS aberta'}
            ]});
            const itens = [...host.querySelectorAll('.dk-toolbar-menu-item')];
            expect(itens[0].classList.contains('dk-toolbar-menu-item--icon')).toBe(true);
            expect(itens[0].querySelector('svg')).not.toBe(null);
            expect(itens[1].disabled).toBe(true);
            expect(itens[1].getAttribute('data-dk-tooltip')).toBe('Só em OS aberta');
            itens[1].removeAttribute('disabled');
            itens[1].click();
            expect(onMenuItemClick).not.toHaveBeenCalled();
            itens[0].click();
            expect(onMenuItemClick).toHaveBeenCalledWith(expect.objectContaining({id: 1}));
        });

        it('sem botões cadastrados mostra o estado vazio', () => {
            montar({...BASE, menuOpen: true, menuItems: []});
            expect(host.textContent).toContain('Nenhuma ação cadastrada');
        });

        it('onMenuItemClick recebe o item (com o id cru)', () => {
            const onMenuItemClick = vi.fn();
            const menuItems = [{id: 7, label: 'Encerrar OS'}];
            montar({...BASE, menuOpen: true, menuItems, onMenuItemClick});

            host.querySelector('.dk-toolbar-menu-item').click();

            expect(onMenuItemClick).toHaveBeenCalledWith(menuItems[0]);
            expect(onMenuItemClick.mock.calls[0][0].id).toBe(7);
        });

        it('id de ação não numérico chega intacto (antes virava NaN)', () => {
            const onMenuItemClick = vi.fn();
            const menuItems = [{id: 'encerrar', label: 'Encerrar'}];
            montar({...BASE, menuOpen: true, menuItems, onMenuItemClick});

            host.querySelector('.dk-toolbar-menu-item').click();

            expect(onMenuItemClick.mock.calls[0][0].id).toBe('encerrar');
        });
    });

    it('labels sobrescreve os textos padrão', () => {
        montar({...BASE, menuOpen: true, menuItems: [], labels: {add: 'Novo', toGrid: 'Grade', menuEmpty: 'Vazio', config: 'Abas'}});

        expect(botao('add').getAttribute('data-dk-tooltip')).toBe('Novo');
        expect(botao('toggleMode').getAttribute('aria-label')).toBe('Grade');
        expect(botao('config').getAttribute('aria-label')).toBe('Abas');
        expect(host.querySelector('.dk-toolbar-menu-empty').textContent).toBe('Vazio');
        // o que não foi sobrescrito continua no padrão
        expect(botao('refresh').getAttribute('aria-label')).toBe('Atualizar');
    });

    it('mount() repetido não acumula listener', () => {
        const refresh = vi.fn();
        const t = montar({...BASE, actions: {refresh}});
        t.mount(host);

        botao('refresh').click();

        expect(refresh).toHaveBeenCalledTimes(1);
    });

    it('destroy solta o listener', () => {
        const refresh = vi.fn();
        const t = montar({...BASE, actions: {refresh}});
        const btn = botao('refresh');

        t.destroy();
        btn.click();

        expect(refresh).not.toHaveBeenCalled();
        expect(() => t.destroy()).not.toThrow();
    });

    it('mount sem container não quebra', () => {
        const t = new FormToolbar(BASE);
        expect(() => t.mount(null)).not.toThrow();
    });

    describe('funções puras exportadas', () => {
        it('renderLeft devolve HTML sem precisar de instância', () => {
            const html = renderLeft(BASE);
            expect(html).toContain('data-action="add"');
            expect(html).toContain('data-action="refresh"');
        });

        it('renderRight devolve engrenagem e menu', () => {
            const html = renderRight(BASE);
            expect(html).toContain('data-action="config"');
            expect(html).toContain('data-action="toggleMenu"');
        });

        it('renderActionsMenu devolve só o menu', () => {
            const html = renderActionsMenu({menuItems: [{id: 1, label: 'X'}], menuOpen: true});
            expect(html).toContain('dk-toolbar-menu');
            expect(html).toContain('>X<');
        });

        it('renderLeft inclui os extraButtons com data-index', () => {
            const html = renderLeft({...BASE, extraButtons: [{icon: 'filter', title: 'Filtros', badge: 2}]});
            expect(html).toContain('data-action="extra"');
            expect(html).toContain('data-index="0"');
            expect(html).toContain('dk-toolbar-btn-badge');
        });

        it('aguentam options vazias', () => {
            expect(() => renderLeft()).not.toThrow();
            expect(() => renderRight()).not.toThrow();
            expect(() => renderActionsMenu()).not.toThrow();
        });
    });

    describe('extraButtons (lacuna L2)', () => {
        it('desenha depois de Atualizar, com tooltip, ícone e variante', () => {
            montar({...BASE, extraButtons: [
                {icon: 'filter', title: 'Filtros', onClick: () => {}},
                {icon: 'wrench', title: 'Encerrar', onClick: () => {}, variant: 'danger'}
            ]});
            const esquerda = [...host.querySelectorAll('.dk-form-toolbar-left [data-action]')]
                .map((b) => b.getAttribute('data-action'));
            expect(esquerda.slice(-3)).toEqual(['refresh', 'extra', 'extra']);
            const extras = host.querySelectorAll('[data-action="extra"]');
            expect(extras[0].getAttribute('aria-label')).toBe('Filtros');
            expect(extras[0].querySelector('svg')).toBeTruthy();
            expect(extras[1].className).toContain('dk-toolbar-btn--danger');
        });

        it('clique dispara o onClick do botão certo; disabled não dispara', () => {
            const a = vi.fn();
            const b = vi.fn();
            montar({...BASE, extraButtons: [
                {icon: 'copy', title: 'A', onClick: a},
                {icon: 'copy', title: 'B', onClick: b, disabled: true}
            ]});
            const extras = host.querySelectorAll('[data-action="extra"]');
            extras[0].click();
            extras[1].click();
            expect(a).toHaveBeenCalledTimes(1);
            expect(b).not.toHaveBeenCalled();
        });

        it('badge numérico aparece no botão; 0 esconde; acima de 99 vira 99+', () => {
            montar({...BASE, extraButtons: [
                {icon: 'filter', title: 'A', onClick: () => {}, badge: 3},
                {icon: 'filter', title: 'B', onClick: () => {}, badge: 0},
                {icon: 'filter', title: 'C', onClick: () => {}, badge: 150}
            ]});
            const extras = host.querySelectorAll('[data-action="extra"]');
            expect(extras[0].querySelector('.dk-toolbar-btn-badge').textContent).toBe('3');
            expect(extras[1].querySelector('.dk-toolbar-btn-badge')).toBeNull();
            expect(extras[2].querySelector('.dk-toolbar-btn-badge').textContent).toBe('99+');
        });

        it('readOnly não esconde os extras (o host decide)', () => {
            montar({...BASE, readOnly: true, extraButtons: [{icon: 'filter', title: 'F', onClick: () => {}}]});
            expect(acoesVisiveis()).toContain('extra');
        });
    });

    describe('icons (lacuna L2)', () => {
        it('sem icons, o toggleMode usa lista na grade e seta de voltar no formulário', () => {
            const form = renderLeft({...BASE, formMode: true});
            const grade = renderLeft({...BASE, formMode: false});
            const svg = (html) => html.match(/data-action="toggleMode"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];
            expect(svg(form)).toContain('m12 19-7-7 7-7');
            expect(svg(grade)).toContain('M8 6h13');
        });

        it('icons.toGrid/toForm trocam o ícone do toggleMode por estado', () => {
            const icons = {toGrid: 'grid', toForm: 'file-text'};
            montar({...BASE, formMode: true, icons});
            const emForm = botao('toggleMode').innerHTML;
            montar({...BASE, formMode: false, icons});
            const emGrade = botao('toggleMode').innerHTML;
            expect(emForm).not.toBe(emGrade);
            expect(emForm).toContain('<rect width="7" height="7"');
        });

        it('icons.<acao> troca o ícone de qualquer botão', () => {
            montar({...BASE, icons: {refresh: 'rotate-ccw', save: 'save'}});
            expect(botao('refresh').innerHTML).toContain('M3 3v5h5');
            expect(botao('save').innerHTML).toContain('M15.2 3');
        });
    });
});

describe('extraButtons: position e active', () => {
    it("position 'start' vem antes do alternar; o padrão fica depois de Atualizar", () => {
        const html = renderLeft({
            hasForm: true,
            extraButtons: [
                {icon: 'list-filter', title: 'Filtros', position: 'start', onClick() {}},
                {icon: 'zap', title: 'Extra', onClick() {}}
            ]
        });
        const el = document.createElement('div');
        el.innerHTML = html;
        const acoes = [...el.querySelectorAll('[data-action]')].map((b) => b.getAttribute('data-action')
            + (b.hasAttribute('data-index') ? b.getAttribute('data-index') : ''));

        expect(acoes[0]).toBe('extra0');
        expect(acoes[1]).toBe('toggleMode');
        expect(acoes[acoes.length - 1]).toBe('extra1');
        expect(acoes[acoes.length - 2]).toBe('refresh');
    });

    it("position 'right' vai para a direita, antes da engrenagem, e não aparece à esquerda", () => {
        const host = document.createElement('div');
        const aprovar = vi.fn();
        const t = new FormToolbar({
            hasForm: true,
            extraButtons: [
                {icon: 'zap', title: 'Fim', onClick() {}},
                {icon: 'check-circle', title: 'Aprovar', position: 'right', variant: 'primary', onClick: aprovar}
            ]
        });
        t.mount(host);
        const dir = host.querySelector('.dk-form-toolbar-right');
        const acoes = [...dir.querySelectorAll('[data-action]')].map((b) => b.getAttribute('data-action'));
        expect(acoes.slice(0, 3)).toEqual(['extra', 'toggleMenu', 'config']);
        expect(dir.querySelector('[data-action="extra"]').getAttribute('data-index')).toBe('1');
        expect(host.querySelectorAll('[data-action="extra"]').length).toBe(2);
        dir.querySelector('[data-action="extra"]').click();
        expect(aprovar).toHaveBeenCalledTimes(1);
        t.destroy();
    });

    it('active liga a classe e aria-pressed; ausente não põe aria-pressed', () => {
        const el = document.createElement('div');
        el.innerHTML = renderLeft({
            extraButtons: [
                {icon: 'list-filter', title: 'F', active: true, onClick() {}},
                {icon: 'list-filter', title: 'G', active: false, onClick() {}},
                {icon: 'list-filter', title: 'H', onClick() {}}
            ]
        });
        const [a, b, c] = el.querySelectorAll('[data-action="extra"]');
        expect(a.classList.contains('dk-toolbar-btn--active')).toBe(true);
        expect(a.getAttribute('aria-pressed')).toBe('true');
        expect(b.getAttribute('aria-pressed')).toBe('false');
        expect(c.hasAttribute('aria-pressed')).toBe(false);
    });

    it('o clique no extra do início chama o onClick certo', () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const inicio = vi.fn();
        const fim = vi.fn();
        const t = new FormToolbar({
            extraButtons: [
                {icon: 'zap', title: 'Fim', onClick: fim},
                {icon: 'list-filter', title: 'Início', position: 'start', onClick: inicio}
            ]
        });
        t.mount(host);

        host.querySelector('[data-action="extra"]').click();

        expect(inicio).toHaveBeenCalledTimes(1);
        expect(fim).not.toHaveBeenCalled();
        t.destroy();
    });
    it('hideSave e hideMenu escondem Salvar e o menu mesmo com hasForm', () => {
        const el = document.createElement('div');
        new FormToolbar({hasForm: true, formMode: true, hideSave: true, hideMenu: true}).mount(el);
        expect(el.querySelector('[data-action="save"]')).toBeNull();
        expect(el.querySelector('[data-action="toggleMenu"]')).toBeNull();
        expect(el.querySelector('[data-action="toggleMode"]')).not.toBeNull();
    });
});
