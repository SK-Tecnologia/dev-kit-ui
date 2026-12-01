/**
 * planning-timeline.js
 * ----------------------------------------------------------------------------
 * Grid "linhas x colunas de data" com barras arrastaveis - a metade direita de
 * uma tela de planejamento/Gantt. Nao conhece regra de negocio nenhuma
 * (agendamento, OS, ativo): recebe linhas, colunas e barras prontas e desenha.
 *
 *   const timeline = new PlanningTimeline({
 *       onBarSelect: (id) => abrir(id),
 *       onCellClick: (rowId, date) => novo(rowId, date),
 *       onBarMove: ({barId, rowId, date}) => dd.moveBar(barId, rowId, date)
 *   });
 *   timeline.mount(el);
 *   timeline.render(rows, columns, bars, {selectedId: 7});
 *
 * ## Um único CSS Grid
 *
 * Cabecalho e TODAS as linhas sao filhos do MESMO grid, com
 * `grid-template-columns` e `grid-template-rows` explicitos. A versao anterior
 * desenhava cada linha como um `<div display:grid>` separado, cada um com o
 * proprio template - e nada garantia que a coluna N de uma linha ficasse do
 * mesmo tamanho da coluna N de outra, porque cada grid resolve
 * `minmax(84px, 1fr)` de forma independente. Um rotulo como "Parada" dentro de
 * uma barra de um dia so empurrava a coluna daquela linha, desalinhando a
 * grade inteira na vertical. Agora as colunas sao resolvidas UMA vez: o
 * alinhamento vem da estrutura, nao de coincidencia.
 *
 * ## Alinhamento com a arvore ao lado
 *
 * Cada linha recebe a altura em pixels de quem chama (`row.heightPx`),
 * medida do DOM real da arvore. Este componente nao adivinha altura nenhuma -
 * e o que permite casar linha a linha com um Tree ao lado.
 *
 * ## Expansao lateral do dia
 *
 * Quando duas ou mais barras da MESMA linha caem no mesmo dia exato, aquele
 * dia vira 2+ trilhas de grid lado a lado e cada barra ocupa uma, em vez de
 * uma cobrir a outra. Vale so para barras de um dia (`start === end`):
 * empacotar intervalos que se cruzam parcialmente e um problema de layout de
 * calendario, bem maior, e nao foi pedido. Por isso todo calculo de
 * `grid-column` passa por `colStart`/`colSlots`, nunca pelo indice do dia.
 *
 * Portado de components/SkPlanningTimeline/ do modulo-manutecao-skms-all-addon,
 * com o algoritmo de slots e o recorte de barra fora da janela preservados.
 * Mudou:
 *   - AMARRA #1: os seis handlers inline que chamavam
 *     `window.PlanningTimelineCtrl` viraram delegacao no container +
 *     callbacks em `options`. Note que o markup antigo ainda testava
 *     `window.PlanningTimelineCtrl &&` em cada atributo - um `if` repetido
 *     12 vezes dentro de string de HTML, so para a tela nao quebrar enquanto o
 *     controller nao existisse;
 *   - `<ion-icon name="warning">` virou iconSvg inline;
 *   - `render()` buscava o container por `getElementById` a cada chamada;
 *     agora ele e guardado no `mount()`;
 *   - o `__slot`/`__slotTotal` deixou de ser gravado NO OBJETO DA BARRA do
 *     host (mutacao de dado alheio, que sobrevivia entre renders e vazava
 *     para quem passou o array) e passou a viver num mapa interno;
 *   - `escapeHtml` do core, e `escapeAttr` nos atributos - o `linha.id` ia
 *     para dentro de `onclick="...'ID'..."` escapado como HTML, o que nao
 *     protegia aspas;
 *   - API em ingles e sem vocabulario de OS: `temOs`/`semOs` viraram
 *     `variant: 'outline' | 'muted'` (o default e `'solid'`).
 */
import './planning-timeline.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const ALTURA_CABECALHO_PX = 45;
const ALTURA_LINHA_PADRAO_PX = 44;

/** Largura mínima de um dia. Com folga para "Parada"/"OS 1234" num só dia. */
const LARGURA_DIA = 'minmax(84px, 1fr)';

/**
 * 'YYYY-MM-DD' -> milissegundos da meia-noite UTC daquele dia. Aritmetica de
 * data pura: nada de meia-noite LOCAL + `toISOString()` (UTC), que em fusos a
 * leste de UTC devolvia o dia anterior.
 * @param {string} date
 * @returns {number}
 */
