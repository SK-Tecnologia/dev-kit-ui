/**
 * tree.js
 * ----------------------------------------------------------------------------
 * Arvore hierarquica renderizada via innerHTML, com chevron de expansao,
 * iconSvg por no, badge generico, classe de texto por status e drag and drop
 * nativo.
 *
 *   const arvore = new Tree({
 *       onNodeSelect: (id, node) => abrirDetalhe(node),
 *       onNodeToggle: (id, expanded) => { ... },
 *       onNodeMove: ({sourceId, targetId}) => mover(sourceId, targetId),
 *       getIcon: (node) => CATALOGO[node.icon] || ''
 *   });
 *   arvore.mount(document.getElementById('arvore'));
 *   arvore.render(raizes, {selectedId: 3, expanded: {}});
 *
 * O innerHTML e deliberado: a arvore da tela de origem passa de mil nos, e
 * manter isso dentro do digest do Angular custava mais que redesenhar.
 *
 * Portado de components/SkTree/SkTree.js do modulo-manutecao-skms-all-addon.
 * E o componente que carregava a AMARRA #1, agora desatada:
 *
 *   ANTES, no HTML gerado:
 *     onclick="window.MmsArvoreAtivosCtrl.selecionarNo('7')"
 *     ondragstart="window.MmsArvoreAtivosCtrl.onDragStart(event,'7')"
 *
 *   AGORA:
 *     <div data-node-id="7">  +  um listener no container, por delegacao
 *
 * Generalizacao (o no era o registro do ERP):
 *   - codMap/codMapPai/filhos -> id/parentId/children;
 *   - `analitica: 'S'` -> `leaf: true`;
 *   - `situacao` + mapa fixo de cores -> `status` + `options.statusClass`
 *     (status -> modificador `danger` | `warning` | `muted`, ou um proprio);
 *   - `camposExtras.CRITICIDADE` + `exibeCritNivel` -> `badge: {text, variant}`;
 *   - `iconeNivel` (chave do catalogo MMS_TRDNIV) -> `icon` (nome de iconSvg da
 *     biblioteca) ou `options.getIcon(node)`;
 *   - `descricao`/`descrProd`/`descrBem` -> `label`.
 *
 * Acessibilidade: o container recebe `role="tree"`, as linhas `treeitem`
 * com `aria-level`/`aria-expanded`, e ha navegacao por teclado com foco
 * itinerante (um so tabindex=0): setas cima/baixo entre linhas visiveis,
 * direita expande (ou desce para o 1o filho), esquerda recolhe (ou sobe para o
 * pai), Home/End, Enter/Espaco selecionam.
 *
 * `context.expanded` NAO e mutado: a arvore guarda uma copia interna e avisa
 * cada troca por `onNodeToggle`. A copia so e refeita quando o host passa um
 * objeto `expanded` DIFERENTE (identidade) - re-render com o mesmo objeto (ou
 * sem nenhum) preserva o que o usuario abriu/fechou.
 *
 * Soltar um no na area vazia do container (fora de qualquer no) emite
 * `onNodeMove({sourceId, targetId: null})`: mover para a raiz, que e o que
 * `TreeDragDrop#moveNode` ja entende.
 * O adaptador do formato Sankhya mora em @sk-tecnologia/dev-kit-ui-sankhya.
 */
import './tree.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

/** Variantes de badge com CSS proprio. */
const BADGE_VARIANTS = ['danger', 'warning', 'info', 'success', 'neutral'];

/**
 * @typedef {Object} TreeBadge
 * @property {string} text
 * @property {'danger'|'warning'|'info'|'success'|'neutral'=} variant default 'neutral'
 * @property {string=} tooltip
 */

/**
 * @typedef {Object} TreeNode
 * @property {string|number} id identidade
 * @property {string|number|null=} parentId
 * @property {TreeNode[]=} children preenchido por TreeStructure#buildTree
 * @property {string=} code mostrado antes do rotulo
 * @property {string=} label rotulo principal
 * @property {boolean=} leaf true = item (folha); senao, agrupador
 * @property {string=} status chave passada a options.statusClass
 * @property {string=} icon nome de iconSvg da biblioteca (ou chave para getIcon)
 * @property {TreeBadge=} badge
 */

