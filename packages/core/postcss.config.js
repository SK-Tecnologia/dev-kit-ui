import autoprefixer from 'autoprefixer';

/**
 * Só autoprefixer. O Tailwind foi retirado do core - ver ARQUITETURA.md §5:
 * uma biblioteca não pode emitir utilitárias genéricas (.hidden, .flex-1,
 * .truncate) no namespace global de quem a consome.
 */
export default {
    plugins: [autoprefixer]
};