function utcDoDia(date) {
    const partes = String(date).slice(0, 10).split('-').map(Number);
    return Date.UTC(partes[0], partes[1] - 1, partes[2]);
}

/** @param {string} dateA @param {string} dateB @returns {number} dias inteiros de A ate B */
export function diffDays(dateA, dateB) {
    return Math.round((utcDoDia(dateB) - utcDoDia(dateA)) / 86400000);
}

/** @param {string} date 'YYYY-MM-DD' @param {number} days @returns {string} 'YYYY-MM-DD' */
export function addDays(date, days) {
    return new Date(utcDoDia(date) + days * 86400000).toISOString().slice(0, 10);
}

/**
 * @typedef {Object} TimelineRow
 * @property {string|number} id mesmo id da linha correspondente na árvore
 * @property {number=} heightPx medida do DOM da árvore (default 44)
 * @property {boolean=} highlighted
 */

/**
 * @typedef {Object} TimelineColumn
 * @property {string} date 'YYYY-MM-DD'
 * @property {string=} topLabel ex. 'SEG'
 * @property {string=} dayLabel ex. '12'
 * @property {boolean=} weekend
 * @property {boolean=} today
 */

/**
 * @typedef {Object} TimelineBar
 * @property {string|number} id
 * @property {string|number} rowId
 * @property {string} start 'YYYY-MM-DD'
 * @property {string} end 'YYYY-MM-DD'
 * @property {string=} color
 * @property {string=} label
 * @property {string|number=} count
 * @property {'solid'|'outline'|'muted'=} variant default 'solid' (fundo na
 *   cor); 'outline' = "tíquete" (fundo claro + faixa e texto na cor);
 *   'muted' = fundo claro + faixa na cor, texto neutro
 * @property {boolean=} warning mostra o ícone de alerta
 * @property {boolean=} draggable default true
 */

/**
 * @typedef {Object} PlanningTimelineOptions
 * @property {(barId: string) => void=} onBarSelect
 * @property {(rowId: string, date: string) => void=} onCellClick
 * @property {(e: {barId: string, rowId: string, date: string}) => void=} onBarMove
 * @property {string=} warningTooltip default 'Pendência'
 */

export class PlanningTimeline {
    /** @param {PlanningTimelineOptions=} options */
    constructor(options) {
        /** @type {PlanningTimelineOptions} */
        this.options = options || {};
        this._container = null;
        this._linhas = [];
        this._colunas = [];
        this._barras = [];
        this._contexto = {};
        /** Slot de cada barra no dia expandido — por id, não no objeto do host. */
        this._slots = {};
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
        this.render(this._linhas, this._colunas, this._barras, this._contexto);
    }

    /**
     * @param {TimelineRow[]} rows na MESMA ordem da árvore ao lado
     * @param {TimelineColumn[]} columns
     * @param {TimelineBar[]} bars
     * @param {{selectedId?: string|number}=} context
     */
    render(rows, columns, bars, context) {
        this._linhas = rows || [];
        this._colunas = columns || [];
        this._barras = bars || [];
        this._contexto = context || {};

        const container = this._container;
        if (!container) {
            return;
        }
        if (!this._colunas.length) {
            container.innerHTML = '';
            return;
        }

        const {colStart, colSlots} = this._calcularSlots();

        const barrasPorLinha = {};
        this._barras.forEach((b) => {
            (barrasPorLinha[b.rowId] = barrasPorLinha[b.rowId] || []).push(b);
        });

        // Um dia com N trilhas simplesmente repete o token N vezes: aquele dia
        // fica N vezes mais largo, os outros continuam do tamanho normal.
        const templateColunas = this._colunas
            .map((c, idx) => new Array(colSlots[idx]).fill(LARGURA_DIA).join(' '))
            .join(' ');

        const templateLinhas = [ALTURA_CABECALHO_PX + 'px']
            .concat(this._linhas.map((l) => (l.heightPx || ALTURA_LINHA_PADRAO_PX) + 'px'))
            .join(' ');

        let html = this._colunas
            .map((c, idx) => this._htmlCabecalho(c, idx, colStart, colSlots))
            .join('');

        this._linhas.forEach((linha, rIdx) => {
            const gridRow = rIdx + 2;   // a linha 1 do grid é o cabeçalho
            html += this._colunas
                .map((c, cIdx) => this._htmlCelula(linha, c, cIdx, gridRow, colStart, colSlots))
                .join('');
            html += (barrasPorLinha[linha.id] || [])
                .map((b) => this._htmlBarra(b, gridRow, colStart, colSlots))
                .join('');
        });

        container.innerHTML = '<div class="dk-planning-timeline-grid" style="grid-template-columns:'
            + templateColunas + ';grid-template-rows:' + templateLinhas + '">' + html + '</div>';
    }

