import {afterEach, describe, expect, test, vi} from 'vitest';
import {SkCustomSelect, fecharTodos} from '../src/components/SkCustomSelect/SkCustomSelect.js';
import {medir, montar, tecla} from './helpers.js';

const OPCOES = [
    {valor: 'A', texto: 'Ativo'},
    {valor: 'I', texto: 'Inativo'},
    {valor: 'R', texto: 'Em reforma'}
];

/**
 * @param {{selecionado?: string, disabled?: boolean, classe?: string, opcoes?: Array}=} o
 */
function montarSelect(o = {}) {
    const opcoes = o.opcoes || OPCOES;
    const html = opcoes.map((op) =>
        `<option value="${op.valor}"${op.valor === (o.selecionado ?? 'A') ? ' selected' : ''}>${op.texto}</option>`
    ).join('');
    const container = montar(
        `<div><select class="${o.classe || 'sk-form-input'}"${o.disabled ? ' disabled' : ''}>${html}</select></div>`
    );
    const select = container.querySelector('select');
    SkCustomSelect(container);
    return {
        container,
        select,
        trigger: container.querySelector('.custom-select-trigger'),
        dropdown: container.querySelector('.custom-select-dropdown') || document.querySelector('.custom-select-dropdown')
    };
}

/** O dropdown é movido para o body ao abrir — procure sempre pelo documento. */
const dropdownAberto = () => document.querySelector('.custom-select-dropdown:not(.sk-hidden)');
const opcoesDo = (dd) => Array.from(dd.querySelectorAll('.sk-select-opcao'));

afterEach(() => {
    fecharTodos();
});

describe('montagem', () => {
    test('esconde o select original e cria trigger + dropdown', () => {
        const {select, trigger, dropdown} = montarSelect();

        expect(select.classList.contains('sk-hidden')).toBe(true);
        expect(select.classList.contains('customized')).toBe(true);
        expect(trigger).not.toBe(null);
        expect(dropdown).not.toBe(null);
        expect(opcoesDo(dropdown).length).toBe(3);
    });

    test('o trigger mostra o texto da opção selecionada', () => {
        const {trigger} = montarSelect({selecionado: 'I'});
        expect(trigger.querySelector('.sk-select-valor').textContent).toBe('Inativo');
    });

    test('marca a opção ativa com check', () => {
        const {dropdown} = montarSelect({selecionado: 'R'});
        const ativa = dropdown.querySelector('.sk-select-opcao--ativa');

        expect(ativa.textContent).toBe('Em reforma');
        expect(ativa.querySelector('.sk-select-check')).not.toBe(null);
        expect(ativa.getAttribute('aria-selected')).toBe('true');
    });

    test('aceita o markup legado do addon (select.form-input)', () => {
        const {trigger} = montarSelect({classe: 'form-input'});
        expect(trigger).not.toBe(null);
    });

    test('ignora select sem a classe esperada', () => {
        const container = montar('<div><select><option>x</option></select></div>');
        SkCustomSelect(container);
        expect(container.querySelector('.custom-select-trigger')).toBe(null);
    });

    test('select vazio não quebra', () => {
        const container = montar('<div><select class="sk-form-input"></select></div>');
        expect(() => SkCustomSelect(container)).not.toThrow();
        expect(container.querySelector('.custom-select-trigger').querySelector('.sk-select-valor').textContent).toBe('');
    });

    test('sem argumento, varre o document inteiro', () => {
        montar('<div><select class="sk-form-input"><option>x</option></select></div>');
        SkCustomSelect();
        expect(document.querySelector('.custom-select-trigger')).not.toBe(null);
    });

    test('usa ícones inline, não ion-icon', () => {
        const {trigger, dropdown} = montarSelect();

        expect(trigger.querySelector('svg.sk-select-seta')).not.toBe(null);
        expect(document.querySelector('ion-icon')).toBe(null);
        expect(dropdown.querySelector('svg')).not.toBe(null);
    });

    test('reaplicar não duplica o wrapper', () => {
        const {container} = montarSelect();

        SkCustomSelect(container);
        SkCustomSelect(container);

        expect(container.querySelectorAll('.custom-select-wrapper').length).toBe(1);
        expect(document.querySelectorAll('.custom-select-dropdown').length).toBe(1);
    });

    test('reaplicar reflete opções novas', () => {
        const {container, select} = montarSelect();

        select.innerHTML = '<option value="X" selected>Novo</option>';
        SkCustomSelect(container);

        expect(container.querySelector('.sk-select-valor').textContent).toBe('Novo');
        expect(container.querySelectorAll('.sk-select-opcao').length).toBe(1);
    });
});

