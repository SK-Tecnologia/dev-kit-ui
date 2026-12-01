const X = "[dev-kit-ui-sankhya]";
function x(...e) {
  const t = typeof console < "u" ? console : null;
  t && typeof t.warn == "function" && t.warn(X, ...e);
}
function m(e, ...t) {
  if (e) {
    for (const n of t)
      if (e[n] != null)
        return e[n];
  }
}
function v(e) {
  return e === !0 || e === "S" || e === "s" || e === "true" || e === 1 || e === "1" || e === "Y";
}
function j(e, t) {
  return (e.ordem || 0) - (t.ordem || 0);
}
function g(e) {
  return (e || []).slice().sort(j);
}
function U() {
  return (typeof globalThis < "u" ? globalThis : {}).DevKitUI || null;
}
function T() {
  try {
    return typeof globalThis < "u" && globalThis.localStorage || null;
  } catch {
    return null;
  }
}
function C(e) {
  return (Array.isArray(e) ? e : e && (e.itens || e.items) || []).map((n) => {
    const o = { code: m(n, "code", "cod", "codigo"), description: m(n, "description", "desc", "descricao") }, r = m(n, "hiddenId", "id_oculto", "idOculto");
    return r != null && (o.hiddenId = r), o;
  });
}
function Y(e) {
  const t = { cod: e.code, desc: e.description };
  return e.hiddenId != null && (t.id_oculto = e.hiddenId), t;
}
function Fe(e) {
  return (e || []).map(Y);
}
function Me(e) {
  const t = { ...e };
  return delete t.itens, delete t.onSelect, delete t.onSearch, t.items = C(e.items || e.itens || []), e.onSelect && (t.onSelect = (n) => {
    e.onSelect(n.code, n.description, n.hiddenId, n.context);
  }), e.onSearch && (t.onSearch = (n, o) => {
    const r = e.onSearch(n, o);
    return r && typeof r.then == "function" ? r.then((l) => l == null ? l : C(l)) : r == null ? r : C(r);
  }), t;
}
function L(e) {
  return (e || []).map((t) => ({ value: m(t, "value", "valor"), label: m(t, "label", "descricao") }));
}
function _e(e) {
  return (e || []).map((t) => ({ valor: t.value, descricao: t.label }));
}
function Pe(e) {
  return Object.keys(e || {}).map((t) => ({ value: t, label: e[t] }));
}
function W(e) {
  return (e || []).map((t) => ({ ...t, id: t.id, label: m(t, "label", "descricao", "titulo") }));
}
const J = Object.freeze({
  alternarModo: "toggleMode",
  novoRegistro: "add",
  primeiro: "first",
  anterior: "previous",
  proximo: "next",
  ultimo: "last",
  duplicarRegistro: "duplicate",
  salvarFormularioToolbar: "save",
  excluir: "delete",
  atualizar: "refresh",
  configurarAbas: "config",
  alternarMenuBotoes: "toggleMenu"
});
function we(e) {
  const t = {};
  return Object.keys(e || {}).forEach((n) => {
    typeof e[n] == "function" && (t[J[n] || n] = e[n]);
  }), t;
}
function De(e) {
  const t = e.aba || {}, n = e.estado || {};
  return {
    readOnly: !!t.somenteLeitura,
    hideAdd: !!t.bloqueiaNovo,
    hideDelete: !!t.bloqueiaExcluir,
    hasForm: !!e.temFormulario,
    formMode: !!e.emFormulario,
    hasRecord: !!e.temRegistroSelecionado,
    total: (n.itens || []).length,
    currentIndex: n.indiceAtual || 0,
    menuOpen: !!e.menuAberto,
    hideConfig: e.semEngrenagem === !0,
    menuItems: W(e.botoesAcao)
  };
}
function Re(e) {
  const t = { page: e.pagina, pageSize: e.tamanhoPagina, total: e.total };
  return e.tamanhos && (t.pageSizes = e.tamanhos), e.onMudarPagina && (t.onPageChange = (n) => {
    e.onMudarPagina(n.page, n.pageSize);
  }), t;
}
const S = Object.freeze({
  "grid-outline": "grid",
  "cube-outline": "box",
  "cart-outline": "shopping-cart",
  "construct-outline": "wrench",
  "build-outline": "hammer",
  "hardware-chip-outline": "cpu",
  "layers-outline": "layers",
  "list-outline": "list",
  "clipboard-outline": "clipboard",
  "document-text-outline": "file-text",
  "attach-outline": "paperclip",
  "folder-outline": "folder",
  "cash-outline": "banknote",
  "calendar-outline": "calendar",
  "time-outline": "clock",
  "people-outline": "users",
  "warning-outline": "alert-triangle",
  "checkmark-done-outline": "check-check",
  "speedometer-outline": "gauge",
  "pricetag-outline": "tag",
  "id-card-outline": "id-card",
  "alert-circle-outline": "alert-circle",
  "link-outline": "link",
  "location-outline": "map-pin",
  "chatbox-ellipses-outline": "message-square-more",
  "locate-outline": "locate",
  "information-circle-outline": "info",
  "settings-outline": "settings",
  "search-outline": "search",
  "star-outline": "star",
  "reorder-two-outline": "grip",
  "flash-outline": "zap"
}), I = {};
Object.keys(S).forEach((e) => {
  I[S[e]] || (I[S[e]] = e);
});
const Z = Object.freeze([
  "grid-outline",
  "cube-outline",
  "cart-outline",
  "construct-outline",
  "build-outline",
  "hardware-chip-outline",
  "layers-outline",
  "list-outline",
  "clipboard-outline",
  "document-text-outline",
  "attach-outline",
  "folder-outline",
  "cash-outline",
  "calendar-outline",
  "time-outline",
  "people-outline",
  "warning-outline",
  "checkmark-done-outline",
  "speedometer-outline",
  "pricetag-outline"
].map((e) => S[e])), P = Object.freeze({
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  "shopping-cart": '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  hammer: '<path d="m15 12-8.37 8.37a2.12 2.12 0 0 1-3-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  "check-check": '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  grip: '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'
});
function k() {
  const e = U();
  return e && e.icons ? e.icons : null;
}
function xe(e) {
  const t = e || k();
  if (!t || typeof t.registerIcon != "function" || typeof t.iconSvg != "function")
    return [];
  const n = [];
  return Object.keys(P).forEach((o) => {
    t.iconSvg(o) || (t.registerIcon(o, P[o]), n.push(o));
  }), n;
}
function b(e) {
  if (!e)
    return e;
  const t = S[e] || e, n = k();
  return n && typeof n.iconSvg == "function" && !n.iconSvg(t) && x("icone sem glifo na lib:", e), t;
}
function N(e) {
  return e && (I[e] || e);
}
const w = {
  DATA: "date",
  DATA_HORA: "datetime",
  HORA: "time",
  date: "date",
  datetime: "datetime",
  time: "time"
}, D = { date: "DATA", datetime: "DATA_HORA", time: "HORA" };
function $(e) {
  const t = w[e] || w[String(e || "").toUpperCase()];
  return t || (x("tipo de data desconhecido:", e), "date");
}
function Le(e) {
  return D[e] || D[$(e)];
}
const Q = Object.freeze({
  PESQUISA: "lookup",
  LISTA: "list",
  DATA: "date",
  DATA_HORA: "datetime",
  HORA: "time",
  INTEIRO: "integer",
  FLOAT: "decimal",
  DECIMAL: "decimal",
  NUMERO: "decimal",
  CLOB: "textarea",
  CAIXA_TEXTO: "textarea",
  TEXTO: "text",
  STRING: "text",
  CHECKBOX: "boolean",
  BOOLEANO: "boolean",
  BOOLEAN: "boolean",
  SIM_NAO: "boolean"
});
function ee(e, t) {
  const n = m(e, "nomeCampo", "codCampo", "field"), o = t || {};
  if (o.forceDatetime && o.forceDatetime.indexOf(n) >= 0)
    return "datetime";
  if (o.booleanFields && o.booleanFields.indexOf(n) >= 0)
    return "boolean";
  if (e.pesquisa)
    return "lookup";
  const r = String(e.tipo || e.dataType || "").toUpperCase();
  return Q[r] || "text";
}
function E(e, t) {
  const n = ee(e, t), o = {
    field: m(e, "nomeCampo", "codCampo", "field"),
    label: m(e, "rotulo", "label", "descricao"),
    type: n,
    required: v(e.obrigatorio),
    readOnly: v(e.somenteLeitura) || v(e.protegido),
    group: e.grupo || null,
    order: e.ordem,
    visible: e.visivel !== !1 && e.visivel !== "N",
    _source: e
  };
  e.valorPadrao != null && e.tipoValorPadrao !== "NENHUM" && (o.defaultValue = e.valorPadrao);
  const r = e.opcoesCombo || e.opcoes;
  return r && (o.options = L(r)), n === "boolean" && (o.trueValue = "S", o.falseValue = "N"), o;
}
function ke(e, t) {
  return (e || []).map((n) => ({
    title: n.titulo || void 0,
    fields: (n.campos || []).map((o) => E(o, t))
  }));
}
function Ne(e, t) {
  const n = {};
  return { layout: { tabs: (Array.isArray(e) ? e : e && e.abas || []).map((l) => {
    const i = g(l.campos).map((a) => {
      const s = E(a, t);
      return n[s.field] = s, s;
    });
    return {
      id: l.codigo,
      title: l.titulo,
      order: l.ordem,
      visible: l.ativo !== !1,
      icon: b(l.icone),
      fields: i,
      _source: l
    };
  }) }, fieldsByName: n };
}
function te(e) {
  return /^COD./.test(e || "") ? "DESCR" + e.slice(3) : null;
}
function oe(e) {
  return (t) => t == null ? t : t[e];
}
function ne(e, t) {
  const n = t && t.html || [];
  return (e || []).map((o) => {
    if (o.field && !o.codCampo)
      return o;
    const r = { field: o.codCampo, label: o.label, order: o.ordem, visible: o.visivel !== !1, editable: !!o.editavel };
    return o.ordenavel != null && (r.sortable = o.ordenavel !== !1), o.larguraPadrao != null && (r.defaultWidth = o.larguraPadrao), o.formatar && (r.format = o.formatar), (o.html || n.indexOf(o.codCampo) >= 0) && (r.html = !0), r;
  });
}
function qe(e) {
  return (e || []).map((t) => {
    const n = { codCampo: t.field, label: t.label, ordem: t.order, visivel: t.visible !== !1, editavel: !!t.editable };
    return t.format && (n.formatar = t.format), n;
  });
}
const re = {
  linhas: "rows",
  vazio: "emptyText",
  chaveArmazenamento: "storageKey",
  linhaSelecionadaChave: "selectedRowKey",
  onSelecionarLinha: "onRowSelect",
  onAbrirLinha: "onRowOpen",
  onEditarCelula: "onCellEdit",
  simples: "plain",
  redimensionavel: "resizable",
  reordenavelColunas: "reorderableColumns",
  onReordenarColuna: "onColumnReorder",
  filtravel: "filterable",
  selecaoMultipla: "multiSelect",
  linhasSelecionadasChaves: "selectedRowKeys",
  onAlterarSelecaoMultipla: "onSelectionChange",
  totais: "totals",
  ordenavel: "sortable",
  onConfigurar: "onConfigure"
};
function ze(e, t) {
  const n = {};
  return Object.keys(e || {}).forEach((o) => {
    o === "colunas" || o === "columns" ? n.columns = ne(e[o], t) : o === "chaveLinha" ? n.getRowKey = typeof e[o] == "string" ? oe(e[o]) : e[o] : n[re[o] || o] = e[o];
  }), n;
}
function R(e) {
  return (e || []).map((t) => ({ field: t.codCampo, label: t.label, order: t.ordem, visible: t.visivel !== !1 }));
}
function Ve(e) {
  const t = { columns: R(e && e.colunas), showOnlySelected: !!(e && e.mostrarSomenteSelecionadas) };
  return e && e.colunasPadrao && (t.defaultColumns = R(e.colunasPadrao)), t;
}
function Be(e) {
  return {
    colunas: (e && e.columns || []).map((t) => {
      const n = { codCampo: t.field, ordem: t.order, visivel: t.visible !== !1 };
      return t.label != null && (n.label = t.label), n;
    }),
    mostrarSomenteSelecionadas: !!(e && e.showOnlySelected)
  };
}
const ie = { lista: "list", periodo: "period", pesquisa: "lookup", texto: "text", numero: "number", data: "date" };
function le(e) {
  return ie[e] || e || "text";
}
function ae(e) {
  return (e || []).map((t) => ({
    title: t.titulo,
    fields: (t.campos || []).map((n) => {
      const o = { field: n.codCampo, label: n.label, type: le(n.tipo) };
      return n.obrigatorio && (o.required = !0), n.opcoes && (o.options = L(n.opcoes)), n.pesquisarFn && (o.search = (r) => Promise.resolve(n.pesquisarFn(r)).then(C)), o;
    })
  }));
}
const se = { Start: "Inicio", End: "Fim", Description: "_DESC" }, ce = { Inicio: "Start", Fim: "End", _DESC: "Description" };
function ue(e) {
  const t = {};
  return Object.keys(e || {}).forEach((n) => {
    const o = /^(.+?)(Start|End|Description)$/.exec(n);
    t[o ? o[1] + se[o[2]] : n] = e[n];
  }), t;
}
function de(e) {
  const t = {};
  return Object.keys(e || {}).forEach((n) => {
    const o = /^(.+?)(Inicio|Fim|_DESC)$/.exec(n);
    t[o ? o[1] + ce[o[2]] : n] = e[n];
  }), t;
}
function He(e, t) {
  const n = !t || t.legacyValues !== !1, o = { sections: ae(e.secoes) };
  return e.pesquisaLookup && (o.searchModal = e.pesquisaLookup), e.valoresIniciais && (o.initialValues = de(e.valoresIniciais)), e.botoesRodape && (o.footerButtons = e.botoesRodape.map((r) => ({ label: r.label, icon: b(r.icone), onClick: r.onClick }))), e.onAplicar && (o.onApply = (r) => {
    e.onAplicar(n ? ue(r) : r);
  }), o;
}
function F(e) {
  return e.origem != null ? e.origem === "FIXA" : !/^ABA_\d+$/.test(String(e.codigo || ""));
}
function fe(e, t) {
  const n = t && t.isFixed || F;
  return {
    tabs: g(e).map((o) => {
      const r = {
        id: o.codigo,
        title: o.titulo,
        order: o.ordem,
        visible: o.ativo !== !1,
        hasFields: o.temCampos !== !1,
        removable: !n(o),
        fields: g(o.campos).map((l) => {
          const i = l.tipoValorPadrao == null ? l.valorPadrao != null : l.tipoValorPadrao === "FIXO";
          return {
            field: m(l, "nomeCampo", "codCampo"),
            label: l.label || "",
            order: l.ordem,
            visible: l.visivel !== !1,
            group: l.grupo || null,
            required: v(l.obrigatorio),
            readOnly: v(l.protegido),
            defaultValue: i && l.valorPadrao != null && l.valorPadrao !== "" ? String(l.valorPadrao) : null,
            _source: l
          };
        }),
        _source: o
      };
      return o.icone && (r.icon = b(o.icone)), r;
    })
  };
}
function me(e, t) {
  const n = t || {}, o = n.now ? n.now() : Date.now(), r = Array.isArray(e) ? e : e && e.tabs || [];
  let l = n.fieldKey || null;
  return l || r.some((i) => (i.fields || []).some((a) => a._source ? (l = a._source.nomeCampo != null ? "nomeCampo" : "codCampo", !0) : !1)), l = l || "nomeCampo", r.map((i, a) => {
    const s = { ...i._source || {} };
    return s.codigo = i._source ? s.codigo != null ? s.codigo : i.id : /^new-tab-/.test(String(i.id)) ? "ABA_" + (o + a) : i.id, s.titulo = i.title, s.ordem = i.order != null ? i.order : a + 1, s.ativo = i.visible !== !1, i.icon != null ? s.icone = N(i.icon) : "icone" in s && (s.icone = null), i.hasFields === !1 && (s.temCampos = !1), s.campos = (i.fields || []).map((c, d) => {
      const u = { ...c._source || {} }, f = c._source ? u.nomeCampo != null ? "nomeCampo" : "codCampo" : l;
      u[f] = c.field, u.label = c.label, u.ordem = c.order != null ? c.order : d + 1, u.visivel = c.visible !== !1, u.grupo = c.group || null, u.obrigatorio = !!c.required, u.protegido = !!c.readOnly;
      const p = c.defaultValue != null && c.defaultValue !== "" ? String(c.defaultValue) : null;
      return u.tipoValorPadrao = p != null ? "FIXO" : "NENHUM", u.valorPadrao = p, u;
    }), s;
  });
}
function pe(e) {
  return { id: e.codigo, label: e.codigo, description: e.descricao };
}
function he(e) {
  return { field: e.codigo, label: e.descricao || e.codigo };
}
function ge(e) {
  return {
    titulo: e.title,
    tabela: e.source ? e.source.id : null,
    colChave: e.keyField || null,
    icone: N(e.icon) || null
  };
}
function Ge(e, t) {
  const n = t || {}, o = {
    title: e.titulo,
    fieldScope: n.fieldScope || (e.pesquisarTabelas || e.criarAba ? "perTab" : "shared")
  };
  return o.fieldScope === "perTab" && (o.tabIcons = Z.slice()), e.colChavePadrao && (o.defaultKeyField = e.colChavePadrao), e.permiteSemTabela && (o.allowCreateWithoutSource = !0), e.carregar && (o.load = (r) => {
    e.carregar((l, i) => {
      l == null ? r(null, i) : r(fe(l, n));
    });
  }), e.salvar && (o.save = (r, l, i) => {
    e.salvar(me(r, n), l, i);
  }), e.pesquisarTabelas && (o.searchSources = (r, l) => {
    e.pesquisarTabelas(r, (i) => {
      l((i || []).map(pe));
    });
  }), e.listarCamposTabela && (o.listSourceFields = (r, l) => {
    e.listarCamposTabela(r && r.id != null ? r.id : r, (i) => {
      l((i || []).map(he));
    });
  }), e.criarAba && (o.onCreateTab = (r, l, i) => {
    e.criarAba(ge(r), () => {
      l();
    }, i);
  }), o;
}
const be = {
  withSource: "Aba personalizada - {source}",
  withoutSource: "Aba personalizada - sem tabela vinculada ainda"
};
function ve(e, t) {
  const n = { ...be, ...t && t.texts || {} };
  return {
    id: e.codigo,
    title: e.titulo,
    subtitle: e.tabela ? n.withSource.replace("{source}", e.tabela) : n.withoutSource,
    icon: b(e.icone) || t && t.defaultIcon || "table",
    _source: e
  };
}
function Ke(e, t) {
  return g((e || []).filter((n) => n.ativo !== !1)).map((n) => ve(n, t));
}
function Xe(e) {
  return g((e || []).filter((t) => t.visivel !== !1)).map((t, n) => ({ field: t.codCampo || t.nomeCampo, label: t.label, order: n + 1 }));
}
function M(e) {
  return Array.isArray(e) ? e : e && e.abas || [];
}
function q(e, t) {
  const n = t || {}, o = E(e, n);
  if (o.type === "lookup") {
    const r = e.campoDescricao || (typeof n.descriptionField == "function" ? n.descriptionField : te)(o.field);
    r && (o.descriptionField = r);
  }
  return o.order == null && delete o.order, n.keepSource === !1 && delete o._source, o;
}
function Se(e, t, n) {
  const o = { id: String(e.codigo), title: e.titulo, order: e.ordem != null ? e.ordem : t + 1 };
  return e.icone && (o.icon = b(e.icone)), e.ativo === !1 && (o.visible = !1), e.tipoExibicao != null && (o.display = e.tipoExibicao), o.removable = !F(e), (!n || n.keepSource !== !1) && (o._source = e), o;
}
function z(e, t) {
  const n = [], o = e.map((r, l) => {
    const i = Se(r, l, t);
    return g(r.campos).forEach((a) => {
      const s = q(a, t);
      s.field == null || s.field === "" || (s.tab = i.id, n.push(s));
    }), i;
  });
  return { fields: n, tabs: o };
}
function je(e, t) {
  return z(M(e), t);
}
function Ue(e, t) {
  return z(M(e), t);
}
function Ye(e, t) {
  const n = t || {};
  return M(e).map((o, r) => {
    const l = {
      id: String(o.codigo),
      title: o.titulo,
      visible: o.ativo !== !1,
      order: o.ordem != null ? o.ordem : r + 1,
      readOnly: !!o.somenteLeitura,
      removable: !F(o)
    };
    return o.icone && (l.icon = b(o.icone)), o.temCampos !== !1 && (l.fields = g(o.campos).map((i) => q(i, n)).filter((i) => i.field != null && i.field !== "")), n.keepSource !== !1 && (l._source = o), typeof n.handlers == "function" && Object.assign(l, n.handlers(o) || {}), l;
  });
}
const ye = "Falha na comunicação com o servidor.", V = /* @__PURE__ */ new WeakMap();
let B = Promise.resolve();
function Ce(e) {
  return e && (typeof e == "object" || typeof e == "function") ? V.get(e) || Promise.resolve() : B;
}
function Oe(e, t) {
  e && (typeof e == "object" || typeof e == "function") ? V.set(e, t) : B = t;
}
function H(e) {
  if (!e || typeof e != "object")
    return null;
  const t = e.responseBody && e.responseBody.error;
  return t ? { message: t.message || null, code: t.code != null ? t.code : t.status } : e.status === "0" || e.status === 0 ? { message: e.statusMessage || null, code: e.status } : null;
}
function O(e, t) {
  if (e instanceof Error)
    return e;
  const n = H(e);
  let o = n && n.message;
  !o && typeof e == "string" && (o = e), !o && e && typeof e == "object" && typeof e.message == "string" && (o = e.message);
  const r = new Error(o || t || ye);
  return n && n.code != null && (r.code = n.code), r.response = e, r;
}
function Ae(e) {
  const t = e && e.responseBody;
  return t && typeof t == "object" && "body" in t ? t.body == null ? {} : t.body : t ?? e ?? {};
}
function We(e, t, n) {
  const o = n || {}, r = typeof o.unwrap == "function" ? o.unwrap : Ae;
  function l(i, a, s) {
    const c = t ? t + "." + i : i, d = o.callOptions || s ? { ...o.callOptions || {}, ...s || {} } : void 0, u = () => new Promise((p, y) => {
      if (!e || typeof e.callService != "function") {
        y(new Error("ServiceProxy indisponível."));
        return;
      }
      let _;
      try {
        _ = d ? e.callService(c, a || {}, d) : e.callService(c, a || {});
      } catch (h) {
        y(O(h, o.errorMessage));
        return;
      }
      Promise.resolve(_).then((h) => {
        if (H(h)) {
          y(O(h, o.errorMessage));
          return;
        }
        p(r(h));
      }, (h) => y(O(h, o.errorMessage)));
    }), f = Ce(e).then(u, u);
    return Oe(e, f.then(() => {
    }, () => {
    })), f;
  }
  return l.request = (i, a, s) => l(i, { request: a === void 0 ? {} : a }, s), l;
}
function Ie(e) {
  if (e == null || e === "")
    return null;
  if (typeof e != "string")
    return e;
  try {
    return JSON.parse(e);
  } catch {
    return null;
  }
}
function Je(e) {
  const t = e || {};
  if (!t.call || typeof t.call.request != "function")
    throw new Error("createServerStore: informe `call` (createServiceCaller).");
  if (!t.screen)
    throw new Error("createServerStore: informe `screen` (codigo da tela).");
  const n = { load: "obterPreferencias", save: "salvarPreferencia", restore: "restaurarPreferencia", ...t.methods || {} };
  let o = null;
  function r() {
    return o || (o = t.call.request(n.load, { tela: t.screen }).then((a) => ({
      valores: { ...a && a.valores || {} },
      origem: { ...a && a.origem || {} },
      podeGlobal: !!(a && a.podeGlobal)
    }), (a) => {
      throw o = null, a;
    })), o;
  }
  const l = (a) => a && a.scope === "global" ? "G" : "U", i = {
    get(a) {
      return r().then((s) => {
        const c = Ie(s.valores[a]);
        return c != null || !t.fallback || typeof t.fallback.get != "function" ? c : Promise.resolve(t.fallback.get(a)).then((d) => d == null ? null : i.set(a, d).then(() => d, () => d), () => null);
      });
    },
    set(a, s, c) {
      const d = JSON.stringify(s ?? {}), u = l(c);
      return t.call.request(n.save, { tela: t.screen, chave: a, valor: d, escopo: u }).then(() => {
        if (o)
          return o.then((f) => {
            (u === "U" || f.origem[a] !== "U") && (f.valores[a] = d, f.origem[a] = u);
          }, () => {
          });
      });
    },
    remove(a, s) {
      const c = l(s);
      return t.call.request(n.restore, { tela: t.screen, chave: a, escopo: c }).then(() => {
        o = null;
      });
    },
    canShare() {
      return r().then((a) => a.podeGlobal, () => !1);
    },
    origin(a) {
      return r().then((s) => s.origem[a] || null, () => null);
    },
    reload() {
      o = null;
    }
  };
  return i;
}
const G = "dk-data-grid-col-widths-", Te = "dk-";
function K(e, t, n) {
  const o = n || T();
  if (!o)
    return !1;
  try {
    const r = o.getItem(e);
    if (r != null && o.getItem(t) == null)
      return o.setItem(t, r), !0;
  } catch {
  }
  return !1;
}
function Ee(e, t, n) {
  return t ? K(t + e, G + e, n) : !1;
}
function Ze(e) {
  const t = e || {}, n = t.storage || T(), o = [];
  if (!n)
    return o;
  const r = [];
  try {
    for (let i = 0; i < n.length; i++)
      r.push(n.key(i));
  } catch {
    return o;
  }
  return (t.gridPrefixes || []).forEach((i) => {
    r.forEach((a) => {
      if (a && i && a.indexOf(i) === 0) {
        const s = a.slice(i.length);
        Ee(s, i, n) && o.push(G + s);
      }
    });
  }), (Array.isArray(t.keys) ? t.keys : Object.keys(t.keys || {}).map((i) => ({ legacy: i, key: t.keys[i] }))).forEach((i) => {
    i && K(i.legacy, i.key, n) && o.push(i.key);
  }), o;
}
function A(e) {
  try {
    return JSON.parse(e);
  } catch {
    return e;
  }
}
function $e(e, t, n) {
  const o = Te + (e || "screen") + ":", r = t || {}, l = () => n && n.storage || T(), i = (a, s) => {
    try {
      l() && l().setItem(o + a, JSON.stringify(s));
    } catch {
    }
  };
  return {
    get(a) {
      try {
        const s = l();
        if (!s)
          return Promise.resolve(null);
        const c = s.getItem(o + a);
        if (c != null)
          return Promise.resolve(A(c));
        const d = r[a], u = typeof d == "string" ? d : d && d.key, f = u ? s.getItem(u) : null;
        if (f == null)
          return Promise.resolve(null);
        const p = d && typeof d.transform == "function" ? d.transform(A(f)) : A(f);
        return p != null && i(a, p), Promise.resolve(p ?? null);
      } catch {
        return Promise.resolve(null);
      }
    },
    set(a, s) {
      return i(a, s), Promise.resolve();
    },
    remove(a) {
      try {
        l() && l().removeItem(o + a);
      } catch {
      }
      return Promise.resolve();
    }
  };
}
const Qe = "0.2.0";
export {
  Q as FIELD_TYPES,
  G as GRID_WIDTHS_PREFIX,
  P as ICON_GLYPHS,
  S as ION_TO_DK,
  Z as TAB_ICONS,
  J as TOOLBAR_ACTIONS,
  Qe as VERSION,
  $e as createLocalStoreWithLegacy,
  Je as createServerStore,
  We as createServiceCaller,
  te as descriptionFieldFor,
  Be as fromColumnConfig,
  ge as fromCreateTabData,
  Le as fromDateType,
  ue as fromFilterValues,
  qe as fromGridColumns,
  me as fromLayoutTabs,
  _e as fromListOptions,
  Y as fromSearchItem,
  Fe as fromSearchItems,
  Ne as fromTelaLayout,
  F as isFixedTab,
  Ye as linkedTabsFromConfiguracao,
  $ as mapDateType,
  ee as mapFieldType,
  le as mapFilterType,
  b as mapIonIcon,
  Pe as mapToListOptions,
  Ee as migrateGridWidths,
  Ze as migrateLegacyStorage,
  K as migrateStorageKey,
  xe as registerIcons,
  oe as rowKey,
  Ue as schemaFromConfiguracao,
  je as schemaFromRenderizarTela,
  Ve as toColumnConfig,
  E as toDynamicField,
  ke as toFieldGroups,
  Ge as toFieldLayoutEditorOptions,
  He as toFilterPanelOptions,
  ae as toFilterSections,
  de as toFilterValues,
  we as toFormToolbarActions,
  De as toFormToolbarState,
  ne as toGridColumns,
  ze as toGridOptions,
  N as toIonIcon,
  fe as toLayoutTabs,
  Xe as toLazyColumns,
  ve as toLazySection,
  Ke as toLazySections,
  L as toListOptions,
  W as toMenuItems,
  Re as toPaginationOptions,
  C as toSearchItems,
  Me as toSearchModalOptions,
  O as toServiceError,
  he as toSourceField,
  pe as toSourceItem,
  Ae as unwrapResponse
};
//# sourceMappingURL=dev-kit-ui-sankhya.js.map
