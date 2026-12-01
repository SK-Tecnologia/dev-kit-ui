/**
 * file-gallery.js
 * ----------------------------------------------------------------------------
 * Mosaico de cartoes para uma lista de documentos: imagem vira miniatura, os
 * demais tipos viram iconSvg colorido por extensao.
 *
 *   const galeria = new FileGallery({
 *       items: [{id: 1, name: 'Manual.pdf', type: 'PDF', url: '...'}],
 *       onSelect: (item) => { ... },     // null = desselecionou
 *       onDownload: (item) => { ... }    // opcional
 *   });
 *   galeria.mount(document.getElementById('docs'));
 *
 * Clicar no cartao so SELECIONA - nao abre nem visualiza. So o botao de baixar
 * baixa. Essa separacao e deliberada: na tela de origem o cartao selecionado
 * alimenta um painel de detalhe ao lado, e abrir o arquivo a cada clique
 * atrapalharia a navegacao.
 *
 * Portado de components/SkFileGallery/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - os `<ion-icon>` viraram icones inline do registry (amarra #4). Os nomes
 *     Ionicons do mapa ('document-text', 'grid', 'code-slash') viraram nomes
 *     do registry da lib ('file-text', 'table', 'code'), e os tres glifos que
 *     faltavam entraram em icons/index.js;
 *   - a cor e o fundo de cada tipo saíram do `style=` inline com hex literal
 *     e viraram classe + token (`.dk-file-gallery-icon--pdf`), porque hex
 *     dentro de atributo style nao e sobrescrivivel pelo host;
 *   - os eventos sao ligados por DELEGACAO no host, uma vez. Na origem, cada
 *     `_render()` percorria os cartoes e dava `addEventListener` em cada um -
 *     e `_render()` e chamado a cada clique de selecao, entao os listeners se
 *     acumulavam nos cartoes que sobreviviam ao innerHTML;
 *   - o `escaparAttr` local (que nao escapava `>` nem `'`) virou o
 *     `escapeHtml`/`escapeAttr` do core - e TODO atributo passa pelo segundo,
 *     que escapa aspas (o da origem nao escapava `'` nem `>`);
 *   - `downloadFile` aceita um `AbortSignal` (`{signal}`): cancelado, o fetch
 *     rejeita com `AbortError` e o download simplesmente para - sem cair no
 *     `window.open` de fallback, que so vale para falha de rede/CORS. O
 *     `URL.revokeObjectURL` deixou de depender de um setTimeout solto;
 *   - cartao seleciona tambem por Enter/Espaco (ja era role=button);
 *   - `destroy()` solta o listener do host;
 *   - API em ingles e sem nome de coluna do ERP (docs/CONVENCOES.md): o item
 *     era `{SEQUENCIA, DESCRICAO, TIPO, LINK}` e virou `{id, name, type, url}`;
 *     `ICONE_POR_TIPO`/`TIPOS_IMAGEM` viraram `FILE_TYPE_ICONS`/`IMAGE_TYPES`.
 *
 * Este e o UNICO componente do catalogo que faz rede. O core recebe a URL
 * pronta em `item.url` e nunca monta endpoint - montar URL de servico e
 * conhecimento do host, nao da biblioteca.
 */
import './file-gallery.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

/** Tipos renderizados como miniatura em vez de iconSvg. */
export const IMAGE_TYPES = {PNG: true, JPEG: true, JPG: true, GIF: true, WEBP: true};

/**
 * Icone e variante de cor por tipo. O vocabulario de tipos (PDF/DOC/XLS/...) e
 * a unica parte com opiniao de negocio do componente - uma tela que use outros
 * codigos passa `iconByType` nas options em vez de alterar isto.
 */
export const FILE_TYPE_ICONS = {
    PDF: {icon: 'file-text', variant: 'pdf'},
    DOC: {icon: 'file-text', variant: 'doc'},
    DOCX: {icon: 'file-text', variant: 'doc'},
    XLS: {icon: 'table', variant: 'xls'},
    XLSX: {icon: 'table', variant: 'xls'},
    CSV: {icon: 'table', variant: 'xls'},
    XML: {icon: 'code', variant: 'xml'},
    JSON: {icon: 'code', variant: 'xml'}
};

const ICONE_PADRAO = {icon: 'file-text', variant: 'default'};

/**
 * @typedef {Object} FileGalleryItem
 * @property {string|number=} id chave default do item
 * @property {string=} name rotulo no rodape do cartao e nome sugerido no download
 * @property {string=} type extensao (PNG, PDF, XLSX...)
 * @property {string=} url URL pronta - o componente nao monta endpoint
 */