describe('segurança', () => {
    test('escapa HTML do texto da opção', () => {
        // O caso real: a descrição vem do banco e é posta no <option> por JS
        // (não escrita no HTML da tela), então o texto chega cru no option.text.
        const container = montar('<div><select class="sk-form-input"></select></div>');
        const select = container.querySelector('select');
        const opt = document.createElement('option');
        opt.value = 'A';
        opt.text = '<img src=x onerror=alert(1)>';
        select.appendChild(opt);

        SkCustomSelect(container);

        const trigger = container.querySelector('.custom-select-trigger');
        const dropdown = container.querySelector('.custom-select-dropdown');
        expect(trigger.querySelector('img')).toBe(null);
        expect(dropdown.querySelector('img')).toBe(null);
        expect(trigger.querySelector('.sk-select-valor').textContent).toBe('<img src=x onerror=alert(1)>');
        expect(dropdown.querySelector('.sk-select-opcao-texto').textContent).toBe('<img src=x onerror=alert(1)>');
    });
});

describe('abrir e fechar', () => {
    test('clicar no trigger abre e move o dropdown para o body', () => {
        const {trigger, dropdown} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});

        trigger.click();

        expect(dropdown.classList.contains('sk-hidden')).toBe(false);
        expect(dropdown.parentNode).toBe(document.body);
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
        expect(trigger.classList.contains('custom-select-trigger--aberto')).toBe(true);
    });

    test('clicar de novo fecha e devolve o dropdown ao wrapper', () => {
        const {container, trigger, dropdown} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});

        trigger.click();
        trigger.click();

        expect(dropdown.classList.contains('sk-hidden')).toBe(true);
        expect(dropdown.parentNode).toBe(container.querySelector('.custom-select-wrapper'));
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    test('clique fora fecha', () => {
        const {trigger} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});
        trigger.click();

        document.body.click();

        expect(dropdownAberto()).toBe(null);
    });

    test.each([
        ['scroll', () => document.dispatchEvent(new Event('scroll', {bubbles: true}))],
        ['resize', () => window.dispatchEvent(new Event('resize'))]
    ])('%s fecha', (_nome, disparar) => {
        const {trigger} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});
        trigger.click();

        disparar();

        expect(dropdownAberto()).toBe(null);
    });

    test('abrir um fecha o outro', () => {
        const a = montarSelect();
        const b = montarSelect();
        medir(a.trigger, {top: 100, left: 0, width: 200, height: 40});
        medir(b.trigger, {top: 200, left: 0, width: 200, height: 40});

        a.trigger.click();
        b.trigger.click();

        expect(document.querySelectorAll('.custom-select-dropdown:not(.sk-hidden)').length).toBe(1);
    });

    test('select desabilitado não abre', () => {
        const {trigger} = montarSelect({disabled: true});

        expect(trigger.disabled).toBe(true);
        expect(trigger.classList.contains('custom-select-trigger--bloqueado')).toBe(true);

        trigger.click();
        expect(dropdownAberto()).toBe(null);
    });
});