    /**
     * Quantas trilhas cada dia precisa e onde cada uma começa.
     * @returns {{colStart: number[], colSlots: number[]}}
     */
    _calcularSlots() {
        const colSlots = this._colunas.map(() => 1);
        this._slots = {};

        const grupos = {};
        this._barras.forEach((b) => {
            if (b.start !== b.end) {
                return;   // barra de vários dias nunca entra na expansão
            }
            const idx = this._colunas.findIndex((c) => c.date === b.start);
            if (idx === -1) {
                return;
            }
            const chave = b.rowId + '|' + idx;
            (grupos[chave] = grupos[chave] || []).push(b);
        });

        Object.keys(grupos).forEach((chave) => {
            const grupo = grupos[chave];
            if (grupo.length < 2) {
                return;
            }
            const idx = Number(chave.split('|')[1]);
            colSlots[idx] = Math.max(colSlots[idx], grupo.length);

            // Ordem estável por id: sem isso, duas renderizações seguidas
            // podiam trocar as barras de trilha.
            grupo.sort((a, b) => (String(a.id) < String(b.id) ? -1 : (String(a.id) > String(b.id) ? 1 : 0)));
            grupo.forEach((b, slot) => {
                this._slots[b.id] = {slot, total: grupo.length};
            });
        });

        const colStart = [];
        let acumulado = 0;
        this._colunas.forEach((c, idx) => {
            colStart[idx] = acumulado;
            acumulado += colSlots[idx];
        });

        return {colStart, colSlots};
    }

    _htmlCabecalho(c, idx, colStart, colSlots) {
        const classes = 'dk-planning-timeline-header-col'
            + (c.weekend ? ' dk-planning-timeline-weekend' : '')
            + (c.today ? ' dk-planning-timeline-today' : '');
        return '<div class="' + classes + '" style="grid-row:1;grid-column:'
            + (colStart[idx] + 1) + ' / ' + (colStart[idx] + 1 + colSlots[idx]) + '">'
            + '<span class="dk-planning-timeline-header-day">' + escapeHtml(c.topLabel || '') + '</span>'
            + '<span class="dk-planning-timeline-header-date">' + escapeHtml(c.dayLabel || '') + '</span>'
            + '</div>';
    }

    _htmlCelula(linha, c, idx, gridRow, colStart, colSlots) {
        // A célula ocupa a largura CHEIA do dia mesmo num dia expandido por
        // outra linha: o alvo de clique/drop representa o dia inteiro.
        const classes = 'dk-planning-timeline-cell'
            + (c.weekend ? ' dk-planning-timeline-weekend' : '')
            + (c.today ? ' dk-planning-timeline-today' : '')
            + (linha.highlighted ? ' dk-planning-timeline-cell--highlighted' : '');

        return '<div class="' + classes + '" style="grid-row:' + gridRow + ';grid-column:'
            + (colStart[idx] + 1) + ' / ' + (colStart[idx] + 1 + colSlots[idx]) + '" '
            + 'data-row-id="' + escapeAttr(linha.id) + '" '
            + 'data-date="' + escapeAttr(c.date) + '"></div>';
    }

