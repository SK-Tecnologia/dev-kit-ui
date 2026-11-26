/**
 * SkGridToolbar.js
 * ----------------------------------------------------------------------------
 * Barra de acoes de uma listagem: titulo/subtitulo a esquerda, campo de
 * pesquisa e cluster de botoes-icone a direita, com menu "Acoes" suspenso.
 *
 *   const toolbar = new SkGridToolbar({
 *       titulo: 'Árvore de Ativos',
 *       subtitulo: 'Gestão de ativos e hierarquia',
 *       pesquisa: {valor: '', onChange: (termo) => filtrar(termo)},
 *       add: () => novo(),
 *       refresh: () => recarregar(),
 *       save: () => salvar()
 *       // delete, duplicate, config, imprimir, planoManutencao, actions...
 *   });
 *   toolbar.mount(document.getElementById('toolbar'));
 *
 * CADA BOTAO SO RENDERIZA SE A CALLBACK FOR PASSADA. E o padrao de API que
 * evita um parametro `mostrarBotaoX` por botao: a tela declara o que sabe
 * fazer, e a barra se monta em volta disso.
 *
 * Portado de components/SkGridToolbar/ do modulo-manutecao-skms-all-addon.
 * Mudou:
 *   - GATING UNIFORME. Na origem so `imprimir`, `duplicate` e
 *     `planoManutencao` eram condicionais; `add`, `delete`, `refresh`,
 *     `config`, `actions` e `save` renderizavam SEMPRE e, sem callback,
 *     caiam num `console.log('[SkGridToolbar] acao sem callback')` a cada
 *     clique - um botao visivel que nao faz nada. O cabecalho do arquivo de
 *     origem ja descrevia o gating como a regra; agora o codigo confere;
 *   - `<i data-lucide>` + `lucide.createIcons()` viraram icones inline
 *     (amarra #4), e o metodo `_refreshIcons` sumiu junto;
 *   - as classes `.mms-toolbar-*` viraram `.sk-grid-toolbar-*`, e o
 *     botao-icone e o menu foram para internal/menu.css, compartilhados com o
 *     SkFormToolbar (onda 3 do plano). Na origem, o menu do SkFormToolbar so
 *     ficava estilizado se a tela tambem carregasse o CSS DESTE componente;
 *   - o "Salvar" nao depende mais de `.sc-btn.sc-btn-dark`, que vinha do CSS
 *     do SkScreenConfigModal - outra dependencia nao declarada entre
 *     componentes;
 *   - `titulo`, `subtitulo`, placeholder e os itens de menu sao ESCAPADOS;
 *     antes iam crus no innerHTML;
 *   - eventos por DELEGACAO no container, ligados uma vez: `mount()` repetido
 *     nao acumula listener (na origem era um addEventListener por botao, a
 *     cada mount);
 *   - o debounce de 200 ms da pesquisa virou `pesquisa.debounceMs`, e o timer
 *     e limpo no `destruir()` - antes ficava pendurado.
 */
import './SkGridToolbar.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';
import {renderMenu, itemDoEvento} from '../../internal/menu.js';

/**
 * Ordem e aparencia do cluster de botoes-icone. A ordem veio da tela de
 * referencia (imprimir antes de excluir, no mesmo cluster a direita).
 */
const BOTOES = [
    {acao: 'add', icone: 'plus', titulo: 'Adicionar', modificador: 'destaque-escuro'},
    {acao: 'imprimir', icone: 'printer', titulo: 'Imprimir'},
    {acao: 'delete', icone: 'trash-2', titulo: 'Excluir', modificador: 'perigo'},
    {acao: 'duplicate', icone: 'copy', titulo: 'Duplicar'},
    {acao: 'refresh', icone: 'refresh-cw', titulo: 'Atualizar'},
    {acao: 'config', icone: 'settings', titulo: 'Configuração da Tela'},
    {acao: 'planoManutencao', icone: 'clipboard-list', titulo: 'Plano de Manutenção'}
];

const DEBOUNCE_PADRAO_MS = 200;

/**
 * @typedef {Object} SkGridToolbarPesquisa
 * @property {string=} valor
 * @property {string=} placeholder
 * @property {number=} debounceMs default 200
 * @property {(termo: string) => void=} onChange
 * @property {() => void=} onLimpar sem isto, limpar chama onChange('')
 */

/**
 * @typedef {Object} SkGridToolbarOptions
 * @property {string=} titulo
 * @property {string=} subtitulo
 * @property {SkGridToolbarPesquisa=} pesquisa
 * @property {boolean=} menuAberto
 * @property {Array<{id: string|number, descricao: string}>=} menuItens
 * @property {(item: {id, descricao}) => void=} onMenuItemClick
 * @property {() => void=} add
 * @property {() => void=} save
 * @property {() => void=} delete
 * @property {() => void=} duplicate
 * @property {() => void=} refresh
 * @property {() => void=} config
 * @property {() => void=} actions abre/fecha o menu (o host alterna menuAberto)
 * @property {() => void=} imprimir
 * @property {() => void=} planoManutencao
 */

export class SkGridToolbar {
    /** @param {SkGridToolbarOptions=} options */
    constructor(options) {
        /** @type {SkGridToolbarOptions} */
        this.options = options || {};
        this._container = null;
        this._debounce = null;
        this._onClick = null;
        this._onInput = null;
        this._onKeydown = null;
    }

    /** @param {HTMLElement} containerEl */
    mount(containerEl) {
        if (!containerEl) {
            return;
        }
        if (this._container !== containerEl) {
            this.destruir();
            this._container = containerEl;
            this._wireEvents(containerEl);
        }
        containerEl.innerHTML = this._renderHTML();
    }

    _temAcao(nome) {
        return typeof this.options[nome] === 'function';
    }

