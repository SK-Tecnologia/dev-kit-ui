/**
 * SkFormToolbar.js
 * ----------------------------------------------------------------------------
 * Faixa de botoes de formulario no estilo nativo Sankhya: alternar
 * grade/formulario, CRUD, navegacao entre registros (primeiro/anterior/
 * proximo/ultimo), engrenagem e menu de acoes.
 *
 *   const toolbar = new SkFormToolbar({
 *       temFormulario: true,
 *       emFormulario: true,
 *       temRegistroSelecionado: true,
 *       totalRegistros: 12,
 *       indiceAtual: 3,
 *       acoes: {
 *           novoRegistro: () => ..., proximo: () => ..., excluir: () => ...
 *       }
 *   });
 *   toolbar.mount(document.getElementById('faixa'));
 *
 * O componente SO desenha e dispara: quem guarda o estado (itens, indice,
 * modo) e a tela. Para refletir uma mudanca de estado, altere `.options` e
 * chame `mount()` de novo.
 *
 * Portado de components/SkFormToolbar/ do modulo-manutecao-skms-all-addon,
 * preservando as regras de habilitacao - inclusive os dois bugs de navegacao
 * ja corrigidos la em 2026-11-10, que estao cobertos por teste aqui:
 *   - "Ultimo" continua habilitado quando o formulario esta no registro novo
 *     em branco (indiceAtual === totalRegistros): ainda ha um ultimo registro
 *     de verdade para voltar;
 *   - "Duplicar" exige um registro de VERDADE carregado, nao apenas "estar em
 *     modo formulario".
 *
 * Mudou:
 *   - de objeto de funcoes soltas (`SkFormToolbar.renderizarEsquerda(...)` +
 *     `.renderizarDireita(...)` + `.wire(container, acoes)`) para uma CLASSE
 *     com `options` + `mount(el)`, igual aos demais componentes da lib. A
 *     forma antiga obrigava a tela a concatenar os dois lados na mao, no
 *     markup dela, e a lembrar de chamar `wire()` depois de cada render;
 *   - `renderizarEsquerda`/`renderizarDireita`/`renderizarMenuAcoes` seguem
 *     exportadas como funcoes puras, para quem ja monta o HTML por fora;
 *   - os `<ion-icon>` e `<i data-lucide>` viraram icones inline (amarra #4);
 *   - `.sk-form-toolbar-icon-btn` virou `.sk-toolbar-btn` de
 *     internal/menu.css, compartilhado com o SkGridToolbar - e o menu de
 *     acoes tambem. Na origem, este componente dependia do CSS do
 *     SkGridToolbar para o menu dele nao sair sem estilo, sem declarar isso
 *     em lugar nenhum;
 *   - `item.descricao` do menu e ESCAPADO (ia cru no innerHTML);
 *   - o id do item de acao deixou de passar por `parseInt`: id de acao nao e
 *     necessariamente numero, e `parseInt('abc')` virava NaN silencioso;
 *   - eventos por delegacao no container, ligados uma vez.
 */