    _htmlBarra(barra, gridRow, colStart, colSlots) {
        const colunas = this._colunas;
        // Barra parcialmente fora da janela visível é RECORTADA na borda, não
        // escondida: some-la faria o usuário achar que não há nada ali. O
        // início ancora na primeira coluna >= start e o fim na última <= end
        // — o que também cobre colunas que pulam datas (sem fim de semana,
        // por exemplo). Sem interseção com nenhuma coluna, a barra é omitida.
        // (As colunas vêm em ordem crescente de data.)
        let idxInicio = -1;
        let idxFim = -1;
        colunas.forEach((c, idx) => {
            if (idxInicio === -1 && diffDays(barra.start, c.date) >= 0) {
                idxInicio = idx;
            }
            if (diffDays(c.date, barra.end) >= 0) {
                idxFim = idx;
            }
        });
        if (idxInicio === -1 || idxFim === -1 || idxFim < idxInicio) {
            return '';
        }

        let colunaInicio = colStart[idxInicio] + 1;
        let colunaFim = colStart[idxFim] + 1 + colSlots[idxFim];

        const slot = this._slots[barra.id];
        if (slot && slot.total >= 2) {
            colunaInicio = colStart[idxInicio] + 1 + slot.slot;
            colunaFim = colunaInicio + 1;
        }

        const selecionada = this._contexto.selectedId != null
            && String(this._contexto.selectedId) === String(barra.id);
        const arrastavel = barra.draggable !== false;
        const rotulo = barra.label == null ? '' : String(barra.label);
        const variant = barra.variant === 'outline' || barra.variant === 'muted' ? barra.variant : 'solid';

        // A cor é sempre publicada em --...-bar-color: as variantes leem a
        // mesma variável, só muda ONDE ela aparece (fundo x faixa lateral).
        let estilo = 'grid-row:' + gridRow + ';grid-column:' + colunaInicio + ' / ' + colunaFim
            + ';--dk-planning-timeline-bar-color:' + escapeAttr(barra.color || '#64748b');
        if (variant !== 'outline' && barra.color) {
            estilo += ';background:' + escapeAttr(barra.color);
        }

        const classes = 'dk-planning-timeline-bar'
            + (variant !== 'solid' ? ' dk-planning-timeline-bar--' + variant : '')
            + (selecionada ? ' dk-planning-timeline-bar--selected' : '');

        return '<div class="' + classes + '" style="' + estilo + '" '
            + 'data-bar-id="' + escapeAttr(barra.id) + '" '
            + 'data-dk-tooltip="' + escapeAttr(rotulo) + '"'
            + (arrastavel ? ' draggable="true"' : '') + '>'
            + '<span class="dk-planning-timeline-bar-label">' + escapeHtml(rotulo) + '</span>'
            // Contagem 0 NAO renderiza - um circulo com "0" e ruido visual
            // numa barra estreita. Comportamento da origem, preservado.
            + (barra.count
                ? '<span class="dk-planning-timeline-bar-count">' + escapeHtml(barra.count) + '</span>'
                : '')
            + (barra.warning
                ? '<span class="dk-planning-timeline-bar-warning" data-dk-tooltip="'
                    + escapeAttr(this.options.warningTooltip || 'Pendência') + '">'
                    + iconSvg('alert-triangle') + '</span>'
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
            const barra = ev.target.closest('[data-bar-id]');
            if (barra) {
                ev.stopPropagation();
                if (typeof this.options.onBarSelect === 'function') {
                    this.options.onBarSelect(barra.getAttribute('data-bar-id'));
                }
                return;
            }
            const celula = ev.target.closest('[data-row-id]');
            if (celula && typeof this.options.onCellClick === 'function') {
                this.options.onCellClick(
                    celula.getAttribute('data-row-id'),
                    celula.getAttribute('data-date')
                );
            }
        });

        this._on(containerEl, 'dragstart', (ev) => {
            const barra = ev.target.closest('[data-bar-id]');
            if (!barra) {
                return;
            }
            ev.stopPropagation();
            ev.dataTransfer.setData('text/plain', barra.getAttribute('data-bar-id'));
            ev.dataTransfer.effectAllowed = 'move';
            barra.classList.add('dk-planning-timeline-bar--dragging');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const barra = ev.target.closest('[data-bar-id]');
            if (barra) {
                barra.classList.remove('dk-planning-timeline-bar--dragging');
            }
            this.clearDragOver();
        });

        this._on(containerEl, 'dragover', (ev) => {
            const celula = ev.target.closest('[data-row-id]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            ev.dataTransfer.dropEffect = 'move';
            this.clearDragOver();
            celula.classList.add('dk-planning-timeline-cell--drop-target');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const celula = ev.target.closest('[data-row-id]');
            if (celula) {
                celula.classList.remove('dk-planning-timeline-cell--drop-target');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const celula = ev.target.closest('[data-row-id]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            this.clearDragOver();

            const barId = ev.dataTransfer.getData('text/plain');
            if (!barId || typeof this.options.onBarMove !== 'function') {
                return;
            }
            this.options.onBarMove({
                barId,
                rowId: celula.getAttribute('data-row-id'),
                date: celula.getAttribute('data-date')
            });
        });
    }

    clearDragOver() {
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.dk-planning-timeline-cell--drop-target')
            .forEach((el) => el.classList.remove('dk-planning-timeline-cell--drop-target'));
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

export default PlanningTimeline;
