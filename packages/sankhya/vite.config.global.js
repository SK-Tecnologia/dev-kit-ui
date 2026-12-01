import {defineConfig} from 'vite';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8'));

/**
 * Build IIFE - addon Sankhya / CDN (<script>). Publica window.DevKitUISankhya
 * pelo proprio src/global.js; por isso o name do bundle NAO e DevKitUISankhya
 * (o Rollup atribuiria os exports a esse global - ver vite.config.global.js do core).
 * emptyOutDir: false - roda depois do build ESM e so acrescenta o arquivo.
 */
export default defineConfig({
    define: {__DK_SANKHYA_VERSION__: JSON.stringify(pkg.version)},
    build: {
        outDir: 'dist',
        emptyOutDir: false,
        sourcemap: true,
        lib: {
            entry: resolve(import.meta.dirname, 'src/global.js'),
            name: 'DevKitUISankhyaBundle',
            formats: ['iife'],
            fileName: () => 'dev-kit-ui-sankhya.global.js'
        }
    }
});
