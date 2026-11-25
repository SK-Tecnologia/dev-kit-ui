/**
 * SkCustomSelect.js
 * ----------------------------------------------------------------------------
 * Troca visualmente qualquer `<select class="sk-form-input">` por um dropdown
 * customizado (trigger + lista, com check no item selecionado). O `<select>`
 * original continua no DOM e continua sendo a fonte da verdade: o componente
 * grava nele e dispara `change`, entao `ng-model`, FormData e handlers
 * existentes seguem funcionando.
 *
 * A lista abre com `position:fixed` em `document.body` (nao `absolute` no
 * wrapper) para nunca ser cortada por `overflow:hidden/auto` de um pai.
 *
 * Uso:
 *   import {SkCustomSelect} from '@sk-ui/core';
 *   SkCustomSelect(document.getElementById('meuContainer'));
 *
 * Chamar de novo e seguro (o wrapper antigo e removido antes) - e preciso
 * chamar toda vez que o `<select>` original mudar (opcoes novas, selecionado
 * trocado via JS), porque nada aqui observa o `<select>` sozinho. Numa tela
 * Angular, chame depois do digest assentar.
 *
 * Portado de components/SkCustomSelect/ do addon. Mudou:
 *   - as utilitarias Tailwind do markup viraram CSS proprio (.sk-select-*),
 *     entao o componente nao depende mais do Tailwind na pagina - ver
 *     ARQUITETURA.md §5;
 *   - `<ion-icon>` virou icone inline;
 *   - aceita tanto `select.sk-form-input` quanto `select.form-input`
 *     (compatibilidade com o markup atual das telas);
 *   - o texto da opcao e escapado (era interpolado cru em innerHTML - uma
 *     opcao vinda do banco com `<` quebrava o dropdown);
 *   - navegacao por teclado: setas, Enter, Escape e Home/End.
 *
 * As classes `custom-select-wrapper/trigger/dropdown` foram mantidas com o
 * nome original de proposito: o CSS das telas do addon as referencia (ex.
 * `.form-input[readonly]:not(.custom-select-trigger)`).
 */
