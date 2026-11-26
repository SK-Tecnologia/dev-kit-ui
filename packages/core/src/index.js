/**
 * @sk-ui/core
 * ----------------------------------------------------------------------------
 * Entrypoint ESM - consumo por bundler (React, Vite, Next, Webpack):
 *
 *   import {SkToast, SkConfirmDialog} from '@sk-ui/core';
 *   import '@sk-ui/core/sk-ui.css';
 *
 * Para addon Sankhya (script classico, sem bundler) use dist/sk-ui.global.js,
 * que publica os mesmos globais window.Sk* de hoje - ver src/global.js.
 */
import './styles/index.css';

export {SkToast, show as toastShow, dismiss as toastDismiss} from './components/SkToast/SkToast.js';
export {SkTooltip} from './components/SkTooltip/SkTooltip.js';
export {SkConfirmDialog} from './components/SkConfirmDialog/SkConfirmDialog.js';
export {SkPaginador} from './components/SkPaginador/SkPaginador.js';
export {SkInfoCard} from './components/SkInfoCard/SkInfoCard.js';
export {SkCustomSelect, fecharTodos as fecharSelects} from './components/SkCustomSelect/SkCustomSelect.js';
export {SkDatePicker} from './components/SkDatePicker/SkDatePicker.js';
export {SkSearchModal} from './components/SkSearchModal/SkSearchModal.js';
export {SkFiltroColuna, CONDICOES as CONDICOES_FILTRO} from './components/SkFiltroColuna/SkFiltroColuna.js';
export {SkFileGallery, ICONE_POR_TIPO, TIPOS_IMAGEM} from './components/SkFileGallery/SkFileGallery.js';
export {SkFiltroLateral} from './components/SkFiltroLateral/SkFiltroLateral.js';
export {SkDataGrid} from './components/SkDataGrid/SkDataGrid.js';
export {SkGridColumnConfig} from './components/SkGridColumnConfig/SkGridColumnConfig.js';
export {SkGridToolbar} from './components/SkGridToolbar/SkGridToolbar.js';
export {
    SkFormToolbar,
    renderizarEsquerda as formToolbarEsquerda,
    renderizarDireita as formToolbarDireita,
    renderizarMenuAcoes as formToolbarMenuAcoes
} from './components/SkFormToolbar/SkFormToolbar.js';
export {
    SkCamposDinamicos,
    montar as montarCamposDinamicos,
    montarCampo as montarCampoDinamico,
    wire as wireCamposDinamicos,
    campoDescricaoPadrao,
    formatarDataExibicao
} from './components/SkCamposDinamicos/SkCamposDinamicos.js';
export {SkTree} from './components/SkTree/SkTree.js';
export {SkTreeDragDrop} from './components/SkTree/SkTreeDragDrop.js';
export {SkPlanningTimeline, diffDias, somarDias} from './components/SkPlanningTimeline/SkPlanningTimeline.js';
export {SkPlanningTimelineDragDrop} from './components/SkPlanningTimeline/SkPlanningTimelineDragDrop.js';
export {SkAgendaTecnicos} from './components/SkAgendaTecnicos/SkAgendaTecnicos.js';
export {SkAgendaTecnicosDragDrop} from './components/SkAgendaTecnicos/SkAgendaTecnicosDragDrop.js';
export {SkTreeEstrutura} from './components/SkTree/SkTreeEstrutura.js';
export {SkTreeResizer} from './components/SkTree/SkTreeResizer.js';

export {icone, ICONES, registrarIcone, renderizarIcones} from './icons/index.js';
export {escapeHtml, escapeAttr} from './internal/dom.js';

/** Versao da biblioteca, util para log/diagnostico no console do addon. */
export const VERSION = '0.1.0';
