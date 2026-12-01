import {useCallback, useEffect, useMemo, useRef} from 'react';
import {
    Toast,
    Tooltip,
    ConfirmDialog,
    TreeResizer,
    SearchModal,
    LookupSuggest,
    ColumnFilter,
    GridColumnConfig,
    FieldLayoutEditor,
    TreeDragDrop,
    PlanningTimelineDragDrop,
    ResourceScheduleDragDrop,
    DayBoardDragDrop,
    ColorPicker
} from '@sk-tecnologia/dev-kit-ui';
import {useCallbacks, useInstanciaSobDemanda} from './internal/useMontagem.js';

/**
 * Toast global. Nao precisa de provider: o core monta/desmonta o elemento em
 * document.body sozinho.
 *
 *   const toast = useToast();
 *   toast.success('Salvo', 'Registro gravado.');
 *
 * @returns {typeof Toast}
 */
export function useToast() {
    return Toast;
}

/**
 * Quantos componentes montados usam useTooltip. O Tooltip do core e global:
 * so o ULTIMO unmount pode desliga-lo (antes, o primeiro unmount desligava
 * para todos).
 */
let usuariosTooltip = 0;

/**
 * Liga o tooltip global (atributo data-dk-tooltip) enquanto o componente
 * estiver montado. Pode ser chamado em mais de um componente: o hook conta as
 * referencias e so desliga o tooltip quando o ultimo desmonta. Com valores de
 * `delayMs` diferentes, vale o do ultimo que montou/mudou.
 *
 * @param {{delayMs?: number, enabled?: boolean}=} opts
 */
export function useTooltip(opts) {
    const delayMs = opts?.delayMs;
    const enabled = opts?.enabled !== false;

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }
        usuariosTooltip++;
        Tooltip.init(delayMs == null ? undefined : {delayMs});
        return () => {
            usuariosTooltip--;
            if (usuariosTooltip <= 0) {
                usuariosTooltip = 0;
                Tooltip.destroy();
            }
        };
    }, [delayMs, enabled]);
}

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
export function useConfirm() {
    const ref = useRef(null);
    const instance = useMemo(() => {
        if (!ref.current) {
            ref.current = new ConfirmDialog();
        }
        return ref.current;
    }, []);

    useEffect(() => () => instance.close(), [instance]);

    return useCallback((opts) => instance.open(opts), [instance]);
}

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
export function useTreeResizer({panelRef, handleRef, storageKey, onChange, defaultWidth, minWidth, maxWidth}) {
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        if (!panelRef.current || !handleRef.current) {
            return undefined;
        }
        const resizer = new TreeResizer({
            panel: panelRef.current,
            handle: handleRef.current,
            storageKey,
            defaultWidth,
            minWidth,
            maxWidth,
            onChange: (px) => onChangeRef.current?.(px)
        });
        resizer.init();
        return () => resizer.destroy();
    }, [panelRef, handleRef, storageKey, defaultWidth, minWidth, maxWidth]);
}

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
export function useSearchModal() {
    const obter = useInstanciaSobDemanda(() => new SearchModal());
    return useMemo(() => ({
        open: (opts) => obter().open(opts),
        close: () => obter().close(),
        isOpen: () => obter().isOpen(),
        renderData: (items) => obter().renderData(items),
        getDisplayFields: () => obter().getDisplayFields(),
        setDisplayFields: (fields) => obter().setDisplayFields(fields),
        openFieldConfig: () => obter().openFieldConfig(),
        instance: obter
    }), [obter]);
}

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
export function useColumnFilter() {
    const obter = useInstanciaSobDemanda(() => new ColumnFilter());
    return useMemo(() => ({
        open: (opts) => obter().open(opts),
        close: () => obter().close(),
        isOpen: () => obter().isOpen(),
        instance: obter
    }), [obter]);
}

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
export function useGridColumnConfig() {
    const obter = useInstanciaSobDemanda(() => new GridColumnConfig());
    return useMemo(() => ({
        open: (opts) => obter().open(opts),
        close: () => obter().close(),
        isOpen: () => obter().isOpen(),
        instance: obter
    }), [obter]);
}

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
export function useFieldLayoutEditor() {
    const obter = useInstanciaSobDemanda(() => new FieldLayoutEditor());
    return useMemo(() => ({
        open: (opts) => obter().open(opts),
        close: () => obter().close(),
        isOpen: () => obter().isOpen(),
        getLayout: () => obter().getLayout(),
        instance: obter
    }), [obter]);
}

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
export function useLookupSuggest(inputRef, options) {
    const optsRef = useRef(options || {});
    optsRef.current = options || {};
    const ref = useRef(null);
    if (!ref.current) {
        ref.current = new LookupSuggest({});
    }
    const chamar = (nome) => (...args) => {
        const fn = optsRef.current[nome];
        return typeof fn === 'function' ? fn(...args) : undefined;
    };
    ref.current.options = {
        ...LookupSuggest.DEFAULTS,
        ...optsRef.current,
        search: chamar('search'),
        onSelect: chamar('onSelect'),
        onError: chamar('onError')
    };

    // Sem deps: o input do ref pode ser trocado entre renders; connect() é idempotente.
    useEffect(() => {
        ref.current.connect(inputRef && inputRef.current);
    });
    useEffect(() => () => ref.current.destroy(), []);
    return ref.current;
}

