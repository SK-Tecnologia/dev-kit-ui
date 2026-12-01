/**
 * form-toolbar.js
 * ----------------------------------------------------------------------------
 * Faixa de botoes de formulario (estilo de ERP): alternar
 * grade/formulario, CRUD, navegacao entre registros (primeiro/anterior/
 * proximo/ultimo), engrenagem e menu de acoes.
 *
 *   const toolbar = new FormToolbar({
 *       hasForm: true,
 *       formMode: true,
 *       hasRecord: true,
 *       total: 12,
 *       currentIndex: 3,
 *       actions: {
 *           add: () => ..., next: () => ..., delete: () => ...
 *       },
 *       onMenuItemClick: (item) => ...
 *   });
 *   toolbar.mount(document.getElementById('faixa'));
 *
 * O componente SO desenha e dispara: quem guarda o estado (itens, indice,
 * modo) e a tela. Para refletir uma mudanca de estado, altere `.options` e
 * chame `mount()` de novo.
 *
 * Portado de components/SkFormToolbar/ do modulo-manutecao-skms-all-addon,
 * preservando as regras de habilitacao - inclusive os dois bugs de navegacao
 * ja corrigidos la em 2026-11-10, que estao cobertos por teste aqui:
 *   - "Ultimo" continua habilitado quando o formulario esta no registro novo
 *     em branco (currentIndex === total): ainda ha um ultimo registro
 *     de verdade para voltar;
 *   - "Duplicar" exige um registro de VERDADE carregado, nao apenas "estar em
 *     modo formulario".
 *
 * Mudou:
 *   - de objeto de funcoes soltas (`FormToolbar.renderizarEsquerda(...)` +
 *     `.renderizarDireita(...)` + `.wire(container, acoes)`) para uma CLASSE
 *     com `options` + `mount(el)`, igual aos demais componentes da lib. A
 *     forma antiga obrigava a tela a concatenar os dois lados na mao, no
 *     markup dela, e a lembrar de chamar `wire()` depois de cada render;
 *   - as funcoes de render seguem exportadas como funcoes puras, para quem ja monta o HTML por fora;
 *   - os `<ion-icon>` e `<i data-lucide>` viraram icones inline (amarra #4);
 *   - `.dk-form-toolbar-icon-btn` virou `.dk-toolbar-btn` de
 *     internal/menu.css, compartilhado com o GridToolbar - e o menu de
 *     acoes tambem. Na origem, este componente dependia do CSS do
 *     GridToolbar para o menu dele nao sair sem estilo, sem declarar isso
 *     em lugar nenhum;
 *   - `item.descricao` do menu e ESCAPADO (ia cru no innerHTML);
 *   - o id do item de acao deixou de passar por `parseInt`: id de acao nao e
 *     necessariamente numero, e `parseInt('abc')` virava NaN silencioso;
 *   - eventos por delegacao no container, ligados uma vez;
 *   - API em ingles (docs/CONVENCOES.md): estado (temFormulario, emFormulario,
 *     temRegistroSelecionado, totalRegistros, indiceAtual, somenteLeitura,
 *     bloqueiaNovo, bloqueiaExcluir, semEngrenagem, menuAberto, botoesAcao)
 *     -> (hasForm, formMode, hasRecord, total, currentIndex, readOnly,
 *     hideAdd, hideDelete, hideConfig, menuOpen, menuItems); mapa `acoes`
 *     -> `actions` (toggleMode, add, first, previous, next, last, duplicate,
 *     save, delete, refresh, config, toggleMenu); `executarBotaoAcao(id,
 *     item)` -> `onMenuItemClick(item)`, igual ao GridToolbar; as funcoes
 *     puras viraram renderLeft/renderRight/renderActionsMenu; data-acao ->
 *     data-action; textos sobrescreviveis por `labels`.
 *
 * Depois do porte (lacuna L2 da migracao do addon):
 *   - `extraButtons` no mesmo formato do GridToolbar (`{icon, title, onClick,
 *     variant, disabled, badge}`), desenhados depois de Atualizar. `badge`
 *     e um contador opcional no canto do botao (ex.: filtros ativos). Antes,
 *     a tela injetava botoes com querySelector depois do render;
 *   - `icons` troca o icone de qualquer botao pelo nome da acao e, no
 *     toggleMode, por estado (`icons.toGrid` em modo formulario,
 *     `icons.toForm` em modo grade). Sem `icons`, o visual nao muda.
 */
