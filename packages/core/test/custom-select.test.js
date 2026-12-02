import {afterEach, describe, expect, test, vi} from 'vitest';
import {CustomSelect, closeAll} from '../src/components/custom-select/custom-select.js';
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
        `<div><select class="${o.classe || 'dk-form-input'}"${o.disabled ? ' disabled' : ''}>${html}</select></div>`
    );
    const select = container.querySelector('select');
    CustomSelect(container);
    return {
        container,
        select,
        trigger: container.querySelector('.dk-custom-select-trigger'),
        dropdown: container.querySelector('.dk-custom-select-dropdown') || document.querySelector('.dk-custom-select-dropdown')
    };
}

/** O dropdown é movido para o body ao abrir — procure sempre pelo documento. */
const dropdownAberto = () => document.querySelector('.dk-custom-select-dropdown:not(.dk-hidden)');
const opcoesDo = (dd) => Array.from(dd.querySelectorAll('.dk-custom-select-option'));

afterEach(() => {
    closeAll();
});

describe('montagem', () => {
    test('esconde o select original e cria trigger + dropdown', () => {
        const {select, trigger, dropdown} = montarSelect();

        expect(select.classList.contains('dk-hidden')).toBe(true);
        expect(select.classList.contains('customized')).toBe(true);
        expect(trigger).not.toBe(null);
        expect(dropdown).not.toBe(null);
        expect(opcoesDo(dropdown).length).toBe(3);
    });

    test('o trigger mostra o texto da opção selecionada', () => {
        const {trigger} = montarSelect({selecionado: 'I'});
        expect(trigger.querySelector('.dk-custom-select-value').textContent).toBe('Inativo');
    });

    test('marca a opção ativa com check', () => {
        const {dropdown} = montarSelect({selecionado: 'R'});
        const ativa = dropdown.querySelector('.dk-custom-select-option--active');

        expect(ativa.textContent).toBe('Em reforma');
        expect(ativa.querySelector('.dk-custom-select-check')).not.toBe(null);
        expect(ativa.getAttribute('aria-selected')).toBe('true');
    });

    test('aceita o markup legado do addon (select.form-input)', () => {
        const {trigger} = montarSelect({classe: 'form-input'});
        expect(trigger).not.toBe(null);
    });

    test('ignora select sem a classe esperada', () => {
        const container = montar('<div><select><option>x</option></select></div>');
        CustomSelect(container);
        expect(container.querySelector('.dk-custom-select-trigger')).toBe(null);
    });

    test('select vazio não quebra', () => {
        const container = montar('<div><select class="dk-form-input"></select></div>');
        expect(() => CustomSelect(container)).not.toThrow();
        expect(container.querySelector('.dk-custom-select-trigger').querySelector('.dk-custom-select-value').textContent).toBe('');
    });

    test('sem argumento, varre o document inteiro', () => {
        montar('<div><select class="dk-form-input"><option>x</option></select></div>');
        CustomSelect();
        expect(document.querySelector('.dk-custom-select-trigger')).not.toBe(null);
    });

    test('usa ícones inline, não ion-icon', () => {
        const {trigger, dropdown} = montarSelect();

        expect(trigger.querySelector('svg.dk-custom-select-arrow')).not.toBe(null);
        expect(document.querySelector('ion-icon')).toBe(null);
        expect(dropdown.querySelector('svg')).not.toBe(null);
    });

    test('reaplicar não duplica o wrapper', () => {
        const {container} = montarSelect();

        CustomSelect(container);
        CustomSelect(container);

        expect(container.querySelectorAll('.dk-custom-select-wrapper').length).toBe(1);
        expect(document.querySelectorAll('.dk-custom-select-dropdown').length).toBe(1);
    });

    test('reaplicar reflete opções novas', () => {
        const {container, select} = montarSelect();

        select.innerHTML = '<option value="X" selected>Novo</option>';
        CustomSelect(container);

        expect(container.querySelector('.dk-custom-select-value').textContent).toBe('Novo');
        expect(container.querySelectorAll('.dk-custom-select-option').length).toBe(1);
    });
});

describe('segurança', () => {
    test('escapa HTML do texto da opção', () => {
        // O caso real: a descrição vem do banco e é posta no <option> por JS
        // (não escrita no HTML da tela), então o texto chega cru no option.text.
        const container = montar('<div><select class="dk-form-input"></select></div>');
        const select = container.querySelector('select');
        const opt = document.createElement('option');
        opt.value = 'A';
        opt.text = '<img src=x onerror=alert(1)>';
        select.appendChild(opt);

        CustomSelect(container);

        const trigger = container.querySelector('.dk-custom-select-trigger');
        const dropdown = container.querySelector('.dk-custom-select-dropdown');
        expect(trigger.querySelector('img')).toBe(null);
        expect(dropdown.querySelector('img')).toBe(null);
        expect(trigger.querySelector('.dk-custom-select-value').textContent).toBe('<img src=x onerror=alert(1)>');
        expect(dropdown.querySelector('.dk-custom-select-option-text').textContent).toBe('<img src=x onerror=alert(1)>');
    });
});

