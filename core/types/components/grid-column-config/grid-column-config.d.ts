/**
 * @typedef {Object} GridColumnConfigColumn
 * @property {string} field
 * @property {string=} label
 * @property {number=} order base 1, so vale entre as visiveis
 * @property {boolean=} visible default true
 */
/**
 * @typedef {Object} GridColumnConfigData
 * @property {GridColumnConfigColumn[]} columns
 * @property {GridColumnConfigColumn[]=} defaultColumns o que "Restaurar padrao" aplica
 * @property {boolean=} showOnlySelected estado do checkbox de compartilhamento
 */
/**
 * @typedef {Object} GridColumnConfigOptions
 * @property {string=} title titulo do modal (default 'Configuração da grade')
 * @property {string=} subtitle linha abaixo do titulo (ex.: nome da grade)
 * @property {(done: (data: GridColumnConfigData|null, error?: string) => void) => void} load
 * @property {(data: {columns: GridColumnConfigColumn[], showOnlySelected: boolean}, onSuccess: () => void, onError: (message?: string) => void) => void} save
 * @property {(message: string) => void=} onError como o host mostra a falha de
 *   salvar (toast, banner...). Sem isto, a falha so reabilita o botao
 * @property {boolean=} allowSharing habilita o checkbox de
 *   compartilhamento, quando houver backend de preferencia por usuario
 * @property {boolean=} showSharing false esconde o checkbox de
 *   compartilhamento (default true)
 * @property {number=} maxVisible limite de selecionadas; com ele cheio, mover
 *   para "selecionadas" fica bloqueado e a dica `texts.limit` aparece
 * @property {Partial<typeof DEFAULT_TEXTS>=} texts
 * @property {() => void=} onClose
 */