/**
 * @typedef {Object} TreeContext
 * @property {string|number|null=} selectedId
 * @property {Object<string, boolean>=} expanded ausente ou true = expandido.
 *   Nao e mutado: a arvore copia (quando a identidade muda) e avisa trocas
 *   por onNodeToggle
 * @property {Object<string, boolean>|null=} visible mapa do filtro (ver
 *   TreeStructure#collectVisibleByFilter); null mostra tudo
 * @property {boolean=} filterActive força tudo expandido
 * @property {boolean=} draggable default true
 */

/**
 * @typedef {Object} TreeOptions
 * @property {(node: TreeNode) => string=} getIcon HTML do ícone do nó. Para
 *   o ícone herdar a cor do status (`statusClass`) e o tamanho/alinhamento
 *   padrão, o elemento raiz devolvido precisa ter a classe `dk-tree-icon`
 *   (ex.: `iconSvg(nome, {className: 'dk-tree-icon'})`)
 * @property {boolean=} dropOnLeaf default true. Com false, soltar SOBRE uma
 *   folha (`leaf: true`) e recusado: a linha nao realca como alvo e
 *   onNodeMove nao e chamado
 * @property {Object<string, string>=} statusClass status -> modificador de classe
 * @property {string=} emptyText texto quando não há nós
 * @property {string=} emptyFilterText texto quando o filtro não encontrou nada
 * @property {string=} untitledText rótulo de nó sem `label`
 * @property {(id: string, node: TreeNode|null) => void=} onNodeSelect
 * @property {(id: string, expanded: boolean) => void=} onNodeToggle
 * @property {(e: {sourceId: string, targetId: string|null}) => void=} onNodeMove
 *   targetId = no sobre o qual soltou; null = soltou na area vazia (raiz)
 */

export class Tree {
    /** @param {TreeOptions=} options */
    constructor(options) {
        /** @type {TreeOptions} */
        this.options = options || {};
        this._container = null;
        /** @type {TreeNode[]} */
        this._arvore = [];
        /** @type {TreeContext} */
        this._contexto = {};
        /** Copia interna de context.expanded - o objeto do host nao e mutado. */
        this._expandidos = {};
        /** O `expanded` do host de onde a copia saiu (para detectar troca). */
        this._expandidosFonte = undefined;
        /** Linha com o foco itinerante (tabindex=0). */
        this._focoId = null;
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
        containerEl.setAttribute('role', 'tree');
        this.render(this._arvore, this._contexto);
    }

    /**
     * @param {TreeNode[]} roots raizes, com `children` ja montado
     * @param {TreeContext=} context
     */
    render(roots, context) {
        this._arvore = roots || [];
        this._contexto = context || {};
        if (this._contexto.expanded !== this._expandidosFonte) {
            this._expandidosFonte = this._contexto.expanded;
            this._expandidos = Object.assign({}, this._contexto.expanded || {});
        }

        const container = this._container;
        if (!container) {
            return;
        }
        // Redesenhar troca o innerHTML: se o foco estava dentro, ele volta
        // para a mesma linha depois.
        const tinhaFoco = typeof document !== 'undefined'
            && container.contains(document.activeElement);

        if (!this._arvore.length) {
            container.innerHTML = '<div class="dk-tree-empty">'
                + escapeHtml(this.options.emptyText || 'Nenhum nó cadastrado.') + '</div>';
            return;
        }

        const html = this._arvore.map((n) => this._htmlNo(n, 0)).join('');

        // Filtro que nao casou com nada devolve string vazia, nao uma arvore
        // vazia - a mensagem precisa ser outra.
        if (this._contexto.filterActive && !html.trim()) {
            container.innerHTML = '<div class="dk-tree-empty">'
                + escapeHtml(this.options.emptyFilterText || 'Nenhum item encontrado para a pesquisa.')
                + '</div>';
            return;
        }

        container.innerHTML = html;
        this._ajustarFoco(tinhaFoco);
    }

    /**
     * Foco itinerante: exatamente uma linha com tabindex=0 - a que tinha o
     * foco, senao a selecionada, senao a primeira.
     */
    _ajustarFoco(devolverFoco) {
        const linhas = this._linhasVisiveis();
        if (!linhas.length) {
            return;
        }
        const porId = (id) => (id == null ? null
            : linhas.find((l) => l.getAttribute('data-node-id') === String(id)) || null);
        const alvo = porId(this._focoId) || porId(this._contexto.selectedId) || linhas[0];
        this._focoId = alvo.getAttribute('data-node-id');
        alvo.setAttribute('tabindex', '0');
        if (devolverFoco) {
            alvo.focus();
        }
    }

