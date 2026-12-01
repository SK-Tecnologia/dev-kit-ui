/**
 * registry.js
 * ----------------------------------------------------------------------------
 * Indice de paginas do site. A navegacao lateral segue CATEGORIAS (padrao
 * Bootstrap); paginas fora delas caem no `grupo` que declararem.
 *
 * Toda pagina expoe:
 *   {id, nome, grupo, status, resumo, render() -> HTMLElement, destruir?()}
 *
 * `status`:
 *   'portado' - componente do @sk-tecnologia/dev-kit-ui, com demo ao vivo
 *   'doc'     - pagina de texto (visao geral, tokens, guias, catalogo...)
 *
 * Nao ha mais 'pendente' nem 'morto': o NivelIcones virou icones do core +
 * mapLevelIcon no pacote sankhya, e os 4 mortos sobrepostos foram descartados.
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
import {
    guiaTelasPagina, camposDinamicosPagina, adaptadoresSankhyaPagina, backendSankhyaPagina, estado as estadoGuias
} from './paginas/guias.js';

/** Paginas com demo ao vivo — os componentes do @sk-tecnologia/dev-kit-ui. */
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
    linkedTabs, crudScreen
];

/**
 * Categorias da navegacao, no padrao da documentacao do Bootstrap: comecar,
 * personalizar, formularios, componentes (em ordem alfabetica) e as familias
 * maiores em categoria propria. A categoria de cada pagina sai DAQUI, nao do
 * `grupo` que a pagina declara: o registry reescreve `pg.grupo` para o
 * cabecalho e o catalogo acompanharem.
 *
 * Pagina que nao aparecer em nenhuma categoria fica no grupo que declarou, no
 * fim da navegacao - acrescentar componente nao quebra o site.
 */
export const CATEGORIAS = [
    {nome: 'Começar', icone: 'zap', ids: ['visao-geral', 'guia-telas', 'react']},
    {nome: 'Personalizar', icone: 'pipette', ids: ['tokens', 'icones']},
    {nome: 'Formulários', icone: 'file-text', ids: [
        'custom-select', 'date-picker', 'multi-select', 'color-picker', 'lookup-suggest',
        'dynamic-fields', 'filter-panel'
    ]},
    {nome: 'Componentes', icone: 'layout-grid', alfabetica: true, ids: [
        'badge', 'confirm-dialog', 'file-gallery', 'info-card', 'pagination', 'search-modal', 'toast', 'tooltip'
    ]},
    {nome: 'Grade de dados', icone: 'table', ids: [
        'data-grid', 'column-filter', 'grid-column-config', 'grid-toolbar', 'form-toolbar', 'lazy-sections'
    ]},
    {nome: 'Árvore', icone: 'layers', ids: ['tree', 'tree-structure', 'tree-resizer']},
    {nome: 'Planejamento', icone: 'calendar', ids: ['planning-timeline', 'resource-schedule', 'day-board']},
    {nome: 'Telas', icone: 'clipboard-list', ids: [
        'crud-screen', 'linked-tabs', 'dynamic-panel', 'field-layout-editor', 'field-schema'
    ]},
    {nome: 'Sankhya', icone: 'settings', ids: ['sankhya-adapters', 'backend-sankhya']},
    {nome: 'Sobre', icone: 'info', ids: ['arquitetura', 'catalogo']}
];

/** Ordem dos grupos na navegacao (derivada de CATEGORIAS). */
export const ORDEM_GRUPOS = CATEGORIAS.map((c) => c.nome);

export const PAGINAS = [
    visaoGeral, guiaTelasPagina, catalogo, arquitetura,
    tokens, icones, badgePagina, react,
    ...PORTADOS,
    camposDinamicosPagina, adaptadoresSankhyaPagina, backendSankhyaPagina
];

const CATEGORIA_POR_ID = new Map();
CATEGORIAS.forEach((c) => c.ids.forEach((id) => CATEGORIA_POR_ID.set(id, c)));
PAGINAS.forEach((pg) => {
    const cat = CATEGORIA_POR_ID.get(pg.id);
    if (cat) {
        pg.grupo = cat.nome;
    }
});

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
        .map(([grupo, paginas]) => {
            const cat = CATEGORIAS.find((c) => c.nome === grupo);
            const ordenadas = !cat ? paginas
                : cat.alfabetica ? paginas.slice().sort((a, b) => a.nome.localeCompare(b.nome))
                : paginas.slice().sort((a, b) => cat.ids.indexOf(a.id) - cat.ids.indexOf(b.id));
            return {grupo, icone: cat ? cat.icone : null, paginas: ordenadas};
        });
}

/** Paginas na ordem da navegacao (para "anterior / proxima"). */
export function emOrdem() {
    return agrupadas().flatMap((g) => g.paginas);
}
