/**
 * paginas.test.js
 * ----------------------------------------------------------------------------
 * Smoke test do site de documentacao: toda pagina do registry precisa renderizar
 * sem lancar, e os ids precisam ser unicos.
 *
 * Existe porque as paginas sao codigo (constroem DOM de verdade e instanciam os
 * componentes), e um erro em uma delas so apareceria ao navegar ate ela no
 * navegador - que e exatamente o que ninguem faz antes de commitar. Com este
 * teste, `npm run check` pega.
 */
import {describe, it, expect, beforeEach, afterEach, vi} from 'vitest';
import * as core from '@sk-tecnologia/dev-kit-ui';
import {PAGINAS, porId, agrupadas, ORDEM_GRUPOS} from '../src/registry.js';

describe('registry', () => {
    it('toda página "portado" corresponde a um export do core', () => {
        // Derivado do core em vez de um numero fixo: assim portar o proximo
        // componente nao exige vir aqui mexer num contador, mas documenta-lo
        // continua obrigatorio - e o teste abaixo que cobra isso.
        PAGINAS.filter((pg) => pg.status === 'portado').forEach((pg) => {
            expect(core[pg.nome], pg.nome + ' não está exportado em @sk-tecnologia/dev-kit-ui').toBeDefined();
        });
    });

    it('todo componente exportado pelo core tem página', () => {
        // Guarda de contrato: portar sem documentar passa despercebido ate
        // alguem procurar o componente no site e nao achar.
        //
        // `tambemDocumenta` existe para os controllers de arrasto: um
        // TreeDragDrop sozinho nao rende uma pagina - ele so faz sentido
        // junto do componente que serve, e e la que esta documentado.
        const documentados = new Set();
        PAGINAS.filter((pg) => pg.status === 'portado').forEach((pg) => {
            documentados.add(pg.nome);
            (pg.tambemDocumenta || []).forEach((n) => documentados.add(n));
        });

        const semPagina = Object.keys(core)
            // componentes sao os exports em PascalCase (fica de fora VERSION,
            // ICONS, CONDICOES_FILTRO e demais constantes)
            .filter((nome) => /^[A-Z][a-z]/.test(nome))
            .filter((nome) => !documentados.has(nome));

        expect(semPagina).toEqual([]);
    });

    it('tambemDocumenta só aponta para coisa que o core exporta', () => {
        const orfaos = [];
        PAGINAS.forEach((pg) => {
            (pg.tambemDocumenta || []).forEach((nome) => {
                if (!core[nome]) {
                    orfaos.push(pg.id + ' → ' + nome);
                }
            });
        });

        expect(orfaos).toEqual([]);
    });

    it('cobre o catálogo inteiro: portados + pendentes + mortos ≥ 31', () => {
        const porStatus = (s) => PAGINAS.filter((pg) => pg.status === s).length;

        expect(porStatus('pendente')).toBeGreaterThan(0);
        // Eram 8 mortos; 4 deles foram reescritos no core (FilterMultiSelect ->
        // MultiSelect; ColorPalette, ColorPickerPopover e ColorUtils -> ColorPicker
        // + funcoes de cor) e viraram paginas 'portado'. Ficam os 4 sobrepostos
        // por componente vivo: Table, ModalDialog, Alert, FilterSelect.
        expect(porStatus('morto')).toBe(4);

        // O catalogo fala em 31 pastas. Alguns arquivos irmaos (NivelIcones,
        // TreeStructure, TreeResizer) saem de pastas compartilhadas e ganham
        // pagina propria; em compensacao, 8 entradas da origem foram fundidas
        // em 5 componentes novos (ex.: ScreenConfigModal + VinculoConfigModal
        // -> FieldLayoutEditor). A conta hoje fecha em 31.
        const componentes = PAGINAS.filter((pg) => pg.status !== 'doc');
        expect(componentes.length).toBeGreaterThanOrEqual(31);
    });

    it('nenhum componente está ao mesmo tempo portado e pendente', () => {
        const portados = new Set(PAGINAS.filter((p) => p.status === 'portado').map((p) => p.nome));
        const pendentes = PAGINAS.filter((p) => p.status === 'pendente').map((p) => p.nome);

        expect(pendentes.filter((n) => portados.has(n))).toEqual([]);
    });

    it('não repete id', () => {
        const ids = PAGINAS.map((pg) => pg.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('exige nome, grupo, resumo e render em toda página', () => {
        PAGINAS.forEach((pg) => {
            expect(pg.id, 'id').toBeTruthy();
            expect(pg.nome, pg.id + '.nome').toBeTruthy();
            expect(pg.grupo, pg.id + '.grupo').toBeTruthy();
            expect(pg.resumo, pg.id + '.resumo').toBeTruthy();
            expect(typeof pg.render, pg.id + '.render').toBe('function');
        });
    });

    it('porId encontra e devolve undefined para id desconhecido', () => {
        expect(porId('toast').nome).toBe('Toast');
        expect(porId('nao-existe')).toBeUndefined();
    });

    it('agrupa na ordem declarada e não perde nenhuma página', () => {
        const grupos = agrupadas();
        const total = grupos.reduce((acc, g) => acc + g.paginas.length, 0);
        expect(total).toBe(PAGINAS.length);

        const nomes = grupos.map((g) => g.grupo);
        const declarados = nomes.filter((n) => ORDEM_GRUPOS.includes(n));
        const esperado = ORDEM_GRUPOS.filter((n) => nomes.includes(n));
        expect(declarados).toEqual(esperado);
    });
});

describe('render de cada página', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        // As paginas montam componentes que leem a viewport; o jsdom nao faz
        // layout, entao so precisamos que as medidas existam.
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    PAGINAS.forEach((pagina) => {
        it(pagina.id + ' renderiza e limpa sem lançar', () => {
            const el = pagina.render();

            expect(el, pagina.id + ' deve devolver um elemento').toBeInstanceOf(HTMLElement);
            expect(el.classList.contains('doc-pagina'), pagina.id + ' usa .doc-pagina').toBe(true);

            // O h1 e o que o leitor ve primeiro - pagina sem titulo e bug.
            const h1 = el.querySelector('.doc-h1');
            expect(h1, pagina.id + ' precisa de h1').toBeTruthy();
            expect(h1.textContent.trim().length).toBeGreaterThan(0);

            document.body.appendChild(el);

            if (typeof pagina.destruir === 'function') {
                expect(() => pagina.destruir()).not.toThrow();
            }
        });
    });
});

describe('links internos', () => {
    it('todo href="#/x" aponta para uma página existente', () => {
        const ids = new Set(PAGINAS.map((pg) => pg.id));
        const quebrados = [];

        PAGINAS.forEach((pagina) => {
            const el = pagina.render();
            el.querySelectorAll('a[href^="#/"]').forEach((a) => {
                const alvo = a.getAttribute('href').replace(/^#\//, '');
                if (!ids.has(alvo)) {
                    quebrados.push(pagina.id + ' → #/' + alvo);
                }
            });
            if (typeof pagina.destruir === 'function') {
                pagina.destruir();
            }
        });

        expect(quebrados).toEqual([]);
    });
});
