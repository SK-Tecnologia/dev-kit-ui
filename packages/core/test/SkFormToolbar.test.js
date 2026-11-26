import {describe, it, expect, vi, beforeEach} from 'vitest';
import {
    SkFormToolbar, renderizarEsquerda, renderizarDireita, renderizarMenuAcoes
} from '../src/components/SkFormToolbar/SkFormToolbar.js';

let host;

function montar(options) {
    const t = new SkFormToolbar(options);
    t.mount(host);
    return t;
}

const botao = (acao) => host.querySelector('[data-acao="' + acao + '"]');
const acoesVisiveis = () => [...host.querySelectorAll('[data-acao]')].map((b) => b.getAttribute('data-acao'));

/** Estado tipico de aba editavel, em formulario, com registro carregado. */
const BASE = {
    temFormulario: true,
    emFormulario: true,
    temRegistroSelecionado: true,
    totalRegistros: 10,
    indiceAtual: 3
};

describe('SkFormToolbar', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    it('monta os dois lados da faixa', () => {
        montar(BASE);
        expect(host.querySelector('.sk-form-toolbar-esq')).toBeTruthy();
        expect(host.querySelector('.sk-form-toolbar-dir')).toBeTruthy();
    });

    it('aba editável em formulário mostra o conjunto completo', () => {
        montar(BASE);
        expect(acoesVisiveis()).toEqual([
            'alternarModo', 'novoRegistro', 'primeiro', 'anterior', 'proximo', 'ultimo',
            'excluir', 'duplicarRegistro', 'salvarFormularioToolbar', 'atualizar',
            'configurarAbas', 'alternarMenuBotoes'
        ]);
    });

    it('somenteLeitura deixa só Atualizar (e a engrenagem)', () => {
        montar({...BASE, somenteLeitura: true});
        expect(acoesVisiveis()).toEqual(['atualizar', 'configurarAbas', 'alternarMenuBotoes']);
    });

    it('bloqueiaNovo esconde Adicionar e Duplicar, mantendo o resto', () => {
        montar({...BASE, bloqueiaNovo: true});
        const a = acoesVisiveis();

        expect(a).not.toContain('novoRegistro');
        expect(a).not.toContain('duplicarRegistro');
        expect(a).toContain('excluir');
        expect(a).toContain('salvarFormularioToolbar');
        expect(a).toContain('proximo');
    });

    it('bloqueiaExcluir esconde só Excluir', () => {
        montar({...BASE, bloqueiaExcluir: true});
        const a = acoesVisiveis();

        expect(a).not.toContain('excluir');
        expect(a).toContain('novoRegistro');
        expect(a).toContain('duplicarRegistro');
    });

    it('sem formulário some a navegação, o alternar modo, o salvar e o duplicar', () => {
        montar({...BASE, temFormulario: false});
        const a = acoesVisiveis();

        ['alternarModo', 'primeiro', 'anterior', 'proximo', 'ultimo',
            'duplicarRegistro', 'salvarFormularioToolbar', 'alternarMenuBotoes']
            .forEach((x) => expect(a, x).not.toContain(x));

        expect(a).toContain('novoRegistro');
        expect(a).toContain('excluir');
        expect(a).toContain('atualizar');
    });

    it('o tooltip de alternarModo muda com o modo', () => {
        montar(BASE);
        expect(botao('alternarModo').getAttribute('data-sk-tooltip')).toBe('Ver como grade');

        host.innerHTML = '';
        montar({...BASE, emFormulario: false});
        expect(botao('alternarModo').getAttribute('data-sk-tooltip')).toBe('Editar em formulário');
    });

    describe('habilitação da navegação', () => {
        it('no primeiro registro, voltar fica desabilitado', () => {
            montar({...BASE, indiceAtual: 0});
            expect(botao('primeiro').disabled).toBe(true);
            expect(botao('anterior').disabled).toBe(true);
            expect(botao('proximo').disabled).toBe(false);
        });

        it('no último registro real, próximo continua habilitado (há o novo em branco)', () => {
            montar({...BASE, indiceAtual: 9, totalRegistros: 10});
            expect(botao('proximo').disabled).toBe(false);
            expect(botao('ultimo').disabled).toBe(true);
        });

        it('no registro novo em branco, "Último" continua habilitado', () => {
            // Bug corrigido na origem em 2026-11-10: indiceAtual === total e o
            // registro novo ainda nao salvo; ha um ultimo registro real para
            // voltar, entao o botao NAO pode ficar desabilitado.
            montar({...BASE, indiceAtual: 10, totalRegistros: 10});
            expect(botao('ultimo').disabled).toBe(false);
            expect(botao('proximo').disabled).toBe(true);
        });

        it('fora do formulário, toda a navegação fica desabilitada', () => {
            montar({...BASE, emFormulario: false});
            ['primeiro', 'anterior', 'proximo', 'ultimo']
                .forEach((a) => expect(botao(a).disabled, a).toBe(true));
        });

        it('sem registros, "Último" fica desabilitado', () => {
            montar({...BASE, totalRegistros: 0, indiceAtual: 0});
            expect(botao('ultimo').disabled).toBe(true);
        });
    });

    describe('habilitação de ação', () => {
        it('excluir exige registro selecionado', () => {
            montar({...BASE, temRegistroSelecionado: false});
            expect(botao('excluir').disabled).toBe(true);

            host.innerHTML = '';
            montar(BASE);
            expect(botao('excluir').disabled).toBe(false);
        });

        it('duplicar exige registro de verdade, não só estar em formulário', () => {
            // Bug corrigido na origem em 2026-11-10: antes bastava emFormulario.
            montar({...BASE, temRegistroSelecionado: false});
            expect(botao('duplicarRegistro').disabled).toBe(true);
        });

        it('salvar exige estar em formulário', () => {
            montar({...BASE, emFormulario: false});
            expect(botao('salvarFormularioToolbar').disabled).toBe(true);
        });
    });

    it('semEngrenagem esconde o configurarAbas', () => {
        montar({...BASE, semEngrenagem: true});
        expect(botao('configurarAbas')).toBeNull();
        expect(botao('alternarMenuBotoes')).toBeTruthy();
    });

    it('cada botão dispara a ação correspondente', () => {
        const acoes = {
            alternarModo: vi.fn(), novoRegistro: vi.fn(), primeiro: vi.fn(),
            anterior: vi.fn(), proximo: vi.fn(), ultimo: vi.fn(),
            duplicarRegistro: vi.fn(), salvarFormularioToolbar: vi.fn(),
            excluir: vi.fn(), atualizar: vi.fn(), configurarAbas: vi.fn(),
            alternarMenuBotoes: vi.fn()
        };
        montar({...BASE, acoes});

        Object.keys(acoes).forEach((nome) => {
            botao(nome).click();
            expect(acoes[nome], nome).toHaveBeenCalledTimes(1);
        });
    });

    it('botão desabilitado não dispara ação', () => {
        const anterior = vi.fn();
        montar({...BASE, indiceAtual: 0, acoes: {anterior}});

        botao('anterior').click();

        expect(anterior).not.toHaveBeenCalled();
    });

    it('não quebra sem o mapa de ações', () => {
        montar(BASE);
        expect(() => botao('atualizar').click()).not.toThrow();
    });

    describe('menu de ações', () => {
        it('abre com menuAberto e lista os botões de ação', () => {
            montar({...BASE, menuAberto: true, botoesAcao: [{id: 7, descricao: 'Encerrar OS'}]});

            expect(host.querySelector('.sk-toolbar-menu')).toBeTruthy();
            expect(host.textContent).toContain('Encerrar OS');
        });

        it('sem botões cadastrados mostra o estado vazio', () => {
            montar({...BASE, menuAberto: true, botoesAcao: []});
            expect(host.textContent).toContain('Nenhuma ação cadastrada');
        });

        it('executarBotaoAcao recebe o id cru e o item', () => {
            const executarBotaoAcao = vi.fn();
            const botoesAcao = [{id: 7, descricao: 'Encerrar OS'}];
            montar({...BASE, menuAberto: true, botoesAcao, acoes: {executarBotaoAcao}});

            host.querySelector('.sk-toolbar-menu-item').click();

            expect(executarBotaoAcao).toHaveBeenCalledWith(7, botoesAcao[0]);
        });

        it('id de ação não numérico chega intacto (antes virava NaN)', () => {
            const executarBotaoAcao = vi.fn();
            const botoesAcao = [{id: 'encerrar', descricao: 'Encerrar'}];
            montar({...BASE, menuAberto: true, botoesAcao, acoes: {executarBotaoAcao}});

            host.querySelector('.sk-toolbar-menu-item').click();

            expect(executarBotaoAcao).toHaveBeenCalledWith('encerrar', botoesAcao[0]);
        });
    });

    it('mount() repetido não acumula listener', () => {
        const atualizar = vi.fn();
        const t = montar({...BASE, acoes: {atualizar}});
        t.mount(host);

        botao('atualizar').click();

        expect(atualizar).toHaveBeenCalledTimes(1);
    });

    it('destruir solta o listener', () => {
        const atualizar = vi.fn();
        const t = montar({...BASE, acoes: {atualizar}});
        const btn = botao('atualizar');

        t.destruir();
        btn.click();

        expect(atualizar).not.toHaveBeenCalled();
        expect(() => t.destruir()).not.toThrow();
    });

    it('mount sem container não quebra', () => {
        const t = new SkFormToolbar(BASE);
        expect(() => t.mount(null)).not.toThrow();
    });

    describe('funções puras exportadas', () => {
        it('renderizarEsquerda devolve HTML sem precisar de instância', () => {
            const html = renderizarEsquerda(BASE);
            expect(html).toContain('data-acao="novoRegistro"');
            expect(html).toContain('data-acao="atualizar"');
        });

        it('renderizarDireita devolve engrenagem e menu', () => {
            const html = renderizarDireita(BASE);
            expect(html).toContain('data-acao="configurarAbas"');
            expect(html).toContain('data-acao="alternarMenuBotoes"');
        });

        it('renderizarMenuAcoes devolve só o menu', () => {
            const html = renderizarMenuAcoes({botoesAcao: [{id: 1, descricao: 'X'}]}, true);
            expect(html).toContain('sk-toolbar-menu');
            expect(html).toContain('>X<');
        });

        it('aguentam options vazias', () => {
            expect(() => renderizarEsquerda()).not.toThrow();
            expect(() => renderizarDireita()).not.toThrow();
            expect(() => renderizarMenuAcoes()).not.toThrow();
        });
    });
});
