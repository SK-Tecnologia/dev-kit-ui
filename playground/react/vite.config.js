import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'node:path';

export default defineConfig({
    plugins: [react()],
    server: {port: 5181, open: true},
    resolve: {
        /**
         * Aponta para o FONTE dos pacotes (nao para dist/): editar um
         * componente do core recarrega o playground na hora.
         *
         * Array (e nao objeto) porque a ORDEM importa: o alias do .css precisa
         * ser avaliado antes do alias do pacote, senao '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css'
         * vira '<...>/src/index.js/dev-kit-ui.css'.
         */
        alias: [
            {
                find: '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css',
                replacement: resolve(import.meta.dirname, '../../packages/core/src/styles/index.css')
            },
            {
                find: '@sk-tecnologia/dev-kit-ui',
                replacement: resolve(import.meta.dirname, '../../packages/core/src/index.js')
            },
            {
                find: '@sk-tecnologia/dev-kit-ui-react',
                replacement: resolve(import.meta.dirname, '../../packages/react/src/index.js')
            }
        ]
    }
});