import './SkCustomSelect.css';
import {escapeHtml, temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const MAX_H = 240;
const GAP = 4;

/** Fecha todo dropdown aberto e devolve cada um ao wrapper de origem. */
export function fecharTodos() {
    if (!temDom()) {
        return;
    }
    document.querySelectorAll('.custom-select-dropdown').forEach((d) => {
        d.classList.add('sk-hidden');
        d.style.cssText = '';
        if (d.parentNode === document.body && d._skHostWrapper) {
            d._skHostWrapper.appendChild(d);
        }
    });
    document.querySelectorAll('.custom-select-trigger').forEach((t) => {
        t.classList.remove('custom-select-trigger--aberto');
    });
}

function posicionarDropdown(trigger, dropdown) {
    const rect = trigger.getBoundingClientRect();
    const espacoAbaixo = window.innerHeight - rect.bottom - GAP;
    const espacoAcima = rect.top - GAP;
    const abrirAcima = espacoAbaixo < Math.min(MAX_H, dropdown.scrollHeight || MAX_H)
        && espacoAcima > espacoAbaixo;
    const maxAltura = Math.min(MAX_H, Math.max(120, abrirAcima ? espacoAcima : espacoAbaixo));

    dropdown.style.position = 'fixed';
    dropdown.style.left = rect.left + 'px';
    dropdown.style.width = Math.max(rect.width, 120) + 'px';
    // z-index fica no CSS da classe (var(--sk-z-dropdown)), nao aqui: estilo
    // inline e limpo por cssText='' ao fechar, e o setter da CSSOM nao e
    // confiavel para valores com var().
    dropdown.style.maxHeight = maxAltura + 'px';
    dropdown.style.overflowY = 'auto';
    dropdown.style.right = 'auto';
    dropdown.style.margin = '0';

    if (abrirAcima) {
        dropdown.style.top = 'auto';
        dropdown.style.bottom = (window.innerHeight - rect.top + GAP) + 'px';
    } else {
        dropdown.style.bottom = 'auto';
        dropdown.style.top = (rect.bottom + GAP) + 'px';
    }
}

function abrirDropdown(trigger, dropdown, wrapper) {
    fecharTodos();
    dropdown._skHostWrapper = wrapper;
    document.body.appendChild(dropdown);
    dropdown.classList.remove('sk-hidden');
    trigger.classList.add('custom-select-trigger--aberto');
    posicionarDropdown(trigger, dropdown);
    const ativo = dropdown.querySelector('.sk-select-opcao--ativa');
    // scrollIntoView não existe em jsdom (nem em outros DOMs parciais), e
    // rolar a lista é um detalhe de conforto - não vale derrubar a abertura
    // do dropdown no ambiente de teste de quem consome a lib.
    if (ativo && typeof ativo.scrollIntoView === 'function') {
        ativo.scrollIntoView({block: 'nearest'});
    }
}

/** Marca visualmente uma opcao como a selecionada e limpa as demais. */
function marcarSelecionada(dropdown, optEl, texto) {
    Array.prototype.forEach.call(dropdown.children, (c) => {
        c.classList.remove('sk-select-opcao--ativa');
        c.setAttribute('aria-selected', 'false');
        const check = c.querySelector('.sk-select-check');
        if (check) {
            check.remove();
        }
    });
    optEl.classList.add('sk-select-opcao--ativa');
    optEl.setAttribute('aria-selected', 'true');
    optEl.innerHTML = '<span class="sk-select-opcao-texto">' + escapeHtml(texto) + '</span>'
        + icone('check', {classe: 'sk-select-check'});
}

/**
 * Aplica o dropdown customizado a todo `<select>` elegivel dentro do
 * container.
 *
 * @param {ParentNode=} container default: document
 */
export function SkCustomSelect(container) {
    if (!temDom()) {
        return;
    }
    const escopo = container || document;
    const selects = escopo.querySelectorAll('select.sk-form-input, select.form-input');

    selects.forEach((select) => {
        // Remonta do zero: tira o wrapper anterior e qualquer dropdown orfao
        // que tenha ficado no body (re-sync com o dropdown aberto).
        if (select.nextElementSibling
            && select.nextElementSibling.classList.contains('custom-select-wrapper')) {
            const antigo = select.nextElementSibling;
            const dropAntigo = antigo.querySelector('.custom-select-dropdown');
            if (dropAntigo && dropAntigo.parentNode === document.body) {
                dropAntigo.remove();
            }
            antigo.remove();
        }
        document.querySelectorAll('.custom-select-dropdown').forEach((d) => {
            if (d._skSelect === select) {
                d.remove();
            }
        });

        select.classList.add('sk-hidden', 'customized');

        const wrapper = document.createElement('div');
        wrapper.className = 'custom-select-wrapper';

        const selectedOption = select.options[select.selectedIndex];
        const selectedText = selectedOption ? selectedOption.text : '';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'sk-form-input custom-select-trigger';
        trigger.disabled = !!select.disabled;
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        if (select.disabled) {
            trigger.classList.add('custom-select-trigger--bloqueado');
            trigger.setAttribute('title', 'Campo protegido');
        }
        trigger.innerHTML =
            '<span class="sk-select-valor">' + escapeHtml(selectedText) + '</span>'
            + icone('chevron-down', {classe: 'sk-select-seta'});

        const dropdown = document.createElement('div');
        dropdown.className = 'sk-hidden custom-select-dropdown sk-scrollbar';
        dropdown.setAttribute('role', 'listbox');
        dropdown._skSelect = select;
        dropdown._skHostWrapper = wrapper;

        const escolher = (option, optEl) => {
            if (select.disabled) {
                return;
            }
            select.value = option.value;
            trigger.querySelector('.sk-select-valor').textContent = option.text;
            fecharTodos();
            trigger.setAttribute('aria-expanded', 'false');
            select.dispatchEvent(new Event('change', {bubbles: true}));
            marcarSelecionada(dropdown, optEl, option.text);
        };

        Array.prototype.forEach.call(select.options, (option) => {
            const optEl = document.createElement('div');
            optEl.className = 'sk-select-opcao';
            optEl.setAttribute('role', 'option');
            optEl.tabIndex = -1;

            if (option.selected) {
                optEl.classList.add('sk-select-opcao--ativa');
                optEl.setAttribute('aria-selected', 'true');
                optEl.innerHTML = '<span class="sk-select-opcao-texto">' + escapeHtml(option.text) + '</span>'
                    + icone('check', {classe: 'sk-select-check'});
            } else {
                optEl.setAttribute('aria-selected', 'false');
                optEl.innerHTML = '<span class="sk-select-opcao-texto">' + escapeHtml(option.text) + '</span>';
            }

            optEl.addEventListener('click', (e) => {
                e.stopPropagation();
                escolher(option, optEl);
            });
            dropdown.appendChild(optEl);
        });

        const estaAberto = () => !dropdown.classList.contains('sk-hidden')
            && dropdown.parentNode === document.body;

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (select.disabled || trigger.disabled) {
                return;
            }
            if (estaAberto()) {
                fecharTodos();
                trigger.setAttribute('aria-expanded', 'false');
                return;
            }
            abrirDropdown(trigger, dropdown, wrapper);
            trigger.setAttribute('aria-expanded', 'true');
        });

        /**
         * Teclado. O <select> nativo que este componente esconde dava isso de
         * graca; sem isto, o campo deixava de ser operavel sem mouse.
         */
        trigger.addEventListener('keydown', (e) => {
            if (select.disabled) {
                return;
            }
            const opcoes = Array.prototype.slice.call(dropdown.children);
            const atual = select.selectedIndex;

            if (e.key === 'Escape') {
                fecharTodos();
                trigger.setAttribute('aria-expanded', 'false');
                return;
            }
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                trigger.click();
                return;
            }

            let alvo = -1;
            if (e.key === 'ArrowDown') {
                alvo = Math.min(opcoes.length - 1, atual + 1);
            } else if (e.key === 'ArrowUp') {
                alvo = Math.max(0, atual - 1);
            } else if (e.key === 'Home') {
                alvo = 0;
            } else if (e.key === 'End') {
                alvo = opcoes.length - 1;
            }
            if (alvo < 0 || alvo === atual || !opcoes[alvo]) {
                return;
            }
            e.preventDefault();
            escolher(select.options[alvo], opcoes[alvo]);
        });

        wrapper.appendChild(trigger);
        wrapper.appendChild(dropdown);
        select.parentNode.insertBefore(wrapper, select.nextSibling);
    });
}

if (temDom()) {
    document.addEventListener('click', fecharTodos);
    // Scroll/resize fecham (mais previsivel que reposicionar a cada scroll de
    // painel aninhado).
    window.addEventListener('resize', fecharTodos);
    document.addEventListener('scroll', fecharTodos, true);
}

SkCustomSelect.fecharTodos = fecharTodos;

export default SkCustomSelect;
