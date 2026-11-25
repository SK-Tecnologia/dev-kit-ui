/**
 * SkPaginador.js
 * ----------------------------------------------------------------------------
 * Paginador generico: "< anterior" / "X-Y de Z" / "proximo >" + <select> de
 * tamanho de pagina. Zero regra de negocio - so dispara
 * options.onMudarPagina({pagina, tamanhoPagina}) e deixa quem instanciou
 * decidir o que fazer (chamar o backend de novo, etc.).
 *
 * Nao renderiza nada (container fica vazio) quando o total cabe numa unica
 * pagina (total <= tamanhoPagina, inclusive total=0) - o paginador so aparece
 * quando realmente faz falta, nao como bloco fixo sempre visivel.
 *
 * Portado de components/SkPaginador/ do addon. Mesma API; mudou:
 *   - icone inline no lugar de <ion-icon> + Ionicons CDN;
 *   - a classe do <select> virou .sk-form-input (antes dependia da .form-input
 *     definida no CSS da tela host - amarra #3 do levantamento);
 *   - eventos ligados por delegacao, entao chamar mount() varias vezes no
 *     mesmo container nao acumula listeners.
 */
import './SkPaginador.css';
import {icone} from '../../icons/index.js';

const TAMANHOS_PADRAO = [10, 20, 50, 100];

/**
 * @typedef {Object} SkPaginadorOptions
 * @property {number=} pagina pagina atual, base 1 (default 1)
 * @property {number=} tamanhoPagina (default 20)
 * @property {number=} total total de registros (default 0)
 * @property {number[]=} tamanhosPagina opcoes do seletor (default [10,20,50,100])
 * @property {(e: {pagina: number, tamanhoPagina: number}) => void=} onMudarPagina
 */

export class SkPaginador {
    /** @param {SkPaginadorOptions=} options */
    constructor(options) {
        this.options = options || {};
        this._containerLigado = null;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._total() <= this._tamanhoPagina()) {
            containerEl.innerHTML = '';
            return;
        }
        containerEl.innerHTML = this._renderHTML();
        this._wireEvents(containerEl);
    }

    _pagina() { return this.options.pagina || 1; }
    _tamanhoPagina() { return this.options.tamanhoPagina || TAMANHOS_PADRAO[1]; }
    _total() { return this.options.total || 0; }
    _totalPaginas() { return Math.max(1, Math.ceil(this._total() / this._tamanhoPagina())); }

    _renderHTML() {
        const pagina = this._pagina();
        const tamanho = this._tamanhoPagina();
        const total = this._total();
        const totalPaginas = this._totalPaginas();
        const inicio = total === 0 ? 0 : ((pagina - 1) * tamanho) + 1;
        const fim = Math.min(pagina * tamanho, total);

        const opcoesTamanho = (this.options.tamanhosPagina || TAMANHOS_PADRAO).map(
            (n) => '<option value="' + n + '"' + (n === tamanho ? ' selected' : '') + '>' + n + '/página</option>'
        ).join('');

        return '' +
            '<div class="sk-paginador">' +
                '<button type="button" class="sk-paginador-btn" data-acao="anterior"' + (pagina <= 1 ? ' disabled' : '') + '>' +
                    icone('chevron-left') + '<span>anterior</span>' +
                '</button>' +
                '<span class="sk-paginador-info">' + inicio + '–' + fim + ' de ' + total + '</span>' +
                '<button type="button" class="sk-paginador-btn" data-acao="proximo"' + (pagina >= totalPaginas ? ' disabled' : '') + '>' +
                    '<span>próximo</span>' + icone('chevron-right') +
                '</button>' +
                '<select class="sk-form-input sk-paginador-tamanho" data-acao="tamanho" aria-label="Registros por página">' + opcoesTamanho + '</select>' +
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
        this._containerLigado = containerEl;

        containerEl.addEventListener('click', (ev) => {
            const btn = ev.target.closest('[data-acao]');
            if (!btn || btn.tagName === 'SELECT') {
                return;
            }
            const acao = btn.getAttribute('data-acao');
            if (acao === 'anterior' && this._pagina() > 1) {
                this._disparar(this._pagina() - 1, this._tamanhoPagina());
            }
            if (acao === 'proximo' && this._pagina() < this._totalPaginas()) {
                this._disparar(this._pagina() + 1, this._tamanhoPagina());
            }
        });

        containerEl.addEventListener('change', (ev) => {
            const sel = ev.target.closest('[data-acao="tamanho"]');
            if (!sel) {
                return;
            }
            this._disparar(1, parseInt(sel.value, 10) || TAMANHOS_PADRAO[1]);
        });
    }

    _disparar(pagina, tamanhoPagina) {
        this.options.pagina = pagina;
        this.options.tamanhoPagina = tamanhoPagina;
        if (typeof this.options.onMudarPagina === 'function') {
            this.options.onMudarPagina({pagina, tamanhoPagina});
        }
    }
}

export default SkPaginador;
