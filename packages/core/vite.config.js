import {defineConfig} from 'vite';
import {resolve} from 'node:path';

/**
 * Build ESM/CJS - consumo por bundler (React, Vite, Next, Webpack).
 * O CSS de todos os componentes e emitido como um unico dist/sk-ui.css
 * (cada componente importa o seu .css; o Vite concatena na ordem do grafo).
 */
export default defineConfig({
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        cssCodeSplit: false,
        sourcemap: true,
        lib: {
            entry: resolve(import.meta.dirname, 'src/index.js'),
            name: 'SkUI',
            formats: ['es', 'cjs'],
            fileName: (format) => (format === 'es' ? 'sk-ui.js' : 'sk-ui.cjs')
        },
        rollupOptions: {
            output: {
                assetFileNames: (asset) => (asset.name === 'style.css' ? 'sk-ui.css' : asset.name)
            }
        }
    }
});
