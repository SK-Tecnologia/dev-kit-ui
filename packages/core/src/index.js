/**
 * @sk-ui/core
 * ----------------------------------------------------------------------------
 * Entrypoint ESM - consumo por bundler (React, Vite, Next, Webpack):
 *
 *   import {SkToast, SkConfirmDialog} from '@sk-ui/core';
 *   import '@sk-ui/core/sk-ui.css';
 *
 * Para addon Sankhya (script classico, sem bundler) use dist/sk-ui.global.js,
 * que publica os mesmos globais window.Sk* de hoje - ver src/global.js.
 */
import './styles/index.css';

export {SkToast, show as toastShow, dismiss as toastDismiss} from './components/SkToast/SkToast.js';
export {SkTooltip} from './components/SkTooltip/SkTooltip.js';
export {SkConfirmDialog} from './components/SkConfirmDialog/SkConfirmDialog.js';
export {SkPaginador} from './components/SkPaginador/SkPaginador.js';
export {SkInfoCard} from './components/SkInfoCard/SkInfoCard.js';
export {SkCustomSelect, fecharTodos as fecharSelects} from './components/SkCustomSelect/SkCustomSelect.js';
export {SkDatePicker} from './components/SkDatePicker/SkDatePicker.js';
export {SkTreeEstrutura} from './components/SkTree/SkTreeEstrutura.js';
export {SkTreeResizer} from './components/SkTree/SkTreeResizer.js';

export {icone, ICONES, registrarIcone, renderizarIcones} from './icons/index.js';
export {escapeHtml} from './internal/dom.js';

/** Versao da biblioteca, util para log/diagnostico no console do addon. */
export const VERSION = '0.1.0';
