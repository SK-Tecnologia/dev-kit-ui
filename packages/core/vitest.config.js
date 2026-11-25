import {defineConfig} from 'vitest/config';

export default defineConfig({
    test: {
        name: 'core',
        environment: 'jsdom',
        // localStorage só existe em jsdom com uma origem de verdade; em
        // about:blank (o default) o acesso devolve undefined, e SkTreeResizer
        // persiste a largura nele.
        environmentOptions: {jsdom: {url: 'http://localhost/'}},
        include: ['test/**/*.test.js'],
        restoreMocks: true,
        setupFiles: ['./test/setup.js'],
        coverage: {
            provider: 'v8',
            include: ['src/**/*.js'],
            reporter: ['text', 'html'],
            // Piso, não meta: existe para a cobertura não cair sem ninguém
            // perceber quando a onda 2 entrar. Hoje estamos bem acima.
            thresholds: {
                lines: 90,
                statements: 90,
                functions: 95,
                branches: 80
            }
        }
    }
});
