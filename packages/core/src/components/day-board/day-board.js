/**
 * day-board.js
 * ----------------------------------------------------------------------------
 * Quadro "uma coluna por dia" (estilo kanban): cartoes arrastaveis entre
 * colunas e uma paleta de RECURSOS que podem ser soltos DENTRO de um cartao,
 * virando chips nele (N recursos por cartao, um deles opcionalmente
 * destacado). A diferenca para o ResourceSchedule e o modelo: la, linhas x
 * colunas com UM dono por cartao; aqui, so colunas, e os recursos moram
 * dentro do cartao.
 *
 *   const quadro = new DayBoard({
 *       columns: [{key: 'backlog', topLabel: 'Não', dayLabel: 'programadas', backlog: true},
 *                 {key: '2026-11-30', topLabel: 'SEG', dayLabel: '30/11', today: true}],
 *       cards: [{id: 'c1', columnKey: 'backlog', title: 'Tarefa 1',
 *                chips: [{id: 'r1', text: 'Ana', highlighted: true}]}],
 *       resources: [{id: 'r1', title: 'Ana', subtitle: 'Elétrica', info: '4 / 8h'}],
 *       onCardSelect: (cardId) => abrir(cardId),
 *       onChipRemove: ({cardId, chipId}) => remover(cardId, chipId),
 *       onChipHighlight: ({cardId, chipId}) => destacar(cardId, chipId)
 *   });
 *   new DayBoardDragDrop({
 *       getCards: () => quadro.options.cards,
 *       onCardMove: ({cardId, columnKey}) => mover(cardId, columnKey),
 *       onResourceDrop: ({resourceId, cardId}) => alocar(resourceId, cardId)
 *   }).connect(quadro);
 *   quadro.mount(document.getElementById('quadro'));
 *   quadro.mountPalette(document.getElementById('paleta')); // opcional
 *
 * Sem `mountPalette`, a paleta sai DENTRO do container, a esquerda das
 * colunas, sempre que `resources` for um array. Com `mountPalette(el)`, ela
 * vai para `el` (ex.: um InfoCard lateral) e o quadro fica so com as colunas.
 *
 * Dois tipos de arraste, guardados na instancia (o `dataTransfer.getData` nao
 * e legivel no `dragover`), para cada alvo so realcar o que faz sentido:
 *   - cartao solto numa COLUNA          -> onCardMove({cardId, columnKey, fromColumnKey})
 *   - recurso da paleta solto num CARTAO -> onResourceDrop({resourceId, cardId})
 *
 * Portado de components/SkQuadroDiario/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - os handlers inline que chamavam `window.SkQuadroDiarioCtrl` viraram
 *     delegacao no container + callbacks; o controller de arrasto
 *     (SkQuadroDiarioDragDrop) perdeu os handlers de DOM e virou o
 *     DayBoardDragDrop, so com a regra (no-change, duplicado);
 *   - `render(colunas, cartoes, {selecionadoId})` + `renderPaleta(id, itens)`
 *     -> options (`columns`, `cards`, `resources`, `selectedId`) + `mount(el)`
 *     e `mountPalette(el)`;
 *   - vocabulario sem OS/tecnico: `linha2` -> `subtitle`, `rodape` ->
 *     `footer`, `destaque` -> `highlighted`, `alerta` -> `warning`,
 *     `aceitaItens` -> `acceptsResources`, badge `ok/alerta/aviso` ->
 *     `success/danger/warning`;
 *   - textos fixos ("Nenhuma OS pendente", "Arraste técnicos para cá",
 *     "Responsável"...) viraram `texts`;
 *   - os botoes de estrela e de remover so aparecem quando a callback
 *     correspondente foi passada (como o GridToolbar);
 *   - `<ion-icon>` -> SVG inline; `data-sk-tooltip` -> `data-dk-tooltip`;
 *   - `tagCor`/`statusCor` continuam inline (cor de DADO), mas por
 *     `escapeAttr`.
 */
import './day-board.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

/** Variantes de badge com CSS próprio; qualquer outra vira `neutral`. */
const BADGE_VARIANTS = ['success', 'danger', 'warning', 'info', 'neutral'];

