/**
 * icons.js
 * ----------------------------------------------------------------------------
 * Icones: o Sankhya grava nomes Ionicons (`MTL_TELAABA.ICONE`, `icone` das abas
 * de vinculo: 'cube-outline', 'time-outline'...); a lib desenha SVG do proprio
 * registro ('box', 'clock'...). Aqui fica a traducao nos dois sentidos e os
 * glifos que faltam no registro da lib para a traducao ser completa.
 */
import {globalDevKit, warn} from './internal.js';

/**
 * Nome Ionicons -> nome canonico do registro da lib. Os que a lib ja aceita
 * como alias (grid-outline, layers-outline...) tambem estao aqui para o
 * caminho de volta (toIonIcon) ser deterministico.
 */
export const ION_TO_DK = Object.freeze({
    'grid-outline': 'grid', 'cube-outline': 'box', 'cart-outline': 'shopping-cart',
    'construct-outline': 'wrench', 'build-outline': 'hammer', 'hardware-chip-outline': 'cpu',
    'layers-outline': 'layers', 'list-outline': 'list', 'clipboard-outline': 'clipboard',
    'document-text-outline': 'file-text', 'attach-outline': 'paperclip', 'folder-outline': 'folder',
    'cash-outline': 'banknote', 'calendar-outline': 'calendar', 'time-outline': 'clock',
    'people-outline': 'users', 'warning-outline': 'alert-triangle', 'checkmark-done-outline': 'check-check',
    'speedometer-outline': 'gauge', 'pricetag-outline': 'tag', 'id-card-outline': 'id-card',
    'alert-circle-outline': 'alert-circle', 'link-outline': 'link', 'location-outline': 'map-pin',
    'chatbox-ellipses-outline': 'message-square-more', 'locate-outline': 'locate',
    'information-circle-outline': 'info', 'settings-outline': 'settings', 'search-outline': 'search',
    'star-outline': 'star', 'reorder-two-outline': 'grip', 'flash-outline': 'zap'
});

const DK_TO_ION = {};
Object.keys(ION_TO_DK).forEach((ion) => {
    if (!DK_TO_ION[ION_TO_DK[ion]]) {
        DK_TO_ION[ION_TO_DK[ion]] = ion;
    }
});

/**
 * Galeria de icones de aba (a mesma do editor de abas de vinculo do Sankhya),
 * ja no nome da lib - use em `FieldLayoutEditor.tabIcons` /
 * `CrudScreen.linkedTabs.editor.tabIcons`.
 */
export const TAB_ICONS = Object.freeze([
    'grid-outline', 'cube-outline', 'cart-outline', 'construct-outline',
    'build-outline', 'hardware-chip-outline', 'layers-outline', 'list-outline',
    'clipboard-outline', 'document-text-outline', 'attach-outline', 'folder-outline',
    'cash-outline', 'calendar-outline', 'time-outline', 'people-outline',
    'warning-outline', 'checkmark-done-outline', 'speedometer-outline', 'pricetag-outline'
].map((n) => ION_TO_DK[n]));

/** Glifos que faltam no registro da lib (traco Lucide 24x24, stroke currentColor). */
export const ICON_GLYPHS = Object.freeze({
    'box': '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    'shopping-cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    'hammer': '<path d="m15 12-8.37 8.37a2.12 2.12 0 0 1-3-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/>',
    'cpu': '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    'list': '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    'clipboard': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    'paperclip': '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    'folder': '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    'check-check': '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    'gauge': '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    'tag': '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    'link': '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    'grip': '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
    'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'
});

function registroGlobal() {
    const dk = globalDevKit();
    return dk && dk.icons ? dk.icons : null;
}

/**
 * Registra em `registry` (o `icons` da lib: `{iconSvg, registerIcon}`) os
 * glifos de ICON_GLYPHS que ainda nao existem - nunca sobrescreve um icone
 * da lib. Idempotente. Sem argumento usa `window.DevKitUI.icons`.
 *
 *   import {icons} from '@sk-tecnologia/dev-kit-ui';
 *   registerIcons(icons);
 *
 * @param {{iconSvg: Function, registerIcon: Function}=} registry
 * @returns {string[]} nomes registrados agora
 */