import './form-toolbar.css';
import {escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';
import {renderMenu, renderMenuButton, menuItemFromEvent, renderToolbarButton} from '../../internal/menu.js';

/** Textos padrao (pt-BR), sobrescreviveis por `options.labels`. */
const LABELS_PADRAO = {
    toGrid: 'Ver como grade',
    toForm: 'Editar em formulário',
    add: 'Adicionar',
    first: 'Primeiro',
    previous: 'Anterior',
    next: 'Próximo',
    last: 'Último',
    delete: 'Excluir',
    duplicate: 'Duplicar',
    save: 'Salvar',
    refresh: 'Atualizar',
    config: 'Configurar abas',
    menu: 'Ações',
    menuEmpty: 'Nenhuma ação cadastrada',
    buttons: 'Botões adicionais',
    buttonsEmpty: 'Nenhum botão cadastrado para esta tabela'
};

/**
 * @typedef {Object} FormToolbarLabels
 * @property {string=} toGrid tooltip do toggleMode em modo formulario
 * @property {string=} toForm tooltip do toggleMode em modo grade
 * @property {string=} add
 * @property {string=} first
 * @property {string=} previous
 * @property {string=} next
 * @property {string=} last
 * @property {string=} delete
 * @property {string=} duplicate
 * @property {string=} save
 * @property {string=} refresh
 * @property {string=} config
 * @property {string=} menu
 * @property {string=} menuEmpty
 */

/**
 * @typedef {Object} FormToolbarState
 * @property {boolean=} readOnly aba somente leitura: esconde as acoes de
 *   EDICAO e de percorrer o formulario (alternar modo, Adicionar, navegacao,
 *   Excluir, Duplicar, Salvar) e MANTEM Atualizar. A engrenagem e o menu de
 *   acoes nao sao afetados - eles tem controle proprio (`hideConfig`; menu
 *   so com `hasForm`, itens em `menuItems`): se algum item do menu edita
 *   dados, o host o tira de `menuItems` quando readOnly
 * @property {boolean=} hideAdd esconde Adicionar e Duplicar, mantendo o
 *   resto - para aba cujos itens vem fechados de outra origem
 * @property {boolean=} hideDelete esconde Excluir
 * @property {boolean=} hasForm a aba tem campos visiveis
 * @property {boolean=} formMode esta em modo formulario agora
 * @property {boolean=} hasRecord ha registro de verdade carregado
 * @property {number=} total
 * @property {number=} currentIndex base 0; igual a `total` quando o
 *   formulario esta num registro novo em branco
 * @property {boolean=} hideConfig esconde a engrenagem
 * @property {boolean=} hideSave esconde Salvar (desde 0.2.0)
 * @property {boolean=} hideMenu esconde o menu "Ações" (desde 0.2.0)
 * @property {boolean=} menuOpen
 * @property {Array<{id: string|number, label: string}>=} menuItems
 * @property {Array<{id: string|number, label: string}>=} buttonsItems menu
 *   "Botões adicionais" (raio, depois da engrenagem): botoes adicionais ligados a
 *   tabela. Com o array (mesmo vazio) o botao aparece; sem ele, nao.
 * @property {boolean=} buttonsMenuOpen
 * @property {FormToolbarLabels=} labels
 * @property {FormToolbarExtraButton[]=} extraButtons botoes-icone extras,
 *   depois de Atualizar (ou no inicio da faixa, com `position: 'start'`);
 *   nao sao afetados por `readOnly` (o host decide)
 * @property {FormToolbarIcons=} icons troca icones por acao/estado
 */

/**
 * @typedef {Object} FormToolbarExtraButton
 * @property {string} icon nome do icone no registry
 * @property {string} title tooltip e aria-label
 * @property {() => void} onClick
 * @property {'primary'|'primary-dark'|'danger'=} variant
 * @property {boolean=} disabled
 * @property {number|string=} badge contador no canto do botao; 0/vazio esconde
 * @property {'start'|'end'|'right'=} position 'start' poe o botao no inicio da
 *   faixa (antes do alternar); padrao 'end' (depois de Atualizar); 'right' poe
 *   no grupo da direita, antes da engrenagem (acoes do registro aberto)
 * @property {boolean=} active estado ligado/pressionado (ex.: painel de
 *   filtros aberto): classe `dk-toolbar-btn--active` + `aria-pressed`
 */

/**
 * @typedef {Object} FormToolbarIcons
 * @property {string=} toGrid icone do toggleMode em modo formulario
 *   (o clique leva para a grade). Padrao 'arrow-left' (desde 0.2.0;
 *   antes 'clipboard-list')
 * @property {string=} toForm icone do toggleMode em modo grade. Padrao
 *   'list' (desde 0.2.0; antes 'clipboard-list')
 * @property {string=} add icone do Adicionar (padrao 'plus'); idem para as
 *   demais acoes abaixo, pelo nome da acao
 * @property {string=} first
 * @property {string=} previous
 * @property {string=} next
 * @property {string=} last
 * @property {string=} delete
 * @property {string=} duplicate
 * @property {string=} save
 * @property {string=} refresh
 * @property {string=} config
 * @property {string=} menu icone do botao que abre o menu de acoes
 */

/**
 * @typedef {Object} FormToolbarActions
 * @property {() => void=} toggleMode
 * @property {() => void=} add
 * @property {() => void=} first
 * @property {() => void=} previous
 * @property {() => void=} next
 * @property {() => void=} last
 * @property {() => void=} duplicate
 * @property {() => void=} save
 * @property {() => void=} delete
 * @property {() => void=} refresh
 * @property {() => void=} config
 * @property {() => void=} toggleMenu
 * @property {() => void=} toggleButtonsMenu abre/fecha o menu "Botões adicionais"
 */

/**
 * @typedef {Object} FormToolbarOptions
 * @augments FormToolbarState
 * @property {FormToolbarActions=} actions mapa acao -> callback
 * @property {(item: {id: string|number, label: string}) => void=} onMenuItemClick
 * @property {(item: {id: string|number, label: string}) => void=} onButtonsItemClick item do menu "Botões adicionais"
 */

function labelsDe(o) {
    return Object.assign({}, LABELS_PADRAO, o && o.labels);
}

function btn(action, nomeIcone, title, opts) {
    const o = opts || {};
    return renderToolbarButton({action, icon: nomeIcone, title, variant: o.variant, disabled: o.disabled});
}

/** Icone da acao: `state.icons[chave]` ou o padrao. */
function iconeDe(state, chave, padrao) {
    const icons = state && state.icons;
    return (icons && icons[chave]) || padrao;
}

/**
 * Botoes extras (`state.extraButtons`), com `data-action="extra"` e
 * `data-index` - o FormToolbar resolve o clique; quem usa so as funcoes puras
 * faz o mesmo na delegacao dele.
 * @param {FormToolbarState} state
 * @returns {string}
 */
function posicaoDe(b) {
    return b.position === 'start' || b.position === 'right' ? b.position : 'end';
}

export function renderExtraButtons(state, position) {
    const extras = (state && state.extraButtons) || [];
    // `data-index` e o indice no array inteiro (nao no grupo), para o clique
    // achar o botao certo independente da posicao.
    return extras.map((b, i) => (
        position && posicaoDe(b) !== position ? '' : renderToolbarButton({
        action: 'extra',
        icon: b.icon,
        title: b.title || '',
        variant: b.variant,
        disabled: b.disabled,
        badge: b.badge,
        active: b.active,
        attrs: 'data-index="' + i + '" '
    }))).join('');
}

/**
 * Botoes da esquerda: alternar modo + CRUD + navegacao. Com `readOnly`, so
 * Atualizar.
 * @param {FormToolbarState} opts
 * @returns {string}
 */
export function renderLeft(opts) {
    const o = opts || {};
    const l = labelsDe(o);
    const hasForm = !!o.hasForm;
    const formMode = !!o.formMode;
    const hasRecord = !!o.hasRecord;
    const podeNovo = !o.hideAdd;
    const podeExcluir = !o.hideDelete;

    const total = o.total || 0;
    const indice = o.currentIndex || 0;
    const ultimoIndiceReal = Math.max(0, total - 1);

    // Extras com `position: 'start'` vem antes de tudo (ex.: o botao que abre o
    // painel de filtros, no inicio da faixa como na tela nativa).
    let html = renderExtraButtons(o, 'start');

    if (!o.readOnly) {
        if (hasForm) {
            // Icone padrao fixo (lista), igual a referencia nativa; o host
            // pode trocar por estado com icons.toGrid/icons.toForm.
            html += btn('toggleMode',
                formMode ? iconeDe(o, 'toGrid', 'arrow-left') : iconeDe(o, 'toForm', 'list'),
                formMode ? l.toGrid : l.toForm);
        }
        if (podeNovo) {
            html += btn('add', iconeDe(o, 'add', 'plus'), l.add, {variant: 'primary'});
        }
        if (hasForm) {
            const naoPodeVoltar = !(formMode && indice > 0);
            html += btn('first', iconeDe(o, 'first', 'skip-back'), l.first, {disabled: naoPodeVoltar});
            html += btn('previous', iconeDe(o, 'previous', 'chevron-left'), l.previous, {disabled: naoPodeVoltar});
            html += btn('next', iconeDe(o, 'next', 'chevron-right'), l.next, {
                disabled: !(formMode && indice < total)
            });
            // "Ultimo" fica habilitado tambem no registro novo em branco
            // (indice === total): e justamente quando mais se quer voltar para
            // o ultimo registro real.
            html += btn('last', iconeDe(o, 'last', 'skip-forward'), l.last, {
                disabled: !(formMode && total > 0 && indice !== ultimoIndiceReal)
            });
        }
        if (podeExcluir) {
            html += btn('delete', iconeDe(o, 'delete', 'trash-2'), l.delete, {
                disabled: !hasRecord,
                variant: 'danger'
            });
        }
        if (hasForm && podeNovo) {
            // Duplicar cria registro novo, entao fica atras do mesmo podeNovo
            // do Adicionar; e exige registro de verdade carregado.
            html += btn('duplicate', iconeDe(o, 'duplicate', 'copy'), l.duplicate, {
                disabled: !(formMode && hasRecord)
            });
        }
        if (hasForm && o.hideSave !== true) {
            html += btn('save', iconeDe(o, 'save', 'check'), l.save, {disabled: !formMode});
        }
    }

    html += btn('refresh', iconeDe(o, 'refresh', 'refresh-cw'), l.refresh);
    html += renderExtraButtons(o, 'end');
    return html;
}

/**
 * Menu de acoes (reaproveita o menu compartilhado em internal/menu.js).
 * Aberto conforme `state.menuOpen`.
 * @param {FormToolbarState} state
 * @returns {string}
 */
export function renderActionsMenu(state) {
    const e = state || {};
    const l = labelsDe(e);
    return '' +
        '<div class="dk-toolbar-menu-wrap">' +
            renderMenuButton({open: !!e.menuOpen, label: l.menu, icon: iconeDe(e, 'menu', 'more-vertical')}) +
            renderMenu({items: e.menuItems, open: !!e.menuOpen, emptyText: l.menuEmpty}) +
        '</div>';
}

/**
 * Menu "Botões adicionais" (raio): botoes adicionais ligados a tabela.
 * @param {FormToolbarState} state
 * @returns {string}
 */
export function renderButtonsMenu(state) {
    const e = state || {};
    const l = labelsDe(e);
    return '' +
        '<div class="dk-toolbar-menu-wrap">' +
            renderMenuButton({open: !!e.buttonsMenuOpen, label: l.buttons, icon: iconeDe(e, 'buttons', 'zap'),
                action: 'toggleButtonsMenu', caret: false}) +
            renderMenu({items: e.buttonsItems, open: !!e.buttonsMenuOpen, emptyText: l.buttonsEmpty, attr: 'data-buttons-item'}) +
        '</div>';
}

/**
 * Botoes da direita, nesta ordem: extras `right`, menu de acoes, engrenagem e
 * menu "Botões adicionais" (raio).
 * @param {FormToolbarState} opts
 * @returns {string}
 */
export function renderRight(opts) {
    const o = opts || {};
    const l = labelsDe(o);
    let html = renderExtraButtons(o, 'right');
    if (o.hasForm && o.hideMenu !== true) {
        html += renderActionsMenu(o);
    }
    if (o.hideConfig !== true) {
        html += btn('config', iconeDe(o, 'config', 'settings'), l.config);
    }
    if (Array.isArray(o.buttonsItems)) {
        html += renderButtonsMenu(o);
    }
    return html;
}

/**
 * Menu aberto + clique fora dele (no documento) = fecha, chamando a mesma acao
 * de abrir/fechar do host (o estado do menu e' do host). Liga o listener so
 * enquanto ha menu aberto; devolve o listener ativo (ou null).
 */
export function sincronizarCliqueFora(dono, containerEl, estado, acoes) {
    const doc = containerEl && containerEl.ownerDocument;
    if (dono._cliqueFora) {
        dono._cliqueFora.doc.removeEventListener('click', dono._cliqueFora.fn, true);
        dono._cliqueFora = null;
    }
    const abertos = [];
    if (estado.menuOpen && typeof acoes.toggleMenu === 'function') {
        abertos.push(acoes.toggleMenu);
    }
    if (estado.buttonsMenuOpen && typeof acoes.toggleButtonsMenu === 'function') {
        abertos.push(acoes.toggleButtonsMenu);
    }
    if (!doc || !abertos.length) {
        return null;
    }
    const fn = (ev) => {
        const wrap = ev.target && ev.target.closest ? ev.target.closest('.dk-toolbar-menu-wrap') : null;
        if (wrap && containerEl.contains(wrap)) {
            return;
        }
        if (dono._cliqueFora && dono._cliqueFora.fn === fn) {
            doc.removeEventListener('click', fn, true);
            dono._cliqueFora = null;
        }
        abertos.forEach((fechar) => fechar());
    };
    doc.addEventListener('click', fn, true);
    dono._cliqueFora = {doc, fn};
    return fn;
}

export class FormToolbar {
    /** @param {FormToolbarOptions=} options */
    constructor(options) {
        /** @type {FormToolbarOptions} */
        this.options = options || {};
        this._container = null;
        this._onClick = null;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this.destroy();
            this._container = containerEl;
            this._wireEvents(containerEl);
        }
        containerEl.innerHTML = '' +
            '<div class="dk-form-toolbar">' +
                '<div class="dk-form-toolbar-left">' + renderLeft(this.options) + '</div>' +
                '<div class="dk-form-toolbar-right">' + renderRight(this.options) + '</div>' +
            '</div>';
        this._fecharAoClicarFora = sincronizarCliqueFora(this, containerEl, this.options, this.options.actions || {});
    }

    _wireEvents(containerEl) {
        this._onClick = (ev) => {
            const botao = menuItemFromEvent(ev, this.options.buttonsItems, 'data-buttons-item');
            if (botao) {
                ev.stopPropagation();
                if (typeof this.options.onButtonsItemClick === 'function') {
                    this.options.onButtonsItemClick(botao);
                }
                return;
            }
            const item = menuItemFromEvent(ev, this.options.menuItems);
            if (item) {
                ev.stopPropagation();
                if (typeof this.options.onMenuItemClick === 'function') {
                    this.options.onMenuItemClick(item);
                }
                return;
            }

            const btnEl = ev.target.closest('button[data-action]');
            if (!btnEl || btnEl.disabled) {
                return;
            }
            const nome = btnEl.getAttribute('data-action');
            if (nome === 'extra') {
                const extra = (this.options.extraButtons || [])[Number(btnEl.getAttribute('data-index'))];
                if (extra && typeof extra.onClick === 'function') {
                    extra.onClick();
                }
                return;
            }
            const actions = this.options.actions || {};
            if (typeof actions[nome] === 'function') {
                actions[nome]();
            }
        };
        containerEl.addEventListener('click', this._onClick);
    }

    /** Solta o listener do container. */
    destroy() {
        sincronizarCliqueFora(this, this._container, {}, {});
        if (this._container && this._onClick) {
            this._container.removeEventListener('click', this._onClick);
        }
        this._container = null;
        this._onClick = null;
    }
}

export default FormToolbar;
