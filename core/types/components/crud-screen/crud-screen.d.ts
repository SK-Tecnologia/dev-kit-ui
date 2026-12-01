export class CrudScreen {
    /** @param {Object=} options */
    constructor(options?: any | undefined);
    options: any;
    _root: ChildNode;
    _mode: string;
    _rows: any[];
    _total: number;
    _page: number;
    _pageSize: any;
    _filters: any;
    _filtersOpen: boolean;
    _selectedKey: string;
    _selectedKeys: any[];
    _record: any;
    _isNew: boolean;
    _gridConfig: any;
    _layout: {
        tabs: any[];
    };
    _linkedConfig: any;
    _listToken: number;
    _listStatus: string;
    _listError: any;
    _configLoaded: Promise<void>;
    _listDirty: boolean;
    _headerHandle: any;
    _store: {
        get(key: string): Promise<any>;
        set(key: string, value: any): Promise<void>;
        remove(key: string): Promise<void>;
    };
    _openToken: number;
    _abasToken: number;
    get texts(): any;
    /** Store em uso (o do host ou o localStorage padrao). */
    get store(): any;
    /** Instancia do LinkedTabs (ou null sem `linkedTabs`). */
    get linkedTabs(): LinkedTabs;
    _key(row: any): string;
    _erro(msg: any): void;
    _sucesso(msg: any): void;
    _modal(): any;
    _searchModal: SearchModal;
    _confirmDialog(): any;
    _confirm: ConfirmDialog;
    _temFormulario(): boolean;
    _ctx(extra: any): any;
    /** @param {HTMLElement} el */
    mount(el: HTMLElement): void;
    _container: any;
    _toolbar: FormToolbar;
    _grid: DataGrid;
    _pagination: Pagination;
    _filterPanel: FilterPanel;
    _linked: LinkedTabs;
    _htmlEsqueleto(): string;
    _slot(nome: any): any;
    _aplicarModo(): void;
    _carregarConfig(): Promise<void>;
    _formSaved: any;
    /** Colunas da grade com a configuracao salva aplicada. */
    getColumns(): any;
    /**
     * Recarrega a listagem (mantem pagina e filtros). Em modo cadastro marca a
     * lista para recarregar na volta.
     * @returns {Promise<void>}
     */
    reload(): Promise<void>;
    _listCtrl: AbortController;
    /** Aplica filtros (volta para a pagina 1) e recarrega. */
    applyFilters(valores: any): Promise<void>;
    /** Filtros aplicados. */
    getFilters(): any;
    /** Abre/fecha a lateral de filtros. */
    toggleFilters(abrir: any): void;
    _renderLista(): void;
    _reordenarColunas(ordem: any): void;
    _indiceAtual(): number;
    _renderToolbar(): void;
    _buttonsOpen: any;
    _menuOpen: any;
    /** Linhas que um botao da tabela recebe: o registro aberto, ou as marcadas/selecionada na listagem. */
    _linhasSelecionadas(): any[];
    /** Abre/fecha o menu "Botões adicionais"; carrega os botoes (tableButtons.load) na primeira vez. */
    _alternarBotoesTabela(): void;
    _buttons: any[];
    /** Engrenagem das abas de vinculo na faixa principal (padrao) em vez de dentro das abas. */
    _configAbasNaFaixa(): boolean;
    _abrirSelecionado(): void;
    _garantirLayout(): Promise<any>;
    _schema: any;
    /** Layout do formulario em uso (esquema + configuracao salva), ou null. */
    getLayout(): {
        tabs: any[];
    };
    /**
     * Abre um registro (linha da grade, ou objeto com a chave).
     * @returns {Promise<boolean>}
     */
    openRecord(row: any): Promise<boolean>;
    /** Abre o formulario em branco (valores de `newRecord()`). */
    newRecord(): Promise<boolean>;
    _duplicar(): void;
    _navegar(para: any): void;
    _recarregarRegistro(): Promise<boolean> | Promise<void>;
    _entrarFormulario(): void;
    /** Volta para a listagem (recarrega se algo mudou). */
    backToList(): Promise<void>;
    /** 'list' | 'form' */
    getMode(): string;
    /** Registro aberto (o objeto mutado pelo formulario) ou null. */
    getRecord(): any;
    /** true se o registro aberto ainda nao foi salvo. */
    isNewRecord(): boolean;
    _descartarCabecalho(): void;
    _renderFormulario(novoRegistro: any): void;
    _renderPainel(): void;
    _panel: DynamicPanel;
    _lerPainel(): void;
    /** Valores do formulario agora (registro + o que esta digitado). */
    getValues(): any;
    _abasBase(): any;
    /** Abas de vinculo com a configuracao salva (titulo, icone, ordem, visivel, campos). */
    getLinkedTabs(incluirOcultas: any): any[];
    _renderAbas(novoRegistro: any): Promise<void>;
    _abasDinamicas: any[];
    /**
     * Salva o registro aberto: le o formulario, valida obrigatorios e
     * `validate`, chama `saveRecord`. O retorno do host (objeto) vira o
     * registro aberto.
     * @returns {Promise<boolean>}
     */
    save(): Promise<boolean>;
    _salvando: boolean;
    /**
     * Exclui o registro aberto (cadastro) ou os selecionados (listagem), com
     * confirmacao.
     * @returns {Promise<boolean>}
     */
    deleteSelected(): Promise<boolean>;
    /**
     * Abre o GridColumnConfig da listagem; salva no store ('grid').
     * "Mostrar apenas as colunas selecionadas para os demais usuarios" fica
     * habilitado com `allowGridSharing` (booleano ou funcao) ou quando o store
     * tem `canShare()` verdadeiro; marcado, grava tambem o padrao global
     * (`store.set('grid', cfg, {scope: 'global'})`).
     */
    openGridConfig(): Promise<void>;
    _gridCfg: GridColumnConfig;
    /** Abre o FieldLayoutEditor do formulario; salva no store ('form'). */
    openFormConfig(): Promise<void>;
    _formEditor: FieldLayoutEditor;
    /** Abre o FieldLayoutEditor das abas de vinculo; salva no store ('linkedTabs'). */
    openLinkedTabsConfig(): void;
    _tabsEditor: FieldLayoutEditor;
    /**
     * Configuracao do cadastro inteiro num editor so (formulario + abas de
     * vinculo), usado pela engrenagem quando os dois sao configuraveis. As
     * secoes do formulario trocam campos entre si (`sharedFields`); cada aba
     * de vinculo tem os proprios campos (FieldLayoutEditor `fieldScope:
     * 'mixed'`). Ao salvar, cada parte vai para o seu destino (formEditor.save
     * ou store 'form'; linkedTabs.editor.save ou store 'linkedTabs').
     */
    openRecordConfig(): Promise<void>;
    _recordEditor: FieldLayoutEditor;
    /** Abas do formulario (esquema + configuracao salva) no formato do editor, sem funcoes. */
    _abasFormularioParaEditor(): any;
    /** Grava o layout do formulario (formEditor.save ou store 'form'). */
    _gravarFormulario(abas: any): Promise<void>;
    _depoisDeGravarFormulario(): void;
    /** Abas dinamicas carregadas (loadTabs) antes de abrir um editor. */
    _garantirAbasDinamicas(): Promise<void>;
    /** Abas de vinculo (com a configuracao salva, ocultas inclusas) no formato do editor. */
    _abasVinculoParaEditor(): any[];
    /** onCreateTab do editor (assistente de nova aba de vinculo), ou undefined. */
    _criarAbaNoEditor(marcar: any): (data: any, ok: any, fail: any) => void;
    /**
     * Grava a configuracao das abas de vinculo: editor.save (o host persiste
     * por conta propria, ex.: abas genericas no servidor com o formato
     * completo, `_source` incluso) ou o store 'linkedTabs'.
     * @returns {Promise<Object>} o que foi salvo (overrides)
     */
    _gravarAbasVinculo(abas: any): Promise<any>;
    _depoisDeGravarAbas(salvo: any): void;
    destroy(): void;
}
export namespace CrudScreen {
    export { DEFAULT_TEXTS };
}
import { LinkedTabs } from '../linked-tabs/linked-tabs.js';
import { SearchModal } from '../search-modal/search-modal.js';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog.js';
import { FormToolbar } from '../form-toolbar/form-toolbar.js';
import { DataGrid } from '../data-grid/data-grid.js';
import { Pagination } from '../pagination/pagination.js';
import { FilterPanel } from '../filter-panel/filter-panel.js';
import { DynamicPanel } from '../dynamic-panel/dynamic-panel.js';
import { GridColumnConfig } from '../grid-column-config/grid-column-config.js';
import { FieldLayoutEditor } from '../field-layout-editor/field-layout-editor.js';
declare const DEFAULT_TEXTS: Readonly<{
    filters: "Filtros";
    newRecord: "Novo registro";
    openRecord: "Abrir registro selecionado";
    backToList: "Voltar para a listagem";
    saved: "Registro salvo com sucesso.";
    deleted: "Registro excluído.";
    deletedMany: "{count} registros excluídos.";
    saveError: "Não foi possível salvar.";
    deleteError: "Não foi possível excluir.";
    loadError: "Não foi possível carregar os registros.";
    openError: "Não foi possível abrir o registro.";
    requiredFields: "Preencha os campos obrigatórios: {fields}.";
    deleteTitle: "Excluir registro";
    deleteMessage: "Deseja excluir o registro selecionado?";
    deleteManyMessage: "Deseja excluir os {count} registros selecionados?";
    deleteConfirm: "Excluir";
    configureGrid: "Configurar grade";
    configureForm: "Configurar formulário";
    configureTabs: "Configurar abas";
    configure: "Configurar";
    formEditorTitle: "Configuração do formulário";
    recordEditorTitle: "Configuração do cadastro";
    tabsEditorTitle: "Configuração das abas";
    defaultTab: "Dados";
    empty: "Nenhum registro";
    loading: "Carregando…";
    errorTitle: "Erro";
    successTitle: "Sucesso";
}>;
export {};
