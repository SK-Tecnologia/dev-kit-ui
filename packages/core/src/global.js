/**
 * global.js
 * ----------------------------------------------------------------------------
 * Entrypoint IIFE para o addon Sankhya (Add-on Studio HTML5, script classico
 * sem bundler). Publica EXATAMENTE os mesmos globais que o addon ja usa hoje
 * (window.SkToast, window.SkConfirmDialog, window.SkDatePicker, ...), entao a
 * migracao e so trocar os <script src="components/SkX/SkX.js"> do launcher
 * .body por um unico <script src="components/sk-ui/sk-ui.global.js">, sem
 * reescrever nenhum controller.
 *
 * Reexporta de ./index.js (e nao dos componentes direto) de proposito: assim
 * o CSS emitido por este build e o mesmo do build ESM, e nao existe risco de
 * o arquivo global sair sem os tokens/base que os componentes precisam.
 *
 * Este arquivo NAO exporta nada de proposito: num build IIFE, o Rollup
 * atribui os exports do modulo ao global nomeado em build.lib.name, o que
 * sobrescreveria o window.SkUI montado aqui embaixo por um objeto sem o
 * namespace `icones`. Entry de efeito colateral, so.
 */
import {
    SkToast,
    SkTooltip,
    SkConfirmDialog,
    SkPaginador,
    SkInfoCard,
    SkCustomSelect,
    SkDatePicker,
    SkSearchModal,
    SkFiltroColuna,
    SkFileGallery,
    SkFiltroLateral,
    SkDataGrid,
    SkGridColumnConfig,
    SkGridToolbar,
    SkFormToolbar,
    SkCamposDinamicos,
    SkTree,
    SkTreeDragDrop,
    SkPlanningTimeline,
    SkPlanningTimelineDragDrop,
    SkAgendaTecnicos,
    SkAgendaTecnicosDragDrop,
    SkTreeEstrutura,
    SkTreeResizer,
    icone,
    ICONES,
    registrarIcone,
    renderizarIcones,
    VERSION
} from './index.js';

if (typeof window !== 'undefined') {
    window.SkToast = SkToast;
    window.SkTooltip = SkTooltip;
    window.SkConfirmDialog = SkConfirmDialog;
    window.SkPaginador = SkPaginador;
    window.SkInfoCard = SkInfoCard;
    window.SkCustomSelect = SkCustomSelect;
    window.SkDatePicker = SkDatePicker;
    window.SkSearchModal = SkSearchModal;
    window.SkFiltroColuna = SkFiltroColuna;
    window.SkFileGallery = SkFileGallery;
    window.SkFiltroLateral = SkFiltroLateral;
    window.SkDataGrid = SkDataGrid;
    window.SkGridColumnConfig = SkGridColumnConfig;
    window.SkGridToolbar = SkGridToolbar;
    window.SkFormToolbar = SkFormToolbar;
    window.SkCamposDinamicos = SkCamposDinamicos;
    window.SkTree = SkTree;
    window.SkTreeDragDrop = SkTreeDragDrop;
    window.SkPlanningTimeline = SkPlanningTimeline;
    window.SkPlanningTimelineDragDrop = SkPlanningTimelineDragDrop;
    window.SkAgendaTecnicos = SkAgendaTecnicos;
    window.SkAgendaTecnicosDragDrop = SkAgendaTecnicosDragDrop;
    window.SkTreeEstrutura = SkTreeEstrutura;
    window.SkTreeResizer = SkTreeResizer;

    // Namespace agregado - preferir este em codigo novo; os globais soltos
    // acima existem so para compatibilidade com as telas atuais do addon.
    window.SkUI = {
        VERSION,
        SkToast,
        SkTooltip,
        SkConfirmDialog,
        SkPaginador,
        SkInfoCard,
        SkCustomSelect,
        SkDatePicker,
        SkSearchModal,
        SkFiltroColuna,
        SkFileGallery,
        SkFiltroLateral,
        SkDataGrid,
        SkGridColumnConfig,
        SkGridToolbar,
        SkFormToolbar,
        SkCamposDinamicos,
        SkTree,
        SkTreeDragDrop,
        SkPlanningTimeline,
        SkPlanningTimelineDragDrop,
        SkAgendaTecnicos,
        SkAgendaTecnicosDragDrop,
        SkTreeEstrutura,
        SkTreeResizer,
        icones: {icone, ICONES, registrarIcone, renderizarIcones}
    };
}
