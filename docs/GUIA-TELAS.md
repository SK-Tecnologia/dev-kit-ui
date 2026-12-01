# Guia: tela de cadastro com o CrudScreen

Passo a passo para montar uma tela "listagem + cadastro" com a `@sk-tecnologia/dev-kit-ui`: front (CrudScreen e componentes), campos dinâmicos vindos do dicionário, preferências por usuário e o backend Sankhya que sustenta tudo isso, do XML do dicionário e do Java até a tela (seção 3).

**Telas de referência:** Apontamento de OS, Nota de Manutenção e Ordem de Serviço no addon `modulo-manutecao-skms-all-addon-2` (a OS é a mais completa: menu de ações, abas de tabela, botões adicionais)
- front: `vc/src/main/webapp/html5/MMS_ApontamentoOs/MMS_ApontamentoOs.js`, cerca de 420 linhas, todas de configuração e regra de negócio;
- backend: `model/src/main/java/br/com/sktecnologia/mms/services/` (`CamposDinamicos*`, `PreferenciaTelaService`, `AbasGenericasConfig`, `ApontamentoOsService`).

Referências por componente: [crud-screen](api/crud-screen.md) · [linked-tabs](api/linked-tabs.md) · [field-schema](api/field-schema.md) · [sankhya-adapters](api/sankhya-adapters.md).

---

## 1. Como a tela é montada

```
┌ CrudScreen ──────────────────────────────────────────────────────────────┐
│ FilterPanel │  título / subtítulo                                        │
│ (lateral,   │  ┌ card ───────────────────────────────────────────────┐   │
│  botão de   │  │ FormToolbar  [filtros][abrir/voltar][+][nav][🗑][✓]… ⚙│   │
│  filtros)   │  │ LISTAGEM: DataGrid  +  Pagination                    │   │
│             │  │ CADASTRO: renderHeader (resumo)                      │   │
│             │  │           DynamicPanel (formulário do esquema)       │   │
│             │  │           LinkedTabs (abas de vínculo, CRUD por aba) │   │
│             │  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
store {get, set}  →  'grid' (colunas) · 'form' (layout) · 'linkedTabs' (abas)
```

| Engrenagem | Onde | Abre | Grava |
| --- | --- | --- | --- |
| Listagem | faixa principal | GridColumnConfig | `store.set('grid')` (marcando "para os demais usuários", também no global) |
| Cadastro | faixa principal | FieldLayoutEditor do formulário e/ou das abas (menu quando há os dois) | `store.set('form')` / `store.set('linkedTabs')` ou `linkedTabs.editor.save` |

Regra de ouro: **a tela só declara dados, regras e chamadas de rede**. Layout, toolbar, navegação, validação de obrigatórios, lupa, confirmação de exclusão, toasts e as configurações são do componente.

---

## 2. Passo a passo no front

### Passo 1: carregar a lib

**Addon Sankhya** (script clássico). No `.include` vai o CSS; no `.body`, os scripts, **antes** dos da tela. Os launchers precisam do invólucro `<ignored>…</ignored>`.

```html
<!-- launcher/MINHA_TELA.include -->
<ignored>
    <link rel="stylesheet" href="components/dev-kit-ui/dev-kit-ui.global.css"></link>
    <link rel="stylesheet" href="html5/MINHA_TELA/MINHA_TELA.css"></link>
</ignored>

<!-- launcher/MINHA_TELA.body -->
<ignored>
    <script type="text/javascript" src="components/dev-kit-ui/dev-kit-ui.global.js"></script>
    <script type="text/javascript" src="components/dev-kit-ui/dev-kit-ui-sankhya.global.js"></script>
    <script type="text/javascript" src="html5/MINHA_TELA/services/MinhaTelaApiService.js"></script>
</ignored>
```

Os bundles chegam ao addon por `tools/sync-dev-kit-ui.sh --local <lib>` ou `--cdn <versão>`. O script copia `dev-kit-ui.global.*` e `dev-kit-ui-sankhya.global.js` e grava um `VERSION.txt`.

**ESM/React:**

```js
import {CrudScreen} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';
// React: import {CrudScreen} from '@sk-tecnologia/dev-kit-ui-react';
```

### Passo 2: HTML da tela

Um container só. O CrudScreen é dono dele inteiro.

```html
<div class="flex flex-col h-screen overflow-hidden">
    <div class="flex-1 overflow-auto min-h-0" id="minhaTela"></div>
</div>
```

### Passo 3: fila de chamadas ao servidor (Sankhya)

O `ServiceProxy` **recusa duas chamadas simultâneas**, e a lib carrega abas e listas sob demanda. Por isso, passe todas as chamadas da tela por uma fila:

```js
function proxySerializado(proxy) {
    var fila = Promise.resolve();
    return {
        callService: function () {
            var args = arguments;
            var chamada = fila.then(function () { return proxy.callService.apply(proxy, args); });
            fila = chamada.catch(function () {});
            return chamada;
        }
    };
}
var proxy = proxySerializado(ServiceProxy);
var api = new MinhaTelaApiService(proxy);   // o ApiService da tela usa o mesmo proxy
```

`DevKitUISankhya.createServiceCaller(proxy, 'addon@ControllerSP')` também enfileira e já devolve o `responseBody.body`, transformando os erros em `Error(message)`. Use o **mesmo** `proxy` em todo lugar.