describe('posicionamento', () => {
    test('abre para baixo quando há espaço', () => {
        const {trigger, dropdown} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});
        medir(dropdown, {height: 120});

        trigger.click();

        expect(dropdown.style.position).toBe('fixed');
        expect(dropdown.style.top).toBe('144px');     // bottom 140 + gap 4
        expect(dropdown.style.bottom).toBe('auto');
        expect(dropdown.style.left).toBe('50px');
        expect(dropdown.style.width).toBe('200px');
    });

    test('abre para cima quando falta espaço abaixo', () => {
        const {trigger, dropdown} = montarSelect();
        // jsdom: innerHeight = 768. Campo quase no rodapé.
        medir(trigger, {top: 700, left: 50, width: 200, height: 40});
        Object.defineProperty(dropdown, 'scrollHeight', {configurable: true, get: () => 240});

        trigger.click();

        expect(dropdown.style.bottom).toBe('72px');   // 768 - 700 + 4
        expect(dropdown.style.top).toBe('auto');
    });

    test('largura mínima de 120px em campo estreito', () => {
        const {trigger, dropdown} = montarSelect();
        medir(trigger, {top: 10, left: 0, width: 40, height: 30});

        trigger.click();

        expect(dropdown.style.width).toBe('120px');
    });
});

describe('seleção', () => {
    test('clicar numa opção grava no select e dispara change', () => {
        const {select, trigger, dropdown} = montarSelect({selecionado: 'A'});
        const aoMudar = vi.fn();
        select.addEventListener('change', aoMudar);
        medir(trigger, {top: 10, left: 0, width: 200, height: 40});
        trigger.click();

        opcoesDo(dropdown)[1].click();

        expect(select.value).toBe('I');
        expect(aoMudar).toHaveBeenCalledTimes(1);
        expect(trigger.querySelector('.sk-select-valor').textContent).toBe('Inativo');
    });

    test('escolher fecha o dropdown e move o check', () => {
        const {trigger, dropdown} = montarSelect({selecionado: 'A'});
        medir(trigger, {top: 10, left: 0, width: 200, height: 40});
        trigger.click();

        opcoesDo(dropdown)[2].click();

        expect(dropdownAberto()).toBe(null);
        const ativas = dropdown.querySelectorAll('.sk-select-opcao--ativa');
        expect(ativas.length).toBe(1);
        expect(ativas[0].textContent).toBe('Em reforma');
        expect(dropdown.querySelectorAll('.sk-select-check').length).toBe(1);
    });
});

describe('teclado', () => {
    test('ArrowDown vai para a próxima opção', () => {
        const {select, trigger} = montarSelect({selecionado: 'A'});
        const aoMudar = vi.fn();
        select.addEventListener('change', aoMudar);

        tecla(trigger, 'ArrowDown');

        expect(select.value).toBe('I');
        expect(aoMudar).toHaveBeenCalledTimes(1);
    });

    test('ArrowUp volta uma opção', () => {
        const {select, trigger} = montarSelect({selecionado: 'R'});
        tecla(trigger, 'ArrowUp');
        expect(select.value).toBe('I');
    });

    test('não passa dos limites da lista', () => {
        const topo = montarSelect({selecionado: 'A'});
        tecla(topo.trigger, 'ArrowUp');
        expect(topo.select.value).toBe('A');

        const fim = montarSelect({selecionado: 'R'});
        tecla(fim.trigger, 'ArrowDown');
        expect(fim.select.value).toBe('R');
    });

    test('Home e End saltam para as pontas', () => {
        const {select, trigger} = montarSelect({selecionado: 'I'});

        tecla(trigger, 'End');
        expect(select.value).toBe('R');

        tecla(trigger, 'Home');
        expect(select.value).toBe('A');
    });

    test('Escape fecha', () => {
        const {trigger} = montarSelect();
        medir(trigger, {top: 10, left: 0, width: 200, height: 40});
        trigger.click();

        tecla(trigger, 'Escape');

        expect(dropdownAberto()).toBe(null);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    test('teclado não mexe em select desabilitado', () => {
        const {select, trigger} = montarSelect({disabled: true});
        tecla(trigger, 'ArrowDown');
        expect(select.value).toBe('A');
    });
});

describe('fecharTodos', () => {
    test('fecha tudo e limpa o estilo inline', () => {
        const {trigger, dropdown} = montarSelect();
        medir(trigger, {top: 10, left: 0, width: 200, height: 40});
        trigger.click();

        fecharTodos();

        expect(dropdown.getAttribute('style')).toBe('');
        expect(trigger.classList.contains('custom-select-trigger--aberto')).toBe(false);
    });

    test('exposto também como propriedade da função', () => {
        expect(SkCustomSelect.fecharTodos).toBe(fecharTodos);
    });
});
