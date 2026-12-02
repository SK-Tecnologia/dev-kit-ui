/**
 * icons/index.js
 * ----------------------------------------------------------------------------
 * Registry de icones INLINE - resolve a amarra #4 do levantamento: hoje o
 * addon carrega DUAS bibliotecas de iconSvg por CDN (Lucide via
 * <script src="https://unpkg.com/lucide@latest"> e Ionicons via
 * <script type="module" src=".../ionicons.esm.js">) e os componentes misturam
 * <i data-lucide="..."> com <ion-icon name="...">.
 *
 * Aqui os glifos viram string SVG embutida no bundle: funciona offline, sob
 * CSP restritiva, e sem o flash de iconSvg vazio enquanto o CDN nao respondeu.
 * Tracado/viewBox identicos aos do Lucide (24x24, stroke currentColor,
 * stroke-width 2) para o visual nao mudar em relacao ao addon.
 *
 * Nomes Ionicons usados pelos componentes portados ficam registrados como
 * ALIAS (chevron-back -> chevron-left, etc.), entao markup antigo continua
 * valendo.
 */
import {escapeAttr} from '../internal/dom.js';

/** @type {Record<string, string>} conteudo interno do <svg> por nome de iconSvg */
export const ICONS = {
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'ban': '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    'alert-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'help-circle': '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-up': '<path d="m18 15-6-6-6 6"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    'eye': '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M14.08 14.08a3 3 0 1 1-4.16-4.16"/><path d="m2 2 20 20"/>',
    'pipette': '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    'more-vertical': '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
    'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    'printer': '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V2h12v7"/><rect width="12" height="8" x="6" y="14" rx="1"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'calendar': '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    'save': '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    'clipboard-list': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    'filter': '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    'list': '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    'list-filter': '<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
    'table': '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
    'code': '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    'check-circle': '<path d="M21.8 10A10 10 0 1 1 17 3.3"/><path d="m9 11 3 3L22 4"/>',
    'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    'chevrons-up': '<path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/>',
    'chevrons-up-down': '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    'chevrons-down': '<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>',
    'chevrons-left': '<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>',
    'chevrons-right': '<path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/>',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'skip-back': '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" x2="5" y1="19" y2="5"/>',
    'skip-forward': '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
    'file-plus': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="M9 15h6"/>',
    // Icones comuns em telas de cadastro/planejamento (lacuna L7 da migracao).
    'locate': '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    // Preenchido: o fill no proprio elemento vence o `fill: none` herdado do .dk-icon.
    'star-filled': '<polygon fill="currentColor" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'layers': '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'id-card': '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
    'wrench': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'message-square-more': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h.01"/><path d="M12 10h.01"/><path d="M16 10h.01"/>',
    'banknote': '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    // Grade 2x2 (Lucide `layout-grid`), o equivalente visual do `grid-outline` do Ionicons.
    'grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    // Fabrica, caixa e alinhamento no traco Lucide. Os glifos de nivel da
    // arvore (SVG solido original) ficam em SOLID_ICONS / 'level-*'.
    'factory': '<path d="M12 16h.01"/><path d="M16 16h.01"/><path d="M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M8 16h.01"/>',
    'box': '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    'align-left': '<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>'
};

/** Nomes Ionicons/legados que os componentes do addon ainda passam. */
/**
 * Glifos SOLIDOS, com viewBox proprio: preenchidos com currentColor, sem traco
 * (classe `dk-icon--solid`). Sao os icones de nivel da arvore de ativos, iguais
 * ao antigo catalogo NivelIcones do addon: Font Awesome Free 6 solid (industry,
 * align-left, cube, wrench, gear) - licenca CC BY 4.0, https://fontawesome.com/license/free.
 * O nome e `level-<codigo>`, com o codigo gravado em MMS_TRDNIV.ICONE.
 *
 * @type {Record<string, {viewBox: string, svg: string}>}
 */
