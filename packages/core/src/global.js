/**
 * global.js
 * ----------------------------------------------------------------------------
 * Entrypoint IIFE para o addon Sankhya (Add-on Studio HTML5, script classico
 * sem bundler). Publica EXATAMENTE os mesmos globais que o addon ja usa hoje
 * (window.SkToast, window.SkConfirmDialog, window.SkPaginador, ...), entao a
 * migracao e so trocar os <script src="components/SkX/SkX.js"> do launcher
 * .body por um unico <script src="components/sk-ui/sk-ui.global.js">, sem
 * reescrever nenhum controller.
 *
 * Reexporta de ./index.js (e nao dos componentes direto) de proposito: assim
 * o CSS emitido por este build e o mesmo do build ESM, e nao existe risco de
 * o arquivo global sair sem os tokens/base que os componentes precisam.
 */
import {
    SkToast,
    SkTooltip,
    SkConfirmDialog,
    SkPaginador,
    SkInfoCard,
    icone,
    ICONES,
    registrarIcone,
    renderizarIcones,
    VERSION
} from './index.js';

if (typeof window !== 'undefined') {
    window.SkToast = SkToast;
    window.SkTooltip = SkTooltip;
    window.SkConfirmDialog = SkConfirmDialog;
    window.SkPaginador = SkPaginador;
    window.SkInfoCard = SkInfoCard;

    // Namespace agregado - preferir este em codigo novo; os globais soltos
    // acima existem so para compatibilidade com as telas atuais do addon.
    window.SkUI = {
        VERSION,
        SkToast,
        SkTooltip,
        SkConfirmDialog,
        SkPaginador,
        SkInfoCard,
        icones: {icone, ICONES, registrarIcone, renderizarIcones}
    };
}

export {SkToast, SkTooltip, SkConfirmDialog, SkPaginador, SkInfoCard, VERSION};
