/**
 * SkTree.js
 * ----------------------------------------------------------------------------
 * Arvore hierarquica renderizada via innerHTML, com chevron de expansao,
 * icone por nivel, badge de criticidade, cor de texto por situacao e drag and
 * drop nativo.
 *
 *   const arvore = new SkTree({
 *       onSelecionarNo: (codMap, no) => abrirDetalhe(no),
 *       onAlternarExpansao: (codMap, expandido) => { ... },
 *       onMoverNo: ({arrastado, alvo}) => mover(arrastado, alvo),
 *       iconeNivel: (chave) => CATALOGO[chave] || ''
 *   });
 *   arvore.mount(document.getElementById('arvore'));
 *   arvore.render(raizes, {selecionadoCodMap: 3, expandido: {}});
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
 *     ondrop="window.MmsArvoreAtivosCtrl.onDrop(event,'7')"
 *
 *   AGORA:
 *     <div data-cod-map="7">  +  um listener no container, por delegacao
 *
 * O motivo original do inline era legitimo (atributo HTML roda fora do escopo
 * do controller Angular), mas obrigava a tela a publicar um objeto global com
 * nome especifico - e so UM, entao duas arvores na mesma tela era impossivel.
 *
 * Outras mudancas:
 *   - `window.MmsArvoreAtivos.NivelIcones`, consultado direto para o icone de
 *     nivel, virou `options.iconeNivel(chave) -> string`. O catalogo em si vai
 *     para @sk-ui/sankhya: a chave dele e a coluna MMS_TRDNIV.ICONE;
 *   - AMARRA #4: as ~16 utilitarias Tailwind do markup (`flex items-center
 *     py-3 pr-4`, `bg-[#dcfce7]`, `border-l-[3px]`, `truncate`...) viraram
 *     CSS proprio `.sk-tree-*`, e os `<ion-icon>` viraram icone inline;
 *   - a indentacao saiu de `style="padding-left:Npx"` inline para
 *     `--sk-tree-indent`, que o host consegue sobrescrever;
 *   - `render()` recebia o id do container no construtor e fazia
 *     `getElementById` a cada chamada; agora o elemento e guardado no
 *     `mount()`, como nos demais componentes;
 *   - as cores de situacao (`#ef4444`, `#d97706`) saíram de um mapa literal
 *     no JS para `options.classePorSituacao` + CSS, e o `aplicarCorIcone()`,
 *     que injetava `style="color:…"` por manipulacao de string no HTML do
 *     icone, sumiu junto.
 */
import './SkTree.css';
import {escapeHtml, escapeAttr} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

/** Situacao -> modificador de classe. Era um mapa de hex literal no JS. */
const CLASSE_POR_SITUACAO = {
    INATIVO: 'inativo',
    REFORMA: 'reforma'
};

/** Criticidade -> rotulo e modificador. */
const CRITICIDADES = {
    A: 'a',
    B: 'b',
    C: 'c'
};

/**
 * @typedef {Object} SkTreeNo
 * @property {string|number} codMap identidade
 * @property {string|number=} codMapPai
 * @property {SkTreeNo[]=} filhos preenchido por SkTreeEstrutura#construirArvore
 * @property {string=} codigo mostrado antes da descricao
 * @property {string=} descricao rotulo principal
 * @property {string=} descrProd fallback de rotulo em no analitico
 * @property {string=} descrBem idem
 * @property {string=} analitica 'S' = item (folha); diferente disso, agrupador
 * @property {string=} situacao INATIVO, REFORMA, DESATIVADO...
 * @property {string=} iconeNivel chave passada a options.iconeNivel
 * @property {string=} exibeCritNivel 'N' esconde o badge de criticidade
 * @property {Object=} camposExtras camposExtras.CRITICIDADE alimenta o badge
 */

/**
 * @typedef {Object} SkTreeContexto
 * @property {string|number|null=} selecionadoCodMap
 * @property {Object<string, boolean>=} expandido ausente ou true = expandido
 * @property {Object<string, boolean>|null=} visiveis mapa do filtro (ver
 *   SkTreeEstrutura#coletarVisiveisPorFiltro); null mostra tudo
 * @property {boolean=} filtroAtivo força tudo expandido
 * @property {boolean=} arrastavel default true
 */

/**
 * @typedef {Object} SkTreeOptions
 * @property {(chave: string) => string=} iconeNivel HTML do ícone de nível
 * @property {Object<string, string>=} classePorSituacao
 * @property {string=} vazio texto quando não há nós
 * @property {string=} vazioFiltro texto quando o filtro não encontrou nada
 * @property {(codMap: string, no: SkTreeNo|null) => void=} onSelecionarNo
 * @property {(codMap: string, expandido: boolean) => void=} onAlternarExpansao
 * @property {(e: {arrastado: string, alvo: string|null}) => void=} onMoverNo
 */

