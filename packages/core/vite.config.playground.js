import {defineConfig} from 'vite';
import {resolve} from 'node:path';

/** Servidor de desenvolvimento do playground vanilla (npm run dev:vanilla). */
export default defineConfig({
    root: resolve(import.meta.dirname, '../../playground/vanilla'),
    server: {port: 5180, open: true},
    resolve: {
        alias: {
            '@sk-tecnologia/dev-kit-ui': resolve(import.meta.dirname, 'src/index.js')
        }
    }
});
