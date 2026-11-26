/**
 * registry.js
 * ----------------------------------------------------------------------------
 * Indice de paginas do site. A ordem aqui e a ordem da navegacao lateral; o
 * agrupamento sai do campo `grupo` de cada pagina.
 *
 * Toda pagina expoe:
 *   {id, nome, grupo, status, resumo, render() -> HTMLElement, destruir?()}
 *
 * `status` dirige o selo na navegacao e os contadores das paginas de indice:
 *   'portado'  - esta no @sk-ui/core, tem demo ao vivo
 *   'pendente' - levantado, ainda vive no addon
 *   'morto'    - leftover a descartar da origem
 *   'doc'      - pagina de texto (visao geral, tokens, catalogo...)
 */
import visaoGeral, {estado as estadoVisaoGeral} from './paginas/visao-geral.js';
import catalogo, {estado as estadoCatalogo} from './paginas/catalogo.js';
import arquitetura from './paginas/arquitetura.js';
import tokens from './paginas/tokens.js';
import icones from './paginas/icones.js';
import react from './paginas/react.js';

import skToast from './paginas/sk-toast.js';
import skTooltip from './paginas/sk-tooltip.js';
import skConfirmDialog from './paginas/sk-confirm-dialog.js';
import skInfoCard from './paginas/sk-info-card.js';
import skPaginador from './paginas/sk-paginador.js';
import skCustomSelect from './paginas/sk-custom-select.js';
import skDatePicker from './paginas/sk-date-picker.js';
import skTreeEstrutura from './paginas/sk-tree-estrutura.js';
import skTreeResizer from './paginas/sk-tree-resizer.js';
import skSearchModal from './paginas/sk-search-modal.js';
import skFiltroColuna from './paginas/sk-filtro-coluna.js';
import skFiltroLateral from './paginas/sk-filtro-lateral.js';
import skDataGrid from './paginas/sk-data-grid.js';
import skGridColumnConfig from './paginas/sk-grid-column-config.js';
import skFileGallery from './paginas/sk-file-gallery.js';
import skGridToolbar from './paginas/sk-grid-toolbar.js';
import skFormToolbar from './paginas/sk-form-toolbar.js';
import skCamposDinamicos from './paginas/sk-campos-dinamicos.js';
import skTree from './paginas/sk-tree.js';
import skPlanningTimeline from './paginas/sk-planning-timeline.js';
import skAgendaTecnicos from './paginas/sk-agenda-tecnicos.js';

import {paginasPendentes} from './paginas/pendentes.js';

/** Paginas com demo ao vivo — os componentes ja no @sk-ui/core. */
const PORTADOS = [
    skToast, skTooltip, skConfirmDialog,
    skInfoCard, skPaginador,
    skCustomSelect, skDatePicker,
    skTreeEstrutura, skTreeResizer,
    skSearchModal,
    skDataGrid, skFiltroColuna, skFiltroLateral, skGridColumnConfig, skFileGallery,
    skGridToolbar, skFormToolbar, skCamposDinamicos,
    skTree, skPlanningTimeline, skAgendaTecnicos
];

/**
 * Ordem dos grupos na navegacao. Grupo que aparecer numa pagina sem estar aqui
 * vai para o fim, para acrescentar componente nao exigir mexer nesta lista.
 */
export const ORDEM_GRUPOS = [
    'Começar',
    'Fundação',
    'Feedback',
    'Layout',
    'Formulário',
    'Árvore',
    'Listagem',
    'Toolbars',
    'Modais',
    'Planejamento',
    'Produto Sankhya',
    'Código morto'
];

export const PAGINAS = [
    visaoGeral, catalogo, arquitetura,
    tokens, icones, react,
    ...PORTADOS,
    ...paginasPendentes
];

// As paginas de indice precisam da lista completa para contar e listar. Injetar
// por aqui evita que visao-geral.js e catalogo.js importem o registry, o que
// fecharia um ciclo de import.
estadoVisaoGeral.paginas = PAGINAS;
estadoCatalogo.paginas = PAGINAS;

/** @param {string} id @returns {Object|undefined} */
export function porId(id) {
    return PAGINAS.find((pg) => pg.id === id);
}

/** Paginas agrupadas e ordenadas, prontas para a navegacao. */
export function agrupadas() {
    const grupos = new Map();
    PAGINAS.forEach((pg) => {
        if (!grupos.has(pg.grupo)) {
            grupos.set(pg.grupo, []);
        }
        grupos.get(pg.grupo).push(pg);
    });

    return [...grupos.entries()]
        .sort((a, b) => {
            const ia = ORDEM_GRUPOS.indexOf(a[0]);
            const ib = ORDEM_GRUPOS.indexOf(b[0]);
            return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        })
        .map(([grupo, paginas]) => ({grupo, paginas}));
}
