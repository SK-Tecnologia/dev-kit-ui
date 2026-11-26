/**
 * SkAgendaTecnicos.js
 * ----------------------------------------------------------------------------
 * Grid "linhas x colunas" com N cartoes empilhaveis por celula. A diferenca
 * para o SkPlanningTimeline e o modelo de ocupacao: la, UMA barra por
 * intervalo de datas; aqui, VARIOS cartoes soltos na mesma celula - varias
 * ordens no mesmo tecnico no mesmo dia, por exemplo.
 *
 *   const agenda = new SkAgendaTecnicos({
 *       onSelecionarCartao: (id) => abrir(id),
 *       onMoverCartao: ({cartaoId, linhaId, colunaKey}) => dd.mover(...)
 *   });
 *   agenda.mount(el);
 *   agenda.render(linhas, colunas, cartoes, {capacidadePorCelula});
 *
 * Nao conhece regra de negocio nenhuma (tecnico, ordem, habilidade): recebe
 * linhas, colunas e cartoes prontos e desenha.
 *
 * A primeira coluna normalmente e um balde de pendentes (`backlog: true`), e
 * uma linha pode ser so ORIGEM de arrasto, nunca destino (`semDropTarget`) -
 * e assim que a pseudo-linha "sem responsavel" funciona.
 *
 * Portado de components/SkAgendaTecnicos/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - AMARRA #1: os handlers inline que chamavam `window.SkAgendaTecnicosCtrl`
 *     viraram delegacao + callbacks;
 *   - `<ion-icon>` -> icone inline;
 *   - `render()` resolvia o container por `getElementById` a cada chamada;
 *   - `tagCor` e `statusCor` continuam inline (sao cor de DADO, vinda do
 *     registro, nao do tema), mas agora passam por `escapeAttr` - iam
 *     escapadas como HTML dentro de `style="background:..."`, o que nao
 *     protegia aspas;
 *   - `contexto.selecionadoId` era lido mas nunca documentado no JSDoc da
 *     origem (so `capacidadePorCelula`); agora esta no typedef.
 */
import './SkAgendaTecnicos.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const LARGURA_ROTULO = 'minmax(200px, 240px)';
const LARGURA_BACKLOG = 'minmax(190px, 230px)';
const LARGURA_DIA = 'minmax(120px, 1fr)';

/**
 * @typedef {Object} SkAgendaLinha
 * @property {string|number} id
 * @property {string=} titulo
 * @property {string=} subtitulo
 * @property {string[]=} badges
 * @property {boolean=} semDropTarget só origem de arrasto, nunca destino
 */

/**
 * @typedef {Object} SkAgendaColuna
 * @property {string} key
 * @property {string=} rotuloTopo
 * @property {string=} rotuloDia
 * @property {boolean=} backlog coluna-balde, mais larga e sem capacidade
 * @property {boolean=} fimDeSemana
 * @property {boolean=} hoje
 */

/**
 * @typedef {Object} SkAgendaCartao
 * @property {string|number} id
 * @property {string|number} linhaId
 * @property {string} colunaKey
 * @property {string=} tag etiqueta curta à esquerda do título
 * @property {string=} tagCor cor do DADO (vem do registro, não do tema)
 * @property {string=} titulo
 * @property {string=} linha2
 * @property {Array<{texto: string, faltante?: boolean}>=} badges
 * @property {boolean=} atrasada
 * @property {string=} atrasadaTexto
 * @property {string=} statusTexto
 * @property {string=} statusCor
 * @property {boolean=} arrastavel default true
 */

/**
 * @typedef {Object} SkAgendaTecnicosOptions
 * @property {(cartaoId: string) => void=} onSelecionarCartao
 * @property {(e: {cartaoId, linhaId, colunaKey}) => void=} onMoverCartao
 * @property {(linhaId: string, colunaKey: string) => void=} onClicarCelula
 */