### Passo 4: listagem

```js
var COLUNAS = [
    {field: 'NUMOS', label: 'Número'},
    {field: 'STATUS', label: 'Status', html: true, format: function (l) { return renderStatus(l.STATUS); }},
    {field: 'DTABERTURA', label: 'Abertura', format: function (l) { return formatarData(l.DTABERTURA); }}
];
var FILTROS = [{title: 'Filtros rápidos', fields: [
    {field: 'status', label: 'Situação', type: 'list', options: [{value: 'AB', label: 'Aberta'}]},
    {field: 'dtAbertura', label: 'Período', type: 'period'}      // devolve dtAberturaStart / dtAberturaEnd
]}];

function carregarLista(q) {                                      // q = {page, pageSize, filters, signal}
    return api.listar({status: q.filters.status, pagina: q.page, tamanhoPagina: q.pageSize})
        .then(function (corpo) { return {rows: corpo.linhas || [], total: corpo.total || 0}; });
}
```

- `format` + `html: true` é o caminho para badges; escape o que vier de dado (`DevKitUI.dom.escapeHtml`).
- Datas do FilterPanel chegam como `dd/mm/aaaa`. Converta para ISO no host se o backend pedir.

### Passo 5: cadastro (resumo + formulário)

- **Só resumo, sem formulário** (caso do Apontamento): use `loadRecord` + `renderHeader`.
- **Formulário dinâmico:** passe `loadSchema` (ver passo 7) e `saveRecord`. O CrudScreen monta o DynamicPanel, valida os obrigatórios e chama `saveRecord(data, {isNew})`.

```js
loadRecord: function (row) { return api.buscar(row.NUMOS); },       // registro completo
renderHeader: function (el, ctx) { el.innerHTML = htmlDoResumo(ctx.record); },
saveRecord: function (data, ctx) { return api.salvar(data); },      // devolva o registro salvo
deleteRecords: function (rows) { return api.excluir(rows); },        // confirmação é da lib
validate: function (data) { return data.FIM < data.INICIO ? 'Fim antes do início' : null; }
```

Sem `saveRecord`, não há Adicionar nem Salvar na faixa principal. `allowAdd: false` esconde Adicionar e Duplicar.

### Passo 6: abas de vínculo (LinkedTabs)

Cada aba declara campos e funções. O registro aberto chega em `ctx.context`.

```js
var ABA_ITENS = {
    id: 'ITENS', title: 'Itens', icon: 'layers', order: 1, expanded: true,
    fields: camposDaAba,                                // do esquema (passo 7) ou fixos
    getRowKey: function (l) { return l.SEQUENCIA; },
    load: function (ctx) { return api.listarItens(ctx.context.NUMOS); },
    newRow: function () { return {QTD: 1}; },
    validate: function (row) { return null; },
    save: function (row, ctx) { return api.salvarItem(ctx.context.NUMOS, row); },
    remove: function (rows, ctx) { return api.excluirItens(ctx.context.NUMOS, rows); }
};
var ABA_DOCS = {                                       // corpo próprio (galeria etc.)
    id: 'DOCS', title: 'Documentos', icon: 'file-text',
    render: function (el, ctx) { /* monta; ctx.setCount(n); */ return {reload: fn, destroy: fn}; }
};
```

```js
linkedTabs: {
    display: 'cards',                       // ou 'tabs'
    tabs: [ABA_DOCS],                       // fixas
    loadTabs: carregarAbas,                 // dinâmicas: abas do esquema + abas genéricas do servidor
    editor: {searchSources, listSourceFields, onCreateTab, allowCreateWithoutSource: true,
             save: salvarConfiguracaoAbas}  // grava fora do store (ex.: genéricas no servidor)
}
```

- Aba sem `save` é somente leitura.
- Com `save`, a aba tem grade e formulário, com incluir, duplicar, excluir, salvar e navegar.
- O formulário da aba é "alinhado" por padrão (rótulo à esquerda). Use `fieldLayout: 'grid'` para colunas.
- A engrenagem das abas fica na **faixa principal** do cadastro (`configureIn: 'tabs'` devolve para dentro das abas).

### Passo 7: campos dinâmicos (dicionário)

O backend devolve o esquema por aba do dicionário (`obterEsquema`). O adaptador converte, e a tela só aplica configuração:

```js
function camposDaTabela(tabela) {
    return api.obterEsquema(tabela).then(function (corpo) {
        return DevKitUISankhya.schemaFromRenderizarTela(corpo.abas || []).fields
            .filter(function (f) { return f.visible !== false && !CAMPOS_OCULTOS[f.field]; })   // chave do registro
            .map(function (f) {
                var c = Object.assign({}, f);
                delete c.tab;
                if (CAMPOS_TRAVADOS[c.field]) { c.readOnly = true; }                         // regra da tela
                if (FORMATOS[c.field]) { c.format = FORMATOS[c.field]; }                     // apresentação
                if (c.type === 'lookup' && !c.readOnly) {                                    // lupa genérica
                    Object.assign(c, DevKitUISankhya.createLookupSource({
                        call: camposCaller, table: tabela, field: c.field, title: 'Pesquisa: ' + c.label
                    }));                 // search + loadSearchFields (cartões) + searchStoreKey
                }
                return c;
            });
    });
}
```

