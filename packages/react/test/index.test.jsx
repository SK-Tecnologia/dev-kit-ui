/**
 * Guarda de contrato do pacote: wrapper novo precisa estar exportado no
 * índice, senão ele existe no repositório e não existe para quem instala.
 */
import {describe, expect, test} from 'vitest';
import * as pacote from '../src/index.js';

const COMPONENTES = ['SkPaginador', 'SkInfoCard', 'SkSelect', 'SkDateInput'];
const HOOKS = ['useSkToast', 'useSkTooltip', 'useSkConfirm', 'useSkTreeResizer', 'useSkComponent'];
const REEXPORTS_DO_CORE = [
    'SkToast', 'SkTooltip', 'SkConfirmDialog', 'SkCustomSelect',
    'SkDatePicker', 'SkTreeEstrutura', 'SkTreeResizer', 'icone', 'registrarIcone'
];

describe('índice', () => {
    test.each(COMPONENTES)('exporta o componente %s', (nome) => {
        expect(typeof pacote[nome]).toBe('function');
    });

    test.each(HOOKS)('exporta o hook %s', (nome) => {
        expect(typeof pacote[nome]).toBe('function');
    });

    test.each(REEXPORTS_DO_CORE)('reexporta %s do core', (nome) => {
        expect(pacote[nome]).toBeDefined();
    });

    test('não exporta nada inesperado', () => {
        const esperados = new Set([...COMPONENTES, ...HOOKS, ...REEXPORTS_DO_CORE]);
        const extras = Object.keys(pacote).filter((k) => !esperados.has(k));

        expect(extras).toEqual([]);
    });
});