describe('abrir e fechar', () => {
    test('clicar no trigger abre e move o dropdown para o body', () => {
        const {trigger, dropdown} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});

        trigger.click();

        expect(dropdown.classList.contains('dk-hidden')).toBe(false);
        expect(dropdown.parentNode).toBe(document.body);
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
        expect(trigger.classList.contains('dk-custom-select-trigger--open')).toBe(true);
    });

    test('clicar de novo fecha e devolve o dropdown ao wrapper', () => {
        const {container, trigger, dropdown} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});

        trigger.click();
        trigger.click();

        expect(dropdown.classList.contains('dk-hidden')).toBe(true);
        expect(dropdown.parentNode).toBe(container.querySelector('.dk-custom-select-wrapper'));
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

    test('rolar a própria lista não fecha', () => {
        const {trigger} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});
        trigger.click();

        const aberto = dropdownAberto();
        aberto.dispatchEvent(new Event('scroll'));

        expect(dropdownAberto()).toBe(aberto);
    });

    test('abrir um fecha o outro', () => {
        const a = montarSelect();
        const b = montarSelect();
        medir(a.trigger, {top: 100, left: 0, width: 200, height: 40});
        medir(b.trigger, {top: 200, left: 0, width: 200, height: 40});

        a.trigger.click();
        b.trigger.click();

        expect(document.querySelectorAll('.dk-custom-select-dropdown:not(.dk-hidden)').length).toBe(1);
    });

    test('select desabilitado não abre', () => {
        const {trigger} = montarSelect({disabled: true});

        expect(trigger.disabled).toBe(true);
        expect(trigger.classList.contains('dk-custom-select-trigger--disabled')).toBe(true);

        trigger.click();
        expect(dropdownAberto()).toBe(null);
    });
});

describe('regressão: aria-expanded ao fechar por fora', () => {
    test.each([
        ['clique fora', () => document.body.click()],
        ['scroll', () => document.dispatchEvent(new Event('scroll'))],
        ['resize', () => window.dispatchEvent(new Event('resize'))],
        ['closeAll()', () => closeAll()]
    ])('%s volta aria-expanded=false', (_nome, fechar) => {
        const {trigger} = montarSelect();
        medir(trigger, {top: 100, left: 50, width: 200, height: 40});
        trigger.click();
        expect(trigger.getAttribute('aria-expanded')).toBe('true');

        fechar();

        expect(trigger.getAttribute('aria-expanded')).toBe('false');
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
        expect(trigger.querySelector('.dk-custom-select-value').textContent).toBe('Inativo');
    });

    test('escolher fecha o dropdown e move o check', () => {
        const {trigger, dropdown} = montarSelect({selecionado: 'A'});
        medir(trigger, {top: 10, left: 0, width: 200, height: 40});
        trigger.click();

        opcoesDo(dropdown)[2].click();

        expect(dropdownAberto()).toBe(null);
        const ativas = dropdown.querySelectorAll('.dk-custom-select-option--active');
        expect(ativas.length).toBe(1);
        expect(ativas[0].textContent).toBe('Em reforma');
        expect(dropdown.querySelectorAll('.dk-custom-select-check').length).toBe(1);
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

describe('closeAll', () => {
    test('fecha tudo e limpa o estilo inline', () => {
        const {trigger, dropdown} = montarSelect();
        medir(trigger, {top: 10, left: 0, width: 200, height: 40});
        trigger.click();

        closeAll();

        expect(dropdown.getAttribute('style')).toBe('');
        expect(trigger.classList.contains('dk-custom-select-trigger--open')).toBe(false);
    });

    test('disabledTitle sobrescreve o tooltip do campo desabilitado', () => {
        const container = montar('<div><select class="dk-form-input" disabled><option>x</option></select></div>');
        CustomSelect(container, {disabledTitle: 'Bloqueado'});
        expect(container.querySelector('.dk-custom-select-trigger').getAttribute('title')).toBe('Bloqueado');
    });

    test('exposto também como propriedade da função', () => {
        expect(CustomSelect.closeAll).toBe(closeAll);
    });
});

describe('ressincroniza quando o <select> muda por fora', () => {
    const rotulo = (wrap) => wrap.querySelector('.dk-custom-select-value').textContent;

    test('opções preenchidas depois (ng-options do AngularJS) atualizam o rótulo', async () => {
        const host = montar('<div><select class="dk-form-input"><option value="?"></option></select></div>');
        const select = host.querySelector('select');
        CustomSelect(host);
        expect(rotulo(host)).toBe('');

        select.innerHTML = '<option value="6">6 dias</option><option value="13">13 dias</option>';
        select.value = '6';
        await Promise.resolve();
        await Promise.resolve();

        expect(host.querySelectorAll('.dk-custom-select-wrapper').length).toBe(1);
        expect(rotulo(host)).toBe('6 dias');
    });

    test('change disparado pelo host atualiza o rótulo', () => {
        const host = montar('<div><select class="dk-form-input"><option value="a">A</option><option value="b">B</option></select></div>');
        const select = host.querySelector('select');
        CustomSelect(host);

        select.value = 'b';
        select.dispatchEvent(new Event('change', {bubbles: true}));

        expect(rotulo(host)).toBe('B');
    });

    test('select.value sem evento: abrir o dropdown corrige o rótulo', () => {
        const host = montar('<div><select class="dk-form-input"><option value="a">A</option><option value="b">B</option></select></div>');
        const select = host.querySelector('select');
        CustomSelect(host);

        select.value = 'b';
        host.querySelector('.dk-custom-select-trigger').click();

        expect(rotulo(host)).toBe('B');
        expect(host.querySelectorAll('.dk-custom-select-wrapper').length).toBe(1);
        closeAll();
    });
});
