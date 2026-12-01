/**
 * Toast global. Nao precisa de provider: o core monta/desmonta o elemento em
 * document.body sozinho.
 *
 *   const toast = useToast();
 *   toast.success('Salvo', 'Registro gravado.');
 *
 * @returns {typeof Toast}
 */
export function useToast(): typeof Toast;
/**
 * Liga o tooltip global (atributo data-dk-tooltip) enquanto o componente
 * estiver montado. Pode ser chamado em mais de um componente: o hook conta as
 * referencias e so desliga o tooltip quando o ultimo desmonta. Com valores de
 * `delayMs` diferentes, vale o do ultimo que montou/mudou.
 *
 * @param {{delayMs?: number, enabled?: boolean}=} opts
 */
export function useTooltip(opts?: {
    delayMs?: number;
    enabled?: boolean;
} | undefined): void;
/**
 * Dialogo de confirmacao com Promise.
 *
 *   const confirmar = useConfirm();
 *   if (await confirmar({title: 'Excluir?', type: 'danger'})) { ... }
 *
 * Um diálogo ainda aberto no unmount é fechado (a Promise resolve `false`).
 *
 * @returns {(opts?: import('@sk-tecnologia/dev-kit-ui').ConfirmDialogOptions) => Promise<boolean>}
 */
export function useConfirm(): (opts?: import("@sk-tecnologia/dev-kit-ui").ConfirmDialogOptions) => Promise<boolean>;
/**
 * Painel lateral redimensionável por arrasto, com a largura persistida.
 *
 *   const panelRef = useRef(null);
 *   const handleRef = useRef(null);
 *   useTreeResizer({panelRef, handleRef, storageKey: 'minhaTela.largura'});
 *   // <aside ref={panelRef}/> <div ref={handleRef} className="dk-tree-resizer-handle"/>
 *
 * @param {Object} opts
 * @param {import('react').RefObject<HTMLElement>} opts.panelRef
 * @param {import('react').RefObject<HTMLElement>} opts.handleRef
 * @param {string=} opts.storageKey
 * @param {(px: number) => void=} opts.onChange
 * @param {number=} opts.defaultWidth
 * @param {number=} opts.minWidth
 * @param {number=} opts.maxWidth
 */
export function useTreeResizer({ panelRef, handleRef, storageKey, onChange, defaultWidth, minWidth, maxWidth }: {
    panelRef: import("react").RefObject<HTMLElement>;
    handleRef: import("react").RefObject<HTMLElement>;
    storageKey?: string | undefined;
    onChange?: ((px: number) => void) | undefined;
    defaultWidth?: number | undefined;
    minWidth?: number | undefined;
    maxWidth?: number | undefined;
}): void;
/**
 * Modal de pesquisa código/descrição. O DOM do modal só é criado no primeiro
 * `open()` e é removido no unmount de quem chamou o hook.
 *
 *   const pesquisa = useSearchModal();
 *   pesquisa.open({
 *       title: 'Pesquisa: Produto',
 *       items: [],
 *       // devolva a Promise: o modal so desenha a resposta da busca mais
 *       // recente (respostas fora de ordem sao descartadas)
 *       onSearch: (term) => api.buscar(term),
 *       onSelect: ({code, description}) => setProduto({code, description})
 *   });
 *
 * Cada chamada do hook tem o proprio overlay: duas telas com useSearchModal
 * nao compartilham DOM nem listeners.
 *
 * @returns {{
 *   open: (opts: import('@sk-tecnologia/dev-kit-ui').SearchModalOptions) => void,
 *   close: () => void,
 *   isOpen: () => boolean,
 *   renderData: (items: import('@sk-tecnologia/dev-kit-ui').SearchModalItem[]) => void,
 *   getDisplayFields: () => string[],
 *   setDisplayFields: (fields: string[]) => Promise<void>,
 *   openFieldConfig: () => void,
 *   instance: () => SearchModal
 * }}
 */
