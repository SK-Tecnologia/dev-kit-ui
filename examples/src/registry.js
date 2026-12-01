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
 *   'portado'  - esta no @sk-tecnologia/dev-kit-ui, tem demo ao vivo
 *   'pendente' - levantado, ainda vive no addon
 *   'morto'    - leftover a descartar da origem
 *   'doc'      - pagina de texto (visao geral, tokens, catalogo...)
 */
import visaoGeral, {estado as estadoVisaoGeral} from './paginas/visao-geral.js';
import catalogo, {estado as estadoCatalogo} from './paginas/catalogo.js';
import arquitetura from './paginas/arquitetura.js';
import tokens from './paginas/tokens.js';
import icones from './paginas/icones.js';
import badgePagina from './paginas/badge.js';
import react from './paginas/react.js';

import toast from './paginas/toast.js';
import tooltip from './paginas/tooltip.js';
import confirmDialog from './paginas/confirm-dialog.js';
import infoCard from './paginas/info-card.js';
import pagination from './paginas/pagination.js';
import customSelect from './paginas/custom-select.js';
import datePicker from './paginas/date-picker.js';
import treeStructure from './paginas/tree-structure.js';
import treeResizer from './paginas/tree-resizer.js';
import searchModal from './paginas/search-modal.js';
import lookupSuggest from './paginas/lookup-suggest.js';
import columnFilter from './paginas/column-filter.js';
import filterPanel from './paginas/filter-panel.js';
import dataGrid from './paginas/data-grid.js';
import gridColumnConfig from './paginas/grid-column-config.js';
import fileGallery from './paginas/file-gallery.js';
import gridToolbar from './paginas/grid-toolbar.js';
import formToolbar from './paginas/form-toolbar.js';
import dynamicFields from './paginas/dynamic-fields.js';
import tree from './paginas/tree.js';
import planningTimeline from './paginas/planning-timeline.js';
import resourceSchedule from './paginas/resource-schedule.js';
import dayBoard from './paginas/day-board.js';
import multiSelect from './paginas/multi-select.js';
import colorPicker from './paginas/color-picker.js';
import fieldLayoutEditor from './paginas/field-layout-editor.js';
import lazySections from './paginas/lazy-sections.js';
import dynamicPanel from './paginas/dynamic-panel.js';
import linkedTabs from './paginas/linked-tabs.js';
import crudScreen from './paginas/crud-screen.js';
import {guiaTelasPagina, camposDinamicosPagina, adaptadoresSankhyaPagina, estado as estadoGuias} from './paginas/guias.js';

import {paginasPendentes} from './paginas/pendentes.js';

/** Paginas com demo ao vivo — os componentes ja no @sk-tecnologia/dev-kit-ui. */
const PORTADOS = [
    toast, tooltip, confirmDialog,
    infoCard, pagination,
    customSelect, datePicker,
    treeStructure, treeResizer,
    searchModal, lookupSuggest,
    dataGrid, columnFilter, filterPanel, gridColumnConfig, fileGallery,
    gridToolbar, formToolbar, dynamicFields,
    tree, planningTimeline, resourceSchedule, dayBoard,
    multiSelect, colorPicker, fieldLayoutEditor, lazySections, dynamicPanel,
    linkedTabs, crudScreen, camposDinamicosPagina, adaptadoresSankhyaPagina
];

/**
 * Ordem dos grupos na navegacao. Grupo que aparecer numa pagina sem estar aqui
 * vai para o fim, para acrescentar componente nao exigir mexer nesta lista.
 */
export const ORDEM_GRUPOS = [
    'Começar',
    'Fundação',
    'Feedback',
    'Telas',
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
    visaoGeral, guiaTelasPagina, catalogo, arquitetura,
    tokens, icones, badgePagina, react,
    ...PORTADOS,
    ...paginasPendentes
];

// As paginas de indice precisam da lista completa para contar e listar. Injetar
// por aqui evita que visao-geral.js e catalogo.js importem o registry, o que
// fecharia um ciclo de import.
estadoVisaoGeral.paginas = PAGINAS;
estadoGuias.paginas = PAGINAS;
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
