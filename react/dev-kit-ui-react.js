import { jsx as g, jsxs as F } from "react/jsx-runtime";
import { Pagination as B, InfoCard as P, BADGE_VARIANTS as I, CustomSelect as K, MultiSelect as G, DatePicker as V, iconSvg as z, DataGrid as j, LazySections as H, FileGallery as q, FilterPanel as _, GridToolbar as U, FormToolbar as J, DynamicFields as Q, DynamicPanel as X, LinkedTabs as Y, CrudScreen as Z, Tree as W, PlanningTimeline as ee, ResourceSchedule as ne, DayBoard as te, ConfirmDialog as oe, LookupSuggest as N, Toast as re, Tooltip as M, TreeResizer as ce, ColorPicker as ae, ColumnFilter as se, FieldLayoutEditor as le, GridColumnConfig as ie, SearchModal as ue, TreeDragDrop as de, PlanningTimelineDragDrop as fe, ResourceScheduleDragDrop as me, DayBoardDragDrop as ge, isValidHex as ye } from "@sk-tecnologia/dev-kit-ui";
import { ColorPicker as Vn, ColumnFilter as zn, ConfirmDialog as jn, CustomSelect as Hn, DatePicker as qn, DayBoardDragDrop as _n, FieldLayoutEditor as Un, GridColumnConfig as Jn, LookupSuggest as Qn, PlanningTimelineDragDrop as Xn, ResourceScheduleDragDrop as Yn, SearchModal as Zn, Toast as Wn, Tooltip as et, TreeDragDrop as nt, TreeResizer as tt, TreeStructure as ot, createLocalStore as rt, iconSvg as ct, mergeSchemaLayout as at, registerIcon as st, renderBadge as lt, toLayoutOverrides as it, validateRequired as ut } from "@sk-tecnologia/dev-kit-ui";
import { useMemo as v, useRef as b, useEffect as C, useState as x, useImperativeHandle as be, forwardRef as h, useId as pe, useCallback as Se } from "react";
import { createPortal as Ce } from "react-dom";
function he(n) {
  const e = b(n);
  return e.current = n, e;
}
function R(n, e) {
  const r = he(n), o = e.filter((c) => typeof n[c] == "function"), t = o.join("|");
  return v(() => {
    const c = {};
    return o.forEach((s) => {
      c[s] = (...a) => {
        const l = r.current[s];
        return typeof l == "function" ? l(...a) : void 0;
      };
    }), c;
  }, [t]);
}
function De(n, e) {
  const r = typeof document < "u" ? document.activeElement : null;
  if (!r || r === n || !n.contains(r)) {
    e();
    return;
  }
  const o = "input, select, textarea, button", t = Array.prototype.indexOf.call(n.querySelectorAll(o), r), c = typeof r.selectionStart == "number", s = c ? r.selectionStart : null, a = c ? r.selectionEnd : null;
  e();
  const l = t >= 0 ? n.querySelectorAll(o)[t] : null;
  if (!(!l || typeof l.focus != "function") && (l.focus(), c && typeof l.setSelectionRange == "function"))
    try {
      l.setSelectionRange(s, a);
    } catch {
    }
}
function $(n, e, r) {
  const o = b(null), t = b(null);
  return C(() => {
    const c = o.current;
    if (!c)
      return;
    const s = !t.current;
    s && (t.current = n()), De(c, () => e(t.current, c, s));
  }, r), C(() => () => {
    E(t.current), o.current && (o.current.innerHTML = ""), t.current = null;
  }, []), [o, t];
}
function E(n) {
  n && (typeof n.destroy == "function" ? n.destroy() : typeof n.destruir == "function" && n.destruir());
}
function A(n) {
  const e = b(null);
  return C(() => () => {
    E(e.current), e.current = null;
  }, []), v(() => () => (e.current || (e.current = n()), e.current), []);
}
function ve(n, e, r) {
  const [o] = $(n, e, r);
  return o;
}
function rn({ page: n, pageSize: e, total: r, pageSizes: o, onPageChange: t, className: c }) {
  const s = ve(
    () => new B({}),
    (a, l) => {
      a.options = { page: n, pageSize: e, total: r, pageSizes: o, onPageChange: t }, a.mount(l);
    },
    [n, e, r, o, t]
  );
  return /* @__PURE__ */ g("div", { ref: s, className: c });
}
function cn({ icon: n, title: e, bodyHtml: r, actionsHtml: o, emptyText: t, children: c, className: s }) {
  const a = b(null), l = b(null), i = b(null), [m, y] = x(!1), f = c != null;
  return f && !i.current && typeof document < "u" && (i.current = document.createElement("div"), i.current.style.display = "contents", i.current.className = "dk-info-card-portal"), C(() => {
    const u = a.current;
    u && (l.current || (l.current = new P()), l.current.options = {
      icon: n,
      title: e,
      actionsHtml: o,
      emptyText: t,
      bodyHtml: f ? "" : r || ""
    }, l.current.mount(u), f ? (u.querySelector(".dk-info-card-body").appendChild(i.current), y(!0)) : y(!1));
  }, [n, e, r, o, t, f]), C(() => {
    const u = i.current;
    if (!f || !m || !u)
      return;
    const d = () => {
      const S = u.parentElement;
      S && S.classList.toggle("dk-info-card-body--empty", u.childNodes.length === 0);
    };
    if (d(), typeof MutationObserver > "u")
      return;
    const p = new MutationObserver(d);
    return p.observe(u, { childList: !0 }), () => p.disconnect();
  }), /* @__PURE__ */ g("div", { ref: a, className: s, children: m && i.current ? Ce(c, i.current) : null });
}
function an({ text: n, variant: e, color: r, background: o, title: t, className: c, children: s }) {
  const a = s ?? n;
  if (a == null || a === "")
    return null;
  const l = I.includes(e) ? e : "neutral", i = {};
  return r && (i["--dk-badge-color"] = r), o && (i["--dk-badge-bg"] = o), /* @__PURE__ */ g(
    "span",
    {
      className: "dk-badge dk-badge--" + l + (c ? " " + c : ""),
      style: Object.keys(i).length ? i : void 0,
      title: t,
      children: a
    }
  );
}
function sn({ value: n, onChange: e, options: r, disabled: o, id: t, className: c, ...s }) {
  const a = b(null), l = b(null), i = b(e);
  i.current = e;
  const [m, y] = x(0);
  return C(() => {
    const f = a.current;
    if (!f)
      return;
    const u = document.createElement("select");
    u.className = "dk-form-input", t && (u.id = t), s["aria-label"] && u.setAttribute("aria-label", s["aria-label"]), l.current = u;
    const d = (p) => {
      var S;
      (S = i.current) == null || S.call(i, p.target.value), y((T) => T + 1);
    };
    return u.addEventListener("change", d), f.appendChild(u), () => {
      u.removeEventListener("change", d), f.innerHTML = "", l.current = null;
    };
  }, [t]), C(() => {
    const f = l.current;
    f && (f.innerHTML = "", (r || []).forEach((u) => {
      const d = document.createElement("option");
      d.value = String(u.value), d.text = u.label != null ? String(u.label) : String(u.value), f.appendChild(d);
    }), f.value = n == null ? "" : String(n), f.disabled = !!o, K(a.current));
  }, [r, n, o, m]), /* @__PURE__ */ g("div", { ref: a, className: c });
}
function D({ criar: n, props: e, dados: r, callbacks: o, ref: t, montar: c, depsExtras: s = [], metodos: a = {} }) {
  const l = R(e, o), [i, m] = $(
    n,
    (y, f, u) => {
      const d = {};
      r.forEach((p) => {
        e[p] !== void 0 && (d[p] = e[p]);
      }), Object.assign(d, l), c ? c(y, f, d, u) : (y.options = d, y.mount(f));
    },
    [...r.map((y) => e[y]), l, ...s]
  );
  return be(t, () => {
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
], ke = ["onChange"], ln = h(function(e, r) {
  const [o, t] = x(0), c = {
    ...e,
    onChange: (a) => {
      typeof e.onChange == "function" && e.onChange(a), t((l) => l + 1);
    }
  }, s = D({
    criar: () => new G({}),
    props: c,
    dados: Te,
    callbacks: ke,
    ref: r,
    depsExtras: [o],
    metodos: {
      open: (a) => a.open(),
      close: (a) => a.close(),
      getValues: (a) => a.getValues()
    }
  });
  return /* @__PURE__ */ g("div", { ref: s, className: e.className, style: e.style });
});
function un({ value: n, onChange: e, type: r = "date", disabled: o, placeholder: t, className: c, texts: s, ...a }) {
  const l = b(null), i = b(null), m = b(e), y = b(n || ""), f = pe().replace(/:/g, "");
  m.current = e, C(() => {
    const d = l.current;
    if (!d)
      return;
    const p = new V({ texts: s });
    i.current = p, p.attachTo(d, r);
    const S = () => {
      var O;
      const T = d.value.trim(), k = T === "" ? "" : p.parseValue(T, r);
      k == null || k === y.current || (y.current = k, (O = m.current) == null || O.call(m, k));
    };
    return d.addEventListener("change", S), d.addEventListener("blur", S), () => {
      d.removeEventListener("change", S), d.removeEventListener("blur", S), p.destroy(), i.current = null;
    };
  }, [r]), C(() => {
    const d = l.current;
    y.current = n || "", d && d.value !== (n || "") && (d.value = n || "");
  }, [n]);
  const u = r === "time" ? "hh:mm" : r === "datetime" ? "dd/mm/aaaa hh:mm" : "dd/mm/aaaa";
  return /* @__PURE__ */ F("div", { className: "dk-input-cal-wrap" + (o ? " dk-input-cal-wrap--disabled" : "") + (c ? " " + c : ""), children: [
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
        dangerouslySetInnerHTML: { __html: z(r === "time" ? "clock" : "calendar") }
      }
    )
  ] });
}
const Le = [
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
], Re = [
  "onFilter",
  "onSort",
  "onConfigure",
  "onCellEdit",
  "onRowSelect",
  "onRowOpen",
  "onSelectionChange",
  "onColumnReorder"
], dn = h(function(e, r) {
  const o = D({
    criar: () => new j({}),
    props: e,
    dados: Le,
    callbacks: Re,
    ref: r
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
], we = ["loadSection", "onToggle", "onRowSelect", "onRowOpen", "onStatusChange"], fn = h(function(e, r) {
  const o = D({
    criar: () => new H({}),
    props: e,
    dados: Ae,
    callbacks: we,
    ref: r,
    metodos: {
      reload: (t, c) => t.reload(c),
      expand: (t, c) => t.expand(c),
      collapse: (t, c) => t.collapse(c)
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), xe = ["items", "selectedItemKey", "emptyText", "getItemKey", "iconByType"], Oe = ["onSelect", "onDownload"], mn = h(function(e, r) {
  const o = D({
    criar: () => new q({}),
    props: e,
    dados: xe,
    callbacks: Oe,
    ref: r
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Ne = ["sections", "footerButtons", "searchModal", "texts", "autocomplete", "suggestOptions", "searchStore"], Me = ["onApply"], gn = h(function(e, r) {
  const o = D({
    criar: () => new _({
      initialValues: e.initialValues,
      defaultOpenSection: e.defaultOpenSection
    }),
    props: e,
    dados: Ne,
    callbacks: Me,
    ref: r,
    montar: (t, c, s) => {
      t.options = Object.assign({}, t.options, s), t.mount(c);
    },
    metodos: {
      getValues: (t) => t.getValues(),
      clear: (t) => t.clear(),
      openSection: (t, c) => t.openSection(c)
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Fe = ["title", "subtitle", "menuOpen", "menuItems", "extraButtons", "labels"], $e = [
  "onMenuItemClick",
  "add",
  "save",
  "delete",
  "duplicate",
  "refresh",
  "config",
  "toggleMenu",
  "print"
], yn = h(function(e, r) {
  const o = e.search, t = R(o || {}, ["onChange", "onClear"]), c = !!o, s = D({
    criar: () => new U({}),
    props: e,
    dados: Fe,
    callbacks: $e,
    ref: r,
    montar: (a, l, i) => {
      c && (i.search = Object.assign(
        { value: o.value, placeholder: o.placeholder, debounceMs: o.debounceMs },
        t
      )), a.options = i, a.mount(l);
    },
    depsExtras: [c, o == null ? void 0 : o.value, o == null ? void 0 : o.placeholder, o == null ? void 0 : o.debounceMs, t]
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
], bn = h(function(e, r) {
  const o = e.actions || {}, t = R(o, Object.keys(o)), c = D({
    criar: () => new J({}),
    props: e,
    dados: Ee,
    callbacks: ["onMenuItemClick"],
    ref: r,
    montar: (s, a, l) => {
      l.actions = t, s.options = l, s.mount(a);
    },
    depsExtras: [t]
  });
  return /* @__PURE__ */ g("div", { ref: c, className: e.className, style: e.style });
}), Be = [
  "groups",
  "data",
  "lookupFields",
  "descriptionField",
  "placeholders",
  "idPrefix",
  "emptyText",
  "texts",
  "booleanValues",
  "autocomplete",
  "resolveCode",
  "suggestOptions"
], Pe = ["onFieldChange", "onLookupOpen", "onLookupError", "lookupSearch"];
function Ie(n) {
  const e = n.lookupSearch;
  return e && typeof e == "object" ? { ...n, lookupSearch: (r) => e[r] || null } : n;
}
const pn = h(function(e, r) {
  const o = D({
    criar: () => new Q({}),
    props: Ie(e),
    dados: Be,
    callbacks: Pe,
    ref: r,
    metodos: {
      getValues: (t) => t.getValues()
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), Ke = [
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
  "texts",
  "autocomplete",
  "resolveCode",
  "suggestOptions",
  "searchModal",
  "searchStore"
], Ge = ["load", "onTabChange", "onFieldChange", "onLookupOpen", "onLookupError", "lookupSearch", "onLoad", "onLoadError"];
function Ve(n) {
  const e = n.lookupSearch;
  return e && typeof e == "object" ? { ...n, lookupSearch: (r) => e[r] || null } : n;
}
const Sn = h(function(e, r) {
  const o = D({
    criar: () => new X({}),
    props: Ve(e),
    dados: Ke,
    callbacks: Ge,
    ref: r,
    metodos: {
      getValues: (t) => t.getValues(),
      setActiveTab: (t, c) => t.setActiveTab(c),
      getActiveTab: (t) => t.getActiveTab(),
      reload: (t) => t.reload()
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), ze = [
  "tabs",
  "display",
  "activeTab",
  "lookups",
  "autocomplete",
  "searchStore",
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
], je = ["onConfigure", "onTabChange", "onToggle", "onCountChange", "onRowSelect", "onRowOpen", "onError", "onSuccess"], Cn = h(function(e, r) {
  const o = D({
    criar: () => new Y({}),
    props: e,
    dados: ze,
    callbacks: je,
    ref: r,
    depsExtras: [e.context],
    montar: (t, c, s, a) => {
      const l = !a && t.options.context !== e.context;
      t.options = { ...s, context: e.context }, l && t.setContext(e.context), t.mount(c);
    },
    metodos: {
      reload: (t, c) => t.reload(c),
      save: (t, c) => t.save(c),
      setActiveTab: (t, c) => t.setActiveTab(c),
      getActiveTab: (t) => t.getActiveTab(),
      getRows: (t, c) => t.getRows(c)
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), He = [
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
  "autocomplete",
  "searchStore",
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
], qe = [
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
], hn = h(function(e, r) {
  const o = D({
    criar: () => new Z({}),
    props: e,
    dados: He,
    callbacks: qe,
    ref: r,
    metodos: {
      reload: (t) => t.reload(),
      openRecord: (t, c) => t.openRecord(c),
      newRecord: (t) => t.newRecord(),
      backToList: (t) => t.backToList(),
      save: (t) => t.save(),
      getRecord: (t) => t.getRecord(),
      getMode: (t) => t.getMode(),
      getValues: (t) => t.getValues()
    }
  });
  return /* @__PURE__ */ g("div", { ref: o, className: e.className, style: e.style });
}), _e = ["getIcon", "statusClass", "emptyText", "emptyFilterText", "untitledText", "dropOnLeaf"], Ue = ["onNodeSelect", "onNodeToggle", "onNodeMove"], Dn = h(function(e, r) {
  const { nodes: o, context: t, dragDrop: c } = e, s = D({
    criar: () => new W({}),
    props: e,
    dados: _e,
    callbacks: Ue,
    ref: r,
    montar: (a, l, i, m) => {
      a.options = i, c && c.connect(a), m && a.mount(l), a.render(o || [], t || {});
    },
    depsExtras: [o, t, c],
    metodos: {
      findNode: (a, l) => a.findNode(l),
      getRowMetrics: (a) => a.getRowMetrics()
    }
  });
  return /* @__PURE__ */ g("div", { ref: s, className: e.className, style: e.style });
}), Je = ["warningTooltip"], Qe = ["onBarSelect", "onCellClick", "onBarMove"], vn = h(function(e, r) {
  const { rows: o, columns: t, bars: c, context: s, dragDrop: a } = e, l = D({
    criar: () => new ee({}),
    props: e,
    dados: Je,
    callbacks: Qe,
    ref: r,
    montar: (i, m, y, f) => {
      i.options = y, a && a.connect(i), f && i.mount(m), i.render(o || [], t || [], c || [], s || {});
    },
    depsExtras: [o, t, c, s, a]
  });
  return /* @__PURE__ */ g("div", { ref: l, className: e.className, style: e.style });
}), Xe = ["onCardSelect", "onCardMove", "onCellClick"], Tn = h(function(e, r) {
  const { rows: o, columns: t, cards: c, context: s, dragDrop: a } = e, l = D({
    criar: () => new ne({}),
    props: e,
    dados: [],
    callbacks: Xe,
    ref: r,
    montar: (i, m, y, f) => {
      i.options = y, a && a.connect(i), f && i.mount(m), i.render(o || [], t || [], c || [], s || {});
    },
    depsExtras: [o, t, c, s, a]
  });
  return /* @__PURE__ */ g("div", { ref: l, className: e.className, style: e.style });
}), Ye = ["columns", "cards", "resources", "selectedId", "texts"], Ze = ["onCardSelect", "onCardMove", "onResourceDrop", "onChipRemove", "onChipHighlight"], kn = h(function(e, r) {
  const { dragDrop: o } = e, t = D({
    criar: () => new te({}),
    props: e,
    dados: Ye,
    callbacks: Ze,
    ref: r,
    montar: (c, s, a) => {
      c.options = a, o && o.connect(c), c.mount(s);
    },
    depsExtras: [o],
    metodos: {
      mountPalette: (c, s) => c.mountPalette(s)
    }
  });
  return /* @__PURE__ */ g("div", { ref: t, className: e.className, style: e.style });
});
function Ln() {
  return re;
}
let L = 0;
function Rn(n) {
  const e = n == null ? void 0 : n.delayMs, r = (n == null ? void 0 : n.enabled) !== !1;
  C(() => {
    if (r)
      return L++, M.init(e == null ? void 0 : { delayMs: e }), () => {
        L--, L <= 0 && (L = 0, M.destroy());
      };
  }, [e, r]);
}
function An() {
  const n = b(null), e = v(() => (n.current || (n.current = new oe()), n.current), []);
  return C(() => () => e.close(), [e]), Se((r) => e.open(r), [e]);
}
function wn({ panelRef: n, handleRef: e, storageKey: r, onChange: o, defaultWidth: t, minWidth: c, maxWidth: s }) {
  const a = b(o);
  a.current = o, C(() => {
    if (!n.current || !e.current)
      return;
    const l = new ce({
      panel: n.current,
      handle: e.current,
      storageKey: r,
      defaultWidth: t,
      minWidth: c,
      maxWidth: s,
      onChange: (i) => {
        var m;
        return (m = a.current) == null ? void 0 : m.call(a, i);
      }
    });
    return l.init(), () => l.destroy();
  }, [n, e, r, t, c, s]);
}
function xn() {
  const n = A(() => new ue());
  return v(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    renderData: (e) => n().renderData(e),
    getDisplayFields: () => n().getDisplayFields(),
    setDisplayFields: (e) => n().setDisplayFields(e),
    openFieldConfig: () => n().openFieldConfig(),
    instance: n
  }), [n]);
}
function On() {
  const n = A(() => new se());
  return v(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    instance: n
  }), [n]);
}
function Nn() {
  const n = A(() => new ie());
  return v(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    instance: n
  }), [n]);
}
function Mn() {
  const n = A(() => new le());
  return v(() => ({
    open: (e) => n().open(e),
    close: () => n().close(),
    isOpen: () => n().isOpen(),
    getLayout: () => n().getLayout(),
    instance: n
  }), [n]);
}
function Fn(n, e) {
  const r = b(e || {});
  r.current = e || {};
  const o = b(null);
  o.current || (o.current = new N({}));
  const t = (c) => (...s) => {
    const a = r.current[c];
    return typeof a == "function" ? a(...s) : void 0;
  };
  return o.current.options = {
    ...N.DEFAULTS,
    ...r.current,
    search: t("search"),
    onSelect: t("onSelect"),
    onError: t("onError")
  }, C(() => {
    o.current.connect(n && n.current);
  }), C(() => () => o.current.destroy(), []), o.current;
}
function w(n, e, r, o) {
  const t = e || {}, c = R(t, r), s = b(null);
  return s.current || (s.current = new n(Object.assign({}, o ? o(t) : {}))), s.current.options = Object.assign({}, s.current.options, c), r.forEach((a) => {
    a in c || delete s.current.options[a];
  }), s.current;
}
function $n(n) {
  return w(
    de,
    n,
    ["getNodes", "onNodeMove", "validateTarget", "onError", "onInvalidTarget"],
    (e) => e.structure ? { structure: e.structure } : {}
  );
}
function En(n) {
  return w(fe, n, ["getBars", "onBarMove"]);
}
function Bn(n) {
  return w(me, n, ["getCards", "onCardMove"]);
}
function Pn(n) {
  return w(ge, n, ["getCards", "onCardMove", "onResourceDrop"]);
}
function We() {
  const n = b(null);
  return C(() => () => {
    n.current && n.current.destroy(), n.current = null;
  }, []), v(() => {
    const e = () => (n.current || (n.current = new ae()), n.current);
    return {
      open: (r) => e().open(r),
      close: () => {
        n.current && n.current.close();
      },
      isOpen: () => !!n.current && n.current.isOpen(),
      instance: e
    };
  }, []);
}
function In(n) {
  const {
    value: e,
    disabled: r,
    className: o,
    id: t,
    title: c,
    showValue: s = !0,
    emptyText: a = "Sem cor"
  } = n, l = We(), i = b(n);
  i.current = n;
  const m = ye(e), y = (f) => {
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
        var p, S;
        return (S = (p = i.current).onChange) == null ? void 0 : S.call(p, d);
      },
      onClose: (d) => {
        var p, S;
        return (S = (p = i.current).onClose) == null ? void 0 : S.call(p, d);
      }
    });
  };
  return /* @__PURE__ */ F(
    "button",
    {
      type: "button",
      id: t,
      className: "dk-color-input" + (o ? " " + o : ""),
      disabled: r,
      title: c || (m ? e : a),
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
  an as Badge,
  In as ColorInput,
  Vn as ColorPicker,
  zn as ColumnFilter,
  jn as ConfirmDialog,
  hn as CrudScreen,
  Hn as CustomSelect,
  dn as DataGrid,
  un as DateInput,
  qn as DatePicker,
  kn as DayBoard,
  _n as DayBoardDragDrop,
  pn as DynamicFields,
  Sn as DynamicPanel,
  Un as FieldLayoutEditor,
  mn as FileGallery,
  gn as FilterPanel,
  bn as FormToolbar,
  Jn as GridColumnConfig,
  yn as GridToolbar,
  cn as InfoCard,
  fn as LazySections,
  Cn as LinkedTabs,
  Qn as LookupSuggest,
  ln as MultiSelect,
  rn as Pagination,
  vn as PlanningTimeline,
  Xn as PlanningTimelineDragDrop,
  Tn as ResourceSchedule,
  Yn as ResourceScheduleDragDrop,
  Zn as SearchModal,
  sn as Select,
  Wn as Toast,
  et as Tooltip,
  Dn as Tree,
  nt as TreeDragDrop,
  tt as TreeResizer,
  ot as TreeStructure,
  rt as createLocalStore,
  ct as iconSvg,
  at as mergeSchemaLayout,
  st as registerIcon,
  lt as renderBadge,
  it as toLayoutOverrides,
  We as useColorPicker,
  On as useColumnFilter,
  ve as useComponent,
  An as useConfirm,
  Pn as useDayBoardDragDrop,
  Mn as useFieldLayoutEditor,
  Nn as useGridColumnConfig,
  Fn as useLookupSuggest,
  En as usePlanningTimelineDragDrop,
  Bn as useResourceScheduleDragDrop,
  xn as useSearchModal,
  Ln as useToast,
  Rn as useTooltip,
  $n as useTreeDragDrop,
  wn as useTreeResizer,
  ut as validateRequired
};
//# sourceMappingURL=dev-kit-ui-react.js.map