import './SkFormToolbar.css';
import {escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';
import {renderMenu, itemDoEvento} from '../../internal/menu.js';

/**
 * @typedef {Object} SkFormToolbarEstado
 * @property {boolean=} somenteLeitura desliga tudo (nem selecionar linha)
 * @property {boolean=} bloqueiaNovo esconde Adicionar e Duplicar, mantendo o
 *   resto - para aba cujos itens vem fechados de um plano
 * @property {boolean=} bloqueiaExcluir esconde Excluir
 * @property {boolean=} temFormulario a aba tem campos visiveis
 * @property {boolean=} emFormulario esta em modo formulario agora
 * @property {boolean=} temRegistroSelecionado ha registro de verdade carregado
 * @property {number=} totalRegistros
 * @property {number=} indiceAtual base 0; igual a totalRegistros quando o
 *   formulario esta num registro novo em branco
 * @property {boolean=} semEngrenagem
 * @property {boolean=} menuAberto
 * @property {Array<{id: string|number, descricao: string}>=} botoesAcao
 */

/**
 * @typedef {Object} SkFormToolbarOptions
 * @augments SkFormToolbarEstado
 * @property {Object<string, Function>=} acoes mapa nomeAcao -> callback:
 *   alternarModo, novoRegistro, primeiro, anterior, proximo, ultimo,
 *   duplicarRegistro, salvarFormularioToolbar, excluir, atualizar,
 *   configurarAbas, alternarMenuBotoes, executarBotaoAcao(id)
 */

function btn(acao, nomeIcone, titulo, opts) {
    const o = opts || {};
    const mod = o.modificador ? ' sk-toolbar-btn--' + o.modificador : '';
    return '<button type="button" class="sk-toolbar-btn' + mod + '" data-acao="' + acao + '" '
        + 'data-sk-tooltip="' + escapeAttr(titulo) + '" aria-label="' + escapeAttr(titulo) + '"'
        + (o.desabilitado ? ' disabled' : '') + '>'
        + icone(nomeIcone) + '</button>';
}

/**
 * Botoes da esquerda: alternar modo + CRUD + navegacao.
 * @param {SkFormToolbarEstado} opts
 * @returns {string}
 */
export function renderizarEsquerda(opts) {
    const o = opts || {};
    const temFormulario = !!o.temFormulario;
    const emFormulario = !!o.emFormulario;
    const temRegistro = !!o.temRegistroSelecionado;
    const podeNovo = !o.bloqueiaNovo;
    const podeExcluir = !o.bloqueiaExcluir;

    const total = o.totalRegistros || 0;
    const indice = o.indiceAtual || 0;
    const ultimoIndiceReal = Math.max(0, total - 1);

    let html = '';

    if (!o.somenteLeitura) {
        if (temFormulario) {
            // Icone fixo (lista), igual a referencia nativa - nao alterna por
            // modo de proposito; so o tooltip muda.
            html += btn('alternarModo', 'clipboard-list',
                emFormulario ? 'Ver como grade' : 'Editar em formulário');
        }
        if (podeNovo) {
            html += btn('novoRegistro', 'plus', 'Adicionar', {modificador: 'destaque'});
        }
        if (temFormulario) {
            const naoPodeVoltar = !(emFormulario && indice > 0);
            html += btn('primeiro', 'skip-back', 'Primeiro', {desabilitado: naoPodeVoltar});
            html += btn('anterior', 'chevron-left', 'Anterior', {desabilitado: naoPodeVoltar});
            html += btn('proximo', 'chevron-right', 'Próximo', {
                desabilitado: !(emFormulario && indice < total)
            });
            // "Ultimo" fica habilitado tambem no registro novo em branco
            // (indice === total): e justamente quando mais se quer voltar para
            // o ultimo registro real.
            html += btn('ultimo', 'skip-forward', 'Último', {
                desabilitado: !(emFormulario && total > 0 && indice !== ultimoIndiceReal)
            });
        }
        if (podeExcluir) {
            html += btn('excluir', 'trash-2', 'Excluir', {
                desabilitado: !temRegistro,
                modificador: 'perigo'
            });
        }
        if (temFormulario && podeNovo) {
            // Duplicar cria registro novo, entao fica atras do mesmo podeNovo
            // do Adicionar; e exige registro de verdade carregado.
            html += btn('duplicarRegistro', 'copy', 'Duplicar', {
                desabilitado: !(emFormulario && temRegistro)
            });
        }
        if (temFormulario) {
            html += btn('salvarFormularioToolbar', 'check', 'Salvar', {desabilitado: !emFormulario});
        }
    }

    html += btn('atualizar', 'refresh-cw', 'Atualizar');
    return html;
}

/**
 * Menu de acoes (reaproveita o menu compartilhado em internal/menu.js).
 * @param {SkFormToolbarEstado} estado
 * @param {boolean=} menuAberto
 * @returns {string}
 */
export function renderizarMenuAcoes(estado, menuAberto) {
    const e = estado || {};
    return '' +
        '<div class="sk-toolbar-menu-wrap">' +
            '<button type="button" class="sk-toolbar-btn" data-acao="alternarMenuBotoes" '
                + 'data-sk-tooltip="Ações" aria-label="Ações" aria-haspopup="menu" '
                + 'aria-expanded="' + (menuAberto ? 'true' : 'false') + '">'
                + icone('more-vertical') + '</button>' +
            renderMenu({itens: e.botoesAcao, aberto: !!menuAberto}) +
        '</div>';
}

/**
 * Botoes da direita: engrenagem + menu de acoes.
 * @param {SkFormToolbarEstado} opts
 * @returns {string}
 */
export function renderizarDireita(opts) {
    const o = opts || {};
    let html = '';
    if (o.semEngrenagem !== true) {
        html += btn('configurarAbas', 'settings', 'Configurar abas');
    }
    if (o.temFormulario) {
        html += renderizarMenuAcoes(o, o.menuAberto);
    }
    return html;
}

export class SkFormToolbar {
    /** @param {SkFormToolbarOptions=} options */
    constructor(options) {
        /** @type {SkFormToolbarOptions} */
        this.options = options || {};
        this._container = null;
        this._onClick = null;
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
        containerEl.innerHTML = '' +
            '<div class="sk-form-toolbar">' +
                '<div class="sk-form-toolbar-esq">' + renderizarEsquerda(this.options) + '</div>' +
                '<div class="sk-form-toolbar-dir">' + renderizarDireita(this.options) + '</div>' +
            '</div>';
    }

    _wireEvents(containerEl) {
        this._onClick = (ev) => {
            const acoes = this.options.acoes || {};

            const item = itemDoEvento(ev, this.options.botoesAcao);
            if (item) {
                ev.stopPropagation();
                if (typeof acoes.executarBotaoAcao === 'function') {
                    acoes.executarBotaoAcao(item.id, item);
                }
                return;
            }

            const btnEl = ev.target.closest('button[data-acao]');
            if (!btnEl || btnEl.disabled) {
                return;
            }
            const nome = btnEl.getAttribute('data-acao');
            if (typeof acoes[nome] === 'function') {
                acoes[nome]();
            }
        };
        containerEl.addEventListener('click', this._onClick);
    }

    destruir() {
        if (this._container && this._onClick) {
            this._container.removeEventListener('click', this._onClick);
        }
        this._container = null;
        this._onClick = null;
    }
}

export default SkFormToolbar;
