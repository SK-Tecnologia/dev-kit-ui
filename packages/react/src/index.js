/**
 * @sk-ui/react
 * ----------------------------------------------------------------------------
 * Wrappers React finos sobre @sk-ui/core. Nenhuma logica de UI mora aqui: o
 * comportamento e exatamente o do core, so embrulhado no ciclo de vida do
 * React (montagem por ref, re-mount quando as props mudam, limpeza no unmount).
 *
 * O CSS nao e importado automaticamente - importe uma vez no seu app:
 *   import '@sk-ui/core/sk-ui.css';
 */
export {SkPaginador} from './SkPaginador.jsx';
export {SkInfoCard} from './SkInfoCard.jsx';
export {useSkToast, useSkTooltip, useSkConfirm} from './hooks.js';
export {useSkComponent} from './internal/useSkComponent.js';

// Reexporta o core para quem precisar da API imperativa direto.
export {SkToast, SkTooltip, SkConfirmDialog, icone, registrarIcone} from '@sk-ui/core';
