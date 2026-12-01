import {afterEach, describe, expect, test, vi} from 'vitest';
import {MultiSelect} from '../src/components/multi-select/multi-select.js';
import {medir, montar, tecla} from './helpers.js';

const OPCOES = [
    {value: 'A', label: 'Ativo'},
    {value: 'I', label: 'Inativo'},
    {value: 'R', label: 'Em reforma'},
    {value: 'M', label: 'Manutenção'}
];

let instancias = [];

function criar(opts = {}) {
    const container = montar('<div></div>');
    const ms = new MultiSelect({options: OPCOES, ...opts});
    ms.mount(container);
    instancias.push(ms);
    return {ms, container, trigger: () => container.querySelector('.dk-multi-select-trigger')};
}

const dropdown = () => document.querySelector('.dk-multi-select-dropdown');
const itens = () => Array.from(document.querySelectorAll('.dk-multi-select-option[data-action="toggle"]'));
const todos = () => document.querySelector('.dk-multi-select-all');
const resumo = (container) => container.querySelector('.dk-multi-select-value').textContent;

afterEach(() => {
    instancias.forEach((i) => i.destroy());
    instancias = [];
});

describe('montagem', () => {
    test('desenha o gatilho com o placeholder quando nada está selecionado', () => {
        const {container, trigger} = criar({placeholder: 'Escolha'});
        expect(trigger()).not.toBeNull();
        expect(trigger().classList.contains('dk-form-input')).toBe(true);
        expect(resumo(container)).toBe('Escolha');
        expect(dropdown()).toBeNull();
    });

    test('re-mount no mesmo container não duplica listener', () => {
        const onChange = vi.fn();
        const {ms, container, trigger} = criar({onChange});
        ms.mount(container);
        ms.mount(container);
        trigger().click();
        itens()[0].click();
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(container.querySelectorAll('.dk-multi-select').length).toBe(1);
    });

    test('ignora mount sem container', () => {
        const ms = new MultiSelect({options: OPCOES});
        expect(() => ms.mount(null)).not.toThrow();
    });

    test('valores fora das opções são descartados e a ordem segue as opções', () => {
        const {ms} = criar({value: ['R', 'X', 'A']});
        expect(ms.getValues()).toEqual(['A', 'R']);
    });

    test('valor numérico casa com string', () => {
        const {ms} = criar({options: [{value: 1, label: 'Um'}, {value: 2, label: 'Dois'}], value: ['2']});
        expect(ms.getValues()).toEqual([2]);
    });
});

describe('regressão: não muta o objeto do host', () => {
    test('marcar um item não grava em options.value do host', () => {
        const valorHost = ['A'];
        const opcoesHost = {options: OPCOES, value: valorHost};
        const container = montar('<div></div>');
        const ms = new MultiSelect(opcoesHost);
        instancias.push(ms);
        ms.mount(container);
        medir(container.querySelector('.dk-multi-select-trigger'), {top: 10, left: 0, width: 200, height: 30});

        ms.open();
        itens()[1].click();

        expect(ms.getValues()).toEqual(['A', 'I']);
        expect(opcoesHost.value).toBe(valorHost);
        expect(valorHost).toEqual(['A']);
        expect(ms.options).not.toBe(opcoesHost);
        // Re-mount sem tocar em nada mantém a seleção da instância.
        ms.mount(container);
        expect(ms.getValues()).toEqual(['A', 'I']);
    });
});

describe('resumo no gatilho', () => {
    test('um item mostra o label', () => {
        const {container} = criar({value: ['I']});
        expect(resumo(container)).toBe('Inativo');
    });

    test('vários itens mostram a contagem', () => {
        const {container} = criar({value: ['A', 'I']});
        expect(resumo(container)).toBe('2 selecionados');
    });

    test('selectedText sobrescreve a contagem', () => {
        const {container} = criar({value: ['A', 'I'], selectedText: '{count} itens'});
        expect(resumo(container)).toBe('2 itens');
    });

    test('tudo selecionado mostra allLabel', () => {
        const {container} = criar({value: ['A', 'I', 'R', 'M'], allLabel: 'Todas'});
        expect(resumo(container)).toBe('Todas');
    });

    test('allLabel vazio cai na contagem', () => {
        const {container} = criar({value: ['A', 'I', 'R', 'M'], allLabel: ''});
        expect(resumo(container)).toBe('4 selecionados');
    });

    test('maxTagCount mostra chips e "+N"', () => {
        const {container} = criar({value: ['A', 'I', 'R'], maxTagCount: 2});
        const tags = container.querySelectorAll('.dk-multi-select-tag');
        expect(tags.length).toBe(3);
        expect(tags[0].textContent).toBe('Ativo');
        expect(tags[2].textContent).toBe('+1');
    });

    test('remover chip desmarca sem abrir a lista', () => {
        const onChange = vi.fn();
        const {ms, container} = criar({value: ['A', 'I'], maxTagCount: 3, onChange});
        container.querySelector('[data-action="remove"]').click();
        expect(ms.getValues()).toEqual(['I']);
        expect(onChange).toHaveBeenCalledWith(['I']);
        expect(ms.isOpen()).toBe(false);
    });

    test('escapa o label', () => {
        const {container} = criar({options: [{value: 1, label: '<img src=x onerror=alert(1)>'}], value: [1]});
        expect(container.querySelector('img')).toBeNull();
        expect(resumo(container)).toBe('<img src=x onerror=alert(1)>');
    });
});

