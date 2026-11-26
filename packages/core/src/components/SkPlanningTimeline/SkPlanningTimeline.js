/**
 * SkPlanningTimeline.js
 * ----------------------------------------------------------------------------
 * Grid "linhas x colunas de data" com barras arrastaveis - a metade direita de
 * uma tela de planejamento/Gantt. Nao conhece regra de negocio nenhuma
 * (agendamento, OS, ativo): recebe linhas, colunas e barras prontas e desenha.
 *
 *   const timeline = new SkPlanningTimeline({
 *       onSelecionarBarra: (id) => abrir(id),
 *       onClicarCelula: (linhaId, data) => novo(linhaId, data),
 *       onMoverBarra: ({barraId, linhaId, data}) => dd.moverBarra(barraId, linhaId, data)
 *   });
 *   timeline.mount(el);
 *   timeline.render(linhas, colunas, barras, {selecionadoId: 7});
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
 * Cada linha recebe a altura em pixels de quem chama (`linha.alturaPx`),
 * medida do DOM real da arvore. Este componente nao adivinha altura nenhuma -
 * e o que permite casar linha a linha com um SkTree ao lado.
 *
 * ## Expansao lateral do dia
 *
 * Quando duas ou mais barras da MESMA linha caem no mesmo dia exato, aquele
 * dia vira 2+ trilhas de grid lado a lado e cada barra ocupa uma, em vez de
 * uma cobrir a outra. Vale so para barras de um dia (`dtInicio === dtFim`):
 * empacotar intervalos que se cruzam parcialmente e um problema de layout de
 * calendario, bem maior, e nao foi pedido. Por isso todo calculo de
 * `grid-column` passa por `colStart`/`colSlots`, nunca pelo indice do dia.
 *
 * Portado de components/SkPlanningTimeline/ do modulo-manutecao-skms-all-addon,
 * com o algoritmo de slots e o recorte de barra fora da janela preservados.
 * Mudou:
 *   - AMARRA #1: os seis handlers inline que chamavam
 *     `window.SkPlanningTimelineCtrl` viraram delegacao no container +
 *     callbacks em `options`. Note que o markup antigo ainda testava
 *     `window.SkPlanningTimelineCtrl &&` em cada atributo - um `if` repetido
 *     12 vezes dentro de string de HTML, so para a tela nao quebrar enquanto o
 *     controller nao existisse;
 *   - `<ion-icon name="warning">` virou icone inline;
 *   - `render()` buscava o container por `getElementById` a cada chamada;
 *     agora ele e guardado no `mount()`;
 *   - o `__slot`/`__slotTotal` deixou de ser gravado NO OBJETO DA BARRA do
 *     host (mutacao de dado alheio, que sobrevivia entre renders e vazava
 *     para quem passou o array) e passou a viver num mapa interno;
 *   - `escapeHtml` do core, e `escapeAttr` nos atributos - o `linha.id` ia
 *     para dentro de `onclick="...'ID'..."` escapado como HTML, o que nao
 *     protegia aspas.
 */
import './SkPlanningTimeline.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const ALTURA_CABECALHO_PX = 45;
const ALTURA_LINHA_PADRAO_PX = 44;

/** Largura mínima de um dia. Com folga para "Parada"/"OS 1234" num só dia. */
const LARGURA_DIA = 'minmax(84px, 1fr)';

/** @param {string} dtA @param {string} dtB @returns {number} dias inteiros */
export function diffDias(dtA, dtB) {
    const a = new Date(dtA + 'T00:00:00');
    const b = new Date(dtB + 'T00:00:00');
    return Math.round((b - a) / 86400000);
}

/** @param {string} data 'YYYY-MM-DD' @param {number} dias @returns {string} */
export function somarDias(data, dias) {
    const d = new Date(data + 'T00:00:00');
    d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0, 10);
}

/**
 * @typedef {Object} SkTimelineLinha
 * @property {string|number} id mesmo id da linha correspondente na árvore
 * @property {number=} alturaPx medida do DOM da árvore (default 44)
 * @property {boolean=} destacada
 */

/**
 * @typedef {Object} SkTimelineColuna
 * @property {string} data 'YYYY-MM-DD'
 * @property {string=} rotuloTopo ex. 'SEG'
 * @property {string=} rotuloDia ex. '12'
 * @property {boolean=} fimDeSemana
 * @property {boolean=} hoje
 */

/**
 * @typedef {Object} SkTimelineBarra
 * @property {string|number} id
 * @property {string|number} linhaId
 * @property {string} dtInicio 'YYYY-MM-DD'
 * @property {string} dtFim 'YYYY-MM-DD'
 * @property {string=} cor
 * @property {string=} rotulo
 * @property {string|number=} contagem
 * @property {boolean=} temOs desenha como "tíquete" (fundo claro + faixa colorida)
 * @property {boolean=} semOs variante cinza
 * @property {boolean=} aviso mostra o ícone de alerta
 * @property {boolean=} arrastavel default true
 */

