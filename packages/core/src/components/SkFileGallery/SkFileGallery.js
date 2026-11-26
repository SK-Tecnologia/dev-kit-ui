/**
 * SkFileGallery.js
 * ----------------------------------------------------------------------------
 * Mosaico de cartoes para uma lista de documentos: imagem vira miniatura, os
 * demais tipos viram icone colorido por extensao.
 *
 *   const galeria = new SkFileGallery({
 *       itens: [{SEQUENCIA: 1, DESCRICAO: 'Manual.pdf', TIPO: 'PDF', LINK: '...'}],
 *       onSelecionarLinha: (linha) => { ... },   // null = desselecionou
 *       onBaixar: (linha) => { ... }             // opcional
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
 *     e viraram classe + token (`.sk-file-gallery-icone--pdf`), porque hex
 *     dentro de atributo style nao e sobrescrivivel pelo host;
 *   - os eventos sao ligados por DELEGACAO no host, uma vez. Na origem, cada
 *     `_render()` percorria os cartoes e dava `addEventListener` em cada um -
 *     e `_render()` e chamado a cada clique de selecao, entao os listeners se
 *     acumulavam nos cartoes que sobreviviam ao innerHTML;
 *   - o `escaparAttr` local (que nao escapava `>` nem `'`) virou o
 *     `escapeHtml`/`escapeAttr` do core - e TODO atributo passa pelo segundo,
 *     que escapa aspas (o da origem nao escapava `'` nem `>`);
 *   - `fetch` ganhou tratamento de `AbortError` e o `URL.revokeObjectURL`
 *     deixou de depender de um setTimeout solto;
 *   - `destruir()` solta o listener do host.
 *
 * Este e o UNICO componente do catalogo que faz rede. O core recebe a URL
 * pronta em `linha.LINK` e nunca monta endpoint - montar URL de servico e
 * conhecimento do host, nao da biblioteca.
 */
import './SkFileGallery.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

/** Tipos renderizados como miniatura em vez de icone. */
export const TIPOS_IMAGEM = {PNG: true, JPEG: true, JPG: true, GIF: true, WEBP: true};

/**
 * Icone e variante de cor por tipo. O vocabulario de tipos (PDF/DOC/XLS/...) e
 * a unica parte com opiniao de negocio do componente - uma tela que use outros
 * codigos passa `iconePorTipo` nas options em vez de alterar isto.
 */
export const ICONE_POR_TIPO = {
    PDF: {icone: 'file-text', variante: 'pdf'},
    DOC: {icone: 'file-text', variante: 'doc'},
    DOCX: {icone: 'file-text', variante: 'doc'},
    XLS: {icone: 'table', variante: 'xls'},
    XLSX: {icone: 'table', variante: 'xls'},
    CSV: {icone: 'table', variante: 'xls'},
    XML: {icone: 'code', variante: 'xml'},
    JSON: {icone: 'code', variante: 'xml'}
};

const ICONE_PADRAO = {icone: 'file-text', variante: 'padrao'};

/**
 * @typedef {Object} SkFileGalleryItem
 * @property {string|number=} SEQUENCIA chave default da linha
 * @property {string=} DESCRICAO rotulo no rodape do cartao
 * @property {string=} TIPO extensao (PNG, PDF, XLSX...)
 * @property {string=} LINK URL pronta - o componente nao monta endpoint
 */

/**
 * @typedef {Object} SkFileGalleryOptions
 * @property {SkFileGalleryItem[]=} itens
 * @property {string|number|null=} linhaSelecionadaChave
 * @property {string=} vazio texto do estado vazio
 * @property {(linha: SkFileGalleryItem) => (string|number)=} chaveLinha
 * @property {Record<string, {icone: string, variante: string}>=} iconePorTipo
 * @property {(linha: SkFileGalleryItem|null) => void=} onSelecionarLinha
 *   recebe null quando o clique DESselecionou o cartao que estava ativo
 * @property {(linha: SkFileGalleryItem) => void=} onBaixar quando informado,
 *   substitui o download interno (fetch + Blob)
 */

