import {defineConfig} from 'vite';
import {resolve} from 'node:path';

export default defineConfig({
    esbuild: {
        jsx: 'automatic'
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        sourcemap: true,
        lib: {
            entry: resolve(import.meta.dirname, 'src/index.js'),
            name: 'SkUIReact',
            formats: ['es', 'cjs'],
            fileName: (format) => (format === 'es' ? 'sk-ui-react.js' : 'sk-ui-react.cjs')
        },
        rollupOptions: {
            // React e o core ficam de fora do bundle: quem consome ja os tem.
            external: ['react', 'react-dom', 'react/jsx-runtime', '@sk-ui/core']
        }
    }
});
