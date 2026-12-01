/**
 * @typedef {Object} DataGridColumn
 * @property {string} field chave da linha
 * @property {string=} label cabecalho
 * @property {number=} order
 * @property {boolean=} visible default true
 * @property {boolean=} editable celula vira input numerico
 * @property {boolean=} sortable false desliga a ordenacao so desta coluna
 * @property {number=} defaultWidth
 * @property {(row: Object) => string=} format
 * @property {boolean=} html trata o retorno de `format` como HTML em vez de
 *   texto. Opt-in explicito - o default escapa
 */
/**
 * @typedef {Object} DataGridRowAction
 * @property {string} icon nome do iconSvg do registry
 * @property {string=} title tooltip/aria-label
 * @property {'danger'=} variant
 * @property {(row: Object) => void=} onClick
 */
/**
 * @typedef {Object} DataGridOptions
 * @property {DataGridColumn[]=} columns
 * @property {Object[]=} rows
 * @property {string=} emptyText default 'Nenhum registro'
 * @property {string=} storageKey guarda a largura das colunas no
 *   localStorage; sem isso o resize fica so em memoria
 * @property {string=} storagePrefix prefixo da chave no localStorage
 *   (default 'dk-data-grid-col-widths-'); a chave final e
 *   `storagePrefix + storageKey`. Util para manter larguras ja salvas com
 *   outro prefixo (ex.: o do addon de origem)
 * @property {boolean=} plain visual "catálogo": linhas mais altas e limpas
 * @property {boolean=} resizable default !plain
 * @property {boolean=} filterable default !plain
 * @property {boolean=} sortable default true
 * @property {boolean=} reorderableColumns default false; exige onColumnReorder
 * @property {boolean=} multiSelect liga a coluna de checkbox
 * @property {(string|number)[]=} selectedRowKeys
 * @property {string|number|null=} selectedRowKey
 * @property {Object<string, *>|((rows: Object[]) => Object<string, *>)=} totals
 * @property {(row: Object) => (string|number)=} getRowKey default row.id
 * @property {(linha: Object) => Array<DataGridRowAction>=} rowActions
 * @property {(field: string, state: import('../column-filter/column-filter.js').ColumnFilterState|null) => void=} onFilter
 * @property {(sort: {field: string, direction: 'asc'|'desc'}|null) => void=} onSort
 * @property {() => void=} onConfigure
 * @property {(row: Object, field: string, newValue: number|null) => void=} onCellEdit
 * @property {(row: Object|null) => void=} onRowSelect
 * @property {(row: Object) => void=} onRowOpen duplo clique
 * @property {(keys: string[]) => void=} onSelectionChange
 * @property {(newOrder: string[]) => void=} onColumnReorder
 */