- **Do dicionário vêm:** tipo, rótulo, obrigatório, somente leitura, opções de lista, lupa (`campoDescricao` diz onde vem a descrição) e aba.
- **A lupa** (`createLookupSource`, com `camposCaller = createServiceCaller(proxy, CAMPOS)`) dá autocomplete na descrição, código digitado resolvido e pesquisa em cartões com até 8 campos da tabela vinculada, escolhidos na engrenagem. Para a escolha valer em todas as telas, passe `searchStore: DevKitUISankhya.createServerStore({call: prefs, screen: 'DK_PESQUISA'})` ao CrudScreen.
- **Ficam na tela só:** campos a esconder (chave), campos travados por regra, formatos de exibição e as regras (`validate`, `onFieldChange`).
- **Ao gravar**, mande os campos do esquema. O backend aceita só as colunas editáveis do dicionário.
- **Converta** inteiro e lupa numérica para número e vazio para `null` (função `valorParaGravar` do Apontamento).
- **Cache:** guarde o esquema numa variável (uma chamada por tela). O CrudScreen chama `loadTabs` a cada registro aberto.

### Passo 8: preferências por usuário

```js
var preferencias = DevKitUISankhya.createServerStore({
    call: DevKitUISankhya.createServiceCaller(proxy, 'addon@PreferenciaTelaControllerSP'),
    screen: 'MINHA_TELA',
    fallback: DevKitUI.schema.createLocalStore('minha-tela')    // migra o que estava no navegador
});
// new CrudScreen({..., storageKey: 'minha-tela', store: preferencias})
```

Sem `store`, as configurações ficam no `localStorage` (`dk-<storageKey>:<chave>`).

### Passo 9: montar

```js
var tela = new CrudScreen({
    title: 'Minha tela', subtitle: '...', storageKey: 'minha-tela', store: preferencias,
    getRowKey: function (l) { return l.NUMOS; },
    columns: COLUNAS, filters: FILTROS, filtersOpen: true, loadList: carregarLista,
    loadRecord: carregarRegistro, renderHeader: renderizarResumo,
    linkedTabs: {display: 'cards', tabs: [ABA_DOCS], loadTabs: carregarAbas, editor: {...}},
    confirmDialog: new ConfirmDialog(),
    onError: function (m) { Toast.error('Minha tela', m); },
    onSuccess: function (m) { Toast.success('Minha tela', m); }
});
tela.mount(document.getElementById('minhaTela'));
```

Métodos úteis: `reload()`, `openRecord(row)`, `backToList()`, `getRecord()`, `tela.linkedTabs.reload('ITENS')`.

---

## 3. Do Java à tela: passo a passo

O caminho completo de uma tela nova num addon Sankhya, da tabela até o `CrudScreen`. Os exemplos usam uma tela fictícia **Pedido de Peças** (`MMS_TRDPPE`, chave `NUPED`), com uma aba de itens (`MMS_TRDPPI`, chave `NUPED + SEQUENCIA`). Troque os nomes pelos da sua tela.

```
metadados.xml ──► Auto DDL cria a tabela + dicionário (TDDCAM/TDDPCO/TDDOPC/TDDLGC)
      │
      ▼
Repository (NativeSql) ──► Service @Controller (endpoints) ──► *SPBean gerado pelo Add-on Studio
                                                                        │  ServiceProxy.callService('addon@XControllerSP.metodo', {request})
                                                                        ▼
                                           ApiService.js (front) ──► CrudScreen (loadList, loadRecord, saveRecord, linkedTabs...)
```

### 3.1 Dicionário (`datadictionary/`)

Crie um `metadados.xml` por tabela. O Auto DDL cria a tabela e o dicionário que alimenta os **campos dinâmicos**. Tudo o que a tela mostra sai daqui:

```xml
<table name="MMS_TRDPPI" sequenceType="M">
    <description>Item do Pedido de Peças</description>
    <primaryKey><field name="NUPED"/><field name="SEQUENCIA"/></primaryKey>
    <instances><instance name="ItemPedidoPeca"><description>Item do Pedido de Peças</description></instance></instances>
    <fields>
        <field name="NUPED" dataType="INTEIRO" readOnly="S" order="1"><description>Pedido</description></field>
        <field name="SEQUENCIA" dataType="INTEIRO" readOnly="S" order="2"><description>Sequência</description></field>
        <field name="CODPROD" dataType="PESQUISA" targetInstance="Produto" targetField="CODPROD" targetType="INTEIRO"
               required="S" UITabName="__main" order="3"><description>Produto</description></field>
        <field name="QTD" dataType="DECIMAL" required="S" UITabName="__main" order="4"><description>Quantidade</description></field>
        <field name="URGENCIA" dataType="LISTA" size="1" UITabName="__main" order="5">
            <description>Urgência</description>
            <fieldOptions><option value="N">Normal</option><option value="U">Urgente</option></fieldOptions>
        </field>
        <field name="OBS" dataType="CAIXA_TEXTO" UITabName="__main" order="6"><description>Observação</description></field>
        <!-- auditoria: aba "Outras Informações" (a tela esconde e trata como somente leitura) -->
    </fields>
</table>
```