/**
 * @typedef {Object} FileGalleryOptions
 * @property {FileGalleryItem[]=} items
 * @property {string|number|null=} selectedItemKey
 * @property {string=} emptyText texto do estado vazio
 * @property {(item: FileGalleryItem) => (string|number)=} getItemKey default item.id
 * @property {Record<string, {icon: string, variant: string}>=} iconByType
 * @property {(item: FileGalleryItem|null) => void=} onSelect
 *   recebe null quando o clique DESselecionou o cartao que estava ativo
 * @property {(item: FileGalleryItem) => void=} onDownload quando informado,
 *   substitui o download interno (fetch + Blob). E chamado mesmo para item
 *   sem `url`: o host decide como obter o arquivo
 */

export class FileGallery {
    /** @param {FileGalleryOptions=} options */
    constructor(options) {
        /** @type {FileGalleryOptions} */
        this.options = options || {};
        this._host = null;
        this._onClique = null;
        this._onTecla = null;
    }

    /**
     * Monta/remonta no host. Sem binding reativo: chame de novo depois de
     * alterar `.options`.
     * @param {HTMLElement} host
     */
    mount(host) {
        if (!host) {
            return;
        }
        if (this._host !== host) {
            this.destroy();
            this._host = host;
            this._wireEvents();
        }
        this._render();
    }

