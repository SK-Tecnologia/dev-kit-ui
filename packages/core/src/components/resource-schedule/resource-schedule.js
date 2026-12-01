/**
 * resource-schedule.js
 * ----------------------------------------------------------------------------
 * Grid "linhas x colunas" com N cartoes empilhaveis por celula. A diferenca
 * para o PlanningTimeline e o modelo de ocupacao: la, UMA barra por
 * intervalo de datas; aqui, VARIOS cartoes soltos na mesma celula - varias
 * ordens no mesmo tecnico no mesmo dia, por exemplo.
 *
 *   const agenda = new ResourceSchedule({
 *       onCardSelect: (id) => abrir(id),
 *       onCardMove: ({cardId, rowId, columnKey}) => dd.moveCard(cardId, rowId, columnKey)
 *   });
 *   agenda.mount(el);
 *   agenda.render(rows, columns, cards, {capacityByCell});
 *
 * Nao conhece regra de negocio nenhuma (tecnico, ordem, habilidade): recebe
 * linhas, colunas e cartoes prontos e desenha.
 *
 * A primeira coluna normalmente e um balde de pendentes (`backlog: true`), e
 * uma linha pode ser so ORIGEM de arrasto, nunca destino (`dropDisabled`) -
 * e assim que a pseudo-linha "sem responsavel" funciona.
 *
 * Portado de components/SkAgendaTecnicos/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #1: os handlers inline que chamavam `window.ResourceScheduleCtrl`
 *     viraram delegacao + callbacks;
 *   - `<ion-icon>` -> iconSvg inline;
 *   - `render()` resolvia o container por `getElementById` a cada chamada;
 *   - `tagCor` e `statusCor` continuam inline (sao cor de DADO, vinda do
 *     registro, nao do tema), mas agora passam por `escapeAttr` - iam
 *     escapadas como HTML dentro de `style="background:..."`, o que nao
 *     protegia aspas;
 *   - `contexto.selecionadoId` era lido mas nunca documentado no JSDoc da
 *     origem; agora esta no typedef (`selectedId`);
 *   - API em ingles e sem vocabulario de OS/tecnico: `linha2` -> `subtitle`,
 *     `atrasada` -> `overdue`, badge `faltante` -> `variant: 'danger'`.
 */
import './resource-schedule.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const LARGURA_ROTULO = 'minmax(200px, 240px)';
const LARGURA_BACKLOG = 'minmax(190px, 230px)';
const LARGURA_DIA = 'minmax(120px, 1fr)';

/** Variantes de badge do cartão com CSS próprio. */
const BADGE_VARIANTS = ['danger', 'warning', 'neutral'];

/**
 * @typedef {Object} ScheduleRow
 * @property {string|number} id
 * @property {string=} title
 * @property {string=} subtitle
 * @property {string[]=} badges
 * @property {boolean=} dropDisabled só origem de arrasto, nunca destino
 */

/**
 * @typedef {Object} ScheduleColumn
 * @property {string} key
 * @property {string=} topLabel
 * @property {string=} dayLabel
 * @property {boolean=} backlog coluna-balde, mais larga e sem capacidade
 * @property {boolean=} weekend
 * @property {boolean=} today
 */

/**
 * @typedef {Object} ScheduleCard
 * @property {string|number} id
 * @property {string|number} rowId
 * @property {string} columnKey
 * @property {string=} tag etiqueta curta à esquerda do título
 * @property {string=} tagColor cor do DADO (vem do registro, não do tema)
 * @property {string=} title
 * @property {string=} subtitle
 * @property {Array<{text: string, variant?: 'danger'|'warning'|'neutral'}>=} badges
 * @property {boolean=} overdue mostra o alerta de atraso
 * @property {string=} overdueText default 'Atrasada'
 * @property {string=} statusText
 * @property {string=} statusColor
 * @property {boolean=} draggable default true
 */

/**
 * @typedef {Object} ResourceScheduleOptions
 * @property {(cardId: string) => void=} onCardSelect
 * @property {(e: {cardId: string, rowId: string, columnKey: string}) => void=} onCardMove
 * @property {(rowId: string, columnKey: string) => void=} onCellClick
 */