| No XML | Vira na tela |
| --- | --- |
| `dataType` | tipo do campo: `TEXTO` texto, `INTEIRO`/`DECIMAL` número, `DATA`/`DATA_HORA`/`HORA` calendário, `LISTA` select, `PESQUISA` lupa, `CAIXA_TEXTO` área de texto, `CHECKBOX` caixa de marcar |
| `required="S"` | asterisco + validação antes de salvar (o servidor também valida) |
| `readOnly="S"` | campo protegido e fora das colunas gravadas |
| `fieldOptions` | opções da lista |
| `targetInstance` | lupa genérica (ver 4.2 sobre vários campos para a mesma tabela) |
| `UITabName` | aba/agrupamento; `Outras Informações` = auditoria oculta |
| `order` / `description` | ordem e rótulo padrão (o usuário pode mudar pela engrenagem) |

### 3.2 Repository (`domain/repository/`)

Um `@Component` com SQL nativo. Parâmetros sempre nomeados; nome de tabela/coluna só de constante.

```java
@Component
public class PedidoPecaRepository {
    public static final String TABELA = "MMS_TRDPPE";
    public static final String TABELA_ITENS = "MMS_TRDPPI";

    public List<Map<String, Object>> listar(String status, int pagina, int tamanho) throws Exception {
        JdbcWrapper jdbc = JapeFactory.getEntityFacade().getJdbcWrapper();
        jdbc.openSession();
        NativeSql sql = new NativeSql(jdbc);
        try {
            sql.appendSql("SELECT * FROM (SELECT P.*, ROW_NUMBER() OVER (ORDER BY P.NUPED DESC) RN FROM " + TABELA + " P"
                    + " WHERE (:STATUS IS NULL OR P.STATUS = :STATUS)) WHERE RN BETWEEN :INI AND :FIM");
            sql.setNamedParameter("STATUS", status);
            sql.setNamedParameter("INI", (pagina - 1) * tamanho + 1);
            sql.setNamedParameter("FIM", pagina * tamanho);
            return lerLinhas(sql.executeQuery());          // ResultSet -> List<Map> (CLOB como String)
        } finally {
            NativeSql.releaseResources(sql);
            JdbcWrapper.closeSession(jdbc);
        }
    }
    // contar(...), buscar(nuPed), listarItens(nuPed), inserirItem/atualizarItem/excluirItem(...)
}
```

### 3.3 DTOs (`domain/dto/`)

Um request por endpoint (o front manda `{request: {...}}`), validado com Bean Validation; respostas simples com Lombok.

```java
@Data
public class ListarPedidosRequest {
    private String status;
    @NotNull private Integer pagina;
    @NotNull private Integer tamanhoPagina;
}

@Data
public class SalvarItemPedidoRequest {
    @NotEmpty(message = "Informe a linha a gravar.")
    private Map<String, Object> linha;        // NUPED + SEQUENCIA (edição) + campos do esquema
}

@Data @NoArgsConstructor @AllArgsConstructor
public class ResultadoPaginadoResponse {
    private List<Map<String, Object>> linhas;
    private int total;
}
```

### 3.4 Service com endpoints (`services/`)

```java
@Controller(serviceName = "PedidoPecaControllerSP", transactionType = EJBTransactionType.Required)
public class PedidoPecaService {

    private final PedidoPecaRepository repository;
    private final CamposDinamicosCatalogo catalogo;      // colunas editáveis do dicionário
    private final UsuarioSessao usuarioSessao;           // usuário SEMPRE da sessão

    @Inject
    public PedidoPecaService(PedidoPecaRepository repository, CamposDinamicosCatalogo catalogo, UsuarioSessao usuarioSessao) {
        this.repository = repository;
        this.catalogo = catalogo;
        this.usuarioSessao = usuarioSessao;
    }

    public ResultadoPaginadoResponse listar(@Valid ListarPedidosRequest r) throws Exception {
        return comSessaoJape(() -> new ResultadoPaginadoResponse(
                repository.listar(r.getStatus(), r.getPagina(), r.getTamanhoPagina()), repository.contar(r.getStatus())));
    }

    public SalvarVinculadoResponse salvarItem(@Valid SalvarItemPedidoRequest r) throws Exception {
        return comSessaoJape(() -> {
            Set<String> editaveis = catalogo.colunasEditaveis(PedidoPecaRepository.TABELA_ITENS);
            r.getLinha().keySet().removeIf(c -> !"NUPED".equals(c) && !"SEQUENCIA".equals(c) && !editaveis.contains(c));
            validarRegras(r.getLinha());                  // regra de negócio fica no servidor
            return gravar(r.getLinha());
        });
    }

    // ---- tudo abaixo PRIVATE: método não privado de @Controller vira endpoint ----
    private void validarRegras(Map<String, Object> linha) { /* ... */ }
    private SalvarVinculadoResponse gravar(Map<String, Object> linha) throws Exception { /* ... */ return null; }

    private <T> T comSessaoJape(JapeCallable<T> callable) throws Exception {
        JapeSession.SessionHandle sessao = JapeSession.open();
        try { return callable.call(); } finally { JapeSession.close(sessao); }
    }
    @FunctionalInterface private interface JapeCallable<T> { T call() throws Exception; }
}
```