    _renderHTML() {
        const o = this.options;
        const titulo = o.titulo || '';
        const subtitulo = o.subtitulo || '';

        return '' +
            '<div class="sk-grid-toolbar">' +
                '<div class="sk-grid-toolbar-esq">' +
                    '<div class="sk-grid-toolbar-titulos">' +
                        (titulo ? '<h1 class="sk-grid-toolbar-titulo">' + escapeHtml(titulo) + '</h1>' : '') +
                        (subtitulo ? '<p class="sk-grid-toolbar-subtitulo">' + escapeHtml(subtitulo) + '</p>' : '') +
                    '</div>' +
                '</div>' +
                '<div class="sk-grid-toolbar-dir">' +
                    this._renderPesquisa() +
                    BOTOES.filter((b) => this._temAcao(b.acao)).map((b) => this._renderBotao(b)).join('') +
                    this._renderMenuAcoes() +
                    (this._temAcao('save')
                        ? '<button type="button" class="sk-toolbar-btn-texto" data-acao="save">Salvar</button>'
                        : '') +
                '</div>' +
            '</div>';
    }

    _renderBotao(b) {
        const mod = b.modificador ? ' sk-toolbar-btn--' + b.modificador : '';
        return '<button type="button" class="sk-toolbar-btn' + mod + '" data-acao="' + b.acao + '" '
            + 'data-sk-tooltip="' + escapeAttr(b.titulo) + '" aria-label="' + escapeAttr(b.titulo) + '">'
            + icone(b.icone) + '</button>';
    }

    _renderPesquisa() {
        const p = this.options.pesquisa;
        if (!p) {
            return '';
        }
        const valor = p.valor != null ? String(p.valor) : '';
        const placeholder = p.placeholder || 'Pesquisar...';
        return '' +
            '<div class="sk-grid-toolbar-pesquisa">' +
                '<span class="sk-grid-toolbar-pesquisa-icone" aria-hidden="true">' + icone('search') + '</span>' +
                '<input type="search" class="sk-grid-toolbar-pesquisa-input" data-papel="pesquisa" '
                    + 'placeholder="' + escapeAttr(placeholder) + '" '
                    + 'value="' + escapeAttr(valor) + '" autocomplete="off">' +
                '<button type="button" class="sk-grid-toolbar-pesquisa-limpar" data-acao="limparPesquisa" '
                    + 'data-sk-tooltip="Limpar pesquisa" aria-label="Limpar pesquisa">' + icone('x') + '</button>' +
            '</div>';
    }

    _renderMenuAcoes() {
        if (!this._temAcao('actions')) {
            return '';
        }
        return '' +
            '<div class="sk-toolbar-menu-wrap">' +
                '<button type="button" class="sk-toolbar-btn" data-acao="actions" '
                    + 'data-sk-tooltip="Ações" aria-label="Ações" aria-haspopup="menu" '
                    + 'aria-expanded="' + (this.options.menuAberto ? 'true' : 'false') + '">'
                    + icone('more-vertical') + '</button>' +
                renderMenu({itens: this.options.menuItens, aberto: this.options.menuAberto}) +
            '</div>';
    }

    /**
     * Delegacao no container, que sobrevive ao innerHTML dos filhos ser
     * refeito a cada mount(). Ligado uma vez por container.
     */
    _wireEvents(containerEl) {
        this._onClick = (ev) => {
            const itemMenu = itemDoEvento(ev, this.options.menuItens);
            if (itemMenu) {
                ev.stopPropagation();
                if (typeof this.options.onMenuItemClick === 'function') {
                    this.options.onMenuItemClick(itemMenu);
                }
                return;
            }

            const btn = ev.target.closest('button[data-acao]');
            if (!btn) {
                return;
            }
            ev.stopPropagation();

            const acao = btn.getAttribute('data-acao');
            if (acao === 'limparPesquisa') {
                this._limparPesquisa();
                return;
            }
            if (typeof this.options[acao] === 'function') {
                this.options[acao]();
            }
        };

        this._onInput = (ev) => {
            const input = ev.target.closest('[data-papel="pesquisa"]');
            const p = this.options.pesquisa;
            if (!input || !p || typeof p.onChange !== 'function') {
                return;
            }
            const valor = input.value;
            clearTimeout(this._debounce);
            this._debounce = setTimeout(
                () => p.onChange(valor),
                p.debounceMs != null ? p.debounceMs : DEBOUNCE_PADRAO_MS
            );
        };

        this._onKeydown = (ev) => {
            if (ev.key === 'Escape' && ev.target.closest('[data-papel="pesquisa"]')) {
                this._limparPesquisa();
            }
        };

        containerEl.addEventListener('click', this._onClick);
        containerEl.addEventListener('input', this._onInput);
        containerEl.addEventListener('keydown', this._onKeydown);
    }

    _limparPesquisa() {
        const p = this.options.pesquisa;
        if (!p) {
            return;
        }
        clearTimeout(this._debounce);
        this._debounce = null;

        const input = this._container && this._container.querySelector('[data-papel="pesquisa"]');
        if (input) {
            input.value = '';
            input.focus();
        }
        if (typeof p.onLimpar === 'function') {
            p.onLimpar();
        } else if (typeof p.onChange === 'function') {
            p.onChange('');
        }
    }

    /** Solta os listeners e cancela o debounce pendente. */
    destruir() {
        clearTimeout(this._debounce);
        this._debounce = null;
        if (this._container) {
            this._container.removeEventListener('click', this._onClick);
            this._container.removeEventListener('input', this._onInput);
            this._container.removeEventListener('keydown', this._onKeydown);
        }
        this._container = null;
        this._onClick = null;
        this._onInput = null;
        this._onKeydown = null;
    }
}

export default SkGridToolbar;