export class DataGrid {
    /** @param {DataGridOptions=} options */
    constructor(options?: DataGridOptions | undefined);
    /** @type {DataGridOptions} */
    options: DataGridOptions;
    /** Estado do filtro por coluna, indexado por field. */
    filters: {};
    _columnFilterPopover: ColumnFilter;
    _larguras: {};
    _largurasCarregadas: boolean;
    _resizeState: {
        field: any;
        startX: any;
        startWidth: any;
    };
    _ordenacao: {
        field: any;
        direction: string;
    } | {
        field: any;
        direction: string;
    };
    _containerEl: any;
    _listeners: any[];
    _onMoveDoc: (event: any) => void;
    _onUpDoc: () => void;
    /** @param {HTMLElement} containerEl */
    mount(containerEl: HTMLElement): void;
    _chaveLinha(linha: any): any;
    _colunasVisiveis(): DataGridColumn[];
    _colunaPorCampo(field: any): DataGridColumn;
    /** Texto da celula - o retorno de `format` tambem e texto, salvo html:true. */
    _valorFormatado(coluna: any, linha: any): any;
    /**
     * Texto PURO da celula, para filtro por condicao e rotulo do funil. Com
     * `html: true` o `format` devolve markup (ex.: renderBadge): as tags saem
     * e as entidades basicas voltam a caractere, senao o funil listaria
     * `<span class=...>` e "contem 'span'" casaria toda linha.
     */
    _textoPlano(coluna: any, linha: any): any;
    _celulaHtml(coluna: any, linha: any): any;
    /**
     * `linha` passa no filtro de UMA coluna se passar nos dois criterios,
     * combinados por E:
     *   - condicao/conditionValue: comparacao numerica quando os dois lados
     *     parseiam como numero, textual sobre o valor JA FORMATADO (o mesmo
     *     texto que a celula mostra) caso contrario. `vazio`/`nao_vazio`
     *     ignoram conditionValue; sem conditionValue preenchido, este criterio
     *     nao filtra nada;
     *   - selectedValues: null = todos; array = so passam as linhas cujo
     *     valor BRUTO esteja na lista.
     */
    _passaColumnFilter(coluna: any, linha: any, filtro: any): boolean;
    /**
     * @param {{excluirCampo?: string}=} opts `excluirCampo` ignora o filtro da
     *   propria coluna - usado pelo funil para contar valores considerando so
     *   os filtros DAS OUTRAS colunas, igual ao Excel.
     */
    _linhasFiltradas(opts?: {
        excluirCampo?: string;
    } | undefined): any[];
    _ordenavel(coluna: any): boolean;
    /** nenhuma -> ASC -> DESC -> nenhuma; volta para ASC se o campo mudou. */
    _alternarOrdenacao(field: any): void;
    /** Filtradas + ordenadas pelo valor BRUTO (nao pelo `format`). */
    _linhasExibidas(): any[];
    _chaveArmazenamento(): string;
    _carregarLargurasSeNecessario(): void;
    _salvarLarguras(): void;
    _larguraDe(coluna: any): any;
    _redimensionavel(): boolean;
    _filtravel(): boolean;
    _reordenavelColunas(): boolean;
    _selecaoMultiplaAtiva(): boolean;
    _chavesSelecionadas(): string[];
    /**
     * Largura inline do <th>/<td>. SEM `max-width` de proposito: com max-width
     * travado igual a width, a tabela ficava presa na soma das colunas e
     * sobrava um vazio a direita sempre que o container ficasse mais largo
     * (ex.: ao esconder a sidebar). width/min-width sao o PISO; sem max-width
     * a coluna cresce para preencher a sobra.
     */
    _estiloLarguraColuna(coluna: any): string;
    _renderHTML(): string;
    _renderTh(coluna: any): string;
    _renderThSelecao(linhas: any): string;
    /** Colunas extras sem largura propria - entram nos colspan. */
    _colunasExtras(temConfig: any): number;
    _renderCorpo(colunas: any, linhas: any, temConfig: any): string;
    _renderTd(coluna: any, linha: any, chaveAttr: any): string;
    _renderAcoesLinha(linha: any, chaveAttr: any): string;
    /** @returns {Object|null} */
    _totaisCalculados(linhas: any): any | null;
    /** <tfoot> opcional - mesma largura/visibilidade do <thead>, para alinhar. */
    _renderRodape(colunas: any, linhas: any, temConfig: any): string;
    /** `indeterminate` nao e atributo HTML - so existe como propriedade. */
    _ajustarIndeterminado(containerEl: any): void;
    _on(el: any, tipo: any, fn: any, captura: any): void;
    /**
     * TODOS os eventos por delegacao no container, ligados uma vez. Na origem
     * eram oito varreduras de `querySelectorAll` dando addEventListener item a
     * item, refeitas a cada `mount()` - e `mount()` roda a cada selecao,
     * filtro, ordenacao e edicao de celula.
     */
    _wireDelegacao(containerEl: any): void;
    _aoClicar(ev: any): void;
    _aoDuploClique(ev: any): void;
    _aoMudar(ev: any): void;
    _aoMouseDown(ev: any): void;
    _linhaPorChave(chave: any): any;
    /**
     * Os listeners de `document` so existem enquanto ha arrasto. Na origem,
     * `_bindResizeGlobal()` rodava no construtor e deixava dois listeners em
     * `document` por instancia, para sempre.
     */
    _iniciarResize(field: any, startX: any, startWidth: any): void;
    _encerrarResize(): void;
    /** Durante o arrasto so o estilo inline muda - nada de re-render. */
    _aplicarLarguraNoDom(field: any, largura: any): void;
    /**
     * Abre o funil da coluna. Os VALORES distintos (e a contagem) saem das
     * linhas filtradas por TODAS AS OUTRAS colunas - mesmo comportamento do
     * autofiltro do Excel, onde a lista de uma coluna reflete os filtros ja
     * aplicados nas demais.
     */
    _abrirColumnFilter(coluna: any, ancora: any): void;
    _selecionarLinha(chave: any): void;
    _marcarSelecao(): void;
    _executarAcaoLinha(indice: any, chave: any): void;
    /**
     * "Selecionar todas" so afeta as linhas EXIBIDAS agora: marcar acrescenta
     * so essas, desmarcar remove so essas - o que estava marcado fora do
     * filtro atual continua marcado.
     */
    _alternarTodas(marcar: any): void;
    _alternarLinhaMultipla(chave: any, marcar: any): void;
    /** A grade nao guarda esse estado: avisa e re-renderiza com o que voltar. */
    _notificarSelecaoMultipla(novasChaves: any): void;
    _limparIndicadoresDragColuna(): void;
    _wireDragColunas(containerEl: any): void;
    /**
     * Calcula a nova ordem e avisa o host. A grade NAO persiste nem
     * re-renderiza sozinha - quem a criou decide onde guardar.
     */
    _moverColuna(codigoOrigem: any, codigoAlvo: any, antes: any): void;
    _soltarListeners(): void;
    /** Solta tudo: delegacao, listeners de arrasto e o popover de filtro. */
    destroy(): void;
}
export default DataGrid;
export type DataGridColumn = {
    /**
     * chave da linha
     */
    field: string;
    /**
     * cabecalho
     */
    label?: string | undefined;
    order?: number | undefined;
    /**
     * default true
     */
    visible?: boolean | undefined;
    /**
     * celula vira input numerico
     */
    editable?: boolean | undefined;
    /**
     * false desliga a ordenacao so desta coluna
     */
    sortable?: boolean | undefined;
    defaultWidth?: number | undefined;
    format?: ((row: any) => string) | undefined;
    /**
     * trata o retorno de `format` como HTML em vez de
     * texto. Opt-in explicito - o default escapa
     */
    html?: boolean | undefined;
};
export type DataGridRowAction = {
    /**
     * nome do iconSvg do registry
     */
    icon: string;
    /**
     * tooltip/aria-label
     */
    title?: string | undefined;
    variant?: "danger" | undefined;
    onClick?: ((row: any) => void) | undefined;
};
export type DataGridOptions = {
    columns?: DataGridColumn[] | undefined;
    rows?: any[] | undefined;
    /**
     * default 'Nenhum registro'
     */
    emptyText?: string | undefined;
    /**
     * guarda a largura das colunas no
     * localStorage; sem isso o resize fica so em memoria
     */
    storageKey?: string | undefined;
    /**
     * prefixo da chave no localStorage
     * (default 'dk-data-grid-col-widths-'); a chave final e
     * `storagePrefix + storageKey`. Util para manter larguras ja salvas com
     * outro prefixo (ex.: o do addon de origem)
     */
    storagePrefix?: string | undefined;
    /**
     * visual "catálogo": linhas mais altas e limpas
     */
    plain?: boolean | undefined;
    /**
     * default !plain
     */
    resizable?: boolean | undefined;
    /**
     * default !plain
     */
    filterable?: boolean | undefined;
    /**
     * default true
     */
    sortable?: boolean | undefined;
    /**
     * default false; exige onColumnReorder
     */
    reorderableColumns?: boolean | undefined;
    /**
     * liga a coluna de checkbox
     */
    multiSelect?: boolean | undefined;
    selectedRowKeys?: (string | number)[] | undefined;
    selectedRowKey?: (string | number | null) | undefined;
    totals?: ({
        [x: string]: any;
    } | ((rows: any[]) => {
        [x: string]: any;
    })) | undefined;
    /**
     * default row.id
     */
    getRowKey?: ((row: any) => (string | number)) | undefined;
    rowActions?: ((linha: any) => Array<DataGridRowAction>) | undefined;
    onFilter?: ((field: string, state: import("../column-filter/column-filter.js").ColumnFilterState | null) => void) | undefined;
    onSort?: ((sort: {
        field: string;
        direction: "asc" | "desc";
    } | null) => void) | undefined;
    onConfigure?: (() => void) | undefined;
    onCellEdit?: ((row: any, field: string, newValue: number | null) => void) | undefined;
    onRowSelect?: ((row: any | null) => void) | undefined;
    /**
     * duplo clique
     */
    onRowOpen?: ((row: any) => void) | undefined;
    onSelectionChange?: ((keys: string[]) => void) | undefined;
    onColumnReorder?: ((newOrder: string[]) => void) | undefined;
};
import { ColumnFilter } from '../column-filter/column-filter.js';