/** Textos padrão (português), sobrescrevíveis por `options.texts`. */
const DEFAULT_TEXTS = {
    emptyColumn: 'Arraste um cartão para cá',
    emptyBacklog: 'Nenhum cartão pendente',
    emptyChips: 'Arraste recursos para cá',
    emptyResources: 'Nenhum recurso disponível.',
    highlight: 'Destacar',
    highlighted: 'Destacado',
    removeChip: 'Remover'
};

// Glifos próprios enquanto o registro de ícones não tem `star`/`grip-vertical`:
// se alguém registrar (registerIcon), o do registro vence.
const STAR_SVG = '<svg class="dk-icon dk-day-board-star" viewBox="0 0 24 24" aria-hidden="true">'
    + '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
    + '</svg>';
const GRIP_SVG = '<svg class="dk-icon" viewBox="0 0 24 24" aria-hidden="true">'
    + '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/>'
    + '<circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>'
    + '</svg>';

const starIcon = () => iconSvg('star', {className: 'dk-day-board-star'}) || STAR_SVG;
const gripIcon = () => iconSvg('grip-vertical') || GRIP_SVG;

const CLS_COLUMN_TARGET = 'dk-day-board-column--drop-target';
const CLS_CARD_TARGET = 'dk-day-board-card--drop-target';

/**
 * @typedef {Object} DayBoardColumn
 * @property {string} key identidade da coluna (data ISO, 'backlog'...)
 * @property {string=} topLabel linha de cima do cabeçalho ("SEG")
 * @property {string=} dayLabel linha de baixo ("30/11")
 * @property {string=} footer texto pequeno sob o cabeçalho ("6h previstas")
 * @property {boolean=} backlog coluna-balde, mais larga e com fundo próprio
 * @property {boolean=} weekend
 * @property {boolean=} today
 * @property {string=} emptyText texto da coluna vazia (sobrepõe `texts`)
 */

/**
 * @typedef {Object} DayBoardChip
 * @property {string|number} id normalmente o id do recurso alocado
 * @property {string} text
 * @property {boolean=} highlighted destaque (ex.: responsável)
 * @property {string=} warning texto de alerta: pinta o chip e vira tooltip
 * @property {boolean=} removable default true (só vale com `onChipRemove`)
 */

/**
 * @typedef {Object} DayBoardBadge
 * @property {string} text
 * @property {'success'|'danger'|'warning'|'info'|'neutral'=} variant default 'neutral'
 */

/**
 * @typedef {Object} DayBoardCard
 * @property {string|number} id
 * @property {string} columnKey coluna em que o cartão está
 * @property {string=} tag etiqueta curta à esquerda do título
 * @property {string=} tagColor cor do DADO (vem do registro, não do tema)
 * @property {string=} title
 * @property {string=} subtitle
 * @property {DayBoardBadge[]=} badges
 * @property {DayBoardChip[]=} chips recursos alocados no cartão
 * @property {string=} chipsEmptyText texto sem chips (sobrepõe `texts.emptyChips`)
 * @property {string=} statusText
 * @property {string=} statusColor
 * @property {boolean=} draggable default true
 * @property {boolean=} acceptsResources default true: aceita recurso solto
 */

/**
 * @typedef {Object} DayBoardResource
 * @property {string|number} id
 * @property {string} title
 * @property {string=} subtitle
 * @property {string=} info texto à direita ("4 / 8h")
 * @property {Array<string|DayBoardBadge>=} badges
 * @property {boolean=} draggable default true
 */

/**
 * @typedef {Object} DayBoardTexts
 * @property {string=} emptyColumn
 * @property {string=} emptyBacklog
 * @property {string=} emptyChips
 * @property {string=} emptyResources
 * @property {string=} highlight tooltip da estrela num chip não destacado
 * @property {string=} highlighted tooltip da estrela num chip destacado
 * @property {string=} removeChip tooltip do X do chip
 */