describe('abrir e fechar', () => {
    test('clique no gatilho abre a lista no body e clique de novo fecha', () => {
        const {ms, trigger} = criar();
        trigger().click();
        expect(ms.isOpen()).toBe(true);
        expect(dropdown().parentNode).toBe(document.body);
        expect(dropdown().style.position).toBe('fixed');
        expect(trigger().getAttribute('aria-expanded')).toBe('true');
        trigger().click();
        expect(ms.isOpen()).toBe(false);
        expect(dropdown()).toBeNull();
    });

    test('clique fora fecha; clique dentro da lista não', () => {
        const {ms, trigger} = criar();
        trigger().click();
        itens()[0].click();
        expect(ms.isOpen()).toBe(true);
        document.body.click();
        expect(ms.isOpen()).toBe(false);
    });

    test('Escape fecha', () => {
        const {ms, trigger} = criar();
        trigger().click();
        tecla(trigger(), 'Escape');
        expect(ms.isOpen()).toBe(false);
    });

    test('abrir um fecha o outro', () => {
        const a = criar();
        const b = criar();
        a.trigger().click();
        b.trigger().click();
        expect(a.ms.isOpen()).toBe(false);
        expect(b.ms.isOpen()).toBe(true);
    });

    test('disabled não abre', () => {
        const {ms, trigger} = criar({disabled: true});
        expect(trigger().disabled).toBe(true);
        ms.open();
        expect(ms.isOpen()).toBe(false);
    });

    test('abre para cima quando falta espaço abaixo', () => {
        const {ms, trigger} = criar();
        medir(trigger(), {top: 700, left: 10, width: 200, height: 30});
        ms.open();
        expect(dropdown().style.top).toBe('auto');
        expect(dropdown().style.bottom).not.toBe('auto');
        expect(dropdown().classList.contains('dk-multi-select-dropdown--up')).toBe(true);
    });

    test('abre para baixo quando há espaço', () => {
        const {ms, trigger} = criar();
        medir(trigger(), {top: 50, left: 10, width: 200, height: 30});
        ms.open();
        expect(dropdown().style.top).toBe('84px');
        expect(dropdown().style.width).toBe('200px');
    });

    test('scroll da página fecha', () => {
        const {ms} = criar();
        ms.open();
        document.dispatchEvent(new Event('scroll'));
        expect(ms.isOpen()).toBe(false);
    });

    test('destroy fecha e limpa o container', () => {
        const {ms, container} = criar();
        ms.open();
        ms.destroy();
        expect(dropdown()).toBeNull();
        expect(container.innerHTML).toBe('');
    });
});

describe('seleção', () => {
    test('clicar num item marca, dispara onChange e atualiza o gatilho', () => {
        const onChange = vi.fn();
        const {ms, container, trigger} = criar({onChange});
        trigger().click();
        itens()[1].click();
        expect(onChange).toHaveBeenLastCalledWith(['I']);
        expect(ms.getValues()).toEqual(['I']);
        expect(resumo(container)).toBe('Inativo');
        expect(itens()[1].getAttribute('aria-selected')).toBe('true');
        expect(itens()[1].querySelector('.dk-multi-select-checkbox--checked')).not.toBeNull();
    });

    test('clicar de novo desmarca', () => {
        const onChange = vi.fn();
        const {ms, trigger} = criar({value: ['A'], onChange});
        trigger().click();
        itens()[0].click();
        expect(ms.getValues()).toEqual([]);
        expect(onChange).toHaveBeenLastCalledWith([]);
    });

    test('getValues devolve cópia', () => {
        const {ms} = criar({value: ['A']});
        ms.getValues().push('X');
        expect(ms.getValues()).toEqual(['A']);
    });

    test('"Selecionar todos" marca tudo e depois desmarca tudo', () => {
        const onChange = vi.fn();
        const {ms, trigger} = criar({onChange});
        trigger().click();
        todos().click();
        expect(ms.getValues()).toEqual(['A', 'I', 'R', 'M']);
        expect(todos().getAttribute('aria-selected')).toBe('true');
        todos().click();
        expect(ms.getValues()).toEqual([]);
        expect(onChange).toHaveBeenCalledTimes(2);
    });

    test('"Selecionar todos" fica indeterminado com seleção parcial', () => {
        const {trigger} = criar({value: ['A']});
        trigger().click();
        expect(todos().getAttribute('data-state')).toBe('indeterminate');
        expect(todos().querySelector('.dk-multi-select-checkbox--indeterminate')).not.toBeNull();
    });

    test('showSelectAll: false esconde o item', () => {
        const {trigger} = criar({showSelectAll: false, selectAllLabel: 'Tudo'});
        trigger().click();
        expect(todos()).toBeNull();
    });

    test('a lista continua aberta depois de marcar', () => {
        const {ms, trigger} = criar();
        trigger().click();
        itens()[0].click();
        itens()[2].click();
        expect(ms.isOpen()).toBe(true);
        expect(ms.getValues()).toEqual(['A', 'R']);
    });
});