/**
 * @typedef {Object} SkPlanningTimelineOptions
 * @property {(barraId: string) => void=} onSelecionarBarra
 * @property {(linhaId: string, data: string) => void=} onClicarCelula
 * @property {(e: {barraId: string, linhaId: string, data: string}) => void=} onMoverBarra
 * @property {string=} tooltipAviso default 'Pendência'
 */

export class SkPlanningTimeline {
    /** @param {SkPlanningTimelineOptions=} options */
    constructor(options) {
        /** @type {SkPlanningTimelineOptions} */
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
     * @param {SkTimelineLinha[]} linhas na MESMA ordem da árvore ao lado
     * @param {SkTimelineColuna[]} colunas
     * @param {SkTimelineBarra[]} barras
     * @param {{selecionadoId?: string|number}=} contexto
     */
    render(linhas, colunas, barras, contexto) {
        this._linhas = linhas || [];
        this._colunas = colunas || [];
        this._barras = barras || [];
        this._contexto = contexto || {};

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
            (barrasPorLinha[b.linhaId] = barrasPorLinha[b.linhaId] || []).push(b);
        });

        // Um dia com N trilhas simplesmente repete o token N vezes: aquele dia
        // fica N vezes mais largo, os outros continuam do tamanho normal.
        const templateColunas = this._colunas
            .map((c, idx) => new Array(colSlots[idx]).fill(LARGURA_DIA).join(' '))
            .join(' ');

        const templateLinhas = [ALTURA_CABECALHO_PX + 'px']
            .concat(this._linhas.map((l) => (l.alturaPx || ALTURA_LINHA_PADRAO_PX) + 'px'))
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

