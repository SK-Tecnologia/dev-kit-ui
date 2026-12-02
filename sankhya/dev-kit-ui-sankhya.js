const U = "[dev-kit-ui-sankhya]";
function k(...e) {
  const t = typeof console < "u" ? console : null;
  t && typeof t.warn == "function" && t.warn(U, ...e);
}
function f(e, ...t) {
  if (e) {
    for (const r of t)
      if (e[r] != null)
        return e[r];
  }
}
function g(e) {
  return e === !0 || e === "S" || e === "s" || e === "true" || e === 1 || e === "1" || e === "Y";
}
function Y(e, t) {
  return (e.ordem || 0) - (t.ordem || 0);
}
function b(e) {
  return (e || []).slice().sort(Y);
}
function W() {
  return (typeof globalThis < "u" ? globalThis : {}).DevKitUI || null;
}
function T() {
  try {
    return typeof globalThis < "u" && globalThis.localStorage || null;
  } catch {
    return null;
  }
}
function y(e) {
  return (Array.isArray(e) ? e : e && (e.itens || e.items) || []).map((r) => {
    const o = { code: f(r, "code", "cod", "codigo"), description: f(r, "description", "desc", "descricao") }, n = f(r, "hiddenId", "id_oculto", "idOculto");
    n != null && (o.hiddenId = n);
    const i = f(r, "values", "valores");
    return i && typeof i == "object" && (o.values = i), o;
  });
}
function J(e) {
  const t = { cod: e.code, desc: e.description };
  return e.hiddenId != null && (t.id_oculto = e.hiddenId), t;
}
function Me(e) {
  return (e || []).map(J);
}
function De(e) {
  const t = { ...e };
  return delete t.itens, delete t.onSelect, delete t.onSearch, t.items = y(e.items || e.itens || []), e.onSelect && (t.onSelect = (r) => {
    e.onSelect(r.code, r.description, r.hiddenId, r.context);
  }), e.onSearch && (t.onSearch = (r, o) => {
    const n = e.onSearch(r, o);
    return n && typeof n.then == "function" ? n.then((i) => i == null ? i : y(i)) : n == null ? n : y(n);
  }), t;
}
function w(e) {
  return (e || []).map((t) => ({ value: f(t, "value", "valor"), label: f(t, "label", "descricao") }));
}
function Le(e) {
  return (e || []).map((t) => ({ valor: t.value, descricao: t.label }));
}
function Re(e) {
  return Object.keys(e || {}).map((t) => ({ value: t, label: e[t] }));
}
function Z(e) {
  return (e || []).map((t) => ({ ...t, id: t.id, label: f(t, "label", "descricao", "titulo") }));
}
const $ = Object.freeze({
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
function xe(e) {
  const t = {};
  return Object.keys(e || {}).forEach((r) => {
    typeof e[r] == "function" && (t[$[r] || r] = e[r]);
  }), t;
}
function ke(e) {
  const t = e.aba || {}, r = e.estado || {};
  return {
    readOnly: !!t.somenteLeitura,
    hideAdd: !!t.bloqueiaNovo,
    hideDelete: !!t.bloqueiaExcluir,
    hasForm: !!e.temFormulario,
    formMode: !!e.emFormulario,
    hasRecord: !!e.temRegistroSelecionado,
    total: (r.itens || []).length,
    currentIndex: r.indiceAtual || 0,
    menuOpen: !!e.menuAberto,
    hideConfig: e.semEngrenagem === !0,
    menuItems: Z(e.botoesAcao)
  };
}
function qe(e) {
  const t = { page: e.pagina, pageSize: e.tamanhoPagina, total: e.total };
  return e.tamanhos && (t.pageSizes = e.tamanhos), e.onMudarPagina && (t.onPageChange = (r) => {
    e.onMudarPagina(r.page, r.pageSize);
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
}), E = {};
Object.keys(S).forEach((e) => {
  E[S[e]] || (E[S[e]] = e);
});
const Q = Object.freeze([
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
].map((e) => S[e])), D = Object.freeze({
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
function q() {
  const e = W();
  return e && e.icons ? e.icons : null;
}
function ze(e) {
  const t = e || q();
  if (!t || typeof t.registerIcon != "function" || typeof t.iconSvg != "function")
    return [];
  const r = [];
  return Object.keys(D).forEach((o) => {
    t.iconSvg(o) || (t.registerIcon(o, D[o]), r.push(o));
  }), r;
}
function v(e) {
  if (!e)
    return e;
  const t = S[e] || e, r = q();
  return r && typeof r.iconSvg == "function" && !r.iconSvg(t) && k("icone sem glifo na lib:", e), t;
}
function z(e) {
  return e && (E[e] || e);
}
const ee = Object.freeze([
  Object.freeze({ code: "factory", label: "Fábrica / indústria", icon: "level-factory" }),
  Object.freeze({ code: "list", label: "Área / lista", icon: "level-list" }),
  Object.freeze({ code: "cube", label: "Cubo / centro", icon: "level-cube" }),
  Object.freeze({ code: "construct", label: "Chave / sistema", icon: "level-construct" }),
  Object.freeze({ code: "settings", label: "Engrenagem / equipamento", icon: "level-settings" })
]), te = Object.freeze({
  business: "factory",
  storefront: "factory",
  map: "list",
  "git-network": "construct",
  layers: "cube",
  "hardware-chip": "settings",
  "fa-building": "factory",
  "fa-industry": "factory",
  "fa-map": "list",
  "fa-screwdriver-wrench": "construct",
  "fa-diagram-project": "construct",
  "fa-gear": "settings",
  "fa-cog": "settings",
  "fa-puzzle-piece": "cube",
  "fa-list": "list",
  "fa-cube": "cube",
  "fa-wrench": "construct",
  "git-network-outline": "construct",
  "layers-outline": "cube",
  "hardware-chip-outline": "settings",
  "business-outline": "factory",
  "storefront-outline": "factory",
  "list-outline": "list",
  "cube-outline": "cube",
  "settings-outline": "settings",
  "construct-outline": "construct"
}), I = {};
ee.forEach((e) => {
  I[e.code] = e;
});
function Ne(e) {
  const t = e == null ? "" : String(e).trim(), r = I[t] || I[te[t]];
  return r ? r.icon : "level-factory";
}
const L = {
  DATA: "date",
  DATA_HORA: "datetime",
  HORA: "time",
  date: "date",
  datetime: "datetime",
  time: "time"
}, R = { date: "DATA", datetime: "DATA_HORA", time: "HORA" };
function oe(e) {
  const t = L[e] || L[String(e || "").toUpperCase()];
  return t || (k("tipo de data desconhecido:", e), "date");
}
function Ve(e) {
  return R[e] || R[oe(e)];
}
const re = Object.freeze({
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
function N(e, t) {
  const r = f(e, "nomeCampo", "codCampo", "field"), o = t || {};
  if (o.forceDatetime && o.forceDatetime.indexOf(r) >= 0)
    return "datetime";
  if (o.booleanFields && o.booleanFields.indexOf(r) >= 0)
    return "boolean";
  if (e.pesquisa)
    return "lookup";
  const n = String(e.tipo || e.dataType || "").toUpperCase();
  return re[n] || "text";
}
function F(e, t) {
  const r = N(e, t), o = {
    field: f(e, "nomeCampo", "codCampo", "field"),
    label: f(e, "rotulo", "label", "descricao"),
    type: r,
    required: g(e.obrigatorio),
    readOnly: g(e.somenteLeitura) || g(e.protegido),
    group: e.grupo || null,
    order: e.ordem,
    visible: e.visivel !== !1 && e.visivel !== "N",
    _source: e
  };
  e.valorPadrao != null && e.tipoValorPadrao !== "NENHUM" && (o.defaultValue = e.valorPadrao);
  const n = e.opcoesCombo || e.opcoes;
  return n && (o.options = w(n)), r === "boolean" && (o.trueValue = "S", o.falseValue = "N"), o;
}
function je(e, t) {
  return (e || []).map((r) => ({
    title: r.titulo || void 0,
    fields: (r.campos || []).map((o) => F(o, t))
  }));
}
function Be(e, t) {
  const r = {};
  return { layout: { tabs: (Array.isArray(e) ? e : e && e.abas || []).map((i) => {
    const l = b(i.campos).map((a) => {
      const s = F(a, t);
      return r[s.field] = s, s;
    });
    return {
      id: i.codigo,
      title: i.titulo,
      order: i.ordem,
      visible: i.ativo !== !1,
      icon: v(i.icone),
      fields: l,
      _source: i
    };
  }) }, fieldsByName: r };
}
function ne(e) {
  return /^COD./.test(e || "") ? "DESCR" + e.slice(3) : null;
}
function ie(e) {
  return (t) => t == null ? t : t[e];
}
function le(e, t) {
  const r = t && t.html || [];
  return (e || []).map((o) => {
    if (o.field && !o.codCampo)
      return o;
    const n = { field: o.codCampo, label: o.label, order: o.ordem, visible: o.visivel !== !1, editable: !!o.editavel };
    return o.ordenavel != null && (n.sortable = o.ordenavel !== !1), o.larguraPadrao != null && (n.defaultWidth = o.larguraPadrao), o.formatar && (n.format = o.formatar), (o.html || r.indexOf(o.codCampo) >= 0) && (n.html = !0), n;
  });
}
function Ge(e) {
  return (e || []).map((t) => {
    const r = { codCampo: t.field, label: t.label, ordem: t.order, visivel: t.visible !== !1, editavel: !!t.editable };
    return t.format && (r.formatar = t.format), r;
  });
}
const ae = {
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
function He(e, t) {
  const r = {};
  return Object.keys(e || {}).forEach((o) => {
    o === "colunas" || o === "columns" ? r.columns = le(e[o], t) : o === "chaveLinha" ? r.getRowKey = typeof e[o] == "string" ? ie(e[o]) : e[o] : r[ae[o] || o] = e[o];
  }), r;
}
function x(e) {
  return (e || []).map((t) => ({ field: t.codCampo, label: t.label, order: t.ordem, visible: t.visivel !== !1 }));
}
function Ke(e) {
  const t = { columns: x(e && e.colunas), showOnlySelected: !!(e && e.mostrarSomenteSelecionadas) };
  return e && e.colunasPadrao && (t.defaultColumns = x(e.colunasPadrao)), t;
}
function Xe(e) {
  return {
    colunas: (e && e.columns || []).map((t) => {
      const r = { codCampo: t.field, ordem: t.order, visivel: t.visible !== !1 };
      return t.label != null && (r.label = t.label), r;
    }),
    mostrarSomenteSelecionadas: !!(e && e.showOnlySelected)
  };
}
const se = { lista: "list", periodo: "period", pesquisa: "lookup", texto: "text", numero: "number", data: "date" };
function ce(e) {
  return se[e] || e || "text";
}
function ue(e) {
  return (e || []).map((t) => ({
    title: t.titulo,
    fields: (t.campos || []).map((r) => {
      const o = { field: r.codCampo, label: r.label, type: ce(r.tipo) };
      return r.obrigatorio && (o.required = !0), r.opcoes && (o.options = w(r.opcoes)), r.pesquisarFn && (o.search = (n) => Promise.resolve(r.pesquisarFn(n)).then(y)), o;
    })
  }));
}
const de = { Start: "Inicio", End: "Fim", Description: "_DESC" }, fe = { Inicio: "Start", Fim: "End", _DESC: "Description" };
function me(e) {
  const t = {};
  return Object.keys(e || {}).forEach((r) => {
    const o = /^(.+?)(Start|End|Description)$/.exec(r);
    t[o ? o[1] + de[o[2]] : r] = e[r];
  }), t;
}
function pe(e) {
  const t = {};
  return Object.keys(e || {}).forEach((r) => {
    const o = /^(.+?)(Inicio|Fim|_DESC)$/.exec(r);
    t[o ? o[1] + fe[o[2]] : r] = e[r];
  }), t;
}
function Ue(e, t) {
  const r = !t || t.legacyValues !== !1, o = { sections: ue(e.secoes) };
  return e.pesquisaLookup && (o.searchModal = e.pesquisaLookup), e.valoresIniciais && (o.initialValues = pe(e.valoresIniciais)), e.botoesRodape && (o.footerButtons = e.botoesRodape.map((n) => ({ label: n.label, icon: v(n.icone), onClick: n.onClick }))), e.onAplicar && (o.onApply = (n) => {
    e.onAplicar(r ? me(n) : n);
  }), o;
}
function _(e) {
  return e.origem != null ? e.origem === "FIXA" : !/^ABA_\d+$/.test(String(e.codigo || ""));
}
function he(e, t) {
  const r = t && t.isFixed || _;
  return {
    tabs: b(e).map((o) => {
      const n = {
        id: o.codigo,
        title: o.titulo,
        order: o.ordem,
        visible: o.ativo !== !1,
        hasFields: o.temCampos !== !1,
        removable: !r(o),
        fields: b(o.campos).map((i) => {
          const l = i.tipoValorPadrao == null ? i.valorPadrao != null : i.tipoValorPadrao === "FIXO";
          return {
            field: f(i, "nomeCampo", "codCampo"),
            label: i.label || "",
            order: i.ordem,
            visible: i.visivel !== !1,
            group: i.grupo || null,
            required: g(i.obrigatorio),
            readOnly: g(i.protegido),
            defaultValue: l && i.valorPadrao != null && i.valorPadrao !== "" ? String(i.valorPadrao) : null,
            _source: i
          };
        }),
        _source: o
      };
      return o.icone && (n.icon = v(o.icone)), n;
    })
  };
}
function be(e, t) {
  const r = t || {}, o = r.now ? r.now() : Date.now(), n = Array.isArray(e) ? e : e && e.tabs || [];
  let i = r.fieldKey || null;
  return i || n.some((l) => (l.fields || []).some((a) => a._source ? (i = a._source.nomeCampo != null ? "nomeCampo" : "codCampo", !0) : !1)), i = i || "nomeCampo", n.map((l, a) => {
    const s = { ...l._source || {} };
    return s.codigo = l._source ? s.codigo != null ? s.codigo : l.id : /^new-tab-/.test(String(l.id)) ? "ABA_" + (o + a) : l.id, s.titulo = l.title, s.ordem = l.order != null ? l.order : a + 1, s.ativo = l.visible !== !1, l.icon != null ? s.icone = z(l.icon) : "icone" in s && (s.icone = null), l.hasFields === !1 && (s.temCampos = !1), s.campos = (l.fields || []).map((c, d) => {
      const u = { ...c._source || {} }, m = c._source ? u.nomeCampo != null ? "nomeCampo" : "codCampo" : i;
      u[m] = c.field, u.label = c.label, u.ordem = c.order != null ? c.order : d + 1, u.visivel = c.visible !== !1, u.grupo = c.group || null, u.obrigatorio = !!c.required, u.protegido = !!c.readOnly;
      const p = c.defaultValue != null && c.defaultValue !== "" ? String(c.defaultValue) : null;
      return u.tipoValorPadrao = p != null ? "FIXO" : "NENHUM", u.valorPadrao = p, u;
    }), s;
  });
}
function ge(e) {
  return { id: e.codigo, label: e.codigo, description: e.descricao };
}
function ve(e) {
  return { field: e.codigo, label: e.descricao || e.codigo };
}
function ye(e) {
  return {
    titulo: e.title,
    tabela: e.source ? e.source.id : null,
    colChave: e.keyField || null,
    icone: z(e.icon) || null
  };
}
function Ye(e, t) {
  const r = t || {}, o = {
    title: e.titulo,
    fieldScope: r.fieldScope || (e.pesquisarTabelas || e.criarAba ? "perTab" : "shared")
  };
  return o.fieldScope === "perTab" && (o.tabIcons = Q.slice()), e.colChavePadrao && (o.defaultKeyField = e.colChavePadrao), e.permiteSemTabela && (o.allowCreateWithoutSource = !0), e.carregar && (o.load = (n) => {
    e.carregar((i, l) => {
      i == null ? n(null, l) : n(he(i, r));
    });
  }), e.salvar && (o.save = (n, i, l) => {
    e.salvar(be(n, r), i, l);
  }), e.pesquisarTabelas && (o.searchSources = (n, i) => {
    e.pesquisarTabelas(n, (l) => {
      i((l || []).map(ge));
    });
  }), e.listarCamposTabela && (o.listSourceFields = (n, i) => {
    e.listarCamposTabela(n && n.id != null ? n.id : n, (l) => {
      i((l || []).map(ve));
    });
  }), e.criarAba && (o.onCreateTab = (n, i, l) => {
    e.criarAba(ye(n), () => {
      i();
    }, l);
  }), o;
}
const Se = {
  withSource: "Aba personalizada - {source}",
  withoutSource: "Aba personalizada - sem tabela vinculada ainda"
};
function Ce(e, t) {
  const r = { ...Se, ...t && t.texts || {} };
  return {
    id: e.codigo,
    title: e.titulo,
    subtitle: e.tabela ? r.withSource.replace("{source}", e.tabela) : r.withoutSource,
    icon: v(e.icone) || t && t.defaultIcon || "table",
    _source: e
  };
}
function We(e, t) {
  return b((e || []).filter((r) => r.ativo !== !1)).map((r) => Ce(r, t));
}
function Je(e) {
  return b((e || []).filter((t) => t.visivel !== !1)).map((t, r) => ({ field: t.codCampo || t.nomeCampo, label: t.label, order: r + 1 }));
}
function P(e) {
  return Array.isArray(e) ? e : e && e.abas || [];
}
function V(e, t) {
  const r = t || {}, o = F(e, r);
  if (o.type === "lookup") {
    const n = e.campoDescricao || (typeof r.descriptionField == "function" ? r.descriptionField : ne)(o.field);
    n && (o.descriptionField = n);
  }
  return o.order == null && delete o.order, r.keepSource === !1 && delete o._source, o;
}
function Oe(e, t, r) {
  const o = { id: String(e.codigo), title: e.titulo, order: e.ordem != null ? e.ordem : t + 1 };
  return e.icone && (o.icon = v(e.icone)), e.ativo === !1 && (o.visible = !1), e.tipoExibicao != null && (o.display = e.tipoExibicao), o.removable = !_(e), (!r || r.keepSource !== !1) && (o._source = e), o;
}
function j(e, t) {
  const r = [], o = e.map((n, i) => {
    const l = Oe(n, i, t);
    return b(n.campos).forEach((a) => {
      const s = V(a, t);
      s.field == null || s.field === "" || (s.tab = l.id, r.push(s));
    }), l;
  });
  return { fields: r, tabs: o };
}
function Ze(e, t) {
  return j(P(e), t);
}
function $e(e, t) {
  return j(P(e), t);
}
function Qe(e, t) {
  const r = t || {};
  return P(e).map((o, n) => {
    const i = {
      id: String(o.codigo),
      title: o.titulo,
      visible: o.ativo !== !1,
      order: o.ordem != null ? o.ordem : n + 1,
      readOnly: !!o.somenteLeitura,
      removable: !_(o)
    };
    return o.icone && (i.icon = v(o.icone)), o.temCampos !== !1 && (i.fields = b(o.campos).map((l) => V(l, r)).filter((l) => l.field != null && l.field !== "")), r.keepSource !== !1 && (i._source = o), typeof r.handlers == "function" && Object.assign(i, r.handlers(o) || {}), i;
  });
}
const Ae = "Falha na comunicação com o servidor.", B = /* @__PURE__ */ new WeakMap();
let G = Promise.resolve();
function Ee(e) {
  return e && (typeof e == "object" || typeof e == "function") ? B.get(e) || Promise.resolve() : G;
}
function Ie(e, t) {
  e && (typeof e == "object" || typeof e == "function") ? B.set(e, t) : G = t;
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
  const r = H(e);
  let o = r && r.message;
  !o && typeof e == "string" && (o = e), !o && e && typeof e == "object" && typeof e.message == "string" && (o = e.message);
  const n = new Error(o || t || Ae);
  return r && r.code != null && (n.code = r.code), n.response = e, n;
}
function Te(e) {
  const t = e && e.responseBody;
  return t && typeof t == "object" && "body" in t ? t.body == null ? {} : t.body : t ?? e ?? {};
}
function et(e, t, r) {
  const o = r || {}, n = typeof o.unwrap == "function" ? o.unwrap : Te;
  function i(l, a, s) {
    const c = t ? t + "." + l : l, d = o.callOptions || s ? { ...o.callOptions || {}, ...s || {} } : void 0, u = () => new Promise((p, C) => {
      if (!e || typeof e.callService != "function") {
        C(new Error("ServiceProxy indisponível."));
        return;
      }
      let M;
      try {
        M = d ? e.callService(c, a || {}, d) : e.callService(c, a || {});
      } catch (h) {
        C(O(h, o.errorMessage));
        return;
      }
      Promise.resolve(M).then((h) => {
        if (H(h)) {
          C(O(h, o.errorMessage));
          return;
        }
        p(n(h));
      }, (h) => C(O(h, o.errorMessage)));
    }), m = Ee(e).then(u, u);
    return Ie(e, m.then(() => {
    }, () => {
    })), m;
  }
  return i.request = (l, a, s) => i(l, { request: a === void 0 ? {} : a }, s), i;
}
function we(e) {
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
function tt(e) {
  const t = e || {};
  if (!t.call || typeof t.call.request != "function")
    throw new Error("createServerStore: informe `call` (createServiceCaller).");
  if (!t.screen)
    throw new Error("createServerStore: informe `screen` (codigo da tela).");
  const r = { load: "obterPreferencias", save: "salvarPreferencia", restore: "restaurarPreferencia", ...t.methods || {} };
  let o = null;
  function n() {
    return o || (o = t.call.request(r.load, { tela: t.screen }).then((a) => ({
      valores: { ...a && a.valores || {} },
      origem: { ...a && a.origem || {} },
      podeGlobal: !!(a && a.podeGlobal)
    }), (a) => {
      throw o = null, a;
    })), o;
  }
  const i = (a) => a && a.scope === "global" ? "G" : "U", l = {
    get(a) {
      return n().then((s) => {
        const c = we(s.valores[a]);
        return c != null || !t.fallback || typeof t.fallback.get != "function" ? c : Promise.resolve(t.fallback.get(a)).then((d) => d == null ? null : l.set(a, d).then(() => d, () => d), () => null);
      });
    },
    set(a, s, c) {
      const d = JSON.stringify(s ?? {}), u = i(c);
      return t.call.request(r.save, { tela: t.screen, chave: a, valor: d, escopo: u }).then(() => {
        if (o)
          return o.then((m) => {
            (u === "U" || m.origem[a] !== "U") && (m.valores[a] = d, m.origem[a] = u);
          }, () => {
          });
      });
    },
    remove(a, s) {
      const c = i(s);
      return t.call.request(r.restore, { tela: t.screen, chave: a, escopo: c }).then(() => {
        o = null;
      });
    },
    canShare() {
      return n().then((a) => a.podeGlobal, () => !1);
    },
    origin(a) {
      return n().then((s) => s.origem[a] || null, () => null);
    },
    reload() {
      o = null;
    }
  };
  return l;
}
function Fe(e) {
  return (Array.isArray(e) ? e : e && (e.campos || e.fields) || []).filter(Boolean).map((r) => {
    const o = N({ ...r, pesquisa: !1 }), n = {
      field: f(r, "field", "nome", "nomeCampo", "codCampo"),
      label: f(r, "label", "descricao", "rotulo") || f(r, "field", "nome", "nomeCampo", "codCampo"),
      type: o === "lookup" || o === "textarea" ? "text" : o
    }, i = r.options || r.opcoes;
    i && i.length && (n.options = w(i), n.type === "text" && (n.type = "list"));
    const l = r.visible !== void 0 ? r.visible : r.apresentacao;
    return l != null && (n.visible = g(l)), n;
  }).filter((r) => r.field);
}
function ot(e) {
  const t = e || {};
  if (!t.call || typeof t.call.request != "function")
    throw new Error("createLookupSource: informe `call` (createServiceCaller).");
  if (!t.table || !t.field)
    throw new Error("createLookupSource: informe `table` e `field`.");
  const r = { search: "pesquisar", fields: "camposPesquisa", ...t.methods || {} }, o = {
    search(n, i) {
      const l = i || {}, a = { tabela: t.table, campo: t.field, termo: n == null ? "" : String(n) };
      return Array.isArray(l.fields) && (a.campos = l.fields), l.limit > 0 && (a.limite = l.limit), Promise.resolve(t.call.request(r.search, a)).then(y);
    },
    searchStoreKey: "pesquisa:" + (t.targetTable || t.table + "." + t.field)
  };
  if (t.title && (o.title = t.title), t.cards !== !1) {
    let n = null;
    o.loadSearchFields = () => (n || (n = Promise.resolve(t.call.request(r.fields, { tabela: t.table, campo: t.field })).then(Fe, (i) => {
      throw n = null, i;
    })), n);
  }
  return o;
}
const K = "dk-data-grid-col-widths-", _e = "dk-";
function X(e, t, r) {
  const o = r || T();
  if (!o)
    return !1;
  try {
    const n = o.getItem(e);
    if (n != null && o.getItem(t) == null)
      return o.setItem(t, n), !0;
  } catch {
  }
  return !1;
}
function Pe(e, t, r) {
  return t ? X(t + e, K + e, r) : !1;
}
function rt(e) {
  const t = e || {}, r = t.storage || T(), o = [];
  if (!r)
    return o;
  const n = [];
  try {
    for (let l = 0; l < r.length; l++)
      n.push(r.key(l));
  } catch {
    return o;
  }
  return (t.gridPrefixes || []).forEach((l) => {
    n.forEach((a) => {
      if (a && l && a.indexOf(l) === 0) {
        const s = a.slice(l.length);
        Pe(s, l, r) && o.push(K + s);
      }
    });
  }), (Array.isArray(t.keys) ? t.keys : Object.keys(t.keys || {}).map((l) => ({ legacy: l, key: t.keys[l] }))).forEach((l) => {
    l && X(l.legacy, l.key, r) && o.push(l.key);
  }), o;
}
function A(e) {
  try {
    return JSON.parse(e);
  } catch {
    return e;
  }
}
function nt(e, t, r) {
  const o = _e + (e || "screen") + ":", n = t || {}, i = () => r && r.storage || T(), l = (a, s) => {
    try {
      i() && i().setItem(o + a, JSON.stringify(s));
    } catch {
    }
  };
  return {
    get(a) {
      try {
        const s = i();
        if (!s)
          return Promise.resolve(null);
        const c = s.getItem(o + a);
        if (c != null)
          return Promise.resolve(A(c));
        const d = n[a], u = typeof d == "string" ? d : d && d.key, m = u ? s.getItem(u) : null;
        if (m == null)
          return Promise.resolve(null);
        const p = d && typeof d.transform == "function" ? d.transform(A(m)) : A(m);
        return p != null && l(a, p), Promise.resolve(p ?? null);
      } catch {
        return Promise.resolve(null);
      }
    },
    set(a, s) {
      return l(a, s), Promise.resolve();
    },
    remove(a) {
      try {
        i() && i().removeItem(o + a);
      } catch {
      }
      return Promise.resolve();
    }
  };
}
const it = "0.3.2";
export {
  re as FIELD_TYPES,
  K as GRID_WIDTHS_PREFIX,
  D as ICON_GLYPHS,
  S as ION_TO_DK,
  ee as LEVEL_ICONS,
  Q as TAB_ICONS,
  $ as TOOLBAR_ACTIONS,
  it as VERSION,
  nt as createLocalStoreWithLegacy,
  ot as createLookupSource,
  tt as createServerStore,
  et as createServiceCaller,
  ne as descriptionFieldFor,
  Xe as fromColumnConfig,
  ye as fromCreateTabData,
  Ve as fromDateType,
  me as fromFilterValues,
  Ge as fromGridColumns,
  be as fromLayoutTabs,
  Le as fromListOptions,
  J as fromSearchItem,
  Me as fromSearchItems,
  Be as fromTelaLayout,
  _ as isFixedTab,
  Qe as linkedTabsFromConfiguracao,
  oe as mapDateType,
  N as mapFieldType,
  ce as mapFilterType,
  v as mapIonIcon,
  Ne as mapLevelIcon,
  Re as mapToListOptions,
  Pe as migrateGridWidths,
  rt as migrateLegacyStorage,
  X as migrateStorageKey,
  ze as registerIcons,
  ie as rowKey,
  $e as schemaFromConfiguracao,
  Ze as schemaFromRenderizarTela,
  Ke as toColumnConfig,
  F as toDynamicField,
  je as toFieldGroups,
  Ye as toFieldLayoutEditorOptions,
  Ue as toFilterPanelOptions,
  ue as toFilterSections,
  pe as toFilterValues,
  xe as toFormToolbarActions,
  ke as toFormToolbarState,
  le as toGridColumns,
  He as toGridOptions,
  z as toIonIcon,
  he as toLayoutTabs,
  Je as toLazyColumns,
  Ce as toLazySection,
  We as toLazySections,
  w as toListOptions,
  Z as toMenuItems,
  qe as toPaginationOptions,
  Fe as toSearchFields,
  y as toSearchItems,
  De as toSearchModalOptions,
  O as toServiceError,
  ve as toSourceField,
  ge as toSourceItem,
  Te as unwrapResponse
};
//# sourceMappingURL=dev-kit-ui-sankhya.js.map