    /** @returns {HTMLElement[]} linhas desenhadas, na ordem visual */
    _linhasVisiveis() {
        return this._container
            ? Array.from(this._container.querySelectorAll('.dk-tree-row[data-node-id]'))
            : [];
    }

    _focar(linha) {
        if (!linha) {
            return;
        }
        this._linhasVisiveis().forEach((l) => l.setAttribute('tabindex', '-1'));
        linha.setAttribute('tabindex', '0');
        this._focoId = linha.getAttribute('data-node-id');
        linha.focus();
    }

    /* ---------------------------------------------------------------- render */

    _htmlNo(n, nivel) {
        const ctx = this._contexto;

        if (ctx.visible && !ctx.visible[n.id]) {
            return '';
        }

        // Sob filtro, "tem filhos" passa a significar "tem filho VISIVEL":
        // senao o chevron aparece em no cujos filhos todos foram filtrados.
        let temFilhos = !!(n.children && n.children.length);
        if (temFilhos && ctx.visible) {
            temFilhos = n.children.some((f) => !!ctx.visible[f.id]);
        }

        const expandido = ctx.filterActive ? true : this._expandidos[n.id] !== false;
        const selecionado = ctx.selectedId != null
            && String(ctx.selectedId) === String(n.id);
        const arrastavel = ctx.draggable !== false;
        const ehAgrupador = !n.leaf;
        const idAttr = escapeAttr(n.id);
        const rotulo = this.getLabel(n);

        const mapaStatus = this.options.statusClass || {};
        const modStatus = n.status != null ? mapaStatus[n.status] : null;

        const classesLinha = [
            'dk-tree-row',
            ehAgrupador ? 'dk-tree-row--group' : 'dk-tree-row--leaf',
            selecionado ? 'dk-tree-row--selected' : '',
            modStatus ? 'dk-tree-row--' + modStatus : ''
        ].filter(Boolean).join(' ');

        const chevron = temFilhos
            ? '<button type="button" class="dk-tree-chevron'
                + (expandido ? ' dk-tree-chevron--open' : '') + '" '
                + 'data-toggle="' + idAttr + '" data-dk-tooltip="'
                + (expandido ? 'Recolher' : 'Expandir') + '" '
                + 'aria-label="' + (expandido ? 'Recolher' : 'Expandir') + '" '
                + 'aria-expanded="' + expandido + '">' + iconSvg('chevron-right') + '</button>'
            : '';

        let html = '<div class="dk-tree-node"'
            + (arrastavel ? ' draggable="true" data-drag-id="' + idAttr + '"' : '')
            + '>';

        html += '<div class="' + classesLinha + '" data-node-id="' + idAttr + '" '
                + 'style="--dk-tree-indent:' + (nivel * 28) + 'px" '
                + 'role="treeitem" tabindex="-1" aria-level="' + (nivel + 1) + '" '
                + 'aria-selected="' + selecionado + '"'
                + (temFilhos ? ' aria-expanded="' + expandido + '"' : '') + '>'
            + '<span class="dk-tree-chevron-area">' + chevron + '</span>'
            + this._htmlIcone(n)
            + '<span class="dk-tree-labels">'
                + (n.code != null && n.code !== ''
                    ? '<span class="dk-tree-code">' + escapeHtml(n.code) + '</span>'
                    : '')
                + '<span class="dk-tree-label" data-dk-tooltip="' + escapeAttr(rotulo) + '">'
                    + escapeHtml(rotulo) + '</span>'
            + '</span>'
            + this._htmlBadge(n)
            + '</div>';

        if (temFilhos && expandido) {
            html += '<div class="dk-tree-children" role="group">'
                + n.children.map((f) => this._htmlNo(f, nivel + 1)).join('')
                + '</div>';
        }

        return html + '</div>';
    }

    _htmlIcone(n) {
        const fn = this.options.getIcon;
        let html = typeof fn === 'function' ? fn(n) : '';
        if (!html && n.icon) {
            html = iconSvg(n.icon, {className: 'dk-tree-icon'});
        }
        if (html) {
            return html;
        }
        // Sem ícone, o nó ainda precisa de um marcador: sem ele os rótulos
        // desalinham entre quem tem e quem não tem ícone.
        return '<span class="dk-tree-icon dk-tree-icon--placeholder" aria-hidden="true"></span>';
    }

