/**
 * custom-select.js
 * ----------------------------------------------------------------------------
 * Troca visualmente qualquer `<select class="dk-form-input">` por um dropdown
 * customizado (trigger + lista, com check no item selecionado). O `<select>`
 * original continua no DOM e continua sendo a fonte da verdade: o componente
 * grava nele e dispara `change`, entao `ng-model`, FormData e handlers
 * existentes seguem funcionando.
 *
 * A lista abre com `position:fixed` em `document.body` (nao `absolute` no
 * wrapper) para nunca ser cortada por `overflow:hidden/auto` de um pai.
 *
 * Uso:
 *   import {CustomSelect} from '@sk-tecnologia/dev-kit-ui';
 *   CustomSelect(document.getElementById('meuContainer'));
 *   CustomSelect(container, {disabledTitle: 'Campo protegido'});
 *   CustomSelect.closeAll();   // fecha qualquer dropdown aberto
 *
 * Chamar de novo e seguro (o wrapper antigo e removido antes) - e preciso
 * chamar toda vez que o `<select>` original mudar (opcoes novas, selecionado
 * trocado via JS), porque nada aqui observa o `<select>` sozinho. Numa tela
 * Angular, chame depois do digest assentar.
 *
 * Portado de components/SkCustomSelect/ do addon. Mudou:
 *   - as utilitarias Tailwind do markup viraram CSS proprio (.dk-custom-select-*),
 *     entao o componente nao depende mais do Tailwind na pagina - ver
 *     ARQUITETURA.md §5;
 *   - `<ion-icon>` virou iconSvg inline;
 *   - aceita tanto `select.dk-form-input` quanto `select.form-input`
 *     (compatibilidade com o markup atual das telas);
 *   - o texto da opcao e escapado (era interpolado cru em innerHTML - uma
 *     opcao vinda do banco com `<` quebrava o dropdown);
 *   - navegacao por teclado: setas, Enter, Escape e Home/End.
 *
 * API em ingles (CONVENCOES.md): `closeAll()` (antes `fecharTodos`) e as
 * classes `.dk-custom-select-*` - inclusive wrapper/trigger/dropdown, que na
 * origem eram `custom-select-*` sem prefixo para casar com o CSS das telas do
 * addon. Quem dependia desses nomes ajusta o CSS da tela (ou o adaptador).
 */
import './custom-select.css';
import {escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const MAX_H = 240;
const GAP = 4;

/** Fecha todo dropdown aberto e devolve cada um ao wrapper de origem. */
export function closeAll() {
    if (!temDom()) {
        return;
    }
    document.querySelectorAll('.dk-custom-select-dropdown').forEach((d) => {
        d.classList.add('dk-hidden');
        d.style.cssText = '';
        if (d.parentNode === document.body && d._skHostWrapper) {
            d._skHostWrapper.appendChild(d);
        }
    });
    // aria-expanded volta junto: fechar por clique fora/scroll/resize passa
    // so por aqui, e o trigger ficava anunciando "expandido".
    document.querySelectorAll('.dk-custom-select-trigger').forEach((t) => {
        t.classList.remove('dk-custom-select-trigger--open');
        t.setAttribute('aria-expanded', 'false');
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
    // z-index fica no CSS da classe (var(--dk-z-dropdown)), nao aqui: estilo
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
    closeAll();
    dropdown._skHostWrapper = wrapper;
    document.body.appendChild(dropdown);
    dropdown.classList.remove('dk-hidden');
    trigger.classList.add('dk-custom-select-trigger--open');
    posicionarDropdown(trigger, dropdown);
    const ativo = dropdown.querySelector('.dk-custom-select-option--active');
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
        c.classList.remove('dk-custom-select-option--active');
        c.setAttribute('aria-selected', 'false');
        const check = c.querySelector('.dk-custom-select-check');
        if (check) {
            check.remove();
        }
    });
    optEl.classList.add('dk-custom-select-option--active');
    optEl.setAttribute('aria-selected', 'true');
    optEl.innerHTML = '<span class="dk-custom-select-option-text">' + escapeHtml(texto) + '</span>'
        + iconSvg('check', {classe: 'dk-custom-select-check'});
}

/**
 * @typedef {Object} CustomSelectOptions
 * @property {string=} disabledTitle tooltip do trigger quando o `<select>` esta
 *   desabilitado (default 'Campo protegido')
 */

/**
 * Aplica o dropdown customizado a todo `<select>` elegivel dentro do
 * container.
 *
 * @param {ParentNode=} container default: document
 * @param {CustomSelectOptions=} options
 */
export function CustomSelect(container, options) {
    const disabledTitle = (options && options.disabledTitle) || 'Campo protegido';
    if (!temDom()) {
        return;
    }
    const escopo = container || document;
    const selects = escopo.querySelectorAll('select.dk-form-input, select.form-input');

    selects.forEach((select) => aplicar(select, disabledTitle));
}

/**
 * Re-sincroniza o widget quando o `<select>` muda por fora do componente.
 *
 * Frameworks (AngularJS `ng-options`, React, Vue) costumam preencher as
 * `<option>` ou escolher o valor DEPOIS que o host chamou `CustomSelect()`.
 * Sem isto o gatilho ficava com o rotulo vazio (opcao "?" provisoria do
 * Angular) ou desatualizado ate o proximo clique.
 *
 * - MutationObserver: opcoes adicionadas/removidas/renomeadas, `disabled`;
 * - evento `change` disparado pelo host: atualiza rotulo e marcacao;
 * - ao abrir: confere o rotulo (cobre `select.value = x` sem evento).
 */
function observar(select, disabledTitle) {
    if (select._dkObserver) {
        select._dkObserver.disconnect();
    }
    if (typeof MutationObserver !== 'function') {
        return;
    }
    let agendado = false;
    const obs = new MutationObserver(() => {
        if (agendado) {
            return;
        }
        agendado = true;
        Promise.resolve().then(() => {
            agendado = false;
            if (select.isConnected) {
                aplicar(select, disabledTitle);
            }
        });
    });
    obs.observe(select, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['disabled', 'label', 'value']
    });
    select._dkObserver = obs;
}

