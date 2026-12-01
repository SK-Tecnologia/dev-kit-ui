/**
 * info-card.js
 * ----------------------------------------------------------------------------
 * Card generico "iconSvg + titulo + corpo". Generico de proposito: nao sabe nada
 * de dominio, so recebe HTML de corpo ja pronto. Sem binding reativo - o host
 * altera `.options` e chama mount() de novo, que reconstroi via innerHTML.
 *
 *   const card = new InfoCard({icon: 'info', title: 'Conflitos', bodyHtml: '<p>...</p>'});
 *   card.mount(document.getElementById('painel'));
 *   card.destroy();
 *
 * Portado de components/SkInfoCard/ do addon. Mudou:
 *   - ciclo de vida: `new InfoCard(container)` + `mount(opts)` virou
 *     `new InfoCard(options)` + `mount(el)` + `destroy()`;
 *   - opcoes em ingles: iconSvg/titulo/corpoHtml/acoesHtml ->
 *     icon/title/bodyHtml/actionsHtml; novo `emptyText`;
 *   - `icon` e um nome do registry inline (icons/index.js) em vez de um nome
 *     Ionicons - os nomes Ionicons antigos continuam funcionando via alias;
 *   - `title` e escapado (texto puro), como nos demais componentes.
 *     `bodyHtml` e `actionsHtml` continuam HTML cru por contrato: so passe
 *     conteudo que o proprio host gerou/escapou;
 *   - o corpo mostra `emptyText` quando esta vazio (`:empty`) ou quando tem a
 *     classe `dk-info-card-body--empty` (usada pelo wrapper React com
 *     children que nao renderizam nada).
 */
import './info-card.css';
import {escapeAttr, escapeHtml} from '../../internal/dom.js';
import {iconSvg as svgIcone} from '../../icons/index.js';

const VAZIO_PADRAO = 'Nenhuma informação.';

/**
 * @typedef {Object} InfoCardOptions
 * @property {string=} icon nome do iconSvg (registry da lib ou alias Ionicons)
 * @property {string} title texto do titulo - ESCAPADO pelo componente (antes
 *   ia cru para o innerHTML). Para HTML no header use `actionsHtml`
 * @property {string=} bodyHtml HTML ja montado pelo host
 * @property {string=} actionsHtml fica a direita do titulo, no header
 * @property {string=} emptyText texto exibido com o corpo vazio
 *   (padrao 'Nenhuma informação.')
 */

export class InfoCard {
    /** @param {InfoCardOptions=} options */
    constructor(options) {
        /** @type {InfoCardOptions} */
        this.options = Object.assign({}, options);
        /** @type {HTMLElement|null} */
        this.container = null;
    }

    /**
     * Desenha o card no container (o card ocupa o container inteiro - quem
     * chama decide o wrapper/gap entre varios cards empilhados). Chamar de novo
     * substitui o conteudo; sem argumento, redesenha no container atual.
     * @param {HTMLElement=} containerEl
     */
    mount(containerEl) {
        if (containerEl) {
            this.container = containerEl;
        }
        if (!this.container) {
            return;
        }
        const opts = this.options || {};
        const ico = opts.icon
            ? svgIcone(opts.icon, {classe: 'dk-info-card-icon'})
            : '';
        const vazio = opts.emptyText == null ? VAZIO_PADRAO : opts.emptyText;
        this.container.innerHTML =
            '<div class="dk-info-card">' +
                '<div class="dk-info-card-header">' +
                    '<h3 class="dk-info-card-title">' + ico + '<span>' + escapeHtml(opts.title) + '</span></h3>' +
                    (opts.actionsHtml ? '<div class="dk-info-card-actions">' + opts.actionsHtml + '</div>' : '') +
                '</div>' +
                '<div class="dk-info-card-body" data-empty-text="' + escapeAttr(vazio) + '">' + (opts.bodyHtml || '') + '</div>' +
            '</div>';
    }

    /** Limpa o container. */
    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
        this.container = null;
    }
}

export default InfoCard;
