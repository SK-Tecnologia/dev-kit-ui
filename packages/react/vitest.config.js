import {defineConfig} from 'vitest/config';
import {resolve} from 'node:path';

export default defineConfig({
    esbuild: {jsx: 'automatic'},
    resolve: {
        // Aponta para o fonte do core (não para dist/), para o teste rodar sem
        // build prévio e refletir a árvore de trabalho.
        alias: [
            {
                find: '@sk-tecnologia/dev-kit-ui',
                replacement: resolve(import.meta.dirname, '../core/src/index.js')
            }
        ]
    },
    test: {
        name: 'react',
        environment: 'jsdom',
        environmentOptions: {jsdom: {url: 'http://localhost/'}},
        include: ['test/**/*.test.jsx'],
        restoreMocks: true,
        setupFiles: ['./test/setup.js'],
        coverage: {
            provider: 'v8',
            include: ['src/**/*.{js,jsx}'],
            reporter: ['text', 'html'],
            thresholds: {
                lines: 90,
                statements: 90,
                functions: 95,
                branches: 80
            }
        }
    }
});