function rotuloAtual(select) {
    const op = select.options[select.selectedIndex];
    return op ? op.text : '';
}

function aplicar(select, disabledTitle) {
    {
        // Remonta do zero: tira o wrapper anterior e qualquer dropdown orfao
        // que tenha ficado no body (re-sync com o dropdown aberto).
        if (select.nextElementSibling
            && select.nextElementSibling.classList.contains('dk-custom-select-wrapper')) {
            const antigo = select.nextElementSibling;
            const dropAntigo = antigo.querySelector('.dk-custom-select-dropdown');
            if (dropAntigo && dropAntigo.parentNode === document.body) {
                dropAntigo.remove();
            }
            antigo.remove();
        }
        document.querySelectorAll('.dk-custom-select-dropdown').forEach((d) => {
            if (d._skSelect === select) {
                d.remove();
            }
        });

        select.classList.add('dk-hidden', 'customized');

        const wrapper = document.createElement('div');
        wrapper.className = 'dk-custom-select-wrapper';

        const selectedOption = select.options[select.selectedIndex];
        const selectedText = selectedOption ? selectedOption.text : '';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'dk-form-input dk-custom-select-trigger';
        trigger.disabled = !!select.disabled;
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        if (select.disabled) {
            trigger.classList.add('dk-custom-select-trigger--disabled');
            trigger.setAttribute('title', disabledTitle);
        }
        trigger.innerHTML =
            '<span class="dk-custom-select-value">' + escapeHtml(selectedText) + '</span>'
            + iconSvg('chevron-down', {classe: 'dk-custom-select-arrow'});

        const dropdown = document.createElement('div');
        dropdown.className = 'dk-hidden dk-custom-select-dropdown dk-scrollbar';
        dropdown.setAttribute('role', 'listbox');
        dropdown._skSelect = select;
        dropdown._skHostWrapper = wrapper;

        const escolher = (option, optEl) => {
            if (select.disabled) {
                return;
            }
            select.value = option.value;
            trigger.querySelector('.dk-custom-select-value').textContent = option.text;
            closeAll();
            trigger.setAttribute('aria-expanded', 'false');
            select.dispatchEvent(new Event('change', {bubbles: true}));
            marcarSelecionada(dropdown, optEl, option.text);
        };

        Array.prototype.forEach.call(select.options, (option) => {
            const optEl = document.createElement('div');
            optEl.className = 'dk-custom-select-option';
            optEl.setAttribute('role', 'option');
            optEl.tabIndex = -1;

            if (option.selected) {
                optEl.classList.add('dk-custom-select-option--active');
                optEl.setAttribute('aria-selected', 'true');
                optEl.innerHTML = '<span class="dk-custom-select-option-text">' + escapeHtml(option.text) + '</span>'
                    + iconSvg('check', {classe: 'dk-custom-select-check'});
            } else {
                optEl.setAttribute('aria-selected', 'false');
                optEl.innerHTML = '<span class="dk-custom-select-option-text">' + escapeHtml(option.text) + '</span>';
            }

            optEl.addEventListener('click', (e) => {
                e.stopPropagation();
                escolher(option, optEl);
            });
            dropdown.appendChild(optEl);
        });

        const estaAberto = () => !dropdown.classList.contains('dk-hidden')
            && dropdown.parentNode === document.body;

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (select.disabled || trigger.disabled) {
                return;
            }
            if (estaAberto()) {
                closeAll();
                trigger.setAttribute('aria-expanded', 'false');
                return;
            }
            // Valor trocado por fora sem evento (select.value = x): refaz o
            // widget e abre o novo, ja com a opcao certa marcada.
            if (trigger.querySelector('.dk-custom-select-value').textContent !== rotuloAtual(select)) {
                aplicar(select, disabledTitle);
                const novo = select.nextElementSibling;
                const novoTrigger = novo && novo.querySelector('.dk-custom-select-trigger');
                if (novoTrigger) {
                    novoTrigger.click();
                }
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
                closeAll();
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

        if (!select._dkOnChange) {
            select._dkOnChange = () => {
                const w = select.nextElementSibling;
                const valor = w && w.querySelector('.dk-custom-select-value');
                if (valor && valor.textContent !== rotuloAtual(select)) {
                    aplicar(select, disabledTitle);
                }
            };
            select.addEventListener('change', select._dkOnChange);
        }
        observar(select, disabledTitle);
    }
}

if (temDom()) {
    document.addEventListener('click', closeAll);
    // Scroll/resize fecham (mais previsivel que reposicionar a cada scroll de
    // painel aninhado).
    window.addEventListener('resize', closeAll);
    // Captura (true) pega o scroll de qualquer elemento, inclusive o da
    // propria lista: sem este filtro, rolar as opcoes fechava o dropdown.
    document.addEventListener('scroll', (e) => {
        const alvo = e.target;
        if (alvo && alvo.nodeType === 1 && alvo.closest('.dk-custom-select-dropdown')) {
            return;
        }
        closeAll();
    }, true);
}

CustomSelect.closeAll = closeAll;

export default CustomSelect;