const SOLID_ICONS = {
    'level-factory': {viewBox: '0 0 576 512', svg: '<path d="M64 32C46.3 32 32 46.3 32 64l0 240 0 48 0 80c0 26.5 21.5 48 48 48l416 0c26.5 0 48-21.5 48-48l0-128 0-151.8c0-18.2-19.4-29.7-35.4-21.1L352 215.4l0-63.2c0-18.2-19.4-29.7-35.4-21.1L160 215.4 160 64c0-17.7-14.3-32-32-32L64 32z"/>'},
    'level-list': {viewBox: '0 0 448 512', svg: '<path d="M288 64c0 17.7-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32L32 352c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/>'},
    'level-cube': {viewBox: '0 0 512 512', svg: '<path d="M234.5 5.7c13.9-5 29.1-5 43.1 0l192 68.6C495 83.4 512 107.5 512 134.6l0 242.9c0 27-17 51.2-42.5 60.3l-192 68.6c-13.9 5-29.1 5-43.1 0l-192-68.6C17 428.6 0 404.5 0 377.4L0 134.6c0-27 17-51.2 42.5-60.3l192-68.6zM256 66L82.3 128 256 190l173.7-62L256 66zm32 368.6l160-57.1 0-188L288 246.6l0 188z"/>'},
    'level-construct': {viewBox: '0 0 512 512', svg: '<path d="M352 320c88.4 0 160-71.6 160-160c0-15.3-2.2-30.1-6.2-44.2c-3.1-10.8-16.4-13.2-24.3-5.3l-76.8 76.8c-3 3-7.1 4.7-11.3 4.7L336 192c-8.8 0-16-7.2-16-16l0-57.4c0-4.2 1.7-8.3 4.7-11.3l76.8-76.8c7.9-7.9 5.4-21.2-5.3-24.3C382.1 2.2 367.3 0 352 0C263.6 0 192 71.6 192 160c0 19.1 3.4 37.5 9.5 54.5L19.9 396.1C7.2 408.8 0 426.1 0 444.1C0 481.6 30.4 512 67.9 512c18 0 35.3-7.2 48-19.9L297.5 310.5c17 6.2 35.4 9.5 54.5 9.5zM80 408a24 24 0 1 1 0 48 24 24 0 1 1 0-48z"/>'},
    'level-settings': {viewBox: '0 0 512 512', svg: '<path d="M495.9 166.6c3.2 8.7 .5 18.4-6.4 24.6l-43.3 39.4c1.1 8.3 1.7 16.8 1.7 25.4s-.6 17.1-1.7 25.4l43.3 39.4c6.9 6.2 9.6 15.9 6.4 24.6c-4.4 11.9-9.7 23.3-15.8 34.3l-4.7 8.1c-6.6 11-14 21.4-22.1 31.2c-5.9 7.2-15.7 9.6-24.5 6.8l-55.7-17.7c-13.4 10.3-28.2 18.9-44 25.4l-12.5 57.1c-2 9.1-9 16.3-18.2 17.8c-13.8 2.3-28 3.5-42.5 3.5s-28.7-1.2-42.5-3.5c-9.2-1.5-16.2-8.7-18.2-17.8l-12.5-57.1c-15.8-6.5-30.6-15.1-44-25.4L83.1 425.9c-8.8 2.8-18.6 .3-24.5-6.8c-8.1-9.8-15.5-20.2-22.1-31.2l-4.7-8.1c-6.1-11-11.4-22.4-15.8-34.3c-3.2-8.7-.5-18.4 6.4-24.6l43.3-39.4C64.6 273.1 64 264.6 64 256s.6-17.1 1.7-25.4L22.4 191.2c-6.9-6.2-9.6-15.9-6.4-24.6c4.4-11.9 9.7-23.3 15.8-34.3l4.7-8.1c6.6-11 14-21.4 22.1-31.2c5.9-7.2 15.7-9.6 24.5-6.8l55.7 17.7c13.4-10.3 28.2-18.9 44-25.4l12.5-57.1c2-9.1 9-16.3 18.2-17.8C227.3 1.2 241.5 0 256 0s28.7 1.2 42.5 3.5c9.2 1.5 16.2 8.7 18.2 17.8l12.5 57.1c15.8 6.5 30.6 15.1 44 25.4l55.7-17.7c8.8-2.8 18.6-.3 24.5 6.8c8.1 9.8 15.5 20.2 22.1 31.2l4.7 8.1c6.1 11 11.4 22.4 15.8 34.3zM256 336a80 80 0 1 0 0-160 80 80 0 1 0 0 160z"/>'}
};

/** viewBox dos icones solidos (nome -> viewBox); o resto usa 0 0 24 24. */
const SOLID_VIEWBOX = {};
Object.keys(SOLID_ICONS).forEach((nome) => {
    ICONS[nome] = SOLID_ICONS[nome].svg;
    SOLID_VIEWBOX[nome] = SOLID_ICONS[nome].viewBox;
});

const ALIAS = {
    'chevron-back': 'chevron-left',
    'chevron-forward': 'chevron-right',
    'chevron-down-outline': 'chevron-down',
    'close': 'x',
    'close-outline': 'x',
    'checkmark': 'check',
    'checkmark-outline': 'check',
    'search-outline': 'search',
    'calendar-outline': 'calendar',
    'time': 'clock',
    'time-outline': 'clock',
    'information-circle-outline': 'info',
    'warning-outline': 'alert-triangle',
    'alert-circle-outline': 'alert-circle',
    'add-outline': 'plus',
    'trash-outline': 'trash-2',
    'settings-outline': 'settings',
    'ellipsis-vertical': 'more-vertical',
    'print-outline': 'printer',
    'download-outline': 'download',
    'funnel-outline': 'filter',
    'document-text-outline': 'file-text',
    'list-outline': 'clipboard-list',
    // Sinonimos Lucide/descritivos dos icones acima.
    'people': 'users',
    'construct': 'wrench',
    'chatbox': 'message-square',
    'cash': 'banknote',
    'layout-grid': 'grid',
    // Nomes Ionicons gravados em layouts de tela (abas, cards).
    'locate-outline': 'locate',
    'people-outline': 'users',
    'star-outline': 'star',
    'layers-outline': 'layers',
    'id-card-outline': 'id-card',
    'construct-outline': 'wrench',
    'chatbox-outline': 'message-square',
    'chatbox-ellipses-outline': 'message-square-more',
    'cash-outline': 'banknote',
    'grid-outline': 'grid',
    'cube': 'box',
    'cube-outline': 'box',
    'business-outline': 'factory'
};