Para os campos dinâmicos, acrescente a tabela em `CamposDinamicosCatalogo.TABELAS_PERMITIDAS`. Os endpoints `obterEsquema` e `pesquisar` do `CamposDinamicosControllerSP` passam a servir essa tabela. Se a lupa não sair do dicionário, registre-a em `LookupDinamicoRegistry`.

### 3.5 Testes Java

JUnit 5 + Mockito: o repository com `mockConstruction(NativeSql.class)` (confere SQL e parâmetros), e o service com `mockStatic(JapeSession.class)` e os repositories mockados. Modelos: `TelaConfigRepositoryTest`, `CamposDinamicosCatalogoTest`, `ApontamentoOsServiceTest`. Rode a suíte inteira antes do deploy.

### 3.6 Build e endpoints gerados

O build do Add-on Studio gera um `*SPBean` por `@Controller`. **Confira que só os endpoints viraram serviço:**

```bash
grep -n "public void" model/ejbsrc/br/com/sktecnologia/mms/services/PedidoPecaControllerSPBean.java
```

### 3.7 Tela no menu (`datadictionary/menu.xml`)

```xml
<ui id="mms_form_pedidopeca" resourceId="mms.pedidopeca" url="/$ctx/MMS_PedidoPeca.xhtml5" description="Pedido de Peças"/>
```

Arquivos do front em `vc/src/main/webapp/html5/MMS_PedidoPeca/`: `MMS_PedidoPeca.html`, `MMS_PedidoPeca.js`, `MMS_PedidoPeca.css`, `services/PedidoPecaApiService.js`, `launcher/MMS_PedidoPeca.include` e `launcher/MMS_PedidoPeca.body` (ver passo 1).

### 3.8 ApiService (front): o elo com o Java

Um método por endpoint, sempre com o envelope `{request: ...}`; erros viram `Error(message)`:

```js
var SERVICE = 'modulo-manutencao-skms-all-addon@PedidoPecaControllerSP';
var CAMPOS = 'modulo-manutencao-skms-all-addon@CamposDinamicosControllerSP';
function corpo(r) { return (r && r.responseBody && r.responseBody.body) || {}; }
function erro(e) {
    var m = e && e.responseBody && e.responseBody.error && e.responseBody.error.message;
    return Promise.reject(new Error(m || 'Falha na comunicação com o servidor.'));
}
function PedidoPecaApiService(proxy) { this.proxy = proxy; }          // proxy SERIALIZADO (passo 3)
PedidoPecaApiService.prototype.listar = function (req) {
    return this.proxy.callService(SERVICE + '.listar', {request: req}).then(corpo).catch(erro);
};
PedidoPecaApiService.prototype.salvarItem = function (linha) {
    return this.proxy.callService(SERVICE + '.salvarItem', {request: {linha: linha}}, {ignorePopUpErrorMsgs: true})
        .then(corpo).catch(erro);
};
PedidoPecaApiService.prototype.obterEsquema = function (tabela) {
    return this.proxy.callService(CAMPOS + '.obterEsquema', {request: {tabela: tabela}}).then(corpo).catch(erro);
};
PedidoPecaApiService.prototype.pesquisarCampo = function (tabela, campo, termo) {
    return this.proxy.callService(CAMPOS + '.pesquisar', {request: {tabela: tabela, campo: campo, termo: termo || ''}})
        .then(corpo).catch(erro);
};
```

Alternativa sem escrever o ApiService à mão: `var call = DevKitUISankhya.createServiceCaller(proxy, SERVICE); call.request('listar', req)`.

### 3.9 Carregando na tela

Cada endpoint entra numa função do `CrudScreen`:

| Endpoint (Java) | Onde entra no CrudScreen |
| --- | --- |
| `listar({status, pagina, tamanhoPagina})` → `{linhas, total}` | `loadList: q => api.listar({...q.filters, pagina: q.page, tamanhoPagina: q.pageSize}).then(c => ({rows: c.linhas, total: c.total}))` |
| `buscar({nuPed})` | `loadRecord: row => api.buscar(row.NUPED)` |
| `salvar` / `excluir` (cabeçalho) | `saveRecord` / `deleteRecords` |
| `obterEsquema({tabela})` | `loadSchema` (formulário) ou `fields` de uma aba (passo 7) |
| `pesquisar({tabela, campo, termo, campos?, limite?})` | `search` de cada campo lookup (passo 7, via `createLookupSource`) |
| `camposPesquisa({tabela, campo})` | `loadSearchFields`: campos da tabela vinculada para os cartões da lupa |
| `listarItens` / `salvarItem` / `excluirItem` | `load` / `save` / `remove` da aba em `linkedTabs` |
| `obterPreferencias` / `salvarPreferencia` (`PreferenciaTelaControllerSP`) | `store: DevKitUISankhya.createServerStore(...)` |

Depois: build, deploy, e o roteiro do checklist (seção 6) no navegador.

---

## 4. Backend Sankhya: peças genéricas

As peças abaixo estão no addon de referência e são genéricas. Para outro addon, copie e troque o pacote. O XML da `MTL_TELACONFIG` e o jar do motor de telas estão versionados em `backend-sankhya/`; instalação, o que ainda usamos do motor e por que `MTL_TELA*` saiu: [backend Sankhya](BACKEND-SANKHYA.md).