/**
 * @typedef {Object} DayBoardOptions
 * @property {DayBoardColumn[]=} columns
 * @property {DayBoardCard[]=} cards
 * @property {DayBoardResource[]=} resources paleta; sem array, não há paleta
 * @property {string|number=} selectedId cartão destacado (comparado como texto)
 * @property {DayBoardTexts=} texts
 * @property {(cardId: string) => void=} onCardSelect
 * @property {(e: {cardId: string, columnKey: string, fromColumnKey: string|null}) => void=} onCardMove
 * @property {(e: {resourceId: string, cardId: string}) => void=} onResourceDrop
 * @property {(e: {cardId: string, chipId: string}) => void=} onChipRemove
 *   sem ela, o X do chip não é desenhado
 * @property {(e: {cardId: string, chipId: string, highlighted: boolean}) => void=} onChipHighlight
 *   sem ela, a estrela não é botão (o chip destacado só mostra a estrela)
 */

export class DayBoard {
    /** @param {DayBoardOptions=} options */
    constructor(options) {
        /** @type {DayBoardOptions} */
        this.options = options || {};
        this._container = null;
        this._paletteEl = null;
        this._listeners = [];
        this._paletteListeners = [];
        /** @type {{type: 'card'|'resource', id: string, fromColumnKey?: string|null}|null} */
        this._dragging = null;
    }