export function registerIcons(registry) {
    const r = registry || registroGlobal();
    if (!r || typeof r.registerIcon !== 'function' || typeof r.iconSvg !== 'function') {
        return [];
    }
    const feitos = [];
    Object.keys(ICON_GLYPHS).forEach((nome) => {
        if (!r.iconSvg(nome)) {
            r.registerIcon(nome, ICON_GLYPHS[nome]);
            feitos.push(nome);
        }
    });
    return feitos;
}

/**
 * Nome Ionicons -> nome do registro da lib. Desconhecido passa igual (e avisa
 * quando `window.DevKitUI` esta carregado e nao desenha o nome).
 * @param {string|null|undefined} nome
 */
export function mapIonIcon(nome) {
    if (!nome) {
        return nome;
    }
    const dkNome = ION_TO_DK[nome] || nome;
    const r = registroGlobal();
    if (r && typeof r.iconSvg === 'function' && !r.iconSvg(dkNome)) {
        warn('icone sem glifo na lib:', nome);
    }
    return dkNome;
}

/**
 * Nome do registro da lib -> nome Ionicons (para gravar em
 * `MTL_TELAABA.ICONE` / `<ion-icon>`). Desconhecido passa igual.
 * @param {string|null|undefined} nome
 */
export function toIonIcon(nome) {
    return nome ? (DK_TO_ION[nome] || nome) : nome;
}

/**
 * Catalogo de icones de nivel da arvore (valor gravado em `MMS_TRDNIV.ICONE`,
 * ate 15 caracteres - limite de `TDDOPC.VALOR`). Substitui o antigo
 * `NivelIcones.js` do addon: o mesmo SVG solido (Font Awesome solid, viewBox
 * proprio), agora no registro da lib como `level-<code>` (classe
 * `dk-icon--solid`).
 *
 * `code` e o que se grava no banco; `icon` e o nome no registro da lib.
 */
export const LEVEL_ICONS = Object.freeze([
    Object.freeze({code: 'factory', label: 'Fábrica / indústria', icon: 'level-factory'}),
    Object.freeze({code: 'list', label: 'Área / lista', icon: 'level-list'}),
    Object.freeze({code: 'cube', label: 'Cubo / centro', icon: 'level-cube'}),
    Object.freeze({code: 'construct', label: 'Chave / sistema', icon: 'level-construct'}),
    Object.freeze({code: 'settings', label: 'Engrenagem / equipamento', icon: 'level-settings'})
]);

/** Codigos de seeds antigos (Ionicons / Font Awesome) -> codigo do catalogo. */
const LEVEL_LEGACY = Object.freeze({
    'business': 'factory', 'storefront': 'factory', 'map': 'list', 'git-network': 'construct',
    'layers': 'cube', 'hardware-chip': 'settings',
    'fa-building': 'factory', 'fa-industry': 'factory', 'fa-map': 'list',
    'fa-screwdriver-wrench': 'construct', 'fa-diagram-project': 'construct',
    'fa-gear': 'settings', 'fa-cog': 'settings', 'fa-puzzle-piece': 'cube',
    'fa-list': 'list', 'fa-cube': 'cube', 'fa-wrench': 'construct',
    'git-network-outline': 'construct', 'layers-outline': 'cube',
    'hardware-chip-outline': 'settings', 'business-outline': 'factory',
    'storefront-outline': 'factory', 'list-outline': 'list', 'cube-outline': 'cube',
    'settings-outline': 'settings', 'construct-outline': 'construct'
});

const LEVEL_POR_CODIGO = {};
LEVEL_ICONS.forEach((item) => {
    LEVEL_POR_CODIGO[item.code] = item;
});

/**
 * Codigo gravado do nivel (atual ou legado) -> nome do icone no registro da
 * lib (`level-*`), pronto para `TreeNode.icon`. Vazio ou desconhecido cai em
 * 'level-factory'.
 *
 *   nodes.map((n) => ({...n, icon: mapLevelIcon(n.ICONE)}));
 *
 * @param {string|null|undefined} code
 * @returns {string}
 */
export function mapLevelIcon(code) {
    const bruto = code == null ? '' : String(code).trim();
    const item = LEVEL_POR_CODIGO[bruto] || LEVEL_POR_CODIGO[LEVEL_LEGACY[bruto]];
    return item ? item.icon : 'level-factory';
}