/**
 * Registra (ou substitui) um iconSvg - deixa o consumidor acrescentar o glifo
 * dele sem fork da biblioteca.
 *
 * Com `opts.viewBox` o glifo e SOLIDO (preenchido, sem traco, classe
 * `dk-icon--solid`) e desenhado no viewBox dado - para SVG que nao e do traco
 * Lucide 24x24 (ex.: Font Awesome `0 0 512 512`).
 *
 * @param {string} nome
 * @param {string} conteudoSvg conteudo interno do <svg> (paths, circles, ...)
 * @param {{viewBox?: string}=} opts
 */
export function registerIcon(nome, conteudoSvg, opts) {
    ICONS[nome] = conteudoSvg;
    if (opts && opts.viewBox) {
        SOLID_VIEWBOX[nome] = String(opts.viewBox);
    } else {
        delete SOLID_VIEWBOX[nome];
    }
}

/**
 * @param {string} nome nome do iconSvg (ou alias Ionicons)
 * @returns {string|null} nome canonico, ou null se desconhecido
 */
function resolver(nome) {
    if (!nome) {
        return null;
    }
    if (ICONS[nome]) {
        return nome;
    }
    const alias = ALIAS[nome];
    return alias && ICONS[alias] ? alias : null;
}

/**
 * Devolve o SVG do iconSvg como string, pronto pra concatenar em innerHTML.
 * Icone desconhecido devolve '' (nunca quebra o render de quem chamou).
 *
 * `className` e `size` sao escapados (entram em atributo). `size` numerico
 * vira px; texto com caractere que sairia da declaracao CSS (`;`, `:`,
 * chaves, aspas, `<>`) e ignorado. Os nomes antigos `classe`/`tamanho`
 * continuam aceitos como alias.
 *
 * @param {string} nome
 * @param {{className?: string, size?: string|number}=} opts
 * @returns {string}
 */
export function iconSvg(nome, opts) {
    const canonico = resolver(nome);
    if (!canonico) {
        return '';
    }
    const o = opts || {};
    const extra = o.className != null ? o.className : o.classe;
    const bruto = o.size != null ? o.size : o.tamanho;
    const solido = SOLID_VIEWBOX[canonico];
    const base = solido ? 'dk-icon dk-icon--solid' : 'dk-icon';
    const classe = extra ? base + ' ' + escapeAttr(extra) : base;

    let estilo = '';
    if (bruto != null && bruto !== '') {
        const medida = typeof bruto === 'number' ? bruto + 'px' : String(bruto).trim();
        if (medida && !/[;:{}"'<>\\]/.test(medida)) {
            estilo = ' style="width:' + escapeAttr(medida) + ';height:' + escapeAttr(medida) + '"';
        }
    }
    return '<svg class="' + classe + '" viewBox="' + escapeAttr(solido || '0 0 24 24') + '" aria-hidden="true"' + estilo + '>'
        + ICONS[canonico]
        + '</svg>';
}

/**
 * Troca, dentro de uma raiz, todo elemento marcado com data-dk-icon="nome"
 * pelo SVG correspondente. Equivalente ao lucide.createIcons({nodes}) que os
 * componentes chamavam depois de cada innerHTML - util quando o HTML veio de
 * um template do consumidor em vez de iconSvg().
 *
 * Tambem aceita o markup legado <i data-lucide="nome"> e <ion-icon name="nome">
 * para facilitar a migracao de telas existentes.
 *
 * @param {ParentNode=} raiz default: document
 */
export function renderIcons(raiz) {
    const escopo = raiz || document;
    const seletor = '[data-dk-icon],[data-lucide],ion-icon[name]';
    escopo.querySelectorAll(seletor).forEach((el) => {
        const nome = el.getAttribute('data-dk-icon')
            || el.getAttribute('data-lucide')
            || el.getAttribute('name');
        const svg = iconSvg(nome, {className: el.getAttribute('class') || ''});
        if (!svg) {
            return;
        }
        el.outerHTML = svg;
    });
}

export default {ICONS, iconSvg, registerIcon, renderIcons};