    /**
     * Liga a delegação em `containerEl` (uma vez por container) e desenha.
     * Chamar de novo redesenha com as `options` atuais.
     * @param {HTMLElement} containerEl
     */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this._soltar(this._listeners);
            this._listeners = [];
            this._container = containerEl;
            this._wireBoard(containerEl);
        }
        this._render();
    }

    /**
     * Desenha a paleta de recursos num container separado (em vez de dentro
     * do quadro). Idempotente como `mount`.
     * @param {HTMLElement} paletteEl
     */
    mountPalette(paletteEl) {
        if (!paletteEl) {
            return;
        }
        if (this._paletteEl !== paletteEl) {
            this._soltar(this._paletteListeners);
            this._paletteListeners = [];
            this._paletteEl = paletteEl;
            this._wirePalette(paletteEl, this._paletteListeners);
        }
        this._render();
    }

    /** Remove o realce de coluna/cartão-alvo. */
    clearDragOver() {
        [this._container, this._paletteEl].forEach((raiz) => {
            if (!raiz) {
                return;
            }
            raiz.querySelectorAll('.' + CLS_COLUMN_TARGET + ', .' + CLS_CARD_TARGET).forEach((el) => {
                el.classList.remove(CLS_COLUMN_TARGET, CLS_CARD_TARGET);
            });
        });
    }

    /** Solta os listeners (não limpa o HTML). */
    destroy() {
        this._soltar(this._listeners);
        this._soltar(this._paletteListeners);
        this._listeners = [];
        this._paletteListeners = [];
        this._container = null;
        this._paletteEl = null;
        this._dragging = null;
    }

    /* ---------------------------------------------------------------- render */

    _texts() {
        return Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
    }

    _render() {
        const o = this.options;
        const texts = this._texts();
        const temPaleta = Array.isArray(o.resources);

        if (this._paletteEl) {
            this._paletteEl.innerHTML = temPaleta ? this._htmlPalette(o.resources, texts) : '';
        }
        if (!this._container) {
            return;
        }

        const porColuna = {};
        (o.cards || []).forEach((c) => {
            const chave = String(c.columnKey);
            (porColuna[chave] = porColuna[chave] || []).push(c);
        });

        const colunas = (o.columns || [])
            .map((col) => this._htmlColumn(col, porColuna[String(col.key)] || [], texts))
            .join('');

        const lateral = temPaleta && !this._paletteEl
            ? '<aside class="dk-day-board-sidebar dk-scrollbar">' + this._htmlPalette(o.resources, texts) + '</aside>'
            : '';

        this._container.innerHTML = '<div class="dk-day-board">' + lateral
            + '<div class="dk-day-board-columns dk-scrollbar">' + colunas + '</div></div>';
    }

    _htmlColumn(col, cartoes, texts) {
        const classes = 'dk-day-board-column'
            + (col.backlog ? ' dk-day-board-column--backlog' : '')
            + (col.weekend ? ' dk-day-board-column--weekend' : '')
            + (col.today ? ' dk-day-board-column--today' : '');
        const vazio = col.emptyText != null ? col.emptyText : (col.backlog ? texts.emptyBacklog : texts.emptyColumn);

        return '<section class="' + classes + '" data-column-key="' + escapeAttr(col.key) + '">'
            + '<header class="dk-day-board-column-header">'
            + '<span class="dk-day-board-column-top">' + escapeHtml(col.topLabel || '') + '</span>'
            + '<span class="dk-day-board-column-day">' + escapeHtml(col.dayLabel || '') + '</span>'
            + (col.footer ? '<span class="dk-day-board-column-footer">' + escapeHtml(col.footer) + '</span>' : '')
            + '</header>'
            + '<div class="dk-day-board-column-body dk-scrollbar">'
            + (cartoes.length
                ? cartoes.map((c) => this._htmlCard(c, texts)).join('')
                : '<div class="dk-day-board-empty">' + escapeHtml(vazio) + '</div>')
            + '</div>'
            + '</section>';
    }

    _htmlBadge(b) {
        const badge = typeof b === 'string' ? {text: b} : (b || {});
        const variant = BADGE_VARIANTS.indexOf(badge.variant) >= 0 ? badge.variant : 'neutral';
        return '<span class="dk-day-board-badge dk-day-board-badge--' + variant + '">'
            + escapeHtml(badge.text) + '</span>';
    }

    _htmlChip(chip, texts) {
        const podeDestacar = typeof this.options.onChipHighlight === 'function';
        const podeRemover = typeof this.options.onChipRemove === 'function' && chip.removable !== false;
        const classes = 'dk-day-board-chip'
            + (chip.highlighted ? ' dk-day-board-chip--highlighted' : '')
            + (chip.warning ? ' dk-day-board-chip--warning' : '');

        let estrela = '';
        if (podeDestacar) {
            const dica = chip.highlighted ? texts.highlighted : texts.highlight;
            estrela = '<button type="button" class="dk-day-board-chip-btn" data-action="chip-highlight"'
                + ' data-chip-id="' + escapeAttr(chip.id) + '"'
                + ' data-dk-tooltip="' + escapeAttr(dica) + '" aria-label="' + escapeAttr(dica) + '"'
                + ' aria-pressed="' + (chip.highlighted ? 'true' : 'false') + '">' + starIcon() + '</button>';
        } else if (chip.highlighted) {
            estrela = '<span class="dk-day-board-chip-icon">' + starIcon() + '</span>';
        }

        return '<span class="' + classes + '" data-chip-id="' + escapeAttr(chip.id) + '"'
            + (chip.warning ? ' data-dk-tooltip="' + escapeAttr(chip.warning) + '"' : '') + '>'
            + estrela
            + '<span class="dk-day-board-chip-text">' + escapeHtml(chip.text) + '</span>'
            + (podeRemover
                ? '<button type="button" class="dk-day-board-chip-btn" data-action="chip-remove"'
                    + ' data-chip-id="' + escapeAttr(chip.id) + '"'
                    + ' data-dk-tooltip="' + escapeAttr(texts.removeChip) + '"'
                    + ' aria-label="' + escapeAttr(texts.removeChip) + '">' + iconSvg('x') + '</button>'
                : '')
            + '</span>';
    }

    _htmlCard(c, texts) {
        const sel = this.options.selectedId;
        const selecionado = sel != null && String(sel) === String(c.id);
        const arrastavel = c.draggable !== false;
        const aceita = c.acceptsResources !== false;

        const badges = (c.badges || []).map((b) => this._htmlBadge(b)).join('');
        const chips = (c.chips || []).map((chip) => this._htmlChip(chip, texts)).join('');
        const vazio = c.chipsEmptyText != null ? c.chipsEmptyText : texts.emptyChips;

        return '<div class="dk-day-board-card' + (selecionado ? ' dk-day-board-card--selected' : '') + '"'
            + ' data-card-id="' + escapeAttr(c.id) + '"'
            + (arrastavel ? ' draggable="true"' : '')
            + (aceita ? ' data-accepts-resources="true"' : '') + '>'
            + '<div class="dk-day-board-card-top">'
            + (c.tag
                ? '<span class="dk-day-board-card-tag" style="background:'
                    + escapeAttr(c.tagColor || 'var(--dk-text-faint)') + '">' + escapeHtml(c.tag) + '</span>'
                : '')
            + '<span class="dk-day-board-card-title">' + escapeHtml(c.title || '') + '</span>'
            + '</div>'
            + (c.subtitle ? '<div class="dk-day-board-card-subtitle">' + escapeHtml(c.subtitle) + '</div>' : '')
            + (badges ? '<div class="dk-day-board-card-badges">' + badges + '</div>' : '')
            + '<div class="dk-day-board-card-chips">'
            + (chips || '<span class="dk-day-board-chips-empty">' + escapeHtml(vazio) + '</span>')
            + '</div>'
            + (c.statusText
                ? '<div class="dk-day-board-card-status"><span class="dk-day-board-status-dot" style="background:'
                    + escapeAttr(c.statusColor || 'var(--dk-text-faint)') + '"></span>'
                    + escapeHtml(c.statusText) + '</div>'
                : '')
            + '</div>';
    }

    _htmlPalette(recursos, texts) {
        if (!recursos.length) {
            return '<div class="dk-day-board-palette"><div class="dk-day-board-empty">'
                + escapeHtml(texts.emptyResources) + '</div></div>';
        }
        return '<div class="dk-day-board-palette">' + recursos.map((r) => {
            const arrastavel = r.draggable !== false;
            return '<div class="dk-day-board-palette-item' + (arrastavel ? '' : ' dk-day-board-palette-item--disabled') + '"'
                + ' data-resource-id="' + escapeAttr(r.id) + '"' + (arrastavel ? ' draggable="true"' : '') + '>'
                + '<span class="dk-day-board-palette-grip">' + gripIcon() + '</span>'
                + '<div class="dk-day-board-palette-texts">'
                + '<span class="dk-day-board-palette-title">' + escapeHtml(r.title || '') + '</span>'
                + (r.subtitle ? '<span class="dk-day-board-palette-subtitle">' + escapeHtml(r.subtitle) + '</span>' : '')
                + ((r.badges || []).length
                    ? '<span class="dk-day-board-palette-badges">'
                        + r.badges.map((b) => this._htmlBadge(b)).join('') + '</span>'
                    : '')
                + '</div>'
                + (r.info ? '<span class="dk-day-board-palette-info">' + escapeHtml(r.info) + '</span>' : '')
                + '</div>';
        }).join('') + '</div>';
    }

    /* --------------------------------------------------------------- eventos */

    _on(lista, el, tipo, fn) {
        el.addEventListener(tipo, fn);
        lista.push({el, tipo, fn});
    }

    _soltar(lista) {
        lista.forEach(({el, tipo, fn}) => el.removeEventListener(tipo, fn));
    }

    _iniciarArraste(ev, el, arraste) {
        this._dragging = arraste;
        if (ev.dataTransfer) {
            ev.dataTransfer.setData('text/plain', arraste.type + ':' + arraste.id);
            ev.dataTransfer.effectAllowed = arraste.type === 'resource' ? 'copy' : 'move';
        }
        el.classList.add(arraste.type === 'resource' ? 'dk-day-board-palette-item--dragging' : 'dk-day-board-card--dragging');
        ev.stopPropagation();
    }

    _fimArraste(ev) {
        const el = ev.target && ev.target.closest
            ? ev.target.closest('[data-card-id], [data-resource-id]')
            : null;
        if (el) {
            el.classList.remove('dk-day-board-card--dragging', 'dk-day-board-palette-item--dragging');
        }
        this._dragging = null;
        this.clearDragOver();
    }

    _marcar(el, classe) {
        if (!el.classList.contains(classe)) {
            this.clearDragOver();
            el.classList.add(classe);
        }
    }

    /** Alvo válido do arraste em curso, ou null. */
    _alvo(ev) {
        const arr = this._dragging;
        if (!arr || !ev.target || !ev.target.closest) {
            return null;
        }
        if (arr.type === 'card') {
            const col = ev.target.closest('[data-column-key]');
            return col && this._container && this._container.contains(col) ? {el: col, classe: CLS_COLUMN_TARGET} : null;
        }
        const card = ev.target.closest('[data-card-id]');
        return card && card.hasAttribute('data-accepts-resources') ? {el: card, classe: CLS_CARD_TARGET} : null;
    }

    /** dragstart/dragend: valem para a paleta (embutida ou separada) e para os cartões. */
    _wirePalette(raiz, lista) {
        this._on(lista, raiz, 'dragstart', (ev) => {
            const el = ev.target.closest ? ev.target.closest('[data-resource-id], [data-card-id]') : null;
            if (!el || el.getAttribute('draggable') !== 'true') {
                return;
            }
            if (el.hasAttribute('data-resource-id')) {
                this._iniciarArraste(ev, el, {type: 'resource', id: el.getAttribute('data-resource-id')});
                return;
            }
            const col = el.closest('[data-column-key]');
            this._iniciarArraste(ev, el, {
                type: 'card',
                id: el.getAttribute('data-card-id'),
                fromColumnKey: col ? col.getAttribute('data-column-key') : null
            });
        });
        this._on(lista, raiz, 'dragend', (ev) => this._fimArraste(ev));
    }

    _wireBoard(raiz) {
        const lista = this._listeners;

        this._on(lista, raiz, 'click', (ev) => {
            const botao = ev.target.closest('[data-action]');
            const cartao = ev.target.closest('[data-card-id]');
            if (botao && cartao) {
                ev.stopPropagation();
                const e = {cardId: cartao.getAttribute('data-card-id'), chipId: botao.getAttribute('data-chip-id')};
                const acao = botao.getAttribute('data-action');
                if (acao === 'chip-remove' && typeof this.options.onChipRemove === 'function') {
                    this.options.onChipRemove(e);
                } else if (acao === 'chip-highlight' && typeof this.options.onChipHighlight === 'function') {
                    e.highlighted = botao.getAttribute('aria-pressed') === 'true';
                    this.options.onChipHighlight(e);
                }
                return;
            }
            if (cartao && typeof this.options.onCardSelect === 'function') {
                this.options.onCardSelect(cartao.getAttribute('data-card-id'));
            }
        });

        // Cartões e paleta embutida: o mesmo dragstart/dragend da paleta separada.
        this._wirePalette(raiz, lista);

        this._on(lista, raiz, 'dragover', (ev) => {
            const alvo = this._alvo(ev);
            if (!alvo) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.dataTransfer) {
                ev.dataTransfer.dropEffect = this._dragging.type === 'resource' ? 'copy' : 'move';
            }
            this._marcar(alvo.el, alvo.classe);
        });

        this._on(lista, raiz, 'dragleave', (ev) => {
            const el = ev.target.closest ? ev.target.closest('[data-column-key], [data-card-id]') : null;
            if (el && !el.contains(ev.relatedTarget)) {
                el.classList.remove(CLS_COLUMN_TARGET, CLS_CARD_TARGET);
            }
        });

        this._on(lista, raiz, 'drop', (ev) => {
            const alvo = this._alvo(ev);
            if (!alvo) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            const arr = this._dragging;
            this._dragging = null;
            this.clearDragOver();

            if (arr.type === 'card') {
                if (typeof this.options.onCardMove === 'function') {
                    this.options.onCardMove({
                        cardId: arr.id,
                        columnKey: alvo.el.getAttribute('data-column-key'),
                        fromColumnKey: arr.fromColumnKey == null ? null : arr.fromColumnKey
                    });
                }
            } else if (typeof this.options.onResourceDrop === 'function') {
                this.options.onResourceDrop({resourceId: arr.id, cardId: alvo.el.getAttribute('data-card-id')});
            }
        });
    }
}

export default DayBoard;
