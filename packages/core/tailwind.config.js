/**
 * Tailwind em BUILD-TIME apenas (o addon usa o Play CDN hoje; a lib nao pode
 * depender de CDN). Tema identico ao de html5/<Tela>/helpers/TailwindBootstrap.js
 * do modulo-manutecao-skms-all-addon, para que os componentes portados que usam
 * utilitarias (SkDataGrid, SkTree, SkCustomSelect, ...) rendam pixel-a-pixel igual.
 *
 * preflight DESLIGADO: uma biblioteca nunca pode resetar os estilos da pagina
 * que a hospeda (quebraria a tela Sankhya em volta, e o app React do cliente).
 */
export default {
    content: ['./src/**/*.{js,css}'],
    corePlugins: {
        preflight: false
    },
    theme: {
        extend: {
            fontFamily: {
                sans: ['Poppins', 'Inter', 'sans-serif'],
                display: ['Poppins', 'sans-serif']
            },
            colors: {
                brand: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    900: '#14532d'
                },
                success: {100: '#dcfce7', 500: '#22c55e', 700: '#15803d'},
                warning: {100: '#fef9c3', 500: '#eab308'}
            },
            boxShadow: {
                soft: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
                glow: '0 4px 14px 0 rgba(34, 197, 94, 0.39)'
            }
        }
    },
    plugins: []
};