export class GridColumnConfig {
    /** @type {GridColumnConfigOptions} */
    options: GridColumnConfigOptions;
    _overlayEl: HTMLDivElement;
    /** @type {GridColumnConfigColumn[]} */
    _colunas: GridColumnConfigColumn[];
    _colunasPadrao: any;
    _mostrarSomenteSelecionadas: boolean;
    _secoes: {
        columns: boolean;
    };
    _buscaDisponiveis: string;
    _buscaSelecionadas: string;
    /** @type {Object<string, boolean>} */
    _selecaoDisponiveis: {
        [x: string]: boolean;
    };
    /** @type {Object<string, boolean>} */
    _selecaoSelecionadas: {
        [x: string]: boolean;
    };
    _salvando: boolean;
    _onKeyDown: (event: any) => void;
    /** @param {GridColumnConfigOptions} options */
    open(options: GridColumnConfigOptions): void;
    close(): void;
    /** Alias de close(), para simetria com os demais componentes. */
    destroy(): void;
    /** @returns {boolean} */
    isOpen(): boolean;
    _criarOverlay(): void;
    _renderCarregando(): void;
    _renderErro(mensagem: any): void;
    _shell(conteudo: any, comRodape: any): string;
    _renderRodape(): string;
    /** Textos efetivos: default + `options.texts`. */
    get texts(): {
        section: string;
        available: string;
        selected: string;
        emptyAvailable: string;
        emptySelected: string;
        share: string;
        limit: string;
    } & Partial<{
        section: string;
        available: string;
        selected: string;
        emptyAvailable: string;
        emptySelected: string;
        share: string;
        limit: string;
    }>;
    /** Quantas colunas ainda cabem em "selecionadas" (Infinity sem `maxVisible`). */
    _vagas(): number;
    _render(): void;
    _renderSecaoColunas(): string;
    _renderColunaLista(lista: any, titulo: any): string;
    _renderBotaoIcone(tipo: any, b: any): string;
    _itemHtml(coluna: any, lista: any): string;
    _renderListaDisponiveis(): void;
    _renderListaSelecionadas(): void;
    _atualizarBotoes(): void;
    _codigosSelecionadosEm(mapa: any): string[];
    _colunaPorCampo(codigo: any): GridColumnConfigColumn;
    /** Disponiveis saem em ordem ALFABETICA - nao ha ordem a respeitar ali. */
    _colunasDisponiveisFiltradas(): GridColumnConfigColumn[];
    /** Selecionadas saem na ORDEM configurada - e o que a grade vai usar. */
    _colunasSelecionadasFiltradas(): GridColumnConfigColumn[];
    /**
     * UM conjunto de listeners no overlay. Na origem eram 6 listeners por item
     * de lista, religados a cada re-render - e as listas se re-renderizam a
     * cada clique, tecla de busca e movimentacao.
     */
    _wireDelegacao(overlay: any): void;
    _listaDoItem(item: any): any;
    _executarAcao(acao: any, el: any): void;
    _executarMover(acao: any): void;
    _alternarSecao(nome: any, botao: any): void;
    _alternarSelecaoItem(lista: any, codigo: any): void;
    /** Entram no FIM da lista de selecionadas, na ordem em que foram pedidas. */
    _moverParaSelecionadas(codigos: any): void;
    _moverParaDisponiveis(codigos: any): void;
    /**
     * "up" varre do inicio para o fim e "down" do fim para o inicio: com
     * varias linhas selecionadas, varrer no sentido errado faria uma empurrar a
     * outra e o bloco se desmontaria.
     *
     * @param {'top'|'up'|'down'|'bottom'} direcao
     */
    _reordenarSelecionados(direcao: "top" | "up" | "down" | "bottom"): void;
    _lerDadosDrag(event: any): any;
    _limparIndicadoresDrag(): void;
    _wireDragDrop(overlay: any): void;
    /** Reordena antes/depois do alvo - trazendo de disponiveis antes, se preciso. */
    _soltarSobreItemSelecionado(dadosArrastados: any, codigoAlvo: any, antes: any): void;
    _restaurarPadrao(): void;
    _salvar(botaoSalvar: any): void;
}
export namespace GridColumnConfig {
    export { DEFAULT_TEXTS };
}
export default GridColumnConfig;
export type GridColumnConfigColumn = {
    field: string;
    label?: string | undefined;
    /**
     * base 1, so vale entre as visiveis
     */
    order?: number | undefined;
    /**
     * default true
     */
    visible?: boolean | undefined;
};
export type GridColumnConfigData = {
    columns: GridColumnConfigColumn[];
    /**
     * o que "Restaurar padrao" aplica
     */
    defaultColumns?: GridColumnConfigColumn[] | undefined;
    /**
     * estado do checkbox de compartilhamento
     */
    showOnlySelected?: boolean | undefined;
};
export type GridColumnConfigOptions = {
    /**
     * titulo do modal (default 'Configuração da grade')
     */
    title?: string | undefined;
    /**
     * linha abaixo do titulo (ex.: nome da grade)
     */
    subtitle?: string | undefined;
    load: (done: (data: GridColumnConfigData | null, error?: string) => void) => void;
    save: (data: {
        columns: GridColumnConfigColumn[];
        showOnlySelected: boolean;
    }, onSuccess: () => void, onError: (message?: string) => void) => void;
    /**
     * como o host mostra a falha de
     * salvar (toast, banner...). Sem isto, a falha so reabilita o botao
     */
    onError?: ((message: string) => void) | undefined;
    /**
     * habilita o checkbox de
     * compartilhamento, quando houver backend de preferencia por usuario
     */
    allowSharing?: boolean | undefined;
    /**
     * false esconde o checkbox de
     * compartilhamento (default true)
     */
    showSharing?: boolean | undefined;
    /**
     * limite de selecionadas; com ele cheio, mover
     * para "selecionadas" fica bloqueado e a dica `texts.limit` aparece
     */
    maxVisible?: number | undefined;
    texts?: Partial<typeof DEFAULT_TEXTS> | undefined;
    onClose?: (() => void) | undefined;
};
declare namespace DEFAULT_TEXTS {
    let section: string;
    let available: string;
    let selected: string;
    let emptyAvailable: string;
    let emptySelected: string;
    let share: string;
    let limit: string;
}
