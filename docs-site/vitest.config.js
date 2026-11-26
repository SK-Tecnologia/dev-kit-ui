import {defineConfig} from 'vitest/config';
import {resolve} from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const core = resolve(raiz, 'packages/core');

/**
 * Suite do site de documentacao. Reaproveita o `setup.js` do core de proposito:
 * as paginas instanciam os componentes de verdade, entao precisam exatamente
 * dos mesmos remendos de ambiente (localStorage em memoria, clientWidth/Height
 * do documentElement) que os testes dos componentes.
 */
export default defineConfig({
    /**
     * `npm run test:docs` roda com `--root docs-site`, e o root do Vite tambem
     * e a fronteira do `server.fs`. Sem liberar a raiz do repo, o setup e o
     * fonte do core - que ficam fora de docs-site/ - nao sao carregados.
     */
    server: {fs: {allow: [raiz]}},
    test: {
        environment: 'jsdom',
        setupFiles: [resolve(core, 'test/setup.js')],
        include: ['test/**/*.test.js']
    },
    resolve: {
        alias: [
            {find: '@sk-ui/core/sk-ui.css', replacement: resolve(core, 'src/styles/index.css')},
            {find: '@sk-ui/core', replacement: resolve(core, 'src/index.js')}
        ]
    }
});
