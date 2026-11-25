/**
 * SkInfoCard.js
 * ----------------------------------------------------------------------------
 * Card generico "icone + titulo + corpo". Generico de proposito: nao sabe nada
 * de dominio, so recebe HTML de corpo ja pronto. Sem binding reativo - mount()
 * reconstroi via innerHTML.
 *
 *   const card = new SkInfoCard(document.getElementById('painel'));
 *   card.mount({icone: 'info', titulo: 'Conflitos', corpoHtml: '<p>...</p>'});
 *
 * Portado de components/SkInfoCard/ do addon. Mesma API; o campo `icone` agora
 * e um nome do registry inline (icons/index.js) em vez de um nome Ionicons -
 * os nomes Ionicons antigos continuam funcionando via alias.
 */
import './SkInfoCard.css';
import {icone as svgIcone} from '../../icons/index.js';

/**
 * @typedef {Object} SkInfoCardOptions
 * @property {string=} icone nome do icone (registry da lib ou alias Ionicons)
 * @property {string} titulo
 * @property {string} corpoHtml HTML ja montado pelo host
 * @property {string=} acoesHtml fica a direita do titulo, no header
 */

export class SkInfoCard {
    /**
     * @param {HTMLElement} container elemento onde o card sera montado (o card
     *   ocupa o container inteiro - quem chama decide o wrapper/gap entre
     *   varios cards empilhados).
     */
    constructor(container) {
        this.container = container;
    }

    /** @param {SkInfoCardOptions} opts */
    mount(opts) {
        if (!this.container) {
            return;
        }
        const ico = opts.icone
            ? svgIcone(opts.icone, {classe: 'sk-info-card-icone'})
            : '';
        this.container.innerHTML =
            '<div class="sk-info-card">' +
                '<div class="sk-info-card-header">' +
                    '<h3 class="sk-info-card-titulo">' + ico + '<span>' + opts.titulo + '</span></h3>' +
                    (opts.acoesHtml ? '<div class="sk-info-card-acoes">' + opts.acoesHtml + '</div>' : '') +
                '</div>' +
                '<div class="sk-info-card-corpo">' + (opts.corpoHtml || '') + '</div>' +
            '</div>';
    }
}

export default SkInfoCard;
