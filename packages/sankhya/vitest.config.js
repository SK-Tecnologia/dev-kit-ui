import {defineConfig} from 'vitest/config';
import {resolve} from 'node:path';

export default defineConfig({
    // Os testes de integracao importam o core pelo FONTE (nao exige build do core).
    resolve: {
        alias: [
            {find: /^@sk-tecnologia\/dev-kit-ui$/, replacement: resolve(import.meta.dirname, '../core/src/index.js')}
        ]
    },
    test: {
        name: 'sankhya',
        environment: 'jsdom',
        environmentOptions: {jsdom: {url: 'http://localhost/'}},
        include: ['test/**/*.test.js'],
        restoreMocks: true,
        unstubGlobals: true,
        coverage: {
            provider: 'v8',
            include: ['src/**/*.js'],
            reporter: ['text', 'html']
        }
    }
});