export function useSearchModal(): {
    open: (opts: import("@sk-tecnologia/dev-kit-ui").SearchModalOptions) => void;
    close: () => void;
    isOpen: () => boolean;
    renderData: (items: import("@sk-tecnologia/dev-kit-ui").SearchModalItem[]) => void;
    getDisplayFields: () => string[];
    setDisplayFields: (fields: string[]) => Promise<void>;
    openFieldConfig: () => void;
    instance: () => SearchModal;
};
/**
 * Popover de filtro de coluna (condição + lista de valores), ancorado num
 * elemento - normalmente o funil do cabeçalho. Fecha sozinho no unmount.
 *
 *   const filtro = useColumnFilter();
 *   <button onClick={(e) => filtro.open({
 *       anchorEl: e.currentTarget, label: 'Situação', values,
 *       currentState, onApply: setState, onClear: () => setState(null)
 *   })}/>
 *
 * O `DataGrid` já usa este popover internamente; o hook é para grades
 * próprias.
 *
 * @returns {{
 *   open: (opts: import('@sk-tecnologia/dev-kit-ui').ColumnFilterOptions) => void,
 *   close: () => void,
 *   isOpen: () => boolean,
 *   instance: () => ColumnFilter
 * }}
 */
export function useColumnFilter(): {
    open: (opts: import("@sk-tecnologia/dev-kit-ui").ColumnFilterOptions) => void;
    close: () => void;
    isOpen: () => boolean;
    instance: () => ColumnFilter;
};
/**
 * Modal "Configuração da grade" (colunas disponíveis x selecionadas).
 * Fecha sozinho no unmount.
 *
 *   const config = useGridColumnConfig();
 *   config.open({
 *       subtitle: 'Ordens de Serviço',
 *       load: (done) => done({columns}),
 *       save: (data, onSuccess, onError) => api.salvar(data).then(onSuccess, onError)
 *   });
 *
 * @returns {{
 *   open: (opts: import('@sk-tecnologia/dev-kit-ui').GridColumnConfigOptions) => void,
 *   close: () => void,
 *   isOpen: () => boolean,
 *   instance: () => GridColumnConfig
 * }}
 */
export function useGridColumnConfig(): {
    open: (opts: import("@sk-tecnologia/dev-kit-ui").GridColumnConfigOptions) => void;
    close: () => void;
    isOpen: () => boolean;
    instance: () => GridColumnConfig;
};
/**
 * Editor de layout de campos em tela cheia (abas, campos visíveis/ocultos,
 * propriedades). Fecha sozinho no unmount.
 *
 *   const editor = useFieldLayoutEditor();
 *   editor.open({
 *       fieldScope: 'shared',   // ou 'perTab'
 *       load: (done) => done(tabs),
 *       save: (layout, ok, fail) => api.save(layout).then(ok, () => fail('Falha'))
 *   });
 *
 * @returns {{
 *   open: (opts: import('@sk-tecnologia/dev-kit-ui').FieldLayoutEditorOptions) => void,
 *   close: () => void,
 *   isOpen: () => boolean,
 *   getLayout: () => {tabs: import('@sk-tecnologia/dev-kit-ui').FieldLayoutTab[]},
 *   instance: () => FieldLayoutEditor
 * }}
 */
export function useFieldLayoutEditor(): {
    open: (opts: import("@sk-tecnologia/dev-kit-ui").FieldLayoutEditorOptions) => void;
    close: () => void;
    isOpen: () => boolean;
    getLayout: () => {
        tabs: import("@sk-tecnologia/dev-kit-ui").FieldLayoutTab[];
    };
    instance: () => FieldLayoutEditor;
};
/**
 * Autocomplete de campo de pesquisa ligado a um `<input>`: a lista abre logo
 * abaixo do campo, com a largura dele, enquanto o usuário digita.
 *
 *   const descRef = useRef(null);
 *   useLookupSuggest(descRef, {
 *       search: (term, {limit}) => api.buscarEmpresas(term, limit),
 *       onSelect: (item) => setEmpresa(item)
 *   });
 *   return <input ref={descRef} className="dk-form-input"/>;
 *
 * `search`, `onSelect` e `onError` podem ser arrow inline: o controller é
 * criado uma vez e sempre chama a versão mais nova. Solto no unmount.
 *
 * @param {import('react').RefObject<HTMLInputElement>} inputRef
 * @param {import('@sk-tecnologia/dev-kit-ui').LookupSuggestOptions} options
 * @returns {LookupSuggest}
 */
