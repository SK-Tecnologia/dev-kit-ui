# Guia: tela de cadastro com o CrudScreen

Passo a passo para montar uma tela "listagem + cadastro" com a `@sk-tecnologia/dev-kit-ui`: front (CrudScreen e componentes), campos dinâmicos vindos do dicionário, preferências por usuário e o backend Sankhya que sustenta tudo isso.

**Tela de referência:** Apontamento de OS no addon `modulo-manutecao-skms-all-addon-2`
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
                if (c.type === 'lookup' && !c.readOnly) {
                    c.title = 'Pesquisa: ' + c.label;
                    c.search = function (termo) {                                            // lupa genérica
                        return api.pesquisarCampo(tabela, c.field, termo).then(DevKitUISankhya.toSearchItems);
                    };
                }
                return c;
            });
    });
}
```

- **Do dicionário vêm:** tipo, rótulo, obrigatório, somente leitura, opções de lista, lupa (`campoDescricao` diz onde vem a descrição) e aba.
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

## 3. Backend Sankhya (addon)

As peças abaixo estão no addon de referência e são genéricas. Para outro addon, copie e troque o pacote.

| Peça | Papel |
| --- | --- |
| `MTL_TELACONFIG` (`datadictionary/screens/`) | Configuração da tela em JSON por `TELA + ESCOPO (U/G) + CODUSU + CHAVE`. U = preferências do usuário; G = padrão global e configuração da tela (ex.: `abasGenericas`). |
| `TelaConfigRepository` | `buscar`, `gravar` (MERGE) e `excluir` na `MTL_TELACONFIG`. |
| `PreferenciaTelaService` (`PreferenciaTelaControllerSP`) | `obterPreferencias` (usuário > global), `salvarPreferencia`, `restaurarPreferencia`. Usuário sempre da sessão (`UsuarioSessao`). Global só para diretor, gerente, supervisor ou SUP. |
| `DicionarioCamposRepository` | Lê `TDDCAM`, `TDDPCO` (requerido, readOnly, visivel, UITabName), `TDDOPC` e `TDDLGC`/`TDDINS` (ligações). |
| `LookupDinamicoRegistry` | Lupas que o dicionário não cobre: vários campos para a mesma tabela (a Sankhya guarda **uma ligação por par de tabelas**) e filtro fixo (ex.: `TIPO = 'D'`). |
| `CamposDinamicosCatalogo` (`@Component`) | Monta o esquema, resolve a lupa (registro > dicionário) e diz as `colunasEditaveis(tabela)`. Lista `TABELAS_PERMITIDAS`. |
| `CamposDinamicosService` (`CamposDinamicosControllerSP`) | Endpoints `obterEsquema({tabela})` e `pesquisar({tabela, campo, termo})`. |
| `AbasGenericasConfig` (`@Component`) | Abas genéricas em JSON na `MTL_TELACONFIG`, no lugar de `MTL_TELA*`. Importa uma vez o que existia nas `MTL_*`. |

### Para liberar uma tabela nova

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

### ⚠ Armadilha do Add-on Studio

**Todo método não privado de uma classe `@Controller` vira serviço chamável pelo front**, porque o gerador cria um endpoint no `*SPBean`. Por isso:

- no controller, deixe `public` só os endpoints; o resto `private`;
- coloque regra e montagem em classes `@Component` (sem endpoint), injetadas com `@Inject`;
- tipo aninhado (`Classe.Interna`) em assinatura não privada de controller quebra a geração do bean (`cannot find symbol`);
- confira depois do build: `grep "public void" model/ejbsrc/**/<Nome>ControllerSPBean.java`.

---

## 4. Checklist de uma tela nova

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
- [ ] `npm run test:front`, testes Java, deploy e roteiro no navegador:
  - listar, filtrar, abrir;
  - incluir, salvar, excluir em cada aba;
  - lupas;
  - as três engrenagens, conferindo a `MTL_TELACONFIG`.

## 5. Problemas comuns

| Sintoma | Causa | Correção |
| --- | --- | --- |
| Toast "Chamada concorrente" ou dados que não chegam | Duas chamadas ao `ServiceProxy` ao mesmo tempo | Proxy serializado (passo 3). |
| CSS da lib não aplica | Launcher sem `<ignored>` | Recolocar o invólucro. |
| Data aparece como `Dec 5, 2026 12:00:00 AM` | Data do JSON-RPC sem formato | Campo com `type: 'date'` (a lib formata) ou `format` próprio. |
| Lupa sem descrição | `campoDescricao` ausente | Registrar em `LookupDinamicoRegistry` com o campo de descrição da listagem. |
| Campo salvo some | Coluna fora das editáveis do dicionário (readOnly, calculada) | Ajustar o dicionário ou o filtro do endpoint. |
| `cannot find symbol` em `*SPBean` no build | Tipo aninhado em método não privado de `@Controller` | Tornar o método `private` ou movê-lo para um `@Component`. |
| Endpoint inesperado exposto | Método não privado no `@Controller` | Idem. |
