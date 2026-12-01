function u(a) {
  const t = document.createElement("div");
  return t.textContent = a == null ? "" : String(a), t.innerHTML;
}
function h(a) {
  return (a == null ? "" : String(a)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function S() {
  return typeof window < "u" && typeof document < "u";
}
const ht = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "alert-circle": '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  "alert-triangle": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  "help-circle": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  "chevron-left": '<path d="m15 18-6-6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-up": '<path d="m18 15-6-6-6 6"/>',
  "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  "arrow-down": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  "eye-off": '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M14.08 14.08a3 3 0 1 1-4.16-4.16"/><path d="m2 2 20 20"/>',
  pipette: '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  "trash-2": '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  "more-vertical": '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V2h12v7"/><rect width="12" height="8" x="6" y="14" rx="1"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  "clipboard-list": '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  "list-filter": '<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
  "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  table: '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  "check-circle": '<path d="M21.8 10A10 10 0 1 1 17 3.3"/><path d="m9 11 3 3L22 4"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  "chevrons-up": '<path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/>',
  "chevrons-up-down": '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
  "chevrons-down": '<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>',
  "chevrons-left": '<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>',
  "chevrons-right": '<path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/>',
  "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  "skip-back": '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" x2="5" y1="19" y2="5"/>',
  "skip-forward": '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
  "file-plus": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="M9 15h6"/>',
  // Icones comuns em telas de cadastro/planejamento (lacuna L7 da migracao).
  locate: '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  // Preenchido: o fill no proprio elemento vence o `fill: none` herdado do .dk-icon.
  "star-filled": '<polygon fill="currentColor" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  "id-card": '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  "message-square": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  "message-square-more": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h.01"/><path d="M12 10h.01"/><path d="M16 10h.01"/>',
  banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  // Grade 2x2 (Lucide `layout-grid`), o equivalente visual do `grid-outline` do Ionicons.
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
}, ti = {
  "chevron-back": "chevron-left",
  "chevron-forward": "chevron-right",
  "chevron-down-outline": "chevron-down",
  close: "x",
  "close-outline": "x",
  checkmark: "check",
  "checkmark-outline": "check",
  "search-outline": "search",
  "calendar-outline": "calendar",
  time: "clock",
  "time-outline": "clock",
  "information-circle-outline": "info",
  "warning-outline": "alert-triangle",
  "alert-circle-outline": "alert-circle",
  "add-outline": "plus",
  "trash-outline": "trash-2",
  "settings-outline": "settings",
  "ellipsis-vertical": "more-vertical",
  "print-outline": "printer",
  "download-outline": "download",
  "funnel-outline": "filter",
  "document-text-outline": "file-text",
  "list-outline": "clipboard-list",
  // Sinonimos Lucide/descritivos dos icones acima.
  people: "users",
  construct: "wrench",
  chatbox: "message-square",
  cash: "banknote",
  "layout-grid": "grid",
  // Nomes Ionicons gravados em layouts de tela (abas, cards).
  "locate-outline": "locate",
  "people-outline": "users",
  "star-outline": "star",
  "layers-outline": "layers",
  "id-card-outline": "id-card",
  "construct-outline": "wrench",
  "chatbox-outline": "message-square",
  "chatbox-ellipses-outline": "message-square-more",
  "cash-outline": "banknote",
  "grid-outline": "grid"
};
function qs(a, t) {
  ht[a] = t;
}
function ei(a) {
  if (!a)
    return null;
  if (ht[a])
    return a;
  const t = ti[a];
  return t && ht[t] ? t : null;
}
function g(a, t) {
  const e = ei(a);
  if (!e)
    return "";
  const i = t || {}, s = i.className != null ? i.className : i.classe, o = i.size != null ? i.size : i.tamanho, n = s ? "dk-icon " + h(s) : "dk-icon";
  let r = "";
  if (o != null && o !== "") {
    const l = typeof o == "number" ? o + "px" : String(o).trim();
    l && !/[;:{}"'<>\\]/.test(l) && (r = ' style="width:' + h(l) + ";height:" + h(l) + '"');
  }
  return '<svg class="' + n + '" viewBox="0 0 24 24" aria-hidden="true"' + r + ">" + ht[e] + "</svg>";
}
function Bs(a) {
  (a || document).querySelectorAll("[data-dk-icon],[data-lucide],ion-icon[name]").forEach((i) => {
    const s = i.getAttribute("data-dk-icon") || i.getAttribute("data-lucide") || i.getAttribute("name"), o = g(s, { className: i.getAttribute("class") || "" });
    o && (i.outerHTML = o);
  });
}
const Pt = "dk-toast", Xt = {
  success: { cls: "dk-toast--success", icon: "check" },
  error: { cls: "dk-toast--error", icon: "alert-circle" },
  warning: { cls: "dk-toast--warning", icon: "alert-triangle" },
  info: { cls: "dk-toast--info", icon: "info" }
};
let N = null, rt = null;
function Ot(a) {
  !a || !document.body.contains(a) || (N && (clearTimeout(N), N = null), a.classList.add("dk-toast--leave"), rt = setTimeout(() => {
    a.parentElement && a.parentElement.removeChild(a);
  }, 400));
}
function U(a, t, e, i) {
  if (!S())
    return;
  const s = i || {}, o = document.getElementById(Pt);
  o && o.remove(), N && (clearTimeout(N), N = null), rt && (clearTimeout(rt), rt = null);
  const n = Xt[a] || Xt.info, r = s.icon || n.icon, l = a === "error" || a === "warning", d = document.createElement("div");
  if (d.id = Pt, d.className = "dk-toast dk-toast--enter " + n.cls, d.setAttribute("role", a === "error" ? "alert" : "status"), d.innerHTML = '<div class="dk-toast-icon" aria-hidden="true">' + g(r) + '</div><div class="dk-toast-body"><h4 class="dk-toast-title">' + u(t) + '</h4><p class="dk-toast-msg">' + u(e) + '</p></div><button type="button" class="dk-toast-close" aria-label="Fechar">' + g("x") + "</button>", document.body.appendChild(d), d.querySelector(".dk-toast-close").addEventListener("click", () => Ot(d)), requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      d.classList.remove("dk-toast--enter");
    });
  }), s.durationMs === 0)
    return;
  const c = typeof s.durationMs == "number" && s.durationMs > 0 ? s.durationMs : l ? 8e3 : 3600;
  N = setTimeout(() => Ot(d), c);
}
function ii() {
  S() && Ot(
    /** @type {HTMLElement} */
    document.getElementById(Pt)
  );
}
const ut = {
  show: U,
  dismiss: ii,
  /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
  success: (a, t, e) => U("success", a, t, e),
  /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
  error: (a, t, e) => U("error", a, t, e),
  /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
  warning: (a, t, e) => U("warning", a, t, e),
  /** @param {string} title @param {string} message @param {{icon?: string, durationMs?: number}=} opts */
  info: (a, t, e) => U("info", a, t, e)
}, Bt = "data-dk-tooltip", Y = 14, ve = 1500;
let pt = !1, Vt = ve, E = null, O = null, K = null, ft = null;
function ye() {
  return E || (E = document.createElement("div"), E.className = "dk-tooltip", E.setAttribute("role", "tooltip"), document.body.appendChild(E), E);
}
function ke(a) {
  const t = ye();
  let e = a.clientX + Y, i = a.clientY + Y;
  const s = t.getBoundingClientRect();
  e + s.width > window.innerWidth - 8 && (e = a.clientX - s.width - Y), i + s.height > window.innerHeight - 8 && (i = a.clientY - s.height - Y), t.style.left = Math.max(4, e) + "px", t.style.top = Math.max(4, i) + "px";
}
function xe(a) {
  ft = a, ke(a);
}
function Se() {
  K && (clearTimeout(K), K = null);
}
function W() {
  Se(), E && E.classList.remove("dk-tooltip--visible"), O = null, document.removeEventListener("mousemove", xe);
}
function si(a) {
  K = null;
  const t = a.getAttribute(Bt);
  if (!t || !ft)
    return;
  const e = ye();
  e.textContent = t, e.classList.add("dk-tooltip--visible"), ke(ft), document.addEventListener("mousemove", xe);
}
function we(a) {
  const t = a.target.closest ? a.target.closest("[" + Bt + "]") : null;
  !t || t === O || (O = t, ft = a, Se(), K = setTimeout(() => si(t), Vt));
}
function Ee(a) {
  if (!O || (a.target.closest ? a.target.closest("[" + Bt + "]") : null) !== O)
    return;
  const e = a.relatedTarget;
  e && typeof O.contains == "function" && O.contains(e) || W();
}
function _t() {
  (K || O) && W();
}
function oi(a) {
  S() && (a && typeof a.delayMs == "number" && (Vt = a.delayMs), !pt && (pt = !0, document.addEventListener("mouseover", we, !0), document.addEventListener("mouseout", Ee, !0), document.addEventListener("mousedown", _t, !0), document.addEventListener("focus", _t, !0), document.addEventListener("scroll", W, !0)));
}
function ni() {
  !S() || !pt || (pt = !1, W(), document.removeEventListener("mouseover", we, !0), document.removeEventListener("mouseout", Ee, !0), document.removeEventListener("mousedown", _t, !0), document.removeEventListener("focus", _t, !0), document.removeEventListener("scroll", W, !0), E && E.parentElement && E.parentElement.removeChild(E), E = null, Vt = ve);
}
const Vs = { init: oi, destroy: ni };
let ai = 0;
const G = [];
class Te {
  constructor() {
    this.overlay = null, this.content = null, this.titleEl = null, this.messageEl = null, this.iconWrap = null, this.btnCancel = null, this.btnConfirm = null, this._fechar = null, this._ensureDom();
  }
  _ensureDom() {
    if (!S())
      return;
    if (this.overlay) {
      this.overlay.isConnected || document.body.appendChild(this.overlay);
      return;
    }
    const t = document.createElement("div");
    t.id = "dk-confirm-dialog-" + ++ai, t.className = "dk-confirm-overlay dk-hidden", t.setAttribute("data-dk-confirm-dialog", ""), t.innerHTML = '<div class="dk-confirm-card" role="dialog" aria-modal="true" aria-labelledby="' + t.id + '-title"><div class="dk-confirm-body"><div class="dk-confirm-icon">' + g("help-circle") + '</div><h3 class="dk-confirm-title" id="' + t.id + '-title">Confirmação</h3><p class="dk-confirm-message"></p></div><div class="dk-confirm-actions"><button type="button" class="dk-confirm-btn dk-confirm-btn-ghost" data-action="cancel">Cancelar</button><button type="button" class="dk-confirm-btn dk-confirm-btn-primary" data-action="confirm">Confirmar</button></div></div>', document.body.appendChild(t), this.overlay = t, this.content = t.querySelector(".dk-confirm-card"), this.titleEl = t.querySelector(".dk-confirm-title"), this.messageEl = t.querySelector(".dk-confirm-message"), this.iconWrap = t.querySelector(".dk-confirm-icon"), this.btnCancel = t.querySelector('[data-action="cancel"]'), this.btnConfirm = t.querySelector('[data-action="confirm"]');
  }
  /**
   * @param {'danger'|'warning'|'info'} type
   * @returns {{icon: string, iconClass: string, confirmClass: string}}
   */
  _tema(t) {
    return t === "danger" ? {
      icon: "alert-triangle",
      iconClass: "dk-confirm-icon--danger",
      confirmClass: "dk-confirm-btn-danger"
    } : t === "info" ? {
      icon: "info",
      iconClass: "dk-confirm-icon--info",
      confirmClass: "dk-confirm-btn-primary"
    } : {
      icon: "help-circle",
      iconClass: "dk-confirm-icon--warning",
      confirmClass: "dk-confirm-btn-primary"
    };
  }
  _setIcon(t) {
    this.iconWrap && (this.iconWrap.innerHTML = g(t));
  }
  /**
   * @param {ConfirmDialogOptions=} options
   * @returns {Promise<boolean>}
   */
  open(t) {
    const e = t || {};
    return this._fechar && this._fechar(!1), this._ensureDom(), this.overlay ? (this.overlay.nextSibling && document.body.appendChild(this.overlay), new Promise((i) => {
      const s = this._tema(e.type || "warning"), o = !!e.onlyOk;
      this.titleEl.textContent = e.title || "Confirmação", this.messageEl.textContent = e.message || "", this.btnConfirm.textContent = e.confirmText || (o ? "Entendi" : "Confirmar"), this.btnCancel.textContent = e.cancelText || "Cancelar", this.iconWrap.className = "dk-confirm-icon " + s.iconClass, this._setIcon(s.icon), this.btnConfirm.className = "dk-confirm-btn " + s.confirmClass, this.btnCancel.classList.toggle("dk-hidden", o);
      const n = (p) => {
        this._fechar = null;
        const f = G.indexOf(this);
        f !== -1 && G.splice(f, 1), this.overlay.classList.add("dk-hidden"), this.btnConfirm.removeEventListener("click", r), this.btnCancel.removeEventListener("click", l), this.overlay.removeEventListener("click", d), document.removeEventListener("keydown", c, !0), i(p);
      }, r = () => n(!0), l = () => n(!1), d = (p) => {
        p.target === this.overlay && n(o);
      }, c = (p) => {
        p.key !== "Escape" || G[G.length - 1] !== this || (p.preventDefault(), p.stopImmediatePropagation(), n(o));
      };
      this._fechar = n, G.push(this), this.btnConfirm.addEventListener("click", r), this.btnCancel.addEventListener("click", l), this.overlay.addEventListener("click", d), document.addEventListener("keydown", c, !0), this.overlay.classList.remove("dk-hidden"), this.btnConfirm.focus();
    })) : Promise.resolve(!1);
  }
  /**
   * Fecha o dialogo aberto por esta instancia, resolvendo a Promise de
   * open() com `false` (como "cancelar"). Seguro sem dialogo aberto.
   */
  close() {
    this._fechar && this._fechar(!1);
  }
  /** @returns {boolean} */
  isOpen() {
    return !!this._fechar;
  }
  /**
   * Fecha (resolvendo false) e remove o overlay DESTA instancia do body. Um
   * open() depois recria o DOM; outras instancias nao sao afetadas.
   */
  destroy() {
    this.close(), this.overlay && this.overlay.parentElement && this.overlay.parentElement.removeChild(this.overlay), this.overlay = null, this.content = null, this.titleEl = null, this.messageEl = null, this.iconWrap = null, this.btnCancel = null, this.btnConfirm = null;
  }
}
const yt = [10, 20, 50, 100];
class ri {
  /** @param {PaginationOptions=} options */
  constructor(t) {
    this.options = t || {}, this._containerLigado = null, this._onClick = null, this._onChange = null;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    if (!t)
      return;
    const e = this._total();
    if (e <= this._pageSize() && e <= this._menorTamanho()) {
      t.innerHTML = "";
      return;
    }
    t.innerHTML = this._renderHTML(), this._wireEvents(t);
  }
  _tamanhos() {
    const t = this.options.pageSizes;
    return Array.isArray(t) && t.length ? t : yt;
  }
  _menorTamanho() {
    return Math.min(...this._tamanhos());
  }
  _pagina() {
    return this.options.page || 1;
  }
  _pageSize() {
    return this.options.pageSize || yt[1];
  }
  _total() {
    return this.options.total || 0;
  }
  _totalPaginas() {
    return Math.max(1, Math.ceil(this._total() / this._pageSize()));
  }
  _renderHTML() {
    const t = this._pagina(), e = this._pageSize(), i = this._total(), s = this._totalPaginas(), o = i === 0 ? 0 : (t - 1) * e + 1, n = Math.min(t * e, i), r = i <= e, l = this._tamanhos().map(
      (p) => '<option value="' + p + '"' + (p === e ? " selected" : "") + ">" + p + "/página</option>"
    ).join(""), d = '<span class="dk-pagination-info">' + o + "–" + n + " de " + i + "</span>", c = r ? d : '<button type="button" class="dk-pagination-btn" data-action="prev"' + (t <= 1 ? " disabled" : "") + ">" + g("chevron-left") + "<span>anterior</span></button>" + d + '<button type="button" class="dk-pagination-btn" data-action="next"' + (t >= s ? " disabled" : "") + "><span>próximo</span>" + g("chevron-right") + "</button>";
    return '<div class="dk-pagination' + (r ? " dk-pagination--single-page" : "") + '">' + c + '<select class="dk-form-input dk-pagination-size" data-action="size" aria-label="Registros por página">' + l + "</select></div>";
  }
  /**
   * Delegacao no container: os listeners ficam no proprio container (que
   * sobrevive ao innerHTML dos filhos ser refeito a cada mount), por isso
   * sao ligados uma unica vez.
   */
  _wireEvents(t) {
    this._containerLigado !== t && (this.destroy(), this._containerLigado = t, this._onClick = (e) => {
      const i = e.target.closest("[data-action]");
      if (!i || i.tagName === "SELECT")
        return;
      const s = i.getAttribute("data-action");
      s === "prev" && this._pagina() > 1 && this._disparar(this._pagina() - 1, this._pageSize()), s === "next" && this._pagina() < this._totalPaginas() && this._disparar(this._pagina() + 1, this._pageSize());
    }, this._onChange = (e) => {
      const i = e.target.closest('[data-action="size"]');
      i && this._disparar(1, parseInt(i.value, 10) || yt[1]);
    }, t.addEventListener("click", this._onClick), t.addEventListener("change", this._onChange));
  }
  /** Solta os listeners do container. Idempotente. */
  destroy() {
    const t = this._containerLigado;
    t && this._onClick && (t.removeEventListener("click", this._onClick), t.removeEventListener("change", this._onChange)), this._onClick = null, this._onChange = null, this._containerLigado = null;
  }
  _disparar(t, e) {
    this.options.page = t, this.options.pageSize = e, typeof this.options.onPageChange == "function" && this.options.onPageChange({ page: t, pageSize: e });
  }
}
const li = "Nenhuma informação.";
class js {
  /** @param {InfoCardOptions=} options */
  constructor(t) {
    this.options = Object.assign({}, t), this.container = null;
  }
  /**
   * Desenha o card no container (o card ocupa o container inteiro - quem
   * chama decide o wrapper/gap entre varios cards empilhados). Chamar de novo
   * substitui o conteudo; sem argumento, redesenha no container atual.
   * @param {HTMLElement=} containerEl
   */
  mount(t) {
    if (t && (this.container = t), !this.container)
      return;
    const e = this.options || {}, i = e.icon ? g(e.icon, { classe: "dk-info-card-icon" }) : "", s = e.emptyText == null ? li : e.emptyText;
    this.container.innerHTML = '<div class="dk-info-card"><div class="dk-info-card-header"><h3 class="dk-info-card-title">' + i + "<span>" + u(e.title) + "</span></h3>" + (e.actionsHtml ? '<div class="dk-info-card-actions">' + e.actionsHtml + "</div>" : "") + '</div><div class="dk-info-card-body" data-empty-text="' + h(s) + '">' + (e.bodyHtml || "") + "</div></div>";
  }
  /** Limpa o container. */
  destroy() {
    this.container && (this.container.innerHTML = ""), this.container = null;
  }
}
const di = Object.freeze(["neutral", "info", "success", "warning", "danger", "brand"]);
function Yt(a) {
  if (a == null || a === "")
    return null;
  const t = String(a).trim();
  return t && !/[;:{}"'<>\\]/.test(t) ? t : null;
}
function Ks(a) {
  const t = typeof a == "object" && a !== null ? a : { text: a };
  if (t.text == null || t.text === "")
    return "";
  let i = "dk-badge dk-badge--" + (di.includes(t.variant) ? t.variant : "neutral");
  t.className && (i += " " + t.className);
  const s = [], o = Yt(t.color), n = Yt(t.background);
  return o && s.push("--dk-badge-color:" + o), n && s.push("--dk-badge-bg:" + n), '<span class="' + h(i) + '"' + (s.length ? ' style="' + h(s.join(";")) + '"' : "") + (t.title ? ' title="' + h(t.title) + '"' : "") + ">" + h(String(t.text)) + "</span>";
}
const kt = 240, $ = 4;
function R() {
  S() && (document.querySelectorAll(".dk-custom-select-dropdown").forEach((a) => {
    a.classList.add("dk-hidden"), a.style.cssText = "", a.parentNode === document.body && a._skHostWrapper && a._skHostWrapper.appendChild(a);
  }), document.querySelectorAll(".dk-custom-select-trigger").forEach((a) => {
    a.classList.remove("dk-custom-select-trigger--open"), a.setAttribute("aria-expanded", "false");
  }));
}
function ci(a, t) {
  const e = a.getBoundingClientRect(), i = window.innerHeight - e.bottom - $, s = e.top - $, o = i < Math.min(kt, t.scrollHeight || kt) && s > i, n = Math.min(kt, Math.max(120, o ? s : i));
  t.style.position = "fixed", t.style.left = e.left + "px", t.style.width = Math.max(e.width, 120) + "px", t.style.maxHeight = n + "px", t.style.overflowY = "auto", t.style.right = "auto", t.style.margin = "0", o ? (t.style.top = "auto", t.style.bottom = window.innerHeight - e.top + $ + "px") : (t.style.bottom = "auto", t.style.top = e.bottom + $ + "px");
}
function hi(a, t, e) {
  R(), t._skHostWrapper = e, document.body.appendChild(t), t.classList.remove("dk-hidden"), a.classList.add("dk-custom-select-trigger--open"), ci(a, t);
  const i = t.querySelector(".dk-custom-select-option--active");
  i && typeof i.scrollIntoView == "function" && i.scrollIntoView({ block: "nearest" });
}
function ui(a, t, e) {
  Array.prototype.forEach.call(a.children, (i) => {
    i.classList.remove("dk-custom-select-option--active"), i.setAttribute("aria-selected", "false");
    const s = i.querySelector(".dk-custom-select-check");
    s && s.remove();
  }), t.classList.add("dk-custom-select-option--active"), t.setAttribute("aria-selected", "true"), t.innerHTML = '<span class="dk-custom-select-option-text">' + u(e) + "</span>" + g("check", { classe: "dk-custom-select-check" });
}
function bt(a, t) {
  const e = t && t.disabledTitle || "Campo protegido";
  if (!S())
    return;
  (a || document).querySelectorAll("select.dk-form-input, select.form-input").forEach((o) => gt(o, e));
}
function pi(a, t) {
  if (a._dkObserver && a._dkObserver.disconnect(), typeof MutationObserver != "function")
    return;
  let e = !1;
  const i = new MutationObserver(() => {
    e || (e = !0, Promise.resolve().then(() => {
      e = !1, a.isConnected && gt(a, t);
    }));
  });
  i.observe(a, {
    childList: !0,
    subtree: !0,
    characterData: !0,
    attributes: !0,
    attributeFilter: ["disabled", "label", "value"]
  }), a._dkObserver = i;
}
function $t(a) {
  const t = a.options[a.selectedIndex];
  return t ? t.text : "";
}
function gt(a, t) {
  {
    if (a.nextElementSibling && a.nextElementSibling.classList.contains("dk-custom-select-wrapper")) {
      const d = a.nextElementSibling, c = d.querySelector(".dk-custom-select-dropdown");
      c && c.parentNode === document.body && c.remove(), d.remove();
    }
    document.querySelectorAll(".dk-custom-select-dropdown").forEach((d) => {
      d._skSelect === a && d.remove();
    }), a.classList.add("dk-hidden", "customized");
    const e = document.createElement("div");
    e.className = "dk-custom-select-wrapper";
    const i = a.options[a.selectedIndex], s = i ? i.text : "", o = document.createElement("button");
    o.type = "button", o.className = "dk-form-input dk-custom-select-trigger", o.disabled = !!a.disabled, o.setAttribute("aria-haspopup", "listbox"), o.setAttribute("aria-expanded", "false"), a.disabled && (o.classList.add("dk-custom-select-trigger--disabled"), o.setAttribute("title", t)), o.innerHTML = '<span class="dk-custom-select-value">' + u(s) + "</span>" + g("chevron-down", { classe: "dk-custom-select-arrow" });
    const n = document.createElement("div");
    n.className = "dk-hidden dk-custom-select-dropdown dk-scrollbar", n.setAttribute("role", "listbox"), n._skSelect = a, n._skHostWrapper = e;
    const r = (d, c) => {
      a.disabled || (a.value = d.value, o.querySelector(".dk-custom-select-value").textContent = d.text, R(), o.setAttribute("aria-expanded", "false"), a.dispatchEvent(new Event("change", { bubbles: !0 })), ui(n, c, d.text));
    };
    Array.prototype.forEach.call(a.options, (d) => {
      const c = document.createElement("div");
      c.className = "dk-custom-select-option", c.setAttribute("role", "option"), c.tabIndex = -1, d.selected ? (c.classList.add("dk-custom-select-option--active"), c.setAttribute("aria-selected", "true"), c.innerHTML = '<span class="dk-custom-select-option-text">' + u(d.text) + "</span>" + g("check", { classe: "dk-custom-select-check" })) : (c.setAttribute("aria-selected", "false"), c.innerHTML = '<span class="dk-custom-select-option-text">' + u(d.text) + "</span>"), c.addEventListener("click", (p) => {
        p.stopPropagation(), r(d, c);
      }), n.appendChild(c);
    });
    const l = () => !n.classList.contains("dk-hidden") && n.parentNode === document.body;
    o.addEventListener("click", (d) => {
      if (d.stopPropagation(), !(a.disabled || o.disabled)) {
        if (l()) {
          R(), o.setAttribute("aria-expanded", "false");
          return;
        }
        if (o.querySelector(".dk-custom-select-value").textContent !== $t(a)) {
          gt(a, t);
          const c = a.nextElementSibling, p = c && c.querySelector(".dk-custom-select-trigger");
          p && p.click();
          return;
        }
        hi(o, n, e), o.setAttribute("aria-expanded", "true");
      }
    }), o.addEventListener("keydown", (d) => {
      if (a.disabled)
        return;
      const c = Array.prototype.slice.call(n.children), p = a.selectedIndex;
      if (d.key === "Escape") {
        R(), o.setAttribute("aria-expanded", "false");
        return;
      }
      if (d.key === "Enter" || d.key === " ") {
        d.preventDefault(), o.click();
        return;
      }
      let f = -1;
      d.key === "ArrowDown" ? f = Math.min(c.length - 1, p + 1) : d.key === "ArrowUp" ? f = Math.max(0, p - 1) : d.key === "Home" ? f = 0 : d.key === "End" && (f = c.length - 1), !(f < 0 || f === p || !c[f]) && (d.preventDefault(), r(a.options[f], c[f]));
    }), e.appendChild(o), e.appendChild(n), a.parentNode.insertBefore(e, a.nextSibling), a._dkOnChange || (a._dkOnChange = () => {
      const d = a.nextElementSibling, c = d && d.querySelector(".dk-custom-select-value");
      c && c.textContent !== $t(a) && gt(a, t);
    }, a.addEventListener("change", a._dkOnChange)), pi(a, t);
  }
}
S() && (document.addEventListener("click", R), window.addEventListener("resize", R), document.addEventListener("scroll", R, !0));
bt.closeAll = R;
const xt = 280, J = 4, St = /* @__PURE__ */ new Set();
function Jt(a) {
  return String(a ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
function Z(a, t) {
  return a === t || String(a) === String(t);
}
class zs {
  /** @param {MultiSelectOptions=} options */
  constructor(t) {
    this.options = Object.assign({}, t || {}), this._values = [], this._container = null, this._containerLigado = null, this._dropdown = null, this._busca = "", this._foco = -1, this._aberto = !1, this._onDocClick = this._onDocClick.bind(this), this._onScroll = this._onScroll.bind(this), this._onResize = () => this.close(), this._onKeydown = this._onKeydown.bind(this);
  }
  /* ------------------------------------------------------------------
   * API publica
   * ---------------------------------------------------------------- */
  /** @param {HTMLElement} containerEl */
  mount(t) {
    if (!(!t || !S()) && (this._container && this._container !== t && this.close(), this._container = t, this._values = this._normalizarValores(this.options.value), t.innerHTML = this._renderTrigger(), this._wireContainer(t), this._aberto || (this._dropdown = null), this._aberto)) {
      if (this.options.disabled) {
        this.close();
        return;
      }
      this._renderLista(), this._posicionar(), this._trigger().classList.add("dk-multi-select-trigger--open"), this._trigger().setAttribute("aria-expanded", "true");
    }
  }
  /** @returns {Array} copia dos valores selecionados, na ordem de `options` */
  getValues() {
    return this._values.slice();
  }
  /** @returns {boolean} */
  isOpen() {
    return this._aberto;
  }
  open() {
    if (this._aberto || !this._container || this.options.disabled)
      return;
    St.forEach((s) => s.close()), this._aberto = !0, St.add(this), this._busca = "", this._foco = -1;
    const t = this._garantirDropdown();
    document.body.appendChild(t), this._renderLista(), this._posicionar();
    const e = this._trigger();
    e.classList.add("dk-multi-select-trigger--open"), e.setAttribute("aria-expanded", "true"), document.addEventListener("click", this._onDocClick, !0), document.addEventListener("scroll", this._onScroll, !0), window.addEventListener("resize", this._onResize);
    const i = t.querySelector(".dk-multi-select-search");
    i && i.focus();
  }
  close() {
    if (!this._aberto)
      return;
    this._aberto = !1, St.delete(this), document.removeEventListener("click", this._onDocClick, !0), document.removeEventListener("scroll", this._onScroll, !0), window.removeEventListener("resize", this._onResize), this._dropdown && this._dropdown.parentNode && this._dropdown.parentNode.removeChild(this._dropdown);
    const t = this._trigger();
    t && (t.classList.remove("dk-multi-select-trigger--open"), t.setAttribute("aria-expanded", "false"));
  }
  destroy() {
    this.close(), this._dropdown = null, this._containerLigado && (this._containerLigado.removeEventListener("click", this._onContainerClick), this._containerLigado.removeEventListener("keydown", this._onKeydown), this._containerLigado.innerHTML = ""), this._containerLigado = null, this._container = null;
  }
  /**
   * Alias de destroy() para o useMontagem do @sk-tecnologia/dev-kit-ui-react, que ainda
   * chama `destruir()` no unmount. Nao faz parte da API documentada.
   */
  destruir() {
    this.destroy();
  }
  /* ------------------------------------------------------------------
   * Estado
   * ---------------------------------------------------------------- */
  _itens() {
    return Array.isArray(this.options.options) ? this.options.options : [];
  }
  /** Mantem so valores que existem nas opcoes, na ordem das opcoes. */
  _normalizarValores(t) {
    const e = Array.isArray(t) ? t : [];
    return this._itens().filter((i) => e.some((s) => Z(s, i.value))).map((i) => i.value);
  }
  _selecionado(t) {
    return this._values.some((e) => Z(e, t));
  }
  _visiveis() {
    const t = Jt(this._busca).trim(), e = this._itens();
    return t ? e.filter((i) => Jt(i.label).includes(t)) : e;
  }
  _mostrarTodos() {
    return this.options.showSelectAll !== !1 && this._visiveis().length > 0;
  }
  /**
   * Linhas navegaveis por teclado, na ordem da tela: o "Selecionar todos"
   * (quando visivel) e depois cada item filtrado.
   */
  _linhas() {
    return (this._mostrarTodos() ? [{ todos: !0 }] : []).concat(this._visiveis().map((e) => ({ op: e })));
  }
  _definir(t) {
    this._values = this._normalizarValores(t), this.options = Object.assign({}, this.options, { value: this._values.slice() }), this._atualizarTrigger(), this._aberto && (this._renderLista(), this._posicionar()), typeof this.options.onChange == "function" && this.options.onChange(this._values.slice());
  }
  _alternar(t) {
    if (this.options.disabled)
      return;
    const e = this._selecionado(t) ? this._values.filter((i) => !Z(i, t)) : this._values.concat([t]);
    this._definir(e);
  }
  /**
   * "Selecionar todos" age sobre os itens VISIVEIS: com busca ativa marca
   * ou desmarca so o que a busca achou, sem mexer no resto da selecao.
   */
  _alternarTodos() {
    if (this.options.disabled)
      return;
    const t = this._visiveis(), e = t.every((s) => this._selecionado(s.value));
    let i;
    e ? i = this._values.filter((s) => !t.some((o) => Z(o.value, s))) : i = this._values.concat(t.map((s) => s.value)), this._definir(i);
  }
  /* ------------------------------------------------------------------
   * Render
   * ---------------------------------------------------------------- */
  _trigger() {
    return this._container ? this._container.querySelector(".dk-multi-select-trigger") : null;
  }
  _renderTrigger() {
    const t = this.options;
    return '<div class="dk-multi-select' + (t.disabled ? " dk-multi-select--disabled" : "") + '"><button type="button" class="dk-form-input dk-multi-select-trigger" aria-haspopup="listbox" aria-expanded="false"' + (t.disabled ? " disabled" : "") + '><span class="dk-multi-select-value">' + this._renderResumo() + "</span>" + g("chevron-down", { classe: "dk-multi-select-arrow" }) + "</button></div>";
  }
  _renderResumo() {
    const t = this.options, e = this._itens(), i = this._itens().filter((r) => this._selecionado(r.value)), s = i.length;
    if (s === 0)
      return '<span class="dk-multi-select-placeholder">' + u(t.placeholder != null ? t.placeholder : "Selecione...") + "</span>";
    if (typeof t.maxTagCount == "number" && t.maxTagCount >= 0) {
      const r = i.slice(0, t.maxTagCount), l = s - r.length;
      return '<span class="dk-multi-select-tags">' + r.map((d) => {
        const c = e.indexOf(d);
        return '<span class="dk-multi-select-tag"><span class="dk-multi-select-tag-text">' + u(d.label) + "</span>" + (t.disabled ? "" : '<span class="dk-multi-select-tag-remove" role="button" data-action="remove" data-index="' + c + '" aria-label="' + h("Remover " + d.label) + '">' + g("x") + "</span>") + "</span>";
      }).join("") + (l > 0 ? '<span class="dk-multi-select-tag dk-multi-select-tag--more">+' + l + "</span>" : "") + "</span>";
    }
    const o = t.allLabel != null ? t.allLabel : "Todos";
    let n;
    return o && s === e.length && e.length > 1 ? n = o : s === 1 ? n = i[0].label : n = (t.selectedText || "{count} selecionados").replace("{count}", String(s)), '<span class="dk-multi-select-summary">' + u(n) + "</span>";
  }
  _atualizarTrigger() {
    const t = this._container && this._container.querySelector(".dk-multi-select-value");
    t && (t.innerHTML = this._renderResumo());
  }
  _garantirDropdown() {
    if (this._dropdown)
      return this._dropdown;
    const t = this.options, e = document.createElement("div");
    return e.className = "dk-multi-select-dropdown", e.innerHTML = (t.searchable ? '<div class="dk-multi-select-search-wrap">' + g("search", { classe: "dk-multi-select-search-icon" }) + '<input type="text" class="dk-multi-select-search" autocomplete="off" placeholder="' + h(t.searchPlaceholder != null ? t.searchPlaceholder : "Buscar...") + '" aria-label="' + h(t.searchPlaceholder != null ? t.searchPlaceholder : "Buscar") + '"></div>' : "") + '<div class="dk-multi-select-list dk-scrollbar" role="listbox" aria-multiselectable="true"></div>', e.addEventListener("click", (i) => {
      i.stopPropagation();
      const s = i.target.closest("[data-action]");
      if (s) {
        if (s.getAttribute("data-action") === "select-all")
          this._alternarTodos();
        else if (s.getAttribute("data-action") === "toggle") {
          const o = this._itens()[Number(s.getAttribute("data-index"))];
          o && this._alternar(o.value);
        }
      }
    }), e.addEventListener("mousedown", (i) => {
      i.target.closest(".dk-multi-select-search") || i.preventDefault();
    }), e.addEventListener("input", (i) => {
      i.target.classList.contains("dk-multi-select-search") && (this._busca = i.target.value, this._foco = -1, this._renderLista(), this._posicionar());
    }), e.addEventListener("keydown", this._onKeydown), this._dropdown = e, e;
  }
  _renderLista() {
    const e = this._garantirDropdown().querySelector(".dk-multi-select-list"), i = this._itens(), s = this._visiveis(), o = this.options, n = this._linhas();
    this._foco >= n.length && (this._foco = n.length - 1);
    let r = 0;
    const l = () => r++ === this._foco ? " dk-multi-select-option--focused" : "";
    if (s.length === 0) {
      e.innerHTML = '<div class="dk-multi-select-empty">' + u(o.emptyText != null ? o.emptyText : "Nenhuma opção encontrada") + "</div>";
      return;
    }
    let d = "";
    if (this._mostrarTodos()) {
      const c = s.filter((f) => this._selecionado(f.value)).length, p = c === 0 ? "none" : c === s.length ? "all" : "some";
      d += '<div class="dk-multi-select-option dk-multi-select-all' + l() + '" role="option" data-action="select-all" aria-selected="' + (p === "all") + '"' + (p === "some" ? ' data-state="indeterminate"' : "") + ">" + this._checkbox(p) + '<span class="dk-multi-select-option-text">' + u(o.selectAllLabel != null ? o.selectAllLabel : "Selecionar todos") + "</span></div>";
    }
    d += s.map((c) => {
      const p = this._selecionado(c.value);
      return '<div class="dk-multi-select-option' + (p ? " dk-multi-select-option--selected" : "") + l() + '" role="option" data-action="toggle" data-index="' + i.indexOf(c) + '" aria-selected="' + p + '">' + this._checkbox(p ? "all" : "none") + '<span class="dk-multi-select-option-text">' + u(c.label) + "</span></div>";
    }).join(""), e.innerHTML = d;
  }
  /** @param {'none'|'some'|'all'} estado */
  _checkbox(t) {
    const e = "dk-multi-select-checkbox" + (t === "all" ? " dk-multi-select-checkbox--checked" : "") + (t === "some" ? " dk-multi-select-checkbox--indeterminate" : ""), i = t === "all" ? g("check") : t === "some" ? '<span class="dk-multi-select-checkbox-dash"></span>' : "";
    return '<span class="' + e + '" aria-hidden="true">' + i + "</span>";
  }
  _posicionar() {
    const t = this._trigger(), e = this._dropdown;
    if (!t || !e)
      return;
    const i = t.getBoundingClientRect(), s = window.innerHeight - i.bottom - J, o = i.top - J, n = s < Math.min(xt, e.scrollHeight || xt) && o > s, r = Math.min(xt, Math.max(120, n ? o : s));
    e.style.position = "fixed", e.style.left = i.left + "px", e.style.width = Math.max(i.width, 160) + "px", e.style.maxHeight = r + "px", n ? (e.style.top = "auto", e.style.bottom = window.innerHeight - i.top + J + "px", e.classList.add("dk-multi-select-dropdown--up")) : (e.style.bottom = "auto", e.style.top = i.bottom + J + "px", e.classList.remove("dk-multi-select-dropdown--up"));
  }
  /* ------------------------------------------------------------------
   * Eventos
   * ---------------------------------------------------------------- */
  /**
   * Delegacao no container, ligada uma vez por container: o innerHTML dos
   * filhos e refeito a cada mount, o container sobrevive.
   */
  _wireContainer(t) {
    this._containerLigado !== t && (this._containerLigado && (this._containerLigado.removeEventListener("click", this._onContainerClick), this._containerLigado.removeEventListener("keydown", this._onKeydown)), this._containerLigado = t, this._onContainerClick = (e) => {
      const i = e.target.closest('[data-action="remove"]');
      if (i) {
        e.stopPropagation();
        const s = this._itens()[Number(i.getAttribute("data-index"))];
        s && this._alternar(s.value);
        return;
      }
      !e.target.closest(".dk-multi-select-trigger") || this.options.disabled || (this._aberto ? this.close() : this.open());
    }, t.addEventListener("click", this._onContainerClick), t.addEventListener("keydown", this._onKeydown));
  }
  _onDocClick(t) {
    const e = t.target;
    this._container && this._container.contains(e) || this._dropdown && this._dropdown.contains(e) || this.close();
  }
  /** Rolar a pagina fecha (como no CustomSelect); rolar a propria lista nao. */
  _onScroll(t) {
    this._dropdown && t.target instanceof Node && this._dropdown.contains(t.target) || this.close();
  }
  _onKeydown(t) {
    if (this.options.disabled)
      return;
    const e = t.target.classList && t.target.classList.contains("dk-multi-select-search"), i = !!(t.target.closest && t.target.closest(".dk-multi-select-trigger"));
    if (!e && !i)
      return;
    if (!this._aberto) {
      i && (t.key === "ArrowDown" || t.key === "Enter" || t.key === " ") && (t.preventDefault(), this.open(), t.key === "ArrowDown" && this._moverFoco(0, !0));
      return;
    }
    const s = this._linhas().length;
    switch (t.key) {
      case "Escape":
        t.preventDefault(), this.close(), this._trigger() && this._trigger().focus();
        return;
      case "Tab":
        this.close();
        return;
      case "ArrowDown":
        t.preventDefault(), this._moverFoco(Math.min(s - 1, this._foco + 1), !0);
        return;
      case "ArrowUp":
        t.preventDefault(), this._moverFoco(Math.max(0, this._foco - 1), !0);
        return;
      case "Home":
        if (e)
          return;
        t.preventDefault(), this._moverFoco(0, !0);
        return;
      case "End":
        if (e)
          return;
        t.preventDefault(), this._moverFoco(s - 1, !0);
        return;
      case "Enter":
      case " ":
        if (t.key === " " && e)
          return;
        if (t.preventDefault(), this._foco < 0) {
          i && this.close();
          return;
        }
        this._acionarFoco();
        return;
    }
  }
  _moverFoco(t, e) {
    if (this._foco = t, this._renderLista(), !e || !this._dropdown)
      return;
    const i = this._dropdown.querySelector(".dk-multi-select-option--focused");
    i && typeof i.scrollIntoView == "function" && i.scrollIntoView({ block: "nearest" });
  }
  _acionarFoco() {
    const t = this._linhas()[this._foco];
    t && (t.todos ? this._alternarTodos() : this._alternar(t.op.value));
  }
}
const j = "date", I = "datetime", D = "time", Zt = /* @__PURE__ */ new Set(), lt = ".dk-input-cal-wrap, .input-cal-wrap", fi = ".dk-btn-cal, .btn-cal", _i = ".dk-date-picker.dk-date-picker--open", Ce = {
  months: [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro"
  ],
  weekdays: ["D", "S", "T", "Q", "Q", "S", "S"],
  now: "Agora",
  ok: "OK",
  prevMonth: "Mês anterior",
  nextMonth: "Próximo mês",
  hour: "Hora",
  minute: "Minuto"
};
let Qt = 0, te = !1;
function Rt() {
  document.querySelectorAll(_i).forEach((a) => a.classList.remove("dk-date-picker--open"));
}
function gi() {
  te || (te = !0, document.addEventListener("click", (a) => {
    a.target.closest(lt) || Rt();
  }), document.addEventListener("keydown", (a) => {
    a.key === "Escape" && Rt();
  }));
}
class z {
  /** @param {DatePickerOptions=} options */
  constructor(t) {
    this.options = t || {}, this.texts = Object.assign({}, Ce, this.options.texts || {}), this.pickerState = {}, this.fieldType = {}, this._listeners = [], this.activePickers = /* @__PURE__ */ new Set(), this._boundEl = /* @__PURE__ */ new Map(), S() && (Qt++, gi());
  }
  _on(t, e, i, s) {
    t.addEventListener(e, i), this._listeners.push({ el: t, type: e, fn: i, id: s });
  }
  /** Solta os listeners ligados a um id (o elemento anterior daquele id). */
  _unbindId(t) {
    this._listeners = this._listeners.filter((e) => e.id !== t ? !0 : (e.el.removeEventListener(e.type, e.fn), !1)), this._boundEl.delete(t);
  }
  /**
   * @param {HTMLInputElement|string} input elemento ou id
   * @param {'date'|'datetime'|'time'=} type default 'date'. Tipo fora da
   *   lista cai em 'date' com um console.warn (uma vez por tipo)
   */
  attachTo(t, e) {
    if (!S())
      return;
    const i = typeof t == "string" ? document.getElementById(t) : t;
    if (!i)
      return;
    i.id || (i.id = "dk-dp-" + ++Qt + "-" + Math.random().toString(36).slice(2, 8));
    const s = i.id, o = e === I || e === D ? e : j;
    if (e != null && e !== "" && e !== o && !Zt.has(String(e)) && (Zt.add(String(e)), typeof console < "u" && console.warn && console.warn('[DatePicker] tipo desconhecido "' + e + `" em attachTo: usando "date". Tipos aceitos: 'date', 'datetime', 'time'.`)), this.fieldType[s] = o, this._boundEl.get(s) === i)
      return;
    const n = i.closest(lt);
    if (!n)
      return;
    this._boundEl.has(s) && this._unbindId(s), this._boundEl.set(s, i), this.activePickers.add(s);
    const r = n.querySelector(fi);
    let l = document.getElementById("dk-date-picker-" + s);
    l && l.parentElement !== n && (l.parentElement.removeChild(l), l = null), l || (l = document.createElement("div"), l.id = "dk-date-picker-" + s, l.className = "dk-date-picker", n.appendChild(l)), r && this._on(r, "click", (d) => {
      d.stopPropagation(), !(i.disabled || r.disabled) && this.togglePicker(s);
    }, s), this._on(i, "input", (d) => {
      i.disabled || (d.target.value = this.maskInput(d.target.value, this.fieldType[s]));
    }, s), this._on(i, "blur", () => {
      const d = this.parseValue(i.value, this.fieldType[s]);
      i.value && !d ? n.classList.add("dk-invalid", "invalid") : (n.classList.remove("dk-invalid", "invalid"), d && (i.value = d));
    }, s), this._on(i, "keydown", (d) => {
      (d.key === "h" || d.key === "H") && (d.preventDefault(), i.value = this.nowStr(this.fieldType[s]), i.dispatchEvent(new Event("change", { bubbles: !0 })), this.closePicker(s));
    }, s);
  }
  /** Solta os listeners deste picker e remove os popups que ele criou. */
  destroy() {
    this._listeners.forEach(({ el: t, type: e, fn: i }) => t.removeEventListener(e, i)), this._listeners = [], this.activePickers.forEach((t) => {
      const e = document.getElementById("dk-date-picker-" + t);
      e && e.parentElement && e.parentElement.removeChild(e);
    }), this.activePickers.clear(), this._boundEl.clear(), this.pickerState = {}, this.fieldType = {};
  }
  togglePicker(t) {
    const e = this.fieldType[t] || j, i = document.getElementById("dk-date-picker-" + t);
    if (!i)
      return;
    const s = i.classList.contains("dk-date-picker--open");
    if (Rt(), s)
      return;
    const o = document.getElementById(t), n = /* @__PURE__ */ new Date(), r = this.parseValue(o.value, e);
    let l = n, d = n.getHours(), c = n.getMinutes();
    if (r)
      if (e === D) {
        const p = r.split(":");
        d = +p[0], c = +p[1];
      } else {
        const p = r.split(" ");
        if (l = this.parseFieldDate(p[0]), p[1]) {
          const f = p[1].split(":");
          d = +f[0], c = +f[1];
        }
      }
    this.pickerState[t] = {
      type: e,
      navYear: l.getFullYear(),
      navMonth: l.getMonth(),
      selYear: l.getFullYear(),
      selMonth: l.getMonth(),
      selDay: l.getDate(),
      hour: d,
      minute: c
    }, this.renderPicker(t), i.classList.add("dk-date-picker--open"), this.adjustAlignment(t);
  }
  /**
   * O popup abre alinhado a esquerda e para BAIXO por padrao. Num campo
   * estreito ou perto da borda de um container que recorta
   * (overflow != visible), isso o deixa cortado. Aqui medimos o primeiro
   * ancestral que recorta, nos dois eixos, e corrigimos: alinhar pela
   * direita (.dk-date-picker--right), abrir para cima (.dk-date-picker--up) ou -
   * quando aquele ancestral e `overflow:hidden`, isto e, nem rolar ate o
   * conteudo cortado e possivel - fugir para `position:fixed` na viewport.
   */
  adjustAlignment(t) {
    const e = document.getElementById(t), i = e && e.closest(lt), s = document.getElementById("dk-date-picker-" + t);
    if (!i || !s)
      return;
    s.classList.remove("dk-date-picker--right", "dk-date-picker--up", "dk-date-picker--fixed"), s.style.cssText = "";
    const o = i.getBoundingClientRect(), n = Math.max(o.width, s.offsetWidth || 240, 240), r = this.clipLimit(i, "right");
    o.left + n > r && s.classList.add("dk-date-picker--right");
    const l = s.offsetHeight, c = this.clipLimit(i, "bottom") - o.bottom, p = o.top - this.clipLimit(i, "top");
    if (!(c >= l + 4)) {
      if (p >= l + 4) {
        s.classList.add("dk-date-picker--up");
        return;
      }
      this.ancestorAllowsScroll(i) || this._fixarNaViewport(s, o, n, l);
    }
  }
  /**
   * True se o primeiro ancestral que recorta verticalmente deixa rolar ate
   * o conteudo cortado (auto/scroll); false se for hidden/clip. Chegar na
   * viewport sem nenhum ancestral que recorte conta como true (e a rolagem
   * da propria pagina).
   */
  ancestorAllowsScroll(t) {
    let e = t.parentElement;
    for (; e && e !== document.body && e !== document.documentElement; ) {
      const i = window.getComputedStyle(e);
      if (i.overflowY === "auto" || i.overflowY === "scroll")
        return !0;
      if (i.overflow !== "visible" || i.overflowX !== "visible" || i.overflowY !== "visible")
        return !1;
      e = e.parentElement;
    }
    return !0;
  }
  /**
   * Ultimo recurso: nem embaixo nem em cima coube dentro do ancestral que
   * recorta, e ele e `overflow:hidden`. Sai do fluxo (coordenadas de
   * viewport) para nao ficar cortado e inacessivel para sempre.
   */
  _fixarNaViewport(t, e, i, s) {
    t.classList.add("dk-date-picker--fixed");
    const o = document.documentElement.clientWidth, n = document.documentElement.clientHeight, r = Math.max(8, Math.min(e.left, o - i - 8));
    let l = e.bottom + 4;
    l + s > n && (l = e.top - s - 4), l = Math.max(8, Math.min(l, n - s - 8)), t.style.position = "fixed", t.style.left = r + "px", t.style.top = l + "px", t.style.right = "auto", t.style.bottom = "auto", t.style.width = i + "px";
  }
  /**
   * Borda do primeiro ancestral com overflow != visible nesse lado (em
   * coordenada de viewport), ou a borda da viewport se nenhum recortar.
   * @param {HTMLElement} el
   * @param {'right'|'bottom'|'top'} lado
   */
  clipLimit(t, e) {
    let i = t.parentElement;
    for (; i && i !== document.body && i !== document.documentElement; ) {
      const s = window.getComputedStyle(i);
      if (s.overflow !== "visible" || s.overflowX !== "visible" || s.overflowY !== "visible")
        return i.getBoundingClientRect()[e];
      i = i.parentElement;
    }
    return e === "right" ? document.documentElement.clientWidth : e === "top" ? 0 : document.documentElement.clientHeight;
  }
  closePicker(t) {
    const e = document.getElementById("dk-date-picker-" + t);
    e && e.classList.remove("dk-date-picker--open");
  }
  renderPicker(t) {
    const e = this.pickerState[t], i = document.getElementById("dk-date-picker-" + t);
    if (!e || !i)
      return;
    const s = e.type;
    let o = "";
    s !== D && (o += this.buildCalendarHtml(e)), s !== j && (o += this.buildTimeRowHtml(e), o += this.buildActionsHtml()), i.innerHTML = o, s !== D && (i.querySelector(".dk-date-picker-prev-month").onclick = (n) => {
      n.stopPropagation(), this.shiftMonth(t, -1);
    }, i.querySelector(".dk-date-picker-next-month").onclick = (n) => {
      n.stopPropagation(), this.shiftMonth(t, 1);
    }, i.querySelectorAll(".dk-date-picker-day:not(.dk-date-picker-day--empty)").forEach((n) => {
      n.onclick = (r) => {
        r.stopPropagation(), this.pickDay(t, parseInt(n.dataset.day, 10));
      };
    })), s !== j && (i.querySelector(".dk-date-picker-hour").onchange = function() {
      e.hour = +this.value;
    }, i.querySelector(".dk-date-picker-minute").onchange = function() {
      e.minute = +this.value;
    }, i.querySelector('[data-action="now"]').onclick = (n) => {
      n.stopPropagation(), this.setNow(t);
    }, i.querySelector('[data-action="ok"]').onclick = (n) => {
      n.stopPropagation(), this.commit(t);
    });
  }
  buildCalendarHtml(t) {
    const e = /* @__PURE__ */ new Date(), i = new Date(t.navYear, t.navMonth, 1).getDay(), s = new Date(t.navYear, t.navMonth + 1, 0).getDate(), o = this.texts;
    let n = '<div class="dk-date-picker-nav"><button type="button" class="dk-date-picker-prev-month" aria-label="' + h(o.prevMonth) + '">&#8249;</button><span class="dk-date-picker-month-label">' + u(o.months[t.navMonth]) + " " + t.navYear + '</span><button type="button" class="dk-date-picker-next-month" aria-label="' + h(o.nextMonth) + '">&#8250;</button></div><div class="dk-date-picker-grid">';
    o.weekdays.forEach((r) => {
      n += '<span class="dk-date-picker-weekday">' + u(r) + "</span>";
    });
    for (let r = 0; r < i; r++)
      n += '<span class="dk-date-picker-day dk-date-picker-day--empty"></span>';
    for (let r = 1; r <= s; r++) {
      let l = "dk-date-picker-day";
      const d = r === e.getDate() && t.navMonth === e.getMonth() && t.navYear === e.getFullYear(), c = r === t.selDay && t.navMonth === t.selMonth && t.navYear === t.selYear;
      d && (l += " dk-date-picker-day--today"), c && (l += " dk-date-picker-day--selected"), n += '<button type="button" class="' + l + '" data-day="' + r + '">' + r + "</button>";
    }
    return n += "</div>", n;
  }
  buildTimeRowHtml(t) {
    let e = "", i = "";
    for (let s = 0; s < 24; s++)
      e += '<option value="' + s + '"' + (s === t.hour ? " selected" : "") + ">" + this.pad(s) + "</option>";
    for (let s = 0; s < 60; s++)
      i += '<option value="' + s + '"' + (s === t.minute ? " selected" : "") + ">" + this.pad(s) + "</option>";
    return '<div class="dk-date-picker-time-row">' + g("clock", { classe: "dk-date-picker-time-icon" }) + '<select class="dk-date-picker-hour" aria-label="' + h(this.texts.hour) + '">' + e + '</select><span class="dk-date-picker-time-sep">:</span><select class="dk-date-picker-minute" aria-label="' + h(this.texts.minute) + '">' + i + "</select></div>";
  }
  buildActionsHtml() {
    return '<div class="dk-date-picker-actions"><button type="button" class="dk-date-picker-btn-link" data-action="now">' + u(this.texts.now) + '</button><button type="button" class="dk-date-picker-btn-ok" data-action="ok">' + u(this.texts.ok) + "</button></div>";
  }
  shiftMonth(t, e) {
    const i = this.pickerState[t];
    i.navMonth += e, i.navMonth > 11 && (i.navMonth = 0, i.navYear++), i.navMonth < 0 && (i.navMonth = 11, i.navYear--), this.renderPicker(t);
  }
  pickDay(t, e) {
    const i = this.pickerState[t];
    i.selDay = e, i.selMonth = i.navMonth, i.selYear = i.navYear, i.type === j ? this.commit(t) : this.renderPicker(t);
  }
  setNow(t) {
    const e = this.pickerState[t], i = /* @__PURE__ */ new Date();
    e.hour = i.getHours(), e.minute = i.getMinutes(), e.type === I && (e.navYear = i.getFullYear(), e.selYear = i.getFullYear(), e.navMonth = i.getMonth(), e.selMonth = i.getMonth(), e.selDay = i.getDate()), this.renderPicker(t);
  }
  commit(t) {
    const e = this.pickerState[t], i = document.getElementById(t);
    let s;
    if (e.type === D)
      s = this.pad(e.hour) + ":" + this.pad(e.minute);
    else {
      const n = this.pad(e.selDay) + "/" + this.pad(e.selMonth + 1) + "/" + e.selYear;
      s = e.type === I ? n + " " + this.pad(e.hour) + ":" + this.pad(e.minute) : n;
    }
    i.value = s;
    const o = i.closest(lt);
    o && o.classList.remove("dk-invalid", "invalid"), i.dispatchEvent(new Event("change", { bubbles: !0 })), this.closePicker(t);
  }
  /**
   * Normaliza um valor digitado, ou null se invalido.
   * @param {string} raw
   * @param {'date'|'datetime'|'time'} type
   * @returns {string|null}
   */
  parseValue(t, e) {
    if (!t)
      return null;
    if (e === D)
      return this.parseTimeOnly(t);
    if (e === I) {
      const i = t.trim().split(/\s+/), s = this.parseDateOnly(i[0]);
      if (!s)
        return null;
      const o = this.parseTimeOnly(i[1] || "00:00");
      return o ? s + " " + o : null;
    }
    return this.parseDateOnly(t);
  }
  parseDateOnly(t) {
    if (!t)
      return null;
    const e = t.trim().replace(/[.\s]/g, "/").replace(/-/g, "/").replace(/\//g, "");
    if (!/^\d{8}$/.test(e))
      return null;
    const i = e.substring(0, 2), s = e.substring(2, 4), o = e.substring(4, 8), n = new Date(+o, +s - 1, +i);
    return n.getFullYear() === +o && n.getMonth() === +s - 1 && n.getDate() === +i ? this.pad(i) + "/" + this.pad(s) + "/" + o : null;
  }
  parseTimeOnly(t) {
    if (!t)
      return null;
    const e = t.replace(/\D/g, "");
    if (e.length !== 4)
      return null;
    const i = +e.slice(0, 2), s = +e.slice(2, 4);
    return i > 23 || s > 59 ? null : this.pad(i) + ":" + this.pad(s);
  }
  parseFieldDate(t) {
    const e = t.split("/");
    return new Date(+e[2], +e[1] - 1, +e[0]);
  }
  /**
   * Mascara progressiva enquanto o usuario digita.
   * @param {string} raw
   * @param {'date'|'datetime'|'time'} type
   * @returns {string}
   */
  maskInput(t, e) {
    let i = t.replace(/\D/g, "");
    if (e === D)
      return i = i.slice(0, 4), i.length >= 3 ? i.slice(0, 2) + ":" + i.slice(2) : i;
    if (e === I) {
      i = i.slice(0, 12);
      const s = this.maskDatePart(i.slice(0, 8)), o = i.slice(8);
      return o.length ? s + " " + (o.length >= 3 ? o.slice(0, 2) + ":" + o.slice(2) : o) : s;
    }
    return this.maskDatePart(i.slice(0, 8));
  }
  maskDatePart(t) {
    return t.length >= 5 ? t.slice(0, 2) + "/" + t.slice(2, 4) + "/" + t.slice(4) : t.length >= 3 ? t.slice(0, 2) + "/" + t.slice(2) : t;
  }
  pad(t) {
    return String(t).padStart(2, "0");
  }
  /** Valor de "agora" no formato do tipo. */
  nowStr(t) {
    const e = /* @__PURE__ */ new Date(), i = this.pad(e.getDate()) + "/" + this.pad(e.getMonth() + 1) + "/" + e.getFullYear(), s = this.pad(e.getHours()) + ":" + this.pad(e.getMinutes());
    return t === D ? s : t === I ? i + " " + s : i;
  }
}
z.TYPE_DATE = j;
z.TYPE_DATETIME = I;
z.TYPE_TIME = D;
z.DEFAULT_TEXTS = Ce;
let mi = 0;
const C = {
  title: "Pesquisa",
  placeholder: "Buscar por código ou descrição...",
  codeLabel: "Código",
  descriptionLabel: "Descrição",
  emptyText: "Nenhum registro encontrado.",
  selectText: "Selecionar",
  hiddenIdTooltip: "Código sistêmico"
};
class jt {
  constructor() {
    this.overlay = null, this.titleEl = null, this.inputEl = null, this.tbodyEl = null, this.closeBtn = null, this.options = {}, this.allItems = [], this._dadosVisiveis = [], this._elementoAnterior = null, this._buscaAtual = 0, this._ensureDom();
  }
  _ensureDom() {
    if (!S())
      return;
    if (this.overlay) {
      this.overlay.isConnected || document.body.appendChild(this.overlay);
      return;
    }
    const t = "dk-search-modal-" + ++mi, e = t + "-title", i = document.createElement("div");
    i.id = t, i.className = "dk-search-modal-overlay dk-hidden", i.setAttribute("data-dk-search-modal", ""), i.innerHTML = '<div class="dk-search-modal-card" role="dialog" aria-modal="true" aria-labelledby="' + e + '"><div class="dk-search-modal-header"><h3 class="dk-search-modal-title" id="' + e + '">' + u(C.title) + '</h3><button type="button" class="dk-search-modal-close" aria-label="Fechar">' + g("x") + '</button></div><div class="dk-search-modal-search"><span class="dk-search-modal-search-icon" aria-hidden="true">' + g("search") + '</span><input type="text" class="dk-form-input dk-search-modal-input" id="' + t + '-input" placeholder="' + h(C.placeholder) + '" autocomplete="off"></div><div class="dk-search-modal-body dk-scrollbar"><table class="dk-search-modal-table"><thead><tr><th class="dk-search-modal-th dk-search-modal-th--code">' + u(C.codeLabel) + '</th><th class="dk-search-modal-th">' + u(C.descriptionLabel) + '</th><th class="dk-search-modal-th dk-search-modal-th--action"></th></tr></thead><tbody class="dk-search-modal-tbody"></tbody></table></div></div>', document.body.appendChild(i), this.overlay = i, this.titleEl = i.querySelector(".dk-search-modal-title"), this.inputEl = i.querySelector(".dk-search-modal-input"), this.tbodyEl = i.querySelector(".dk-search-modal-tbody"), this.closeBtn = i.querySelector(".dk-search-modal-close"), this._wireEvents();
  }
  /**
   * Ligados UMA vez, no elemento que sobrevive ao innerHTML das linhas ser
   * refeito a cada render. Nada aqui publica funcao global.
   */
  _wireEvents() {
    this.closeBtn.addEventListener("click", () => this.close()), this.inputEl.addEventListener("input", () => {
      if (typeof this.options.onSearch == "function") {
        this._buscarRemoto(this.inputEl.value);
        return;
      }
      this.filterData();
    }), this.tbodyEl.addEventListener("click", (t) => {
      const e = t.target.closest("[data-index]");
      e && this._selecionar(Number(e.getAttribute("data-index")));
    }), this.overlay.addEventListener("click", (t) => {
      t.target === this.overlay && this.close();
    }), this.overlay.addEventListener("keydown", (t) => {
      if (t.key === "Escape") {
        t.stopPropagation(), this.close();
        return;
      }
      if (t.key === "Enter" && t.target === this.inputEl && this._dadosVisiveis.length === 1) {
        t.preventDefault(), this._selecionar(0);
        return;
      }
      (t.key === "Enter" || t.key === " " || t.key === "Spacebar") && t.target instanceof Element && t.target.matches(".dk-search-modal-row[data-index]") && (t.preventDefault(), this._selecionar(Number(t.target.getAttribute("data-index"))));
    });
  }
  /**
   * Chama onSearch e, se ele devolver lista/Promise, desenha so a resposta
   * da busca mais recente. Cada termo novo (e cada open/close) invalida as
   * buscas anteriores.
   *
   * @param {string} termo
   */
  _buscarRemoto(t) {
    const e = ++this._buscaAtual, i = () => e === this._buscaAtual && this.isOpen();
    let s;
    try {
      s = this.options.onSearch(t, { isCurrent: i });
    } catch (o) {
      console.error("[SearchModal] onSearch falhou:", o);
      return;
    }
    if (Array.isArray(s)) {
      this.renderData(s);
      return;
    }
    s && typeof s.then == "function" && s.then((o) => {
      Array.isArray(o) && i() && this.renderData(o);
    }, (o) => console.error("[SearchModal] onSearch falhou:", o));
  }
  /** @param {number} indice posicao na lista VISIVEL */
  _selecionar(t) {
    const e = this._dadosVisiveis[t];
    e && (typeof this.options.onSelect == "function" && this.options.onSelect({
      code: e.code,
      description: e.description,
      hiddenId: e.hiddenId != null ? e.hiddenId : null,
      context: this.options.context != null ? this.options.context : null
    }), this.close());
  }
  /** @param {SearchModalOptions=} options */
  open(t) {
    if (this._ensureDom(), !this.overlay)
      return;
    this.options = t || {}, this._buscaAtual++, this.allItems = this.options.items || [], this._elementoAnterior = document.activeElement, this.titleEl.textContent = this.options.title || C.title, this.inputEl.value = "", this.inputEl.setAttribute("placeholder", this.options.placeholder || C.placeholder);
    const e = this.overlay.querySelectorAll(".dk-search-modal-th");
    e[0].textContent = this.options.codeLabel || C.codeLabel, e[1].textContent = this.options.descriptionLabel || C.descriptionLabel, this.renderData(this.allItems), this.overlay.classList.remove("dk-hidden"), this.inputEl.focus();
  }
  /** @returns {boolean} */
  isOpen() {
    return !!this.overlay && !this.overlay.classList.contains("dk-hidden");
  }
  close() {
    this.overlay && (this.overlay.classList.add("dk-hidden"), this._buscaAtual++, typeof this.options.onClose == "function" && this.options.onClose(), this._elementoAnterior && typeof this._elementoAnterior.focus == "function" && this._elementoAnterior.focus(), this._elementoAnterior = null);
  }
  /**
   * Redesenha a lista. E o ponto de entrada da busca server-side: quem usa
   * `onSearch` chama este metodo com o resultado de cada consulta.
   *
   * @param {SearchModalItem[]} items
   */
  renderData(t) {
    if (!this.tbodyEl)
      return;
    const e = t || [];
    this._dadosVisiveis = e;
    const i = this.options;
    if (!e.length) {
      this.tbodyEl.innerHTML = '<tr><td colspan="3" class="dk-search-modal-empty">' + u(i.emptyText || C.emptyText) + "</td></tr>";
      return;
    }
    const s = u(i.selectText || C.selectText), o = h(i.hiddenIdTooltip || C.hiddenIdTooltip);
    this.tbodyEl.innerHTML = e.map((n, r) => {
      const l = n.hiddenId != null && n.hiddenId !== "";
      return '<tr class="dk-search-modal-row" data-index="' + r + '" tabindex="0"><td class="dk-search-modal-td dk-search-modal-td--code"><div class="dk-search-modal-code">' + u(String(n.code)) + "</div>" + (l ? '<div class="dk-search-modal-hidden-id" data-dk-tooltip="' + o + '">' + u(String(n.hiddenId)) + "</div>" : "") + '</td><td class="dk-search-modal-td dk-search-modal-td--description">' + u(String(n.description)) + '</td><td class="dk-search-modal-td dk-search-modal-td--action"><span class="dk-search-modal-select-btn">' + s + "</span></td></tr>";
    }).join("");
  }
  /** Filtro client-side sobre `items` - code, description e hiddenId. */
  filterData() {
    const t = (this.inputEl ? this.inputEl.value : "").toLowerCase();
    if (!t) {
      this.renderData(this.allItems);
      return;
    }
    const e = (i) => i != null && String(i).toLowerCase().indexOf(t) !== -1;
    this.renderData(this.allItems.filter(
      (i) => e(i.code) || e(i.description) || e(i.hiddenId)
    ));
  }
  /** Remove o overlay DESTA instancia do DOM (as outras nao sao afetadas). */
  destroy() {
    this._buscaAtual++, this.overlay && this.overlay.parentElement && this.overlay.parentElement.removeChild(this.overlay), this.overlay = null, this.tbodyEl = null, this.inputEl = null, this.titleEl = null, this.closeBtn = null, this._dadosVisiveis = [];
  }
}
jt.DEFAULTS = C;
const wt = 280, Q = 8, bi = 220, Et = [
  { value: "contains", label: "Contém", needsValue: !0 },
  { value: "equals", label: "Igual a", needsValue: !0 },
  { value: "notEquals", label: "Diferente de", needsValue: !0 },
  { value: "greaterThan", label: "Maior que", needsValue: !0 },
  { value: "greaterThanOrEqual", label: "Maior ou igual a", needsValue: !0 },
  { value: "lessThan", label: "Menor que", needsValue: !0 },
  { value: "lessThanOrEqual", label: "Menor ou igual a", needsValue: !0 },
  { value: "empty", label: "Está vazio", needsValue: !1 },
  { value: "notEmpty", label: "Não está vazio", needsValue: !1 }
];
class vi {
  constructor() {
    this.options = {}, this._el = null, this._valoresTodos = [], this._selecionadas = [], this._buscaValores = "", this._condicao = "contains", this._valorCondicao = "", this._onDocMouseDown = null, this._onKeyDown = null, this._onScrollResize = null;
  }
  /** @param {ColumnFilterOptions} options */
  open(t) {
    if (!S())
      return;
    this.close(), this.options = t || {}, this._valoresTodos = (this.options.values || []).map((i) => ({
      ...i,
      value: i.value == null ? "" : String(i.value)
    })), this._buscaValores = "";
    const e = this.options.currentState || {};
    this._condicao = e.condition || "contains", this._valorCondicao = e.conditionValue || "", this._selecionadas = e.selectedValues ? e.selectedValues.map((i) => i == null ? "" : String(i)) : this._valoresTodos.map((i) => i.value), this._criarEl(), this._render(), this._posicionar(), this._wireGlobais();
  }
  close() {
    this._onDocMouseDown && (document.removeEventListener("mousedown", this._onDocMouseDown, !0), this._onDocMouseDown = null), this._onKeyDown && (document.removeEventListener("keydown", this._onKeyDown), this._onKeyDown = null), this._onScrollResize && (window.removeEventListener("scroll", this._onScrollResize, !0), window.removeEventListener("resize", this._onScrollResize), this._onScrollResize = null), this._el && this._el.parentElement && this._el.parentElement.removeChild(this._el), this._el = null;
  }
  /** Alias de close(), para simetria com os demais componentes. */
  destroy() {
    this.close();
  }
  /** @returns {boolean} */
  isOpen() {
    return !!this._el;
  }
  _criarEl() {
    const t = document.createElement("div");
    t.className = "dk-column-filter", t.setAttribute("role", "dialog"), document.body.appendChild(t), this._el = t, this._wireEventosLocais();
  }
  _wireGlobais() {
    this._onDocMouseDown = (t) => {
      const e = this.options.anchorEl, i = this._el && this._el.contains(t.target), s = e && e.contains(t.target);
      !i && !s && this.close();
    }, this._onKeyDown = (t) => {
      t.key === "Escape" && this.close();
    }, this._onScrollResize = () => this._posicionar(), document.addEventListener("mousedown", this._onDocMouseDown, !0), document.addEventListener("keydown", this._onKeyDown), window.addEventListener("scroll", this._onScrollResize, !0), window.addEventListener("resize", this._onScrollResize);
  }
  /**
   * Fixa o popover logo abaixo da ancora, alinhado pela direita; abre para
   * cima quando falta espaco embaixo (coluna perto do rodape da tela).
   */
  _posicionar() {
    if (!this._el || !this.options.anchorEl)
      return;
    const t = this.options.anchorEl.getBoundingClientRect(), e = t.bottom + 6;
    let i = window.innerWidth - t.right;
    i + wt > window.innerWidth - Q && (i = Math.max(Q, window.innerWidth - wt - Q));
    const s = window.innerHeight - e - Q;
    s < bi && t.top > s ? (this._el.style.top = "", this._el.style.bottom = window.innerHeight - t.top + 6 + "px") : (this._el.style.bottom = "", this._el.style.top = e + "px"), this._el.style.right = i + "px", this._el.style.width = wt + "px";
  }
  /* --------------------------------------------------------------- estado */
  /** @returns {ColumnFilterValue[]} */
  _valoresVisiveis() {
    const t = this._buscaValores.trim().toLowerCase();
    return t ? this._valoresTodos.filter(
      (e) => String(e.label || "").toLowerCase().indexOf(t) >= 0
    ) : this._valoresTodos;
  }
  _todasMarcadas() {
    return this._valoresTodos.length > 0 && this._valoresTodos.every((t) => this._selecionadas.indexOf(t.value) >= 0);
  }
  /**
   * "Nada para limpar": condicao no default e sem texto, e toda a lista
   * marcada. Mesmo criterio do atalho em `_aplicar()` — aplicar sem ter
   * mexido em nada vira `onClear`, e nao um filtro vazio guardado.
   */
  _semFiltroAtivo() {
    return this._condicao === "contains" && !this._valorCondicao.trim() && this._todasMarcadas();
  }
  /* --------------------------------------------------------------- render */
  _render() {
    const t = Et.find((i) => i.value === this._condicao) || Et[0], e = Et.map(
      (i) => '<option value="' + i.value + '"' + (i.value === this._condicao ? " selected" : "") + ">" + u(i.label) + "</option>"
    ).join("");
    this._el.innerHTML = '<div class="dk-column-filter-header"><span class="dk-column-filter-title">Filtrar: <strong>' + u(this.options.label || "") + '</strong></span><button type="button" class="dk-column-filter-close" data-action="close" aria-label="Fechar">' + g("x") + '</button></div><div class="dk-column-filter-body dk-scrollbar"><div class="dk-column-filter-section"><span class="dk-column-filter-label">Condição</span><select class="dk-form-input dk-column-filter-condition" data-action="condition" aria-label="Condição">' + e + "</select>" + (t.needsValue ? '<input type="text" class="dk-form-input dk-column-filter-value" data-action="condition-value" placeholder="Valor" value="' + h(this._valorCondicao) + '">' : "") + '</div><div class="dk-column-filter-section"><span class="dk-column-filter-label">Valores</span><input type="text" class="dk-form-input dk-column-filter-search" data-action="search" placeholder="Pesquisar valores..." value="' + h(this._buscaValores) + '"><label class="dk-column-filter-item dk-column-filter-item--all"><input type="checkbox" class="dk-checkbox" data-action="all"' + (this._todasMarcadas() ? " checked" : "") + '><span class="dk-column-filter-item-label">(Selecionar todos)</span></label><div class="dk-column-filter-list dk-scrollbar" data-role="list">' + this._renderItens() + '</div><p class="dk-column-filter-count" data-role="count">' + this._textoContagem() + '</p></div></div><div class="dk-column-filter-footer"><button type="button" class="dk-column-filter-btn" data-action="clear"' + (this._semFiltroAtivo() ? " disabled" : "") + '>Limpar filtro</button><button type="button" class="dk-column-filter-btn dk-column-filter-btn--primary" data-action="apply">Aplicar</button></div>';
  }
  /** Só a lista — redesenhada sozinha na busca, sem refazer o popover. */
  _renderItens() {
    const t = this._valoresVisiveis();
    return t.length ? t.map((e) => {
      const i = this._selecionadas.indexOf(e.value) >= 0;
      return '<label class="dk-column-filter-item"><input type="checkbox" class="dk-checkbox" data-value="' + h(e.value) + '"' + (i ? " checked" : "") + '><span class="dk-column-filter-item-label">' + u(e.label || "(Em branco)") + '</span><span class="dk-column-filter-item-count">' + (e.count != null ? e.count : "") + "</span></label>";
    }).join("") : '<p class="dk-column-filter-empty">Nenhum valor encontrado.</p>';
  }
  _textoContagem() {
    return this._selecionadas.length + " valor(es) selecionado(s)";
  }
  /** Repinta só a lista, o "selecionar todos", a contagem e o Limpar. */
  _atualizarLista() {
    const t = this._el.querySelector('[data-role="list"]');
    t && (t.innerHTML = this._renderItens());
    const e = this._el.querySelector('[data-role="count"]');
    e && (e.textContent = this._textoContagem());
    const i = this._el.querySelector('[data-action="all"]');
    i && (i.checked = this._todasMarcadas());
    const s = this._el.querySelector('[data-action="clear"]');
    s && (s.disabled = this._semFiltroAtivo());
  }
  /**
   * Delegação no popover: os listeners ficam no `_el`, que sobrevive ao
   * innerHTML ser refeito, então são ligados uma vez, quando o `_el` nasce
   * em `_criarEl()` — nunca por render nem por item.
   */
  _wireEventosLocais() {
    const t = this._el;
    t.addEventListener("click", (e) => {
      const i = e.target.closest("[data-action]");
      if (!i || i.tagName === "SELECT" || i.tagName === "INPUT")
        return;
      const s = i.getAttribute("data-action");
      s === "close" ? this.close() : s === "clear" ? this._limpar() : s === "apply" && this._aplicar();
    }), t.addEventListener("change", (e) => {
      const i = e.target;
      if (i.matches('[data-action="condition"]')) {
        this._condicao = i.value, this._render();
        return;
      }
      if (i.matches('[data-action="all"]')) {
        this._selecionadas = i.checked ? this._valoresTodos.map((s) => s.value) : [], this._atualizarLista();
        return;
      }
      if (i.matches("[data-value]")) {
        const s = i.getAttribute("data-value"), o = this._selecionadas.indexOf(s);
        i.checked && o < 0 ? this._selecionadas.push(s) : !i.checked && o >= 0 && this._selecionadas.splice(o, 1);
        const n = t.querySelector('[data-role="count"]');
        n && (n.textContent = this._textoContagem());
        const r = t.querySelector('[data-action="all"]');
        r && (r.checked = this._todasMarcadas());
        const l = t.querySelector('[data-action="clear"]');
        l && (l.disabled = this._semFiltroAtivo());
      }
    }), t.addEventListener("input", (e) => {
      const i = e.target;
      if (i.matches('[data-action="condition-value"]')) {
        this._valorCondicao = i.value;
        const s = t.querySelector('[data-action="clear"]');
        s && (s.disabled = this._semFiltroAtivo());
      } else i.matches('[data-action="search"]') && (this._buscaValores = i.value, this._atualizarLista());
    }), t.addEventListener("keydown", (e) => {
      e.key === "Enter" && e.target.matches('[data-action="condition-value"]') && (e.preventDefault(), this._aplicar());
    });
  }
  /* -------------------------------------------------------------- acoes */
  _limpar() {
    typeof this.options.onClear == "function" && this.options.onClear(), this.close();
  }
  _aplicar() {
    if (this._semFiltroAtivo()) {
      this._limpar();
      return;
    }
    const t = {
      condition: this._condicao,
      conditionValue: this._valorCondicao,
      selectedValues: this._todasMarcadas() ? null : this._selecionadas.slice()
    };
    typeof this.options.onApply == "function" && this.options.onApply(t), this.close();
  }
}
const yi = { PNG: !0, JPEG: !0, JPG: !0, GIF: !0, WEBP: !0 }, ki = {
  PDF: { icon: "file-text", variant: "pdf" },
  DOC: { icon: "file-text", variant: "doc" },
  DOCX: { icon: "file-text", variant: "doc" },
  XLS: { icon: "table", variant: "xls" },
  XLSX: { icon: "table", variant: "xls" },
  CSV: { icon: "table", variant: "xls" },
  XML: { icon: "code", variant: "xml" },
  JSON: { icon: "code", variant: "xml" }
}, xi = { icon: "file-text", variant: "default" };
class Le {
  /** @param {FileGalleryOptions=} options */
  constructor(t) {
    this.options = t || {}, this._host = null, this._onClique = null, this._onTecla = null;
  }
  /**
   * Monta/remonta no host. Sem binding reativo: chame de novo depois de
   * alterar `.options`.
   * @param {HTMLElement} host
   */
  mount(t) {
    t && (this._host !== t && (this.destroy(), this._host = t, this._wireEvents()), this._render());
  }
  /**
   * UM listener no host, que sobrevive ao innerHTML dos cartoes ser refeito
   * a cada selecao. Na origem era um listener por cartao, religado a cada
   * render.
   */
  _wireEvents() {
    this._onClique = (t) => {
      const e = t.target.closest('[data-action="download"]');
      if (e) {
        t.stopPropagation(), this._baixar(e.getAttribute("data-key"));
        return;
      }
      const i = t.target.closest("[data-key]");
      i && this._selecionar(i.getAttribute("data-key"));
    }, this._onTecla = (t) => {
      if (t.key !== "Enter" && t.key !== " " && t.key !== "Spacebar" || t.target.closest('[data-action="download"]'))
        return;
      const e = t.target.closest(".dk-file-gallery-card[data-key]");
      if (!e)
        return;
      t.preventDefault();
      const i = e.getAttribute("data-key");
      this._selecionar(i);
      const s = [...this._host.querySelectorAll(".dk-file-gallery-card[data-key]")].find((o) => o.getAttribute("data-key") === i);
      s && s.focus();
    }, this._host.addEventListener("click", this._onClique), this._host.addEventListener("keydown", this._onTecla);
  }
  /** @param {FileGalleryItem} linha */
  _chaveDe(t) {
    const e = this.options.getItemKey;
    return e ? e(t) : t && t.id;
  }
  /** @param {string} chave @returns {FileGalleryItem|null} */
  _linhaPorChave(t) {
    return (this.options.items || []).find((i) => String(this._chaveDe(i)) === String(t)) || null;
  }
  /** Clicar no cartao ja selecionado DESseleciona - e o toggle da origem. */
  _selecionar(t) {
    const e = this.options.selectedItemKey != null && String(this.options.selectedItemKey) === String(t), i = e ? null : this._linhaPorChave(t);
    this.options.selectedItemKey = e ? null : t, this._render(), typeof this.options.onSelect == "function" && this.options.onSelect(i);
  }
  _baixar(t) {
    const e = this._linhaPorChave(t);
    if (e) {
      if (typeof this.options.onDownload == "function") {
        this.options.onDownload(e);
        return;
      }
      e.url && Le.downloadFile(e.url, e.name);
    }
  }
  /* --------------------------------------------------------------- render */
  _render() {
    const t = this._host;
    if (!t)
      return;
    const e = this.options.items || [];
    if (!e.length) {
      t.innerHTML = '<div class="dk-file-gallery-empty">' + u(this.options.emptyText || "Nenhum item") + "</div>";
      return;
    }
    const i = this.options.selectedItemKey, s = e.map((o) => {
      const n = this._chaveDe(o), r = i != null && String(n) === String(i);
      return this._montarCartao(o, n, r);
    }).join("");
    t.innerHTML = '<div class="dk-file-gallery dk-scrollbar">' + s + "</div>";
  }
  /** @returns {boolean} */
  _ehImagem(t) {
    return !!yi[String(t || "").toUpperCase()];
  }
  _montarCartao(t, e, i) {
    const s = String(t.type || "").toUpperCase(), o = t.name || "(sem descrição)", n = h(e ?? ""), r = h(o), l = u(o), d = this._ehImagem(s) ? '<div class="dk-file-gallery-thumb"><img src="' + h(t.url || "") + '" alt="' + r + '" loading="lazy"></div>' : (() => {
      const p = (this.options.iconByType || ki)[s] || xi;
      return '<div class="dk-file-gallery-icon dk-file-gallery-icon--' + p.variant + '">' + g(p.icon) + '<span class="dk-file-gallery-type-tag">' + u(s) + "</span></div>";
    })();
    return '<div class="dk-file-gallery-card' + (i ? " dk-file-gallery-card--active" : "") + '" data-key="' + n + '" role="button" tabindex="0" aria-pressed="' + (i ? "true" : "false") + '">' + (i ? '<div class="dk-file-gallery-check" aria-hidden="true">' + g("check") + "</div>" : "") + d + '<div class="dk-file-gallery-footer"><span class="dk-file-gallery-name" title="' + r + '">' + l + '</span><button type="button" class="dk-file-gallery-download" data-action="download" data-key="' + n + '" data-dk-tooltip="Baixar" aria-label="Baixar">' + g("download") + "</button></div></div>";
  }
  /** Solta o listener do host. */
  destroy() {
    this._host && this._onClique && this._host.removeEventListener("click", this._onClique), this._host && this._onTecla && this._host.removeEventListener("keydown", this._onTecla), this._onClique = null, this._onTecla = null, this._host = null;
  }
  /**
   * Forca o download (em vez de so abrir numa aba) buscando o conteudo via
   * fetch e disparando um `<a download>` sobre o Blob.
   *
   * Depende de o servidor remoto permitir fetch cross-origin. Se falhar
   * (CORS bloqueado, rede fora), cai para `window.open` como ultimo recurso:
   * o usuario ainda consegue salvar pela propria aba.
   *
   * Cancelamento: passe `{signal}` de um `AbortController`. Abortado, o
   * fetch rejeita com `AbortError` e a funcao devolve false SEM abrir aba
   * - cancelar nao e falha de CORS.
   *
   * Estatico para poder ser reusado fora de uma instancia.
   *
   * @param {string} url URL pronta
   * @param {string=} fileName nome sugerido
   * @param {{signal?: AbortSignal}=} opts
   * @returns {Promise<boolean>} true se baixou via Blob, false se caiu no
   *   fallback ou foi abortado
   */
  static async downloadFile(t, e, i) {
    const s = i && i.signal;
    try {
      const o = await fetch(t, s ? { mode: "cors", signal: s } : { mode: "cors" });
      if (!o.ok)
        throw new Error("status " + o.status);
      const n = await o.blob(), r = URL.createObjectURL(n), l = document.createElement("a");
      return l.href = r, l.download = e || "", document.body.appendChild(l), l.click(), l.remove(), URL.revokeObjectURL(r), !0;
    } catch (o) {
      return o && o.name === "AbortError" || s && s.aborted || window.open(t, "_blank", "noopener"), !1;
    }
  }
}
let Si = 1;
const wi = 300, Ae = {
  apply: "Aplicar",
  all: "Todos",
  periodStart: "Dt. Inicial",
  periodEnd: "Dt. Final",
  search: "Pesquisar",
  searchTitle: "Pesquisa",
  codePlaceholder: "Cód.",
  descriptionPlaceholder: "(todos)",
  datePlaceholder: "dd/mm/aaaa",
  openCalendar: "Abrir calendário"
};
class Me {
  /** @param {FilterPanelOptions=} options */
  constructor(t) {
    this.options = t || {}, this._id = Si++, this._secaoAberta = this.options.defaultOpenSection != null ? this.options.defaultOpenSection : 0, this._valores = Object.assign({}, this.options.initialValues || {}), this._containerEl = null, this._datePicker = null, this._debouncePesquisa = null, this._onClick = null;
  }
  /** Textos efetivos: default + `options.texts`. */
  get texts() {
    return Object.assign({}, Ae, this.options.texts || {});
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._containerEl !== t ? (this._soltarListeners(), this._containerEl = t, this._wireEvents(t)) : this._capturarValores(), this._render());
  }
  /**
   * Valores atuais de TODOS os campos renderizados, lidos direto do DOM -
   * reflete digitacao em andamento, aplicada ou nao.
   * @returns {Object<string, *>}
   */
  getValues() {
    return this._capturarValores(), Object.assign({}, this._valores);
  }
  /** Reseta todos os campos (inclusive os dois lados de um 'period'). */
  clear() {
    this._valores = {}, this._render();
  }
  /** @param {number} index -1 fecha todas */
  openSection(t) {
    this._capturarValores(), this._secaoAberta = t, this._render();
  }
  /**
   * Captura o que esta no DOM para servir de seed do proximo render. Le todo
   * `[data-field]`, o que inclui o input de descricao dos lookups (que
   * carrega `data-field="<field>Description"`).
   */
  _capturarValores() {
    if (!this._containerEl)
      return;
    const t = {};
    this._containerEl.querySelectorAll("[data-field]").forEach((e) => {
      t[e.getAttribute("data-field")] = e.value;
    }), this._valores = t;
  }
  /* --------------------------------------------------------------- render */
  _render() {
    this._containerEl && (this._containerEl.innerHTML = this._renderHTML(), bt(this._containerEl), this._wireDatePickers(this._containerEl));
  }
  _renderHTML() {
    const t = this.options.sections || [], e = this._renderRodape();
    return '<div class="dk-filter-panel"><button type="button" class="dk-filter-panel-apply" data-action="apply">' + u(this.texts.apply) + '</button><div class="dk-filter-panel-body dk-scrollbar">' + t.map((i, s) => this._renderSecao(i, s)).join("") + "</div>" + (e ? '<div class="dk-filter-panel-footer">' + e + "</div>" : "") + "</div>";
  }
  _renderSecao(t, e) {
    const i = this._secaoAberta !== e;
    return '<div class="dk-filter-panel-section' + (i ? " dk-filter-panel-section--collapsed" : "") + '"><button type="button" class="dk-filter-panel-section-header" data-section="' + e + '" aria-expanded="' + !i + '"><span class="dk-filter-panel-section-title">' + u(t.title || "") + '</span><span class="dk-filter-panel-section-chevron" aria-hidden="true">' + g("chevron-down") + '</span></button><div class="dk-filter-panel-section-body">' + (t.fields || []).map((s) => this._renderCampo(s)).join("") + "</div></div>";
  }
  _renderRodape() {
    const t = this.options.footerButtons || [];
    return t.length ? t.map(
      (e, i) => '<button type="button" class="dk-filter-panel-footer-btn" data-footer="' + i + '">' + (e.icon ? g(e.icon) : "") + "<span>" + u(e.label || "") + "</span></button>"
    ).join("") : "";
  }
  _renderCampo(t) {
    if ((t.type || "text") === "period") {
      const e = this.texts;
      return '<div class="dk-filter-panel-field dk-filter-panel-field--period">' + this._renderCampoData(t.field + "Start", e.periodStart, t.required) + this._renderCampoData(t.field + "End", e.periodEnd, t.required) + "</div>";
    }
    return '<div class="dk-filter-panel-field">' + this._renderCampoSimples(t) + "</div>";
  }
  _renderLabel(t, e) {
    return '<label class="dk-form-label">' + u(t || "") + (e ? ' <span class="dk-filter-panel-required">*</span>' : "") + "</label>";
  }
  _renderCampoSimples(t) {
    const e = t.type || "text", i = this._valores[t.field], s = h(t.field), o = this._renderLabel(t.label, t.required), n = this.texts;
    if (e === "list") {
      const r = '<option value="">' + u(n.all) + "</option>" + (t.options || []).map((l) => {
        const d = l.value, c = l.label, p = String(d) === String(i) ? " selected" : "";
        return '<option value="' + h(d) + '"' + p + ">" + u(c ?? d) + "</option>";
      }).join("");
      return o + '<select class="dk-form-input" data-field="' + s + '">' + r + "</select>";
    }
    if (e === "number")
      return o + '<input type="number" class="dk-form-input" data-field="' + s + '" value="' + h(i) + '">';
    if (e === "date")
      return o + this._htmlCampoData(t.field, i);
    if (e === "lookup") {
      const r = this._valores[t.field + "Description"];
      return o + '<div class="dk-filter-panel-lookup"><div class="dk-filter-panel-lookup-code"><button type="button" class="dk-filter-panel-lookup-btn" data-lookup="' + s + '" data-dk-tooltip="' + h(n.search) + '" aria-label="' + h(n.search) + '">' + g("search") + '</button><input type="text" class="dk-form-input" placeholder="' + h(n.codePlaceholder) + '" data-field="' + s + '" value="' + h(i) + '"></div><input type="text" class="dk-form-input dk-filter-panel-lookup-description" readonly placeholder="' + h(n.descriptionPlaceholder) + '" data-field="' + s + 'Description" value="' + h(r) + '" tabindex="-1"></div>';
    }
    return o + '<input type="text" class="dk-form-input" data-field="' + s + '" value="' + h(i) + '">';
  }
  _renderCampoData(t, e, i) {
    return '<div class="dk-filter-panel-date-field">' + this._renderLabel(e, i) + this._htmlCampoData(t, this._valores[t]) + "</div>";
  }
  _htmlCampoData(t, e) {
    const i = this.texts, s = "dk-fl-" + this._id + "-" + t;
    return '<div class="dk-input-cal-wrap" data-date-input="' + h(s) + '"><input type="text" id="' + h(s) + '" placeholder="' + h(i.datePlaceholder) + '" data-field="' + h(t) + '" value="' + h(e) + '"><button type="button" class="dk-btn-cal" tabindex="-1" aria-label="' + h(i.openCalendar) + '">' + g("calendar") + "</button></div>";
  }
  /* -------------------------------------------------------------- eventos */
  /**
   * UM listener no container, que sobrevive ao innerHTML ser refeito a cada
   * toggle de secao.
   */
  _wireEvents(t) {
    this._onClick = (e) => {
      const i = e.target.closest("[data-section]");
      if (i) {
        const n = Number(i.getAttribute("data-section"));
        this.openSection(this._secaoAberta === n ? -1 : n);
        return;
      }
      const s = e.target.closest("[data-lookup]");
      if (s) {
        this._abrirPesquisa(s.getAttribute("data-lookup"));
        return;
      }
      const o = e.target.closest("[data-footer]");
      if (o) {
        const n = (this.options.footerButtons || [])[Number(o.getAttribute("data-footer"))];
        n && typeof n.onClick == "function" && n.onClick();
        return;
      }
      e.target.closest('[data-action="apply"]') && typeof this.options.onApply == "function" && this.options.onApply(this.getValues());
    }, t.addEventListener("click", this._onClick);
  }
  _wireDatePickers(t) {
    this._datePicker || (this._datePicker = new z()), t.querySelectorAll("[data-date-input]").forEach((e) => {
      this._datePicker.attachTo(e.getAttribute("data-date-input"), "date");
    });
  }
  /** @returns {FilterPanelField|null} */
  _campoPorCodigo(t) {
    let e = null;
    return (this.options.sections || []).forEach((i) => {
      (i.fields || []).forEach((s) => {
        s.field === t && (e = s);
      });
    }), e;
  }
  /**
   * Abre o modal compartilhado (`options.searchModal`) chamando
   * `field.search(term)`.
   */
  _abrirPesquisa(t) {
    const e = this._campoPorCodigo(t), i = this.options.searchModal;
    if (!e || typeof e.search != "function" || !i)
      return;
    const s = (l) => (Array.isArray(l) ? l : l && l.items || []).map((c) => ({
      code: c.code != null ? c.code : "",
      description: c.description || "",
      hiddenId: c.hiddenId
    })), o = (l) => {
      clearTimeout(this._debouncePesquisa), this._debouncePesquisa = setTimeout(() => {
        Promise.resolve(e.search(l)).then((d) => i.renderData(s(d)));
      }, wi);
    }, n = ({ code: l, description: d }) => {
      this._capturarValores(), this._valores[t] = l, this._valores[t + "Description"] = d, this._render();
    }, r = this.texts;
    return Promise.resolve(e.search("")).then((l) => {
      i.open({
        title: e.label ? r.searchTitle + ": " + e.label : r.searchTitle,
        items: s(l),
        context: t,
        onSearch: o,
        onSelect: n
      });
    });
  }
  _soltarListeners() {
    this._containerEl && this._onClick && this._containerEl.removeEventListener("click", this._onClick), this._onClick = null;
  }
  /** Solta listeners, date picker e debounce pendente. */
  destroy() {
    clearTimeout(this._debouncePesquisa), this._debouncePesquisa = null, this._soltarListeners(), this._datePicker && (this._datePicker.destroy(), this._datePicker = null), this._containerEl = null;
  }
}
Me.DEFAULT_TEXTS = Ae;
const Ei = 160, ee = 64, Ti = "dk-data-grid-col-widths-";
class Kt {
  /** @param {DataGridOptions=} options */
  constructor(t) {
    this.options = t || {}, this.filters = {}, this._columnFilterPopover = null, this._larguras = {}, this._largurasCarregadas = !1, this._resizeState = null, this._ordenacao = null, this._containerEl = null, this._listeners = [], this._onMoveDoc = null, this._onUpDoc = null;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._containerEl !== t && (this._soltarListeners(), this._containerEl = t, this._wireDelegacao(t)), this._carregarLargurasSeNecessario(), t.innerHTML = this._renderHTML(), this._ajustarIndeterminado(t));
  }
  /* ------------------------------------------------------ dados/derivados */
  _chaveLinha(t) {
    return typeof this.options.getRowKey == "function" ? this.options.getRowKey(t) : t.id;
  }
  _colunasVisiveis() {
    return (this.options.columns || []).slice().sort((t, e) => (t.order || 0) - (e.order || 0)).filter((t) => t.visible !== !1);
  }
  _colunaPorCampo(t) {
    return this._colunasVisiveis().find((e) => e.field === t);
  }
  /** Texto da celula - o retorno de `format` tambem e texto, salvo html:true. */
  _valorFormatado(t, e) {
    if (typeof t.format == "function")
      return t.format(e) || "";
    const i = e[t.field];
    return i == null ? "" : String(i);
  }
  /**
   * Texto PURO da celula, para filtro por condicao e rotulo do funil. Com
   * `html: true` o `format` devolve markup (ex.: renderBadge): as tags saem
   * e as entidades basicas voltam a caractere, senao o funil listaria
   * `<span class=...>` e "contem 'span'" casaria toda linha.
   */
  _textoPlano(t, e) {
    const i = this._valorFormatado(t, e);
    return t.html !== !0 ? i : String(i).replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").trim();
  }
  _celulaHtml(t, e) {
    const i = this._valorFormatado(t, e);
    return t.html === !0 ? i : u(i);
  }
  /* ----------------------------------------------------------- filtragem */
  /**
   * `linha` passa no filtro de UMA coluna se passar nos dois criterios,
   * combinados por E:
   *   - condicao/conditionValue: comparacao numerica quando os dois lados
   *     parseiam como numero, textual sobre o valor JA FORMATADO (o mesmo
   *     texto que a celula mostra) caso contrario. `vazio`/`nao_vazio`
   *     ignoram conditionValue; sem conditionValue preenchido, este criterio
   *     nao filtra nada;
   *   - selectedValues: null = todos; array = so passam as linhas cujo
   *     valor BRUTO esteja na lista.
   */
  _passaColumnFilter(t, e, i) {
    if (!i)
      return !0;
    const s = e[t.field], o = i.condition || "contains", n = (i.conditionValue || "").trim(), r = s == null || String(s).trim() === "";
    if (o === "empty" && !r || o === "notEmpty" && r)
      return !1;
    if (o !== "empty" && o !== "notEmpty" && n) {
      const l = this._textoPlano(t, e).toLowerCase(), d = n.toLowerCase(), c = parseFloat(String(s ?? "").replace(",", ".")), p = parseFloat(n.replace(",", ".")), f = !isNaN(c) && !isNaN(p);
      if (o === "contains" && l.indexOf(d) < 0 || o === "equals" && (f ? c !== p : l !== d) || o === "notEquals" && (f ? c === p : l === d) || o === "greaterThan" && !(f && c > p) || o === "greaterThanOrEqual" && !(f && c >= p) || o === "lessThan" && !(f && c < p) || o === "lessThanOrEqual" && !(f && c <= p))
        return !1;
    }
    if (i.selectedValues) {
      const l = s == null ? "" : String(s);
      if (i.selectedValues.indexOf(l) < 0)
        return !1;
    }
    return !0;
  }
  /**
   * @param {{excluirCampo?: string}=} opts `excluirCampo` ignora o filtro da
   *   propria coluna - usado pelo funil para contar valores considerando so
   *   os filtros DAS OUTRAS colunas, igual ao Excel.
   */
  _linhasFiltradas(t) {
    const e = t || {}, i = this.options.rows || [], s = Object.keys(this.filters).filter((o) => this.filters[o] && o !== e.excluirCampo);
    return s.length ? i.filter((o) => s.every((n) => {
      const r = this._colunaPorCampo(n);
      return !r || this._passaColumnFilter(r, o, this.filters[n]);
    })) : i;
  }
  /* ----------------------------------------------------------- ordenacao */
  _ordenavel(t) {
    return this.options.sortable !== !1 && t.sortable !== !1;
  }
  /** nenhuma -> ASC -> DESC -> nenhuma; volta para ASC se o campo mudou. */
  _alternarOrdenacao(t) {
    const e = this._ordenacao;
    !e || e.field !== t ? this._ordenacao = { field: t, direction: "asc" } : e.direction === "asc" ? this._ordenacao = { field: t, direction: "desc" } : this._ordenacao = null, typeof this.options.onSort == "function" && this.options.onSort(this._ordenacao), this.mount(this._containerEl);
  }
  /** Filtradas + ordenadas pelo valor BRUTO (nao pelo `format`). */
  _linhasExibidas() {
    const t = this._linhasFiltradas(), e = this._ordenacao;
    if (!e || !e.field)
      return t;
    const i = e.field, s = e.direction === "desc" ? -1 : 1;
    return t.slice().sort((o, n) => {
      const r = o[i], l = n[i];
      return r == null && l == null ? 0 : r == null ? -1 * s : l == null ? 1 * s : typeof r == "number" && typeof l == "number" ? (r - l) * s : String(r).localeCompare(String(l), "pt-BR") * s;
    });
  }
  /* ------------------------------------------------------------ larguras */
  _chaveArmazenamento() {
    return this.options.storageKey ? (typeof this.options.storagePrefix == "string" ? this.options.storagePrefix : Ti) + this.options.storageKey : null;
  }
  _carregarLargurasSeNecessario() {
    if (this._largurasCarregadas)
      return;
    this._largurasCarregadas = !0;
    const t = this._chaveArmazenamento();
    if (t)
      try {
        const e = window.localStorage.getItem(t);
        e && (this._larguras = JSON.parse(e) || {});
      } catch {
      }
  }
  _salvarLarguras() {
    const t = this._chaveArmazenamento();
    if (t)
      try {
        window.localStorage.setItem(t, JSON.stringify(this._larguras));
      } catch {
      }
  }
  _larguraDe(t) {
    const e = this._larguras[t.field];
    return e && e >= ee ? e : t.defaultWidth || Ei;
  }
  _redimensionavel() {
    return this.options.resizable !== void 0 ? !!this.options.resizable : !this.options.plain;
  }
  _filtravel() {
    return this.options.filterable !== void 0 ? !!this.options.filterable : !this.options.plain;
  }
  _reordenavelColunas() {
    return !!this.options.reorderableColumns;
  }
  _selecaoMultiplaAtiva() {
    return !!this.options.multiSelect;
  }
  _chavesSelecionadas() {
    return (this.options.selectedRowKeys || []).map(String);
  }
  /**
   * Largura inline do <th>/<td>. SEM `max-width` de proposito: com max-width
   * travado igual a width, a tabela ficava presa na soma das colunas e
   * sobrava um vazio a direita sempre que o container ficasse mais largo
   * (ex.: ao esconder a sidebar). width/min-width sao o PISO; sem max-width
   * a coluna cresce para preencher a sobra.
   */
  _estiloLarguraColuna(t) {
    if (!this._redimensionavel())
      return "";
    const e = this._larguraDe(t);
    return ' style="width:' + e + "px;min-width:" + e + 'px"';
  }
  /* -------------------------------------------------------------- render */
  _renderHTML() {
    const t = !!this.options.plain, e = this._redimensionavel(), i = this._colunasVisiveis(), s = this._linhasExibidas(), o = !t && typeof this.options.onConfigure == "function", n = typeof this.options.rowActions == "function", r = this._selecaoMultiplaAtiva(), l = i.reduce((p, f) => p + this._larguraDe(f), 0) + (o ? 36 : 0) + (r ? 36 : 0), d = e ? ' style="table-layout:fixed;width:100%;min-width:' + l + 'px"' : "";
    return '<table class="' + ("dk-data-grid" + (t ? " dk-data-grid--plain" : "") + (e ? " dk-data-grid--resizable" : "")) + '"' + d + "><thead><tr>" + this._renderThSelecao(s) + i.map((p) => this._renderTh(p)).join("") + (o ? '<th class="dk-data-grid-th dk-data-grid-th--config"><button type="button" class="dk-data-grid-config-btn" data-action="configure" data-dk-tooltip="Configurar colunas" aria-label="Configurar colunas">' + g("settings") + "</button></th>" : "") + (n ? '<th class="dk-data-grid-th dk-data-grid-th--actions"></th>' : "") + (e ? '<th class="dk-data-grid-th dk-data-grid-th--flex" aria-hidden="true"></th>' : "") + "</tr></thead><tbody>" + this._renderCorpo(i, s, o) + "</tbody>" + this._renderRodape(i, s, o) + "</table>";
  }
  _renderTh(t) {
    const e = this._reordenavelColunas(), i = this._filtravel(), s = this._ordenavel(t), o = this._ordenacao && this._ordenacao.field === t.field ? this._ordenacao.direction : null, n = o === "asc" ? "chevron-up" : o === "desc" ? "chevron-down" : "chevrons-up-down", r = h(t.field), l = u(t.label || t.field), d = s ? '<button type="button" class="dk-data-grid-sort' + (o ? " dk-data-grid-sort--active" : "") + '" data-sort="' + r + '" data-dk-tooltip="Ordenar"><span>' + l + '</span><span class="dk-data-grid-sort-icon" aria-hidden="true">' + g(n) + "</span></button>" : "<span>" + l + "</span>", c = !!this.filters[t.field];
    return '<th class="dk-data-grid-th' + (e ? " dk-data-grid-th--draggable" : "") + '" data-column="' + r + '"' + (e ? ' draggable="true"' : "") + this._estiloLarguraColuna(t) + '><div class="dk-data-grid-th-row">' + d + (i ? '<button type="button" class="dk-data-grid-filter-btn' + (c ? " dk-data-grid-filter-btn--active" : "") + '" data-filter="' + r + '" data-dk-tooltip="Filtrar" aria-label="Filtrar">' + g("filter") + "</button>" : "") + "</div>" + (this._redimensionavel() ? '<span class="dk-data-grid-resize" data-resize="' + r + '" title="Arraste para redimensionar"></span>' : "") + "</th>";
  }
  _renderThSelecao(t) {
    if (!this._selecaoMultiplaAtiva())
      return "";
    const e = t.map((r) => String(this._chaveLinha(r))), i = this._chavesSelecionadas(), s = e.filter((r) => i.indexOf(r) !== -1).length, o = e.length > 0 && s === e.length, n = s > 0 && s < e.length;
    return '<th class="dk-data-grid-th dk-data-grid-th--select"><input type="checkbox" class="dk-checkbox" data-select="all" aria-label="Selecionar todas"' + (o ? " checked" : "") + (n ? ' data-partial="1"' : "") + "></th>";
  }
  /** Colunas extras sem largura propria - entram nos colspan. */
  _colunasExtras(t) {
    return (this._selecaoMultiplaAtiva() ? 1 : 0) + (t ? 1 : 0) + (typeof this.options.rowActions == "function" ? 1 : 0) + (this._redimensionavel() ? 1 : 0);
  }
  _renderCorpo(t, e, i) {
    const s = this._selecaoMultiplaAtiva(), o = t.length + this._colunasExtras(i), n = this.options.plain ? '<tr class="dk-data-grid-tr-filler" aria-hidden="true"><td colspan="' + o + '"></td></tr>' : "";
    return e.length ? e.map((r) => {
      const l = this._chaveLinha(r), d = h(l), c = this.options.selectedRowKey != null && String(this.options.selectedRowKey) === String(l);
      return '<tr class="dk-data-grid-tr' + (c ? " dk-data-grid-tr--selected" : "") + '" aria-selected="' + (c ? "true" : "false") + '" data-row="' + d + '">' + (s ? '<td class="dk-data-grid-td dk-data-grid-td--select"><input type="checkbox" class="dk-checkbox" data-select="row" data-key="' + d + '" aria-label="Selecionar linha"' + (this._chavesSelecionadas().indexOf(String(l)) !== -1 ? " checked" : "") + "></td>" : "") + t.map((p) => this._renderTd(p, r, d)).join("") + (i ? '<td class="dk-data-grid-td"></td>' : "") + this._renderAcoesLinha(r, d) + (this._redimensionavel() ? '<td class="dk-data-grid-td dk-data-grid-td--flex"></td>' : "") + "</tr>";
    }).join("") + n : '<tr><td class="dk-data-grid-empty" colspan="' + o + '">' + u(this.options.emptyText || "Nenhum registro") + "</td></tr>" + n;
  }
  _renderTd(t, e, i) {
    const s = this._estiloLarguraColuna(t), o = h(t.field);
    if (t.editable) {
      const n = e[t.field];
      return '<td class="dk-data-grid-td" data-column="' + o + '"' + s + '><input type="number" step="0.01" class="dk-data-grid-cell-input" data-edit="' + o + '" data-key="' + i + '" value="' + h(n ?? "") + '"></td>';
    }
    return '<td class="dk-data-grid-td" data-column="' + o + '"' + s + ">" + this._celulaHtml(t, e) + "</td>";
  }
  _renderAcoesLinha(t, e) {
    if (typeof this.options.rowActions != "function")
      return "";
    const i = this.options.rowActions(t) || [];
    return i.length ? '<td class="dk-data-grid-td dk-data-grid-td--actions"><div class="dk-data-grid-actions">' + i.map(
      (o, n) => '<button type="button" class="dk-data-grid-action-btn' + (o.variant === "danger" ? " dk-data-grid-action-btn--danger" : "") + '" data-row-action="' + n + '" data-key="' + e + '"' + (o.title ? ' data-dk-tooltip="' + h(o.title) + '" aria-label="' + h(o.title) + '"' : "") + ">" + g(o.icon) + "</button>"
    ).join("") + "</div></td>" : '<td class="dk-data-grid-td dk-data-grid-td--actions"></td>';
  }
  /** @returns {Object|null} */
  _totaisCalculados(t) {
    const e = this.options.totals;
    return e ? typeof e == "function" ? e(t) || {} : e : null;
  }
  /** <tfoot> opcional - mesma largura/visibilidade do <thead>, para alinhar. */
  _renderRodape(t, e, i) {
    const s = this._totaisCalculados(e);
    if (!s)
      return "";
    const o = t.map((r) => {
      const l = s[r.field];
      return '<td class="dk-data-grid-td dk-data-grid-td--total" data-column="' + h(r.field) + '"' + this._estiloLarguraColuna(r) + ">" + u(l ?? "") + "</td>";
    }).join(""), n = '<td class="dk-data-grid-td dk-data-grid-td--total"></td>';
    return '<tfoot><tr class="dk-data-grid-tr-total">' + (this._selecaoMultiplaAtiva() ? n : "") + o + (i ? n : "") + (typeof this.options.rowActions == "function" ? n : "") + (this._redimensionavel() ? n : "") + "</tr></tfoot>";
  }
  /** `indeterminate` nao e atributo HTML - so existe como propriedade. */
  _ajustarIndeterminado(t) {
    const e = t.querySelector('[data-select="all"]');
    e && (e.indeterminate = e.getAttribute("data-partial") === "1");
  }
  /* ------------------------------------------------------------ eventos */
  _on(t, e, i, s) {
    t.addEventListener(e, i, s), this._listeners.push({ el: t, tipo: e, fn: i, captura: s });
  }
  /**
   * TODOS os eventos por delegacao no container, ligados uma vez. Na origem
   * eram oito varreduras de `querySelectorAll` dando addEventListener item a
   * item, refeitas a cada `mount()` - e `mount()` roda a cada selecao,
   * filtro, ordenacao e edicao de celula.
   */
  _wireDelegacao(t) {
    this._on(t, "click", (e) => this._aoClicar(e)), this._on(t, "dblclick", (e) => this._aoDuploClique(e)), this._on(t, "change", (e) => this._aoMudar(e)), this._on(t, "mousedown", (e) => this._aoMouseDown(e)), this._wireDragColunas(t);
  }
  _aoClicar(t) {
    if (t.target.closest("[data-select], [data-edit]")) {
      t.stopPropagation();
      return;
    }
    const e = t.target.closest("[data-filter]");
    if (e) {
      t.stopPropagation();
      const n = this._colunaPorCampo(e.getAttribute("data-filter"));
      n && this._abrirColumnFilter(n, e);
      return;
    }
    const i = t.target.closest("[data-sort]");
    if (i) {
      t.stopPropagation(), this._alternarOrdenacao(i.getAttribute("data-sort"));
      return;
    }
    if (t.target.closest('[data-action="configure"]')) {
      t.stopPropagation(), typeof this.options.onConfigure == "function" && this.options.onConfigure();
      return;
    }
    const s = t.target.closest("[data-row-action]");
    if (s) {
      t.stopPropagation(), this._executarAcaoLinha(
        Number(s.getAttribute("data-row-action")),
        s.getAttribute("data-key")
      );
      return;
    }
    const o = t.target.closest("[data-row]");
    o && this._selecionarLinha(o.getAttribute("data-row"));
  }
  _aoDuploClique(t) {
    const e = t.target.closest("[data-row]");
    if (!e || typeof this.options.onRowOpen != "function")
      return;
    const i = this._linhaPorChave(e.getAttribute("data-row"));
    i && this.options.onRowOpen(i);
  }
  _aoMudar(t) {
    const e = t.target.closest("[data-select]");
    if (e) {
      e.getAttribute("data-select") === "all" ? this._alternarTodas(e.checked) : this._alternarLinhaMultipla(e.getAttribute("data-key"), e.checked);
      return;
    }
    const i = t.target.closest("[data-edit]");
    if (i) {
      const s = this._linhaPorChave(i.getAttribute("data-key"));
      if (!s || typeof this.options.onCellEdit != "function")
        return;
      const o = i.value === "" ? null : Number(i.value);
      this.options.onCellEdit(s, i.getAttribute("data-edit"), o);
    }
  }
  _aoMouseDown(t) {
    if (t.target.closest("[data-edit]")) {
      t.stopPropagation();
      return;
    }
    const e = t.target.closest("[data-resize]");
    if (!e)
      return;
    t.preventDefault(), t.stopPropagation();
    const i = e.getAttribute("data-resize"), s = this._colunaPorCampo(i);
    s && this._iniciarResize(i, t.clientX, this._larguraDe(s));
  }
  _linhaPorChave(t) {
    return (this.options.rows || []).find(
      (e) => String(this._chaveLinha(e)) === String(t)
    );
  }
  /* ------------------------------------------------------------- resize */
  /**
   * Os listeners de `document` so existem enquanto ha arrasto. Na origem,
   * `_bindResizeGlobal()` rodava no construtor e deixava dois listeners em
   * `document` por instancia, para sempre.
   */
  _iniciarResize(t, e, i) {
    this._resizeState = { field: t, startX: e, startWidth: i }, document.body.classList.add("dk-data-grid-resizing"), this._onMoveDoc = (s) => {
      if (!this._resizeState)
        return;
      const o = s.clientX - this._resizeState.startX, n = Math.max(ee, this._resizeState.startWidth + o);
      this._larguras[this._resizeState.field] = n, this._aplicarLarguraNoDom(this._resizeState.field, n);
    }, this._onUpDoc = () => {
      this._encerrarResize(), this._salvarLarguras();
    }, document.addEventListener("mousemove", this._onMoveDoc), document.addEventListener("mouseup", this._onUpDoc);
  }
  _encerrarResize() {
    this._resizeState = null, document.body.classList.remove("dk-data-grid-resizing"), this._onMoveDoc && (document.removeEventListener("mousemove", this._onMoveDoc), this._onMoveDoc = null), this._onUpDoc && (document.removeEventListener("mouseup", this._onUpDoc), this._onUpDoc = null);
  }
  /** Durante o arrasto so o estilo inline muda - nada de re-render. */
  _aplicarLarguraNoDom(t, e) {
    this._containerEl && this._containerEl.querySelectorAll("[data-column]").forEach((i) => {
      i.getAttribute("data-column") === t && (i.style.width = e + "px", i.style.minWidth = e + "px", i.style.maxWidth = "");
    });
  }
  /* -------------------------------------------------------------- filtro */
  /**
   * Abre o funil da coluna. Os VALORES distintos (e a contagem) saem das
   * linhas filtradas por TODAS AS OUTRAS colunas - mesmo comportamento do
   * autofiltro do Excel, onde a lista de uma coluna reflete os filtros ja
   * aplicados nas demais.
   */
  _abrirColumnFilter(t, e) {
    const i = this._linhasFiltradas({ excluirCampo: t.field }), s = {}, o = [];
    i.forEach((r) => {
      const l = r[t.field], d = l == null ? "" : String(l);
      s[d] || (s[d] = { value: d, label: this._textoPlano(t, r), count: 0 }, o.push(d)), s[d].count++;
    });
    const n = o.sort((r, l) => s[r].label.localeCompare(
      s[l].label,
      "pt-BR",
      { numeric: !0, sensitivity: "base" }
    )).map((r) => s[r]);
    this._columnFilterPopover || (this._columnFilterPopover = new vi()), this._columnFilterPopover.open({
      anchorEl: e,
      label: t.label,
      values: n,
      currentState: this.filters[t.field] || null,
      onApply: (r) => {
        this.filters[t.field] = r, typeof this.options.onFilter == "function" && this.options.onFilter(t.field, r), this.mount(this._containerEl);
      },
      onClear: () => {
        delete this.filters[t.field], typeof this.options.onFilter == "function" && this.options.onFilter(t.field, null), this.mount(this._containerEl);
      }
    });
  }
  /* ------------------------------------------------------------- selecao */
  _selecionarLinha(t) {
    const i = this.options.selectedRowKey != null && String(this.options.selectedRowKey) === String(t) ? null : this._linhaPorChave(t);
    this.options.selectedRowKey = i ? t : null, this._marcarSelecao(), typeof this.options.onRowSelect == "function" && this.options.onRowSelect(i || null);
  }
  _marcarSelecao() {
    if (!this._containerEl)
      return;
    const t = this.options.selectedRowKey;
    this._containerEl.querySelectorAll("tr[data-row]").forEach((e) => {
      const i = t != null && String(t) === e.getAttribute("data-row");
      e.classList.toggle("dk-data-grid-tr--selected", i), e.setAttribute("aria-selected", i ? "true" : "false");
    });
  }
  _executarAcaoLinha(t, e) {
    const i = this._linhaPorChave(e);
    if (!i || typeof this.options.rowActions != "function")
      return;
    const s = (this.options.rowActions(i) || [])[t];
    s && typeof s.onClick == "function" && s.onClick(i);
  }
  /**
   * "Selecionar todas" so afeta as linhas EXIBIDAS agora: marcar acrescenta
   * so essas, desmarcar remove so essas - o que estava marcado fora do
   * filtro atual continua marcado.
   */
  _alternarTodas(t) {
    const e = this._linhasExibidas().map((o) => String(this._chaveLinha(o))), i = this._chavesSelecionadas(), s = t ? i.concat(e.filter((o) => i.indexOf(o) === -1)) : i.filter((o) => e.indexOf(o) === -1);
    this._notificarSelecaoMultipla(s);
  }
  _alternarLinhaMultipla(t, e) {
    const i = String(t), s = this._chavesSelecionadas(), o = e ? s.concat(s.indexOf(i) === -1 ? [i] : []) : s.filter((n) => n !== i);
    this._notificarSelecaoMultipla(o);
  }
  /** A grade nao guarda esse estado: avisa e re-renderiza com o que voltar. */
  _notificarSelecaoMultipla(t) {
    typeof this.options.onSelectionChange == "function" && this.options.onSelectionChange(t), this.mount(this._containerEl);
  }
  /* ------------------------------------------------- reordenar colunas */
  _limparIndicadoresDragColuna() {
    this._containerEl && this._containerEl.querySelectorAll(".dk-data-grid-th--drag-before, .dk-data-grid-th--drag-after").forEach((t) => t.classList.remove("dk-data-grid-th--drag-before", "dk-data-grid-th--drag-after"));
  }
  _wireDragColunas(t) {
    this._on(t, "dragstart", (e) => {
      const i = e.target.closest(".dk-data-grid-th--draggable");
      if (i) {
        if (e.target.closest("[data-sort], [data-filter], [data-resize]")) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData("text/plain", i.getAttribute("data-column")), e.dataTransfer.effectAllowed = "move", i.classList.add("dk-data-grid-th--dragging");
      }
    }), this._on(t, "dragend", (e) => {
      const i = e.target.closest(".dk-data-grid-th--draggable");
      i && i.classList.remove("dk-data-grid-th--dragging"), this._limparIndicadoresDragColuna();
    }), this._on(t, "dragover", (e) => {
      const i = e.target.closest(".dk-data-grid-th--draggable");
      if (!i)
        return;
      e.preventDefault(), e.dataTransfer.dropEffect = "move", this._limparIndicadoresDragColuna();
      const s = i.getBoundingClientRect(), o = e.clientX < s.left + s.width / 2;
      i.classList.add(o ? "dk-data-grid-th--drag-before" : "dk-data-grid-th--drag-after");
    }), this._on(t, "dragleave", (e) => {
      const i = e.target.closest(".dk-data-grid-th--draggable");
      i && i.classList.remove("dk-data-grid-th--drag-before", "dk-data-grid-th--drag-after");
    }), this._on(t, "drop", (e) => {
      const i = e.target.closest(".dk-data-grid-th--draggable");
      if (!i)
        return;
      e.preventDefault();
      const s = e.dataTransfer.getData("text/plain"), o = i.getAttribute("data-column");
      if (this._limparIndicadoresDragColuna(), !s || s === o)
        return;
      const n = i.getBoundingClientRect(), r = e.clientX < n.left + n.width / 2;
      this._moverColuna(s, o, r);
    });
  }
  /**
   * Calcula a nova ordem e avisa o host. A grade NAO persiste nem
   * re-renderiza sozinha - quem a criou decide onde guardar.
   */
  _moverColuna(t, e, i) {
    if (typeof this.options.onColumnReorder != "function")
      return;
    const s = this._colunasVisiveis().map((d) => d.field), o = s.indexOf(t);
    let n = s.indexOf(e);
    if (o === -1 || n === -1)
      return;
    const r = s.splice(o, 1)[0];
    o < n && (n -= 1);
    const l = Math.max(0, Math.min(i ? n : n + 1, s.length));
    s.splice(l, 0, r), this.options.onColumnReorder(s);
  }
  /* ----------------------------------------------------------- limpeza */
  _soltarListeners() {
    this._listeners.forEach(({ el: t, tipo: e, fn: i, captura: s }) => t.removeEventListener(e, i, s)), this._listeners = [];
  }
  /** Solta tudo: delegacao, listeners de arrasto e o popover de filtro. */
  destroy() {
    this._encerrarResize(), this._soltarListeners(), this._columnFilterPopover && (this._columnFilterPopover.close(), this._columnFilterPopover = null), this._containerEl = null;
  }
}
const Ci = "table";
function Tt(...a) {
  return a.filter((t) => t != null && String(t).trim() !== "").map((t) => String(t).trim()).join(" ");
}
class dt {
  /** @param {LazySectionsOptions=} options */
  constructor(t) {
    this.options = t || {}, this._estado = /* @__PURE__ */ new Map(), this._containerEl = null, this._onClick = null, this._rootEl = null, this._seq = 0;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._containerEl !== t && (this._soltarListener(), this._containerEl = t, this._onClick = (e) => this._aoClicar(e), t.addEventListener("click", this._onClick)), this._sincronizarEstado(), this._render(), this._secoes().forEach((e) => {
      const i = this._estado.get(String(e.id));
      i.expanded && i.status === "idle" && this._carregar(e);
    }));
  }
  /**
   * Invalida o cache e recarrega as secoes expandidas. As recolhidas voltam
   * para `idle` e carregam no proximo expandir.
   * @param {string|number=} sectionId omitido = todas
   */
  reload(t) {
    this._secoes().filter((e) => t == null || String(e.id) === String(t)).forEach((e) => {
      const i = this._estado.get(String(e.id));
      i && (this._invalidar(i), this._mudarStatus(e, i, "idle"), i.expanded ? this._carregar(e) : this._renderCorpo(e));
    });
  }
  /** @param {string|number} sectionId */
  expand(t) {
    this._alternar(t, !0);
  }
  /** @param {string|number} sectionId */
  collapse(t) {
    this._alternar(t, !1);
  }
  /**
   * @param {string|number} sectionId
   * @returns {boolean}
   */
  isExpanded(t) {
    const e = this._estado.get(String(t));
    return !!(e && e.expanded);
  }
  /**
   * @param {string|number} sectionId
   * @returns {LazySectionStatus|null}
   */
  getStatus(t) {
    const e = this._estado.get(String(t));
    return e ? e.status : null;
  }
  /** Descarta cargas pendentes, destroi as grades e solta o listener. */
  destroy() {
    this._estado.forEach((t) => {
      this._invalidar(t), t.grid && (t.grid.destroy(), t.grid = null);
    }), this._estado.clear(), this._soltarListener(), this._containerEl = null, this._rootEl = null;
  }
  /* ------------------------------------------------------------- estado */
  _secoes() {
    return Array.isArray(this.options.sections) ? this.options.sections : [];
  }
  _secaoPorId(t) {
    return this._secoes().find((e) => String(e.id) === String(t)) || null;
  }
  /** Cria estado para secoes novas e descarta o das que sumiram. */
  _sincronizarEstado() {
    const t = /* @__PURE__ */ new Set();
    this._secoes().forEach((e) => {
      const i = String(e.id);
      t.add(i), this._estado.has(i) || this._estado.set(i, {
        expanded: !!e.expanded,
        status: "idle",
        data: null,
        error: null,
        token: 0,
        abort: null,
        grid: null,
        el: null
      });
    }), Array.from(this._estado.keys()).forEach((e) => {
      if (!t.has(e)) {
        const i = this._estado.get(e);
        this._invalidar(i), i.grid && i.grid.destroy(), this._estado.delete(e);
      }
    });
  }
  /** Descarta a carga em curso (se houver) e o cache. */
  _invalidar(t) {
    t.token = ++this._seq, t.abort && (t.abort.abort(), t.abort = null), t.data = null, t.error = null, t.grid && (t.grid.destroy(), t.grid = null);
  }
  _mudarStatus(t, e, i) {
    e.status !== i && (e.status = i, typeof this.options.onStatusChange == "function" && this.options.onStatusChange(t.id, i));
  }
  _alternar(t, e) {
    const i = this._secaoPorId(t), s = i ? this._estado.get(String(i.id)) : null;
    !s || s.expanded === e || (s.expanded = e, this._aplicarExpandido(s), typeof this.options.onToggle == "function" && this.options.onToggle(i.id, e), e && (s.status === "idle" || s.status === "error") && this._carregar(i));
  }
  _carregar(t) {
    const e = this._estado.get(String(t.id));
    if (!e || e.status === "loading" || e.status === "loaded")
      return;
    const i = ++this._seq;
    e.token = i, e.error = null, e.abort = typeof AbortController == "function" ? new AbortController() : null, this._mudarStatus(t, e, "loading"), this._renderCorpo(t);
    const s = () => this._estado.get(String(t.id)) === e && e.token === i;
    let o;
    try {
      if (typeof this.options.loadSection != "function")
        throw new Error("LazySections: options.loadSection não informado.");
      o = Promise.resolve(this.options.loadSection(t, { signal: e.abort ? e.abort.signal : void 0 }));
    } catch (n) {
      o = Promise.reject(n);
    }
    o.then((n) => {
      s() && (e.abort = null, e.data = Array.isArray(n) ? { rows: n } : { columns: n && n.columns, rows: n && n.rows || [] }, this._mudarStatus(t, e, "loaded"), this._renderCorpo(this._secaoPorId(t.id) || t));
    }, (n) => {
      s() && (e.abort = null, e.error = n, this._mudarStatus(t, e, "error"), this._renderCorpo(this._secaoPorId(t.id) || t));
    });
  }
  /* ------------------------------------------------------------- render */
  _render() {
    const t = this._secoes();
    this._containerEl.innerHTML = '<div class="' + h(Tt("dk-lazy-sections", this.options.className)) + '">' + t.map((i) => this._renderSecaoHTML(i)).join("") + "</div>", this._rootEl = this._containerEl.firstChild, this._rootEl.querySelectorAll(":scope > [data-section]").forEach((i, s) => {
      const o = this._estado.get(String(t[s].id));
      o.el = i;
    }), t.forEach((i) => this._renderCorpo(i));
  }
  _renderSecaoHTML(t) {
    const e = this._estado.get(String(t.id)), i = "dk-lazy-sections-body-" + this._uid() + "-" + String(t.id).replace(/[^\w-]/g, "_"), s = this.options, o = typeof s.sectionClassName == "function" ? s.sectionClassName(t) : s.sectionClassName, n = Tt("dk-lazy-sections-item", e.expanded ? "" : "dk-lazy-sections-item--collapsed", o), r = typeof s.renderTitle == "function" ? s.renderTitle(t) || "" : '<span class="dk-lazy-sections-title">' + u(t.title) + "</span>" + (t.subtitle ? '<span class="dk-lazy-sections-subtitle">' + u(t.subtitle) + "</span>" : "");
    return '<div class="' + h(n) + '" data-section="' + h(t.id) + '"><button type="button" class="' + h(Tt("dk-lazy-sections-header", s.headerClassName)) + '" data-action="toggle" aria-expanded="' + (e.expanded ? "true" : "false") + '" aria-controls="' + h(i) + '">' + g(t.icon || Ci, { classe: "dk-lazy-sections-icon" }) + '<span class="dk-lazy-sections-titles">' + r + "</span>" + g("chevron-down", { classe: "dk-lazy-sections-chevron" }) + '</button><div class="dk-lazy-sections-body" id="' + h(i) + '"' + (e.expanded ? "" : " hidden") + "></div></div>";
  }
  _uid() {
    return this._id || (dt._contador = (dt._contador || 0) + 1, this._id = dt._contador), this._id;
  }
  _aplicarExpandido(t) {
    if (!t.el)
      return;
    t.el.classList.toggle("dk-lazy-sections-item--collapsed", !t.expanded), t.el.querySelector(".dk-lazy-sections-header").setAttribute("aria-expanded", t.expanded ? "true" : "false");
    const i = t.el.querySelector(".dk-lazy-sections-body");
    t.expanded ? i.removeAttribute("hidden") : i.setAttribute("hidden", "");
  }
  _renderCorpo(t) {
    const e = this._estado.get(String(t.id));
    if (!e || !e.el || !this._containerEl || !this._containerEl.contains(e.el))
      return;
    const i = this.options, s = e.el.querySelector(".dk-lazy-sections-body");
    if (e.el.setAttribute("data-status", e.status), s.setAttribute("aria-busy", e.status === "loading" ? "true" : "false"), e.status === "loaded") {
      s.innerHTML = '<div class="dk-lazy-sections-grid"></div>', this._montarGrade(t, e, s.firstChild);
      return;
    }
    if (e.grid && (e.grid.destroy(), e.grid = null), e.status === "loading") {
      s.innerHTML = '<div class="dk-lazy-sections-state dk-lazy-sections-state--loading" role="status"><span class="dk-lazy-sections-spinner" aria-hidden="true"></span><span>' + u(i.loadingText || "Carregando…") + "</span></div>";
      return;
    }
    if (e.status === "error") {
      const o = typeof i.errorText == "function" ? i.errorText(e.error, t) : i.errorText || "Falha ao carregar os dados.";
      s.innerHTML = '<div class="dk-lazy-sections-state dk-lazy-sections-state--error" role="alert">' + g("alert-circle", { classe: "dk-lazy-sections-state-icon" }) + "<span>" + u(o) + '</span><button type="button" class="dk-lazy-sections-retry" data-action="retry">' + g("refresh-cw") + u(i.retryText || "Tentar novamente") + "</button></div>";
      return;
    }
    s.innerHTML = "";
  }
  _opcoesGrade(t, e) {
    const i = this.options, s = i.gridOptions || {}, o = {
      ...s,
      columns: (e.data.columns && e.data.columns.length ? e.data.columns : t.columns) || [],
      rows: e.data.rows,
      emptyText: i.emptyText || s.emptyText || "Nenhum registro",
      onRowSelect: (n) => {
        typeof i.onRowSelect == "function" && i.onRowSelect(n, t);
      },
      onRowOpen: typeof i.onRowOpen == "function" ? (n) => i.onRowOpen(n, t) : void 0
    };
    return s.storageKey && (o.storageKey = s.storageKey + "-" + t.id), e.grid && !("selectedRowKey" in s) && (o.selectedRowKey = e.grid.options.selectedRowKey), o;
  }
  _montarGrade(t, e, i) {
    const s = this._opcoesGrade(t, e);
    e.grid ? e.grid.options = s : e.grid = new Kt(s), e.grid.mount(i);
  }
  /* ------------------------------------------------------------- eventos */
  _aoClicar(t) {
    const e = t.target.closest(".dk-lazy-sections-header, .dk-lazy-sections-retry");
    if (!e || !this._containerEl.contains(e))
      return;
    const i = e.closest("[data-section]");
    if (!i || i.parentNode !== this._rootEl)
      return;
    const s = this._idDoElemento(i);
    if (s == null)
      return;
    const o = e.getAttribute("data-action");
    if (o === "toggle")
      this._alternar(s, !this.isExpanded(s));
    else if (o === "retry") {
      const n = this._secaoPorId(s);
      n && this._carregar(n);
    }
  }
  _idDoElemento(t) {
    for (const [e, i] of this._estado)
      if (i.el === t)
        return e;
    return null;
  }
  _soltarListener() {
    this._containerEl && this._onClick && this._containerEl.removeEventListener("click", this._onClick), this._onClick = null;
  }
}
const Li = "Recurso futuro: a configuração de colunas hoje é salva neste navegador, não por usuário.", Ai = [
  { acao: "allToSelected", icon: "chevrons-right", titulo: "Selecionar todas" },
  { acao: "toSelected", icon: "chevron-right", titulo: "Selecionar" },
  { acao: "toAvailable", icon: "chevron-left", titulo: "Remover" },
  { acao: "allToAvailable", icon: "chevrons-left", titulo: "Remover todas" }
], ie = [
  { acao: "top", icon: "chevrons-up", titulo: "Mover para o topo" },
  { acao: "up", icon: "arrow-up", titulo: "Mover para cima" },
  { acao: "down", icon: "arrow-down", titulo: "Mover para baixo" },
  { acao: "bottom", icon: "chevrons-down", titulo: "Mover para o fim" }
];
class Mi {
  constructor() {
    this.options = {}, this._overlayEl = null, this._colunas = [], this._colunasPadrao = null, this._mostrarSomenteSelecionadas = !1, this._secoes = { columns: !0 }, this._buscaDisponiveis = "", this._buscaSelecionadas = "", this._selecaoDisponiveis = {}, this._selecaoSelecionadas = {}, this._salvando = !1, this._onKeyDown = null;
  }
  /* ------------------------------------------------------- abrir/fechar */
  /** @param {GridColumnConfigOptions} options */
  open(t) {
    if (S()) {
      if (this._overlayEl && this.close(), this.options = t || {}, this._criarOverlay(), this._renderCarregando(), typeof this.options.load != "function") {
        this._renderErro("Nenhuma função de carregamento configurada.");
        return;
      }
      this.options.load((e, i) => {
        if (i) {
          this._renderErro(i);
          return;
        }
        const s = e || {};
        this._colunas = (s.columns || []).map((o) => ({
          field: o.field,
          label: o.label,
          order: o.order || 0,
          visible: o.visible !== !1
        })), this._colunasPadrao = s.defaultColumns || null, this._mostrarSomenteSelecionadas = !!s.showOnlySelected, this._secoes = { columns: !0 }, this._buscaDisponiveis = "", this._buscaSelecionadas = "", this._selecaoDisponiveis = {}, this._selecaoSelecionadas = {}, this._render();
      });
    }
  }
  close() {
    const t = !!this._overlayEl;
    this._onKeyDown && (document.removeEventListener("keydown", this._onKeyDown), this._onKeyDown = null), this._overlayEl && this._overlayEl.parentElement && this._overlayEl.parentElement.removeChild(this._overlayEl), this._overlayEl = null, this._salvando = !1, t && typeof this.options.onClose == "function" && this.options.onClose();
  }
  /** Alias de close(), para simetria com os demais componentes. */
  destroy() {
    this.close();
  }
  /** @returns {boolean} */
  isOpen() {
    return !!this._overlayEl;
  }
  _criarOverlay() {
    const t = document.createElement("div");
    t.className = "dk-grid-column-config-overlay", document.body.appendChild(t), this._overlayEl = t, this._wireDelegacao(t), this._onKeyDown = (e) => {
      e.key === "Escape" && this.close();
    }, document.addEventListener("keydown", this._onKeyDown);
  }
  /* ------------------------------------------------------- chassi/estados */
  _renderCarregando() {
    this._overlayEl.innerHTML = this._shell(
      '<div class="dk-grid-column-config-state">Carregando...</div>',
      !1
    );
  }
  _renderErro(t) {
    this._overlayEl.innerHTML = this._shell(
      '<div class="dk-grid-column-config-state dk-grid-column-config-state--error">' + u(t) + "</div>",
      !1
    );
  }
  _shell(t, e) {
    const i = this.options.subtitle ? '<span class="dk-grid-column-config-subtitle">' + u(this.options.subtitle) + "</span>" : "";
    return '<div class="dk-grid-column-config" role="dialog" aria-modal="true"><div class="dk-grid-column-config-header"><div class="dk-grid-column-config-titles"><h3>' + u(this.options.title || "Configuração da grade") + "</h3>" + i + '</div><button type="button" class="dk-grid-column-config-close" data-action="close" data-dk-tooltip="Fechar" aria-label="Fechar">' + g("x") + '</button></div><div class="dk-grid-column-config-body dk-scrollbar">' + t + "</div>" + (e ? this._renderRodape() : "") + "</div>";
  }
  _renderRodape() {
    return '<div class="dk-grid-column-config-footer"><button type="button" class="dk-grid-column-config-btn dk-grid-column-config-btn--brand" data-action="restore">Restaurar padrão</button><div class="dk-grid-column-config-footer-right"><button type="button" class="dk-grid-column-config-btn" data-action="cancel">Cancelar</button><button type="button" class="dk-grid-column-config-btn dk-grid-column-config-btn--dark" data-action="save">Salvar</button></div></div>';
  }
  /* ------------------------------------------------------------- render */
  _render() {
    this._overlayEl.innerHTML = this._shell(this._renderSecaoColunas(), !0), this._renderListaDisponiveis(), this._renderListaSelecionadas();
  }
  _renderSecaoColunas() {
    const t = this._secoes.columns, e = this.options.allowSharing === !0;
    return '<section class="dk-grid-column-config-section' + (t ? "" : " dk-grid-column-config-section--collapsed") + '" data-section="columns"><button type="button" class="dk-grid-column-config-section-header" data-toggle-section="columns" aria-expanded="' + (t ? "true" : "false") + '"><span>Seleção de coluna</span><span class="dk-grid-column-config-section-chevron" aria-hidden="true">' + g("chevron-down") + '</span></button><div class="dk-grid-column-config-section-body"><label class="dk-grid-column-config-checkbox"' + (e ? "" : ' data-dk-tooltip="' + h(Li) + '"') + '><input type="checkbox" class="dk-checkbox" data-role="share"' + (e ? "" : " disabled") + (this._mostrarSomenteSelecionadas ? " checked" : "") + '><span>Mostrar apenas as "Colunas selecionadas" para os demais usuários</span></label><div class="dk-grid-column-config-dual">' + this._renderColunaLista("available", "Colunas disponíveis") + '<div class="dk-grid-column-config-buttons">' + Ai.map((i) => this._renderBotaoIcone("move", i)).join("") + "</div>" + this._renderColunaLista("selected", "Colunas selecionadas") + '<div class="dk-grid-column-config-buttons">' + ie.map((i) => this._renderBotaoIcone("reorder", i)).join("") + "</div></div></div></section>";
  }
  _renderColunaLista(t, e) {
    const i = t === "available" ? this._buscaDisponiveis : this._buscaSelecionadas;
    return '<div class="dk-grid-column-config-column"><div class="dk-grid-column-config-column-title">' + e + '</div><div class="dk-grid-column-config-search"><span aria-hidden="true">' + g("search") + '</span><input type="text" placeholder="Pesquisar..." data-search="' + t + '" value="' + h(i) + '" aria-label="Pesquisar em ' + e + '"></div><div class="dk-grid-column-config-list dk-scrollbar" data-list="' + t + '"></div></div>';
  }
  _renderBotaoIcone(t, e) {
    return '<button type="button" class="dk-grid-column-config-btn-icon" data-' + t + '="' + e.acao + '" data-dk-tooltip="' + h(e.titulo) + '" aria-label="' + h(e.titulo) + '">' + g(e.icon) + "</button>";
  }
  _itemHtml(t, e) {
    const s = !!(e === "available" ? this._selecaoDisponiveis : this._selecaoSelecionadas)[t.field];
    return '<div class="dk-grid-column-config-item' + (s ? " dk-grid-column-config-item--active" : "") + '" data-field="' + h(t.field) + '" draggable="true" role="option" aria-selected="' + s + '"><span class="dk-grid-column-config-item-grip" aria-hidden="true">' + g("more-vertical") + '</span><span class="dk-grid-column-config-item-label">' + u(t.label || t.field) + "</span></div>";
  }
  _renderListaDisponiveis() {
    const t = this._overlayEl && this._overlayEl.querySelector('[data-list="available"]');
    if (!t)
      return;
    const e = this._colunasDisponiveisFiltradas();
    t.innerHTML = e.length ? e.map((i) => this._itemHtml(i, "available")).join("") : '<div class="dk-grid-column-config-empty">Nenhuma coluna disponível.</div>', this._atualizarBotoes();
  }
  _renderListaSelecionadas() {
    const t = this._overlayEl && this._overlayEl.querySelector('[data-list="selected"]');
    if (!t)
      return;
    const e = this._colunasSelecionadasFiltradas();
    t.innerHTML = e.length ? e.map((i) => this._itemHtml(i, "selected")).join("") : '<div class="dk-grid-column-config-empty">Nenhuma coluna selecionada.</div>', this._atualizarBotoes();
  }
  _atualizarBotoes() {
    const t = this._overlayEl;
    if (!t)
      return;
    const e = this._colunas.filter((r) => r.visible === !1).length, i = this._colunas.filter((r) => r.visible !== !1).length, s = this._codigosSelecionadosEm(this._selecaoDisponiveis).length > 0, o = this._codigosSelecionadosEm(this._selecaoSelecionadas).length > 0, n = (r, l) => {
      const d = t.querySelector(r);
      d && (d.disabled = !!l);
    };
    n('[data-move="allToSelected"]', e === 0), n('[data-move="toSelected"]', !s), n('[data-move="toAvailable"]', !o), n('[data-move="allToAvailable"]', i === 0), ie.forEach((r) => n('[data-reorder="' + r.acao + '"]', !o));
  }
  /* ------------------------------------------------------ dados derivados */
  _codigosSelecionadosEm(t) {
    return Object.keys(t).filter((e) => t[e]);
  }
  _colunaPorCampo(t) {
    return this._colunas.find((e) => String(e.field) === String(t));
  }
  /** Disponiveis saem em ordem ALFABETICA - nao ha ordem a respeitar ali. */
  _colunasDisponiveisFiltradas() {
    const t = this._buscaDisponiveis.trim().toLowerCase();
    return this._colunas.filter((e) => e.visible === !1).filter((e) => !t || String(e.label || "").toLowerCase().indexOf(t) !== -1).sort((e, i) => String(e.label || "").localeCompare(String(i.label || ""), "pt-BR"));
  }
  /** Selecionadas saem na ORDEM configurada - e o que a grade vai usar. */
  _colunasSelecionadasFiltradas() {
    const t = this._buscaSelecionadas.trim().toLowerCase();
    return this._colunas.filter((e) => e.visible !== !1).sort((e, i) => (e.order || 0) - (i.order || 0)).filter((e) => !t || String(e.label || "").toLowerCase().indexOf(t) !== -1);
  }
  /* ------------------------------------------------------------- eventos */
  /**
   * UM conjunto de listeners no overlay. Na origem eram 6 listeners por item
   * de lista, religados a cada re-render - e as listas se re-renderizam a
   * cada clique, tecla de busca e movimentacao.
   */
  _wireDelegacao(t) {
    t.addEventListener("click", (e) => {
      if (e.target === t) {
        this.close();
        return;
      }
      const i = e.target.closest("[data-action]");
      if (i) {
        this._executarAcao(i.getAttribute("data-action"), i);
        return;
      }
      const s = e.target.closest("[data-toggle-section]");
      if (s) {
        this._alternarSecao(s.getAttribute("data-toggle-section"), s);
        return;
      }
      const o = e.target.closest("[data-move]");
      if (o && !o.disabled) {
        this._executarMover(o.getAttribute("data-move"));
        return;
      }
      const n = e.target.closest("[data-reorder]");
      if (n && !n.disabled) {
        this._reordenarSelecionados(n.getAttribute("data-reorder"));
        return;
      }
      const r = e.target.closest(".dk-grid-column-config-item");
      r && this._alternarSelecaoItem(this._listaDoItem(r), r.getAttribute("data-field"));
    }), t.addEventListener("dblclick", (e) => {
      const i = e.target.closest(".dk-grid-column-config-item");
      if (!i)
        return;
      const s = i.getAttribute("data-field");
      this._listaDoItem(i) === "available" ? this._moverParaSelecionadas([s]) : this._moverParaDisponiveis([s]);
    }), t.addEventListener("input", (e) => {
      const i = e.target.closest("[data-search]");
      i && (i.getAttribute("data-search") === "available" ? (this._buscaDisponiveis = i.value, this._renderListaDisponiveis()) : (this._buscaSelecionadas = i.value, this._renderListaSelecionadas()));
    }), this._wireDragDrop(t);
  }
  _listaDoItem(t) {
    const e = t.closest("[data-list]");
    return e ? e.getAttribute("data-list") : "available";
  }
  _executarAcao(t, e) {
    t === "close" || t === "cancel" ? this.close() : t === "restore" ? this._restaurarPadrao() : t === "save" && this._salvar(e);
  }
  _executarMover(t) {
    t === "allToSelected" ? this._moverParaSelecionadas(this._colunasDisponiveisFiltradas().map((e) => e.field)) : t === "toSelected" ? this._moverParaSelecionadas(this._codigosSelecionadosEm(this._selecaoDisponiveis)) : t === "toAvailable" ? this._moverParaDisponiveis(this._codigosSelecionadosEm(this._selecaoSelecionadas)) : t === "allToAvailable" && this._moverParaDisponiveis(this._colunasSelecionadasFiltradas().map((e) => e.field));
  }
  _alternarSecao(t, e) {
    this._secoes[t] = !this._secoes[t];
    const i = this._overlayEl.querySelector('[data-section="' + t + '"]');
    i && i.classList.toggle("dk-grid-column-config-section--collapsed", !this._secoes[t]), e.setAttribute("aria-expanded", this._secoes[t] ? "true" : "false");
  }
  _alternarSelecaoItem(t, e) {
    const i = t === "available" ? this._selecaoDisponiveis : this._selecaoSelecionadas;
    i[e] = !i[e], t === "available" ? this._renderListaDisponiveis() : this._renderListaSelecionadas();
  }
  /* --------------------------------------------------------------- mover */
  /** Entram no FIM da lista de selecionadas, na ordem em que foram pedidas. */
  _moverParaSelecionadas(t) {
    if (!t || !t.length)
      return;
    let e = this._colunas.filter((i) => i.visible !== !1).reduce((i, s) => Math.max(i, s.order || 0), 0);
    t.forEach((i) => {
      const s = this._colunaPorCampo(i);
      s && s.visible === !1 && (e += 1, s.visible = !0, s.order = e), delete this._selecaoDisponiveis[i];
    }), this._renderListaDisponiveis(), this._renderListaSelecionadas();
  }
  _moverParaDisponiveis(t) {
    !t || !t.length || (t.forEach((e) => {
      const i = this._colunaPorCampo(e);
      i && (i.visible = !1), delete this._selecaoSelecionadas[e];
    }), this._renderListaDisponiveis(), this._renderListaSelecionadas());
  }
  /* ----------------------------------------------------------- reordenar */
  /**
   * "up" varre do inicio para o fim e "down" do fim para o inicio: com
   * varias linhas selecionadas, varrer no sentido errado faria uma empurrar a
   * outra e o bloco se desmontaria.
   *
   * @param {'top'|'up'|'down'|'bottom'} direcao
   */
  _reordenarSelecionados(t) {
    let e = this._colunas.filter((s) => s.visible !== !1).sort((s, o) => (s.order || 0) - (o.order || 0));
    const i = (s) => !!this._selecaoSelecionadas[s.field];
    if (e.some(i)) {
      if (t === "top" || t === "bottom") {
        const s = e.filter(i), o = e.filter((n) => !i(n));
        e = t === "top" ? s.concat(o) : o.concat(s);
      } else if (t === "up")
        for (let s = 1; s < e.length; s++)
          i(e[s]) && !i(e[s - 1]) && ([e[s - 1], e[s]] = [e[s], e[s - 1]]);
      else if (t === "down")
        for (let s = e.length - 2; s >= 0; s--)
          i(e[s]) && !i(e[s + 1]) && ([e[s + 1], e[s]] = [e[s], e[s + 1]]);
      e.forEach((s, o) => {
        s.order = o + 1;
      }), this._renderListaSelecionadas();
    }
  }
  /* --------------------------------------------------------- drag & drop */
  _lerDadosDrag(t) {
    try {
      const e = t.dataTransfer.getData("text/plain");
      return e ? JSON.parse(e) : null;
    } catch {
      return null;
    }
  }
  _limparIndicadoresDrag() {
    this._overlayEl && this._overlayEl.querySelectorAll(".dk-grid-column-config-item--drag-before, .dk-grid-column-config-item--drag-after, .dk-grid-column-config-list--drag-over").forEach((t) => t.classList.remove("dk-grid-column-config-item--drag-before", "dk-grid-column-config-item--drag-after", "dk-grid-column-config-list--drag-over"));
  }
  _wireDragDrop(t) {
    t.addEventListener("dragstart", (e) => {
      const i = e.target.closest(".dk-grid-column-config-item");
      i && (e.dataTransfer.setData("text/plain", JSON.stringify({
        field: i.getAttribute("data-field"),
        source: this._listaDoItem(i)
      })), e.dataTransfer.effectAllowed = "move", i.classList.add("dk-grid-column-config-item--dragging"));
    }), t.addEventListener("dragend", (e) => {
      const i = e.target.closest(".dk-grid-column-config-item");
      i && i.classList.remove("dk-grid-column-config-item--dragging"), this._limparIndicadoresDrag();
    }), t.addEventListener("dragover", (e) => {
      const i = e.target.closest(".dk-grid-column-config-item"), s = e.target.closest("[data-list]");
      if (s)
        if (e.preventDefault(), e.dataTransfer.dropEffect = "move", this._limparIndicadoresDrag(), i && s.getAttribute("data-list") === "selected") {
          const o = i.getBoundingClientRect(), n = e.clientY < o.top + o.height / 2;
          i.classList.add(n ? "dk-grid-column-config-item--drag-before" : "dk-grid-column-config-item--drag-after");
        } else
          s.classList.add("dk-grid-column-config-list--drag-over");
    }), t.addEventListener("dragleave", (e) => {
      const i = e.target.closest("[data-list]");
      i && e.target === i && i.classList.remove("dk-grid-column-config-list--drag-over");
    }), t.addEventListener("drop", (e) => {
      const i = e.target.closest("[data-list]");
      if (!i)
        return;
      e.preventDefault();
      const s = this._lerDadosDrag(e), o = e.target.closest(".dk-grid-column-config-item");
      if (this._limparIndicadoresDrag(), !s)
        return;
      const n = i.getAttribute("data-list");
      if (o && n === "selected" && s.field !== o.getAttribute("data-field")) {
        const r = o.getBoundingClientRect(), l = e.clientY < r.top + r.height / 2;
        this._soltarSobreItemSelecionado(s, o.getAttribute("data-field"), l);
        return;
      }
      n === "selected" && s.source === "available" ? this._moverParaSelecionadas([s.field]) : n === "available" && s.source === "selected" && this._moverParaDisponiveis([s.field]);
    });
  }
  /** Reordena antes/depois do alvo - trazendo de disponiveis antes, se preciso. */
  _soltarSobreItemSelecionado(t, e, i) {
    t.source === "available" && this._moverParaSelecionadas([t.field]);
    const s = this._colunas.filter((d) => d.visible !== !1).sort((d, c) => (d.order || 0) - (c.order || 0)), o = s.findIndex((d) => String(d.field) === String(t.field));
    let n = s.findIndex((d) => String(d.field) === String(e));
    if (o === -1 || n === -1) {
      this._renderListaSelecionadas();
      return;
    }
    const r = s.splice(o, 1)[0];
    o < n && (n -= 1);
    const l = Math.max(0, Math.min(i ? n : n + 1, s.length));
    s.splice(l, 0, r), s.forEach((d, c) => {
      d.order = c + 1;
    }), this._renderListaSelecionadas();
  }
  /* ---------------------------------------------------- restaurar/salvar */
  _restaurarPadrao() {
    const t = this._colunasPadrao || this._colunas;
    this._colunas = t.map((i) => ({
      field: i.field,
      label: i.label,
      order: i.order,
      visible: i.visible !== !1
    })), this._mostrarSomenteSelecionadas = !1, this._selecaoDisponiveis = {}, this._selecaoSelecionadas = {}, this._buscaDisponiveis = "", this._buscaSelecionadas = "", this._overlayEl.querySelectorAll("[data-search]").forEach((i) => {
      i.value = "";
    });
    const e = this._overlayEl.querySelector('[data-role="share"]');
    e && (e.checked = !1), this._renderListaDisponiveis(), this._renderListaSelecionadas();
  }
  _salvar(t) {
    if (this._salvando || typeof this.options.save != "function")
      return;
    this._salvando = !0;
    const e = t.textContent;
    t.disabled = !0, t.textContent = "Salvando...";
    const i = this._overlayEl.querySelector('[data-role="share"]'), s = {
      columns: this._colunas.map((o, n) => ({
        field: o.field,
        order: o.order || n + 1,
        visible: o.visible !== !1
      })),
      showOnlySelected: i ? i.checked : this._mostrarSomenteSelecionadas
    };
    this.options.save(
      s,
      () => {
        this._salvando = !1, this.close();
      },
      (o) => {
        this._salvando = !1, this._overlayEl && (t.disabled = !1, t.textContent = e), typeof this.options.onError == "function" && this.options.onError(o || "Falha ao salvar.");
      }
    );
  }
}
const _ = "dk-field-layout-editor", Di = ["label", "group", "tab", "required", "readOnly", "defaultValue"], se = {
  title: "Configuração da Tela",
  back: "Voltar",
  cancel: "Cancelar",
  save: "Salvar",
  saving: "Salvando...",
  loading: "Carregando configuração...",
  loadFailed: "Falha ao carregar a configuração.",
  noLoad: "Nenhuma função de carregamento configurada.",
  availableTitle: "Campos disponíveis",
  searchPlaceholder: "Procurar campo",
  showPicked: "Enviar selecionados para a aba atual",
  emptyAvailable: "Nenhum campo disponível.",
  emptyCanvas: 'Nenhum campo visível nesta aba. Arraste campos de "Campos disponíveis" para cá.',
  noTabs: "Nenhuma aba.",
  noFieldsTab: "Esta aba não tem campos configuráveis por aqui.",
  prevTab: "Aba anterior",
  nextTab: "Próxima aba",
  moveTabLeft: "Mover aba para a esquerda",
  moveTabRight: "Mover aba para a direita",
  addTab: "Nova aba",
  removeTab: "Excluir aba",
  removeTabConfirm: 'Excluir a aba "{title}"?',
  removeTabConfirmShared: 'Os campos dela voltam para "Campos disponíveis".',
  removeTabConfirmPerTab: "Os campos configurados nela serão descartados.",
  removeTabConfirmOk: "Excluir",
  lockedTab: "Esta aba não pode ser excluída (apenas renomeada)",
  hiddenTabSuffix: " (oculta)",
  fieldMoveBefore: "Mover para antes",
  fieldMoveAfter: "Mover para depois",
  fieldHide: "Ocultar campo",
  fieldSelect: "Propriedades / arraste para reordenar",
  closePanel: "Fechar",
  propLabel: "Nome do campo",
  propGroup: "Agrupamento",
  propGroupPlaceholder: "Opcional",
  propTab: "Aba",
  propRequired: "Campo obrigatório",
  propReadOnly: "Campo protegido",
  propDefaultMode: "Tipo de valor padrão",
  propDefaultNone: "Nenhum",
  propDefaultFixed: "Valor fixo",
  propDefaultValue: "Valor padrão",
  tabVisible: "Aba exibida na tela",
  tabHidden: "Oculta: não aparece na tela",
  showTab: "Mostrar aba",
  hideTab: "Ocultar aba",
  changeIcon: "Trocar ícone",
  closeIcons: "Fechar",
  tabTitle: "Título da aba",
  tabIcon: "Ícone da aba",
  newTabTitle: "Nova aba",
  sourceLabel: "Origem dos dados",
  sourceSearchPlaceholder: "Buscar origem...",
  sourceEmpty: "Nenhuma origem encontrada.",
  keyFieldLabel: "Campo de ligação",
  createWithoutSource: "Criar aba sem origem agora (vincular depois)",
  next: "Avançar",
  create: "Criar aba",
  rename: "Salvar",
  sourceRequired: "Escolha uma origem.",
  minOneTab: "A tela precisa de pelo menos uma aba.",
  tabLocked: 'A aba "{title}" não pode ser excluída. Você pode apenas renomeá-la (duplo clique).',
  saveFailed: "Falha ao salvar a configuração.",
  createFailed: "Falha ao criar a aba."
};
let oe = 0;
function Pi(a) {
  return a.type === "text" || a.type === "number" || a.tagName === "TEXTAREA";
}
function tt(a) {
  if (a.type === "number") {
    if (a.value === "")
      return null;
    const t = Number(a.value);
    return Number.isFinite(t) ? t : null;
  }
  return a.value;
}
function ne(a) {
  return String(a || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}
function ae(a) {
  return a == null ? "" : typeof a == "string" ? a : a.message ? String(a.message) : "";
}
function re(a, t) {
  return (a.order || 0) - (t.order || 0);
}
class le {
  constructor() {
    this.options = {}, this._root = null, this._resetState();
  }
  _resetState() {
    this._tabs = [], this._mode = "shared", this._texts = se, this._activeTabId = null, this._selected = null, this._picked = {}, this._search = "", this._error = "", this._loading = !1, this._loadError = "", this._saving = !1, this._iconPickerOpen = !1, this._dialog = null, this._drag = null, this._loadToken = 0;
  }
  /* ------------------------------------------------------ ciclo de vida */
  /** @param {FieldLayoutEditorOptions} options */
  open(t) {
    S() && (this._teardown(), this._resetState(), this.options = t || {}, this._mode = this.options.fieldScope === "perTab" ? "perTab" : "shared", this._texts = Object.assign({}, se, this.options.texts || {}), this._buildShell(), this._load());
  }
  close() {
    const t = !!this._root;
    this._teardown(), t && typeof this.options.onClose == "function" && this.options.onClose();
  }
  /** @returns {boolean} */
  isOpen() {
    return !!this._root;
  }
  destroy() {
    this.close(), this._resetState(), this.options = {};
  }
  /**
   * Retrato do layout como seria salvo agora (mesmo formato de `save`).
   * @returns {{tabs: FieldLayoutTab[]}}
   */
  getLayout() {
    return {
      tabs: this._tabs.map((t, e) => {
        const i = t.fields.filter((o) => o.visible).sort(re), s = t.fields.filter((o) => !o.visible);
        return Object.assign({}, t, {
          order: e + 1,
          fields: i.concat(s).map((o) => Object.assign({}, o, {
            defaultValue: o.defaultValue == null || o.defaultValue === "" ? null : String(o.defaultValue)
          }))
        });
      })
    };
  }
  _teardown() {
    this._root && this._root.parentElement && this._root.parentElement.removeChild(this._root), this._root = null, this._loadToken += 1;
  }
  /* --------------------------------------------------------- carregar */
  _load() {
    const t = this.options.load;
    if (this._loading = !0, this._loadError = "", this._render(), typeof t != "function") {
      this._loading = !1, this._loadError = this._texts.noLoad, this._render();
      return;
    }
    const e = ++this._loadToken;
    let i = !1;
    const s = (n, r) => {
      if (i || e !== this._loadToken || !this._root)
        return;
      if (i = !0, this._loading = !1, r) {
        this._loadError = String(r), this._render();
        return;
      }
      const l = Array.isArray(n) ? n : n && n.tabs || [], d = this._activeTabId;
      this._tabs = l.map((c) => this._normalizeTab(c)), this._activeTabId = this._tab(d) ? d : this._tabs.length ? this._tabs[0].id : null, this._selected = null, this._picked = {}, this._render();
    }, o = t(s);
    o && typeof o.then == "function" && o.then((n) => {
      n !== void 0 && s(n);
    }, (n) => s(null, ae(n) || this._texts.loadFailed));
  }
  _normalizeTab(t) {
    const e = t || {}, i = Object.assign({}, e);
    return i.id = e.id != null && e.id !== "" ? String(e.id) : this._newTabId(), i.title = e.title != null ? String(e.title) : i.id, i.visible = e.visible !== !1, i.removable = e.removable !== !1, i.hasFields = e.hasFields !== !1, i.fields = (e.fields || []).map((s) => Object.assign({}, s, {
      field: String(s.field),
      label: s.label != null ? String(s.label) : "",
      order: Number(s.order) || 0,
      visible: s.visible !== !1,
      group: s.group ? String(s.group) : null,
      required: !!s.required,
      readOnly: !!s.readOnly,
      defaultValue: s.defaultValue == null ? null : String(s.defaultValue)
    })), this._renumber(i), i;
  }
  _newTabId() {
    let t;
    do
      oe += 1, t = "new-tab-" + oe;
    while (this._tab(t));
    return t;
  }
  /* --------------------------------------------------- dados derivados */
  _tab(t) {
    return t == null ? null : this._tabs.find((e) => e.id === String(t)) || null;
  }
  _activeTab() {
    return this._tab(this._activeTabId);
  }
  _activeIndex() {
    return this._tabs.findIndex((t) => t.id === this._activeTabId);
  }
  _field(t, e) {
    return t && t.fields.find((i) => i.field === String(e)) || null;
  }
  _visible(t) {
    return t.fields.filter((e) => e.visible).sort(re);
  }
  _renumber(t) {
    this._visible(t).forEach((e, i) => {
      e.order = i + 1;
    });
  }
  _pickKey(t, e) {
    return t + "\0" + e;
  }
  /** Ocultos exibidos no painel lateral: de todas as abas ('shared') ou so da ativa ('perTab'). */
  _available() {
    const t = ne(this._search), e = this._mode === "shared" ? this._tabs.filter((s) => s.hasFields) : [this._activeTab()].filter((s) => s && s.hasFields), i = [];
    return e.forEach((s) => {
      s.fields.forEach((o) => {
        !o.visible && (!t || ne(o.label || o.field).indexOf(t) !== -1) && i.push({ tab: s, field: o });
      });
    }), i;
  }
  _properties() {
    return (Array.isArray(this.options.properties) ? this.options.properties : Di).map((e) => typeof e == "string" ? { key: e } : e).filter((e) => e && e.key).filter((e) => e.key !== "tab" || this._mode === "shared");
  }
  _tabProperties() {
    const t = this._mode === "perTab" ? ["visible", "icon"] : [];
    return (Array.isArray(this.options.tabProperties) ? this.options.tabProperties : t).filter((i) => i === "visible" || i === "icon" && this._tabIcons().length || i && typeof i == "object" && i.key);
  }
  _tabIcons() {
    return (this.options.tabIcons || []).filter((t) => !!g(t));
  }
  _canAddTab() {
    return this.options.allowAddTab === !1 ? !1 : typeof this.options.onCreateTab == "function" || this._mode === "shared";
  }
  /* ------------------------------------------------ operacoes de campo */
  /**
   * Torna o campo visivel na aba de destino, no FIM da ordem. Em 'shared' o
   * campo muda de aba se pertencer a outra; em 'perTab' so vale na propria.
   * @returns {boolean} mudou algo
   */
  _showField(t, e, i) {
    const s = this._tab(t), o = this._tab(i), n = this._field(s, e);
    if (!n || !o || !o.hasFields)
      return !1;
    if (delete this._picked[this._pickKey(s.id, n.field)], s !== o) {
      if (this._mode !== "shared")
        return !1;
      s.fields.splice(s.fields.indexOf(n), 1), o.fields.push(n), this._renumber(s), this._selected && this._selected.tab === s.id && this._selected.field === n.field && (this._selected = null);
    } else if (n.visible)
      return !1;
    const r = this._visible(o).reduce((l, d) => Math.max(l, d.order || 0), 0);
    return n.visible = !0, n.order = r + 1, this._renumber(o), !0;
  }
  _hideField(t, e) {
    const i = this._tab(t), s = this._field(i, e);
    return !s || !s.visible ? !1 : (s.visible = !1, this._renumber(i), this._selected && this._selected.tab === i.id && this._selected.field === s.field && (this._selected = null), !0);
  }
  /** Troca de lugar com o vizinho entre os VISIVEIS (oculto no meio nao conta). */
  _moveField(t, e, i) {
    const s = this._tab(t);
    if (!s)
      return !1;
    const o = this._visible(s), n = o.findIndex((l) => l.field === String(e)), r = n + i;
    return n === -1 || r < 0 || r >= o.length ? !1 : ([o[n], o[r]] = [o[r], o[n]], o.forEach((l, d) => {
      l.order = d + 1;
    }), !0);
  }
  /** Solta um campo antes/depois de outro chip - trazendo-o para a aba antes, se preciso. */
  _dropOnField(t, e, i, s) {
    const o = this._tab(e);
    if (!o)
      return !1;
    const n = t.tab === o.id && this._field(o, t.field);
    if ((!n || !n.visible) && !this._showField(t.tab, t.field, o.id))
      return !1;
    const r = this._visible(o), l = r.findIndex((f) => f.field === String(t.field));
    let d = r.findIndex((f) => f.field === String(i));
    if (l === -1 || d === -1 || l === d)
      return !0;
    const c = r.splice(l, 1)[0];
    l < d && (d -= 1);
    const p = Math.max(0, Math.min(s ? d : d + 1, r.length));
    return r.splice(p, 0, c), r.forEach((f, m) => {
      f.order = m + 1;
    }), !0;
  }
  /** Seletor "Aba" das propriedades ('shared'): muda de aba mantendo a visibilidade. */
  _moveFieldToTab(t, e, i) {
    const s = this._tab(t), o = this._tab(i), n = this._field(s, e);
    return this._mode !== "shared" || !n || !o || s === o || !o.hasFields ? !1 : (s.fields.splice(s.fields.indexOf(n), 1), n.order = this._visible(o).reduce((r, l) => Math.max(r, l.order || 0), 0) + 1, o.fields.push(n), this._renumber(s), this._renumber(o), this._selected = null, !0);
  }
  _updateField(t, e, i) {
    const s = this._field(this._tab(t), e);
    return s && Object.assign(s, i), !!s;
  }
  /* -------------------------------------------------- operacoes de aba */
  _selectTab(t) {
    return !this._tab(t) || t === this._activeTabId ? !1 : (this._activeTabId = String(t), this._selected = null, this._iconPickerOpen = !1, !0);
  }
  _navigateTab(t) {
    const e = this._tabs[this._activeIndex() + t];
    return this._activeIndex() !== -1 && !!e && this._selectTab(e.id);
  }
  _moveTab(t) {
    const e = this._activeIndex(), i = e + t;
    return e === -1 || i < 0 || i >= this._tabs.length ? !1 : ([this._tabs[e], this._tabs[i]] = [this._tabs[i], this._tabs[e]], !0);
  }
  _reorderTab(t, e, i) {
    const s = this._tabs.findIndex((r) => r.id === t);
    let o = this._tabs.findIndex((r) => r.id === e);
    if (s === -1 || o === -1 || s === o)
      return !1;
    const n = this._tabs.splice(s, 1)[0];
    return s < o && (o -= 1), this._tabs.splice(Math.max(0, Math.min(i ? o : o + 1, this._tabs.length)), 0, n), !0;
  }
  /**
   * Exclui a aba ativa. Em 'shared' os campos dela voltam para "Campos
   * disponiveis" (ocultos na primeira aba restante); em 'perTab' vao junto.
   */
  _removeActiveTab() {
    const t = this._activeTab();
    if (!t)
      return !1;
    if (!t.removable)
      return this._error = this._texts.tabLocked.replace("{title}", t.title || t.id), !0;
    if (this._tabs.length <= 1)
      return this._error = this._texts.minOneTab, !0;
    const e = this._tabs.filter((i) => i !== t);
    if (this._mode === "shared" && t.fields.length) {
      const i = e.find((s) => s.hasFields) || e[0];
      t.fields.forEach((s) => {
        s.visible = !1, i.fields.push(s);
      }), t.fields = [];
    }
    return Object.keys(this._picked).forEach((i) => {
      i.indexOf(t.id + "\0") === 0 && delete this._picked[i];
    }), this._tabs = e, this._activeTabId = e[0].id, this._selected = null, this._error = "", !0;
  }
  /**
   * "Excluir aba" pede confirmacao antes. Aba travada ou ultima aba nao
   * chegam a perguntar: o erro aparece direto.
   */
  _askRemoveActiveTab() {
    const t = this._activeTab();
    return t ? !t.removable || this._tabs.length <= 1 ? this._removeActiveTab() : (this._dialog = { mode: "remove", step: "confirm", tabId: t.id, title: t.title, error: "" }, this._renderDialog(), !1) : !1;
  }
  _addLocalTab(t, e) {
    const i = this._normalizeTab({ id: this._newTabId(), title: t, fields: [] });
    return i.isNew = !0, e && (i.icon = e), this._tabs.push(i), this._activeTabId = i.id, this._selected = null, i;
  }
  /* ------------------------------------------------------------- shell */
  _buildShell() {
    const t = this._texts, e = document.createElement("div");
    e.className = _, e.setAttribute("role", "dialog"), e.setAttribute("aria-modal", "true"), e.setAttribute("data-scope", this._mode);
    const i = this.options.subtitle ? '<span class="' + _ + '-subtitle">' + u(this.options.subtitle) + "</span>" : "";
    e.innerHTML = '<div class="' + _ + '-page"><header class="' + _ + '-header"><div class="' + _ + '-header-left">' + this._iconButton("close", "chevron-left", t.back, _ + "-back") + '<div class="' + _ + '-titles"><h2>' + u(this.options.title || t.title) + "</h2>" + i + '</div></div><div class="' + _ + '-header-actions"><button type="button" class="' + _ + '-btn" data-action="cancel">' + u(t.cancel) + '</button><button type="button" class="' + _ + "-btn " + _ + '-btn--primary" data-action="save">' + u(t.save) + '</button></div></header><div class="' + _ + '-body"><aside class="' + _ + '-sidebar dk-scrollbar" data-drop="sidebar"><div class="' + _ + '-sidebar-head"><h3>' + u(t.availableTitle) + "</h3>" + this._iconButton("show-picked", "chevrons-right", t.showPicked, _ + "-icon-btn") + '</div><label class="' + _ + '-search">' + g("search") + '<input type="text" data-role="search" placeholder="' + h(t.searchPlaceholder) + '" aria-label="' + h(t.searchPlaceholder) + '"></label><div class="' + _ + '-sidebar-list" data-region="available"></div></aside><main class="' + _ + '-main"><div class="' + _ + '-tabs-row">' + this._iconButton("prev-tab", "chevron-left", t.prevTab, _ + "-icon-btn") + '<div class="' + _ + '-tabs" role="tablist" data-region="tabs"></div>' + this._iconButton("next-tab", "chevron-right", t.nextTab, _ + "-icon-btn") + '<div class="' + _ + '-tabs-actions" data-region="tab-actions"></div></div><div class="' + _ + '-canvas dk-scrollbar" data-drop="canvas" data-region="canvas"></div></main></div><div class="' + _ + '-panel" data-region="panel" hidden></div><div class="' + _ + '-error" data-region="error" role="alert"></div></div><div class="' + _ + '-dialog-backdrop" data-region="dialog" hidden></div>', document.body.appendChild(e), this._root = e, this._wire(e);
  }
  _iconButton(t, e, i, s, o) {
    return '<button type="button" class="' + s + '" data-action="' + t + '"' + (o || "") + ' data-dk-tooltip="' + h(i) + '" aria-label="' + h(i) + '">' + g(e) + "</button>";
  }
  _region(t) {
    return this._root ? this._root.querySelector('[data-region="' + t + '"]') : null;
  }
  /* ------------------------------------------------------------ render */
  _render() {
    this._root && (this._renderHeader(), this._renderTabs(), this._renderCanvas(), this._renderAvailable(), this._renderPanel(), this._renderError(), this._renderDialog());
  }
  _renderHeader() {
    const t = this._root.querySelector('[data-action="save"]');
    t.disabled = this._saving || this._loading || !!this._loadError, t.textContent = this._saving ? this._texts.saving : this._texts.save;
  }
  _renderError() {
    const t = this._region("error");
    t.textContent = this._error || "", t.hidden = !this._error;
  }
  _renderTabs() {
    const t = this._texts, e = this.options.allowReorderTabs !== !1;
    this._region("tabs").innerHTML = this._tabs.map((c) => {
      const p = c.id === this._activeTabId, f = [_ + "-tab"];
      return p && f.push(_ + "-tab--active"), c.removable || f.push(_ + "-tab--locked"), c.visible || f.push(_ + "-tab--hidden"), '<button type="button" class="' + f.join(" ") + '" role="tab" aria-selected="' + p + '" data-action="select-tab" data-drop="tab" data-tab="' + h(c.id) + '"' + (e ? ' draggable="true" data-drag="tab"' : "") + ">" + (c.icon ? g(c.icon) : "") + '<span class="' + _ + '-tab-title">' + u(c.title) + "</span>" + (c.visible ? "" : '<span class="' + _ + '-tab-suffix">' + u(t.hiddenTabSuffix) + "</span>") + "</button>";
    }).join("");
    const i = this._activeIndex(), s = this._tabs.length, o = this._root.querySelector('[data-action="prev-tab"]'), n = this._root.querySelector('[data-action="next-tab"]');
    o.disabled = i <= 0, n.disabled = i === -1 || i >= s - 1;
    const r = this._activeTab();
    let l = "";
    if (e && (l += this._iconButton(
      "move-tab-left",
      "arrow-left",
      t.moveTabLeft,
      _ + "-icon-btn",
      i <= 0 ? " disabled" : ""
    ), l += this._iconButton(
      "move-tab-right",
      "arrow-right",
      t.moveTabRight,
      _ + "-icon-btn",
      i === -1 || i >= s - 1 ? " disabled" : ""
    )), this._canAddTab() && !this._loading && !this._loadError && (l += this._iconButton("add-tab", "plus", t.addTab, _ + "-icon-btn")), this.options.allowRemoveTab !== !1 && r) {
      const c = !r.removable;
      l += this._iconButton(
        "remove-tab",
        "trash-2",
        c ? t.lockedTab : t.removeTab,
        _ + "-icon-btn",
        c || s <= 1 ? ' aria-disabled="true"' : ""
      );
    }
    this._region("tab-actions").innerHTML = l;
    const d = this._region("tabs").querySelector("." + _ + "-tab--active");
    d && typeof d.scrollIntoView == "function" && d.scrollIntoView({ inline: "nearest", block: "nearest" });
  }
  _renderCanvas() {
    const t = this._region("canvas"), e = this._texts;
    if (this._loading) {
      t.innerHTML = '<div class="' + _ + '-state">' + u(e.loading) + "</div>";
      return;
    }
    if (this._loadError) {
      t.innerHTML = '<div class="' + _ + "-state " + _ + '-state--error">' + u(this._loadError) + "</div>";
      return;
    }
    const i = this._activeTab();
    if (!i) {
      t.innerHTML = '<div class="' + _ + '-state">' + u(e.noTabs) + "</div>";
      return;
    }
    let s = this._tabBarHtml(i);
    if (!i.hasFields) {
      t.innerHTML = s + '<p class="' + _ + '-empty">' + u(e.noFieldsTab) + "</p>";
      return;
    }
    const o = [], n = {};
    this._visible(i).forEach((r) => {
      const l = r.group || "";
      n[l] || (n[l] = { title: r.group, fields: [] }, o.push(n[l])), n[l].fields.push(r);
    }), o.length ? s += '<div class="' + _ + '-groups">' + o.map((r) => '<section class="' + _ + '-group">' + (r.title ? '<div class="' + _ + '-group-title">' + u(r.title) + "</div>" : "") + '<div class="' + _ + '-group-fields">' + r.fields.map((l) => this._chipHtml(i, l)).join("") + "</div></section>").join("") + "</div>" : s += '<p class="' + _ + '-empty">' + u(e.emptyCanvas) + "</p>", t.innerHTML = s;
  }
  _tabBarHtml(t) {
    const e = this._tabProperties();
    if (!e.length)
      return "";
    const i = e.filter((l) => typeof l == "string"), s = e.filter((l) => typeof l == "object"), o = this._texts, n = [];
    i.indexOf("visible") !== -1 && n.push('<button type="button" class="' + _ + '-btn" data-action="toggle-tab-visible">' + u(t.visible ? o.hideTab : o.showTab) + "</button>");
    const r = i.indexOf("icon") !== -1;
    return r && n.push('<button type="button" class="' + _ + '-btn" data-action="toggle-icon-picker" aria-expanded="' + this._iconPickerOpen + '">' + u(this._iconPickerOpen ? o.closeIcons : o.changeIcon) + "</button>"), '<div class="' + _ + '-tab-bar"><div class="' + _ + '-tab-bar-info">' + (r ? '<span class="' + _ + '-tab-bar-icon">' + g(t.icon || this._tabIcons()[0]) + "</span>" : "") + '<div class="' + _ + '-tab-bar-texts"><strong>' + u(t.title) + "</strong><span>" + u(t.visible ? o.tabVisible : o.tabHidden) + '</span></div></div><div class="' + _ + '-tab-bar-actions">' + n.join("") + "</div>" + (s.length ? '<div class="' + _ + '-tab-bar-props">' + s.map((l) => this._controlHtml(l, t[l.key], "data-tab-prop")).join("") + "</div>" : "") + "</div>" + (r && this._iconPickerOpen ? '<div class="' + _ + '-icon-gallery">' + this._galleryHtml(t.icon, "set-tab-icon") + "</div>" : "");
  }
  _galleryHtml(t, e) {
    const i = this._tabIcons(), s = t || i[0];
    return i.map((o) => '<button type="button" class="' + _ + "-icon-option" + (o === s ? " " + _ + "-icon-option--selected" : "") + '" data-action="' + e + '" data-icon="' + h(o) + '" aria-pressed="' + (o === s) + '" data-dk-tooltip="' + h(o) + '" aria-label="' + h(o) + '">' + g(o) + "</button>").join("");
  }
  _chipClass(t) {
    return t.readOnly ? _ + "-chip--readonly" : t.required ? _ + "-chip--required" : _ + "-chip--normal";
  }
  _chipHtml(t, e) {
    const i = this._texts, s = !!this._selected && this._selected.tab === t.id && this._selected.field === e.field, o = 'data-tab="' + h(t.id) + '" data-field="' + h(e.field) + '"';
    return '<div class="' + _ + "-chip-wrap" + (s ? " " + _ + "-chip-wrap--selected" : "") + '" ' + o + ' data-drop="field" data-drag="field" draggable="true"><button type="button" class="' + _ + "-chip " + this._chipClass(e) + '" data-action="select-field" aria-pressed="' + s + '" data-dk-tooltip="' + h(i.fieldSelect) + '"><span class="' + _ + '-chip-label">' + u(e.label || e.field) + "</span>" + (this._mode === "shared" ? '<span class="' + _ + '-chip-meta">' + u(t.title) + "</span>" : "") + '</button><div class="' + _ + '-chip-actions">' + this._iconButton("field-before", "chevron-left", i.fieldMoveBefore, "") + this._iconButton("field-after", "chevron-right", i.fieldMoveAfter, "") + this._iconButton("field-hide", "eye-off", i.fieldHide, "") + "</div></div>";
  }
  _renderAvailable() {
    const t = this._region("available"), e = this._texts, i = this._activeTab(), s = this._loading || this._loadError ? [] : this._available();
    if (s.length)
      t.innerHTML = s.map(({ tab: n, field: r }) => {
        const l = !!this._picked[this._pickKey(n.id, r.field)];
        return '<button type="button" class="' + _ + "-chip " + this._chipClass(r) + (l ? " " + _ + "-chip--picked" : "") + '" data-action="pick-field" data-tab="' + h(n.id) + '" data-field="' + h(r.field) + '" data-drag="field" draggable="true" aria-pressed="' + l + '"><span class="' + _ + '-chip-label">' + u(r.label || r.field) + "</span>" + (this._mode === "shared" ? '<span class="' + _ + '-chip-meta">' + u(n.title) + "</span>" : "") + "</button>";
      }).join("");
    else {
      const n = this._mode === "perTab" && i && !i.hasFields ? e.noFieldsTab : e.emptyAvailable;
      t.innerHTML = '<p class="' + _ + '-empty">' + u(n) + "</p>";
    }
    const o = this._root.querySelector('[data-action="show-picked"]');
    o.disabled = !Object.keys(this._picked).some((n) => this._picked[n]) || !i || !i.hasFields;
  }
  _selectedField() {
    if (!this._selected || this._selected.tab !== this._activeTabId)
      return null;
    const t = this._field(this._activeTab(), this._selected.field);
    return t && t.visible ? t : null;
  }
  _renderPanel() {
    const t = this._region("panel"), e = this._selectedField();
    if (!e) {
      t.hidden = !0, t.innerHTML = "";
      return;
    }
    const i = this._texts, s = this._properties().map((o) => this._propertyHtml(o, e)).filter(Boolean);
    t.hidden = !1, t.innerHTML = "" + this._iconButton("close-panel", "x", i.closePanel, _ + "-panel-close") + '<div class="' + _ + '-panel-title">' + u(e.label || e.field) + " <code>" + u(e.field) + '</code></div><div class="' + _ + '-panel-rows">' + s.join("") + "</div>";
  }
  _row(t, e, i) {
    return '<label class="' + _ + '-prop"' + (i || "") + '><span class="' + _ + '-prop-label">' + u(t) + "</span>" + e + "</label>";
  }
  _check(t, e, i) {
    return '<label class="' + _ + "-prop " + _ + '-prop--check"><input type="checkbox" class="dk-checkbox" data-prop="' + h(t) + '"' + (i ? " checked" : "") + "><span>" + u(e) + "</span></label>";
  }
  _propertyHtml(t, e) {
    const i = this._texts, s = (o, n, r) => '<input type="text" class="dk-form-input" data-prop="' + h(o) + '" value="' + h(n ?? "") + '"' + (r ? ' placeholder="' + h(r) + '"' : "") + ">";
    switch (t.key) {
      case "label":
        return this._row(t.label || i.propLabel, s("label", e.label));
      case "group":
        return this._row(t.label || i.propGroup, s("group", e.group, t.placeholder || i.propGroupPlaceholder));
      case "tab": {
        if (this._tabs.filter((n) => n.hasFields).length < 2)
          return "";
        const o = this._tabs.filter((n) => n.hasFields).map((n) => '<option value="' + h(n.id) + '"' + (n.id === this._activeTabId ? " selected" : "") + ">" + u(n.title) + "</option>").join("");
        return this._row(t.label || i.propTab, '<select class="dk-form-input" data-prop="tab">' + o + "</select>");
      }
      case "required":
        return this._check("required", t.label || i.propRequired, e.required);
      case "readOnly":
        return this._check("readOnly", t.label || i.propReadOnly, e.readOnly);
      case "defaultValue": {
        const o = e.defaultValue != null;
        return this._row(i.propDefaultMode, '<select class="dk-form-input" data-prop="defaultValueMode"><option value="none"' + (o ? "" : " selected") + ">" + u(i.propDefaultNone) + '</option><option value="fixed"' + (o ? " selected" : "") + ">" + u(i.propDefaultFixed) + "</option></select>") + this._row(
          t.label || i.propDefaultValue,
          s("defaultValue", e.defaultValue),
          ' data-role="default-value-row"' + (o ? "" : " hidden")
        );
      }
      default:
        return this._customPropertyHtml(t, e);
    }
  }
  _customPropertyHtml(t, e) {
    return this._controlHtml(t, e[t.key], "data-prop");
  }
  /**
   * Controle de uma propriedade customizada (do campo: `data-prop`; da aba:
   * `data-tab-prop`).
   * @param {FieldLayoutPropertyDef} def
   * @param {*} valor
   * @param {'data-prop'|'data-tab-prop'} attr
   */
  _controlHtml(t, e, i) {
    const s = t.label || t.key, o = i + '="' + h(t.key) + '"', n = t.placeholder ? ' placeholder="' + h(t.placeholder) + '"' : "", r = e ?? "";
    if (t.type === "checkbox")
      return '<label class="' + _ + "-prop " + _ + '-prop--check"><input type="checkbox" class="dk-checkbox" ' + o + (e ? " checked" : "") + "><span>" + u(s) + "</span></label>";
    if (t.type === "select") {
      const d = (t.options || []).map((c) => '<option value="' + h(c.value) + '"' + (String(c.value) === String(r) ? " selected" : "") + ">" + u(c.label != null ? c.label : c.value) + "</option>").join("");
      return this._row(s, '<select class="dk-form-input" ' + o + ">" + d + "</select>");
    }
    if (t.type === "textarea")
      return this._row(s, '<textarea class="dk-form-input ' + _ + '-prop-textarea" rows="3" ' + o + n + ">" + u(r) + "</textarea>");
    const l = t.type === "number" ? "number" : "text";
    return this._row(s, '<input type="' + l + '" class="dk-form-input" ' + o + ' value="' + h(r) + '"' + n + ">");
  }
  /* ------------------------------------------------------------ dialogo */
  _renderDialog() {
    const t = this._region("dialog"), e = this._dialog;
    if (!e) {
      t.hidden = !0, t.innerHTML = "";
      return;
    }
    const i = this._texts;
    let s = "";
    if (e.step === "title")
      s = this._row(i.tabTitle, '<input type="text" class="dk-form-input" data-role="dialog-title" maxlength="60" value="' + h(e.title) + '">'), e.mode !== "rename" && this._tabIcons().length && (s += '<div class="' + _ + '-prop"><span class="' + _ + '-prop-label">' + u(i.tabIcon) + '</span><div class="' + _ + '-icon-gallery">' + this._galleryHtml(e.icon, "dialog-pick-icon") + "</div></div>");
    else if (e.step === "source")
      s = this._row(i.sourceLabel, '<input type="text" class="dk-form-input" data-role="dialog-source-search" placeholder="' + h(i.sourceSearchPlaceholder) + '" value="' + h(e.term) + '">') + '<div class="' + _ + '-source-list dk-scrollbar" data-region="dialog-sources">' + this._sourcesHtml() + "</div>" + (this.options.allowCreateWithoutSource ? '<button type="button" class="' + _ + '-link" data-action="dialog-skip-source"' + (e.busy ? " disabled" : "") + ">" + u(i.createWithoutSource) + "</button>" : "");
    else if (e.step === "confirm")
      s = '<p class="' + _ + '-dialog-message">' + u(i.removeTabConfirm.replace("{title}", e.title || e.tabId)) + '</p><p class="' + _ + '-dialog-detail">' + u(this._mode === "shared" ? i.removeTabConfirmShared : i.removeTabConfirmPerTab) + "</p>";
    else if (e.step === "keyField") {
      const n = e.fields.map((r) => '<option value="' + h(r.field) + '"' + (r.field === e.keyField ? " selected" : "") + ">" + u(r.field) + (r.label ? " — " + u(r.label) : "") + "</option>").join("");
      s = this._row(i.keyFieldLabel, '<select class="dk-form-input" data-role="dialog-key-field">' + n + "</select>");
    }
    t.hidden = !1, t.innerHTML = '<div class="' + _ + '-dialog" role="dialog" aria-modal="true" data-step="' + e.step + '">' + s + (e.error ? '<div class="' + _ + '-dialog-error" role="alert">' + u(e.error) + "</div>" : "") + '<div class="' + _ + '-dialog-actions"><button type="button" class="' + _ + '-btn" data-action="dialog-cancel">' + u(i.cancel) + '</button><button type="button" class="' + _ + "-btn " + _ + "-btn--primary" + (e.step === "confirm" ? " " + _ + '-btn--danger" data-role="dialog-confirm"' : '"') + ' data-action="dialog-next"' + (e.busy ? " disabled" : "") + ">" + u(this._dialogNextLabel()) + "</button></div></div>";
    const o = t.querySelector('[data-role^="dialog-"]');
    o && typeof o.focus == "function" && (o.focus(), e.step === "title" && typeof o.select == "function" && o.select());
  }
  _sourcesHtml() {
    const t = this._dialog;
    return t.sources.length ? t.sources.map((e, i) => {
      const s = !!t.source && t.source.id === e.id;
      return '<button type="button" class="' + _ + "-source" + (s ? " " + _ + "-source--selected" : "") + '" data-action="dialog-pick-source" data-index="' + i + '" aria-pressed="' + s + '"><span class="' + _ + '-source-label">' + u(e.label || e.id) + "</span>" + (e.description ? '<span class="' + _ + '-source-desc">' + u(e.description) + "</span>" : "") + "</button>";
    }).join("") : '<p class="' + _ + '-empty">' + u(this._texts.sourceEmpty) + "</p>";
  }
  _dialogNextLabel() {
    const t = this._dialog, e = this._texts;
    return t.mode === "rename" ? e.rename : t.mode === "remove" ? e.removeTabConfirmOk : t.mode === "local" ? e.create : t.step === "title" ? typeof this.options.searchSources == "function" ? e.next : e.create : t.step === "source" && typeof this.options.listSourceFields == "function" ? e.next : e.create;
  }
  _openRename(t) {
    const e = this._tab(t);
    !e || this.options.allowRenameTab === !1 || (this._dialog = { mode: "rename", step: "title", tabId: e.id, title: e.title, error: "" }, this._renderDialog());
  }
  _openCreate() {
    this._canAddTab() && (this._dialog = {
      mode: typeof this.options.onCreateTab == "function" ? "create" : "local",
      step: "title",
      title: "",
      icon: this._tabIcons()[0] || null,
      term: "",
      sources: [],
      source: null,
      fields: [],
      keyField: null,
      busy: !1,
      error: ""
    }, this._renderDialog());
  }
  _closeDialog() {
    this._dialog = null, this._renderDialog();
  }
  /** Chama uma funcao do host que responde por callback OU Promise; so a 1a resposta vale. */
  _ask(t, e, i) {
    let s = !1;
    const o = (r) => {
      s || (s = !0, i(r));
    }, n = t(e, o);
    n && typeof n.then == "function" && n.then(o, () => o([]));
  }
  _searchSources(t) {
    const e = this._dialog;
    if (!e || typeof this.options.searchSources != "function")
      return;
    e.term = t;
    const i = e.searchSeq = (e.searchSeq || 0) + 1;
    this._ask(this.options.searchSources, t, (s) => {
      if (this._dialog !== e || e.searchSeq !== i)
        return;
      e.sources = (s || []).map((n) => Object.assign({}, n, { id: String(n.id) })), e.source && !e.sources.some((n) => n.id === e.source.id) && (e.source = null);
      const o = this._region("dialog-sources");
      o && (o.innerHTML = this._sourcesHtml());
    });
  }
  _dialogNext() {
    const t = this._dialog;
    if (!t || t.busy)
      return;
    const e = this._texts;
    if (t.step === "confirm") {
      this._dialog = null, this._tab(t.tabId) && (this._activeTabId = t.tabId, this._removeActiveTab()), this._render();
      return;
    }
    if (t.step === "title") {
      const i = this._root.querySelector('[data-role="dialog-title"]'), s = (i ? i.value : t.title).trim();
      if (!s)
        return;
      if (t.title = s, t.mode === "rename") {
        const o = this._tab(t.tabId);
        o && (o.title = s), this._dialog = null, this._render();
        return;
      }
      if (t.mode === "local") {
        this._addLocalTab(s, t.icon), this._dialog = null, this._error = "", this._render();
        return;
      }
      if (typeof this.options.searchSources == "function") {
        t.step = "source", this._renderDialog(), this._searchSources("");
        return;
      }
      this._finishCreate();
      return;
    }
    if (t.step === "source") {
      if (!t.source) {
        t.error = e.sourceRequired, this._renderDialog();
        return;
      }
      if (t.error = "", typeof this.options.listSourceFields == "function") {
        t.busy = !0, this._renderDialog(), this._ask(this.options.listSourceFields, t.source, (i) => {
          if (this._dialog !== t)
            return;
          t.busy = !1, t.fields = (i || []).map((o) => ({ field: String(o.field), label: o.label }));
          const s = t.fields.find((o) => o.field === this.options.defaultKeyField);
          t.keyField = s ? s.field : t.fields[0] ? t.fields[0].field : null, t.step = "keyField", this._renderDialog();
        });
        return;
      }
      this._finishCreate();
      return;
    }
    if (t.step === "keyField") {
      const i = this._root.querySelector('[data-role="dialog-key-field"]');
      t.keyField = i && i.value ? i.value : t.keyField, this._finishCreate();
    }
  }
  _finishCreate() {
    const t = this._dialog;
    if (!t || typeof this.options.onCreateTab != "function")
      return;
    t.busy = !0, t.error = "", this._renderDialog();
    const e = { title: t.title, icon: t.icon || null, source: t.source || null, keyField: t.keyField || null };
    this.options.onCreateTab(e, (i) => {
      if (!(this._dialog !== t || !this._root))
        if (this._dialog = null, i && typeof i == "object") {
          const s = this._normalizeTab(i);
          this._tabs.push(s), this._activeTabId = s.id, this._selected = null, this._render();
        } else
          this._render(), this._load();
    }, (i) => {
      this._dialog !== t || !this._root || (t.busy = !1, t.error = i || this._texts.createFailed, this._renderDialog(), typeof this.options.onError == "function" && this.options.onError(t.error));
    });
  }
  /* ------------------------------------------------------------- salvar */
  _save() {
    if (this._saving || this._loading || this._loadError || typeof this.options.save != "function")
      return;
    this._saving = !0, this._error = "", this._renderHeader(), this._renderError();
    let t = !1;
    const e = () => {
      t || (t = !0, this._saving = !1, this._root && this.close());
    }, i = (o) => {
      t || (t = !0, this._saving = !1, this._root && (this._error = o || this._texts.saveFailed, this._renderHeader(), this._renderError(), typeof this.options.onError == "function" && this.options.onError(this._error)));
    }, s = this.options.save(this.getLayout(), e, i);
    s && typeof s.then == "function" && s.then(() => e(), (o) => i(ae(o)));
  }
  /* ------------------------------------------------------------ eventos */
  _wire(t) {
    t.addEventListener("click", (e) => this._onClick(e)), t.addEventListener("dblclick", (e) => this._onDblClick(e)), t.addEventListener("input", (e) => this._onInput(e)), t.addEventListener("change", (e) => this._onChange(e)), t.addEventListener("keydown", (e) => this._onKeyDown(e)), this._wireDragDrop(t);
  }
  _onClick(t) {
    const e = this._region("dialog");
    if (t.target === e) {
      this._closeDialog();
      return;
    }
    const i = t.target.closest("[data-action]");
    if (!i || !this._root.contains(i) || i.disabled)
      return;
    const s = i.getAttribute("data-action"), o = i.closest("[data-field]"), n = o ? o.getAttribute("data-tab") : null, r = o ? o.getAttribute("data-field") : null;
    let l = !1;
    switch (s) {
      case "close":
      case "cancel":
        this.close();
        return;
      case "save":
        this._save();
        return;
      case "select-tab":
        l = this._selectTab(i.getAttribute("data-tab"));
        break;
      case "prev-tab":
        l = this._navigateTab(-1);
        break;
      case "next-tab":
        l = this._navigateTab(1);
        break;
      case "move-tab-left":
        l = this._moveTab(-1);
        break;
      case "move-tab-right":
        l = this._moveTab(1);
        break;
      case "add-tab":
        this._openCreate();
        return;
      case "remove-tab":
        l = this._askRemoveActiveTab();
        break;
      case "pick-field": {
        const d = this._pickKey(n, r);
        this._picked[d] = !this._picked[d], this._picked[d] || delete this._picked[d], this._renderAvailable();
        return;
      }
      case "show-picked": {
        const d = this._activeTab();
        Object.keys(this._picked).forEach((c) => {
          const [p, f] = c.split("\0");
          d && this._showField(p, f, d.id) && (l = !0);
        }), this._picked = {}, l = !0;
        break;
      }
      case "select-field": {
        const d = this._selected && this._selected.tab === n && this._selected.field === r;
        this._selected = d ? null : { tab: n, field: r }, l = !0;
        break;
      }
      case "field-before":
        l = this._moveField(n, r, -1);
        break;
      case "field-after":
        l = this._moveField(n, r, 1);
        break;
      case "field-hide":
        l = this._hideField(n, r);
        break;
      case "close-panel":
        this._selected = null, l = !0;
        break;
      case "toggle-tab-visible": {
        const d = this._activeTab();
        d && (d.visible = !d.visible, l = !0);
        break;
      }
      case "toggle-icon-picker":
        this._iconPickerOpen = !this._iconPickerOpen, l = !0;
        break;
      case "set-tab-icon": {
        const d = this._activeTab();
        d && (d.icon = i.getAttribute("data-icon"), this._iconPickerOpen = !1, l = !0);
        break;
      }
      case "dialog-cancel":
        this._closeDialog();
        return;
      case "dialog-next":
        this._dialogNext();
        return;
      case "dialog-pick-icon":
        this._dialog && (this._dialog.icon = i.getAttribute("data-icon"), this._region("dialog").querySelectorAll('[data-action="dialog-pick-icon"]').forEach((d) => {
          const c = d === i;
          d.classList.toggle(_ + "-icon-option--selected", c), d.setAttribute("aria-pressed", String(c));
        }));
        return;
      case "dialog-pick-source":
        if (this._dialog) {
          this._dialog.source = this._dialog.sources[Number(i.getAttribute("data-index"))] || null, this._dialog.error = "";
          const d = this._region("dialog-sources");
          d && (d.innerHTML = this._sourcesHtml());
        }
        return;
      case "dialog-skip-source":
        this._dialog && (this._dialog.source = null, this._dialog.keyField = null, this._finishCreate());
        return;
      default:
        return;
    }
    l && this._render();
  }
  _onDblClick(t) {
    const e = t.target.closest("." + _ + "-tab");
    if (e) {
      this._openRename(e.getAttribute("data-tab"));
      return;
    }
    const i = t.target.closest('[data-action="pick-field"]'), s = this._activeTab();
    i && s && this._showField(i.getAttribute("data-tab"), i.getAttribute("data-field"), s.id) && this._render();
  }
  _onInput(t) {
    const e = t.target, i = e.getAttribute("data-role");
    if (i === "search") {
      this._search = e.value, this._renderAvailable();
      return;
    }
    if (i === "dialog-title" && this._dialog) {
      this._dialog.title = e.value;
      return;
    }
    if (i === "dialog-source-search") {
      this._searchSources(e.value);
      return;
    }
    const s = e.getAttribute("data-tab-prop");
    if (s) {
      const r = this._activeTab();
      r && e.type !== "checkbox" && e.tagName !== "SELECT" && (r[s] = tt(e));
      return;
    }
    const o = e.getAttribute("data-prop"), n = this._selectedField();
    !o || !n || !Pi(e) || (n[o] = o === "group" ? e.value.trim() || null : tt(e));
  }
  _onChange(t) {
    const e = t.target, i = e.getAttribute("data-tab-prop");
    if (i) {
      const r = this._activeTab();
      r && (r[i] = e.type === "checkbox" ? e.checked : tt(e));
      return;
    }
    const s = e.getAttribute("data-prop"), o = this._selectedField();
    if (!s || !o)
      return;
    const n = this._activeTabId;
    if (s === "tab") {
      this._moveFieldToTab(n, o.field, e.value) && this._render();
      return;
    }
    if (s === "defaultValueMode") {
      const r = e.value === "fixed";
      o.defaultValue = r ? o.defaultValue != null ? o.defaultValue : "" : null;
      const l = this._region("panel").querySelector('[data-role="default-value-row"]');
      if (l) {
        l.hidden = !r;
        const d = l.querySelector("input");
        d && !r && (d.value = "");
      }
      return;
    }
    e.type === "checkbox" ? o[s] = e.checked : s === "group" ? o.group = e.value.trim() || null : o[s] = tt(e), this._renderCanvas(), this._renderAvailable();
  }
  _onKeyDown(t) {
    this._dialog && (t.key === "Escape" ? (t.preventDefault(), t.stopPropagation(), this._closeDialog()) : t.key === "Enter" && t.target.closest('[data-region="dialog"]') && t.target.tagName !== "BUTTON" && (t.preventDefault(), this._dialogNext()));
  }
  /* -------------------------------------------------------- drag & drop */
  _readDrag(t) {
    try {
      const e = t.dataTransfer && t.dataTransfer.getData("text/plain"), i = e ? JSON.parse(e) : null;
      if (i && (i.kind === "field" || i.kind === "tab"))
        return i;
    } catch {
    }
    return this._drag;
  }
  _clearDropMarks() {
    if (!this._root)
      return;
    const t = [_ + "-drop-before", _ + "-drop-after", _ + "-drop-over"];
    this._root.querySelectorAll("." + t.join(", .")).forEach((e) => e.classList.remove(...t));
  }
  _before(t, e) {
    const i = t.getBoundingClientRect();
    return e.clientX < i.left + i.width / 2;
  }
  /**
   * Para onde o arrasto atual iria se soltasse aqui - ou null (sem
   * preventDefault, o navegador mostra "proibido").
   */
  _dropTarget(t, e) {
    if (!e || !t.target || typeof t.target.closest != "function")
      return null;
    const i = t.target;
    if (e.kind === "tab") {
      const d = i.closest('[data-drop="tab"]');
      return !d || this.options.allowReorderTabs === !1 || d.getAttribute("data-tab") === e.tab ? null : { type: "tab", el: d, tab: d.getAttribute("data-tab"), before: this._before(d, t) };
    }
    const s = this._field(this._tab(e.tab), e.field);
    if (!s)
      return null;
    const o = i.closest('[data-drop="field"]');
    if (o)
      return o.getAttribute("data-tab") === e.tab && o.getAttribute("data-field") === e.field || this._mode === "perTab" && o.getAttribute("data-tab") !== e.tab ? null : {
        type: "field",
        el: o,
        tab: o.getAttribute("data-tab"),
        field: o.getAttribute("data-field"),
        before: this._before(o, t)
      };
    const n = i.closest('[data-drop="tab"]'), r = i.closest('[data-drop="canvas"]');
    if (n || r) {
      const d = n ? this._tab(n.getAttribute("data-tab")) : this._activeTab();
      return !d || !d.hasFields || this._mode === "perTab" && d.id !== e.tab || d.id === e.tab && s.visible ? null : { type: "into", el: n || r, tab: d.id };
    }
    const l = i.closest('[data-drop="sidebar"]');
    return l && s.visible ? { type: "hide", el: l } : null;
  }
  _wireDragDrop(t) {
    t.addEventListener("dragstart", (e) => {
      const i = e.target && e.target.closest && e.target.closest("[data-drag]");
      if (!i)
        return;
      const s = i.getAttribute("data-drag") === "tab" ? { kind: "tab", tab: i.getAttribute("data-tab") } : { kind: "field", tab: i.getAttribute("data-tab"), field: i.getAttribute("data-field") };
      this._drag = s, e.dataTransfer && (e.dataTransfer.setData("text/plain", JSON.stringify(s)), e.dataTransfer.effectAllowed = "move"), i.classList.add(_ + "-dragging");
    }), t.addEventListener("dragend", (e) => {
      const i = e.target && e.target.closest && e.target.closest("[data-drag]");
      i && i.classList.remove(_ + "-dragging"), this._clearDropMarks(), this._drag = null;
    }), t.addEventListener("dragover", (e) => {
      const i = this._dropTarget(e, this._drag || this._readDrag(e));
      if (this._clearDropMarks(), !i)
        return;
      e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = "move");
      const s = i.before === !0 ? _ + "-drop-before" : i.before === !1 ? _ + "-drop-after" : _ + "-drop-over";
      i.el.classList.add(s);
    }), t.addEventListener("dragleave", (e) => {
      e.target && e.target.classList && e.target.classList.remove(_ + "-drop-before", _ + "-drop-after", _ + "-drop-over");
    }), t.addEventListener("drop", (e) => {
      const i = this._readDrag(e), s = this._dropTarget(e, i);
      if (this._clearDropMarks(), this._drag = null, !s)
        return;
      e.preventDefault();
      let o = !1;
      s.type === "tab" ? o = this._reorderTab(i.tab, s.tab, s.before) : s.type === "field" ? o = this._dropOnField(i, s.tab, s.field, s.before) : s.type === "into" ? o = this._showField(i.tab, i.field, s.tab) : s.type === "hide" && (o = this._hideField(i.tab, i.field)), o && this._render();
    });
  }
}
const Oi = "Nenhuma ação cadastrada";
function Ri(a, t) {
  const e = a || [];
  return e.length ? e.map(
    (i) => '<button type="button" class="dk-toolbar-menu-item" role="menuitem" data-menu-item="' + h(i.id) + '">' + u(i.label) + "</button>"
  ).join("") : '<div class="dk-toolbar-menu-empty">' + u(t || Oi) + "</div>";
}
function De(a) {
  const t = a || {};
  return t.open ? '<div class="dk-toolbar-menu" role="menu">' + Ri(t.items, t.emptyText) + "</div>" : "";
}
function Pe(a, t) {
  const e = a.target.closest("[data-menu-item]");
  if (!e)
    return null;
  const i = e.getAttribute("data-menu-item");
  return (t || []).find((s) => String(s.id) === i) || null;
}
function Fi(a) {
  if (a == null || a === "" || a === !1 || a === 0)
    return "";
  const t = typeof a == "number" && a > 99 ? "99+" : String(a);
  return '<span class="dk-toolbar-btn-badge">' + u(t) + "</span>";
}
function zt(a) {
  const t = a.variant ? " dk-toolbar-btn--" + h(a.variant) : "", e = a.title || "", i = Fi(a.badge), s = a.active === !0;
  return '<button type="button" class="dk-toolbar-btn' + t + (i ? " dk-toolbar-btn--has-badge" : "") + (s ? " dk-toolbar-btn--active" : "") + '" data-action="' + h(a.action) + '" ' + (a.active != null ? 'aria-pressed="' + (s ? "true" : "false") + '" ' : "") + (a.attrs || "") + 'data-dk-tooltip="' + h(e) + '" aria-label="' + h(e) + '"' + (a.disabled ? " disabled" : "") + ">" + g(a.icon) + i + "</button>";
}
const Ii = [
  { action: "add", icon: "plus", variant: "primary-dark" },
  { action: "print", icon: "printer" },
  { action: "delete", icon: "trash-2", variant: "danger" },
  { action: "duplicate", icon: "copy" },
  { action: "refresh", icon: "refresh-cw" },
  { action: "config", icon: "settings" }
], Ni = {
  add: "Adicionar",
  print: "Imprimir",
  delete: "Excluir",
  duplicate: "Duplicar",
  refresh: "Atualizar",
  config: "Configuração da Tela",
  menu: "Ações",
  menuEmpty: "Nenhuma ação cadastrada",
  save: "Salvar",
  clearSearch: "Limpar pesquisa",
  searchPlaceholder: "Pesquisar..."
}, Hi = 200;
class Us {
  /** @param {GridToolbarOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._debounce = null, this._onClick = null, this._onInput = null, this._onKeydown = null;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._container !== t && (this.destroy(), this._container = t, this._wireEvents(t)), t.innerHTML = this._renderHTML());
  }
  _temAcao(t) {
    return typeof this.options[t] == "function";
  }
  _labels() {
    return Object.assign({}, Ni, this.options.labels);
  }
  _renderHTML() {
    const t = this.options, e = this._labels(), i = t.title || "", s = t.subtitle || "";
    return '<div class="dk-grid-toolbar"><div class="dk-grid-toolbar-left"><div class="dk-grid-toolbar-titles">' + (i ? '<h1 class="dk-grid-toolbar-title">' + u(i) + "</h1>" : "") + (s ? '<p class="dk-grid-toolbar-subtitle">' + u(s) + "</p>" : "") + '</div></div><div class="dk-grid-toolbar-right">' + this._renderSearch(e) + Ii.filter((o) => this._temAcao(o.action)).map((o) => this._renderBotao(o.action, o.icon, e[o.action], o.variant)).join("") + this._renderExtras() + this._renderMenu(e) + (this._temAcao("save") ? '<button type="button" class="dk-toolbar-btn-text" data-action="save">' + u(e.save) + "</button>" : "") + "</div></div>";
  }
  _renderBotao(t, e, i, s, o) {
    return '<button type="button" class="dk-toolbar-btn' + (s ? " dk-toolbar-btn--" + s : "") + '" data-action="' + t + '" ' + (o || "") + 'data-dk-tooltip="' + h(i) + '" aria-label="' + h(i) + '">' + g(e) + "</button>";
  }
  _renderExtras() {
    return (this.options.extraButtons || []).map((e, i) => zt({
      action: "extra",
      icon: e.icon,
      title: e.title || "",
      variant: e.variant,
      disabled: e.disabled,
      badge: e.badge,
      attrs: 'data-index="' + i + '" '
    })).join("");
  }
  _renderSearch(t) {
    const e = this.options.search;
    if (!e)
      return "";
    const i = e.value != null ? String(e.value) : "", s = e.placeholder || t.searchPlaceholder;
    return '<div class="dk-grid-toolbar-search"><span class="dk-grid-toolbar-search-icon" aria-hidden="true">' + g("search") + '</span><input type="search" class="dk-grid-toolbar-search-input" data-role="search" placeholder="' + h(s) + '" value="' + h(i) + '" autocomplete="off"><button type="button" class="dk-grid-toolbar-search-clear" data-action="clearSearch" data-dk-tooltip="' + h(t.clearSearch) + '" aria-label="' + h(t.clearSearch) + '">' + g("x") + "</button></div>";
  }
  _renderMenu(t) {
    return this._temAcao("toggleMenu") ? '<div class="dk-toolbar-menu-wrap"><button type="button" class="dk-toolbar-btn" data-action="toggleMenu" data-dk-tooltip="' + h(t.menu) + '" aria-label="' + h(t.menu) + '" aria-haspopup="menu" aria-expanded="' + (this.options.menuOpen ? "true" : "false") + '">' + g("more-vertical") + "</button>" + De({ items: this.options.menuItems, open: this.options.menuOpen, emptyText: t.menuEmpty }) + "</div>" : "";
  }
  /**
   * Delegacao no container, que sobrevive ao innerHTML dos filhos ser
   * refeito a cada mount(). Ligado uma vez por container.
   */
  _wireEvents(t) {
    this._onClick = (e) => {
      const i = Pe(e, this.options.menuItems);
      if (i) {
        e.stopPropagation(), typeof this.options.onMenuItemClick == "function" && this.options.onMenuItemClick(i);
        return;
      }
      const s = e.target.closest("button[data-action]");
      if (!s || s.disabled)
        return;
      e.stopPropagation();
      const o = s.getAttribute("data-action");
      if (o === "clearSearch") {
        this._clearSearch();
        return;
      }
      if (o === "extra") {
        const n = (this.options.extraButtons || [])[Number(s.getAttribute("data-index"))];
        n && typeof n.onClick == "function" && n.onClick();
        return;
      }
      typeof this.options[o] == "function" && this.options[o]();
    }, this._onInput = (e) => {
      const i = e.target.closest('[data-role="search"]'), s = this.options.search;
      if (!i || !s || typeof s.onChange != "function")
        return;
      const o = i.value;
      clearTimeout(this._debounce), this._debounce = setTimeout(
        () => s.onChange(o),
        s.debounceMs != null ? s.debounceMs : Hi
      );
    }, this._onKeydown = (e) => {
      e.key === "Escape" && e.target.closest('[data-role="search"]') && this._clearSearch();
    }, t.addEventListener("click", this._onClick), t.addEventListener("input", this._onInput), t.addEventListener("keydown", this._onKeydown);
  }
  _clearSearch() {
    const t = this.options.search;
    if (!t)
      return;
    clearTimeout(this._debounce), this._debounce = null;
    const e = this._container && this._container.querySelector('[data-role="search"]');
    e && (e.value = "", e.focus()), typeof t.onClear == "function" ? t.onClear() : typeof t.onChange == "function" && t.onChange("");
  }
  /** Solta os listeners e cancela o debounce pendente. */
  destroy() {
    clearTimeout(this._debounce), this._debounce = null, this._container && (this._container.removeEventListener("click", this._onClick), this._container.removeEventListener("input", this._onInput), this._container.removeEventListener("keydown", this._onKeydown)), this._container = null, this._onClick = null, this._onInput = null, this._onKeydown = null;
  }
}
const qi = {
  toGrid: "Ver como grade",
  toForm: "Editar em formulário",
  add: "Adicionar",
  first: "Primeiro",
  previous: "Anterior",
  next: "Próximo",
  last: "Último",
  delete: "Excluir",
  duplicate: "Duplicar",
  save: "Salvar",
  refresh: "Atualizar",
  config: "Configurar abas",
  menu: "Ações",
  menuEmpty: "Nenhuma ação cadastrada"
};
function Ut(a) {
  return Object.assign({}, qi, a && a.labels);
}
function A(a, t, e, i) {
  const s = i || {};
  return zt({ action: a, icon: t, title: e, variant: s.variant, disabled: s.disabled });
}
function T(a, t, e) {
  const i = a && a.icons;
  return i && i[t] || e;
}
function de(a, t) {
  return (a && a.extraButtons || []).map((i, s) => t && (i.position === "start" ? "start" : "end") !== t ? "" : zt({
    action: "extra",
    icon: i.icon,
    title: i.title || "",
    variant: i.variant,
    disabled: i.disabled,
    badge: i.badge,
    active: i.active,
    attrs: 'data-index="' + s + '" '
  })).join("");
}
function Bi(a) {
  const t = a || {}, e = Ut(t), i = !!t.hasForm, s = !!t.formMode, o = !!t.hasRecord, n = !t.hideAdd, r = !t.hideDelete, l = t.total || 0, d = t.currentIndex || 0, c = Math.max(0, l - 1);
  let p = de(t, "start");
  if (!t.readOnly) {
    if (i && (p += A(
      "toggleMode",
      s ? T(t, "toGrid", "arrow-left") : T(t, "toForm", "list"),
      s ? e.toGrid : e.toForm
    )), n && (p += A("add", T(t, "add", "plus"), e.add, { variant: "primary" })), i) {
      const f = !(s && d > 0);
      p += A("first", T(t, "first", "skip-back"), e.first, { disabled: f }), p += A("previous", T(t, "previous", "chevron-left"), e.previous, { disabled: f }), p += A("next", T(t, "next", "chevron-right"), e.next, {
        disabled: !(s && d < l)
      }), p += A("last", T(t, "last", "skip-forward"), e.last, {
        disabled: !(s && l > 0 && d !== c)
      });
    }
    r && (p += A("delete", T(t, "delete", "trash-2"), e.delete, {
      disabled: !o,
      variant: "danger"
    })), i && n && (p += A("duplicate", T(t, "duplicate", "copy"), e.duplicate, {
      disabled: !(s && o)
    })), i && t.hideSave !== !0 && (p += A("save", T(t, "save", "check"), e.save, { disabled: !s }));
  }
  return p += A("refresh", T(t, "refresh", "refresh-cw"), e.refresh), p += de(t, "end"), p;
}
function Vi(a) {
  const t = a || {}, e = Ut(t);
  return '<div class="dk-toolbar-menu-wrap"><button type="button" class="dk-toolbar-btn" data-action="toggleMenu" data-dk-tooltip="' + h(e.menu) + '" aria-label="' + h(e.menu) + '" aria-haspopup="menu" aria-expanded="' + (t.menuOpen ? "true" : "false") + '">' + g(T(t, "menu", "more-vertical")) + "</button>" + De({ items: t.menuItems, open: !!t.menuOpen, emptyText: e.menuEmpty }) + "</div>";
}
function ji(a) {
  const t = a || {}, e = Ut(t);
  let i = "";
  return t.hideConfig !== !0 && (i += A("config", T(t, "config", "settings"), e.config)), t.hasForm && t.hideMenu !== !0 && (i += Vi(t)), i;
}
class Oe {
  /** @param {FormToolbarOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._onClick = null;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._container !== t && (this.destroy(), this._container = t, this._wireEvents(t)), t.innerHTML = '<div class="dk-form-toolbar"><div class="dk-form-toolbar-left">' + Bi(this.options) + '</div><div class="dk-form-toolbar-right">' + ji(this.options) + "</div></div>");
  }
  _wireEvents(t) {
    this._onClick = (e) => {
      const i = Pe(e, this.options.menuItems);
      if (i) {
        e.stopPropagation(), typeof this.options.onMenuItemClick == "function" && this.options.onMenuItemClick(i);
        return;
      }
      const s = e.target.closest("button[data-action]");
      if (!s || s.disabled)
        return;
      const o = s.getAttribute("data-action");
      if (o === "extra") {
        const r = (this.options.extraButtons || [])[Number(s.getAttribute("data-index"))];
        r && typeof r.onClick == "function" && r.onClick();
        return;
      }
      const n = this.options.actions || {};
      typeof n[o] == "function" && n[o]();
    }, t.addEventListener("click", this._onClick);
  }
  /** Solta o listener do container. */
  destroy() {
    this._container && this._onClick && this._container.removeEventListener("click", this._onClick), this._container = null, this._onClick = null;
  }
}
const Ki = "dk-field-", Re = {
  empty: "Nenhum campo configurado nesta aba.",
  search: "Pesquisar",
  searchUnavailable: "Pesquisa por código não disponível neste campo",
  codePlaceholder: "Cód.",
  descriptionPlaceholder: "(sem descrição)",
  selectPlaceholder: "Selecione...",
  openCalendar: "Abrir calendário",
  datePlaceholder: "dd/mm/aaaa",
  datetimePlaceholder: "dd/mm/aaaa hh:mm",
  timePlaceholder: "hh:mm"
};
function Fe(a) {
  const t = String(a ?? "");
  return t ? t + "Description" : null;
}
const zi = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }, Ui = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/, Gi = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/, Wi = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4}),? (\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/;
function Ct(a, t, e) {
  const i = new Date(a, t - 1, e);
  return i.getFullYear() === a && i.getMonth() === t - 1 && i.getDate() === e;
}
function Ie(a) {
  if (a instanceof Date || typeof a == "number") {
    const i = a instanceof Date ? a : new Date(a);
    return isNaN(i.getTime()) ? null : { y: i.getFullYear(), m: i.getMonth() + 1, d: i.getDate(), h: i.getHours(), mi: i.getMinutes() };
  }
  const t = String(a).trim();
  let e;
  if (e = Ui.exec(t)) {
    const i = { y: +e[3], m: +e[2], d: +e[1], h: +(e[4] || 0), mi: +(e[5] || 0) };
    return Ct(i.y, i.m, i.d) && i.h < 24 && i.mi < 60 ? i : null;
  }
  if (e = Gi.exec(t)) {
    const i = { y: +e[1], m: +e[2], d: +e[3], h: +(e[4] || 0), mi: +(e[5] || 0) };
    if (!Ct(i.y, i.m, i.d) || i.h > 23 || i.mi > 59)
      return null;
    if (e[7]) {
      let s = 0;
      if (e[7] !== "Z") {
        const n = e[7][0] === "-" ? -1 : 1, r = e[7].slice(1).replace(":", "");
        s = n * (+r.slice(0, 2) * 60 + +r.slice(2, 4));
      }
      const o = Date.UTC(i.y, i.m - 1, i.d, i.h, i.mi, +(e[6] || 0)) - s * 6e4;
      return Ie(new Date(o));
    }
    return i;
  }
  if (e = Wi.exec(t)) {
    const i = zi[e[1].toLowerCase()];
    let s = +e[4];
    if (e[7]) {
      const n = e[7].toLowerCase() === "pm";
      s = s % 12 + (n ? 12 : 0);
    }
    const o = { y: +e[3], m: i, d: +e[2], h: s, mi: +e[5] };
    return i && Ct(o.y, o.m, o.d) && o.h < 24 && o.mi < 60 ? o : null;
  }
  return null;
}
function Ne(a, t) {
  if (a == null || a === "")
    return "";
  const e = Ie(a);
  if (!e)
    return String(a);
  const i = (o) => String(o).padStart(2, "0"), s = i(e.d) + "/" + i(e.m) + "/" + e.y;
  return t ? s + " " + i(e.h) + ":" + i(e.mi) : s;
}
function Xi(a, t) {
  const e = t.descriptionField;
  return typeof e == "function" ? e(a) : e && typeof e == "object" ? e[a] || null : Fe(a);
}
function He(a) {
  return Object.assign({}, Re, a && a.texts || {});
}
function Yi(a, t) {
  const e = t && t.booleanValues || {};
  return {
    trueValue: a.trueValue !== void 0 ? a.trueValue : e.trueValue !== void 0 ? e.trueValue : !0,
    falseValue: a.falseValue !== void 0 ? a.falseValue : e.falseValue !== void 0 ? e.falseValue : !1
  };
}
function ce(a) {
  if (a.type === "checkbox") {
    const t = a.checked ? "data-true-value" : "data-false-value";
    try {
      return JSON.parse(a.getAttribute(t));
    } catch {
      return a.checked;
    }
  }
  return a.value;
}
function $i(a, t, e) {
  const i = e || {}, s = He(i), o = a.field, n = h(o), r = a.label || o, l = !!a.readOnly, d = String(a.type || "text").toLowerCase(), c = (t || {})[o];
  let p;
  if (d === "lookup") {
    const f = Xi(o, i), m = f ? (t || {})[f] : null, b = !!(i.lookupFields && i.lookupFields.indexOf(o) !== -1), y = b && !l;
    p = '<div class="dk-dynamic-fields-lookup' + (l ? " dk-dynamic-fields-lookup--readonly" : "") + '"><div class="dk-dynamic-fields-lookup-code"><button type="button" class="dk-dynamic-fields-lookup-btn" data-lookup="' + n + '"' + (y ? "" : " disabled") + ' aria-label="' + h(s.search) + '" data-dk-tooltip="' + h(b ? s.search : s.searchUnavailable) + '">' + g("search") + '</button><input type="text" class="dk-form-input" placeholder="' + h(s.codePlaceholder) + '" data-field="' + n + '" value="' + h(c) + '"' + (l ? " readonly" : "") + '></div><input type="text" class="dk-form-input dk-dynamic-fields-lookup-description" readonly placeholder="' + h(s.descriptionPlaceholder) + '" value="' + h(m) + '"' + (f ? ' data-field="' + h(f) + '"' : "") + ' tabindex="-1"></div>';
  } else if (d === "list") {
    const f = '<option value="">' + u(s.selectPlaceholder) + "</option>" + (a.options || []).map((m) => {
      const b = m.value, y = m.label, x = c != null && String(b) === String(c), L = y ?? b;
      return '<option value="' + h(b) + '"' + (x ? " selected" : "") + ">" + u(L) + "</option>";
    }).join("");
    p = '<select class="dk-form-input" data-field="' + n + '"' + (l ? " disabled" : "") + ">" + f + "</select>";
  } else if (d === "date" || d === "datetime" || d === "time") {
    const f = d === "datetime", m = d === "time" ? s.timePlaceholder : f ? s.datetimePlaceholder : s.datePlaceholder, b = d === "time" ? c : Ne(c, f), y = (i.idPrefix || Ki) + o;
    p = '<div class="dk-input-cal-wrap' + (l ? " dk-dynamic-fields-readonly" : "") + '" data-date-input="' + h(y) + '" data-date-type="' + d + '"><input type="text" id="' + h(y) + '" placeholder="' + h(m) + '" data-field="' + n + '" value="' + h(b) + '"' + (l ? " disabled" : "") + '><button type="button" class="dk-btn-cal" tabindex="-1"' + (l ? " disabled" : "") + ' aria-label="' + h(s.openCalendar) + '">' + g(d === "time" ? "clock" : "calendar") + "</button></div>";
  } else if (d === "integer" || d === "decimal") {
    const f = i.placeholders && i.placeholders[o] || "";
    p = '<input type="number" class="dk-form-input"' + (d === "decimal" ? ' step="0.01"' : "") + ' placeholder="' + h(f) + '" data-field="' + n + '" value="' + h(c) + '"' + (l ? " readonly" : "") + ">";
  } else if (d === "boolean") {
    const { trueValue: f, falseValue: m } = Yi(a, i), b = c != null && String(c) === String(f);
    p = '<label class="dk-dynamic-fields-checkbox' + (l ? " dk-dynamic-fields-readonly" : "") + '"><input type="checkbox" data-field="' + n + '" data-true-value="' + h(JSON.stringify(f)) + '" data-false-value="' + h(JSON.stringify(m)) + '" aria-label="' + h(r) + '"' + (b ? " checked" : "") + (l ? " disabled" : "") + "></label>";
  } else if (d === "textarea")
    p = '<textarea class="dk-form-input dk-dynamic-fields-textarea" data-field="' + n + '"' + (l ? " readonly" : "") + ">" + u(c ?? "") + "</textarea>";
  else {
    const f = i.placeholders && i.placeholders[o] || "";
    p = '<input type="text" class="dk-form-input" data-field="' + n + '" placeholder="' + h(f) + '" value="' + h(c) + '"' + (l ? " readonly" : "") + ">";
  }
  return '<div class="dk-dynamic-fields-field" data-field-name="' + n + '"><label class="dk-form-label">' + u(r) + (a.required ? ' <span class="dk-dynamic-fields-required">*</span>' : "") + "</label>" + p + "</div>";
}
function Ji(a, t, e) {
  const i = e || {};
  return !a || !a.length ? '<p class="dk-dynamic-fields-empty">' + u(i.emptyText || He(i).empty) + "</p>" : a.map(
    (s) => '<div class="dk-dynamic-fields-group">' + (s.title ? '<div class="dk-dynamic-fields-group-title">' + u(s.title) + "</div>" : "") + '<div class="dk-dynamic-fields-group-fields">' + (s.fields || []).map((o) => $i(o, t || {}, i)).join("") + "</div></div>"
  ).join("");
}
class X {
  /** @param {DynamicFieldsOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._datePicker = null, this._onChange = null, this._onClick = null;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._container !== t && (this._soltarListeners(), this._container = t, this._wireEvents(t)), t.innerHTML = Ji(
      this.options.groups,
      this.options.data,
      this.options
    ), bt(t), this._wireDatePickers(t));
  }
  /**
   * Delegacao no container, ligada uma vez. A origem percorria
   * cada campo e cada lupa dando addEventListener em cada, a cada render.
   */
  _wireEvents(t) {
    this._onChange = (e) => {
      const i = e.target.closest("[data-field]");
      if (!i || i.readOnly || i.disabled)
        return;
      const s = i.getAttribute("data-field"), o = ce(i);
      this.options.data && (this.options.data[s] = o), typeof this.options.onFieldChange == "function" && this.options.onFieldChange(s, o);
    }, this._onClick = (e) => {
      const i = e.target.closest("[data-lookup]");
      !i || i.disabled || typeof this.options.onLookupOpen == "function" && this.options.onLookupOpen(i.getAttribute("data-lookup"));
    }, t.addEventListener("change", this._onChange), t.addEventListener("click", this._onClick);
  }
  /**
   * Liga o calendario nos campos de data. Na origem o HTML saia com o
   * markup do picker mas quem precisava lembrar de instanciar o
   * DatePicker era a tela.
   */
  _wireDatePickers(t) {
    const e = t.querySelectorAll("[data-date-input]");
    e.length && (this._datePicker || (this._datePicker = new z()), e.forEach((i) => {
      i.querySelector("input[disabled]") || this._datePicker.attachTo(
        i.getAttribute("data-date-input"),
        i.getAttribute("data-date-type") || "date"
      );
    }));
  }
  /**
   * Valores atuais lidos do DOM - inclusive digitacao ainda nao commitada
   * por `change`.
   * @returns {Object}
   */
  getValues() {
    const t = {};
    return this._container && this._container.querySelectorAll("[data-field]").forEach((e) => {
      t[e.getAttribute("data-field")] = ce(e);
    }), t;
  }
  _soltarListeners() {
    this._container && (this._container.removeEventListener("change", this._onChange), this._container.removeEventListener("click", this._onClick)), this._onChange = null, this._onClick = null;
  }
  /** Solta listeners e o date picker. */
  destroy() {
    this._soltarListeners(), this._datePicker && (this._datePicker.destroy(), this._datePicker = null), this._container = null;
  }
}
X.DEFAULT_TEXTS = Re;
function Gs(a, t, e) {
  const i = e || {}, s = new X({
    data: t,
    onFieldChange: i.onFieldChange,
    onLookupOpen: i.onLookupOpen
  });
  return s._container = a, s._wireEvents(a), bt(a), s._wireDatePickers(a), s;
}
const v = "dk-dynamic-panel", qe = {
  loading: "Carregando layout...",
  loadError: "Não foi possível carregar o layout.",
  retry: "Tentar novamente",
  noTabs: "Nenhuma aba configurada.",
  untitledTab: "Dados"
}, Zi = ["lookupFields", "descriptionField", "placeholders", "idPrefix", "emptyText", "texts"];
function he(a) {
  if (a === !0 || a === 1)
    return !0;
  if (typeof a == "string") {
    const t = a.trim().toLowerCase();
    return t === "true" || t === "s" || t === "y" || t === "1";
  }
  return !1;
}
function ue(a) {
  return !(a.visible === !1 || a.visible === "false" || a.visible === "N" || a.visible === 0);
}
function pe(a) {
  return a.map((t, e) => ({ item: t, i: e, o: Number.isFinite(Number(t.order)) && t.order !== null && t.order !== "" ? Number(t.order) : 1 / 0 })).sort((t, e) => t.o - e.o || t.i - e.i).map((t) => t.item);
}
function Ft(a) {
  const t = Array.isArray(a) ? a : a && a.tabs || [], e = {};
  return { tabs: pe(t.filter((s) => s && ue(s))).map((s, o) => {
    const n = pe((s.fields || []).filter((r) => r && r.field != null && ue(r))).map((r) => {
      const l = Object.assign({}, r, {
        label: r.label || String(r.field),
        group: r.group == null || r.group === "" ? null : String(r.group),
        required: he(r.required),
        readOnly: he(r.readOnly),
        visible: !0
      });
      return e[l.field] = l, l;
    });
    return Object.assign({}, s, {
      id: s.id == null ? String(o) : String(s.id),
      visible: !0,
      fields: n
    });
  }), fields: e };
}
function ct(a) {
  const t = [], e = /* @__PURE__ */ new Map();
  return (a || []).forEach((i) => {
    const s = i.group == null ? "" : String(i.group);
    if (!e.has(s)) {
      const o = { title: s || null, fields: [] };
      e.set(s, o), t.push(o);
    }
    e.get(s).fields.push(i);
  }), t;
}
class Be {
  /** @param {DynamicPanelOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._onClick = null, this._onKeydown = null, this._loaded = null, this._status = "idle", this._error = null, this._loadToken = 0, this._activeTab = null, this._lastActiveTabOption = void 0, this._collapsed = /* @__PURE__ */ new Set(), this._children = [], this._ownData = {}, this._destroyed = !1;
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    if (t) {
      if (this._destroyed = !1, this._container !== t && (this._unbind(), this._container = t, this._bind(t)), this.options.activeTab !== this._lastActiveTabOption && (this._lastActiveTabOption = this.options.activeTab, this.options.activeTab != null && (this._activeTab = String(this.options.activeTab))), !this.options.layout && typeof this.options.load == "function" && !this._loaded && this._status !== "loading" && this._status !== "error") {
        this._startLoad();
        return;
      }
      this._render();
    }
  }
  /**
   * Recarrega: chama `load()` de novo (se houver) ou renormaliza `layout`.
   * @returns {Promise<void>}
   */
  reload() {
    return typeof this.options.load == "function" && !this.options.layout ? this._startLoad() : (this._render(), Promise.resolve());
  }
  _startLoad() {
    const t = ++this._loadToken;
    this._status = "loading", this._error = null, this._render();
    let e;
    try {
      e = Promise.resolve(this.options.load());
    } catch (i) {
      e = Promise.reject(i);
    }
    return e.then((i) => {
      t !== this._loadToken || this._destroyed || (this._loaded = Ft(i), this._status = "ready", this._render(), typeof this.options.onLoad == "function" && this.options.onLoad(this._loaded));
    }, (i) => {
      t !== this._loadToken || this._destroyed || (this._status = "error", this._error = i, this._render(), typeof this.options.onLoadError == "function" && this.options.onLoadError(i));
    });
  }
  /** Layout normalizado em uso (de `options.layout` ou do ultimo `load()`). */
  _layout() {
    return this.options.layout ? Ft(this.options.layout) : this._loaded || { tabs: [], fields: {} };
  }
  /** Abas exibidas, ja filtradas/ordenadas por `visibleTabs`. */
  _shownTabs(t) {
    const e = t.tabs, i = this.options.visibleTabs;
    return Array.isArray(i) ? i.map((s) => e.find((o) => o.id === String(s))).filter(Boolean) : e;
  }
  _data() {
    return this.options.data || this._ownData;
  }
  _texts() {
    return Object.assign({}, qe, this.options.texts || {});
  }
  _mode() {
    return this.options.mode === "sections" ? "sections" : "tabs";
  }
  _collapsible() {
    return this.options.collapsible !== !1;
  }
  /** `defaultValue` do layout entra em `data` so onde o campo ainda nao tem valor. */
  _applyDefaults(t) {
    const e = this._data();
    Object.keys(t).forEach((i) => {
      const s = t[i].defaultValue;
      s != null && e[i] === void 0 && (e[i] = s);
    });
  }
  _render() {
    if (!this._container)
      return;
    this._destroyChildren(), this._tabs = [];
    const t = this._texts(), e = this._container, i = !this.options.layout;
    if (i && this._status === "loading") {
      e.innerHTML = '<div class="' + v + '"><div class="' + v + '-state" role="status"><span class="' + v + '-spinner" aria-hidden="true"></span>' + u(t.loading) + "</div></div>";
      return;
    }
    if (i && this._status === "error") {
      e.innerHTML = '<div class="' + v + '"><div class="' + v + "-state " + v + '-state--error" role="alert">' + g("alert-circle", { classe: v + "-state-icon" }) + "<span>" + u(t.loadError) + '</span><button type="button" class="' + v + '-retry" data-action="retry">' + g("refresh-cw") + u(t.retry) + "</button></div></div>";
      return;
    }
    const s = this._layout();
    this._applyDefaults(s.fields);
    const o = this._shownTabs(s);
    this._tabs = o, this._mode() === "sections" ? this._renderSections(e, o, t) : this._renderTabs(e, o, t);
  }
  _tabTitle(t, e) {
    return t.title || e.untitledTab;
  }
  _renderTabs(t, e, i) {
    if (!e.length) {
      t.innerHTML = '<div class="' + v + " " + v + '--tabs"><p class="' + v + '-empty">' + u(i.noTabs) + "</p></div>";
      return;
    }
    if (!e.some((d) => d.id === this._activeTab)) {
      const d = this.options.activeTab != null && e.some((c) => c.id === String(this.options.activeTab)) ? String(this.options.activeTab) : e[0].id;
      this._activeTab = d;
    }
    const s = e.find((d) => d.id === this._activeTab), o = '<div class="' + v + '-tabs" role="tablist">' + e.map((d) => {
      const c = d.id === this._activeTab;
      return '<button type="button" role="tab" class="' + v + "-tab" + (c ? " " + v + "-tab--active" : "") + '" data-tab="' + h(d.id) + '" aria-selected="' + c + '" tabindex="' + (c ? "0" : "-1") + '">' + (d.icon ? g(d.icon, { classe: v + "-tab-icon" }) : "") + "<span>" + u(this._tabTitle(d, i)) + "</span></button>";
    }).join("") + "</div>", n = ct(s.fields);
    let r;
    const l = [];
    !this._collapsible() || !n.length ? (r = '<div class="' + v + '-fields" data-unit="0"></div>', l.push(n)) : r = n.map((d, c) => (l.push([{ title: null, fields: d.fields }]), d.title ? this._sectionHtml(s.id + "::" + d.title, d.title, null, c) : '<div class="' + v + "-fields " + v + '-fields--loose" data-unit="' + c + '"></div>')).join(""), t.innerHTML = '<div class="' + v + " " + v + '--tabs">' + o + '<div class="' + v + '-body" role="tabpanel">' + r + "</div></div>", this._mountUnits(t, l);
  }
  /**
   * Regra unica dos dois modos: sem nenhuma aba exibida -> `texts.noTabs`;
   * aba/bloco sem campos -> `emptyText` (ou `texts.empty` do DynamicFields).
   */
  _emptyFieldsText(t) {
    return this.options.emptyText || t.empty || X.DEFAULT_TEXTS.empty;
  }
  _renderSections(t, e, i) {
    if (!e.length) {
      t.innerHTML = '<div class="' + v + " " + v + '--sections"><p class="' + v + '-empty">' + u(i.noTabs) + "</p></div>";
      return;
    }
    const s = e.filter((r) => r.fields.length);
    if (!s.length) {
      t.innerHTML = '<div class="' + v + " " + v + '--sections"><p class="' + v + '-empty">' + u(this._emptyFieldsText(i)) + "</p></div>";
      return;
    }
    const o = [], n = s.map((r, l) => (o.push(ct(r.fields)), this._sectionHtml(r.id, this._tabTitle(r, i), r.icon, l))).join("");
    t.innerHTML = '<div class="' + v + " " + v + '--sections">' + n + "</div>", this._mountUnits(t, o);
  }
  _sectionHtml(t, e, i, s) {
    const o = this._collapsible(), n = o && this._collapsed.has(t), r = h(t), l = (i ? g(i, { classe: v + "-section-icon" }) : "") + '<span class="' + v + '-section-title">' + u(e) + "</span>", d = o ? '<button type="button" class="' + v + '-section-header" data-action="toggle-section" data-section="' + r + '" aria-expanded="' + !n + '">' + l + g("chevron-down", { classe: v + "-section-chevron" }) + "</button>" : '<div class="' + v + '-section-header">' + l + "</div>";
    return '<section class="' + v + "-section" + (n ? " " + v + "-section--collapsed" : "") + '" data-section="' + r + '">' + d + '<div class="' + v + "-section-body " + v + '-fields" data-unit="' + s + '"' + (n ? " hidden" : "") + "></div></section>";
  }
  _mountUnits(t, e) {
    const i = this.options;
    t.querySelectorAll("[data-unit]").forEach((s) => {
      const n = {
        groups: e[Number(s.getAttribute("data-unit"))] || [],
        data: this._data(),
        onFieldChange: (l, d) => {
          typeof this.options.onFieldChange == "function" && this.options.onFieldChange(l, d);
        },
        onLookupOpen: (l) => {
          typeof this.options.onLookupOpen == "function" && this.options.onLookupOpen(l);
        }
      };
      Zi.forEach((l) => {
        i[l] !== void 0 && (n[l] = i[l]);
      });
      const r = new X(n);
      r.mount(s), this._children.push(r);
    });
  }
  _bind(t) {
    this._onClick = (e) => {
      const i = e.target.closest("[data-tab]");
      if (i && t.contains(i)) {
        this.setActiveTab(i.getAttribute("data-tab"));
        return;
      }
      const s = e.target.closest("[data-action]");
      if (!s || !t.contains(s))
        return;
      const o = s.getAttribute("data-action");
      o === "toggle-section" ? this.toggleSection(s.getAttribute("data-section")) : o === "retry" && this.reload();
    }, this._onKeydown = (e) => {
      const i = e.target.closest("[data-tab]");
      if (!i || e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End")
        return;
      const s = (this._tabs || []).map((l) => l.id), o = s.indexOf(i.getAttribute("data-tab"));
      if (o < 0 || !s.length)
        return;
      let n;
      e.key === "Home" ? n = 0 : e.key === "End" ? n = s.length - 1 : n = (o + (e.key === "ArrowRight" ? 1 : -1) + s.length) % s.length, e.preventDefault(), this.setActiveTab(s[n]);
      const r = t.querySelector('[data-tab="' + Qi(s[n]) + '"]');
      r && r.focus();
    }, t.addEventListener("click", this._onClick), t.addEventListener("keydown", this._onKeydown);
  }
  _unbind() {
    this._container && (this._container.removeEventListener("click", this._onClick), this._container.removeEventListener("keydown", this._onKeydown)), this._onClick = null, this._onKeydown = null;
  }
  _destroyChildren() {
    this._children.forEach((t) => t.destroy()), this._children = [];
  }
  /**
   * Troca a aba ativa (modo 'tabs'). Id inexistente e ignorado.
   * @param {string} id
   * @returns {boolean} se trocou
   */
  setActiveTab(t) {
    const e = t == null ? null : String(t), s = (this._tabs || []).find((o) => o.id === e);
    return !s || e === this._activeTab ? !1 : (this._activeTab = e, this._render(), typeof this.options.onTabChange == "function" && this.options.onTabChange(e, s), !0);
  }
  /** @returns {string|null} aba ativa (modo 'tabs') */
  getActiveTab() {
    return this._activeTab;
  }
  /** Abas exibidas no ultimo render, normalizadas. */
  getTabs() {
    return (this._tabs || []).slice();
  }
  /**
   * Aba normalizada do layout (inclusive fora de `visibleTabs`) ou null.
   * @param {string} id
   */
  getTab(t) {
    return this._layout().tabs.find((e) => e.id === String(t)) || null;
  }
  /**
   * Campos da aba agrupados por `group` (vazio se a aba nao existe).
   * @param {string} id
   */
  getGroups(t) {
    const e = this.getTab(t);
    return ct(e ? e.fields : []);
  }
  /**
   * Recolhe/expande uma secao sem redesenhar (mantem o que foi digitado).
   * Chave: no modo 'sections', o id da aba; no modo 'tabs', `<aba>::<grupo>`.
   * @param {string} key
   * @param {boolean=} collapsed forca o estado; omitido alterna
   */
  toggleSection(t, e) {
    const i = e === void 0 ? !this._collapsed.has(t) : !!e;
    i ? this._collapsed.add(t) : this._collapsed.delete(t), this._container && this._container.querySelectorAll("." + v + "-section[data-section]").forEach((s) => {
      if (s.getAttribute("data-section") !== t)
        return;
      s.classList.toggle(v + "-section--collapsed", i);
      const o = s.querySelector("." + v + "-section-body");
      o && (o.hidden = i);
      const n = s.querySelector('[data-action="toggle-section"]');
      n && n.setAttribute("aria-expanded", String(!i));
    });
  }
  /**
   * Valores de TODOS os campos das abas exibidas: o que esta em `data`,
   * sobrescrito pelo que esta no DOM agora (inclusive digitacao ainda nao
   * commitada por `change`) dos blocos desenhados.
   * @returns {Object}
   */
  getValues() {
    const t = this._data(), e = {};
    return (this._tabs || []).forEach((i) => i.fields.forEach((s) => {
      const o = t[s.field];
      e[s.field] = o ?? "";
    })), this._children.forEach((i) => Object.assign(e, i.getValues())), e;
  }
  /** Solta listeners, os DynamicFields internos e descarta carga pendente. */
  destroy() {
    this._destroyed = !0, this._loadToken++, this._destroyChildren(), this._unbind(), this._tabs = [], this._container && (this._container.innerHTML = ""), this._container = null;
  }
}
function Qi(a) {
  return String(a).replace(/["\\]/g, "\\$&");
}
Be.DEFAULT_TEXTS = qe;
const ts = Object.freeze(["label", "order", "visible", "group", "defaultValue"]), es = /* @__PURE__ */ new Set([!0, "true", "S", "s", "Y", "y", 1, "1"]);
function M(a) {
  return es.has(a);
}
function It(a) {
  return !(a === !1 || a === "false" || a === "N" || a === "n" || a === 0 || a === "0");
}
function is(a) {
  const t = Array.isArray(a) ? { fields: a } : a || {}, e = /* @__PURE__ */ new Set(), i = [];
  (t.fields || []).forEach((o) => {
    if (!o || o.field == null || String(o.field) === "")
      return;
    const n = String(o.field);
    e.has(n) || (e.add(n), i.push({ ...o, field: n }));
  });
  const s = (t.tabs || []).filter((o) => o && o.id != null).map((o) => ({ ...o, id: String(o.id) }));
  return { fields: i, tabs: s };
}
function et(a) {
  return a.map((t, e) => ({ item: t, indice: e })).sort((t, e) => {
    const i = Number.isFinite(Number(t.item.order)) && t.item.order != null ? Number(t.item.order) : 1 / 0, s = Number.isFinite(Number(e.item.order)) && e.item.order != null ? Number(e.item.order) : 1 / 0;
    return i !== s ? i - s : t.indice - e.indice;
  }).map((t) => t.item);
}
function it(a, t, e) {
  const i = e || {}, { fields: s, tabs: o } = is(a), n = new Map(s.map((f) => [f.field, f])), r = Array.isArray(t) ? t : t && Array.isArray(t.tabs) ? t.tabs : null, l = !!(r && r.length);
  let d;
  l ? (d = et(r.filter((f) => f && f.id != null)).map((f) => ({ ...f, id: String(f.id), fields: [] })), o.forEach((f) => {
    d.some((m) => m.id === f.id) || d.push({ ...f, fields: [] });
  })) : d = et(o).map((f) => ({ ...f, fields: [] })), d.length || d.push({ id: i.defaultTabId || "main", title: i.defaultTabTitle || "Dados", fields: [] });
  const c = new Map(d.map((f) => [f.id, f])), p = /* @__PURE__ */ new Set();
  return l && r.forEach((f) => {
    if (!f || f.id == null)
      return;
    const m = c.get(String(f.id));
    et(f.fields || []).forEach((b) => {
      const y = b && b.field != null ? String(b.field) : null, x = y != null ? n.get(y) : null;
      if (!x || p.has(y))
        return;
      p.add(y);
      const L = { ...x };
      ts.forEach((q) => {
        b[q] !== void 0 && (L[q] = b[q]);
      }), L.visible = It(b.visible), L.required = M(x.required) || M(b.required), L.readOnly = M(x.readOnly) || M(b.readOnly), delete L.tab, m.fields.push(L);
    });
  }), et(s).forEach((f) => {
    if (p.has(f.field))
      return;
    const m = f.tab != null && c.get(String(f.tab)) || d[0], b = { ...f };
    delete b.tab, b.required = M(f.required), b.readOnly = M(f.readOnly), b.visible = l ? !1 : It(f.visible), m.fields.push(b);
  }), d.forEach((f, m) => {
    f.order = m + 1;
    let b = 0;
    f.fields.forEach((y) => {
      y.visible ? (b += 1, y.order = b) : y.order = null;
    }), f.fields = f.fields.filter((y) => y.visible).concat(f.fields.filter((y) => !y.visible));
  }), { tabs: d };
}
const ss = ["id", "title", "icon", "order", "visible"], os = ["field", "label", "order", "visible", "group", "required", "readOnly", "defaultValue"];
function fe(a, t) {
  const e = t || {}, i = ss.concat(e.keepTabKeys || []), s = os.concat(e.keepFieldKeys || []);
  return {
    tabs: (Array.isArray(a) ? a : a && a.tabs || []).map((n, r) => {
      const l = {};
      return i.forEach((d) => {
        n[d] !== void 0 && (l[d] = n[d]);
      }), l.id = String(n.id), l.order == null && (l.order = r + 1), l.fields = (n.fields || []).map((d) => {
        const c = {};
        return s.forEach((p) => {
          d[p] !== void 0 && (c[p] = d[p]);
        }), c;
      }), l;
    })
  };
}
function Ve(a, t) {
  const e = t || {};
  return (a || []).filter((i) => i && It(i.visible) && M(i.required) && !M(i.readOnly)).filter((i) => {
    const s = e[i.field];
    return s == null || typeof s == "string" && s.trim() === "";
  }).map((i) => ({ field: String(i.field), label: i.label || String(i.field) }));
}
function ns(a) {
  const t = "dk-" + (a || "screen") + ":", e = () => typeof window < "u" && window.localStorage || null;
  return {
    get(i) {
      try {
        const s = e() && e().getItem(t + i);
        return Promise.resolve(s ? JSON.parse(s) : null);
      } catch {
        return Promise.resolve(null);
      }
    },
    set(i, s) {
      try {
        e() && e().setItem(t + i, JSON.stringify(s));
      } catch {
      }
      return Promise.resolve();
    },
    remove(i) {
      try {
        e() && e().removeItem(t + i);
      } catch {
      }
      return Promise.resolve();
    }
  };
}
function as(a) {
  return !(a === !1 || a === "false" || a === "N" || a === 0 || a === "0");
}
function Nt(a) {
  return (a || []).map((t, e) => ({ f: t, i: e })).filter((t) => t.f && t.f.field != null && as(t.f.visible)).sort((t, e) => {
    const i = t.f.order == null || !Number.isFinite(Number(t.f.order)) ? 1 / 0 : Number(t.f.order), s = e.f.order == null || !Number.isFinite(Number(e.f.order)) ? 1 / 0 : Number(e.f.order);
    return i !== s ? i - s : t.i - e.i;
  }).map((t) => ({ ...t.f, required: M(t.f.required), readOnly: M(t.f.readOnly) }));
}
function vt(a, t) {
  const e = t && t[a.field] || {};
  return a.descriptionField || e.descriptionField || Fe(a.field);
}
function rs(a, t, e, i) {
  const s = t ? t[a.field] : null, o = String(a.type || "text").toLowerCase();
  if (o === "list") {
    const n = (a.options || []).find((r) => String(r.value) === String(s));
    return n ? n.label != null ? String(n.label) : String(n.value) : s == null ? "" : String(s);
  }
  if (o === "lookup") {
    const n = t ? t[vt(a, e)] : null;
    return n != null && n !== "" ? s == null || s === "" ? String(n) : String(s) + " - " + String(n) : s == null ? "" : String(s);
  }
  return o === "date" || o === "datetime" ? s == null || s === "" ? "" : Ne(s, o === "datetime") : o === "boolean" ? s == null || s === "" ? "" : (a.trueValue !== void 0 ? String(s) === String(a.trueValue) : M(s)) ? i && i.yes || "Sim" : i && i.no || "Não" : s == null ? "" : String(s);
}
function ls(a, t, e) {
  return Nt(a).map((i, s) => {
    const o = { field: i.field, label: i.label || i.field, order: s + 1 };
    if (i.defaultWidth && (o.defaultWidth = i.defaultWidth), typeof i.format == "function")
      o.format = i.format, o.html = !!i.html;
    else {
      const n = String(i.type || "text").toLowerCase();
      (n === "list" || n === "lookup" || n === "boolean" || n === "date" || n === "datetime") && (o.format = (r) => rs(i, r, t, e));
    }
    return o;
  });
}
function w(a, t) {
  return a == null ? t : typeof a == "string" ? a || t : a && a.message || t;
}
function ds(a) {
  return (Array.isArray(a) ? a : a && Array.isArray(a.items) ? a.items : []).filter(Boolean).map((e) => ({
    code: e.code != null ? e.code : e.value,
    description: e.description != null ? e.description : e.label != null ? e.label : "",
    hiddenId: e.hiddenId
  }));
}
function je(a, t, e, i, s, o, n) {
  const r = vt(t, { [t.field]: e }), l = e.debounceMs != null ? e.debounceMs : 300;
  let d = null;
  const c = (m, b) => {
    let y;
    try {
      y = Promise.resolve(e.search(m, s));
    } catch (x) {
      y = Promise.reject(x);
    }
    return y.then((x) => {
      b() && a.isOpen() && a.renderData(ds(x));
    }, (x) => n(w(x, "Falha na pesquisa.")));
  };
  let p = 0;
  a.open({
    title: e.title || "Pesquisa: " + (t.label || t.field),
    context: t.field,
    onSearch: (m, b) => {
      clearTimeout(d), d = setTimeout(() => c(m, b.isCurrent), l);
    },
    onSelect: (m) => {
      i[t.field] = m.code == null ? "" : m.code, i[r] = m.description == null ? "" : m.description, o(m);
    },
    onClose: () => clearTimeout(d)
  });
  const f = ++p;
  c("", () => f === p);
}
function k(a, ...t) {
  try {
    return Promise.resolve(a(...t));
  } catch (e) {
    return Promise.reject(e);
  }
}
const Ke = Object.freeze({
  loading: "Carregando…",
  loadError: "Falha ao carregar os dados.",
  retry: "Tentar novamente",
  empty: "Nenhum registro",
  noTabs: "Nenhuma aba configurada.",
  saved: "Registro salvo com sucesso.",
  deleted: "Registro excluído.",
  saveError: "Não foi possível salvar.",
  deleteError: "Não foi possível excluir.",
  requiredFields: "Preencha os campos obrigatórios: {fields}.",
  deleteTitle: "Excluir registro",
  deleteMessage: "Deseja excluir o registro selecionado?",
  deleteManyMessage: "Deseja excluir os {count} registros selecionados?",
  deleteConfirm: "Excluir",
  configure: "Configurar abas",
  yes: "Sim",
  no: "Não"
});
function cs(a) {
  return a && a.id != null && !(a.visible === !1 || a.visible === "N" || a.visible === "false" || a.visible === 0);
}
function hs(a) {
  return a.map((t, e) => ({ t, i: e })).sort((t, e) => {
    const i = t.t.order == null ? 1 / 0 : Number(t.t.order), s = e.t.order == null ? 1 / 0 : Number(e.t.order);
    return i !== s ? i - s : t.i - e.i;
  }).map((t) => t.t);
}
class ze {
  /** @param {Object=} options */
  constructor(t) {
    this.options = t || {}, this._estado = /* @__PURE__ */ new Map(), this._container = null, this._onClick = null, this._ativa = null, this._seq = 0, this._searchModal = null, this._confirm = null;
  }
  get texts() {
    return { ...Ke, ...this.options.texts || {} };
  }
  /** Abas exibidas, ordenadas. */
  getTabs() {
    return hs((this.options.tabs || []).filter(cs));
  }
  _aba(t) {
    return this.getTabs().find((e) => String(e.id) === String(t)) || null;
  }
  _st(t) {
    const e = String(t);
    return this._estado.has(e) || this._estado.set(e, {
      status: "idle",
      rows: [],
      columns: null,
      count: null,
      mode: "grid",
      selectedKey: null,
      selectedKeys: [],
      formRow: null,
      isNew: !1,
      expanded: null,
      controller: null,
      grid: null,
      fields: null,
      toolbar: null,
      custom: null,
      error: null
    }), this._estado.get(e);
  }
  _display() {
    return this.options.display === "cards" ? "cards" : "tabs";
  }
  _editavel(t) {
    return typeof t.save == "function" && !t.readOnly && !this.options.readOnly;
  }
  _ctx(t, e) {
    return { context: this.options.context, tab: t, ...e || {} };
  }
  _chave(t, e) {
    const i = t.getRowKey || this.options.getRowKey, s = typeof i == "function" ? i(e) : e ? e.id : null;
    return s == null ? null : String(s);
  }
  _erro(t) {
    typeof this.options.onError == "function" ? this.options.onError(t) : ut.error(this.options.errorTitle || "Erro", t);
  }
  _sucesso(t) {
    typeof this.options.onSuccess == "function" ? this.options.onSuccess(t) : ut.success(this.options.successTitle || "Sucesso", t);
  }
  _modal() {
    return this.options.searchModal ? this.options.searchModal : (this._searchModal || (this._searchModal = new jt()), this._searchModal);
  }
  _confirmar(t) {
    return this.options.confirmDialog ? this.options.confirmDialog.open(t) : (this._confirm || (this._confirm = new Te()), this._confirm.open(t));
  }
  /* ------------------------------------------------------------------ render */
  /** @param {HTMLElement} containerEl */
  mount(t) {
    if (!t)
      return;
    this._container !== t && (this._soltar(), this._container = t, this._onClick = (o) => this._clique(o), t.addEventListener("click", this._onClick));
    const e = this.getTabs(), i = new Set(e.map((o) => String(o.id)));
    if (Array.from(this._estado.keys()).forEach((o) => {
      i.has(o) || (this._descartarCorpo(this._estado.get(o)), this._estado.delete(o));
    }), !e.length) {
      this._ativa = null, t.innerHTML = '<div class="dk-linked-tabs dk-linked-tabs--empty"><div class="dk-linked-tabs-state">' + u(this.texts.noTabs) + "</div></div>";
      return;
    }
    const s = this.options.activeTab != null && i.has(String(this.options.activeTab)) ? String(this.options.activeTab) : null;
    (this._ativa == null || !i.has(this._ativa)) && (this._ativa = s || String(e[0].id)), e.forEach((o) => this._descartarCorpo(this._st(o.id))), t.innerHTML = this._display() === "cards" ? this._htmlCards(e) : this._htmlAbas(e), e.forEach((o) => {
      const n = this._st(o.id);
      this._aberta(o) && (this._renderCorpo(o), n.status === "idle" && this._carregar(o));
    });
  }
  _aberta(t) {
    if (this._display() === "tabs")
      return String(t.id) === this._ativa;
    const e = this._st(t.id);
    return e.expanded == null && (e.expanded = !!t.expanded), e.expanded;
  }
  _htmlContador(t) {
    const e = this._st(t.id), i = e.count != null ? e.count : t.count != null ? t.count : null;
    return '<span class="dk-linked-tabs-count" data-count-for="' + h(t.id) + '"' + (i == null ? " hidden" : "") + ">" + u(i ?? "") + "</span>";
  }
  _htmlAbas(t) {
    let e = '<div class="dk-linked-tabs dk-linked-tabs--tabs">';
    return e += '<div class="dk-linked-tabs-bar"><div class="dk-linked-tabs-strip" role="tablist">', t.forEach((i) => {
      const s = String(i.id) === this._ativa;
      e += '<button type="button" role="tab" class="dk-linked-tabs-tab' + (s ? " dk-linked-tabs-tab--active" : "") + '" data-action="select-tab" data-tab="' + h(i.id) + '" aria-selected="' + s + '" tabindex="' + (s ? 0 : -1) + '">' + (i.icon ? '<span class="dk-linked-tabs-tab-icon">' + g(i.icon, 14) + "</span>" : "") + '<span class="dk-linked-tabs-tab-title">' + u(i.title || i.id) + "</span>" + this._htmlContador(i) + "</button>";
    }), e += "</div></div>", t.forEach((i) => {
      const s = String(i.id) === this._ativa;
      e += '<div class="dk-linked-tabs-panel" role="tabpanel" data-panel="' + h(i.id) + '"' + (s ? "" : " hidden") + ">" + this._htmlSlots(i) + "</div>";
    }), e + "</div>";
  }
  _htmlCards(t) {
    let e = '<div class="dk-linked-tabs dk-linked-tabs--cards">';
    return t.forEach((i) => {
      const s = this._aberta(i);
      e += '<section class="dk-linked-tabs-card' + (s ? "" : " dk-linked-tabs-card--collapsed") + '" data-card="' + h(i.id) + '"><button type="button" class="dk-linked-tabs-card-header" data-action="toggle-card" data-tab="' + h(i.id) + '" aria-expanded="' + s + '"><span class="dk-linked-tabs-card-icon">' + g(i.icon || "table", 16) + '</span><span class="dk-linked-tabs-card-titles"><span class="dk-linked-tabs-card-title">' + u(i.title || i.id) + this._htmlContador(i) + "</span>" + (i.subtitle ? '<span class="dk-linked-tabs-card-subtitle">' + u(i.subtitle) + "</span>" : "") + '</span><span class="dk-linked-tabs-card-chevron">' + g("chevron-down", 16) + '</span></button><div class="dk-linked-tabs-panel" data-panel="' + h(i.id) + '"' + (s ? "" : " hidden") + ">" + this._htmlSlots(i) + "</div></section>";
    }), e + "</div>";
  }
  _htmlSlots() {
    return '<div class="dk-linked-tabs-toolbar" data-slot="toolbar"></div><div class="dk-linked-tabs-body" data-slot="body"></div>';
  }
  _painel(t) {
    return this._porAttr("data-panel", t.id)[0] || null;
  }
  /** Elementos cujo atributo e igual ao id (comparando o texto, sem montar seletor). */
  _porAttr(t, e) {
    if (!this._container)
      return [];
    const i = String(e);
    return Array.from(this._container.querySelectorAll("[" + t + "]")).filter((s) => s.getAttribute(t) === i);
  }
  _descartarCorpo(t) {
    t && (["grid", "fields", "toolbar"].forEach((e) => {
      t[e] && typeof t[e].destroy == "function" && t[e].destroy(), t[e] = null;
    }), t.custom && typeof t.custom.destroy == "function" && t.custom.destroy(), t.custom = null);
  }
  _renderCorpo(t) {
    const e = this._painel(t);
    if (!e)
      return;
    const i = this._st(t.id), s = e.querySelector('[data-slot="toolbar"]'), o = e.querySelector('[data-slot="body"]');
    if (typeof t.render == "function") {
      if (s.innerHTML = "", s.hidden = !0, !i.custom) {
        const n = t.render(o, this._ctx(t, {
          setCount: (r) => this._setCount(t, r),
          reload: () => this.reload(t.id)
        }));
        i.custom = n || {};
      }
      i.status = "loaded";
      return;
    }
    if (this._renderToolbar(t, s), i.status === "loading" || i.status === "idle") {
      o.innerHTML = '<div class="dk-linked-tabs-state" role="status"><span class="dk-linked-tabs-spinner"></span>' + u(this.texts.loading) + "</div>";
      return;
    }
    if (i.status === "error") {
      o.innerHTML = '<div class="dk-linked-tabs-state dk-linked-tabs-state--error" role="alert"><span>' + u(i.error || this.texts.loadError) + '</span><button type="button" class="dk-linked-tabs-retry" data-action="retry" data-tab="' + h(t.id) + '">' + u(this.texts.retry) + "</button></div>";
      return;
    }
    i.mode === "form" && i.formRow ? this._renderForm(t, o) : this._renderGrade(t, o);
  }
  _estadoToolbar(t) {
    const e = this._st(t.id), i = this._editavel(t), s = e.isNew ? e.rows.length : Math.max(0, e.rows.findIndex((n) => this._chave(t, n) === e.selectedKey)), o = e.mode === "form" ? !e.isNew : e.selectedKey != null || e.selectedKeys.length > 0;
    return {
      hasForm: i,
      formMode: e.mode === "form",
      hasRecord: o,
      total: e.rows.length,
      currentIndex: s,
      readOnly: !i,
      hideDelete: typeof t.remove != "function",
      hideAdd: t.allowAdd === !1,
      hideConfig: typeof this.options.onConfigure != "function",
      hideMenu: !(t.menuItems && t.menuItems.length),
      menuItems: t.menuItems || [],
      menuOpen: !!e.menuOpen,
      onMenuItemClick: (n) => {
        e.menuOpen = !1, this._renderToolbar(t, this._painel(t).querySelector('[data-slot="toolbar"]')), typeof t.onMenuItemClick == "function" && t.onMenuItemClick(n, this._ctx(t, { row: e.formRow }));
      },
      labels: { config: this.texts.configure, ...t.labels || {} },
      extraButtons: typeof t.extraButtons == "function" ? t.extraButtons(this._ctx(t, { row: e.formRow })) : t.extraButtons || [],
      actions: {
        toggleMode: () => this._alternar(t),
        add: () => this._novo(t),
        first: () => this._navegar(t, "first"),
        previous: () => this._navegar(t, "previous"),
        next: () => this._navegar(t, "next"),
        last: () => this._navegar(t, "last"),
        duplicate: () => this._duplicar(t),
        save: () => this.save(t.id),
        delete: () => this._excluir(t),
        refresh: () => this.reload(t.id),
        config: () => this.options.onConfigure(t),
        toggleMenu: () => {
          e.menuOpen = !e.menuOpen, this._renderToolbar(t, this._painel(t).querySelector('[data-slot="toolbar"]'));
        }
      }
    };
  }
  _renderToolbar(t, e) {
    const i = this._st(t.id);
    e.hidden = !1, i.toolbar || (i.toolbar = new Oe({})), i.toolbar.options = this._estadoToolbar(t), i.toolbar.mount(e);
  }
  _campos(t) {
    return t.fields || [];
  }
  _renderGrade(t, e) {
    const i = this._st(t.id);
    i.fields && (i.fields.destroy(), i.fields = null);
    const s = i.columns && i.columns.length ? i.columns : t.columns && t.columns.length ? t.columns : ls(this._campos(t), this.options.lookups, this.texts), o = !!(t.multiSelect && typeof t.remove == "function" && this._editavel(t)), n = {
      plain: this.options.plainGrid !== !1,
      emptyText: t.emptyText || this.texts.empty,
      ...this.options.gridOptions || {},
      ...t.gridOptions || {},
      columns: s,
      rows: i.rows,
      getRowKey: (r) => this._chave(t, r),
      selectedRowKey: i.selectedKey,
      multiSelect: o,
      selectedRowKeys: i.selectedKeys,
      onSelectionChange: (r) => {
        i.selectedKeys = (r || []).map(String), this._renderToolbar(t, this._painel(t).querySelector('[data-slot="toolbar"]'));
      },
      onRowSelect: (r) => {
        i.selectedKey = r ? this._chave(t, r) : null, this._renderToolbar(t, this._painel(t).querySelector('[data-slot="toolbar"]')), typeof this.options.onRowSelect == "function" && this.options.onRowSelect(r, t);
      },
      onRowOpen: (r) => {
        this._editavel(t) ? this._abrirForm(t, r, !1) : typeof this.options.onRowOpen == "function" && this.options.onRowOpen(r, t);
      }
    };
    i.grid ? i.grid.options = n : i.grid = new Kt(n), i.grid.mount(e);
  }
  _renderForm(t, e) {
    const i = this._st(t.id);
    i.grid && (i.grid.destroy && i.grid.destroy(), i.grid = null);
    const s = Nt(this._campos(t)), o = this.options.lookups || {}, n = s.filter((c) => String(c.type || "").toLowerCase() === "lookup" && !c.readOnly && (typeof c.search == "function" || o[c.field] && typeof o[c.field].search == "function")).map((c) => c.field), r = {};
    s.forEach((c) => {
      r[c.field] = vt(c, o);
    });
    const l = {
      groups: ct(s),
      data: i.formRow,
      lookupFields: n,
      descriptionField: r,
      idPrefix: "dk-lt-" + String(t.id) + "-",
      booleanValues: this.options.booleanValues,
      texts: this.options.fieldTexts,
      onFieldChange: (c, p) => {
        typeof t.onFieldChange == "function" && t.onFieldChange(c, p, this._ctx(t, { row: i.formRow, isNew: i.isNew })) === !0 && this._renderCorpo(t);
      },
      onLookupOpen: (c) => {
        const p = s.find((m) => m.field === c), f = p && typeof p.search == "function" ? p : o[c];
        !p || !f || je(this._modal(), p, f, i.formRow, this._ctx(t, { row: i.formRow }), () => {
          typeof t.onFieldChange == "function" && t.onFieldChange(c, i.formRow[c], this._ctx(t, { row: i.formRow, isNew: i.isNew })), this._renderCorpo(t);
        }, (m) => this._erro(m));
      }
    };
    i.fields ? i.fields.options = l : i.fields = new X(l);
    const d = t.fieldLayout || this.options.fieldLayout || "aligned";
    e.innerHTML = '<div class="dk-linked-tabs-form' + (d === "aligned" ? " dk-dynamic-fields--aligned" : "") + '"></div>', i.fields.mount(e.firstChild);
  }
  _setCount(t, e) {
    const i = this._st(t.id);
    i.count = e == null ? null : Number(e), this._container && this._porAttr("data-count-for", t.id).forEach((s) => {
      s.textContent = i.count == null ? "" : String(i.count), s.hidden = i.count == null;
    }), typeof this.options.onCountChange == "function" && this.options.onCountChange(t.id, i.count);
  }
  /* ------------------------------------------------------------------ carga */
  _carregar(t) {
    const e = this._st(t.id);
    if (typeof t.render == "function")
      return Promise.resolve();
    if (typeof t.load != "function")
      return e.status = "loaded", e.rows = [], this._renderCorpo(t), Promise.resolve();
    e.controller && e.controller.abort();
    const i = typeof AbortController < "u" ? new AbortController() : null;
    e.controller = i;
    const s = ++this._seq;
    return e.token = s, e.status = "loading", this._renderCorpo(t), k(t.load, this._ctx(t, { signal: i ? i.signal : void 0 })).then((o) => {
      if (e.token !== s)
        return;
      const n = Array.isArray(o) ? o : o && o.rows || [];
      e.rows = n, e.columns = o && !Array.isArray(o) && Array.isArray(o.columns) && o.columns.length ? o.columns : null, e.status = "loaded", e.error = null, e.controller = null, e.selectedKey != null && !n.some((r) => this._chave(t, r) === e.selectedKey) && (e.selectedKey = null), e.selectedKeys = e.selectedKeys.filter((r) => n.some((l) => this._chave(t, l) === r)), this._setCount(t, o && !Array.isArray(o) && o.count != null ? o.count : n.length), this._renderCorpo(t);
    }, (o) => {
      e.token === s && (e.status = "error", e.controller = null, e.error = w(o, this.texts.loadError), this._renderCorpo(t));
    });
  }
  /**
   * Invalida e recarrega. Sem id = todas (as fechadas carregam ao abrir).
   * @param {string|number=} id
   * @returns {Promise<void>}
   */
  reload(t) {
    const e = t == null ? this.getTabs() : [this._aba(t)].filter(Boolean), i = [];
    return e.forEach((s) => {
      const o = this._st(s.id);
      if (typeof s.render == "function") {
        o.custom && typeof o.custom.reload == "function" && i.push(Promise.resolve(o.custom.reload()));
        return;
      }
      o.mode = o.mode === "form" && o.isNew ? "grid" : o.mode, this._container && this._aberta(s) ? i.push(this._carregar(s)) : (o.controller && (o.controller.abort(), o.controller = null), o.token = ++this._seq, o.status = "idle");
    }), Promise.all(i).then(() => {
    });
  }
  /**
   * Troca o registro pai: zera todas as abas (dados, modo, selecao, contadores)
   * e recarrega as abertas.
   * @param {*} context
   */
  setContext(t) {
    this.options.context = t, this._estado.forEach((i) => {
      i.controller && i.controller.abort(), this._descartarCorpo(i);
    });
    const e = /* @__PURE__ */ new Map();
    this._estado.forEach((i, s) => e.set(s, i.expanded)), this._estado.clear(), e.forEach((i, s) => {
      this._st(s).expanded = i;
    }), this._container && this.mount(this._container);
  }
  /* ------------------------------------------------------------------ acoes */
  _clique(t) {
    const e = t.target.closest("[data-action]");
    if (!e || !this._container.contains(e))
      return;
    const i = e.getAttribute("data-action"), s = this._aba(e.getAttribute("data-tab"));
    if (s)
      if (i === "select-tab")
        this.setActiveTab(s.id);
      else if (i === "toggle-card") {
        const o = this._st(s.id);
        o.expanded = !this._aberta(s), e.closest(".dk-linked-tabs-card").classList.toggle("dk-linked-tabs-card--collapsed", !o.expanded), e.setAttribute("aria-expanded", String(o.expanded)), this._painel(s).hidden = !o.expanded, o.expanded && (this._renderCorpo(s), (o.status === "idle" || o.status === "error") && this._carregar(s)), typeof this.options.onToggle == "function" && this.options.onToggle(s.id, o.expanded);
      } else i === "retry" && this._carregar(s);
  }
  /**
   * Ativa uma aba (modo tabs) ou expande o card (modo cards).
   * @returns {boolean}
   */
  setActiveTab(t) {
    const e = this._aba(t);
    if (!e)
      return !1;
    if (this._display() === "cards") {
      const i = this._st(e.id);
      return this._aberta(e) || (i.expanded = !0, this._container && this.mount(this._container)), !0;
    }
    if (String(e.id) === this._ativa)
      return !1;
    if (this._ativa = String(e.id), this._container) {
      this._container.querySelectorAll(".dk-linked-tabs-tab").forEach((s) => {
        const o = s.getAttribute("data-tab") === this._ativa;
        s.classList.toggle("dk-linked-tabs-tab--active", o), s.setAttribute("aria-selected", String(o)), s.tabIndex = o ? 0 : -1;
      }), this._container.querySelectorAll(".dk-linked-tabs-panel").forEach((s) => {
        s.hidden = s.getAttribute("data-panel") !== this._ativa;
      });
      const i = this._st(e.id);
      this._renderCorpo(e), (i.status === "idle" || i.status === "error") && this._carregar(e);
    }
    return typeof this.options.onTabChange == "function" && this.options.onTabChange(e.id, e), !0;
  }
  /** @returns {string|null} */
  getActiveTab() {
    return this._ativa;
  }
  /** Linhas carregadas de uma aba. */
  getRows(t) {
    return this._st(t).rows.slice();
  }
  /** Registro em edicao no formulario de uma aba (ou null). */
  getFormRow(t) {
    const e = this._st(t);
    return e.mode === "form" ? e.formRow : null;
  }
  _abrirForm(t, e, i) {
    const s = this._st(t.id);
    s.mode = "form", s.isNew = !!i, s.formRow = { ...e || {} }, i || (s.selectedKey = this._chave(t, e)), s.grid && (s.grid.destroy && s.grid.destroy(), s.grid = null), this._renderCorpo(t);
  }
  _alternar(t) {
    const e = this._st(t.id);
    if (e.mode === "form") {
      e.mode = "grid", e.isNew = !1, e.formRow = null, this._renderCorpo(t);
      return;
    }
    const i = e.rows.find((s) => this._chave(t, s) === e.selectedKey) || e.rows[0];
    i ? this._abrirForm(t, i, !1) : this._novo(t);
  }
  _novo(t) {
    const e = typeof t.newRow == "function" ? t.newRow(this._ctx(t)) : {};
    this._abrirForm(t, e || {}, !0);
  }
  _duplicar(t) {
    const e = this._st(t.id);
    if (!e.formRow)
      return;
    const i = { ...e.formRow };
    (t.keyFields || ["id"]).forEach((o) => delete i[o]), this._abrirForm(t, i, !0);
  }
  _navegar(t, e) {
    const i = this._st(t.id);
    if (!i.rows.length)
      return;
    let s = i.isNew ? i.rows.length : i.rows.findIndex((o) => this._chave(t, o) === i.selectedKey);
    e === "first" ? s = 0 : e === "last" ? s = i.rows.length - 1 : e === "previous" ? s = Math.max(0, s - 1) : s = Math.min(i.rows.length - 1, s + 1), this._abrirForm(t, i.rows[s], !1);
  }
  /**
   * Salva o formulario aberto da aba. Valida obrigatorios + `tab.validate`.
   * @returns {Promise<boolean>} true se salvou
   */
  save(t) {
    const e = this._aba(t), i = e ? this._st(e.id) : null;
    if (!e || !i || i.mode !== "form" || !i.formRow || !this._editavel(e))
      return Promise.resolve(!1);
    i.fields && Object.assign(i.formRow, this._valoresForm(i));
    const s = Ve(Nt(this._campos(e)), i.formRow);
    if (s.length)
      return this._erro(this.texts.requiredFields.replace("{fields}", s.map((r) => r.label).join(", "))), Promise.resolve(!1);
    const o = this._ctx(e, { isNew: i.isNew }), n = typeof e.validate == "function" ? e.validate(i.formRow, o) : null;
    return n ? (this._erro(String(n)), Promise.resolve(!1)) : i.salvando ? Promise.resolve(!1) : (i.salvando = !0, k(e.save, i.formRow, o).then((r) => {
      i.salvando = !1;
      const l = r && typeof r == "object" ? this._chave(e, r) : this._chave(e, i.formRow);
      return i.mode = "grid", i.isNew = !1, i.formRow = null, i.selectedKey = l, this._sucesso(e.savedText || this.texts.saved), this._carregar(e).then(() => !0);
    }, (r) => (i.salvando = !1, this._erro(w(r, this.texts.saveError)), !1)));
  }
  _valoresForm(t) {
    const e = t.fields.getValues(), i = {};
    return Object.keys(e).forEach((s) => {
      (s in t.formRow || e[s] !== "") && (i[s] = e[s]);
    }), i;
  }
  _excluir(t) {
    const e = this._st(t.id);
    if (typeof t.remove != "function")
      return Promise.resolve(!1);
    let i;
    if (e.mode === "form" ? i = e.isNew ? [] : [e.formRow] : e.selectedKeys.length ? i = e.rows.filter((o) => e.selectedKeys.includes(this._chave(t, o))) : i = e.rows.filter((o) => this._chave(t, o) === e.selectedKey), !i.length)
      return Promise.resolve(!1);
    const s = this.texts;
    return this._confirmar({
      title: s.deleteTitle,
      type: "danger",
      confirmText: s.deleteConfirm,
      message: i.length > 1 ? s.deleteManyMessage.replace("{count}", i.length) : s.deleteMessage
    }).then((o) => o ? k(t.remove, i, this._ctx(t)).then(() => (e.mode = "grid", e.isNew = !1, e.formRow = null, e.selectedKey = null, e.selectedKeys = [], this._sucesso(s.deleted), this._carregar(t).then(() => !0)), (n) => (this._erro(w(n, s.deleteError)), !1)) : !1);
  }
  /* ------------------------------------------------------------------ fim */
  _soltar() {
    this._container && this._onClick && this._container.removeEventListener("click", this._onClick), this._container = null, this._onClick = null;
  }
  destroy() {
    this._estado.forEach((t) => {
      t.controller && t.controller.abort(), t.token = -1, this._descartarCorpo(t);
    }), this._estado.clear(), this._container && (this._container.innerHTML = ""), this._soltar(), this._searchModal && (this._searchModal.destroy(), this._searchModal = null), this._confirm && (this._confirm.destroy(), this._confirm = null);
  }
}
ze.DEFAULT_TEXTS = Ke;
const Ue = Object.freeze({
  filters: "Filtros",
  newRecord: "Novo registro",
  openRecord: "Abrir registro selecionado",
  backToList: "Voltar para a listagem",
  saved: "Registro salvo com sucesso.",
  deleted: "Registro excluído.",
  deletedMany: "{count} registros excluídos.",
  saveError: "Não foi possível salvar.",
  deleteError: "Não foi possível excluir.",
  loadError: "Não foi possível carregar os registros.",
  openError: "Não foi possível abrir o registro.",
  requiredFields: "Preencha os campos obrigatórios: {fields}.",
  deleteTitle: "Excluir registro",
  deleteMessage: "Deseja excluir o registro selecionado?",
  deleteManyMessage: "Deseja excluir os {count} registros selecionados?",
  deleteConfirm: "Excluir",
  configureGrid: "Configurar grade",
  configureForm: "Configurar formulário",
  configureTabs: "Configurar abas",
  configure: "Configurar",
  formEditorTitle: "Configuração do formulário",
  tabsEditorTitle: "Configuração das abas",
  defaultTab: "Dados",
  empty: "Nenhum registro",
  loading: "Carregando…",
  errorTitle: "Erro",
  successTitle: "Sucesso"
});
function Lt(a) {
  return !(a === !1 || a === "N" || a === "false" || a === 0);
}
function us(a) {
  return Object.keys(a || {}).filter((t) => !/Description$/.test(t)).filter((t) => a[t] != null && String(a[t]).trim() !== "").length;
}
class ps {
  /** @param {Object=} options */
  constructor(t) {
    this.options = t || {}, this._root = null, this._mode = "list", this._rows = [], this._total = 0, this._page = 1, this._pageSize = this.options.pageSize || 20, this._filters = { ...this.options.initialFilters || {} }, this._filtersOpen = !!this.options.filtersOpen, this._selectedKey = null, this._selectedKeys = [], this._record = null, this._isNew = !1, this._gridConfig = null, this._layout = null, this._linkedConfig = null, this._listToken = 0, this._listStatus = "idle", this._listError = null, this._configLoaded = null, this._listDirty = !1, this._headerHandle = null, this._store = null, this._openToken = 0, this._abasToken = 0;
  }
  get texts() {
    return { ...Ue, ...this.options.texts || {} };
  }
  /** Store em uso (o do host ou o localStorage padrao). */
  get store() {
    return this.options.store ? this.options.store : (this._store || (this._store = ns(this.options.storageKey || "crud-screen")), this._store);
  }
  /** Instancia do LinkedTabs (ou null sem `linkedTabs`). */
  get linkedTabs() {
    return this._linked || null;
  }
  _key(t) {
    const e = this.options.getRowKey, i = typeof e == "function" ? e(t) : t ? t.id : null;
    return i == null ? null : String(i);
  }
  _erro(t) {
    typeof this.options.onError == "function" ? this.options.onError(t) : ut.error(this.texts.errorTitle, t);
  }
  _sucesso(t) {
    typeof this.options.onSuccess == "function" ? this.options.onSuccess(t) : ut.success(this.texts.successTitle, t);
  }
  _modal() {
    return this.options.searchModal ? this.options.searchModal : (this._searchModal || (this._searchModal = new jt()), this._searchModal);
  }
  _confirmDialog() {
    return this.options.confirmDialog ? this.options.confirmDialog : (this._confirm || (this._confirm = new Te()), this._confirm);
  }
  _temFormulario() {
    const t = this.options;
    return !!(t.loadSchema || t.schema || t.layout || t.renderHeader || t.linkedTabs || t.saveRecord);
  }
  _ctx(t) {
    return { screen: this, record: this._record, isNew: this._isNew, mode: this._mode, filters: this._filters, ...t || {} };
  }
  /* --------------------------------------------------------------- montagem */
  /** @param {HTMLElement} el */
  mount(t) {
    if (!t)
      return;
    this._container !== t && (this._container = t, t.innerHTML = this._htmlEsqueleto(), this._root = t.firstChild, this._toolbar = new Oe({}), this._grid = new Kt({}), this._pagination = new ri({}), this.options.filters && this.options.filters.length && (this._filterPanel = new Me({
      sections: this.options.filters,
      initialValues: this._filters,
      searchModal: this._modal(),
      texts: this.options.filterTexts,
      onApply: (i) => this.applyFilters(i)
    })), this.options.linkedTabs && (this._linked = new ze({}))), this._root.querySelector('[data-slot="title"]').textContent = this.options.title || "";
    const e = this._root.querySelector('[data-slot="subtitle"]');
    e.textContent = this.options.subtitle || "", e.hidden = !this.options.subtitle, this._filterPanel && this._filterPanel.mount(this._slot("filters")), this._aplicarModo(), this._renderToolbar(), this._configLoaded ? (this._renderToolbar(), this._mode === "list" ? this._renderLista() : this._renderFormulario()) : this._configLoaded = this._carregarConfig().then(() => this.reload());
  }
  _htmlEsqueleto() {
    return '<div class="dk-crud-screen" data-mode="list"><aside class="dk-crud-screen-filters" data-slot="filters"></aside><div class="dk-crud-screen-main"><header class="dk-crud-screen-header"><div class="dk-crud-screen-titles"><h1 class="dk-crud-screen-title" data-slot="title"></h1><p class="dk-crud-screen-subtitle" data-slot="subtitle"></p></div></header><div class="dk-crud-screen-card"><div class="dk-crud-screen-toolbar" data-slot="toolbar"></div><div class="dk-crud-screen-list" data-slot="list"></div><div class="dk-crud-screen-form" data-slot="form" hidden><div class="dk-crud-screen-record-header" data-slot="record-header"></div><div class="dk-crud-screen-panel" data-slot="panel"></div><div class="dk-crud-screen-linked" data-slot="linked"></div></div></div><div class="dk-crud-screen-pagination" data-slot="pagination"></div></div></div>';
  }
  _slot(t) {
    return this._root ? this._root.querySelector('[data-slot="' + t + '"]') : null;
  }
  _aplicarModo() {
    if (!this._root)
      return;
    const t = this._mode === "list";
    this._root.setAttribute("data-mode", this._mode), this._root.classList.toggle("dk-crud-screen--filters-open", !!this._filterPanel && this._filtersOpen), this._slot("filters").hidden = !this._filterPanel || !this._filtersOpen, this._slot("list").hidden = !t, this._slot("pagination").hidden = !t, this._slot("form").hidden = t;
  }
  _carregarConfig() {
    const t = this.store, e = (i) => k(() => t.get(i)).catch(() => null);
    return e("grid").then((i) => (this._gridConfig = i, e("form"))).then((i) => (this._formSaved = i, e("linkedTabs"))).then((i) => {
      this._linkedConfig = i;
    });
  }
  /* --------------------------------------------------------------- listagem */
  /** Colunas da grade com a configuracao salva aplicada. */
  getColumns() {
    const t = (this.options.columns || []).map((o, n) => ({ ...o, order: o.order != null ? o.order : n + 1 })), e = this._gridConfig && Array.isArray(this._gridConfig.columns) ? this._gridConfig.columns : null;
    if (!e)
      return t;
    const i = new Map(e.map((o) => [String(o.field), o])), s = e.length + 1;
    return t.map((o, n) => {
      const r = i.get(String(o.field));
      return r ? { ...o, order: r.order, visible: r.visible !== !1 } : { ...o, order: s + n, visible: !1 };
    });
  }
  /**
   * Recarrega a listagem (mantem pagina e filtros). Em modo cadastro marca a
   * lista para recarregar na volta.
   * @returns {Promise<void>}
   */
  reload() {
    if (this._mode !== "list")
      return this._listDirty = !0, Promise.resolve();
    if (typeof this.options.loadList != "function")
      return this._rows = this.options.rows || [], this._total = this._rows.length, this._listStatus = "loaded", this._renderToolbar(), this._renderLista(), Promise.resolve();
    const t = ++this._listToken;
    this._listCtrl && this._listCtrl.abort();
    const e = typeof AbortController < "u" ? new AbortController() : null;
    return this._listCtrl = e, this._listStatus = "loading", this._renderLista(), k(this.options.loadList, {
      page: this._page,
      pageSize: this._pageSize,
      filters: { ...this._filters },
      signal: e ? e.signal : void 0
    }).then((i) => {
      if (t !== this._listToken)
        return;
      const s = Array.isArray(i) ? i : i && i.rows || [];
      this._rows = s, this._total = i && !Array.isArray(i) && i.total != null ? Number(i.total) : s.length, this._listStatus = "loaded", this._listError = null, this._listDirty = !1, this._selectedKey != null && !s.some((o) => this._key(o) === this._selectedKey) && (this._selectedKey = null), this._selectedKeys = this._selectedKeys.filter((o) => s.some((n) => this._key(n) === o)), this._renderToolbar(), this._renderLista();
    }, (i) => {
      t === this._listToken && (this._listStatus = "error", this._listError = w(i, this.texts.loadError), this._renderLista(), this._erro(this._listError));
    });
  }
  /** Aplica filtros (volta para a pagina 1) e recarrega. */
  applyFilters(t) {
    return this._filters = { ...t || {} }, this._page = 1, typeof this.options.onFiltersApply == "function" && this.options.onFiltersApply(this._filters), this._renderToolbar(), this.reload();
  }
  /** Filtros aplicados. */
  getFilters() {
    return { ...this._filters };
  }
  /** Abre/fecha a lateral de filtros. */
  toggleFilters(t) {
    this._filtersOpen = t == null ? !this._filtersOpen : !!t, this._aplicarModo(), this._renderToolbar();
  }
  _renderLista() {
    const t = this._slot("list");
    if (!t || this._mode !== "list")
      return;
    const e = this.texts;
    this._grid.options = {
      emptyText: this._listStatus === "loading" ? e.loading : this.options.emptyText || e.empty,
      ...this.options.gridOptions || {},
      columns: this.getColumns(),
      rows: this._listStatus === "loaded" ? this._rows : [],
      storageKey: this.options.storageKey ? this.options.storageKey + "-list" : void 0,
      getRowKey: (i) => this._key(i),
      selectedRowKey: this._selectedKey,
      multiSelect: !!this.options.multiSelect,
      selectedRowKeys: this._selectedKeys,
      reorderableColumns: !0,
      onColumnReorder: (i) => this._reordenarColunas(i),
      onSelectionChange: (i) => {
        this._selectedKeys = (i || []).map(String), this._renderToolbar();
      },
      onRowSelect: (i) => {
        this._selectedKey = i ? this._key(i) : null, this._renderToolbar(), typeof this.options.onRowSelect == "function" && this.options.onRowSelect(i, this._ctx());
      },
      onRowOpen: (i) => {
        this._temFormulario() && this.openRecord(i);
      }
    }, this._grid.mount(t), this._pagination.options = {
      page: this._page,
      pageSize: this._pageSize,
      total: this._total,
      pageSizes: this.options.pageSizes,
      onPageChange: ({ page: i, pageSize: s }) => {
        this._page = i, this._pageSize = s, this.reload();
      }
    }, this._pagination.mount(this._slot("pagination"));
  }
  _reordenarColunas(t) {
    const e = this.getColumns(), i = new Set(t.map(String));
    let s = t.length;
    const o = e.map((n) => ({
      field: n.field,
      visible: i.has(String(n.field)),
      order: i.has(String(n.field)) ? t.map(String).indexOf(String(n.field)) + 1 : ++s
    }));
    this._gridConfig = { ...this._gridConfig || {}, columns: o }, k(() => this.store.set("grid", this._gridConfig)).catch(() => {
    }), this._renderLista();
  }
  /* --------------------------------------------------------------- toolbar */
  _indiceAtual() {
    if (this._isNew)
      return this._rows.length;
    const t = this._mode === "form" && this._record ? this._key(this._record) : this._selectedKey, e = this._rows.findIndex((i) => this._key(i) === t);
    return e < 0 ? 0 : e;
  }
  _renderToolbar() {
    const t = this._slot("toolbar");
    if (!t)
      return;
    const e = this.options, i = this.texts, s = this._mode === "form", o = [];
    this._filterPanel && o.push({
      icon: "list-filter",
      title: i.filters,
      position: "start",
      active: this._filtersOpen,
      badge: us(this._filters),
      onClick: () => this.toggleFilters()
    });
    const n = typeof e.extraButtons == "function" ? e.extraButtons(this._ctx()) : e.extraButtons || [], r = e.configureForm !== !1 && !!(e.loadSchema || e.schema || e.layout), l = this._configAbasNaFaixa() && !(this._isNew && !(e.linkedTabs && e.linkedTabs.showOnNew));
    this._toolbar.options = {
      hasForm: this._temFormulario(),
      formMode: s,
      hasRecord: s ? !!this._record && !this._isNew : this._selectedKey != null || this._selectedKeys.length > 0,
      total: this._rows.length,
      currentIndex: this._indiceAtual(),
      hideAdd: typeof e.saveRecord != "function" || e.allowAdd === !1,
      hideDelete: typeof e.deleteRecords != "function",
      hideConfig: s ? !(r || l) : e.configureGrid === !1,
      menuOpen: !!this._menuOpen,
      menuItems: typeof e.menuItems == "function" ? e.menuItems(this._ctx()) : e.menuItems || [],
      hideMenu: !e.menuItems,
      hideSave: typeof e.saveRecord != "function",
      onMenuItemClick: (d) => {
        this._menuOpen = !1, this._renderToolbar(), typeof e.onMenuItemClick == "function" && e.onMenuItemClick(d, this._ctx());
      },
      icons: { toForm: "list", toGrid: "arrow-left", ...e.toolbarIcons || {} },
      labels: {
        config: s ? r && l ? i.configure : r ? i.configureForm : i.configureTabs : i.configureGrid,
        toForm: i.openRecord,
        toGrid: i.backToList,
        ...e.toolbarLabels || {}
      },
      extraButtons: o.concat(n),
      actions: {
        toggleMode: () => s ? this.backToList() : this._abrirSelecionado(),
        add: () => this.newRecord(),
        first: () => this._navegar("first"),
        previous: () => this._navegar("previous"),
        next: () => this._navegar("next"),
        last: () => this._navegar("last"),
        duplicate: () => this._duplicar(),
        save: () => this.save(),
        delete: () => this.deleteSelected(),
        refresh: () => s ? this._recarregarRegistro() : this.reload(),
        config: () => {
          s ? r && l ? this._alternarMenuConfig() : r ? this.openFormConfig() : this.openLinkedTabsConfig() : this.openGridConfig();
        },
        toggleMenu: () => {
          this._menuOpen = !this._menuOpen, this._renderToolbar();
        }
      }
    }, this._toolbar.mount(t);
  }
  /** Engrenagem das abas de vinculo na faixa principal (padrao) em vez de dentro das abas. */
  _configAbasNaFaixa() {
    const t = this.options.linkedTabs;
    return !!t && t.configure !== !1 && t.configureIn !== "tabs";
  }
  /** Menu da engrenagem do cadastro quando ha formulario E abas configuraveis. */
  _alternarMenuConfig(t) {
    const e = this._slot("toolbar"), i = e ? e.querySelector(".dk-crud-screen-config-menu") : null, s = t == null ? !i : !!t;
    if (i && i.remove(), this._fecharMenuConfig && (document.removeEventListener("click", this._fecharMenuConfig, !0), this._fecharMenuConfig = null), !s || !e)
      return;
    const o = this.texts, n = document.createElement("div");
    n.className = "dk-toolbar-menu dk-crud-screen-config-menu", n.setAttribute("role", "menu"), n.innerHTML = '<button type="button" class="dk-toolbar-menu-item" role="menuitem" data-config="form">' + u(o.configureForm) + '</button><button type="button" class="dk-toolbar-menu-item" role="menuitem" data-config="tabs">' + u(o.configureTabs) + "</button>", n.addEventListener("click", (r) => {
      const l = r.target.closest("[data-config]");
      l && (this._alternarMenuConfig(!1), l.getAttribute("data-config") === "form" ? this.openFormConfig() : this.openLinkedTabsConfig());
    }), e.appendChild(n), this._fecharMenuConfig = (r) => {
      !n.contains(r.target) && !r.target.closest('[data-action="config"]') && this._alternarMenuConfig(!1);
    }, document.addEventListener("click", this._fecharMenuConfig, !0);
  }
  /* --------------------------------------------------------------- cadastro */
  _abrirSelecionado() {
    const t = this._rows.find((e) => this._key(e) === this._selectedKey) || this._rows[0];
    t ? this.openRecord(t) : typeof this.options.saveRecord == "function" && this.newRecord();
  }
  _garantirLayout() {
    if (this._layout)
      return Promise.resolve(this._layout);
    const t = this.options;
    return t.loadSchema || t.schema || t.layout ? (typeof t.loadSchema == "function" ? k(t.loadSchema, this._ctx()) : Promise.resolve(t.schema || null)).then((i) => {
      if (!i && t.layout) {
        const s = t.layout, o = Array.isArray(s) ? s : s.tabs, n = [];
        o.forEach((r) => (r.fields || []).forEach((l) => n.push({ ...l, tab: r.id }))), i = { tabs: o.map((r) => ({ id: r.id, title: r.title, icon: r.icon, order: r.order })), fields: n };
      }
      return this._schema = i, this._layout = it(i, this._formSaved, { defaultTabTitle: this.texts.defaultTab }), this._layout;
    }) : Promise.resolve(null);
  }
  /** Layout do formulario em uso (esquema + configuracao salva), ou null. */
  getLayout() {
    return this._layout;
  }
  /**
   * Abre um registro (linha da grade, ou objeto com a chave).
   * @returns {Promise<boolean>}
   */
  openRecord(t) {
    const e = this.options, i = typeof e.loadRecord == "function" ? k(e.loadRecord, t, this._ctx({ row: t })) : Promise.resolve({ ...t || {} }), s = ++this._openToken;
    return Promise.all([i, this._garantirLayout()]).then(([o]) => s !== this._openToken ? !1 : (this._record = o || { ...t || {} }, this._isNew = !1, this._selectedKey = this._key(this._record) != null ? this._key(this._record) : this._key(t), this._entrarFormulario(), typeof e.onRecordOpen == "function" && e.onRecordOpen(this._record, this._ctx()), !0), (o) => (this._erro(w(o, this.texts.openError)), !1));
  }
  /** Abre o formulario em branco (valores de `newRecord()`). */
  newRecord() {
    const t = this.options;
    return Promise.all([
      typeof t.newRecord == "function" ? k(t.newRecord, this._ctx()) : Promise.resolve({}),
      this._garantirLayout()
    ]).then(([e]) => (this._record = { ...e || {} }, this._isNew = !0, this._entrarFormulario(), !0), (e) => (this._erro(w(e, this.texts.openError)), !1));
  }
  _duplicar() {
    if (!this._record)
      return;
    const t = { ...this._record };
    (this.options.keyFields || ["id"]).forEach((e) => delete t[e]), this._record = t, this._isNew = !0, this._entrarFormulario();
  }
  _navegar(t) {
    if (!this._rows.length)
      return;
    let e = this._indiceAtual();
    t === "first" ? e = 0 : t === "last" ? e = this._rows.length - 1 : t === "previous" ? e = Math.max(0, e - 1) : e = Math.min(this._rows.length - 1, e + 1), this.openRecord(this._rows[e]);
  }
  _recarregarRegistro() {
    return this._isNew || !this._record ? Promise.resolve() : this.openRecord(this._record);
  }
  _entrarFormulario() {
    const t = this._mode;
    this._mode = "form", this._menuOpen = !1, this._aplicarModo(), this._renderToolbar(), this._renderFormulario(!0), t !== "form" && typeof this.options.onModeChange == "function" && this.options.onModeChange("form", this._ctx());
  }
  /** Volta para a listagem (recarrega se algo mudou). */
  backToList() {
    const t = this._mode;
    return this._mode = "list", this._record = null, this._isNew = !1, this._menuOpen = !1, this._descartarCabecalho(), this._aplicarModo(), this._renderToolbar(), t !== "list" && typeof this.options.onModeChange == "function" && this.options.onModeChange("list", this._ctx()), this._listDirty || this._listStatus !== "loaded" ? this.reload() : (this._renderLista(), Promise.resolve());
  }
  /** 'list' | 'form' */
  getMode() {
    return this._mode;
  }
  /** Registro aberto (o objeto mutado pelo formulario) ou null. */
  getRecord() {
    return this._record;
  }
  /** true se o registro aberto ainda nao foi salvo. */
  isNewRecord() {
    return this._isNew;
  }
  _descartarCabecalho() {
    this._headerHandle && typeof this._headerHandle.destroy == "function" && this._headerHandle.destroy(), this._headerHandle = null;
  }
  _renderFormulario(t) {
    if (this._mode !== "form" || !this._root)
      return;
    const e = this.options, i = this._slot("record-header");
    typeof e.renderHeader == "function" ? (t && (this._descartarCabecalho(), i.innerHTML = "", this._headerHandle = e.renderHeader(i, this._ctx()) || null), i.hidden = !1) : typeof e.recordTitle == "function" ? (i.innerHTML = '<h2 class="dk-crud-screen-record-title">' + u(e.recordTitle(this._record, this._ctx()) || (this._isNew ? this.texts.newRecord : "")) + "</h2>", i.hidden = !1) : (i.innerHTML = "", i.hidden = !0), this._renderPainel(), this._renderAbas(t);
  }
  _renderPainel() {
    const t = this._slot("panel");
    if (!this._layout) {
      t.hidden = !0, this._panel && (this._panel.destroy(), this._panel = null);
      return;
    }
    t.hidden = !1;
    const e = this.options, i = e.lookups || {}, s = [];
    this._layout.tabs.forEach((l) => (l.fields || []).forEach((d) => s.push(d)));
    const o = s.filter((l) => String(l.type || "").toLowerCase() === "lookup" && (typeof l.search == "function" || i[l.field] && typeof i[l.field].search == "function")).map((l) => l.field), n = {};
    s.forEach((l) => {
      n[l.field] = vt(l, i);
    });
    const r = {
      layout: this._layout,
      mode: e.formMode || "sections",
      collapsible: e.collapsible,
      data: this._record,
      lookupFields: o,
      descriptionField: n,
      idPrefix: "dk-crud-" + (e.storageKey || "f") + "-",
      texts: e.formTexts,
      onFieldChange: (l, d) => {
        typeof e.onFieldChange == "function" && e.onFieldChange(l, d, this._ctx()) === !0 && this._renderPainel();
      },
      onLookupOpen: (l) => {
        const d = s.find((p) => p.field === l), c = d && typeof d.search == "function" ? d : i[l];
        c && (this._lerPainel(), je(this._modal(), d, c, this._record, this._ctx({ field: l }), () => {
          typeof e.onFieldChange == "function" && e.onFieldChange(l, this._record[l], this._ctx()), this._renderPainel();
        }, (p) => this._erro(p)));
      }
    };
    this._panel ? this._panel.options = r : this._panel = new Be(r), this._panel.mount(t);
  }
  _lerPainel() {
    if (this._panel && this._record) {
      const t = this._panel.getValues();
      Object.keys(t).forEach((e) => {
        this._record[e] = t[e];
      });
    }
  }
  /** Valores do formulario agora (registro + o que esta digitado). */
  getValues() {
    return this._lerPainel(), { ...this._record || {} };
  }
  /* ------------------------------------------------------------ abas de vinculo */
  _abasBase() {
    const e = (this.options.linkedTabs || {}).tabs || [], i = this._abasDinamicas || [];
    return e.concat(i.filter((s) => !e.some((o) => String(o.id) === String(s.id))));
  }
  /** Abas de vinculo com a configuracao salva (titulo, icone, ordem, visivel, campos). */
  getLinkedTabs(t) {
    const e = this._linkedConfig && Array.isArray(this._linkedConfig.tabs) ? this._linkedConfig.tabs : [], i = new Map(e.map((r) => [String(r.id), r])), s = e.length, n = this._abasBase().map((r, l) => {
      const d = i.get(String(r.id)), c = { ...r };
      if (d ? (["title", "icon", "order"].forEach((p) => {
        d[p] != null && d[p] !== "" && (c[p] = d[p]);
      }), c.visible = d.visible !== !1 && Lt(r.visible)) : c.order == null && (c.order = s + l + 1), Array.isArray(r.fields) && r.fields.length && typeof r.render != "function") {
        const p = it({ fields: r.fields }, d && d.fields ? [{ id: "x", fields: d.fields }] : null);
        c.fields = p.tabs[0].fields;
      }
      return c;
    }).map((r, l) => ({ t: r, i: l })).sort((r, l) => {
      const d = r.t.order == null ? 1 / 0 : Number(r.t.order), c = l.t.order == null ? 1 / 0 : Number(l.t.order);
      return d !== c ? d - c : r.i - l.i;
    }).map((r) => r.t);
    return t ? n : n.filter((r) => Lt(r.visible));
  }
  _renderAbas(t) {
    const e = this.options.linkedTabs, i = this._slot("linked");
    if (!e || !this._linked) {
      i.hidden = !0;
      return;
    }
    if (this._isNew && !e.showOnNew) {
      i.hidden = !0;
      return;
    }
    i.hidden = !1;
    const s = () => {
      const o = this._linked, n = this._record;
      o.options = {
        display: e.display || "tabs",
        lookups: { ...this.options.lookups || {}, ...e.lookups || {} },
        searchModal: this._modal(),
        confirmDialog: this._confirmDialog(),
        getRowKey: e.getRowKey,
        gridOptions: e.gridOptions,
        booleanValues: e.booleanValues,
        readOnly: e.readOnly,
        texts: { configure: this.texts.configureTabs, ...e.texts || {} },
        onError: (r) => this._erro(r),
        onSuccess: (r) => this._sucesso(r),
        // a engrenagem das abas fica na faixa principal do cadastro (padrao); 'tabs' devolve para dentro das abas
        onConfigure: e.configure !== !1 && e.configureIn === "tabs" ? () => this.openLinkedTabsConfig() : void 0,
        onTabChange: e.onTabChange,
        onCountChange: e.onCountChange,
        onRowOpen: e.onRowOpen,
        tabs: this.getLinkedTabs(),
        context: n
      }, t && o.setContext(n), o.mount(i);
    };
    if (typeof e.loadTabs == "function" && (t || !this._abasDinamicas)) {
      const o = ++this._abasToken;
      return k(e.loadTabs, this._ctx()).then((n) => {
        o === this._abasToken && (this._abasDinamicas = Array.isArray(n) ? n : [], s());
      }, (n) => {
        this._abasDinamicas = [], this._erro(w(n, this.texts.loadError)), s();
      });
    }
    return s(), Promise.resolve();
  }
  /* --------------------------------------------------------------- salvar/excluir */
  /**
   * Salva o registro aberto: le o formulario, valida obrigatorios e
   * `validate`, chama `saveRecord`. O retorno do host (objeto) vira o
   * registro aberto.
   * @returns {Promise<boolean>}
   */
  save() {
    const t = this.options;
    if (this._mode !== "form" || !this._record || typeof t.saveRecord != "function" || this._salvando)
      return Promise.resolve(!1);
    this._lerPainel();
    const e = this._layout ? Object.values(Ft(this._layout).fields) : [], i = Ve(e, this._record);
    if (i.length)
      return this._erro(this.texts.requiredFields.replace("{fields}", i.map((n) => n.label).join(", "))), Promise.resolve(!1);
    const s = typeof t.validate == "function" ? t.validate(this._record, this._ctx()) : null;
    if (s)
      return this._erro(String(s)), Promise.resolve(!1);
    this._salvando = !0;
    const o = this._isNew;
    return k(t.saveRecord, this._record, this._ctx()).then((n) => (this._salvando = !1, n && typeof n == "object" && (this._record = n), this._isNew = !1, this._selectedKey = this._key(this._record), this._listDirty = !0, t.showSavedMessage !== !1 && this._sucesso(this.texts.saved), this._renderToolbar(), this._renderFormulario(o), !0), (n) => (this._salvando = !1, this._erro(w(n, this.texts.saveError)), !1));
  }
  /**
   * Exclui o registro aberto (cadastro) ou os selecionados (listagem), com
   * confirmacao.
   * @returns {Promise<boolean>}
   */
  deleteSelected() {
    const t = this.options;
    if (typeof t.deleteRecords != "function")
      return Promise.resolve(!1);
    let e;
    if (this._mode === "form" ? e = this._isNew || !this._record ? [] : [this._record] : this._selectedKeys.length ? e = this._rows.filter((s) => this._selectedKeys.includes(this._key(s))) : e = this._rows.filter((s) => this._key(s) === this._selectedKey), !e.length)
      return Promise.resolve(!1);
    const i = this.texts;
    return this._confirmDialog().open({
      title: i.deleteTitle,
      type: "danger",
      confirmText: i.deleteConfirm,
      message: e.length > 1 ? i.deleteManyMessage.replace("{count}", e.length) : i.deleteMessage
    }).then((s) => s ? k(t.deleteRecords, e, this._ctx()).then(() => (this._sucesso(e.length > 1 ? i.deletedMany.replace("{count}", e.length) : i.deleted), this._selectedKey = null, this._selectedKeys = [], this._listDirty = !0, (this._mode === "form" ? this.backToList() : this.reload()).then(() => !0)), (o) => (this._erro(w(o, i.deleteError)), !1)) : !1);
  }
  /* --------------------------------------------------------------- configuracoes */
  /**
   * Abre o GridColumnConfig da listagem; salva no store ('grid').
   * "Mostrar apenas as colunas selecionadas para os demais usuarios" fica
   * habilitado com `allowGridSharing` (booleano ou funcao) ou quando o store
   * tem `canShare()` verdadeiro; marcado, grava tambem o padrao global
   * (`store.set('grid', cfg, {scope: 'global'})`).
   */
  openGridConfig() {
    this._gridCfg || (this._gridCfg = new Mi());
    const t = this.options, e = this.store, i = (t.columns || []).map((o, n) => ({
      field: o.field,
      label: o.label || o.field,
      order: o.order != null ? o.order : n + 1,
      visible: o.visible !== !1
    }));
    return (t.allowGridSharing != null ? k(() => typeof t.allowGridSharing == "function" ? t.allowGridSharing(this._ctx()) : t.allowGridSharing) : k(() => typeof e.canShare == "function" ? e.canShare() : !1)).catch(() => !1).then((o) => {
      this._gridCfg.open({
        title: this.texts.configureGrid,
        subtitle: t.title,
        allowSharing: !!o,
        load: (n) => n({
          columns: this.getColumns().map((r) => ({ field: r.field, label: r.label || r.field, order: r.order, visible: r.visible !== !1 })),
          defaultColumns: i,
          showOnlySelected: !!(this._gridConfig && this._gridConfig.showOnlySelected)
        }),
        save: (n, r, l) => {
          const d = { columns: n.columns, showOnlySelected: !!(o && n.showOnlySelected) };
          k(() => e.set("grid", d)).then(() => d.showOnlySelected ? k(() => e.set("grid", d, { scope: "global" })) : null).then(() => {
            this._gridConfig = d, r(), this._renderLista();
          }, (c) => l(w(c, this.texts.saveError)));
        },
        onError: (n) => this._erro(n)
      });
    });
  }
  /** Abre o FieldLayoutEditor do formulario; salva no store ('form'). */
  openFormConfig() {
    return this._garantirLayout().then((t) => {
      if (!t)
        return;
      this._formEditor || (this._formEditor = new le());
      const e = this.options, i = e.formEditor || {};
      this._formEditor.open({
        title: this.texts.formEditorTitle,
        subtitle: e.title,
        fieldScope: "shared",
        tabIcons: i.tabIcons,
        tabProperties: i.tabIcons ? ["icon"] : void 0,
        properties: i.properties,
        texts: i.texts,
        load: (s) => s(JSON.parse(JSON.stringify(it(
          this._schema,
          this._formSaved,
          { defaultTabTitle: this.texts.defaultTab }
        ).tabs, (o, n) => typeof n == "function" ? void 0 : n))),
        save: (s, o, n) => {
          const r = fe(s);
          (typeof i.save == "function" ? k(i.save, s.map ? s : s.tabs || [], this._ctx({ overrides: r })) : k(() => this.store.set("form", r))).then(() => {
            this._formSaved = r, this._layout = it(this._schema, r, { defaultTabTitle: this.texts.defaultTab }), o(), this._lerPainel(), this._renderPainel();
          }, (d) => n(w(d, this.texts.saveError)));
        },
        onError: (s) => this._erro(s)
      });
    });
  }
  /** Abre o FieldLayoutEditor das abas de vinculo; salva no store ('linkedTabs'). */
  openLinkedTabsConfig() {
    const t = this.options.linkedTabs;
    if (!t)
      return;
    this._tabsEditor || (this._tabsEditor = new le());
    const e = t.editor || {}, i = (o) => {
      const n = {};
      return Object.keys(o).forEach((r) => {
        typeof o[r] != "function" && r !== "fields" && r !== "columns" && (n[r] = o[r]);
      }), n;
    }, s = () => this.getLinkedTabs(!0).map((o) => ({
      ...i(o),
      id: String(o.id),
      title: o.title,
      icon: o.icon,
      visible: Lt(o.visible),
      removable: o.removable === !0,
      hasFields: typeof o.render != "function" && Array.isArray(o.fields) && o.fields.length > 0,
      fields: (o.fields || []).map((n) => {
        const r = {};
        return Object.keys(n).forEach((l) => {
          typeof n[l] != "function" && (r[l] = n[l]);
        }), r;
      })
    }));
    this._tabsEditor.open({
      title: this.texts.tabsEditorTitle,
      subtitle: this.options.title,
      fieldScope: "perTab",
      tabIcons: e.tabIcons || ["table", "file-text", "clock", "users", "wrench", "layers", "calendar", "clipboard-list", "alert-triangle", "banknote", "image", "grid"],
      allowRenameTab: e.allowRenameTab !== !1,
      allowRemoveTab: !!e.onRemoveTab,
      onCreateTab: e.onCreateTab ? (o, n, r) => {
        k(e.onCreateTab, o, this._ctx()).then((l) => {
          this._abasDinamicas = null, l && typeof l == "object" ? n({ ...l, id: String(l.id) }) : n();
        }, (l) => r(w(l, this.texts.saveError)));
      } : void 0,
      searchSources: e.searchSources,
      listSourceFields: e.listSourceFields,
      allowCreateWithoutSource: e.allowCreateWithoutSource,
      texts: e.texts,
      load: (o) => {
        if (typeof t.loadTabs == "function" && !this._abasDinamicas) {
          k(t.loadTabs, this._ctx()).then((n) => {
            this._abasDinamicas = Array.isArray(n) ? n : [], o(s());
          }, (n) => o(null, w(n, this.texts.loadError)));
          return;
        }
        o(s());
      },
      save: (o, n, r) => {
        const l = fe(o);
        (typeof e.save == "function" ? k(e.save, o.map ? o : o.tabs || [], this._ctx({ overrides: l })) : k(() => this.store.set("linkedTabs", l))).then(() => {
          this._linkedConfig = l, typeof e.save == "function" && typeof t.loadTabs == "function" && (this._abasDinamicas = null), n(), typeof e.onSave == "function" && e.onSave(l, this._ctx()), this._mode === "form" && this._renderAbas(!1);
        }, (c) => r(w(c, this.texts.saveError)));
      },
      onError: (o) => this._erro(o)
    });
  }
  /* --------------------------------------------------------------- fim */
  destroy() {
    this._listToken++, this._listCtrl && this._listCtrl.abort(), this._descartarCabecalho(), ["_grid", "_pagination", "_toolbar", "_filterPanel", "_panel", "_linked", "_gridCfg", "_formEditor", "_tabsEditor", "_searchModal", "_confirm"].forEach((t) => {
      this[t] && typeof this[t].destroy == "function" && this[t].destroy(), this[t] = null;
    }), this._container && (this._container.innerHTML = ""), this._container = null, this._root = null;
  }
}
ps.DEFAULT_TEXTS = Ue;
const fs = ["danger", "warning", "info", "success", "neutral"];
class Ws {
  /** @param {TreeOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._arvore = [], this._contexto = {}, this._expandidos = {}, this._expandidosFonte = void 0, this._focoId = null, this._listeners = [];
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._container !== t && (this._soltarListeners(), this._container = t, this._wireDelegacao(t)), t.setAttribute("role", "tree"), this.render(this._arvore, this._contexto));
  }
  /**
   * @param {TreeNode[]} roots raizes, com `children` ja montado
   * @param {TreeContext=} context
   */
  render(t, e) {
    this._arvore = t || [], this._contexto = e || {}, this._contexto.expanded !== this._expandidosFonte && (this._expandidosFonte = this._contexto.expanded, this._expandidos = Object.assign({}, this._contexto.expanded || {}));
    const i = this._container;
    if (!i)
      return;
    const s = typeof document < "u" && i.contains(document.activeElement);
    if (!this._arvore.length) {
      i.innerHTML = '<div class="dk-tree-empty">' + u(this.options.emptyText || "Nenhum nó cadastrado.") + "</div>";
      return;
    }
    const o = this._arvore.map((n) => this._htmlNo(n, 0)).join("");
    if (this._contexto.filterActive && !o.trim()) {
      i.innerHTML = '<div class="dk-tree-empty">' + u(this.options.emptyFilterText || "Nenhum item encontrado para a pesquisa.") + "</div>";
      return;
    }
    i.innerHTML = o, this._ajustarFoco(s);
  }
  /**
   * Foco itinerante: exatamente uma linha com tabindex=0 - a que tinha o
   * foco, senao a selecionada, senao a primeira.
   */
  _ajustarFoco(t) {
    const e = this._linhasVisiveis();
    if (!e.length)
      return;
    const i = (o) => o == null ? null : e.find((n) => n.getAttribute("data-node-id") === String(o)) || null, s = i(this._focoId) || i(this._contexto.selectedId) || e[0];
    this._focoId = s.getAttribute("data-node-id"), s.setAttribute("tabindex", "0"), t && s.focus();
  }
  /** @returns {HTMLElement[]} linhas desenhadas, na ordem visual */
  _linhasVisiveis() {
    return this._container ? Array.from(this._container.querySelectorAll(".dk-tree-row[data-node-id]")) : [];
  }
  _focar(t) {
    t && (this._linhasVisiveis().forEach((e) => e.setAttribute("tabindex", "-1")), t.setAttribute("tabindex", "0"), this._focoId = t.getAttribute("data-node-id"), t.focus());
  }
  /* ---------------------------------------------------------------- render */
  _htmlNo(t, e) {
    const i = this._contexto;
    if (i.visible && !i.visible[t.id])
      return "";
    let s = !!(t.children && t.children.length);
    s && i.visible && (s = t.children.some((x) => !!i.visible[x.id]));
    const o = i.filterActive ? !0 : this._expandidos[t.id] !== !1, n = i.selectedId != null && String(i.selectedId) === String(t.id), r = i.draggable !== !1, l = !t.leaf, d = h(t.id), c = this.getLabel(t), p = this.options.statusClass || {}, f = t.status != null ? p[t.status] : null, m = [
      "dk-tree-row",
      l ? "dk-tree-row--group" : "dk-tree-row--leaf",
      n ? "dk-tree-row--selected" : "",
      f ? "dk-tree-row--" + f : ""
    ].filter(Boolean).join(" "), b = s ? '<button type="button" class="dk-tree-chevron' + (o ? " dk-tree-chevron--open" : "") + '" data-toggle="' + d + '" data-dk-tooltip="' + (o ? "Recolher" : "Expandir") + '" aria-label="' + (o ? "Recolher" : "Expandir") + '" aria-expanded="' + o + '">' + g("chevron-right") + "</button>" : "";
    let y = '<div class="dk-tree-node"' + (r ? ' draggable="true" data-drag-id="' + d + '"' : "") + ">";
    return y += '<div class="' + m + '" data-node-id="' + d + '" style="--dk-tree-indent:' + e * 28 + 'px" role="treeitem" tabindex="-1" aria-level="' + (e + 1) + '" aria-selected="' + n + '"' + (s ? ' aria-expanded="' + o + '"' : "") + '><span class="dk-tree-chevron-area">' + b + "</span>" + this._htmlIcone(t) + '<span class="dk-tree-labels">' + (t.code != null && t.code !== "" ? '<span class="dk-tree-code">' + u(t.code) + "</span>" : "") + '<span class="dk-tree-label" data-dk-tooltip="' + h(c) + '">' + u(c) + "</span></span>" + this._htmlBadge(t) + "</div>", s && o && (y += '<div class="dk-tree-children" role="group">' + t.children.map((x) => this._htmlNo(x, e + 1)).join("") + "</div>"), y + "</div>";
  }
  _htmlIcone(t) {
    const e = this.options.getIcon;
    let i = typeof e == "function" ? e(t) : "";
    return !i && t.icon && (i = g(t.icon, { className: "dk-tree-icon" })), i || '<span class="dk-tree-icon dk-tree-icon--placeholder" aria-hidden="true"></span>';
  }
  _htmlBadge(t) {
    const e = t.badge;
    return !e || e.text == null || e.text === "" ? "" : '<span class="dk-tree-badge dk-tree-badge--' + (fs.indexOf(e.variant) >= 0 ? e.variant : "neutral") + '"' + (e.tooltip ? ' data-dk-tooltip="' + h(e.tooltip) + '"' : "") + ">" + u(e.text) + "</span>";
  }
  /**
   * Rotulo exibido. O `id` nunca aparece na UI.
   *
   * @param {TreeNode} n
   * @returns {string}
   */
  getLabel(t) {
    return t && t.label != null && t.label !== "" ? String(t.label) : this.options.untitledText || "(sem descrição)";
  }
  /* --------------------------------------------------------------- eventos */
  _on(t, e, i) {
    t.addEventListener(e, i), this._listeners.push({ el: t, tipo: e, fn: i });
  }
  /**
   * Um listener por tipo no container, que sobrevive ao innerHTML ser
   * refeito. Substitui os seis handlers inline por no da origem.
   */
  _wireDelegacao(t) {
    this._on(t, "click", (e) => {
      const i = e.target.closest("[data-toggle]");
      if (i) {
        e.stopPropagation(), this._alternarExpansao(i.getAttribute("data-toggle"));
        return;
      }
      const s = e.target.closest("[data-node-id]");
      s && (this._focoId = s.getAttribute("data-node-id"), this._selecionar(s.getAttribute("data-node-id")));
    }), this._on(t, "keydown", (e) => this._teclado(e)), this._on(t, "dragstart", (e) => {
      const i = e.target.closest("[data-drag-id]");
      i && (e.stopPropagation(), e.dataTransfer.setData("text/plain", i.getAttribute("data-drag-id")), e.dataTransfer.effectAllowed = "move", i.classList.add("dk-tree-node--dragging"));
    }), this._on(t, "dragend", (e) => {
      const i = e.target.closest("[data-drag-id]");
      i && i.classList.remove("dk-tree-node--dragging"), this.clearDragOver();
    }), this._on(t, "dragover", (e) => {
      const i = e.target.closest("[data-drag-id]");
      if (!i) {
        this._contexto.draggable !== !1 && this._arvore.length && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = "move"), this.clearDragOver(), t.classList.add("dk-tree--drop-root"));
        return;
      }
      if (!this._aceitaDropEm(i)) {
        e.stopPropagation(), this.clearDragOver();
        return;
      }
      e.preventDefault(), e.stopPropagation(), e.dataTransfer.dropEffect = "move", this.clearDragOver(), i.classList.add("dk-tree-node--drop-target");
    }), this._on(t, "dragleave", (e) => {
      const i = e.target.closest("[data-drag-id]");
      i && i.classList.remove("dk-tree-node--drop-target");
    }), this._on(t, "drop", (e) => {
      const i = e.target.closest("[data-drag-id]");
      if (!i && (this._contexto.draggable === !1 || !this._arvore.length))
        return;
      if (i && !this._aceitaDropEm(i)) {
        e.stopPropagation(), this.clearDragOver();
        return;
      }
      e.preventDefault(), e.stopPropagation(), this.clearDragOver();
      const s = e.dataTransfer.getData("text/plain"), o = i ? i.getAttribute("data-drag-id") : null;
      !s || String(s) === String(o) || typeof this.options.onNodeMove == "function" && this.options.onNodeMove({ sourceId: s, targetId: o });
    });
  }
  /** `dropOnLeaf: false` recusa folha como destino. */
  _aceitaDropEm(t) {
    if (this.options.dropOnLeaf !== !1)
      return !0;
    const e = this.findNode(t.getAttribute("data-drag-id"));
    return !(e && e.leaf);
  }
  /**
   * Posicao e altura de cada linha DESENHADA (nos recolhidos ou filtrados
   * ficam de fora), para alinhar outro componente as linhas da arvore (ex.:
   * as barras de um PlanningTimeline ao lado). `top` e relativo ao topo do
   * conteudo do container (ja somado o scrollTop), em px.
   *
   * O atributo `data-node-id` na `.dk-tree-row` e contrato estavel da lib:
   * quem precisar medir por fora pode usar
   * `container.querySelector('.dk-tree-row[data-node-id="7"]')`.
   *
   * @returns {Object<string, {top: number, height: number}>} id (texto) -> metricas
   */
  getRowMetrics() {
    const t = {};
    if (!this._container)
      return t;
    const e = this._container.getBoundingClientRect(), i = this._container.scrollTop || 0;
    return this._linhasVisiveis().forEach((s) => {
      const o = s.getBoundingClientRect();
      t[s.getAttribute("data-node-id")] = {
        top: o.top - e.top + i,
        height: o.height
      };
    }), t;
  }
  /** Remove o realce de alvo de qualquer nó. */
  clearDragOver() {
    this._container && (this._container.querySelectorAll(".dk-tree-node--drop-target").forEach((t) => t.classList.remove("dk-tree-node--drop-target")), this._container.classList.remove("dk-tree--drop-root"));
  }
  /* --------------------------------------------------------------- teclado */
  _teclado(t) {
    const e = t.target.closest(".dk-tree-row[data-node-id]");
    if (!e || t.target.closest("[data-toggle]") && (t.key === "Enter" || t.key === " "))
      return;
    const i = e.getAttribute("data-node-id"), s = this._linhasVisiveis(), o = s.indexOf(e), n = e.querySelector("[data-toggle]"), r = e.getAttribute("aria-expanded") === "true";
    let l = !0;
    switch (t.key) {
      case "ArrowDown":
        this._focar(s[o + 1]);
        break;
      case "ArrowUp":
        this._focar(s[o - 1]);
        break;
      case "Home":
        this._focar(s[0]);
        break;
      case "End":
        this._focar(s[s.length - 1]);
        break;
      case "ArrowRight":
        n && !r ? (this._focoId = i, this._alternarExpansao(i), this._focar(this._linhaPorId(i))) : n && r && this._focar(s[o + 1]);
        break;
      case "ArrowLeft":
        if (n && r && !this._contexto.filterActive)
          this._focoId = i, this._alternarExpansao(i), this._focar(this._linhaPorId(i));
        else {
          const d = e.parentElement && e.parentElement.parentElement, c = d && d.classList.contains("dk-tree-children") ? d.parentElement : null;
          this._focar(c ? c.querySelector(":scope > .dk-tree-row") : null);
        }
        break;
      case "Enter":
      case " ":
        this._focoId = i, this._selecionar(i);
        break;
      default:
        l = !1;
    }
    l && t.preventDefault();
  }
  _linhaPorId(t) {
    return this._linhasVisiveis().find((e) => e.getAttribute("data-node-id") === String(t)) || null;
  }
  _selecionar(t) {
    typeof this.options.onNodeSelect == "function" && this.options.onNodeSelect(t, this.findNode(t));
  }
  _alternarExpansao(t) {
    const e = this._expandidos[t] === !1;
    this._expandidos = Object.assign({}, this._expandidos, { [t]: e }), typeof this.options.onNodeToggle == "function" && this.options.onNodeToggle(t, e), this.render(this._arvore, this._contexto);
  }
  /**
   * Busca em largura na arvore montada. Compara o id por texto.
   * @param {string|number} id
   * @returns {TreeNode|null}
   */
  findNode(t) {
    let e = this._arvore.slice();
    for (; e.length; ) {
      const i = e.shift();
      if (String(i.id) === String(t))
        return i;
      e = e.concat(i.children || []);
    }
    return null;
  }
  _soltarListeners() {
    this._listeners.forEach(({ el: t, tipo: e, fn: i }) => t.removeEventListener(e, i)), this._listeners = [];
  }
  destroy() {
    this._soltarListeners(), this._container = null;
  }
}
function Ge(a) {
  a.sort((t, e) => (t.order || 0) - (e.order || 0)), a.forEach((t) => {
    t.children.length && Ge(t.children);
  });
}
const _s = ["code", "label"];
class gs {
  /**
   * Lista flat -> raizes com `children` preenchido e irmaos ordenados por
   * `order`. Um no cujo `parentId` nao exista na lista vira raiz.
   *
   * @param {Array<Object>} nodes
   * @returns {Array<Object>} raizes
   */
  buildTree(t) {
    const e = {};
    t.forEach((s) => {
      s.children = [], e[s.id] = s;
    });
    const i = [];
    return t.forEach((s) => {
      !P(s.parentId) && e[s.parentId] ? e[s.parentId].children.push(s) : i.push(s);
    }), Ge(i), i;
  }
  /**
   * Recalcula `depth` (profundidade, base 1) e `order` (posicao entre
   * irmaos, base 1) a partir da estrutura em memoria - quem manda nesses
   * campos e a arvore, nao o usuario digitando numero.
   *
   * @param {Array<Object>} roots
   */
  recalculateDepthAndOrder(t) {
    (function e(i, s) {
      i.forEach((o, n) => {
        o.depth = s, o.order = n + 1, o.children && o.children.length && e(o.children, s + 1);
      });
    })(t, 1);
  }
  /**
   * Compara por texto: o `Tree` devolve o id lido do DOM (sempre string),
   * enquanto o host costuma guardar o numero que veio do banco. Com `===`,
   * `3` e `'3'` seriam nos diferentes e o arrasto falharia em silencio.
   *
   * @param {Array<Object>} nodes lista flat
   * @param {*} id
   * @returns {Object|null}
   */
  findFlatNode(t, e) {
    if (P(e))
      return null;
    for (let i = 0; i < t.length; i++)
      if (st(t[i].id, e))
        return t[i];
    return null;
  }
  /**
   * Busca textual na arvore. Devolve `{id: true}` com os nos que casam
   * MAIS todos os ancestrais deles (senao o match ficaria escondido dentro
   * de um pai colapsado), ou `null` quando o termo esta vazio - `null`
   * significa "mostrar tudo", e nao "nada encontrado".
   *
   * @param {Array<Object>} nodes lista flat
   * @param {string} term
   * @param {{fields?: string[]}=} opts campos pesquisados (default: code, label)
   * @returns {Object<string, boolean>|null}
   */
  collectVisibleByFilter(t, e, i) {
    const s = (e || "").trim().toLowerCase();
    if (!s)
      return null;
    const o = i && i.fields || _s, n = {}, r = {};
    t.forEach((d) => {
      n[d.id] = P(d.parentId) ? null : d.parentId, o.some((p) => {
        const f = d[p];
        return f != null && String(f).toLowerCase().indexOf(s) >= 0;
      }) && (r[d.id] = !0);
    });
    const l = {};
    return Object.keys(r).forEach((d) => {
      let c = d;
      for (; !P(c) && !l[c]; )
        l[c] = !0, c = n[c];
    }), l;
  }
  /**
   * @param {Object} node
   * @param {Object} candidate
   * @returns {boolean} se `candidate` esta abaixo de `node` (via `children`)
   */
  isDescendant(t, e) {
    let i = (t.children || []).slice();
    for (; i.length; ) {
      const s = i.shift();
      if (st(s.id, e.id))
        return !0;
      i = i.concat(s.children || []);
    }
    return !1;
  }
  /**
   * Move um no para dentro de outro (ou para a raiz, com `targetId`
   * null). So muda `parentId` - quem chama reconstroi e renderiza depois.
   *
   * Devolve `{ok, message?}` em vez de lancar, para o helper nao precisar
   * saber como o host mostra erro ao usuario.
   *
   * @param {Array<Object>} nodes lista flat
   * @param {*} sourceId
   * @param {*} targetId null = soltar na raiz
   * @returns {{ok: boolean, message?: string}}
   */
  moveNode(t, e, i) {
    if (P(e) || st(e, i))
      return { ok: !1 };
    const s = this.findFlatNode(t, e);
    if (!s)
      return { ok: !1 };
    const o = P(i) ? null : this.findFlatNode(t, i);
    return o && (this.isDescendant(s, o) || this._ehAncestralPorPai(t, s, o)) ? { ok: !1, message: "Não é possível mover um nó para dentro dele mesmo." } : (s.parentId = o ? o.id : null, { ok: !0 });
  }
  /**
   * `isDescendant` depende de `children`, que so existe depois de
   * `buildTree`. Numa lista flat crua, subir pela cadeia de `parentId` a
   * partir do alvo e o que impede criar um ciclo.
   *
   * @param {Array<Object>} nodes
   * @param {Object} ancestral
   * @param {Object} no
   * @returns {boolean}
   */
  _ehAncestralPorPai(t, e, i) {
    const s = {};
    let o = i;
    for (; o && !P(o.parentId) && !s[String(o.id)]; ) {
      if (s[String(o.id)] = !0, st(o.parentId, e.id))
        return !0;
      o = this.findFlatNode(t, o.parentId);
    }
    return !1;
  }
}
function P(a) {
  return a == null || a === "";
}
function st(a, t) {
  return !P(a) && !P(t) && String(a) === String(t);
}
class Xs {
  /** @param {TreeDragDropOptions} options */
  constructor(t) {
    const e = t || {};
    this.options = e, this.structure = e.structure || new gs();
  }
  /**
   * Move `sourceId` para dentro de `targetId`.
   *
   * @param {string|number} sourceId
   * @param {string|number|null} targetId null solta na raiz
   * @returns {{ok: boolean, reason?: 'structure'|'target', messages?: string[]}}
   */
  moveNode(t, e) {
    const i = typeof this.options.getNodes == "function" ? this.options.getNodes() : [], s = this.structure.findFlatNode(i, t), o = s ? s.parentId : null, n = this.structure.moveNode(i, t, e == null || e === "" ? null : e);
    if (n.message && typeof this.options.onError == "function" && this.options.onError(n.message), !n.ok)
      return { ok: !1, reason: "structure", messages: n.message ? [n.message] : [] };
    if (typeof this.options.validateTarget == "function" && s) {
      const r = this.options.validateTarget(s, i) || {};
      if (!r.ok)
        return s.parentId = o, typeof this.options.onInvalidTarget == "function" && this.options.onInvalidTarget(r.messages || []), { ok: !1, reason: "target", messages: r.messages || [] };
    }
    return typeof this.options.onNodeMove == "function" && this.options.onNodeMove(), { ok: !0 };
  }
  /**
   * Conveniência: liga este controller a uma instância de Tree.
   *
   * @param {Object} tree instância de Tree
   * @returns {TreeDragDrop} ele mesmo, para encadear
   */
  connect(t) {
    return t && t.options && (t.options.onNodeMove = ({ sourceId: e, targetId: i }) => this.moveNode(e, i)), this;
  }
}
const ms = 45, bs = 44, vs = "minmax(84px, 1fr)";
function Ht(a) {
  const t = String(a).slice(0, 10).split("-").map(Number);
  return Date.UTC(t[0], t[1] - 1, t[2]);
}
function qt(a, t) {
  return Math.round((Ht(t) - Ht(a)) / 864e5);
}
function ys(a, t) {
  return new Date(Ht(a) + t * 864e5).toISOString().slice(0, 10);
}
class Ys {
  /** @param {PlanningTimelineOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._linhas = [], this._colunas = [], this._barras = [], this._contexto = {}, this._slots = {}, this._listeners = [];
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._container !== t && (this._soltarListeners(), this._container = t, this._wireDelegacao(t)), this.render(this._linhas, this._colunas, this._barras, this._contexto));
  }
  /**
   * @param {TimelineRow[]} rows na MESMA ordem da árvore ao lado
   * @param {TimelineColumn[]} columns
   * @param {TimelineBar[]} bars
   * @param {{selectedId?: string|number}=} context
   */
  render(t, e, i, s) {
    this._linhas = t || [], this._colunas = e || [], this._barras = i || [], this._contexto = s || {};
    const o = this._container;
    if (!o)
      return;
    if (!this._colunas.length) {
      o.innerHTML = "";
      return;
    }
    const { colStart: n, colSlots: r } = this._calcularSlots(), l = {};
    this._barras.forEach((f) => {
      (l[f.rowId] = l[f.rowId] || []).push(f);
    });
    const d = this._colunas.map((f, m) => new Array(r[m]).fill(vs).join(" ")).join(" "), c = [ms + "px"].concat(this._linhas.map((f) => (f.heightPx || bs) + "px")).join(" ");
    let p = this._colunas.map((f, m) => this._htmlCabecalho(f, m, n, r)).join("");
    this._linhas.forEach((f, m) => {
      const b = m + 2;
      p += this._colunas.map((y, x) => this._htmlCelula(f, y, x, b, n, r)).join(""), p += (l[f.id] || []).map((y) => this._htmlBarra(y, b, n, r)).join("");
    }), o.innerHTML = '<div class="dk-planning-timeline-grid" style="grid-template-columns:' + d + ";grid-template-rows:" + c + '">' + p + "</div>";
  }
  /**
   * Quantas trilhas cada dia precisa e onde cada uma começa.
   * @returns {{colStart: number[], colSlots: number[]}}
   */
  _calcularSlots() {
    const t = this._colunas.map(() => 1);
    this._slots = {};
    const e = {};
    this._barras.forEach((o) => {
      if (o.start !== o.end)
        return;
      const n = this._colunas.findIndex((l) => l.date === o.start);
      if (n === -1)
        return;
      const r = o.rowId + "|" + n;
      (e[r] = e[r] || []).push(o);
    }), Object.keys(e).forEach((o) => {
      const n = e[o];
      if (n.length < 2)
        return;
      const r = Number(o.split("|")[1]);
      t[r] = Math.max(t[r], n.length), n.sort((l, d) => String(l.id) < String(d.id) ? -1 : String(l.id) > String(d.id) ? 1 : 0), n.forEach((l, d) => {
        this._slots[l.id] = { slot: d, total: n.length };
      });
    });
    const i = [];
    let s = 0;
    return this._colunas.forEach((o, n) => {
      i[n] = s, s += t[n];
    }), { colStart: i, colSlots: t };
  }
  _htmlCabecalho(t, e, i, s) {
    return '<div class="' + ("dk-planning-timeline-header-col" + (t.weekend ? " dk-planning-timeline-weekend" : "") + (t.today ? " dk-planning-timeline-today" : "")) + '" style="grid-row:1;grid-column:' + (i[e] + 1) + " / " + (i[e] + 1 + s[e]) + '"><span class="dk-planning-timeline-header-day">' + u(t.topLabel || "") + '</span><span class="dk-planning-timeline-header-date">' + u(t.dayLabel || "") + "</span></div>";
  }
  _htmlCelula(t, e, i, s, o, n) {
    return '<div class="' + ("dk-planning-timeline-cell" + (e.weekend ? " dk-planning-timeline-weekend" : "") + (e.today ? " dk-planning-timeline-today" : "") + (t.highlighted ? " dk-planning-timeline-cell--highlighted" : "")) + '" style="grid-row:' + s + ";grid-column:" + (o[i] + 1) + " / " + (o[i] + 1 + n[i]) + '" data-row-id="' + h(t.id) + '" data-date="' + h(e.date) + '"></div>';
  }
  _htmlBarra(t, e, i, s) {
    const o = this._colunas;
    let n = -1, r = -1;
    if (o.forEach((L, q) => {
      n === -1 && qt(t.start, L.date) >= 0 && (n = q), qt(L.date, t.end) >= 0 && (r = q);
    }), n === -1 || r === -1 || r < n)
      return "";
    let l = i[n] + 1, d = i[r] + 1 + s[r];
    const c = this._slots[t.id];
    c && c.total >= 2 && (l = i[n] + 1 + c.slot, d = l + 1);
    const p = this._contexto.selectedId != null && String(this._contexto.selectedId) === String(t.id), f = t.draggable !== !1, m = t.label == null ? "" : String(t.label), b = t.variant === "outline" || t.variant === "muted" ? t.variant : "solid";
    let y = "grid-row:" + e + ";grid-column:" + l + " / " + d + ";--dk-planning-timeline-bar-color:" + h(t.color || "#64748b");
    return b !== "outline" && t.color && (y += ";background:" + h(t.color)), '<div class="' + ("dk-planning-timeline-bar" + (b !== "solid" ? " dk-planning-timeline-bar--" + b : "") + (p ? " dk-planning-timeline-bar--selected" : "")) + '" style="' + y + '" data-bar-id="' + h(t.id) + '" data-dk-tooltip="' + h(m) + '"' + (f ? ' draggable="true"' : "") + '><span class="dk-planning-timeline-bar-label">' + u(m) + "</span>" + (t.count ? '<span class="dk-planning-timeline-bar-count">' + u(t.count) + "</span>" : "") + (t.warning ? '<span class="dk-planning-timeline-bar-warning" data-dk-tooltip="' + h(this.options.warningTooltip || "Pendência") + '">' + g("alert-triangle") + "</span>" : "") + "</div>";
  }
  /* --------------------------------------------------------------- eventos */
  _on(t, e, i) {
    t.addEventListener(e, i), this._listeners.push({ el: t, tipo: e, fn: i });
  }
  _wireDelegacao(t) {
    this._on(t, "click", (e) => {
      const i = e.target.closest("[data-bar-id]");
      if (i) {
        e.stopPropagation(), typeof this.options.onBarSelect == "function" && this.options.onBarSelect(i.getAttribute("data-bar-id"));
        return;
      }
      const s = e.target.closest("[data-row-id]");
      s && typeof this.options.onCellClick == "function" && this.options.onCellClick(
        s.getAttribute("data-row-id"),
        s.getAttribute("data-date")
      );
    }), this._on(t, "dragstart", (e) => {
      const i = e.target.closest("[data-bar-id]");
      i && (e.stopPropagation(), e.dataTransfer.setData("text/plain", i.getAttribute("data-bar-id")), e.dataTransfer.effectAllowed = "move", i.classList.add("dk-planning-timeline-bar--dragging"));
    }), this._on(t, "dragend", (e) => {
      const i = e.target.closest("[data-bar-id]");
      i && i.classList.remove("dk-planning-timeline-bar--dragging"), this.clearDragOver();
    }), this._on(t, "dragover", (e) => {
      const i = e.target.closest("[data-row-id]");
      i && (e.preventDefault(), e.stopPropagation(), e.dataTransfer.dropEffect = "move", this.clearDragOver(), i.classList.add("dk-planning-timeline-cell--drop-target"));
    }), this._on(t, "dragleave", (e) => {
      const i = e.target.closest("[data-row-id]");
      i && i.classList.remove("dk-planning-timeline-cell--drop-target");
    }), this._on(t, "drop", (e) => {
      const i = e.target.closest("[data-row-id]");
      if (!i)
        return;
      e.preventDefault(), e.stopPropagation(), this.clearDragOver();
      const s = e.dataTransfer.getData("text/plain");
      !s || typeof this.options.onBarMove != "function" || this.options.onBarMove({
        barId: s,
        rowId: i.getAttribute("data-row-id"),
        date: i.getAttribute("data-date")
      });
    });
  }
  clearDragOver() {
    this._container && this._container.querySelectorAll(".dk-planning-timeline-cell--drop-target").forEach((t) => t.classList.remove("dk-planning-timeline-cell--drop-target"));
  }
  _soltarListeners() {
    this._listeners.forEach(({ el: t, tipo: e, fn: i }) => t.removeEventListener(e, i)), this._listeners = [];
  }
  destroy() {
    this._soltarListeners(), this._container = null;
  }
}
class $s {
  /** @param {PlanningTimelineDragDropOptions} options */
  constructor(t) {
    this.options = t || {};
  }
  /**
   * @param {string|number} barId
   * @param {string|number} rowId nova linha
   * @param {string} start novo inicio 'YYYY-MM-DD'
   * @returns {{ok: boolean, reason?: 'no-bar'|'no-change', start?: string, end?: string}}
   */
  moveBar(t, e, i) {
    if (!t || !i)
      return { ok: !1, reason: "no-bar" };
    const o = (typeof this.options.getBars == "function" ? this.options.getBars() : []).find((l) => String(l.id) === String(t));
    if (!o)
      return { ok: !1, reason: "no-bar" };
    if (o.start === i && String(o.rowId) === String(e))
      return { ok: !1, reason: "no-change" };
    const n = qt(o.start, o.end), r = ys(i, n);
    return typeof this.options.onBarMove == "function" && this.options.onBarMove({ barId: t, rowId: e, start: i, end: r, bar: o }), { ok: !0, start: i, end: r };
  }
  /**
   * Conveniência: liga este controller a uma instância de PlanningTimeline.
   * @param {Object} timeline
   * @returns {PlanningTimelineDragDrop}
   */
  connect(t) {
    return t && t.options && (t.options.onBarMove = ({ barId: e, rowId: i, date: s }) => this.moveBar(e, i, s)), this;
  }
}
const ks = "minmax(200px, 240px)", xs = "minmax(190px, 230px)", Ss = "minmax(120px, 1fr)", ws = ["danger", "warning", "neutral"];
class Js {
  /** @param {ResourceScheduleOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._linhas = [], this._colunas = [], this._cartoes = [], this._contexto = {}, this._listeners = [];
  }
  /** @param {HTMLElement} containerEl */
  mount(t) {
    t && (this._container !== t && (this._soltarListeners(), this._container = t, this._wireDelegacao(t)), this.render(this._linhas, this._colunas, this._cartoes, this._contexto));
  }
  /**
   * @param {ScheduleRow[]} rows
   * @param {ScheduleColumn[]} columns
   * @param {ScheduleCard[]} cards
   * @param {{capacityByCell?: Object<string, string>, selectedId?: string|number}=} context
   */
  render(t, e, i, s) {
    this._linhas = t || [], this._colunas = e || [], this._cartoes = i || [], this._contexto = s || {};
    const o = this._container;
    if (!o)
      return;
    if (!this._colunas.length) {
      o.innerHTML = "";
      return;
    }
    const n = {};
    this._cartoes.forEach((c) => {
      const p = c.rowId + "::" + c.columnKey;
      (n[p] = n[p] || []).push(c);
    });
    const r = ks + " " + this._colunas.map((c) => c.backlog ? xs : Ss).join(" "), l = '<div class="dk-resource-schedule-header" style="grid-template-columns:' + r + '"><div class="dk-resource-schedule-header-col dk-resource-schedule-label-col"></div>' + this._colunas.map((c) => '<div class="' + ("dk-resource-schedule-header-col" + (c.backlog ? " dk-resource-schedule-backlog" : "") + (c.weekend ? " dk-resource-schedule-weekend" : "") + (c.today ? " dk-resource-schedule-today" : "")) + '"><span class="dk-resource-schedule-header-day">' + u(c.topLabel || "") + '</span><span class="dk-resource-schedule-header-date">' + u(c.dayLabel || "") + "</span></div>").join("") + "</div>", d = this._linhas.map((c) => this._htmlLinha(c, n, r)).join("");
    o.innerHTML = l + '<div class="dk-resource-schedule-body">' + d + "</div>";
  }
  _htmlLinha(t, e, i) {
    const s = h(t.id);
    let o = '<div class="dk-resource-schedule-row' + (t.dropDisabled ? " dk-resource-schedule-row--drop-disabled" : "") + '" style="grid-template-columns:' + i + '" data-row-id="' + s + '">';
    return o += '<div class="dk-resource-schedule-label-col"><div class="dk-resource-schedule-label-title">' + u(t.title || "") + "</div>" + (t.subtitle ? '<div class="dk-resource-schedule-label-subtitle">' + u(t.subtitle) + "</div>" : "") + ((t.badges || []).length ? '<div class="dk-resource-schedule-label-badges">' + t.badges.map((n) => '<span class="dk-resource-schedule-badge">' + u(n) + "</span>").join("") + "</div>" : "") + "</div>", o += this._colunas.map((n) => {
      const r = t.id + "::" + n.key, l = e[r] || [], d = !n.backlog && this._contexto.capacityByCell ? this._contexto.capacityByCell[r] : null;
      return '<div class="' + ("dk-resource-schedule-cell" + (n.backlog ? " dk-resource-schedule-backlog" : "") + (n.weekend ? " dk-resource-schedule-weekend" : "")) + '"' + (t.dropDisabled ? "" : ' data-cell-row="' + h(t.id) + '" data-cell-column="' + h(n.key) + '"') + ">" + (d ? '<span class="dk-resource-schedule-capacity">' + u(d) + "</span>" : "") + l.map((p) => this._htmlCartao(p)).join("") + "</div>";
    }).join(""), o + "</div>";
  }
  _htmlCartao(t) {
    const e = this._contexto.selectedId != null && String(this._contexto.selectedId) === String(t.id), i = t.draggable !== !1, s = (t.badges || []).map((o) => {
      const n = ws.indexOf(o.variant) >= 0 ? o.variant : "neutral";
      return '<span class="dk-resource-schedule-badge' + (n !== "neutral" ? " dk-resource-schedule-badge--" + n : "") + '">' + u(o.text) + "</span>";
    }).join("");
    return '<div class="dk-resource-schedule-card' + (e ? " dk-resource-schedule-card--selected" : "") + '" data-card-id="' + h(t.id) + '"' + (i ? ' draggable="true"' : "") + '><div class="dk-resource-schedule-card-top">' + (t.tag ? '<span class="dk-resource-schedule-card-tag" style="background:' + h(t.tagColor || "#94a3b8") + '">' + u(t.tag) + "</span>" : "") + '<span class="dk-resource-schedule-card-title">' + u(t.title || "") + "</span></div>" + (t.subtitle ? '<div class="dk-resource-schedule-card-subtitle">' + u(t.subtitle) + "</div>" : "") + (s ? '<div class="dk-resource-schedule-card-badges">' + s + "</div>" : "") + (t.overdue ? '<div class="dk-resource-schedule-card-overdue">' + g("alert-circle") + "<span>" + u(t.overdueText || "Atrasada") + "</span></div>" : "") + (t.statusText ? '<div class="dk-resource-schedule-card-status"><span class="dk-resource-schedule-status-dot" style="background:' + h(t.statusColor || "#94a3b8") + '"></span>' + u(t.statusText) + "</div>" : "") + "</div>";
  }
  /* --------------------------------------------------------------- eventos */
  _on(t, e, i) {
    t.addEventListener(e, i), this._listeners.push({ el: t, tipo: e, fn: i });
  }
  _wireDelegacao(t) {
    this._on(t, "click", (e) => {
      const i = e.target.closest("[data-card-id]");
      if (i) {
        e.stopPropagation(), typeof this.options.onCardSelect == "function" && this.options.onCardSelect(i.getAttribute("data-card-id"));
        return;
      }
      const s = e.target.closest("[data-cell-row]");
      s && typeof this.options.onCellClick == "function" && this.options.onCellClick(
        s.getAttribute("data-cell-row"),
        s.getAttribute("data-cell-column")
      );
    }), this._on(t, "dragstart", (e) => {
      const i = e.target.closest("[data-card-id]");
      i && (e.stopPropagation(), e.dataTransfer.setData("text/plain", i.getAttribute("data-card-id")), e.dataTransfer.effectAllowed = "move", i.classList.add("dk-resource-schedule-card--dragging"));
    }), this._on(t, "dragend", (e) => {
      const i = e.target.closest("[data-card-id]");
      i && i.classList.remove("dk-resource-schedule-card--dragging"), this.clearDragOver();
    }), this._on(t, "dragover", (e) => {
      const i = e.target.closest("[data-cell-row]");
      i && (e.preventDefault(), e.stopPropagation(), e.dataTransfer.dropEffect = "move", this.clearDragOver(), i.classList.add("dk-resource-schedule-cell--drop-target"));
    }), this._on(t, "dragleave", (e) => {
      const i = e.target.closest("[data-cell-row]");
      i && i.classList.remove("dk-resource-schedule-cell--drop-target");
    }), this._on(t, "drop", (e) => {
      const i = e.target.closest("[data-cell-row]");
      if (!i)
        return;
      e.preventDefault(), e.stopPropagation(), this.clearDragOver();
      const s = e.dataTransfer.getData("text/plain");
      !s || typeof this.options.onCardMove != "function" || this.options.onCardMove({
        cardId: s,
        rowId: i.getAttribute("data-cell-row"),
        columnKey: i.getAttribute("data-cell-column")
      });
    });
  }
  clearDragOver() {
    this._container && this._container.querySelectorAll(".dk-resource-schedule-cell--drop-target").forEach((t) => t.classList.remove("dk-resource-schedule-cell--drop-target"));
  }
  _soltarListeners() {
    this._listeners.forEach(({ el: t, tipo: e, fn: i }) => t.removeEventListener(e, i)), this._listeners = [];
  }
  destroy() {
    this._soltarListeners(), this._container = null;
  }
}
class Zs {
  /** @param {ResourceScheduleDragDropOptions=} options */
  constructor(t) {
    this.options = t || {};
  }
  /**
   * @param {string|number} cardId
   * @param {string|number} rowId nova linha
   * @param {string} columnKey nova coluna
   * @returns {{ok: boolean, reason?: 'no-card'|'no-change'}}
   */
  moveCard(t, e, i) {
    if (!t || e == null || i == null)
      return { ok: !1, reason: "no-card" };
    let s = null;
    if (typeof this.options.getCards == "function") {
      if (s = (this.options.getCards() || []).find((n) => String(n.id) === String(t)) || null, !s)
        return { ok: !1, reason: "no-card" };
      if (String(s.rowId) === String(e) && String(s.columnKey) === String(i))
        return { ok: !1, reason: "no-change" };
    }
    return typeof this.options.onCardMove == "function" && this.options.onCardMove({ cardId: t, rowId: e, columnKey: i, card: s }), { ok: !0 };
  }
  /**
   * Conveniência: liga este controller a uma instância de ResourceSchedule.
   * @param {Object} agenda
   * @returns {ResourceScheduleDragDrop}
   */
  connect(t) {
    return t && t.options && (t.options.onCardMove = ({ cardId: e, rowId: i, columnKey: s }) => this.moveCard(e, i, s)), this;
  }
}
const Es = ["success", "danger", "warning", "info", "neutral"], Ts = {
  emptyColumn: "Arraste um cartão para cá",
  emptyBacklog: "Nenhum cartão pendente",
  emptyChips: "Arraste recursos para cá",
  emptyResources: "Nenhum recurso disponível.",
  highlight: "Destacar",
  highlighted: "Destacado",
  removeChip: "Remover"
}, Cs = '<svg class="dk-icon dk-day-board-star" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>', Ls = '<svg class="dk-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>', _e = () => g("star", { className: "dk-day-board-star" }) || Cs, As = () => g("grip-vertical") || Ls, ot = "dk-day-board-column--drop-target", nt = "dk-day-board-card--drop-target";
class Qs {
  /** @param {DayBoardOptions=} options */
  constructor(t) {
    this.options = t || {}, this._container = null, this._paletteEl = null, this._listeners = [], this._paletteListeners = [], this._dragging = null;
  }
  /**
   * Liga a delegação em `containerEl` (uma vez por container) e desenha.
   * Chamar de novo redesenha com as `options` atuais.
   * @param {HTMLElement} containerEl
   */
  mount(t) {
    t && (this._container !== t && (this._soltar(this._listeners), this._listeners = [], this._container = t, this._wireBoard(t)), this._render());
  }
  /**
   * Desenha a paleta de recursos num container separado (em vez de dentro
   * do quadro). Idempotente como `mount`.
   * @param {HTMLElement} paletteEl
   */
  mountPalette(t) {
    t && (this._paletteEl !== t && (this._soltar(this._paletteListeners), this._paletteListeners = [], this._paletteEl = t, this._wirePalette(t, this._paletteListeners)), this._render());
  }
  /** Remove o realce de coluna/cartão-alvo. */
  clearDragOver() {
    [this._container, this._paletteEl].forEach((t) => {
      t && t.querySelectorAll("." + ot + ", ." + nt).forEach((e) => {
        e.classList.remove(ot, nt);
      });
    });
  }
  /** Solta os listeners (não limpa o HTML). */
  destroy() {
    this._soltar(this._listeners), this._soltar(this._paletteListeners), this._listeners = [], this._paletteListeners = [], this._container = null, this._paletteEl = null, this._dragging = null;
  }
  /* ---------------------------------------------------------------- render */
  _texts() {
    return Object.assign({}, Ts, this.options.texts || {});
  }
  _render() {
    const t = this.options, e = this._texts(), i = Array.isArray(t.resources);
    if (this._paletteEl && (this._paletteEl.innerHTML = i ? this._htmlPalette(t.resources, e) : ""), !this._container)
      return;
    const s = {};
    (t.cards || []).forEach((r) => {
      const l = String(r.columnKey);
      (s[l] = s[l] || []).push(r);
    });
    const o = (t.columns || []).map((r) => this._htmlColumn(r, s[String(r.key)] || [], e)).join(""), n = i && !this._paletteEl ? '<aside class="dk-day-board-sidebar dk-scrollbar">' + this._htmlPalette(t.resources, e) + "</aside>" : "";
    this._container.innerHTML = '<div class="dk-day-board">' + n + '<div class="dk-day-board-columns dk-scrollbar">' + o + "</div></div>";
  }
  _htmlColumn(t, e, i) {
    const s = "dk-day-board-column" + (t.backlog ? " dk-day-board-column--backlog" : "") + (t.weekend ? " dk-day-board-column--weekend" : "") + (t.today ? " dk-day-board-column--today" : ""), o = t.emptyText != null ? t.emptyText : t.backlog ? i.emptyBacklog : i.emptyColumn;
    return '<section class="' + s + '" data-column-key="' + h(t.key) + '"><header class="dk-day-board-column-header"><span class="dk-day-board-column-top">' + u(t.topLabel || "") + '</span><span class="dk-day-board-column-day">' + u(t.dayLabel || "") + "</span>" + (t.footer ? '<span class="dk-day-board-column-footer">' + u(t.footer) + "</span>" : "") + '</header><div class="dk-day-board-column-body dk-scrollbar">' + (e.length ? e.map((n) => this._htmlCard(n, i)).join("") : '<div class="dk-day-board-empty">' + u(o) + "</div>") + "</div></section>";
  }
  _htmlBadge(t) {
    const e = typeof t == "string" ? { text: t } : t || {};
    return '<span class="dk-day-board-badge dk-day-board-badge--' + (Es.indexOf(e.variant) >= 0 ? e.variant : "neutral") + '">' + u(e.text) + "</span>";
  }
  _htmlChip(t, e) {
    const i = typeof this.options.onChipHighlight == "function", s = typeof this.options.onChipRemove == "function" && t.removable !== !1, o = "dk-day-board-chip" + (t.highlighted ? " dk-day-board-chip--highlighted" : "") + (t.warning ? " dk-day-board-chip--warning" : "");
    let n = "";
    if (i) {
      const r = t.highlighted ? e.highlighted : e.highlight;
      n = '<button type="button" class="dk-day-board-chip-btn" data-action="chip-highlight" data-chip-id="' + h(t.id) + '" data-dk-tooltip="' + h(r) + '" aria-label="' + h(r) + '" aria-pressed="' + (t.highlighted ? "true" : "false") + '">' + _e() + "</button>";
    } else t.highlighted && (n = '<span class="dk-day-board-chip-icon">' + _e() + "</span>");
    return '<span class="' + o + '" data-chip-id="' + h(t.id) + '"' + (t.warning ? ' data-dk-tooltip="' + h(t.warning) + '"' : "") + ">" + n + '<span class="dk-day-board-chip-text">' + u(t.text) + "</span>" + (s ? '<button type="button" class="dk-day-board-chip-btn" data-action="chip-remove" data-chip-id="' + h(t.id) + '" data-dk-tooltip="' + h(e.removeChip) + '" aria-label="' + h(e.removeChip) + '">' + g("x") + "</button>" : "") + "</span>";
  }
  _htmlCard(t, e) {
    const i = this.options.selectedId, s = i != null && String(i) === String(t.id), o = t.draggable !== !1, n = t.acceptsResources !== !1, r = (t.badges || []).map((c) => this._htmlBadge(c)).join(""), l = (t.chips || []).map((c) => this._htmlChip(c, e)).join(""), d = t.chipsEmptyText != null ? t.chipsEmptyText : e.emptyChips;
    return '<div class="dk-day-board-card' + (s ? " dk-day-board-card--selected" : "") + '" data-card-id="' + h(t.id) + '"' + (o ? ' draggable="true"' : "") + (n ? ' data-accepts-resources="true"' : "") + '><div class="dk-day-board-card-top">' + (t.tag ? '<span class="dk-day-board-card-tag" style="background:' + h(t.tagColor || "var(--dk-text-faint)") + '">' + u(t.tag) + "</span>" : "") + '<span class="dk-day-board-card-title">' + u(t.title || "") + "</span></div>" + (t.subtitle ? '<div class="dk-day-board-card-subtitle">' + u(t.subtitle) + "</div>" : "") + (r ? '<div class="dk-day-board-card-badges">' + r + "</div>" : "") + '<div class="dk-day-board-card-chips">' + (l || '<span class="dk-day-board-chips-empty">' + u(d) + "</span>") + "</div>" + (t.statusText ? '<div class="dk-day-board-card-status"><span class="dk-day-board-status-dot" style="background:' + h(t.statusColor || "var(--dk-text-faint)") + '"></span>' + u(t.statusText) + "</div>" : "") + "</div>";
  }
  _htmlPalette(t, e) {
    return t.length ? '<div class="dk-day-board-palette">' + t.map((i) => {
      const s = i.draggable !== !1;
      return '<div class="dk-day-board-palette-item' + (s ? "" : " dk-day-board-palette-item--disabled") + '" data-resource-id="' + h(i.id) + '"' + (s ? ' draggable="true"' : "") + '><span class="dk-day-board-palette-grip">' + As() + '</span><div class="dk-day-board-palette-texts"><span class="dk-day-board-palette-title">' + u(i.title || "") + "</span>" + (i.subtitle ? '<span class="dk-day-board-palette-subtitle">' + u(i.subtitle) + "</span>" : "") + ((i.badges || []).length ? '<span class="dk-day-board-palette-badges">' + i.badges.map((o) => this._htmlBadge(o)).join("") + "</span>" : "") + "</div>" + (i.info ? '<span class="dk-day-board-palette-info">' + u(i.info) + "</span>" : "") + "</div>";
    }).join("") + "</div>" : '<div class="dk-day-board-palette"><div class="dk-day-board-empty">' + u(e.emptyResources) + "</div></div>";
  }
  /* --------------------------------------------------------------- eventos */
  _on(t, e, i, s) {
    e.addEventListener(i, s), t.push({ el: e, tipo: i, fn: s });
  }
  _soltar(t) {
    t.forEach(({ el: e, tipo: i, fn: s }) => e.removeEventListener(i, s));
  }
  _iniciarArraste(t, e, i) {
    this._dragging = i, t.dataTransfer && (t.dataTransfer.setData("text/plain", i.type + ":" + i.id), t.dataTransfer.effectAllowed = i.type === "resource" ? "copy" : "move"), e.classList.add(i.type === "resource" ? "dk-day-board-palette-item--dragging" : "dk-day-board-card--dragging"), t.stopPropagation();
  }
  _fimArraste(t) {
    const e = t.target && t.target.closest ? t.target.closest("[data-card-id], [data-resource-id]") : null;
    e && e.classList.remove("dk-day-board-card--dragging", "dk-day-board-palette-item--dragging"), this._dragging = null, this.clearDragOver();
  }
  _marcar(t, e) {
    t.classList.contains(e) || (this.clearDragOver(), t.classList.add(e));
  }
  /** Alvo válido do arraste em curso, ou null. */
  _alvo(t) {
    const e = this._dragging;
    if (!e || !t.target || !t.target.closest)
      return null;
    if (e.type === "card") {
      const s = t.target.closest("[data-column-key]");
      return s && this._container && this._container.contains(s) ? { el: s, classe: ot } : null;
    }
    const i = t.target.closest("[data-card-id]");
    return i && i.hasAttribute("data-accepts-resources") ? { el: i, classe: nt } : null;
  }
  /** dragstart/dragend: valem para a paleta (embutida ou separada) e para os cartões. */
  _wirePalette(t, e) {
    this._on(e, t, "dragstart", (i) => {
      const s = i.target.closest ? i.target.closest("[data-resource-id], [data-card-id]") : null;
      if (!s || s.getAttribute("draggable") !== "true")
        return;
      if (s.hasAttribute("data-resource-id")) {
        this._iniciarArraste(i, s, { type: "resource", id: s.getAttribute("data-resource-id") });
        return;
      }
      const o = s.closest("[data-column-key]");
      this._iniciarArraste(i, s, {
        type: "card",
        id: s.getAttribute("data-card-id"),
        fromColumnKey: o ? o.getAttribute("data-column-key") : null
      });
    }), this._on(e, t, "dragend", (i) => this._fimArraste(i));
  }
  _wireBoard(t) {
    const e = this._listeners;
    this._on(e, t, "click", (i) => {
      const s = i.target.closest("[data-action]"), o = i.target.closest("[data-card-id]");
      if (s && o) {
        i.stopPropagation();
        const n = { cardId: o.getAttribute("data-card-id"), chipId: s.getAttribute("data-chip-id") }, r = s.getAttribute("data-action");
        r === "chip-remove" && typeof this.options.onChipRemove == "function" ? this.options.onChipRemove(n) : r === "chip-highlight" && typeof this.options.onChipHighlight == "function" && (n.highlighted = s.getAttribute("aria-pressed") === "true", this.options.onChipHighlight(n));
        return;
      }
      o && typeof this.options.onCardSelect == "function" && this.options.onCardSelect(o.getAttribute("data-card-id"));
    }), this._wirePalette(t, e), this._on(e, t, "dragover", (i) => {
      const s = this._alvo(i);
      s && (i.preventDefault(), i.stopPropagation(), i.dataTransfer && (i.dataTransfer.dropEffect = this._dragging.type === "resource" ? "copy" : "move"), this._marcar(s.el, s.classe));
    }), this._on(e, t, "dragleave", (i) => {
      const s = i.target.closest ? i.target.closest("[data-column-key], [data-card-id]") : null;
      s && !s.contains(i.relatedTarget) && s.classList.remove(ot, nt);
    }), this._on(e, t, "drop", (i) => {
      const s = this._alvo(i);
      if (!s)
        return;
      i.preventDefault(), i.stopPropagation();
      const o = this._dragging;
      this._dragging = null, this.clearDragOver(), o.type === "card" ? typeof this.options.onCardMove == "function" && this.options.onCardMove({
        cardId: o.id,
        columnKey: s.el.getAttribute("data-column-key"),
        fromColumnKey: o.fromColumnKey == null ? null : o.fromColumnKey
      }) : typeof this.options.onResourceDrop == "function" && this.options.onResourceDrop({ resourceId: o.id, cardId: s.el.getAttribute("data-card-id") });
    });
  }
}
const at = (a) => a == null || a === "";
class to {
  /** @param {DayBoardDragDropOptions=} options */
  constructor(t) {
    this.options = t || {};
  }
  _acharCartao(t) {
    return typeof this.options.getCards != "function" ? { cartao: null, conhecido: !1 } : { cartao: (this.options.getCards() || []).find((i) => String(i.id) === String(t)) || null, conhecido: !0 };
  }
  /**
   * @param {string|number} cardId
   * @param {string} columnKey coluna de destino
   * @returns {{ok: boolean, reason?: 'no-card'|'no-change'}}
   */
  moveCard(t, e) {
    if (at(t) || at(e))
      return { ok: !1, reason: "no-card" };
    const { cartao: i, conhecido: s } = this._acharCartao(t);
    return s && !i ? { ok: !1, reason: "no-card" } : i && String(i.columnKey) === String(e) ? { ok: !1, reason: "no-change" } : (typeof this.options.onCardMove == "function" && this.options.onCardMove({
      cardId: String(t),
      columnKey: String(e),
      fromColumnKey: i ? String(i.columnKey) : null,
      card: i
    }), { ok: !0 });
  }
  /**
   * @param {string|number} resourceId
   * @param {string|number} cardId cartão de destino
   * @returns {{ok: boolean, reason?: 'no-resource'|'no-card'|'not-accepted'|'duplicate'}}
   */
  dropResource(t, e) {
    if (at(t))
      return { ok: !1, reason: "no-resource" };
    if (at(e))
      return { ok: !1, reason: "no-card" };
    const { cartao: i, conhecido: s } = this._acharCartao(e);
    return s && !i ? { ok: !1, reason: "no-card" } : i && i.acceptsResources === !1 ? { ok: !1, reason: "not-accepted" } : i && (i.chips || []).some((o) => String(o.id) === String(t)) ? { ok: !1, reason: "duplicate" } : (typeof this.options.onResourceDrop == "function" && this.options.onResourceDrop({ resourceId: String(t), cardId: String(e), card: i }), { ok: !0 });
  }
  /**
   * Conveniência: assume o `onCardMove` e o `onResourceDrop` de um DayBoard.
   * @param {Object} quadro
   * @returns {DayBoardDragDrop}
   */
  connect(t) {
    return t && t.options && (t.options.onCardMove = ({ cardId: e, columnKey: i }) => this.moveCard(e, i), t.options.onResourceDrop = ({ resourceId: e, cardId: i }) => this.dropResource(e, i)), this;
  }
}
const Ms = "dk-tree-resizer.width", We = 420, Ds = 260, Ps = 720;
function ge(a) {
  return !a || !S() ? null : typeof a != "string" ? a : /^[#.\[]/.test(a) ? document.querySelector(a) : document.getElementById(a);
}
class Os {
  /**
   * @param {Object} opts
   * @param {HTMLElement|string} opts.panel painel redimensionado
   * @param {HTMLElement|string} opts.handle elemento arrastavel
   * @param {string=} opts.storageKey chave do localStorage; telas
   *   diferentes devem usar chaves diferentes para nao compartilhar largura
   * @param {(px: number) => void=} opts.onChange
   * @param {number=} opts.defaultWidth
   * @param {number=} opts.minWidth
   * @param {number=} opts.maxWidth
   */
  constructor(t) {
    const e = t || {};
    this.panel = e.panel, this.handle = e.handle, this.onChange = e.onChange || null, this.storageKey = e.storageKey || Ms, this.defaultWidth = e.defaultWidth || We, this.minWidth = e.minWidth || Ds, this.maxWidth = e.maxWidth || Ps, this._painelEl = null, this._trilhoEl = null, this._arrastando = !1, this._inicioX = 0, this._inicioW = 0, this._onDown = this._onDown.bind(this), this._onMove = this._onMove.bind(this), this._onUp = this._onUp.bind(this), this._onReset = this._onReset.bind(this);
  }
  _limitar(t) {
    const e = Math.floor(window.innerWidth * 0.65), i = Math.min(this.maxWidth, e > this.minWidth ? e : this.maxWidth);
    return Math.max(this.minWidth, Math.min(i, Math.round(t)));
  }
  _lerSalva() {
    try {
      const t = parseInt(localStorage.getItem(this.storageKey), 10);
      if (isFinite(t))
        return this._limitar(t);
    } catch {
    }
    return this.defaultWidth;
  }
  _persistir(t) {
    try {
      localStorage.setItem(this.storageKey, String(t));
    } catch {
    }
  }
  _aplicar(t) {
    const e = this._limitar(t);
    return this._painelEl.style.width = e + "px", this._painelEl.style.minWidth = e + "px", this._painelEl.style.maxWidth = e + "px", this.onChange && this.onChange(e), e;
  }
  /**
   * Le a largura salva, aplica no painel e liga a alca.
   * @returns {number} largura aplicada (ou a salva, se os elementos nao existirem)
   */
  init() {
    if (this._painelEl = ge(this.panel), this._trilhoEl = ge(this.handle), !this._painelEl || !this._trilhoEl)
      return this._lerSalva();
    const t = this._aplicar(this._lerSalva());
    return this._trilhoEl.addEventListener("mousedown", this._onDown), this._trilhoEl.addEventListener("dblclick", this._onReset), t;
  }
  /** Solta todos os listeners (inclusive os de document, se arrastando). */
  destroy() {
    this._trilhoEl && (this._trilhoEl.removeEventListener("mousedown", this._onDown), this._trilhoEl.removeEventListener("dblclick", this._onReset)), document.removeEventListener("mousemove", this._onMove), document.removeEventListener("mouseup", this._onUp), document.body.classList.remove("dk-resizing"), this._arrastando = !1, this._painelEl = null, this._trilhoEl = null;
  }
  _onDown(t) {
    t.button !== 0 || !this._painelEl || (t.preventDefault(), this._arrastando = !0, this._inicioX = t.clientX, this._inicioW = this._painelEl.getBoundingClientRect().width, document.body.classList.add("dk-resizing"), document.addEventListener("mousemove", this._onMove), document.addEventListener("mouseup", this._onUp));
  }
  _onMove(t) {
    !this._arrastando || !this._painelEl || this._aplicar(this._inicioW + (t.clientX - this._inicioX));
  }
  _onUp() {
    this._arrastando && (this._arrastando = !1, document.body.classList.remove("dk-resizing"), document.removeEventListener("mousemove", this._onMove), document.removeEventListener("mouseup", this._onUp), this._painelEl && this._persistir(this._limitar(this._painelEl.getBoundingClientRect().width)));
  }
  /** Duplo clique na alca restaura a largura padrao. */
  _onReset(t) {
    t.preventDefault(), this._painelEl && this._persistir(this._aplicar(this.defaultWidth));
  }
}
Os.DEFAULT_WIDTH = We;
const Rs = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i, mt = (a, t, e) => Math.max(t, Math.min(e, a));
function H(a) {
  return typeof a == "string" && Rs.test(a.trim());
}
function me(a) {
  if (!H(a))
    return null;
  let t = a.trim().slice(1).toLowerCase();
  return t.length === 3 && (t = t.split("").map((e) => e + e).join("")), "#" + t;
}
function Xe(a) {
  let t = String(a || "").trim().replace("#", "");
  t.length === 3 && (t = t.split("").map((n) => n + n).join(""));
  const e = parseInt(t.substring(0, 2), 16) || 0, i = parseInt(t.substring(2, 4), 16) || 0, s = parseInt(t.substring(4, 6), 16) || 0, o = t.length >= 8 ? (parseInt(t.substring(6, 8), 16) || 0) / 255 : 1;
  return { r: e, g: i, b: s, a: o };
}
function Ye({ r: a, g: t, b: e, a: i = 1 }) {
  const s = (n) => mt(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  let o = "#" + s(a) + s(t) + s(e);
  return i < 0.999 && (o += s(mt(i, 0, 1) * 255)), o;
}
function $e({ r: a, g: t, b: e }) {
  a /= 255, t /= 255, e /= 255;
  const i = Math.max(a, t, e), s = Math.min(a, t, e), o = i - s;
  let n = 0;
  o !== 0 && (i === a ? n = (t - e) / o % 6 : i === t ? n = (e - a) / o + 2 : n = (a - t) / o + 4, n *= 60, n < 0 && (n += 360));
  const r = i === 0 ? 0 : o / i;
  return { h: n, s: r * 100, v: i * 100 };
}
function Je({ h: a, s: t, v: e }) {
  a = (a % 360 + 360) % 360, t = mt(t, 0, 100) / 100, e = mt(e, 0, 100) / 100;
  const i = e * t, s = i * (1 - Math.abs(a / 60 % 2 - 1)), o = e - i;
  let n, r, l;
  return a < 60 ? [n, r, l] = [i, s, 0] : a < 120 ? [n, r, l] = [s, i, 0] : a < 180 ? [n, r, l] = [0, i, s] : a < 240 ? [n, r, l] = [0, s, i] : a < 300 ? [n, r, l] = [s, 0, i] : [n, r, l] = [i, 0, s], { r: (n + o) * 255, g: (r + o) * 255, b: (l + o) * 255 };
}
function eo(a) {
  const t = Xe(a);
  return { ...$e(t), a: t.a };
}
function be({ h: a, s: t, v: e, a: i = 1 }) {
  return Ye({ ...Je({ h: a, s: t, v: e }), a: i });
}
const Fs = Object.freeze([
  "#0174c7",
  "#ff9d00",
  "#8b5cf6",
  "#a855f7",
  "#db0f2e",
  "#02aa10",
  "#fbbf24",
  "#ec4899",
  "#f97316",
  "#3b82f6",
  "#14b8a6",
  "#84cc16",
  "#06b6d4",
  "#10b981",
  "#ef4444",
  "#c026d3"
]), Gt = "dk-color-picker-recent", Ze = 16;
function Wt() {
  try {
    return typeof localStorage < "u" ? localStorage : null;
  } catch {
    return null;
  }
}
function Qe(a) {
  const t = a || {}, e = (t.palette || Fs).filter(H), i = t.maxRecent || Ze, s = Wt();
  try {
    const o = s ? s.getItem(t.storageKey || Gt) : null, n = o ? JSON.parse(o) : null;
    if (Array.isArray(n)) {
      const r = n.filter(H);
      if (r.length > 0)
        return r.slice(0, i);
    }
  } catch {
  }
  return e.slice(0, i);
}
function Is(a, t) {
  const e = t || {}, i = Qe(e);
  if (!H(a))
    return i;
  const s = me(a), o = [a.trim()].concat(i.filter((r) => me(r) !== s)).slice(0, e.maxRecent || Ze), n = Wt();
  try {
    n && n.setItem(e.storageKey || Gt, JSON.stringify(o));
  } catch {
  }
  return o;
}
function io(a) {
  const t = Wt();
  try {
    t && t.removeItem(a && a.storageKey || Gt);
  } catch {
  }
}
const At = 260, B = 8, Mt = 8, Ns = 340, Dt = "#3b82f6", Hs = {
  title: "Seletor de cor",
  saturation: "Saturação e brilho",
  hue: "Matiz",
  opacity: "Opacidade",
  hex: "Hex",
  eyedropper: "Conta-gotas",
  recent: "Últimas cores"
};
let V = null;
const F = (a, t, e) => Math.max(t, Math.min(e, a));
class so {
  constructor() {
    this.options = {}, this._el = null, this._hsv = { h: 0, s: 0, v: 0 }, this._alpha = 1, this._value = Dt, this._initial = Dt, this._recentOpen = !0, this._drag = null, this._onDocPointerDown = null, this._onKeyDown = null, this._onScrollResize = null;
  }
  /** @param {ColorPickerOptions} options */
  open(t) {
    if (!S())
      return;
    this._teardown(!1), V && V !== this && V.close(), this.options = t || {}, this._texts = Object.assign({}, Hs, this.options.texts || {});
    const e = H(this.options.value) ? this.options.value.trim() : Dt;
    this._setFromHex(e), this._value = this._computeHex(), this._initial = this._value, this._recentOpen = !0, this._createEl(), this._sync(), this._renderRecent(), this._position(), this._wireGlobals(), V = this;
  }
  /** Fecha e avisa `onClose(hex)` com a cor final. */
  close() {
    this._teardown(!0);
  }
  /**
   * @param {boolean} notify dispara `onClose` (so no fechamento de verdade:
   *   nao na reabertura da mesma instancia nem no destroy)
   */
  _teardown(t) {
    if (!this._el)
      return;
    this._stopDrag(), document.removeEventListener("pointerdown", this._onDocPointerDown, !0), document.removeEventListener("keydown", this._onKeyDown), window.removeEventListener("scroll", this._onScrollResize, !0), window.removeEventListener("resize", this._onScrollResize), this._onDocPointerDown = this._onKeyDown = this._onScrollResize = null, this._el.parentElement && this._el.parentElement.removeChild(this._el), this._el = null, V === this && (V = null);
    const e = this._value;
    e !== this._initial && this.options.showRecent !== !1 && Is(e, this._paletteOpts()), t && typeof this.options.onClose == "function" && this.options.onClose(e);
  }
  /** @returns {boolean} */
  isOpen() {
    return !!this._el;
  }
  /** Cor atual (a ultima emitida), mesmo depois de fechar. */
  getValue() {
    return this._value;
  }
  /** Fecha sem disparar `onClose` (desmontagem nao e escolha do usuario). */
  destroy() {
    this._teardown(!1), this.options = {};
  }
  /* ------------------------------------------------------------- estado */
  _alphaEnabled() {
    return this.options.alpha !== !1;
  }
  _paletteOpts() {
    return {
      storageKey: this.options.storageKey,
      palette: this.options.palette,
      maxRecent: this.options.maxRecent
    };
  }
  _setFromHex(t) {
    const e = Xe(t);
    this._hsv = $e(e), this._alpha = this._alphaEnabled() ? e.a : 1;
  }
  _computeHex() {
    return be({ ...this._hsv, a: this._alphaEnabled() ? this._alpha : 1 });
  }
  /** Recalcula o hex, atualiza a UI e avisa o host se a cor mudou. */
  _commit(t) {
    const e = this._computeHex();
    this._sync(t), e !== this._value && (this._value = e, typeof this.options.onChange == "function" && this.options.onChange(e));
  }
  /* --------------------------------------------------------------- DOM */
  _createEl() {
    const t = this._texts, e = this._alphaEnabled(), i = typeof window.EyeDropper == "function", s = document.createElement("div");
    s.className = "dk-color-picker", s.setAttribute("role", "dialog"), s.setAttribute("aria-label", t.title), s.innerHTML = '<div class="dk-color-picker-sv" data-action="sv" role="slider" tabindex="0" aria-label="' + h(t.saturation) + '"><div class="dk-color-picker-sv-thumb"></div></div><div class="dk-color-picker-row">' + (i ? '<button type="button" class="dk-color-picker-eyedropper" data-action="eyedropper" title="' + h(t.eyedropper) + '" aria-label="' + h(t.eyedropper) + '">' + g("pipette") + "</button>" : "") + '<div class="dk-color-picker-slider dk-color-picker-hue" data-action="hue" role="slider" tabindex="0" aria-label="' + h(t.hue) + '" aria-valuemin="0" aria-valuemax="360"><div class="dk-color-picker-thumb"></div></div></div>' + (e ? '<div class="dk-color-picker-slider dk-color-picker-alpha" data-action="alpha" role="slider" tabindex="0" aria-label="' + h(t.opacity) + '" aria-valuemin="0" aria-valuemax="100"><div class="dk-color-picker-alpha-fill"></div><div class="dk-color-picker-thumb"></div></div>' : "") + '<div class="dk-color-picker-fields"><span class="dk-color-picker-field-label">' + u(t.hex) + '</span><input type="text" class="dk-color-picker-input dk-color-picker-hex" data-field="hex" maxlength="' + (e ? 9 : 7) + '" spellcheck="false" autocomplete="off" aria-label="' + h(t.hex) + '">' + (e ? '<input type="text" class="dk-color-picker-input dk-color-picker-opacity" data-field="opacity" maxlength="4" spellcheck="false" autocomplete="off" aria-label="' + h(t.opacity) + '">' : "") + "</div>" + (this.options.showRecent !== !1 ? '<button type="button" class="dk-color-picker-recent-toggle" data-action="toggle-recent" aria-expanded="true"><span>' + u(t.recent) + "</span>" + g("chevron-down", { classe: "dk-color-picker-chevron" }) + '</button><div class="dk-color-picker-swatches" data-role="recent"></div>' : ""), document.body.appendChild(s), this._el = s, this._wireLocal();
  }
  _q(t) {
    return this._el ? this._el.querySelector(t) : null;
  }
  /** Leva o estado (hsv + alfa) para a UI. */
  _sync({ hex: t = !0, opacity: e = !0 } = {}) {
    if (!this._el)
      return;
    const { h: i, s, v: o } = this._hsv, n = Je(this._hsv), r = Ye({ ...n, a: 1 }), l = be({ h: i, s: 100, v: 100 }), d = Math.round(n.r) + "," + Math.round(n.g) + "," + Math.round(n.b), c = this._q('[data-action="sv"]');
    c.style.backgroundColor = l, c.setAttribute("aria-valuetext", Math.round(s) + "% / " + Math.round(o) + "%");
    const p = c.firstChild;
    p.style.left = s + "%", p.style.top = 100 - o + "%", p.style.backgroundColor = r;
    const f = this._q('[data-action="hue"]');
    f.setAttribute("aria-valuenow", String(Math.round(i))), f.lastChild.style.left = i / 360 * 100 + "%", f.lastChild.style.backgroundColor = l;
    const m = this._q('[data-action="alpha"]');
    m && (m.setAttribute("aria-valuenow", String(Math.round(this._alpha * 100))), m.firstChild.style.background = "linear-gradient(to right, rgba(" + d + ",0), " + r + ")", m.lastChild.style.left = this._alpha * 100 + "%", m.lastChild.style.backgroundColor = "rgba(" + d + "," + this._alpha + ")"), t && (this._q('[data-field="hex"]').value = this._computeHex());
    const b = this._q('[data-field="opacity"]');
    b && e && (b.value = Math.round(this._alpha * 100) + "%");
  }
  _renderRecent() {
    const t = this._q('[data-role="recent"]');
    t && (t.innerHTML = Qe(this._paletteOpts()).map((e) => '<button type="button" class="dk-color-picker-swatch" data-color="' + h(e) + '" title="' + h(e) + '" aria-label="' + h(e) + '"><span style="background-color:' + h(e) + '"></span></button>').join(""));
  }
  /* ------------------------------------------------------------ eventos */
  _wireLocal() {
    const t = this._el;
    t.addEventListener("pointerdown", (e) => {
      const i = e.target.closest('[data-action="sv"],[data-action="hue"],[data-action="alpha"]');
      !i || !t.contains(i) || (e.preventDefault(), typeof i.focus == "function" && i.focus(), this._startDrag(i, e));
    }), t.addEventListener("click", (e) => {
      const i = e.target.closest("button");
      !i || !t.contains(i) || (i.dataset.color ? (this._setFromHex(i.dataset.color), this._commit()) : i.dataset.action === "toggle-recent" ? (this._recentOpen = !this._recentOpen, i.setAttribute("aria-expanded", String(this._recentOpen)), i.classList.toggle("dk-color-picker-recent-toggle--closed", !this._recentOpen), this._q('[data-role="recent"]').classList.toggle("dk-hidden", !this._recentOpen)) : i.dataset.action === "eyedropper" && this._pickFromScreen());
    }), t.addEventListener("keydown", (e) => this._onSliderKey(e)), t.addEventListener("change", (e) => {
      const i = e.target.dataset && e.target.dataset.field;
      i === "hex" ? this._applyHexInput(e.target) : i === "opacity" && this._applyOpacityInput(e.target);
    });
  }
  _applyHexInput(t) {
    let e = t.value.trim();
    if (e && e[0] !== "#" && (e = "#" + e), !H(e)) {
      t.value = this._computeHex();
      return;
    }
    this._setFromHex(e), this._commit();
  }
  _applyOpacityInput(t) {
    const e = parseInt(t.value.replace("%", "").trim(), 10);
    if (isNaN(e)) {
      t.value = Math.round(this._alpha * 100) + "%";
      return;
    }
    this._alpha = F(e, 0, 100) / 100, this._commit();
  }
  async _pickFromScreen() {
    try {
      const t = await new window.EyeDropper().open();
      this._el && t && H(t.sRGBHex) && (this._setFromHex(t.sRGBHex), this._alpha = 1, this._commit());
    } catch {
    }
  }
  _onSliderKey(t) {
    const e = t.target.dataset && t.target.dataset.action;
    if (e !== "sv" && e !== "hue" && e !== "alpha")
      return;
    const i = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (!i)
      return;
    t.preventDefault();
    const s = t.shiftKey;
    if (e === "sv") {
      const o = s ? 10 : 1;
      this._hsv.s = F(this._hsv.s + i[0] * o, 0, 100), this._hsv.v = F(this._hsv.v + i[1] * o, 0, 100);
    } else if (e === "hue") {
      const o = (i[0] || i[1]) * (s ? 10 : 1);
      this._hsv.h = F(this._hsv.h + o, 0, 360);
    } else {
      const o = (i[0] || i[1]) * (s ? 0.1 : 0.01);
      this._alpha = Math.round(F(this._alpha + o, 0, 1) * 100) / 100;
    }
    this._commit();
  }
  _startDrag(t, e) {
    this._stopDrag();
    const i = t.dataset.action, s = (n) => {
      const r = t.getBoundingClientRect(), l = r.width ? F((n.clientX - r.left) / r.width, 0, 1) : 0, d = r.height ? F((n.clientY - r.top) / r.height, 0, 1) : 0;
      i === "sv" ? (this._hsv.s = l * 100, this._hsv.v = (1 - d) * 100) : i === "hue" ? this._hsv.h = l * 360 : this._alpha = Math.round(l * 100) / 100, this._commit();
    }, o = () => this._stopDrag();
    this._drag = { move: s, up: o }, document.addEventListener("pointermove", s), document.addEventListener("pointerup", o), document.addEventListener("pointercancel", o), s(e);
  }
  _stopDrag() {
    this._drag && (document.removeEventListener("pointermove", this._drag.move), document.removeEventListener("pointerup", this._drag.up), document.removeEventListener("pointercancel", this._drag.up), this._drag = null);
  }
  _wireGlobals() {
    this._onDocPointerDown = (t) => {
      const e = this.options.anchorEl, i = this._el && this._el.contains(t.target), s = e && e.contains(t.target);
      !i && !s && this.close();
    }, this._onKeyDown = (t) => {
      t.key === "Escape" && this.close();
    }, this._onScrollResize = () => this._position(), document.addEventListener("pointerdown", this._onDocPointerDown, !0), document.addEventListener("keydown", this._onKeyDown), window.addEventListener("scroll", this._onScrollResize, !0), window.addEventListener("resize", this._onScrollResize);
  }
  /** Abaixo da ancora, alinhado pela esquerda; sobe se nao couber. */
  _position() {
    if (!this._el || !this.options.anchorEl)
      return;
    const t = this.options.anchorEl.getBoundingClientRect(), e = window.innerWidth, i = window.innerHeight, s = this._el.offsetHeight || Ns;
    let o = t.left;
    o + At > e - B && (o = e - At - B), o = Math.max(B, o);
    let n = t.bottom + Mt;
    n + s > i - B && t.top - Mt - s >= B && (n = t.top - Mt - s), n = Math.max(B, n), this._el.style.width = At + "px", this._el.style.left = o + "px", this._el.style.top = n + "px";
  }
}
const oo = "0.2.0";
export {
  di as BADGE_VARIANTS,
  so as ColorPicker,
  vi as ColumnFilter,
  Te as ConfirmDialog,
  ps as CrudScreen,
  bt as CustomSelect,
  Fs as DEFAULT_COLOR_PALETTE,
  Gt as DEFAULT_RECENT_STORAGE_KEY,
  Kt as DataGrid,
  z as DatePicker,
  Qs as DayBoard,
  to as DayBoardDragDrop,
  X as DynamicFields,
  Be as DynamicPanel,
  Di as FIELD_LAYOUT_PROPERTIES,
  ki as FILE_TYPE_ICONS,
  Et as FILTER_CONDITIONS,
  le as FieldLayoutEditor,
  Le as FileGallery,
  Me as FilterPanel,
  Oe as FormToolbar,
  Mi as GridColumnConfig,
  Us as GridToolbar,
  ht as ICONS,
  yi as IMAGE_TYPES,
  js as InfoCard,
  ts as LAYOUT_FIELD_PROPERTIES,
  dt as LazySections,
  ze as LinkedTabs,
  zs as MultiSelect,
  ri as Pagination,
  Ys as PlanningTimeline,
  $s as PlanningTimelineDragDrop,
  Js as ResourceSchedule,
  Zs as ResourceScheduleDragDrop,
  jt as SearchModal,
  ut as Toast,
  Vs as Tooltip,
  Ws as Tree,
  Xs as TreeDragDrop,
  Os as TreeResizer,
  gs as TreeStructure,
  oo as VERSION,
  ys as addDays,
  Is as addRecentColor,
  io as clearRecentColors,
  R as closeAllSelects,
  ns as createLocalStore,
  Fe as defaultDescriptionField,
  qt as diffDays,
  h as escapeAttr,
  u as escapeHtml,
  Ne as formatDisplayDate,
  Qe as getRecentColors,
  ct as groupFields,
  eo as hexToHsv,
  Xe as hexToRgba,
  be as hsvToHex,
  Je as hsvToRgb,
  g as iconSvg,
  M as isTruthyFlag,
  H as isValidHex,
  it as mergeSchemaLayout,
  me as normalizeHex,
  Ft as normalizeLayout,
  is as normalizeSchema,
  qs as registerIcon,
  Ks as renderBadge,
  $i as renderDynamicField,
  Ji as renderDynamicFields,
  Bi as renderFormToolbarLeft,
  Vi as renderFormToolbarMenu,
  ji as renderFormToolbarRight,
  Bs as renderIcons,
  $e as rgbToHsv,
  Ye as rgbaToHex,
  fe as toLayoutOverrides,
  ii as toastDismiss,
  U as toastShow,
  Ve as validateRequired,
  Gs as wireDynamicFields
};
//# sourceMappingURL=dev-kit-ui.js.map
