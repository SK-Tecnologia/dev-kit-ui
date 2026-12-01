/**
 * global.js
 * ----------------------------------------------------------------------------
 * Entrypoint IIFE (script classico, addon Sankhya sem bundler). Publica
 * window.DevKitUISankhya com todos os exports do index.
 *
 * Carregar DEPOIS de dev-kit-ui.global.js quando quiser os icones extras
 * registrados automaticamente (registerIcons usa window.DevKitUI.icons); sem
 * a lib carregada antes, chame DevKitUISankhya.registerIcons() depois.
 *
 * Sem exports de proposito (mesmo motivo do global.js do core: o Rollup
 * atribuiria os exports ao nome do build.lib.name).
 */
import * as adapters from './index.js';

const raiz = typeof window !== 'undefined' ? window : globalThis;
raiz.DevKitUISankhya = Object.freeze({...adapters});
adapters.registerIcons();