export class SkTree {
    /** @param {SkTreeOptions=} options */
    constructor(options) {
        /** @type {SkTreeOptions} */
        this.options = options || {};
        this._container = null;
        /** @type {SkTreeNo[]} */
        this._arvore = [];
        /** @type {SkTreeContexto} */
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
        this.render(this._arvore, this._contexto);
    }

    /**
     * @param {SkTreeNo[]} arvore raizes, com `filhos` ja montado
     * @param {SkTreeContexto=} contexto
     */
    render(arvore, contexto) {
        this._arvore = arvore || [];
        this._contexto = contexto || {};

        const container = this._container;
        if (!container) {
            return;
        }

        if (!this._arvore.length) {
            container.innerHTML = '<div class="sk-tree-vazio">'
                + escapeHtml(this.options.vazio || 'Nenhum nó cadastrado.') + '</div>';
            return;
        }

        const html = this._arvore.map((n) => this._htmlNo(n, 0)).join('');

        // Filtro que nao casou com nada devolve string vazia, nao uma arvore
        // vazia - a mensagem precisa ser outra.
        if (this._contexto.filtroAtivo && !html.trim()) {
            container.innerHTML = '<div class="sk-tree-vazio">'
                + escapeHtml(this.options.vazioFiltro || 'Nenhum item encontrado para a pesquisa.')
                + '</div>';
            return;
        }

        container.innerHTML = html;
    }

    /* ---------------------------------------------------------------- render */

    _htmlNo(n, nivel) {
        const ctx = this._contexto;

        if (ctx.visiveis && !ctx.visiveis[n.codMap]) {
            return '';
        }

        // Sob filtro, "tem filhos" passa a significar "tem filho VISIVEL":
        // senao o chevron aparece em no cujos filhos todos foram filtrados.
        let temFilhos = !!(n.filhos && n.filhos.length);
        if (temFilhos && ctx.visiveis) {
            temFilhos = n.filhos.some((f) => !!ctx.visiveis[f.codMap]);
        }

        const expandido = ctx.filtroAtivo ? true : (ctx.expandido || {})[n.codMap] !== false;
        const selecionado = ctx.selecionadoCodMap != null
            && String(ctx.selecionadoCodMap) === String(n.codMap);
        const arrastavel = ctx.arrastavel !== false;
        const ehAgrupador = n.analitica !== 'S';
        const codAttr = escapeAttr(n.codMap);
        const rotulo = escapeHtml(this.rotuloNo(n));
        const rotuloAttr = escapeAttr(this.rotuloNo(n));

        const mapaSituacao = this.options.classePorSituacao || CLASSE_POR_SITUACAO;
        const modSituacao = mapaSituacao[n.situacao];

        const classesLinha = [
            'sk-tree-linha',
            ehAgrupador ? 'sk-tree-linha--agrupador' : 'sk-tree-linha--item',
            selecionado ? 'sk-tree-linha--selecionada' : '',
            n.situacao === 'DESATIVADO' ? 'sk-tree-linha--desativada' : '',
            modSituacao ? 'sk-tree-linha--' + modSituacao : ''
        ].filter(Boolean).join(' ');

        const chevron = temFilhos
            ? '<button type="button" class="sk-tree-chevron'
                + (expandido ? ' sk-tree-chevron--aberto' : '') + '" '
                + 'data-expandir="' + codAttr + '" data-sk-tooltip="'
                + (expandido ? 'Recolher' : 'Expandir') + '" '
                + 'aria-label="' + (expandido ? 'Recolher' : 'Expandir') + '" '
                + 'aria-expanded="' + expandido + '">' + icone('chevron-right') + '</button>'
            : '';

        let html = '<div class="sk-tree-no"'
            + (arrastavel ? ' draggable="true" data-arrastavel="' + codAttr + '"' : '')
            + '>';

        html += '<div class="' + classesLinha + '" data-cod-map="' + codAttr + '" '
                + 'style="--sk-tree-indent:' + (nivel * 28) + 'px" '
                + 'role="treeitem" aria-selected="' + selecionado + '">'
            + '<span class="sk-tree-chevron-area">' + chevron + '</span>'
            + this._htmlIconeNivel(n)
            + '<span class="sk-tree-rotulos">'
                + (n.codigo
                    ? '<span class="sk-tree-codigo">' + escapeHtml(n.codigo) + '</span>'
                    : '')
                + '<span class="sk-tree-descricao" data-sk-tooltip="' + rotuloAttr + '">'
                    + rotulo + '</span>'
            + '</span>'
            + this._htmlCriticidade(n)
            + '</div>';

        if (temFilhos && expandido) {
            html += '<div class="sk-tree-filhos">'
                + n.filhos.map((f) => this._htmlNo(f, nivel + 1)).join('')
                + '</div>';
        }

        return html + '</div>';
    }

