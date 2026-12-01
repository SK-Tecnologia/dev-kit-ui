import {defineConfig} from 'vite';
import {resolve} from 'node:path';

const raiz = resolve(import.meta.dirname, '../..');

/**
 * Site de exemplos / documentacao (npm run dev:examples / npm run build:examples).
 *
 * Mora aqui, e nao numa workspace propria, pelo mesmo motivo do playground
 * vanilla: assim o site roda com o `node_modules` ja instalado na raiz, sem
 * exigir um `npm install` novo so para abrir a documentacao.
 *
 * `base: './'` porque o roteamento e por hash e o `dist/` precisa funcionar
 * servido de qualquer subpasta - inclusive aberto de dentro do addon.
 */
export default defineConfig({
    root: resolve(raiz, 'examples'),
    base: './',
    server: {port: 5182, open: true},
    build: {
        outDir: resolve(raiz, 'examples/dist'),
        emptyOutDir: true
    },
    resolve: {
        /**
         * Array (e nao objeto) porque a ORDEM importa: o alias do .css precisa
         * ser avaliado antes do alias do pacote, senao '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css'
         * vira '<...>/src/index.js/dev-kit-ui.css'.
         */
        alias: [
            {
                find: '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css',
                replacement: resolve(import.meta.dirname, 'src/styles/index.css')
            },
            {
                find: '@sk-tecnologia/dev-kit-ui',
                replacement: resolve(import.meta.dirname, 'src/index.js')
            }
        ]
    }
});
