/**
 * Guarda de contrato: todo componente precisa estar exportado nos DOIS
 * caminhos de consumo — o ESM (React/bundler) e os globais do IIFE (addon
 * Sankhya). Esquecer um dos dois é o erro mais fácil de cometer ao portar o
 * próximo componente, e não aparece em nenhum outro teste.
 */
import {describe, expect, test} from 'vitest';
import * as core from '../src/index.js';

const COMPONENTES = [
    'SkToast',
    'SkTooltip',
    'SkConfirmDialog',
    'SkPaginador',
    'SkInfoCard',
    'SkCustomSelect',
    'SkDatePicker',
    'SkSearchModal',
    'SkFiltroColuna',
    'SkFileGallery',
    'SkFiltroLateral',
    'SkDataGrid',
    'SkGridColumnConfig',
    'SkGridToolbar',
    'SkFormToolbar',
    'SkCamposDinamicos',
    'SkTree',
    'SkTreeDragDrop',
    'SkPlanningTimeline',
    'SkPlanningTimelineDragDrop',
    'SkAgendaTecnicos',
    'SkAgendaTecnicosDragDrop',
    'SkTreeEstrutura',
    'SkTreeResizer'
];

describe('índice ESM', () => {
    test.each(COMPONENTES)('exporta %s', (nome) => {
        expect(core[nome]).toBeDefined();
    });

    test('exporta os utilitários públicos', () => {
        ['icone', 'ICONES', 'registrarIcone', 'renderizarIcones', 'escapeHtml', 'escapeAttr', 'fecharSelects',
            'CONDICOES_FILTRO', 'ICONE_POR_TIPO', 'TIPOS_IMAGEM']
            .forEach((nome) => expect(core[nome], nome).toBeDefined());
    });

    test('VERSION bate com o package.json', async () => {
        const pkg = await import('../package.json', {with: {type: 'json'}});
        expect(core.VERSION).toBe(pkg.default.version);
    });
});

describe('globais do IIFE', () => {
    test('publica cada componente em window e no namespace SkUI', async () => {
        await import('../src/global.js');

        COMPONENTES.forEach((nome) => {
            expect(window[nome], 'window.' + nome).toBeDefined();
            expect(window.SkUI[nome], 'SkUI.' + nome).toBeDefined();
            expect(window[nome]).toBe(core[nome]);
        });

        expect(window.SkUI.VERSION).toBe(core.VERSION);
        expect(window.SkUI.icones.icone).toBe(core.icone);
    });
});