    _htmlBadge(n) {
        const b = n.badge;
        if (!b || b.text == null || b.text === '') {
            return '';
        }
        const variant = BADGE_VARIANTS.indexOf(b.variant) >= 0 ? b.variant : 'neutral';
        return '<span class="dk-tree-badge dk-tree-badge--' + variant + '"'
            + (b.tooltip ? ' data-dk-tooltip="' + escapeAttr(b.tooltip) + '"' : '')
            + '>' + escapeHtml(b.text) + '</span>';
    }

    /**
     * Rotulo exibido. O `id` nunca aparece na UI.
     *
     * @param {TreeNode} n
     * @returns {string}
     */
    getLabel(n) {
        if (n && n.label != null && n.label !== '') {
            return String(n.label);
        }
        return this.options.untitledText || '(sem descrição)';
    }

    /* --------------------------------------------------------------- eventos */

    _on(el, tipo, fn) {
        el.addEventListener(tipo, fn);
        this._listeners.push({el, tipo, fn});
    }

    /**
     * Um listener por tipo no container, que sobrevive ao innerHTML ser
     * refeito. Substitui os seis handlers inline por no da origem.
     */
    _wireDelegacao(containerEl) {
        this._on(containerEl, 'click', (ev) => {
            const btn = ev.target.closest('[data-toggle]');
            if (btn) {
                ev.stopPropagation();
                this._alternarExpansao(btn.getAttribute('data-toggle'));
                return;
            }
            const linha = ev.target.closest('[data-node-id]');
            if (linha) {
                this._focoId = linha.getAttribute('data-node-id');
                this._selecionar(linha.getAttribute('data-node-id'));
            }
        });

        this._on(containerEl, 'keydown', (ev) => this._teclado(ev));

        this._on(containerEl, 'dragstart', (ev) => {
            const no = ev.target.closest('[data-drag-id]');
            if (!no) {
                return;
            }
            ev.stopPropagation();
            ev.dataTransfer.setData('text/plain', no.getAttribute('data-drag-id'));
            ev.dataTransfer.effectAllowed = 'move';
            no.classList.add('dk-tree-node--dragging');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const no = ev.target.closest('[data-drag-id]');
            if (no) {
                no.classList.remove('dk-tree-node--dragging');
            }
            this.clearDragOver();
        });

        this._on(containerEl, 'dragover', (ev) => {
            const no = ev.target.closest('[data-drag-id]');
            if (!no) {
                // Area vazia do container = soltar na raiz.
                if (this._contexto.draggable !== false && this._arvore.length) {
                    ev.preventDefault();
                    if (ev.dataTransfer) {
                        ev.dataTransfer.dropEffect = 'move';
                    }
                    this.clearDragOver();
                    containerEl.classList.add('dk-tree--drop-root');
                }
                return;
            }
            if (!this._aceitaDropEm(no)) {
                // Sem preventDefault o navegador mostra o cursor de "proibido".
                ev.stopPropagation();
                this.clearDragOver();
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            ev.dataTransfer.dropEffect = 'move';
            this.clearDragOver();
            no.classList.add('dk-tree-node--drop-target');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const no = ev.target.closest('[data-drag-id]');
            if (no) {
                no.classList.remove('dk-tree-node--drop-target');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const no = ev.target.closest('[data-drag-id]');
            if (!no && (this._contexto.draggable === false || !this._arvore.length)) {
                return;
            }
            if (no && !this._aceitaDropEm(no)) {
                ev.stopPropagation();
                this.clearDragOver();
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            this.clearDragOver();

            const sourceId = ev.dataTransfer.getData('text/plain');
            const targetId = no ? no.getAttribute('data-drag-id') : null;
            if (!sourceId || String(sourceId) === String(targetId)) {
                return;
            }
            if (typeof this.options.onNodeMove === 'function') {
                this.options.onNodeMove({sourceId, targetId});
            }
        });
    }

    /** `dropOnLeaf: false` recusa folha como destino. */
    _aceitaDropEm(noEl) {
        if (this.options.dropOnLeaf !== false) {
            return true;
        }
        const node = this.findNode(noEl.getAttribute('data-drag-id'));
        return !(node && node.leaf);
    }

    /**
     * Posicao e altura de cada linha DESENHADA (nos recolhidos ou filtrados
     * ficam de fora), para alinhar outro componente as linhas da arvore (ex.:
     * as barras de um PlanningTimeline ao lado). `top` e relativo ao topo do
     * conteudo do container (ja somado o scrollTop), em px.
     *
     * O atributo `data-node-id` na `.dk-tree-row` e contrato estavel da lib:
     * quem precisar medir por fora pode usar
     * `container.querySelector('.dk-tree-row[data-node-id="7"]')`.
     *
     * @returns {Object<string, {top: number, height: number}>} id (texto) -> metricas
     */
    getRowMetrics() {
        const metricas = {};
        if (!this._container) {
            return metricas;
        }
        const base = this._container.getBoundingClientRect();
        const rolagem = this._container.scrollTop || 0;
        this._linhasVisiveis().forEach((linha) => {
            const r = linha.getBoundingClientRect();
            metricas[linha.getAttribute('data-node-id')] = {
                top: r.top - base.top + rolagem,
                height: r.height
            };
        });
        return metricas;
    }

    /** Remove o realce de alvo de qualquer nó. */
    clearDragOver() {
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.dk-tree-node--drop-target')
            .forEach((el) => el.classList.remove('dk-tree-node--drop-target'));
        this._container.classList.remove('dk-tree--drop-root');
    }

    /* --------------------------------------------------------------- teclado */

    _teclado(ev) {
        const linha = ev.target.closest('.dk-tree-row[data-node-id]');
        if (!linha || (ev.target.closest('[data-toggle]') && (ev.key === 'Enter' || ev.key === ' '))) {
            // No chevron, Enter/Espaco ficam com o <button> (expandir).
            return;
        }
        const id = linha.getAttribute('data-node-id');
        const linhas = this._linhasVisiveis();
        const idx = linhas.indexOf(linha);
        const chevron = linha.querySelector('[data-toggle]');
        const aberto = linha.getAttribute('aria-expanded') === 'true';

        let tratado = true;
        switch (ev.key) {
            case 'ArrowDown':
                this._focar(linhas[idx + 1]);
                break;
            case 'ArrowUp':
                this._focar(linhas[idx - 1]);
                break;
            case 'Home':
                this._focar(linhas[0]);
                break;
            case 'End':
                this._focar(linhas[linhas.length - 1]);
                break;
            case 'ArrowRight':
                if (chevron && !aberto) {
                    this._focoId = id;
                    this._alternarExpansao(id);
                    this._focar(this._linhaPorId(id));
                } else if (chevron && aberto) {
                    this._focar(linhas[idx + 1]);
                }
                break;
            case 'ArrowLeft':
                if (chevron && aberto && !this._contexto.filterActive) {
                    this._focoId = id;
                    this._alternarExpansao(id);
                    this._focar(this._linhaPorId(id));
                } else {
                    // .dk-tree-row < .dk-tree-node < .dk-tree-children < .dk-tree-node (pai)
                    const grupo = linha.parentElement && linha.parentElement.parentElement;
                    const pai = grupo && grupo.classList.contains('dk-tree-children') ? grupo.parentElement : null;
                    this._focar(pai ? pai.querySelector(':scope > .dk-tree-row') : null);
                }
                break;
            case 'Enter':
            case ' ':
                this._focoId = id;
                this._selecionar(id);
                break;
            default:
                tratado = false;
        }
        if (tratado) {
            ev.preventDefault();
        }
    }

    _linhaPorId(id) {
        return this._linhasVisiveis().find((l) => l.getAttribute('data-node-id') === String(id)) || null;
    }

    _selecionar(id) {
        if (typeof this.options.onNodeSelect === 'function') {
            this.options.onNodeSelect(id, this.findNode(id));
        }
    }

    _alternarExpansao(id) {
        // Copia interna: o objeto `expanded` do host fica intacto. Quem quiser
        // persistir/controlar o estado escuta onNodeToggle.
        const novo = this._expandidos[id] === false;
        this._expandidos = Object.assign({}, this._expandidos, {[id]: novo});

        if (typeof this.options.onNodeToggle === 'function') {
            this.options.onNodeToggle(id, novo);
        }
        this.render(this._arvore, this._contexto);
    }

    /**
     * Busca em largura na arvore montada. Compara o id por texto.
     * @param {string|number} id
     * @returns {TreeNode|null}
     */
    findNode(id) {
        let fila = this._arvore.slice();
        while (fila.length) {
            const atual = fila.shift();
            if (String(atual.id) === String(id)) {
                return atual;
            }
            fila = fila.concat(atual.children || []);
        }
        return null;
    }

    _soltarListeners() {
        this._listeners.forEach(({el, tipo, fn}) => el.removeEventListener(tipo, fn));
        this._listeners = [];
    }

    destroy() {
        this._soltarListeners();
        this._container = null;
    }
}

export default Tree;