export class ResourceSchedule {
    /** @param {ResourceScheduleOptions=} options */
    constructor(options) {
        /** @type {ResourceScheduleOptions} */
        this.options = options || {};
        this._container = null;
        this._linhas = [];
        this._colunas = [];
        this._cartoes = [];
        this._contexto = {};
        this._listeners = [];
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this._soltarListeners();
            this._container = containerEl;
            this._wireDelegacao(containerEl);
        }
        this.render(this._linhas, this._colunas, this._cartoes, this._contexto);
    }

    /**
     * @param {ScheduleRow[]} rows
     * @param {ScheduleColumn[]} columns
     * @param {ScheduleCard[]} cards
     * @param {{capacityByCell?: Object<string, string>, selectedId?: string|number}=} context
     */
    render(rows, columns, cards, context) {
        this._linhas = rows || [];
        this._colunas = columns || [];
        this._cartoes = cards || [];
        this._contexto = context || {};

        const container = this._container;
        if (!container) {
            return;
        }
        if (!this._colunas.length) {
            container.innerHTML = '';
            return;
        }

        // A chave da célula é "rowId::columnKey" — a mesma usada por
        // capacityByCell, para o host montar o mapa sem adivinhar.
        const porCelula = {};
        this._cartoes.forEach((c) => {
            const chave = c.rowId + '::' + c.columnKey;
            (porCelula[chave] = porCelula[chave] || []).push(c);
        });

        const template = LARGURA_ROTULO + ' '
            + this._colunas.map((c) => (c.backlog ? LARGURA_BACKLOG : LARGURA_DIA)).join(' ');

        const cabecalho = '<div class="dk-resource-schedule-header" style="grid-template-columns:' + template + '">'
            + '<div class="dk-resource-schedule-header-col dk-resource-schedule-label-col"></div>'
            + this._colunas.map((c) => {
                const classes = 'dk-resource-schedule-header-col'
                    + (c.backlog ? ' dk-resource-schedule-backlog' : '')
                    + (c.weekend ? ' dk-resource-schedule-weekend' : '')
                    + (c.today ? ' dk-resource-schedule-today' : '');
                return '<div class="' + classes + '">'
                    + '<span class="dk-resource-schedule-header-day">' + escapeHtml(c.topLabel || '') + '</span>'
                    + '<span class="dk-resource-schedule-header-date">' + escapeHtml(c.dayLabel || '') + '</span>'
                    + '</div>';
            }).join('')
            + '</div>';

        const corpo = this._linhas.map((l) => this._htmlLinha(l, porCelula, template)).join('');

        container.innerHTML = cabecalho + '<div class="dk-resource-schedule-body">' + corpo + '</div>';
    }

    _htmlLinha(linha, porCelula, template) {
        const idAttr = escapeAttr(linha.id);

        let html = '<div class="dk-resource-schedule-row'
            + (linha.dropDisabled ? ' dk-resource-schedule-row--drop-disabled' : '') + '" '
            + 'style="grid-template-columns:' + template + '" data-row-id="' + idAttr + '">';

        html += '<div class="dk-resource-schedule-label-col">'
            + '<div class="dk-resource-schedule-label-title">' + escapeHtml(linha.title || '') + '</div>'
            + (linha.subtitle
                ? '<div class="dk-resource-schedule-label-subtitle">' + escapeHtml(linha.subtitle) + '</div>'
                : '')
            + ((linha.badges || []).length
                ? '<div class="dk-resource-schedule-label-badges">'
                    + linha.badges.map((b) => '<span class="dk-resource-schedule-badge">' + escapeHtml(b) + '</span>').join('')
                    + '</div>'
                : '')
            + '</div>';

        html += this._colunas.map((c) => {
            const chave = linha.id + '::' + c.key;
            const cartoes = porCelula[chave] || [];
            // Backlog não tem capacidade: é um balde, não um dia de agenda.
            const capacidade = (!c.backlog && this._contexto.capacityByCell)
                ? this._contexto.capacityByCell[chave]
                : null;

            const classes = 'dk-resource-schedule-cell'
                + (c.backlog ? ' dk-resource-schedule-backlog' : '')
                + (c.weekend ? ' dk-resource-schedule-weekend' : '');

            return '<div class="' + classes + '"'
                + (linha.dropDisabled
                    ? ''
                    : ' data-cell-row="' + escapeAttr(linha.id) + '"'
                        + ' data-cell-column="' + escapeAttr(c.key) + '"')
                + '>'
                + (capacidade
                    ? '<span class="dk-resource-schedule-capacity">' + escapeHtml(capacidade) + '</span>'
                    : '')
                + cartoes.map((cartao) => this._htmlCartao(cartao)).join('')
                + '</div>';
        }).join('');

        return html + '</div>';
    }

    _htmlCartao(cartao) {
        const selecionado = this._contexto.selectedId != null
            && String(this._contexto.selectedId) === String(cartao.id);
        const arrastavel = cartao.draggable !== false;

        const badges = (cartao.badges || []).map((b) => {
            const variant = BADGE_VARIANTS.indexOf(b.variant) >= 0 ? b.variant : 'neutral';
            return '<span class="dk-resource-schedule-badge'
                + (variant !== 'neutral' ? ' dk-resource-schedule-badge--' + variant : '') + '">'
                + escapeHtml(b.text) + '</span>';
        }).join('');

        return '<div class="dk-resource-schedule-card'
            + (selecionado ? ' dk-resource-schedule-card--selected' : '') + '" '
            + 'data-card-id="' + escapeAttr(cartao.id) + '"'
            + (arrastavel ? ' draggable="true"' : '') + '>'
            + '<div class="dk-resource-schedule-card-top">'
                + (cartao.tag
                    ? '<span class="dk-resource-schedule-card-tag" style="background:'
                        + escapeAttr(cartao.tagColor || '#94a3b8') + '">'
                        + escapeHtml(cartao.tag) + '</span>'
                    : '')
                + '<span class="dk-resource-schedule-card-title">' + escapeHtml(cartao.title || '') + '</span>'
            + '</div>'
            + (cartao.subtitle
                ? '<div class="dk-resource-schedule-card-subtitle">' + escapeHtml(cartao.subtitle) + '</div>'
                : '')
            + (badges ? '<div class="dk-resource-schedule-card-badges">' + badges + '</div>' : '')
            + (cartao.overdue
                ? '<div class="dk-resource-schedule-card-overdue">' + iconSvg('alert-circle')
                    + '<span>' + escapeHtml(cartao.overdueText || 'Atrasada') + '</span></div>'
                : '')
            + (cartao.statusText
                ? '<div class="dk-resource-schedule-card-status">'
                    + '<span class="dk-resource-schedule-status-dot" style="background:'
                        + escapeAttr(cartao.statusColor || '#94a3b8') + '"></span>'
                    + escapeHtml(cartao.statusText) + '</div>'
                : '')
            + '</div>';
    }

    /* --------------------------------------------------------------- eventos */

    _on(el, tipo, fn) {
        el.addEventListener(tipo, fn);
        this._listeners.push({el, tipo, fn});
    }

    _wireDelegacao(containerEl) {
        this._on(containerEl, 'click', (ev) => {
            const cartao = ev.target.closest('[data-card-id]');
            if (cartao) {
                ev.stopPropagation();
                if (typeof this.options.onCardSelect === 'function') {
                    this.options.onCardSelect(cartao.getAttribute('data-card-id'));
                }
                return;
            }
            const celula = ev.target.closest('[data-cell-row]');
            if (celula && typeof this.options.onCellClick === 'function') {
                this.options.onCellClick(
                    celula.getAttribute('data-cell-row'),
                    celula.getAttribute('data-cell-column')
                );
            }
        });

        this._on(containerEl, 'dragstart', (ev) => {
            const cartao = ev.target.closest('[data-card-id]');
            if (!cartao) {
                return;
            }
            ev.stopPropagation();
            ev.dataTransfer.setData('text/plain', cartao.getAttribute('data-card-id'));
            ev.dataTransfer.effectAllowed = 'move';
            cartao.classList.add('dk-resource-schedule-card--dragging');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const cartao = ev.target.closest('[data-card-id]');
            if (cartao) {
                cartao.classList.remove('dk-resource-schedule-card--dragging');
            }
            this.clearDragOver();
        });

        this._on(containerEl, 'dragover', (ev) => {
            // Célula de linha `dropDisabled` não tem os data-*, então nunca
            // casa aqui: ela é só origem de arrasto.
            const celula = ev.target.closest('[data-cell-row]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            ev.dataTransfer.dropEffect = 'move';
            this.clearDragOver();
            celula.classList.add('dk-resource-schedule-cell--drop-target');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const celula = ev.target.closest('[data-cell-row]');
            if (celula) {
                celula.classList.remove('dk-resource-schedule-cell--drop-target');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const celula = ev.target.closest('[data-cell-row]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            this.clearDragOver();

            const cardId = ev.dataTransfer.getData('text/plain');
            if (!cardId || typeof this.options.onCardMove !== 'function') {
                return;
            }
            this.options.onCardMove({
                cardId,
                rowId: celula.getAttribute('data-cell-row'),
                columnKey: celula.getAttribute('data-cell-column')
            });
        });
    }

    clearDragOver() {
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.dk-resource-schedule-cell--drop-target')
            .forEach((el) => el.classList.remove('dk-resource-schedule-cell--drop-target'));
    }

    _soltarListeners() {
        this._listeners.forEach(({el, tipo, fn}) => el.removeEventListener(tipo, fn));
        this._listeners = [];
    }

    destroy() {
        this._soltarListeners();
        this._container = null;
    }
}

export default ResourceSchedule;