export function useLookupSuggest(inputRef: import("react").RefObject<HTMLInputElement>, options: import("@sk-tecnologia/dev-kit-ui").LookupSuggestOptions): LookupSuggest;
/**
 * Regras de mover nó da árvore (ciclo, destino inválido, validação própria),
 * para passar ao `<Tree dragDrop={dd}/>`.
 *
 *   const dd = useTreeDragDrop({
 *       getNodes: () => nodes,
 *       onNodeMove: () => setNodes([...nodes]),
 *       onError: (msg) => Toast.error('Mover', msg)
 *   });
 *
 * `structure` (instância de TreeStructure) só é lida na primeira chamada.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').TreeDragDropOptions} options
 * @returns {TreeDragDrop}
 */
export function useTreeDragDrop(options: import("@sk-tecnologia/dev-kit-ui").TreeDragDropOptions): TreeDragDrop;
/**
 * Cálculo de para onde vai uma barra solta noutra célula, preservando a
 * duração - para passar ao `<PlanningTimeline dragDrop={dd}/>`.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').PlanningTimelineDragDropOptions} options
 * @returns {PlanningTimelineDragDrop}
 */
export function usePlanningTimelineDragDrop(options: import("@sk-tecnologia/dev-kit-ui").PlanningTimelineDragDropOptions): PlanningTimelineDragDrop;
/**
 * Tradução de "cartão solto na linha Y, coluna Z" - para passar ao
 * `<ResourceSchedule dragDrop={dd}/>`.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').ResourceScheduleDragDropOptions} options
 * @returns {ResourceScheduleDragDrop}
 */
export function useResourceScheduleDragDrop(options: import("@sk-tecnologia/dev-kit-ui").ResourceScheduleDragDropOptions): ResourceScheduleDragDrop;
/**
 * Regras dos dois arrastes do quadro (cartão na mesma coluna, recurso já
 * alocado) - para passar ao `<DayBoard dragDrop={dd}/>`.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').DayBoardDragDropOptions} options
 * @returns {DayBoardDragDrop}
 */
export function useDayBoardDragDrop(options: import("@sk-tecnologia/dev-kit-ui").DayBoardDragDropOptions): DayBoardDragDrop;
/**
 * Popover de seleção de cor ancorado num elemento. A instância só é criada no
 * primeiro `open()` e é destruída (fecha o popover) no unmount.
 *
 *   const picker = useColorPicker();
 *   <button onClick={(e) => picker.open({
 *       anchorEl: e.currentTarget, value: cor, onChange: setCor,
 *       storageKey: 'minhaTela.cores'
 *   })}/>
 *
 * Para o caso comum (botão com a amostra), use `<ColorInput/>`.
 *
 * @returns {{
 *   open: (opts: import('@sk-tecnologia/dev-kit-ui').ColorPickerOptions) => void,
 *   close: () => void,
 *   isOpen: () => boolean,
 *   instance: () => ColorPicker
 * }}
 */
export function useColorPicker(): {
    open: (opts: import("@sk-tecnologia/dev-kit-ui").ColorPickerOptions) => void;
    close: () => void;
    isOpen: () => boolean;
    instance: () => ColorPicker;
};
import { Toast } from '@sk-tecnologia/dev-kit-ui';
import { SearchModal } from '@sk-tecnologia/dev-kit-ui';
import { ColumnFilter } from '@sk-tecnologia/dev-kit-ui';
import { GridColumnConfig } from '@sk-tecnologia/dev-kit-ui';
import { FieldLayoutEditor } from '@sk-tecnologia/dev-kit-ui';
import { LookupSuggest } from '@sk-tecnologia/dev-kit-ui';
import { TreeDragDrop } from '@sk-tecnologia/dev-kit-ui';
import { PlanningTimelineDragDrop } from '@sk-tecnologia/dev-kit-ui';
import { ResourceScheduleDragDrop } from '@sk-tecnologia/dev-kit-ui';
import { DayBoardDragDrop } from '@sk-tecnologia/dev-kit-ui';
import { ColorPicker } from '@sk-tecnologia/dev-kit-ui';