    _htmlIconeNivel(n) {
        const fn = this.options.iconeNivel;
        const html = typeof fn === 'function' ? fn(n.iconeNivel) : '';
        if (html) {
            return html;
        }
        // Sem catálogo de ícones, o nó ainda precisa de um marcador: sem ele os
        // rótulos desalinham entre quem tem e quem não tem ícone.
        return '<span class="sk-tree-nivel-icone sk-tree-nivel-icone--fallback" aria-hidden="true"></span>';
    }

    _htmlCriticidade(n) {
        // A flag vem do nivel (MMS_TRDNIV.EXIBECRIT, achatada no no). Default
        // permissivo: so 'N' explicito esconde, para ambiente onde a coluna
        // ainda nao existe continuar mostrando.
        if (n.exibeCritNivel === 'N') {
            return '';
        }
        const valor = n.camposExtras && n.camposExtras.CRITICIDADE;
        const mod = CRITICIDADES[valor];
        if (!mod) {
            return '';
        }
        return '<span class="sk-tree-criticidade sk-tree-criticidade--' + mod + '" '
            + 'data-sk-tooltip="Criticidade ' + valor + '">' + valor + '</span>';
    }

    /**
     * Rotulo exibido: a DESCRICAO de negocio. Em no analitico cai para
     * descrProd/descrBem. `codMap` nunca aparece na UI - e agrupamento interno.
     *
     * @param {SkTreeNo} n
     * @returns {string}
     */
    rotuloNo(n) {
        if (n.descricao) {
            return n.descricao;
        }
        if (n.analitica === 'S') {
            return n.descrProd || n.descrBem || '(sem descrição)';
        }
        return '(sem descrição)';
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
            const btn = ev.target.closest('[data-expandir]');
            if (btn) {
                ev.stopPropagation();
                this._alternarExpansao(btn.getAttribute('data-expandir'));
                return;
            }
            const linha = ev.target.closest('[data-cod-map]');
            if (linha) {
                this._selecionar(linha.getAttribute('data-cod-map'));
            }
        });

        this._on(containerEl, 'dragstart', (ev) => {
            const no = ev.target.closest('[data-arrastavel]');
            if (!no) {
                return;
            }
            ev.stopPropagation();
            ev.dataTransfer.setData('text/plain', no.getAttribute('data-arrastavel'));
            ev.dataTransfer.effectAllowed = 'move';
            no.classList.add('sk-tree-no--arrastando');
        });

        this._on(containerEl, 'dragend', (ev) => {
            const no = ev.target.closest('[data-arrastavel]');
            if (no) {
                no.classList.remove('sk-tree-no--arrastando');
            }
            this.limparDragOver();
        });

        this._on(containerEl, 'dragover', (ev) => {
            const no = ev.target.closest('[data-arrastavel]');
            if (!no) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            ev.dataTransfer.dropEffect = 'move';
            this.limparDragOver();
            no.classList.add('sk-tree-no--alvo');
        });

        this._on(containerEl, 'dragleave', (ev) => {
            const no = ev.target.closest('[data-arrastavel]');
            if (no) {
                no.classList.remove('sk-tree-no--alvo');
            }
        });

        this._on(containerEl, 'drop', (ev) => {
            const no = ev.target.closest('[data-arrastavel]');
            if (!no) {
                return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            this.limparDragOver();

            const arrastado = ev.dataTransfer.getData('text/plain');
            const alvo = no.getAttribute('data-arrastavel');
            if (!arrastado || String(arrastado) === String(alvo)) {
                return;
            }
            if (typeof this.options.onMoverNo === 'function') {
                this.options.onMoverNo({arrastado, alvo});
            }
        });
    }

    /** Remove o realce de alvo de qualquer nó — inclusive de outra árvore. */
    limparDragOver() {
        if (!this._container) {
            return;
        }
        this._container.querySelectorAll('.sk-tree-no--alvo')
            .forEach((el) => el.classList.remove('sk-tree-no--alvo'));
    }

    _selecionar(codMap) {
        if (typeof this.options.onSelecionarNo === 'function') {
            this.options.onSelecionarNo(codMap, this.encontrarNo(codMap));
        }
    }

    _alternarExpansao(codMap) {
        const ctx = this._contexto;
        if (!ctx.expandido) {
            ctx.expandido = {};
        }
        const novo = ctx.expandido[codMap] === false;
        ctx.expandido[codMap] = novo;

        if (typeof this.options.onAlternarExpansao === 'function') {
            this.options.onAlternarExpansao(codMap, novo);
        }
        this.render(this._arvore, ctx);
    }

    /**
     * Busca em profundidade na arvore montada.
     * @param {string|number} codMap
     * @returns {SkTreeNo|null}
     */
    encontrarNo(codMap) {
        let fila = this._arvore.slice();
        while (fila.length) {
            const atual = fila.shift();
            if (String(atual.codMap) === String(codMap)) {
                return atual;
            }
            fila = fila.concat(atual.filhos || []);
        }
        return null;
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

export default SkTree;