describe('busca', () => {
    const digitar = (texto) => {
        const input = document.querySelector('.dk-multi-select-search');
        input.value = texto;
        input.dispatchEvent(new Event('input', {bubbles: true}));
        return input;
    };

    test('sem searchable não há campo de busca', () => {
        const {trigger} = criar();
        trigger().click();
        expect(document.querySelector('.dk-multi-select-search')).toBeNull();
    });

    test('filtra sem diferenciar caixa nem acento e foca a busca ao abrir', () => {
        const {trigger} = criar({searchable: true, searchPlaceholder: 'Filtrar'});
        trigger().click();
        const input = document.querySelector('.dk-multi-select-search');
        expect(document.activeElement).toBe(input);
        expect(input.placeholder).toBe('Filtrar');
        digitar('MANUTENCAO');
        expect(itens().map((i) => i.textContent)).toEqual(['Manutenção']);
    });

    test('sem resultado mostra emptyText', () => {
        const {trigger} = criar({searchable: true, emptyText: 'Nada'});
        trigger().click();
        digitar('zzz');
        expect(itens().length).toBe(0);
        expect(document.querySelector('.dk-multi-select-empty').textContent).toBe('Nada');
    });

    test('"Selecionar todos" com busca age só sobre os visíveis', () => {
        const {ms, trigger} = criar({searchable: true, value: ['A']});
        trigger().click();
        digitar('ativo'); // Ativo e Inativo
        todos().click();
        expect(ms.getValues()).toEqual(['A', 'I']);
        todos().click();
        expect(ms.getValues()).toEqual([]);
    });

    test('marcar na busca mantém o texto digitado', () => {
        const {trigger} = criar({searchable: true});
        trigger().click();
        digitar('em');
        itens()[0].click();
        expect(document.querySelector('.dk-multi-select-search').value).toBe('em');
        expect(itens().length).toBe(1);
    });
});

describe('teclado', () => {
    test('ArrowDown no gatilho abre e destaca o primeiro', () => {
        const {ms, trigger} = criar();
        tecla(trigger(), 'ArrowDown');
        expect(ms.isOpen()).toBe(true);
        expect(document.querySelector('.dk-multi-select-option--focused')).toBe(todos());
    });

    test('setas movem o destaque e Enter/Espaço marcam', () => {
        const onChange = vi.fn();
        const {ms, trigger} = criar({onChange});
        tecla(trigger(), 'Enter');
        tecla(trigger(), 'ArrowDown'); // todos
        tecla(trigger(), 'ArrowDown'); // Ativo
        tecla(trigger(), 'ArrowDown'); // Inativo
        tecla(trigger(), 'ArrowUp'); // Ativo
        tecla(trigger(), ' ');
        expect(ms.getValues()).toEqual(['A']);
        tecla(trigger(), 'End');
        tecla(trigger(), 'Enter');
        expect(ms.getValues()).toEqual(['A', 'M']);
        tecla(trigger(), 'Home');
        tecla(trigger(), 'Enter');
        expect(ms.getValues()).toEqual(['A', 'I', 'R', 'M']);
        expect(ms.isOpen()).toBe(true);
    });

    test('na busca, setas e Enter funcionam e Escape fecha', () => {
        const {ms, trigger} = criar({searchable: true});
        trigger().click();
        const input = document.querySelector('.dk-multi-select-search');
        tecla(input, 'ArrowDown');
        tecla(input, 'ArrowDown');
        tecla(input, 'Enter');
        expect(ms.getValues()).toEqual(['A']);
        tecla(input, ' ');
        expect(ms.getValues()).toEqual(['A']);
        tecla(input, 'Escape');
        expect(ms.isOpen()).toBe(false);
        expect(document.activeElement).toBe(trigger());
    });

    test('Tab fecha', () => {
        const {ms, trigger} = criar();
        ms.open();
        tecla(trigger(), 'Tab');
        expect(ms.isOpen()).toBe(false);
    });
});

describe('re-mount controlado', () => {
    test('mount com lista aberta mantém aberta e reflete o value novo', () => {
        const {ms, container} = criar({searchable: true});
        ms.open();
        const dd = dropdown();
        ms.options = {...ms.options, value: ['R']};
        ms.mount(container);
        expect(ms.isOpen()).toBe(true);
        expect(dropdown()).toBe(dd);
        expect(itens()[2].getAttribute('aria-selected')).toBe('true');
        expect(resumo(container)).toBe('Em reforma');
        expect(container.querySelector('.dk-multi-select-trigger').getAttribute('aria-expanded')).toBe('true');
    });

    test('mount com disabled fecha a lista aberta', () => {
        const {ms, container} = criar();
        ms.open();
        ms.options = {...ms.options, disabled: true};
        ms.mount(container);
        expect(ms.isOpen()).toBe(false);
    });
});
