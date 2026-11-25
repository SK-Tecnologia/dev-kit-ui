import {defineConfig} from 'vite';
import {resolve} from 'node:path';

/**
 * Build IIFE - consumo por addon Sankhya (script classico, sem bundler).
 * Publica os mesmos globais window.SkToast / window.SkConfirmDialog / ... que
 * os addons ja usam hoje, para a migracao nao exigir mexer em controller.
 *
 * emptyOutDir: false de proposito - roda DEPOIS do build ESM e so acrescenta
 * o arquivo global ao mesmo dist/ (o CSS ja foi emitido la).
 */
export default defineConfig({
    build: {
        outDir: 'dist',
        emptyOutDir: false,
        cssCodeSplit: false,
        sourcemap: true,
        lib: {
            entry: resolve(import.meta.dirname, 'src/global.js'),
            // NAO use 'SkUI' aqui: o Rollup atribui os exports do bundle a
            // esse nome no escopo global, e o src/global.js monta o window.SkUI
            // dele proprio (com o namespace `icones`), que seria sobrescrito.
            name: 'SkUIBundle',
            formats: ['iife'],
            fileName: () => 'sk-ui.global.js'
        },
        rollupOptions: {
            output: {
                // o CSS ja sai do build ESM; aqui so descartamos o duplicado
                assetFileNames: 'sk-ui.global.[ext]'
            }
        }
    }
});