/**
 * Instância estável de um controller de arrasto do core cujas callbacks
 * apontam sempre para a versão mais nova das options - dá para passar arrow
 * inline sem recriar o controller.
 */
function useControllerArrasto(Classe, options, nomesCallbacks, extrasDoConstrutor) {
    const opts = options || {};
    const callbacks = useCallbacks(opts, nomesCallbacks);
    const ref = useRef(null);
    if (!ref.current) {
        ref.current = new Classe(Object.assign({}, extrasDoConstrutor ? extrasDoConstrutor(opts) : {}));
    }
    ref.current.options = Object.assign({}, ref.current.options, callbacks);
    nomesCallbacks.forEach((nome) => {
        if (!(nome in callbacks)) {
            delete ref.current.options[nome];
        }
    });
    return ref.current;
}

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
export function useTreeDragDrop(options) {
    return useControllerArrasto(
        TreeDragDrop,
        options,
        ['getNodes', 'onNodeMove', 'validateTarget', 'onError', 'onInvalidTarget'],
        (o) => (o.structure ? {structure: o.structure} : {})
    );
}

/**
 * Cálculo de para onde vai uma barra solta noutra célula, preservando a
 * duração - para passar ao `<PlanningTimeline dragDrop={dd}/>`.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').PlanningTimelineDragDropOptions} options
 * @returns {PlanningTimelineDragDrop}
 */
export function usePlanningTimelineDragDrop(options) {
    return useControllerArrasto(PlanningTimelineDragDrop, options, ['getBars', 'onBarMove']);
}

/**
 * Tradução de "cartão solto na linha Y, coluna Z" - para passar ao
 * `<ResourceSchedule dragDrop={dd}/>`.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').ResourceScheduleDragDropOptions} options
 * @returns {ResourceScheduleDragDrop}
 */
export function useResourceScheduleDragDrop(options) {
    return useControllerArrasto(ResourceScheduleDragDrop, options, ['getCards', 'onCardMove']);
}

/**
 * Regras dos dois arrastes do quadro (cartão na mesma coluna, recurso já
 * alocado) - para passar ao `<DayBoard dragDrop={dd}/>`.
 *
 * @param {import('@sk-tecnologia/dev-kit-ui').DayBoardDragDropOptions} options
 * @returns {DayBoardDragDrop}
 */
export function useDayBoardDragDrop(options) {
    return useControllerArrasto(DayBoardDragDrop, options, ['getCards', 'onCardMove', 'onResourceDrop']);
}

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
export function useColorPicker() {
    const ref = useRef(null);

    useEffect(() => () => {
        if (ref.current) {
            ref.current.destroy();
        }
        ref.current = null;
    }, []);

    return useMemo(() => {
        const instance = () => {
            if (!ref.current) {
                ref.current = new ColorPicker();
            }
            return ref.current;
        };
        return {
            open: (opts) => instance().open(opts),
            close: () => {
                if (ref.current) {
                    ref.current.close();
                }
            },
            isOpen: () => !!ref.current && ref.current.isOpen(),
            instance
        };
    }, []);
}
