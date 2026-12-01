import { jsx as g, jsxs as M } from "react/jsx-runtime";
import { Pagination as F, InfoCard as B, BADGE_VARIANTS as P, CustomSelect as I, MultiSelect as K, DatePicker as G, iconSvg as V, DataGrid as z, LazySections as j, FileGallery as H, FilterPanel as q, GridToolbar as _, FormToolbar as U, DynamicFields as J, DynamicPanel as Q, LinkedTabs as X, CrudScreen as Y, Tree as Z, PlanningTimeline as W, ResourceSchedule as ee, DayBoard as ne, ConfirmDialog as te, Toast as oe, Tooltip as N, TreeResizer as re, ColorPicker as ce, ColumnFilter as ae, FieldLayoutEditor as se, GridColumnConfig as le, SearchModal as ie, TreeDragDrop as ue, PlanningTimelineDragDrop as de, ResourceScheduleDragDrop as fe, DayBoardDragDrop as me, isValidHex as ge } from "@sk-tecnologia/dev-kit-ui";
import { ColorPicker as Pn, ColumnFilter as In, ConfirmDialog as Kn, CustomSelect as Gn, DatePicker as Vn, DayBoardDragDrop as zn, FieldLayoutEditor as jn, GridColumnConfig as Hn, PlanningTimelineDragDrop as qn, ResourceScheduleDragDrop as _n, SearchModal as Un, Toast as Jn, Tooltip as Qn, TreeDragDrop as Xn, TreeResizer as Yn, TreeStructure as Zn, createLocalStore as Wn, iconSvg as et, mergeSchemaLayout as nt, registerIcon as tt, renderBadge as ot, toLayoutOverrides as rt, validateRequired as ct } from "@sk-tecnologia/dev-kit-ui";
import { useMemo as T, useRef as C, useEffect as D, useState as x, useImperativeHandle as ye, forwardRef as p, useId as be, useCallback as Ce } from "react";
import { createPortal as Se } from "react-dom";
function pe(n) {
  const e = C(n);
  return e.current = n, e;
}
function A(n, e) {
  const c = pe(n), o = e.filter((r) => typeof n[r] == "function"), t = o.join("|");
  return T(() => {
    const r = {};
    return o.forEach((s) => {
      r[s] = (...a) => {
        const l = c.current[s];
        return typeof l == "function" ? l(...a) : void 0;
      };
    }), r;
  }, [t]);
}
function ve(n, e) {
  const c = typeof document < "u" ? document.activeElement : null;
  if (!c || c === n || !n.contains(c)) {
    e();
    return;
  }
  const o = "input, select, textarea, button", t = Array.prototype.indexOf.call(n.querySelectorAll(o), c), r = typeof c.selectionStart == "number", s = r ? c.selectionStart : null, a = r ? c.selectionEnd : null;
  e();
  const l = t >= 0 ? n.querySelectorAll(o)[t] : null;
  if (!(!l || typeof l.focus != "function") && (l.focus(), r && typeof l.setSelectionRange == "function"))
    try {
      l.setSelectionRange(s, a);
    } catch {
    }
}
function $(n, e, c) {
  const o = C(null), t = C(null);
  return D(() => {
    const r = o.current;
    if (!r)
      return;
    const s = !t.current;
    s && (t.current = n()), ve(r, () => e(t.current, r, s));
  }, c), D(() => () => {
    E(t.current), o.current && (o.current.innerHTML = ""), t.current = null;
  }, []), [o, t];
}
function E(n) {
  n && (typeof n.destroy == "function" ? n.destroy() : typeof n.destruir == "function" && n.destruir());
}
function w(n) {
  const e = C(null);
  return D(() => () => {
    E(e.current), e.current = null;
  }, []), T(() => () => (e.current || (e.current = n()), e.current), []);
}
function De(n, e, c) {
  const [o] = $(n, e, c);
  return o;
}
function nn({ page: n, pageSize: e, total: c, pageSizes: o, onPageChange: t, className: r }) {
  const s = De(
    () => new F({}),
    (a, l) => {
      a.options = { page: n, pageSize: e, total: c, pageSizes: o, onPageChange: t }, a.mount(l);
    },
    [n, e, c, o, t]
  );
  return /* @__PURE__ */ g("div", { ref: s, className: r });
}
function tn({ icon: n, title: e, bodyHtml: c, actionsHtml: o, emptyText: t, children: r, className: s }) {
  const a = C(null), l = C(null), i = C(null), [m, y] = x(!1), f = r != null;
  return f && !i.current && typeof document < "u" && (i.current = document.createElement("div"), i.current.style.display = "contents", i.current.className = "dk-info-card-portal"), D(() => {
    const u = a.current;
    u && (l.current || (l.current = new B()), l.current.options = {
      icon: n,
      title: e,
      actionsHtml: o,
      emptyText: t,
      bodyHtml: f ? "" : c || ""
    }, l.current.mount(u), f ? (u.querySelector(".dk-info-card-body").appendChild(i.current), y(!0)) : y(!1));
  }, [n, e, c, o, t, f]), D(() => {
    const u = i.current;
    if (!f || !m || !u)
      return;
    const d = () => {
      const S = u.parentElement;
      S && S.classList.toggle("dk-info-card-body--empty", u.childNodes.length === 0);
    };
    if (d(), typeof MutationObserver > "u")
      return;
    const b = new MutationObserver(d);
    return b.observe(u, { childList: !0 }), () => b.disconnect();
  }), /* @__PURE__ */ g("div", { ref: a, className: s, children: m && i.current ? Se(r, i.current) : null });
}
function on({ text: n, variant: e, color: c, background: o, title: t, className: r, children: s }) {
  const a = s ?? n;
  if (a == null || a === "")
    return null;
  const l = P.includes(e) ? e : "neutral", i = {};
  return c && (i["--dk-badge-color"] = c), o && (i["--dk-badge-bg"] = o), /* @__PURE__ */ g(
    "span",
    {
      className: "dk-badge dk-badge--" + l + (r ? " " + r : ""),
      style: Object.keys(i).length ? i : void 0,
      title: t,
      children: a
    }
  );
}
function rn({ value: n, onChange: e, options: c, disabled: o, id: t, className: r, ...s }) {
  const a = C(null), l = C(null), i = C(e);
  i.current = e;
  const [m, y] = x(0);
  return D(() => {
    const f = a.current;
    if (!f)
      return;
    const u = document.createElement("select");
    u.className = "dk-form-input", t && (u.id = t), s["aria-label"] && u.setAttribute("aria-label", s["aria-label"]), l.current = u;
    const d = (b) => {
      var S;
      (S = i.current) == null || S.call(i, b.target.value), y((h) => h + 1);
    };
    return u.addEventListener("change", d), f.appendChild(u), () => {
      u.removeEventListener("change", d), f.innerHTML = "", l.current = null;
    };
  }, [t]), D(() => {
    const f = l.current;
    f && (f.innerHTML = "", (c || []).forEach((u) => {
      const d = document.createElement("option");
      d.value = String(u.value), d.text = u.label != null ? String(u.label) : String(u.value), f.appendChild(d);
    }), f.value = n == null ? "" : String(n), f.disabled = !!o, I(a.current));
  }, [c, n, o, m]), /* @__PURE__ */ g("div", { ref: a, className: r });
}
function v({ criar: n, props: e, dados: c, callbacks: o, ref: t, montar: r, depsExtras: s = [], metodos: a = {} }) {
  const l = A(e, o), [i, m] = $(
    n,
    (y, f, u) => {
      const d = {};
      c.forEach((b) => {
        e[b] !== void 0 && (d[b] = e[b]);
      }), Object.assign(d, l), r ? r(y, f, d, u) : (y.options = d, y.mount(f));
    },
    [...c.map((y) => e[y]), l, ...s]
  );
  return ye(t, () => {
    const y = {
      get instance() {
        return m.current;
      }
    };
    return Object.keys(a).forEach((f) => {
      y[f] = (...u) => m.current ? a[f](m.current, ...u) : void 0;
    }), y;
  }, []), i;
}
const Te = [
  "options",
  "value",
  "placeholder",
  "allLabel",
  "selectAllLabel",
  "showSelectAll",
  "selectedText",
  "searchable",
  "searchPlaceholder",
  "emptyText",
  "maxTagCount",
  "disabled"
], he = ["onChange"], cn = p(function(e, c) {
  const [o, t] = x(0), r = {
    ...e,
    onChange: (a) => {
      typeof e.onChange == "function" && e.onChange(a), t((l) => l + 1);
    }
  }, s = v({
    criar: () => new K({}),
    props: r,
    dados: Te,
    callbacks: he,
    ref: c,
    depsExtras: [o],
    metodos: {
      open: (a) => a.open(),
      close: (a) => a.close(),
      getValues: (a) => a.getValues()
    }
  });
  return /* @__PURE__ */ g("div", { ref: s, className: e.className, style: e.style });
});
function an({ value: n, onChange: e, type: c = "date", disabled: o, placeholder: t, className: r, texts: s, ...a }) {
  const l = C(null), i = C(null), m = C(e), y = C(n || ""), f = be().replace(/:/g, "");
  m.current = e, D(() => {
    const d = l.current;
    if (!d)
      return;
    const b = new G({ texts: s });
    i.current = b, b.attachTo(d, c);
    const S = () => {
      var O;
      const h = d.value.trim(), R = h === "" ? "" : b.parseValue(h, c);
      R == null || R === y.current || (y.current = R, (O = m.current) == null || O.call(m, R));
    };
    return d.addEventListener("change", S), d.addEventListener("blur", S), () => {
      d.removeEventListener("change", S), d.removeEventListener("blur", S), b.destroy(), i.current = null;
    };
  }, [c]), D(() => {
    const d = l.current;
    y.current = n || "", d && d.value !== (n || "") && (d.value = n || "");
  }, [n]);
  const u = c === "time" ? "hh:mm" : c === "datetime" ? "dd/mm/aaaa hh:mm" : "dd/mm/aaaa";
  return /* @__PURE__ */ M("div", { className: "dk-input-cal-wrap" + (o ? " dk-input-cal-wrap--disabled" : "") + (r ? " " + r : ""), children: [
    /* @__PURE__ */ g(
      "input",
      {
        ref: l,
        type: "text",
        id: "dk-date-" + f,
        defaultValue: n || "",
        disabled: o,
        placeholder: t || u
      }
    ),
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "dk-btn-cal",
        disabled: o,
        "aria-label": a["aria-label"] || "Abrir calendário",
        dangerouslySetInnerHTML: { __html: V(c === "time" ? "clock" : "calendar") }
      }
    )
  ] });
}
const Re = [
  "columns",
  "rows",
  "emptyText",
  "storageKey",
  "storagePrefix",
  "plain",
  "resizable",
  "filterable",
  "sortable",
  "reorderableColumns",
  "multiSelect",
  "selectedRowKeys",
  "selectedRowKey",
  "totals",
  "getRowKey",
  "rowActions"
], Le = [
  "onFilter",
  "onSort",
  "onConfigure",
  "onCellEdit",
  "onRowSelect",
  "onRowOpen",
  "onSelectionChange",
  "onColumnReorder"
], sn = p(function(e, c) {
  const o = v({
    criar: () => new z({}),
    props: e,
    dados: Re,
    callbacks: Le,
    ref: c
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Ae = [
  "sections",
  "emptyText",
  "errorText",
  "loadingText",
  "retryText",
  "gridOptions",
  "sectionClassName",
  "headerClassName",
  "renderTitle"
], we = ["loadSection", "onToggle", "onRowSelect", "onRowOpen", "onStatusChange"], ln = p(function(e, c) {
  const o = v({
    criar: () => new j({}),
    props: e,
    dados: Ae,
    callbacks: we,
    ref: c,
    metodos: {
      reload: (t, r) => t.reload(r),
      expand: (t, r) => t.expand(r),
      collapse: (t, r) => t.collapse(r)
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), ke = ["items", "selectedItemKey", "emptyText", "getItemKey", "iconByType"], xe = ["onSelect", "onDownload"], un = p(function(e, c) {
  const o = v({
    criar: () => new H({}),
    props: e,
    dados: ke,
    callbacks: xe,
    ref: c
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Oe = ["sections", "footerButtons", "searchModal", "texts"], Ne = ["onApply"], dn = p(function(e, c) {
  const o = v({
    criar: () => new q({
      initialValues: e.initialValues,
      defaultOpenSection: e.defaultOpenSection
    }),
    props: e,
    dados: Oe,
    callbacks: Ne,
    ref: c,
    montar: (t, r, s) => {
      t.options = Object.assign({}, t.options, s), t.mount(r);
    },
    metodos: {
      getValues: (t) => t.getValues(),
      clear: (t) => t.clear(),
      openSection: (t, r) => t.openSection(r)
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Me = ["title", "subtitle", "menuOpen", "menuItems", "extraButtons", "labels"], $e = [
  "onMenuItemClick",
  "add",
  "save",
  "delete",
  "duplicate",
  "refresh",
  "config",
  "toggleMenu",
  "print"
], fn = p(function(e, c) {
  const o = e.search, t = A(o || {}, ["onChange", "onClear"]), r = !!o, s = v({
    criar: () => new _({}),
    props: e,
    dados: Me,
    callbacks: $e,
    ref: c,
    montar: (a, l, i) => {
      r && (i.search = Object.assign(
        { value: o.value, placeholder: o.placeholder, debounceMs: o.debounceMs },
        t
      )), a.options = i, a.mount(l);
    },
    depsExtras: [r, o == null ? void 0 : o.value, o == null ? void 0 : o.placeholder, o == null ? void 0 : o.debounceMs, t]
  });
  return /* @__PURE__ */ g("div", { ref: s, className: e.className, style: e.style });
}), Ee = [
  "readOnly",
  "hideAdd",
  "hideDelete",
  "hasForm",
  "formMode",
  "hasRecord",
  "total",
  "currentIndex",
  "hideConfig",
  "menuOpen",
  "menuItems",
  "labels",
  "extraButtons",
  "icons"
], mn = p(function(e, c) {
  const o = e.actions || {}, t = A(o, Object.keys(o)), r = v({
    criar: () => new U({}),
    props: e,
    dados: Ee,
    callbacks: ["onMenuItemClick"],
    ref: c,
    montar: (s, a, l) => {
      l.actions = t, s.options = l, s.mount(a);
    },
    depsExtras: [t]
  });
  return /* @__PURE__ */ g("div", { ref: r, className: e.className, style: e.style });
}), Fe = [
  "groups",
  "data",
  "lookupFields",
  "descriptionField",
  "placeholders",
  "idPrefix",
  "emptyText",
  "texts",
  "booleanValues"
], Be = ["onFieldChange", "onLookupOpen"], gn = p(function(e, c) {
  const o = v({
    criar: () => new J({}),
    props: e,
    dados: Fe,
    callbacks: Be,
    ref: c,
    metodos: {
      getValues: (t) => t.getValues()
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Pe = [
  "layout",
  "mode",
  "activeTab",
  "visibleTabs",
  "collapsible",
  "data",
  "lookupFields",
  "descriptionField",
  "placeholders",
  "idPrefix",
  "emptyText",
  "texts"
], Ie = ["load", "onTabChange", "onFieldChange", "onLookupOpen", "onLoad", "onLoadError"], yn = p(function(e, c) {
  const o = v({
    criar: () => new Q({}),
    props: e,
    dados: Pe,
    callbacks: Ie,
    ref: c,
    metodos: {
      getValues: (t) => t.getValues(),
      setActiveTab: (t, r) => t.setActiveTab(r),
      getActiveTab: (t) => t.getActiveTab(),
      reload: (t) => t.reload()
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Ke = [
  "tabs",
  "display",
  "activeTab",
  "lookups",
  "readOnly",
  "getRowKey",
  "gridOptions",
  "plainGrid",
  "fieldLayout",
  "booleanValues",
  "fieldTexts",
  "texts",
  "searchModal",
  "confirmDialog",
  "errorTitle",
  "successTitle"
], Ge = ["onConfigure", "onTabChange", "onToggle", "onCountChange", "onRowSelect", "onRowOpen", "onError", "onSuccess"], bn = p(function(e, c) {
  const o = v({
    criar: () => new X({}),
    props: e,
    dados: Ke,
    callbacks: Ge,
    ref: c,
    depsExtras: [e.context],
    montar: (t, r, s, a) => {
      const l = !a && t.options.context !== e.context;
      t.options = { ...s, context: e.context }, l && t.setContext(e.context), t.mount(r);
    },
    metodos: {
      reload: (t, r) => t.reload(r),
      save: (t, r) => t.save(r),
      setActiveTab: (t, r) => t.setActiveTab(r),
      getActiveTab: (t) => t.getActiveTab(),
      getRows: (t, r) => t.getRows(r)
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Ve = [
  "title",
  "subtitle",
  "storageKey",
  "store",
  "getRowKey",
  "keyFields",
  "columns",
  "rows",
  "pageSize",
  "pageSizes",
  "filters",
  "filterTexts",
  "initialFilters",
  "filtersOpen",
  "multiSelect",
  "gridOptions",
  "emptyText",
  "schema",
  "layout",
  "formMode",
  "collapsible",
  "formTexts",
  "formEditor",
  "lookups",
  "linkedTabs",
  "configureGrid",
  "configureForm",
  "allowGridSharing",
  "allowAdd",
  "menuItems",
  "extraButtons",
  "toolbarIcons",
  "toolbarLabels",
  "showSavedMessage",
  "searchModal",
  "confirmDialog",
  "texts"
], ze = [
  "loadList",
  "loadSchema",
  "loadRecord",
  "newRecord",
  "saveRecord",
  "deleteRecords",
  "validate",
  "renderHeader",
  "recordTitle",
  "onFieldChange",
  "onFiltersApply",
  "onRowSelect",
  "onRecordOpen",
  "onModeChange",
  "onMenuItemClick",
  "onError",
  "onSuccess"
], Cn = p(function(e, c) {
  const o = v({
    criar: () => new Y({}),
    props: e,
    dados: Ve,
    callbacks: ze,
    ref: c,
    metodos: {
      reload: (t) => t.reload(),
      openRecord: (t, r) => t.openRecord(r),
      newRecord: (t) => t.newRecord(),
      backToList: (t) => t.backToList(),
      save: (t) => t.save(),
      getRecord: (t) => t.getRecord(),
      getMode: (t) => t.getMode(),
      getValues: (t) => t.getValues()
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), je = ["getIcon", "statusClass", "emptyText", "emptyFilterText", "untitledText", "dropOnLeaf"], He = ["onNodeSelect", "onNodeToggle", "onNodeMove"], Sn = p(function(e, c) {
  const { nodes: o, context: t, dragDrop: r } = e, s = v({
    criar: () => new Z({}),
    props: e,
    dados: je,
    callbacks: He,
    ref: c,
    montar: (a, l, i, m) => {
      a.options = i, r && r.connect(a), m && a.mount(l), a.render(o || [], t || {});
    },
    depsExtras: [o, t, r],
    metodos: {
      findNode: (a, l) => a.findNode(l),
      getRowMetrics: (a) => a.getRowMetrics()
    }
  });
  return /* @__PURE__ */ g("div", { ref: s, className: e.className, style: e.style });
}), qe = ["warningTooltip"], _e = ["onBarSelect", "onCellClick", "onBarMove"], pn = p(function(e, c) {
  const { rows: o, columns: t, bars: r, context: s, dragDrop: a } = e, l = v({
    criar: () => new W({}),
    props: e,
    dados: qe,
    callbacks: _e,
    ref: c,
    montar: (i, m, y, f) => {
      i.options = y, a && a.connect(i), f && i.mount(m), i.render(o || [], t || [], r || [], s || {});
    },
    depsExtras: [o, t, r, s, a]
  });
  return /* @__PURE__ */ g("div", { ref: l, className: e.className, style: e.style });
}), Ue = ["onCardSelect", "onCardMove", "onCellClick"], vn = p(function(e, c) {
  const { rows: o, columns: t, cards: r, context: s, dragDrop: a } = e, l = v({
    criar: () => new ee({}),
    props: e,
    dados: [],
    callbacks: Ue,
    ref: c,
    montar: (i, m, y, f) => {
      i.options = y, a && a.connect(i), f && i.mount(m), i.render(o || [], t || [], r || [], s || {});
    },
    depsExtras: [o, t, r, s, a]
  });
  return /* @__PURE__ */ g("div", { ref: l, className: e.className, style: e.style });
}), Je = ["columns", "cards", "resources", "selectedId", "texts"], Qe = ["onCardSelect", "onCardMove", "onResourceDrop", "onChipRemove", "onChipHighlight"], Dn = p(function(e, c) {
  const { dragDrop: o } = e, t = v({
    criar: () => new ne({}),
    props: e,
    dados: Je,
    callbacks: Qe,
    ref: c,
    montar: (r, s, a) => {
      r.options = a, o && o.connect(r), r.mount(s);
    },
    depsExtras: [o],
    metodos: {
      mountPalette: (r, s) => r.mountPalette(s)
    }
  });
  return /* @__PURE__ */ g("div", { ref: t, className: e.className, style: e.style });
});
function Tn() {
  return oe;
}
let L = 0;
function hn(n) {
  const e = n == null ? void 0 : n.delayMs, c = (n == null ? void 0 : n.enabled) !== !1;
  D(() => {
    if (c)
      return L++, N.init(e == null ? void 0 : { delayMs: e }), () => {
        L--, L <= 0 && (L = 0, N.destroy());
      };
  }, [e, c]);
}
function Rn() {
  const n = C(null), e = T(() => (n.current || (n.current = new te()), n.current), []);
  return D(() => () => e.close(), [e]), Ce((c) => e.open(c), [e]);
}
function Ln({ panelRef: n, handleRef: e, storageKey: c, onChange: o, defaultWidth: t, minWidth: r, maxWidth: s }) {
  const a = C(o);
  a.current = o, D(() => {
    if (!n.current || !e.current)
      return;
    const l = new re({
      panel: n.current,
      handle: e.current,
      storageKey: c,
      defaultWidth: t,
      minWidth: r,
      maxWidth: s,
      onChange: (i) => {
        var m;
        return (m = a.current) == null ? void 0 : m.call(a, i);
      }
    });
    return l.init(), () => l.destroy();
  }, [n, e, c, t, r, s]);
}
function An() {
  const n = w(() => new ie());
  return T(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    renderData: (e) => n().renderData(e),
    instance: n
  }), [n]);
}
function wn() {
  const n = w(() => new ae());
  return T(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    instance: n
  }), [n]);
}
function kn() {
  const n = w(() => new le());
  return T(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    instance: n
  }), [n]);
}
function xn() {
  const n = w(() => new se());
  return T(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    getLayout: () => n().getLayout(),
    instance: n
  }), [n]);
}
function k(n, e, c, o) {
  const t = e || {}, r = A(t, c), s = C(null);
  return s.current || (s.current = new n(Object.assign({}, o ? o(t) : {}))), s.current.options = Object.assign({}, s.current.options, r), c.forEach((a) => {
    a in r || delete s.current.options[a];
  }), s.current;
}
function On(n) {
  return k(
    ue,
    n,
    ["getNodes", "onNodeMove", "validateTarget", "onError", "onInvalidTarget"],
    (e) => e.structure ? { structure: e.structure } : {}
  );
}
function Nn(n) {
  return k(de, n, ["getBars", "onBarMove"]);
}
function Mn(n) {
  return k(fe, n, ["getCards", "onCardMove"]);
}
function $n(n) {
  return k(me, n, ["getCards", "onCardMove", "onResourceDrop"]);
}
function Xe() {
  const n = C(null);
  return D(() => () => {
    n.current && n.current.destroy(), n.current = null;
  }, []), T(() => {
    const e = () => (n.current || (n.current = new ce()), n.current);
    return {
      open: (c) => e().open(c),
      close: () => {
        n.current && n.current.close();
      },
      isOpen: () => !!n.current && n.current.isOpen(),
      instance: e
    };
  }, []);
}
function En(n) {
  const {
    value: e,
    disabled: c,
    className: o,
    id: t,
    title: r,
    showValue: s = !0,
    emptyText: a = "Sem cor"
  } = n, l = Xe(), i = C(n);
  i.current = n;
  const m = ge(e), y = (f) => {
    if (l.isOpen()) {
      l.close();
      return;
    }
    const u = i.current;
    l.open({
      anchorEl: f.currentTarget,
      value: u.value,
      alpha: u.alpha,
      palette: u.palette,
      storageKey: u.storageKey,
      maxRecent: u.maxRecent,
      showRecent: u.showRecent,
      texts: u.texts,
      onChange: (d) => {
        var b, S;
        return (S = (b = i.current).onChange) == null ? void 0 : S.call(b, d);
      },
      onClose: (d) => {
        var b, S;
        return (S = (b = i.current).onClose) == null ? void 0 : S.call(b, d);
      }
    });
  };
  return /* @__PURE__ */ M(
    "button",
    {
      type: "button",
      id: t,
      className: "dk-color-input" + (o ? " " + o : ""),
      disabled: c,
      title: r || (m ? e : a),
      "aria-label": n["aria-label"],
      "aria-haspopup": "dialog",
      onClick: y,
      children: [
        /* @__PURE__ */ g("span", { className: "dk-color-input-swatch", children: /* @__PURE__ */ g("span", { style: m ? { backgroundColor: e } : void 0 }) }),
        s ? /* @__PURE__ */ g("span", { className: "dk-color-input-value", children: m ? e : a }) : null
      ]
    }
  );
}
export {
  on as Badge,
  En as ColorInput,
  Pn as ColorPicker,
  In as ColumnFilter,
  Kn as ConfirmDialog,
  Cn as CrudScreen,
  Gn as CustomSelect,
  sn as DataGrid,
  an as DateInput,
  Vn as DatePicker,
  Dn as DayBoard,
  zn as DayBoardDragDrop,
  gn as DynamicFields,
  yn as DynamicPanel,
  jn as FieldLayoutEditor,
  un as FileGallery,
  dn as FilterPanel,
  mn as FormToolbar,
  Hn as GridColumnConfig,
  fn as GridToolbar,
  tn as InfoCard,
  ln as LazySections,
  bn as LinkedTabs,
  cn as MultiSelect,
  nn as Pagination,
  pn as PlanningTimeline,
  qn as PlanningTimelineDragDrop,
  vn as ResourceSchedule,
  _n as ResourceScheduleDragDrop,
  Un as SearchModal,
  rn as Select,
  Jn as Toast,
  Qn as Tooltip,
  Sn as Tree,
  Xn as TreeDragDrop,
  Yn as TreeResizer,
  Zn as TreeStructure,
  Wn as createLocalStore,
  et as iconSvg,
  nt as mergeSchemaLayout,
  tt as registerIcon,
  ot as renderBadge,
  rt as toLayoutOverrides,
  Xe as useColorPicker,
  wn as useColumnFilter,
  De as useComponent,
  Rn as useConfirm,
  $n as useDayBoardDragDrop,
  xn as useFieldLayoutEditor,
  kn as useGridColumnConfig,
  Nn as usePlanningTimelineDragDrop,
  Mn as useResourceScheduleDragDrop,
  An as useSearchModal,
  Tn as useToast,
  hn as useTooltip,
  On as useTreeDragDrop,
  Ln as useTreeResizer,
  ct as validateRequired
};
//# sourceMappingURL=dev-kit-ui-react.js.map