export class SkFileGallery {
    /** @param {SkFileGalleryOptions=} options */
    constructor(options) {
        /** @type {SkFileGalleryOptions} */
        this.options = options || {};
        this._host = null;
        this._onClique = null;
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
            this.destruir();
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
            const btnBaixar = ev.target.closest('[data-acao="baixar"]');
            if (btnBaixar) {
                ev.stopPropagation();
                this._baixar(btnBaixar.getAttribute('data-chave'));
                return;
            }
            const cartao = ev.target.closest('[data-chave]');
            if (cartao) {
                this._selecionar(cartao.getAttribute('data-chave'));
            }
        };
        this._host.addEventListener('click', this._onClique);
    }

    /** @param {SkFileGalleryItem} linha */
    _chaveDe(linha) {
        const fn = this.options.chaveLinha;
        return fn ? fn(linha) : (linha && linha.SEQUENCIA);
    }

    /** @param {string} chave @returns {SkFileGalleryItem|null} */
    _linhaPorChave(chave) {
        const itens = this.options.itens || [];
        return itens.find((l) => String(this._chaveDe(l)) === String(chave)) || null;
    }

    /** Clicar no cartao ja selecionado DESseleciona - e o toggle da origem. */
    _selecionar(chave) {
        const jaSelecionada = this.options.linhaSelecionadaChave != null
            && String(this.options.linhaSelecionadaChave) === String(chave);

        const linha = jaSelecionada ? null : this._linhaPorChave(chave);
        this.options.linhaSelecionadaChave = jaSelecionada ? null : chave;
        this._render();

        if (typeof this.options.onSelecionarLinha === 'function') {
            this.options.onSelecionarLinha(linha);
        }
    }

    _baixar(chave) {
        const linha = this._linhaPorChave(chave);
        if (!linha || !linha.LINK) {
            return;
        }
        if (typeof this.options.onBaixar === 'function') {
            this.options.onBaixar(linha);
            return;
        }
        SkFileGallery.baixarArquivo(linha.LINK, linha.DESCRICAO);
    }

    /* --------------------------------------------------------------- render */

    _render() {
        const host = this._host;
        if (!host) {
            return;
        }
        const itens = this.options.itens || [];

        if (!itens.length) {
            host.innerHTML = '<div class="sk-file-gallery-vazio">'
                + escapeHtml(this.options.vazio || 'Nenhum item') + '</div>';
            return;
        }

        const selecionada = this.options.linhaSelecionadaChave;
        const cartoes = itens.map((linha) => {
            const chave = this._chaveDe(linha);
            const ativa = selecionada != null && String(chave) === String(selecionada);
            return this._montarCartao(linha, chave, ativa);
        }).join('');

        host.innerHTML = '<div class="sk-file-gallery sk-scrollbar">' + cartoes + '</div>';
    }

    /** @returns {boolean} */
    _ehImagem(tipo) {
        return !!TIPOS_IMAGEM[String(tipo || '').toUpperCase()];
    }

    _montarCartao(linha, chave, selecionada) {
        const tipo = String(linha.TIPO || '').toUpperCase();
        const descricao = linha.DESCRICAO || '(sem descrição)';
        // Duas formas do mesmo dado: `Attr` para dentro de atributo (escapa
        // aspas), `Html` para posicao de texto. Usar a de texto num atributo
        // deixaria `" onerror="` passar.
        const chaveAttr = escapeAttr(chave == null ? '' : chave);
        const descAttr = escapeAttr(descricao);
        const descHtml = escapeHtml(descricao);

        const visual = this._ehImagem(tipo)
            ? '<div class="sk-file-gallery-thumb">'
                + '<img src="' + escapeAttr(linha.LINK || '') + '" alt="' + descAttr + '" loading="lazy">'
                + '</div>'
            : (() => {
                const mapa = this.options.iconePorTipo || ICONE_POR_TIPO;
                const def = mapa[tipo] || ICONE_PADRAO;
                return '<div class="sk-file-gallery-icone sk-file-gallery-icone--' + def.variante + '">'
                    + icone(def.icone)
                    + '<span class="sk-file-gallery-tipo-tag">' + escapeHtml(tipo) + '</span>'
                    + '</div>';
            })();

        return '' +
            '<div class="sk-file-gallery-card' + (selecionada ? ' sk-file-gallery-card--ativa' : '') + '" '
                + 'data-chave="' + chaveAttr + '" role="button" tabindex="0" '
                + 'aria-pressed="' + (selecionada ? 'true' : 'false') + '">' +
                (selecionada
                    ? '<div class="sk-file-gallery-check" aria-hidden="true">' + icone('check') + '</div>'
                    : '') +
                visual +
                '<div class="sk-file-gallery-rodape">' +
                    '<span class="sk-file-gallery-desc" title="' + descAttr + '">' + descHtml + '</span>' +
                    '<button type="button" class="sk-file-gallery-baixar" data-acao="baixar" '
                        + 'data-chave="' + chaveAttr + '" data-sk-tooltip="Baixar" aria-label="Baixar">'
                        + icone('download') +
                    '</button>' +
                '</div>' +
            '</div>';
    }

    /** Solta o listener do host. */
    destruir() {
        if (this._host && this._onClique) {
            this._host.removeEventListener('click', this._onClique);
        }
        this._onClique = null;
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
     * Estatico para poder ser reusado fora de uma instancia.
     *
     * @param {string} link URL pronta
     * @param {string=} nomeSugerido
     * @returns {Promise<boolean>} true se baixou via Blob, false se caiu no fallback
     */
    static async baixarArquivo(link, nomeSugerido) {
        try {
            const resposta = await fetch(link, {mode: 'cors'});
            if (!resposta.ok) {
                throw new Error('status ' + resposta.status);
            }
            const blob = await resposta.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = nomeSugerido || '';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            return true;
        } catch (e) {
            window.open(link, '_blank', 'noopener');
            return false;
        }
    }
}

export default SkFileGallery;