    /**
     * UM listener no host, que sobrevive ao innerHTML dos cartoes ser refeito
     * a cada selecao. Na origem era um listener por cartao, religado a cada
     * render.
     */
    _wireEvents() {
        this._onClique = (ev) => {
            const btnBaixar = ev.target.closest('[data-action="download"]');
            if (btnBaixar) {
                ev.stopPropagation();
                this._baixar(btnBaixar.getAttribute('data-key'));
                return;
            }
            const cartao = ev.target.closest('[data-key]');
            if (cartao) {
                this._selecionar(cartao.getAttribute('data-key'));
            }
        };
        // Cartao e role=button: Enter/Espaco precisam valer como clique.
        this._onTecla = (ev) => {
            if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'Spacebar') {
                return;
            }
            if (ev.target.closest('[data-action="download"]')) {
                return;   // o <button> ja trata Enter/Espaco como clique
            }
            const cartao = ev.target.closest('.dk-file-gallery-card[data-key]');
            if (!cartao) {
                return;
            }
            ev.preventDefault();   // Espaco nao rola a pagina
            const chave = cartao.getAttribute('data-key');
            this._selecionar(chave);
            // O render refez o innerHTML: devolve o foco ao mesmo cartao.
            const novo = [...this._host.querySelectorAll('.dk-file-gallery-card[data-key]')]
                .find((el) => el.getAttribute('data-key') === chave);
            if (novo) {
                novo.focus();
            }
        };
        this._host.addEventListener('click', this._onClique);
        this._host.addEventListener('keydown', this._onTecla);
    }

    /** @param {FileGalleryItem} linha */
    _chaveDe(linha) {
        const fn = this.options.getItemKey;
        return fn ? fn(linha) : (linha && linha.id);
    }

    /** @param {string} chave @returns {FileGalleryItem|null} */
    _linhaPorChave(chave) {
        const itens = this.options.items || [];
        return itens.find((l) => String(this._chaveDe(l)) === String(chave)) || null;
    }

    /** Clicar no cartao ja selecionado DESseleciona - e o toggle da origem. */
    _selecionar(chave) {
        const jaSelecionada = this.options.selectedItemKey != null
            && String(this.options.selectedItemKey) === String(chave);

        const linha = jaSelecionada ? null : this._linhaPorChave(chave);
        this.options.selectedItemKey = jaSelecionada ? null : chave;
        this._render();

        if (typeof this.options.onSelect === 'function') {
            this.options.onSelect(linha);
        }
    }

    _baixar(chave) {
        const linha = this._linhaPorChave(chave);
        if (!linha) {
            return;
        }
        // Com onDownload o host decide, inclusive para item sem url (ele pode
        // saber montar o link). So o download interno exige url.
        if (typeof this.options.onDownload === 'function') {
            this.options.onDownload(linha);
            return;
        }
        if (linha.url) {
            FileGallery.downloadFile(linha.url, linha.name);
        }
    }

    /* --------------------------------------------------------------- render */

    _render() {
        const host = this._host;
        if (!host) {
            return;
        }
        const itens = this.options.items || [];

        if (!itens.length) {
            host.innerHTML = '<div class="dk-file-gallery-empty">'
                + escapeHtml(this.options.emptyText || 'Nenhum item') + '</div>';
            return;
        }

        const selecionada = this.options.selectedItemKey;
        const cartoes = itens.map((linha) => {
            const chave = this._chaveDe(linha);
            const ativa = selecionada != null && String(chave) === String(selecionada);
            return this._montarCartao(linha, chave, ativa);
        }).join('');

        host.innerHTML = '<div class="dk-file-gallery dk-scrollbar">' + cartoes + '</div>';
    }

    /** @returns {boolean} */
    _ehImagem(tipo) {
        return !!IMAGE_TYPES[String(tipo || '').toUpperCase()];
    }

    _montarCartao(linha, chave, selecionada) {
        const tipo = String(linha.type || '').toUpperCase();
        const descricao = linha.name || '(sem descrição)';
        // Duas formas do mesmo dado: `Attr` para dentro de atributo (escapa
        // aspas), `Html` para posicao de texto. Usar a de texto num atributo
        // deixaria `" onerror="` passar.
        const chaveAttr = escapeAttr(chave == null ? '' : chave);
        const descAttr = escapeAttr(descricao);
        const descHtml = escapeHtml(descricao);

        const visual = this._ehImagem(tipo)
            ? '<div class="dk-file-gallery-thumb">'
                + '<img src="' + escapeAttr(linha.url || '') + '" alt="' + descAttr + '" loading="lazy">'
                + '</div>'
            : (() => {
                const mapa = this.options.iconByType || FILE_TYPE_ICONS;
                const def = mapa[tipo] || ICONE_PADRAO;
                return '<div class="dk-file-gallery-icon dk-file-gallery-icon--' + def.variant + '">'
                    + iconSvg(def.icon)
                    + '<span class="dk-file-gallery-type-tag">' + escapeHtml(tipo) + '</span>'
                    + '</div>';
            })();

        return '' +
            '<div class="dk-file-gallery-card' + (selecionada ? ' dk-file-gallery-card--active' : '') + '" '
                + 'data-key="' + chaveAttr + '" role="button" tabindex="0" '
                + 'aria-pressed="' + (selecionada ? 'true' : 'false') + '">' +
                (selecionada
                    ? '<div class="dk-file-gallery-check" aria-hidden="true">' + iconSvg('check') + '</div>'
                    : '') +
                visual +
                '<div class="dk-file-gallery-footer">' +
                    '<span class="dk-file-gallery-name" title="' + descAttr + '">' + descHtml + '</span>' +
                    '<button type="button" class="dk-file-gallery-download" data-action="download" '
                        + 'data-key="' + chaveAttr + '" data-dk-tooltip="Baixar" aria-label="Baixar">'
                        + iconSvg('download') +
                    '</button>' +
                '</div>' +
            '</div>';
    }

    /** Solta o listener do host. */
    destroy() {
        if (this._host && this._onClique) {
            this._host.removeEventListener('click', this._onClique);
        }
        if (this._host && this._onTecla) {
            this._host.removeEventListener('keydown', this._onTecla);
        }
        this._onClique = null;
        this._onTecla = null;
        this._host = null;
    }

    /**
     * Forca o download (em vez de so abrir numa aba) buscando o conteudo via
     * fetch e disparando um `<a download>` sobre o Blob.
     *
     * Depende de o servidor remoto permitir fetch cross-origin. Se falhar
     * (CORS bloqueado, rede fora), cai para `window.open` como ultimo recurso:
     * o usuario ainda consegue salvar pela propria aba.
     *
     * Cancelamento: passe `{signal}` de um `AbortController`. Abortado, o
     * fetch rejeita com `AbortError` e a funcao devolve false SEM abrir aba
     * - cancelar nao e falha de CORS.
     *
     * Estatico para poder ser reusado fora de uma instancia.
     *
     * @param {string} url URL pronta
     * @param {string=} fileName nome sugerido
     * @param {{signal?: AbortSignal}=} opts
     * @returns {Promise<boolean>} true se baixou via Blob, false se caiu no
     *   fallback ou foi abortado
     */
    static async downloadFile(url, fileName, opts) {
        const signal = opts && opts.signal;
        try {
            const resposta = await fetch(url, signal ? {mode: 'cors', signal} : {mode: 'cors'});
            if (!resposta.ok) {
                throw new Error('status ' + resposta.status);
            }
            const blob = await resposta.blob();
            const objectUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = objectUrl;
            a.download = fileName || '';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(objectUrl);
            return true;
        } catch (e) {
            if ((e && e.name === 'AbortError') || (signal && signal.aborted)) {
                return false;
            }
            window.open(url, '_blank', 'noopener');
            return false;
        }
    }
}

export default FileGallery;