| Peça | Papel |
| --- | --- |
| `MTL_TELACONFIG` (`datadictionary/screens/`) | Configuração da tela em JSON por `TELA + ESCOPO (U/G) + CODUSU + CHAVE`. U = preferências do usuário; G = padrão global e configuração da tela (ex.: `abasGenericas`). |
| `TelaConfigRepository` | `buscar`, `gravar` (MERGE) e `excluir` na `MTL_TELACONFIG`. |
| `PreferenciaTelaService` (`PreferenciaTelaControllerSP`) | `obterPreferencias` (usuário > global), `salvarPreferencia`, `restaurarPreferencia`. Usuário sempre da sessão (`UsuarioSessao`). Global só para diretor, gerente, supervisor ou SUP. |
| `DicionarioCamposRepository` | Lê `TDDCAM`, `TDDPCO` (requerido, readOnly, visivel, UITabName), `TDDOPC` e `TDDLGC`/`TDDINS` (ligações). |
| `LookupDinamicoRegistry` | (4.2) Lupas que o dicionário não cobre: vários campos para a mesma tabela (a Sankhya guarda **uma ligação por par de tabelas**) e filtro fixo (ex.: `TIPO = 'D'`). |
| `CamposDinamicosCatalogo` (`@Component`) | Monta o esquema, resolve a lupa (registro > dicionário) e diz as `colunasEditaveis(tabela)`. Lista `TABELAS_PERMITIDAS`. |
| `CamposDinamicosService` (`CamposDinamicosControllerSP`) | Endpoints `obterEsquema({tabela})`, `pesquisar({tabela, campo, termo, campos?, limite?})` e `camposPesquisa({tabela, campo})` (contrato em [sankhya-adapters](api/sankhya-adapters.md#pesquisa-com-campos-da-tabela-vinculada-createlookupsource)). |
| `AbasGenericasConfig` (`@Component`) | Abas genéricas em JSON na `MTL_TELACONFIG`, no lugar de `MTL_TELA*`. Importa uma vez o que existia nas `MTL_*`. |

### 4.1 Para liberar uma tabela nova

1. Garanta o dicionário completo no `metadados.xml`:
   - `dataType`, `required`, `readOnly`;
   - `fieldOptions` em LISTA;
   - `targetInstance` em PESQUISA;
   - `UITabName`;
   - descrição.
2. Acrescente a tabela em `CamposDinamicosCatalogo.TABELAS_PERMITIDAS`.
3. Registre em `LookupDinamicoRegistry` as lupas que o dicionário não resolve (mesma tabela de destino em vários campos, filtro fixo, descrição vinda de outra tabela).
4. No endpoint de gravação da tela, filtre a linha por `catalogo.colunasEditaveis(tabela)` mais a chave, e aplique as regras de negócio (usuário da sessão, status, vínculos).
5. Escreva testes no padrão de `CamposDinamicosCatalogoTest` e `ApontamentoOsServiceTest`.

### 4.2 Lupas que o dicionário não resolve

A Sankhya guarda **uma ligação por par de tabelas** (`TDDLIG`/`TDDLGC`). Três campos apontando para a mesma tabela (ex.: Defeito, Causa e Solução → `MMS_TRDDCS`) ficam com uma ligação só, e filtros fixos (`TIPO = 'D'`) não existem no dicionário. Registre esses campos:

```java
// LookupDinamicoRegistry (static)
registrar("MMS_TRDAPO", "CODDCSDEFEITO",
        new Def("MMS_TRDDCS", "CODDCS", "DESCRICAO", "TIPO = 'D'", "DESCRDEFEITO"));
//                tabela       código   descrição    filtro fixo   campo de descrição na listagem
```

Ordem de resolução: registro → ligação do dicionário (descrição = campo de apresentação da tabela de destino). O `campoDescricao` vai no esquema; o front usa para mostrar "código - descrição".

### 4.3 ⚠ Armadilha do Add-on Studio

**Todo método não privado de uma classe `@Controller` vira serviço chamável pelo front**, porque o gerador cria um endpoint no `*SPBean`. Por isso:

- no controller, deixe `public` só os endpoints; o resto `private`;
- coloque regra e montagem em classes `@Component` (sem endpoint), injetadas com `@Inject`;
- tipo aninhado (`Classe.Interna`) em assinatura não privada de controller quebra a geração do bean (`cannot find symbol`);
- confira depois do build: `grep "public void" model/ejbsrc/**/<Nome>ControllerSPBean.java`.

---

## 5. Padrão visual da tela de cadastro (barras, botões e abas)

Toda tela de cadastro segue o mesmo padrão. Quase tudo vem pronto do `CrudScreen`/`LinkedTabs`; a tela só liga as opções abaixo. Telas de referência no addon: `MMS_OrdemServico`, `MMS_NotaManutencao`, `MMS_ApontamentoOs`.

### Barra de ações (listagem, cadastro e cada aba)

```
[filtros 2][alternar][+][|< < > >|][excluir][duplicar][✓][atualizar]   ...   [extras right][⋮ ▾][⚙][⚡]
```

| Botão | De onde vem | Regra |
| --- | --- | --- |
| Filtros (com contador) | `filters` | Só na faixa principal. O contador ignora `*Description`. |
| Alternar / Adicionar / navegação / Excluir / Duplicar / Salvar / Atualizar | `CrudScreen` / `LinkedTabs` | Somem conforme `saveRecord`, `deleteRecords`, `allowAdd`, `readOnly`. Salvar é sempre o **✓ da barra** (não ponha botão "Salvar" no formulário). |
| Extras à direita | `extraButtons` com `position: 'right'` | Ações do registro aberto (ex.: aprovar/recusar/cancelar da Nota). Ficam antes do ⋮▾. |
| **⋮ ▾ Ações** | `menuItems` (array ou `(ctx) => []`) + `onMenuItemClick` | Botão com ícone + seta, mais largo (`.dk-toolbar-btn--menu`). Painel de 280px que rola por dentro. Item com `icon`, `disabled` e `title` (o motivo do bloqueio aparece no tooltip). |
| **⚙ Configurar** | automático | Listagem: colunas. Cadastro com formulário **e** abas: **um editor só** ("Configuração do cadastro", `openRecordConfig`, FieldLayoutEditor `mixed`). |
| **⚡ Botões adicionais** | `tableButtons: {load, onClick}` | **Toda barra ligada a uma tabela tem o raio** (listagem, cadastro e cada aba de tabela). Lista os botões de ação da tabela; vazio mostra "Nenhum botão cadastrado para esta tabela". `ctx.rows` = registro aberto ou linhas marcadas. |

- Menus (⋮▾ e ⚡) **fecham ao clicar fora** (a barra chama `toggleMenu`/`toggleButtonsMenu`).
- No addon Sankhya, o ⚡ usa `window.MmsBotoesTabela.criar({proxy, tabela, chaves, aposExecutar})` (`components/mms/BotoesTabela.js`) e o backend `BotoesTabelaControllerSP` (`listar`/`executar`, botões nativos da `TSIBTA` das instâncias da tabela; Rotina Java, Script e Procedure; Lançador aparece desabilitado; `promptParam` vira formulário). Libere a tabela em `BotoesTabelaCatalogo.TABELAS_PERMITIDAS`. Faixa própria (sem `CrudScreen`): `MmsBotoesTabela.raio({..., obterLinhas}).montar(el)`.

### Listagem

- `multiSelect: true` (checkbox por linha) — padrão das telas de cadastro.
- **Filtros como preferência:** leia `store.get('filters')` antes de montar e passe `initialFilters`; grave em `onFiltersApply` (`store.set('filters', valores)`).
- `pagination: false` quando a tela pede carga única (o `pageSize` vira 1000).
- Totais: `gridOptions.totals`. O rodapé fica **sempre na base da área** (a lib cuida disso).
- Badges: use os do addon (`MmsDevKitAdapters.renderStatusBadge`, `renderCriticidadeBadge`, `renderSimNaoBadge`) — o mesmo badge em todas as telas.

### Cadastro

- Resumo no topo com `renderHeader` (chip, título "NÚMERO · descrição", badges).
- Formulário **alinhado** (rótulo à esquerda, um campo por linha): depois do `mount`, `el.querySelector('.dk-crud-screen-panel').classList.add('dk-dynamic-fields--aligned')`.
- Cada seção do formulário com **ícone e subtítulo** no esquema (`tab.icon`, `tab.subtitle`, ex.: "Dados da OS" / "Equipamento, classificação e plano de origem"). O cabeçalho da seção é igual ao dos cartões de aba.
- Campo S/N vira checkbox (`type: 'boolean'`, `trueValue: 'S'`, `falseValue: 'N'`) — mesmo checkbox da grade (`.dk-checkbox`).
- Registro bloqueado por status (ex.: nota recusada): no `renderHeader`, marque `readOnly` nos campos de `ctx.screen.getLayout()` guardando o valor de origem; o `saveRecord` também recusa. Depois de salvar a configuração do formulário (`formEditor.save`), reaplique a trava e chame `tela.mount(el)`.
- Ligações entre tabelas (ex.: Nota ↔ OS) são campos `PESQUISA` no dicionário (`targetInstance`), com a descrição vinda do `buscar` (`DESCRxxx`) ou do `LookupDinamicoRegistry`.

### Abas de vínculo

- `display: 'cards'`; cada aba com `icon`, `subtitle` e, se ligada a tabela, `tableButtons`.
- Cabeçalho do cartão (e da seção do formulário): ícone de 22px ao lado do título (1,125rem, negrito), subtítulo cinza embaixo, respiro 18×28px, cantos de 24px (`--dk-radius-card`). É o mesmo cartão da Árvore de Ativos.
- Aba só leitura: `readOnly: true` (sem `save`/`remove`). Corpo próprio (galeria, checklist): `render(el, ctx)` + `ctx.setCount`.
- A faixa de ações da aba já tem a linha de baixo: o cabeçalho da grade logo abaixo não desenha a linha de cima.

### Preferências (`MTL_TELACONFIG`)

| Chave | O que guarda |
| --- | --- |
| `grid` | colunas (ordem, visíveis, "só selecionadas") |
| `filters` | filtros aplicados |
| `form` | layout do formulário (seções, ordem, rótulos) |
| `linkedTabs` | título, ícone, ordem e visibilidade das abas fixas |
| `abasGenericas` (global) | abas genéricas (`AbasGenericasConfig`) |

Ao migrar, passe no `fallback` do `createServerStore` uma função que converta as chaves antigas do `localStorage` para esses formatos (ver `lerPreferenciaLegada` em `MMS_NotaManutencao.js`/`MMS_OrdemServico.js`).

### Tela sem listagem (árvore + formulário)

Quando a tela não tem listagem (ex.: Árvore de Ativos: árvore à esquerda, item à direita), não use o CrudScreen; monte as mesmas peças direto, com o mesmo visual e as mesmas preferências:

| Peça | Componente | Como |
| --- | --- | --- |
| Barra do topo | `GridToolbar` | `add`/`delete`/`refresh`/`save`/`config` + `extraButtons`; ⚡ com `tableButtons: {load, onClick, getRows}` (a barra carrega, abre/fecha e fecha ao clicar fora). No addon: `Object.assign(MmsBotoesTabela.criar({...}), {getRows})`. |
| Formulário | `DynamicPanel` (`mode: 'sections'`) | Layout = `DevKitUI.schema.mergeSchemaLayout(esquema, store.get('form') \|\| padrão)`; lupas com `search` no campo (o painel abre o SearchModal sozinho); container com `.dk-dynamic-fields--aligned`; obrigatórios com `validateRequired`. |
| Abas de vínculo | `LinkedTabs` (`display: 'tabs'` + `card: {title, subtitle, icon}`) | A moldura dá o cartão recolhível com o cabeçalho padrão; aba de arquivos com `gallery: {toItem}`; abas com a preferência via `DevKitUI.schema.mergeLinkedTabs(abas, store.get('linkedTabs'))`. |
| Engrenagem | `FieldLayoutEditor` (`fieldScope: 'mixed'`) | `load`: seções do formulário com `sharedFields: true` + `toLinkedTabsEditorTabs(mergeLinkedTabs(abas, salvo, {includeHidden: true}))`; `save`: separa e grava `'form'` e `'linkedTabs'` (genéricas no servidor). |

Referência: `html5/MMS_ArvoreAtivos/` no addon (`PainelItemController.js`, `RecursosAtivoController.js`).

## 6. Checklist de uma tela nova

- [ ] Java: dicionário, repository, DTOs, service só com endpoints públicos, testes, tela no `menu.xml` (seção 3).
- [ ] Launchers com `<ignored>`, CSS no `.include`, scripts da lib antes dos da tela.
- [ ] Um container no HTML; `tela.mount(...)` no `init`.
- [ ] Proxy serializado e o mesmo proxy em todas as chamadas.
- [ ] `columns`, `filters` e `loadList` (`{rows, total}`).
- [ ] `getRowKey` quando a chave não é `id`.
- [ ] Cadastro: `loadRecord` + `renderHeader`, e/ou `loadSchema` + `saveRecord`.
- [ ] Abas: `load`; para editar, também `save` e `remove`; `render` para corpo próprio.
- [ ] Campos dinâmicos: esquema do backend + configuração da tela (ocultos, travados, formatos).
- [ ] `store: createServerStore(...)` com `fallback` local.
- [ ] Backend: tabela em `TABELAS_PERMITIDAS`, lupas especiais registradas, gravação filtrada pelo dicionário.
- [ ] Controllers só com endpoints públicos.
- [ ] Padrão visual (seção 5): ⋮▾ Ações, ⚙, ⚡ `tableButtons` em toda barra ligada a tabela, `multiSelect`, filtros na preferência, formulário alinhado, seções e cartões com ícone + subtítulo.
- [ ] `npm run test:front`, testes Java, deploy e roteiro no navegador:
  - listar, filtrar, abrir;
  - incluir, salvar, excluir em cada aba;
  - lupas;
  - as três engrenagens, conferindo a `MTL_TELACONFIG`.

## 7. Problemas comuns

| Sintoma | Causa | Correção |
| --- | --- | --- |
| Toast "Chamada concorrente" ou dados que não chegam | Duas chamadas ao `ServiceProxy` ao mesmo tempo | Proxy serializado (passo 3). |
| CSS da lib não aplica | Launcher sem `<ignored>` | Recolocar o invólucro. |
| Data aparece como `Dec 5, 2026 12:00:00 AM` | Data do JSON-RPC sem formato | Campo com `type: 'date'` (a lib formata) ou `format` próprio. |
| Lupa sem descrição | `campoDescricao` ausente | Registrar em `LookupDinamicoRegistry` com o campo de descrição da listagem. |
| Campo salvo some | Coluna fora das editáveis do dicionário (readOnly, calculada) | Ajustar o dicionário ou o filtro do endpoint. |
| `cannot find symbol` em `*SPBean` no build | Tipo aninhado em método não privado de `@Controller` | Tornar o método `private` ou movê-lo para um `@Component`. |
| Endpoint inesperado exposto | Método não privado no `@Controller` | Idem. |
| Texto com acento no Java não bate com o banco (ex.: "Outras Informações") | O build do Add-on Studio não compila os fontes como UTF-8 | Escreva o literal com escapes Unicode (`"Outras Informa\u00e7\u00f5es"`). |
| Seção/aba sem ícone depois de configurar | Layout salvo antigo sem `icon`/`title` | A lib já herda título e ícone do esquema quando o salvo não traz; confira se o esquema define `tab.icon`. |
