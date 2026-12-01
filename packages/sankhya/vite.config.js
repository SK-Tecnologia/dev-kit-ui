import {defineConfig} from 'vite';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8'));

/** Build ESM/CJS - consumo por bundler. Sem CSS e sem dependencia de runtime. */
export default defineConfig({
    define: {__DK_SANKHYA_VERSION__: JSON.stringify(pkg.version)},
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        sourcemap: true,
        lib: {
            entry: resolve(import.meta.dirname, 'src/index.js'),
            name: 'DevKitUISankhya',
            formats: ['es', 'cjs'],
            fileName: (format) => (format === 'es' ? 'dev-kit-ui-sankhya.js' : 'dev-kit-ui-sankhya.cjs')
        }
    }
});
