/**
 * pagination.js
 * ----------------------------------------------------------------------------
 * Pagination generico: "< anterior" / "X-Y de Z" / "proximo >" + <select> de
 * tamanho de pagina. Zero regra de negocio - so dispara
 * options.onPageChange({page, pageSize}) e deixa quem instanciou
 * decidir o que fazer (chamar o backend de novo, etc.).
 *
 * Visibilidade:
 *   - mais de uma pagina (total > pageSize): faixa completa;
 *   - uma pagina so, mas total > menor tamanho de `pageSizes`: so o "X-Y de Z"
 *     e o seletor de tamanho, sem os botoes de navegacao. Sem isto, quem
 *     escolheu 100/pagina com 80 registros ficava sem o seletor e nao
 *     conseguia voltar para 20/pagina;
 *   - total <= menor tamanho de `pageSizes` (inclusive total=0): nada (o
 *     container fica vazio) - trocar o tamanho nao mudaria nada.
 *
 * Portado de components/SkPaginador/ do addon. Mesma API; mudou:
 *   - iconSvg inline no lugar de <ion-icon> + Ionicons CDN;
 *   - a classe do <select> virou .dk-form-input (antes dependia da .form-input
 *     definida no CSS da tela host - amarra #3 do levantamento);
 *   - eventos ligados por delegacao, entao chamar mount() varias vezes no
 *     mesmo container nao acumula listeners; `destroy()` os solta;
 *   - API em ingles (docs/CONVENCOES.md): `page`, `pageSize`, `pageSizes`,
 *     `onPageChange({page, pageSize})`.
 */
import './pagination.css';
import {iconSvg} from '../../icons/index.js';

const TAMANHOS_PADRAO = [10, 20, 50, 100];

/**
 * @typedef {Object} PaginationOptions
 * @property {number=} page pagina atual, base 1 (default 1)
 * @property {number=} pageSize (default 20)
 * @property {number=} total total de registros (default 0)
 * @property {number[]=} pageSizes opcoes do seletor (default [10,20,50,100]);
 *   com uma pagina so, o seletor continua visivel enquanto total > menor
 *   tamanho da lista
 * @property {(e: {page: number, pageSize: number}) => void=} onPageChange
 */

export class Pagination {
    /** @param {PaginationOptions=} options */
    constructor(options) {
        this.options = options || {};
        this._containerLigado = null;
        this._onClick = null;
        this._onChange = null;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        const total = this._total();
        if (total <= this._pageSize() && total <= this._menorTamanho()) {
            containerEl.innerHTML = '';
            return;
        }
        containerEl.innerHTML = this._renderHTML();
        this._wireEvents(containerEl);
    }

    _tamanhos() {
        const lista = this.options.pageSizes;
        return Array.isArray(lista) && lista.length ? lista : TAMANHOS_PADRAO;
    }

    _menorTamanho() { return Math.min(...this._tamanhos()); }

    _pagina() { return this.options.page || 1; }
    _pageSize() { return this.options.pageSize || TAMANHOS_PADRAO[1]; }
    _total() { return this.options.total || 0; }
    _totalPaginas() { return Math.max(1, Math.ceil(this._total() / this._pageSize())); }

    _renderHTML() {
        const pagina = this._pagina();
        const tamanho = this._pageSize();
        const total = this._total();
        const totalPaginas = this._totalPaginas();
        const inicio = total === 0 ? 0 : ((pagina - 1) * tamanho) + 1;
        const fim = Math.min(pagina * tamanho, total);

        const soSeletor = total <= tamanho;
        const opcoesTamanho = this._tamanhos().map(
            (n) => '<option value="' + n + '"' + (n === tamanho ? ' selected' : '') + '>' + n + '/página</option>'
        ).join('');

        const infoHtml = '<span class="dk-pagination-info">' + inicio + '–' + fim + ' de ' + total + '</span>';
        const navegacao = soSeletor
            ? infoHtml
            : '<button type="button" class="dk-pagination-btn" data-action="prev"' + (pagina <= 1 ? ' disabled' : '') + '>' +
                    iconSvg('chevron-left') + '<span>anterior</span>' +
                '</button>' +
                infoHtml +
                '<button type="button" class="dk-pagination-btn" data-action="next"' + (pagina >= totalPaginas ? ' disabled' : '') + '>' +
                    '<span>próximo</span>' + iconSvg('chevron-right') +
                '</button>';

        return '' +
            '<div class="dk-pagination' + (soSeletor ? ' dk-pagination--single-page' : '') + '">' +
                navegacao +
                '<select class="dk-form-input dk-pagination-size" data-action="size" aria-label="Registros por página">' + opcoesTamanho + '</select>' +
            '</div>';
    }

    /**
     * Delegacao no container: os listeners ficam no proprio container (que
     * sobrevive ao innerHTML dos filhos ser refeito a cada mount), por isso
     * sao ligados uma unica vez.
     */
    _wireEvents(containerEl) {
        if (this._containerLigado === containerEl) {
            return;
        }
        this.destroy();
        this._containerLigado = containerEl;

        this._onClick = (ev) => {
            const btn = ev.target.closest('[data-action]');
            if (!btn || btn.tagName === 'SELECT') {
                return;
            }
            const acao = btn.getAttribute('data-action');
            if (acao === 'prev' && this._pagina() > 1) {
                this._disparar(this._pagina() - 1, this._pageSize());
            }
            if (acao === 'next' && this._pagina() < this._totalPaginas()) {
                this._disparar(this._pagina() + 1, this._pageSize());
            }
        };

        this._onChange = (ev) => {
            const sel = ev.target.closest('[data-action="size"]');
            if (!sel) {
                return;
            }
            this._disparar(1, parseInt(sel.value, 10) || TAMANHOS_PADRAO[1]);
        };

        containerEl.addEventListener('click', this._onClick);
        containerEl.addEventListener('change', this._onChange);
    }

    /** Solta os listeners do container. Idempotente. */
    destroy() {
        const el = this._containerLigado;
        if (el && this._onClick) {
            el.removeEventListener('click', this._onClick);
            el.removeEventListener('change', this._onChange);
        }
        this._onClick = null;
        this._onChange = null;
        this._containerLigado = null;
    }

    _disparar(page, pageSize) {
        this.options.page = page;
        this.options.pageSize = pageSize;
        if (typeof this.options.onPageChange === 'function') {
            this.options.onPageChange({page, pageSize});
        }
    }
}

export default Pagination;