        container.innerHTML = '<div class="sk-timeline-grid" style="grid-template-columns:'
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
            if (b.dtInicio !== b.dtFim) {
                return;   // barra de vários dias nunca entra na expansão
            }
            const idx = this._colunas.findIndex((c) => c.data === b.dtInicio);
            if (idx === -1) {
                return;
            }
            const chave = b.linhaId + '|' + idx;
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
        const classes = 'sk-timeline-cabecalho-col'
            + (c.fimDeSemana ? ' sk-timeline-fimdesemana' : '')
            + (c.hoje ? ' sk-timeline-hoje' : '');
        return '<div class="' + classes + '" style="grid-row:1;grid-column:'
            + (colStart[idx] + 1) + ' / ' + (colStart[idx] + 1 + colSlots[idx]) + '">'
            + '<span class="sk-timeline-cabecalho-dia">' + escapeHtml(c.rotuloTopo || '') + '</span>'
            + '<span class="sk-timeline-cabecalho-data">' + escapeHtml(c.rotuloDia || '') + '</span>'
            + '</div>';
    }

    _htmlCelula(linha, c, idx, gridRow, colStart, colSlots) {
        // A célula ocupa a largura CHEIA do dia mesmo num dia expandido por
        // outra linha: o alvo de clique/drop representa o dia inteiro.
        const classes = 'sk-timeline-celula'
            + (c.fimDeSemana ? ' sk-timeline-fimdesemana' : '')
            + (c.hoje ? ' sk-timeline-hoje' : '')
            + (linha.destacada ? ' sk-timeline-celula--destacada' : '');

        return '<div class="' + classes + '" style="grid-row:' + gridRow + ';grid-column:'
            + (colStart[idx] + 1) + ' / ' + (colStart[idx] + 1 + colSlots[idx]) + '" '
            + 'data-celula-linha="' + escapeAttr(linha.id) + '" '
            + 'data-celula-data="' + escapeAttr(c.data) + '"></div>';
    }

    _htmlBarra(barra, gridRow, colStart, colSlots) {
        const colunas = this._colunas;
        let idxInicio = colunas.findIndex((c) => c.data === barra.dtInicio);
        let idxFim = colunas.findIndex((c) => c.data === barra.dtFim);

        // Barra parcialmente fora da janela visível é RECORTADA na borda, não
        // escondida: some-la faria o usuário achar que não há nada ali.
        if (idxInicio === -1) {
            idxInicio = diffDias(colunas[0].data, barra.dtInicio) < 0 ? 0 : colunas.length - 1;
        }
        if (idxFim === -1) {
            idxFim = diffDias(colunas[0].data, barra.dtFim) < 0 ? 0 : colunas.length - 1;
        }
        if (idxFim < idxInicio) {
            return '';
        }

        let colunaInicio = colStart[idxInicio] + 1;
        let colunaFim = colStart[idxFim] + 1 + colSlots[idxFim];

        const slot = this._slots[barra.id];
        if (slot && slot.total >= 2) {
            colunaInicio = colStart[idxInicio] + 1 + slot.slot;
            colunaFim = colunaInicio + 1;
        }

        const selecionada = this._contexto.selecionadoId != null
            && String(this._contexto.selecionadoId) === String(barra.id);
        const arrastavel = barra.arrastavel !== false;
        const rotulo = barra.rotulo || '';

        // A cor é sempre publicada em --barra-cor: as duas variantes leem a
        // mesma variável, só muda ONDE ela aparece (fundo x faixa lateral).
        let estilo = 'grid-row:' + gridRow + ';grid-column:' + colunaInicio + ' / ' + colunaFim
            + ';--sk-barra-cor:' + escapeAttr(barra.cor || '#64748b');
        if (!barra.temOs && barra.cor) {
            estilo += ';background:' + escapeAttr(barra.cor);
        }

        const classes = 'sk-timeline-barra'
            + (barra.semOs ? ' sk-timeline-barra--sem-os' : '')
            + (barra.temOs ? ' sk-timeline-barra--com-os' : '')
            + (selecionada ? ' sk-timeline-barra--selecionada' : '');

        return '<div class="' + classes + '" style="' + estilo + '" '
            + 'data-barra="' + escapeAttr(barra.id) + '" '
            + 'data-sk-tooltip="' + escapeAttr(rotulo) + '"'
            + (arrastavel ? ' draggable="true"' : '') + '>'
            + '<span class="sk-timeline-barra-rotulo">' + escapeHtml(rotulo) + '</span>'
            // Contagem 0 NAO renderiza - um circulo com "0" e ruido visual
            // numa barra estreita. Comportamento da origem, preservado.
            + (barra.contagem
                ? '<span class="sk-timeline-barra-contagem">' + escapeHtml(barra.contagem) + '</span>'
                : '')
            + (barra.aviso
                ? '<span class="sk-timeline-barra-aviso" data-sk-tooltip="'
                    + escapeAttr(this.options.tooltipAviso || 'Pendência') + '">'
                    + icone('alert-triangle') + '</span>'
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
            const barra = ev.target.closest('[data-barra]');
            if (barra) {
                ev.stopPropagation();
                if (typeof this.options.onSelecionarBarra === 'function') {
                    this.options.onSelecionarBarra(barra.getAttribute('data-barra'));
                }
                return;
            }
            const celula = ev.target.closest('[data-celula-linha]');
            if (celula && typeof this.options.onClicarCelula === 'function') {
                this.options.onClicarCelula(
                    celula.getAttribute('data-celula-linha'),
                    celula.getAttribute('data-celula-data')
                );
            }
        });

        this._on(containerEl, 'dragstart', (ev) => {
            const barra = ev.target.closest('[data-barra]');
            if (!barra) {
                return;
            }
            ev.stopPropagation();
            ev.dataTransfer.setData('text/plain', barra.getAttribute('data-barra'));
            ev.dataTransfer.effectAllowed = 'move';
            barra.classList.add('sk-timeline-barra--arrastando');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const barra = ev.target.closest('[data-barra]');
            if (barra) {
                barra.classList.remove('sk-timeline-barra--arrastando');
            }
            this.limparDragOver();
        });

        this._on(containerEl, 'dragover', (ev) => {
            const celula = ev.target.closest('[data-celula-linha]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            ev.dataTransfer.dropEffect = 'move';
            this.limparDragOver();
            celula.classList.add('sk-timeline-celula--alvo');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const celula = ev.target.closest('[data-celula-linha]');
            if (celula) {
                celula.classList.remove('sk-timeline-celula--alvo');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const celula = ev.target.closest('[data-celula-linha]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            this.limparDragOver();

            const barraId = ev.dataTransfer.getData('text/plain');
            if (!barraId || typeof this.options.onMoverBarra !== 'function') {
                return;
            }
            this.options.onMoverBarra({
                barraId,
                linhaId: celula.getAttribute('data-celula-linha'),
                data: celula.getAttribute('data-celula-data')
            });
        });
    }

    limparDragOver() {
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.sk-timeline-celula--alvo')
            .forEach((el) => el.classList.remove('sk-timeline-celula--alvo'));
    }

    _soltarListeners() {
        this._listeners.forEach(({el, tipo, fn}) => el.removeEventListener(tipo, fn));
        this._listeners = [];
    }

    destruir() {
        this._soltarListeners();
        this._container = null;
    }
}

export default SkPlanningTimeline;
