/**
 * Guarda de contrato "o React tem tudo que o core tem": todo componente
 * exportado pelo core (export em PascalCase que é classe/função) precisa de
 * uma contrapartida no pacote React, declarada em src/cobertura.js.
 * Portar um componente novo para o core sem embrulhá-lo aqui quebra este teste.
 */
import {describe, expect, test} from 'vitest';
import * as core from '@sk-tecnologia/dev-kit-ui';
import * as pacote from '../src/index.js';
import {COBERTURA_DO_CORE} from '../src/cobertura.js';

// PascalCase: componentes. Fica de fora VERSION, ICONS, CONDICOES_FILTRO...
// (Toast e Tooltip sao objetos, nao classes - por isso nao filtra por tipo.)
const componentesDoCore = Object.keys(core).filter((nome) => /^[A-Z][a-z]/.test(nome));

describe('cobertura do core', () => {
    test('todo componente do core tem contrapartida React', () => {
        const semContrapartida = componentesDoCore.filter((nome) => !COBERTURA_DO_CORE[nome]);
        expect(semContrapartida).toEqual([]);
    });

    test('o mapa não cita componente que o core não exporta', () => {
        const orfaos = Object.keys(COBERTURA_DO_CORE).filter((nome) => !core[nome]);
        expect(orfaos).toEqual([]);
    });

    test.each(Object.entries(COBERTURA_DO_CORE))('%s → contrapartida exportada pelo pacote', (nome, {tipo, react}) => {
        expect(pacote[react], react).toBeDefined();
        if (tipo === 'hook') {
            expect(react.startsWith('use')).toBe(true);
            expect(typeof pacote[react]).toBe('function');
        }
        if (tipo === 'utilitario') {
            expect(pacote[react]).toBe(core[nome]);
        }
    });

    test('mesma quantidade de componentes no core e no React', () => {
        expect(Object.keys(COBERTURA_DO_CORE).length).toBe(componentesDoCore.length);
    });
});