export class SkAgendaTecnicos {
    /** @param {SkAgendaTecnicosOptions=} options */
    constructor(options) {
        /** @type {SkAgendaTecnicosOptions} */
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
     * @param {SkAgendaLinha[]} linhas
     * @param {SkAgendaColuna[]} colunas
     * @param {SkAgendaCartao[]} cartoes
     * @param {{capacidadePorCelula?: Object<string, string>, selecionadoId?: string|number}=} contexto
     */
    render(linhas, colunas, cartoes, contexto) {
        this._linhas = linhas || [];
        this._colunas = colunas || [];
        this._cartoes = cartoes || [];
        this._contexto = contexto || {};

        const container = this._container;
        if (!container) {
            return;
        }
        if (!this._colunas.length) {
            container.innerHTML = '';
            return;
        }

        // A chave da célula é "linhaId::colunaKey" — a mesma usada por
        // capacidadePorCelula, para o host montar o mapa sem adivinhar.
        const porCelula = {};
        this._cartoes.forEach((c) => {
            const chave = c.linhaId + '::' + c.colunaKey;
            (porCelula[chave] = porCelula[chave] || []).push(c);
        });

        const template = LARGURA_ROTULO + ' '
            + this._colunas.map((c) => (c.backlog ? LARGURA_BACKLOG : LARGURA_DIA)).join(' ');

        const cabecalho = '<div class="sk-agenda-cabecalho" style="grid-template-columns:' + template + '">'
            + '<div class="sk-agenda-cabecalho-col sk-agenda-rotulo-col"></div>'
            + this._colunas.map((c) => {
                const classes = 'sk-agenda-cabecalho-col'
                    + (c.backlog ? ' sk-agenda-backlog' : '')
                    + (c.fimDeSemana ? ' sk-agenda-fimdesemana' : '')
                    + (c.hoje ? ' sk-agenda-hoje' : '');
                return '<div class="' + classes + '">'
                    + '<span class="sk-agenda-cabecalho-dia">' + escapeHtml(c.rotuloTopo || '') + '</span>'
                    + '<span class="sk-agenda-cabecalho-data">' + escapeHtml(c.rotuloDia || '') + '</span>'
                    + '</div>';
            }).join('')
            + '</div>';

        const corpo = this._linhas.map((l) => this._htmlLinha(l, porCelula, template)).join('');

        container.innerHTML = cabecalho + '<div class="sk-agenda-corpo">' + corpo + '</div>';
    }

    _htmlLinha(linha, porCelula, template) {
        const idAttr = escapeAttr(linha.id);

        let html = '<div class="sk-agenda-linha'
            + (linha.semDropTarget ? ' sk-agenda-linha--sem-destino' : '') + '" '
            + 'style="grid-template-columns:' + template + '" data-linha-id="' + idAttr + '">';

        html += '<div class="sk-agenda-rotulo-col">'
            + '<div class="sk-agenda-rotulo-titulo">' + escapeHtml(linha.titulo || '') + '</div>'
            + (linha.subtitulo
                ? '<div class="sk-agenda-rotulo-subtitulo">' + escapeHtml(linha.subtitulo) + '</div>'
                : '')
            + ((linha.badges || []).length
                ? '<div class="sk-agenda-rotulo-badges">'
                    + linha.badges.map((b) => '<span class="sk-agenda-badge">' + escapeHtml(b) + '</span>').join('')
                    + '</div>'
                : '')
            + '</div>';

        html += this._colunas.map((c) => {
            const chave = linha.id + '::' + c.key;
            const cartoes = porCelula[chave] || [];
            // Backlog não tem capacidade: é um balde, não um dia de agenda.
            const capacidade = (!c.backlog && this._contexto.capacidadePorCelula)
                ? this._contexto.capacidadePorCelula[chave]
                : null;

            const classes = 'sk-agenda-celula'
                + (c.backlog ? ' sk-agenda-backlog' : '')
                + (c.fimDeSemana ? ' sk-agenda-fimdesemana' : '');

            return '<div class="' + classes + '"'
                + (linha.semDropTarget
                    ? ''
                    : ' data-celula-linha="' + escapeAttr(linha.id) + '"'
                        + ' data-celula-coluna="' + escapeAttr(c.key) + '"')
                + '>'
                + (capacidade
                    ? '<span class="sk-agenda-capacidade">' + escapeHtml(capacidade) + '</span>'
                    : '')
                + cartoes.map((cartao) => this._htmlCartao(cartao)).join('')
                + '</div>';
        }).join('');

        return html + '</div>';
    }

    _htmlCartao(cartao) {
        const selecionado = this._contexto.selecionadoId != null
            && String(this._contexto.selecionadoId) === String(cartao.id);
        const arrastavel = cartao.arrastavel !== false;

        const badges = (cartao.badges || []).map((b) =>
            '<span class="sk-agenda-badge' + (b.faltante ? ' sk-agenda-badge--faltante' : '') + '">'
            + escapeHtml(b.texto) + '</span>'
        ).join('');

        return '<div class="sk-agenda-cartao'
            + (selecionado ? ' sk-agenda-cartao--selecionado' : '') + '" '
            + 'data-cartao="' + escapeAttr(cartao.id) + '"'
            + (arrastavel ? ' draggable="true"' : '') + '>'
            + '<div class="sk-agenda-cartao-topo">'
                + (cartao.tag
                    ? '<span class="sk-agenda-cartao-tag" style="background:'
                        + escapeAttr(cartao.tagCor || '#94a3b8') + '">'
                        + escapeHtml(cartao.tag) + '</span>'
                    : '')
                + '<span class="sk-agenda-cartao-titulo">' + escapeHtml(cartao.titulo || '') + '</span>'
            + '</div>'
            + (cartao.linha2
                ? '<div class="sk-agenda-cartao-linha2">' + escapeHtml(cartao.linha2) + '</div>'
                : '')
            + (badges ? '<div class="sk-agenda-cartao-badges">' + badges + '</div>' : '')
            + (cartao.atrasada
                ? '<div class="sk-agenda-cartao-atrasada">' + icone('alert-circle')
                    + '<span>' + escapeHtml(cartao.atrasadaTexto || 'Atrasada') + '</span></div>'
                : '')
            + (cartao.statusTexto
                ? '<div class="sk-agenda-cartao-status">'
                    + '<span class="sk-agenda-status-ponto" style="background:'
                        + escapeAttr(cartao.statusCor || '#94a3b8') + '"></span>'
                    + escapeHtml(cartao.statusTexto) + '</div>'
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
            const cartao = ev.target.closest('[data-cartao]');
            if (cartao) {
                ev.stopPropagation();
                if (typeof this.options.onSelecionarCartao === 'function') {
                    this.options.onSelecionarCartao(cartao.getAttribute('data-cartao'));
                }
                return;
            }
            const celula = ev.target.closest('[data-celula-linha]');
            if (celula && typeof this.options.onClicarCelula === 'function') {
                this.options.onClicarCelula(
                    celula.getAttribute('data-celula-linha'),
                    celula.getAttribute('data-celula-coluna')
                );
            }
        });

        this._on(containerEl, 'dragstart', (ev) => {
            const cartao = ev.target.closest('[data-cartao]');
            if (!cartao) {
                return;
            }
            ev.stopPropagation();
            ev.dataTransfer.setData('text/plain', cartao.getAttribute('data-cartao'));
            ev.dataTransfer.effectAllowed = 'move';
            cartao.classList.add('sk-agenda-cartao--arrastando');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const cartao = ev.target.closest('[data-cartao]');
            if (cartao) {
                cartao.classList.remove('sk-agenda-cartao--arrastando');
            }
            this.limparDragOver();
        });

        this._on(containerEl, 'dragover', (ev) => {
            // Célula de linha `semDropTarget` não tem os data-*, então nunca
            // casa aqui: ela é só origem de arrasto.
            const celula = ev.target.closest('[data-celula-linha]');
            if (!celula) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            ev.dataTransfer.dropEffect = 'move';
            this.limparDragOver();
            celula.classList.add('sk-agenda-celula--alvo');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const celula = ev.target.closest('[data-celula-linha]');
            if (celula) {
                celula.classList.remove('sk-agenda-celula--alvo');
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

            const cartaoId = ev.dataTransfer.getData('text/plain');
            if (!cartaoId || typeof this.options.onMoverCartao !== 'function') {
                return;
            }
            this.options.onMoverCartao({
                cartaoId,
                linhaId: celula.getAttribute('data-celula-linha'),
                colunaKey: celula.getAttribute('data-celula-coluna')
            });
        });
    }

    limparDragOver() {
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.sk-agenda-celula--alvo')
            .forEach((el) => el.classList.remove('sk-agenda-celula--alvo'));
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

export default SkAgendaTecnicos;
