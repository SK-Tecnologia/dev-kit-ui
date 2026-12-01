# dev-kit-ui

Biblioteca de componentes de UI da SK Tecnologia. O núcleo é **vanilla JS, zero dependências de runtime**, e é consumido por dois caminhos muito diferentes:

- **Addons Sankhya** (Add-on Studio HTML5) — script clássico, sem bundler, via `dist/dev-kit-ui.global.js`, que publica os componentes em `window` sem prefixo (`window.Toast`, `window.DataGrid`, …).
- **Projetos React** — via ESM (`import {Pagination} from '@sk-tecnologia/dev-kit-ui-react'`), com wrappers finos que embrulham o core no ciclo de vida do React.

A origem é a pasta `vc/src/main/webapp/components/` do `modulo-manutecao-skms-all-addon`: 23 componentes vivos, ~15.000 linhas, que já seguiam um contrato uniforme (`options` + `mount(el)`, callbacks, sem framework). Este repositório é a extração disso em algo versionável e reusável.

**Documentação:** referência de cada componente em [`docs/api/`](docs/api/) · site com demo ao vivo em **https://sk-tecnologia.github.io/dev-kit-ui/** · para assistentes de IA: [`AGENTS.md`](AGENTS.md), [`llms.txt`](llms.txt) e [`llms-full.txt`](llms-full.txt).

## Instalação

Há dois jeitos de consumir a mesma versão: **pacote npm** (projetos com bundler/React) ou **link de CDN** (HTML estático, addon Sankhya, protótipo).

### 1. Pacote npm (GitHub Packages)

Os pacotes ficam no registry do GitHub. Ele exige um token **até para instalar** pacote público: crie um token clássico com o escopo `read:packages` em <https://github.com/settings/tokens> e, no seu projeto, um `.npmrc`:

```ini
@sk-tecnologia:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```bash
export GITHUB_TOKEN=ghp_...            # o token acima (nunca commite)
npm install @sk-tecnologia/dev-kit-ui                                  # vanilla
npm install @sk-tecnologia/dev-kit-ui @sk-tecnologia/dev-kit-ui-react  # React
```

```js
import {DataGrid, Toast} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';   // uma vez, no ponto de entrada
```

O pacote leva junto a referência (`docs/`), o `llms.txt`/`llms-full.txt` e os tipos (`dist/types/*.d.ts`).

### 2. Link de CDN (jsDelivr)

A cada release, o workflow grava o `dist/` na tag `cdn-X.Y.Z` deste repositório, que o jsDelivr serve sem configuração:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    Toast.success('Pronto', 'dev-kit-ui ' + DevKitUI.VERSION + ' carregada.');
</script>
```

| Arquivo | Para |
| --- | --- |
| `core/dev-kit-ui.global.js` + `core/dev-kit-ui.global.css` | `<script>` clássico: publica `window.Toast`, `window.DataGrid`… e `window.DevKitUI` |
| `core/dev-kit-ui.js` + `core/dev-kit-ui.css` | `<script type="module">` / import direto do navegador |

Fixe sempre a versão (`@cdn-0.1.0`) em produção. Os mesmos arquivos também vão anexados à [GitHub Release](https://github.com/SK-Tecnologia/dev-kit-ui/releases) de cada versão, para quem prefere copiar para dentro do projeto (é o caso do addon, abaixo).

### Publicar uma versão nova

```bash
# 1. sobe a versão nos dois pacotes (e na dependência do react)
npm version 0.2.0 -w packages/core -w packages/react --no-git-tag-version
# 2. commit + tag; o workflow Release faz o resto (npm + CDN + GitHub Release)
git commit -am "Release 0.2.0" && git tag v0.2.0 && git push origin main v0.2.0
```

## Pacotes

| Pacote | O que é |
| --- | --- |
| `@sk-tecnologia/dev-kit-ui` | Componentes vanilla + tokens CSS + registry de ícones inline (`iconSvg`, `ICONS`, `registerIcon`, `renderIcons`). Builds ESM, CJS e IIFE. |
| `@sk-tecnologia/dev-kit-ui-react` | Wrappers React de **todos** os componentes do core — componentes (`<DataGrid/>`, `<DynamicPanel/>`…) e hooks (`useToast`, `useFieldLayoutEditor`…). |
| `@sk-tecnologia/dev-kit-ui-sankhya` | Adaptadores do formato Sankhya (tipos do dicionário, `MTL_TELA*`, abas de vínculo, pesquisa, chamadas serializadas ao `ServiceProxy`) para alimentar `CrudScreen`/`LinkedTabs`/`DynamicPanel`. Ver o [README dele](packages/sankhya/README.md). |

## Estado atual (v0.1.0)

**23 componentes genéricos no core**, todos com wrapper React e página no site de exemplos. As ondas 0 a 4 portaram os 18 previstos no levantamento; depois deles vieram **5 componentes novos**, generalizados a partir de código que o levantamento tinha marcado como "produto Sankhya" ou "código morto" (ver [`docs/CATALOGO.md`](docs/CATALOGO.md)):

| | |
| --- | --- |
| Feedback | `Toast` · `Tooltip` · `ConfirmDialog` |
| Layout | `InfoCard` · `Pagination` |
| Formulário | `CustomSelect` · `MultiSelect` · `DatePicker` · `ColorPicker` (+ funções de cor: `isValidHex`, `hexToRgba`, `hexToHsv`… e `getRecentColors`/`addRecentColor`) |
| Listagem | `DataGrid` · `ColumnFilter` · `FilterPanel` · `GridColumnConfig` · `FileGallery` · `LazySections` |
| Toolbars | `GridToolbar` · `FormToolbar` |
| Modais | `SearchModal` |
| Formulário dinâmico | `DynamicFields` · `DynamicPanel` · `FieldLayoutEditor` (+ carregamento dinâmico: `mergeSchemaLayout`, `toLayoutOverrides`, `createLocalStore`) |
| Telas prontas (0.2.0) | `CrudScreen` (listagem + cadastro + configurações) · `LinkedTabs` (abas de vínculo com CRUD) |
| Árvore | `Tree` · `TreeStructure` · `TreeResizer` · `TreeDragDrop` |
| Planejamento | `PlanningTimeline` · `ResourceSchedule` (+ `PlanningTimelineDragDrop`, `ResourceScheduleDragDrop`) |

Novos: `MultiSelect` (do `FilterMultiSelect`), `ColorPicker` + funções de cor (de `ColorPickerPopover`/`ColorPalette`/`ColorUtils`), `FieldLayoutEditor` (de `ScreenConfigModal` + `VinculoConfigModal`), `LazySections` (de `VinculoGenericoController`) e `DynamicPanel` (de `PainelDinamico` + `LayoutTelaHelper`). Nenhum deles conhece o ERP: recebem dados prontos e devolvem intenções por callback.

**A API pública é toda em inglês** — nomes de componente (`Paginador` → `Pagination`, `FiltroColuna` → `ColumnFilter`…), métodos (`destroy`, `open`/`close`, `init`), opções (`rows`, `columns`, `title`), callbacks (`onRowSelect`, `onPageChange`), enums (`'date' | 'datetime' | 'time'`) e classes CSS (`.dk-*`). As regras e as tabelas de "antes → depois" estão em [`docs/CONVENCOES.md`](docs/CONVENCOES.md).

Pendente: só o catálogo de ícones de nível (`NivelIcones`), que vai para `@sk-tecnologia/dev-kit-ui-sankhya` junto com os adaptadores do formato do ERP. A reestruturação do repositório e o pacote de dicionário estão em [`docs/MONOREPO.md`](docs/MONOREPO.md); a ordem de porte e o guia de migração do addon, em [`docs/MIGRACAO.md`](docs/MIGRACAO.md).

## Uso em projeto React

```bash
npm install @sk-tecnologia/dev-kit-ui @sk-tecnologia/dev-kit-ui-react
```

```jsx
import {useState} from 'react';
import {
    Pagination, InfoCard, Select, DateInput,
    useToast, useConfirm, useTooltip
} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';   // uma vez, no root do app

function Listagem() {
    const toast = useToast();
    const confirmar = useConfirm();
    useTooltip();                 // habilita data-dk-tooltip="..."

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [situacao, setSituacao] = useState('A');
    const [data, setData] = useState('');

    async function excluir() {
        if (await confirmar({type: 'danger', title: 'Excluir registro?'})) {
            toast.success('Excluído', 'Registro removido.');
        }
    }

    return (
        <InfoCard icon="info" title="Resultados">
            <Select
                value={situacao}
                onChange={setSituacao}
                options={[{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}]}
            />
            <DateInput value={data} onChange={setData} type="date" />
            <Pagination
                page={page}
                pageSize={pageSize}
                total={137}
                onPageChange={(e) => { setPage(e.page); setPageSize(e.pageSize); }}
            />
            <button data-dk-tooltip="Remove o registro" onClick={excluir}>Excluir</button>
        </InfoCard>
    );
}
```

Componentes: `Pagination` · `InfoCard` · `Select` · `MultiSelect` · `DateInput` · `ColorInput` · `DataGrid` · `LazySections` · `FileGallery` · `FilterPanel` · `GridToolbar` · `FormToolbar` · `DynamicFields` · `DynamicPanel` · `Tree` · `PlanningTimeline` · `ResourceSchedule`.
Hooks: `useToast` · `useTooltip` · `useConfirm` · `useTreeResizer` · `useSearchModal` · `useColumnFilter` · `useGridColumnConfig` · `useFieldLayoutEditor` · `useColorPicker` · `useTreeDragDrop` · `usePlanningTimelineDragDrop` · `useResourceScheduleDragDrop` (e o primitivo `useComponent`).

Props têm os mesmos nomes das opções do core. Nos wrappers com `ref`, ele expõe `instance` (a instância do core) e os métodos úteis do componente — `getValues()` no `DynamicFields`/`DynamicPanel`/`FilterPanel`/`MultiSelect`, `reload()` no `LazySections`/`DynamicPanel`, `findNode()` na `Tree`.

Todo componente do core tem par no React — o mapa está em [`packages/react/src/cobertura.js`](packages/react/src/cobertura.js) e o teste `cobertura.test.jsx` falha se um componente novo do core ficar sem wrapper.
A API imperativa do core é reexportada para quem precisar dela direto (`Toast`, `ConfirmDialog`, `ColorPicker`, `FieldLayoutEditor`, `iconSvg`, `registerIcon`…).

## Uso em addon Sankhya

Copie `packages/core/dist/` para `vc/src/main/webapp/components/dev-kit-ui/` e troque, no launcher da tela:

```html
<!-- launcher/MinhaTela.include -->
<link rel="stylesheet" href="components/dev-kit-ui/dev-kit-ui.css"></link>

<!-- launcher/MinhaTela.body -->
<script type="text/javascript" src="components/dev-kit-ui/dev-kit-ui.global.js"></script>
```

Isso substitui, de uma vez: os `<script>`/`<link>` de cada `components/x/`, o `<script src="https://unpkg.com/lucide@latest">`, as duas tags do Ionicons e — conforme os componentes forem migrando — o `cdn.tailwindcss.com` injetado pelo `TailwindBootstrap.js`.

O bundle publica cada componente em `window` **sem prefixo** (`window.Toast`, `window.DataGrid`, `window.DynamicPanel`, …) e tudo agregado em `window.DevKitUI` — que traz também `DevKitUI.icons` (`iconSvg`, `ICONS`, `registerIcon`, `renderIcons`), `DevKitUI.colorUtils`, os utilitários agrupados `DevKitUI.select` (`closeAllSelects`), `DevKitUI.dynamicFields` (`renderDynamicFields`, `renderDynamicField`, `wireDynamicFields`, `defaultDescriptionField`, `formatDisplayDate`) e `DevKitUI.layout` (`normalizeLayout`, `groupFields`, `FIELD_LAYOUT_PROPERTIES`), e `DevKitUI.VERSION`. As funções de ícone só existem nesse namespace, não como globais soltos.

Não há apelidos para os nomes antigos, e **não basta trocar o nome do global**: a API inteira foi traduzida. Ao migrar uma tela, os controllers precisam trocar:

- **globais** — `window.SkToast` → `window.Toast`, `new window.SkConfirmDialog()` → `new window.ConfirmDialog()`, `window.SkPaginador` → `window.Pagination`…;
- **métodos** — `Tooltip.iniciar()` → `Tooltip.init()`, `ConfirmDialog.show()` → `open()`, `destruir()` → `destroy()`…;
- **opções, callbacks e enums** — `linhas`/`colunas` → `rows`/`columns`, `onSelecionarLinha` → `onRowSelect`, `'DATA_HORA'` → `'datetime'`…;
- **CSS** — `.sk-*`/`--sk-*` → `.dk-*`/`--dk-*`.

O formato do ERP também não entra no core: nós com `codMap`/`codMapPai`, tipos do dicionário (`PESQUISA`, `INTEIRO`…), item `{cod, desc}` e `SEQUENCIA` como chave de linha precisam ser traduzidos para `{id, parentId}`, `'lookup'`/`'integer'`, `{code, description}` e `getRowKey`. Essa tradução fica para os adaptadores de `@sk-tecnologia/dev-kit-ui-sankhya`. Detalhes em [`docs/MIGRACAO.md`](docs/MIGRACAO.md).

## Desenvolvimento

```bash
npm install
npm run build          # core (esm + cjs + iife + css + .d.ts) e react
npm run dev:examples   # exemplos ao vivo            → http://localhost:5182
npm run dev:vanilla    # playground sem framework     → http://localhost:5180
npm run dev:react      # playground React             → http://localhost:5181
npm test               # 1525 testes unitários (Vitest + jsdom): core, react e exemplos
npm run test:cov       # o mesmo, com relatório de cobertura
npm run test:smoke     # verifica o bundle IIFE (caminho do addon) sem browser
npm run check          # build + testes + smoke, tudo de uma vez
npm run build:examples # site estático em examples/dist/
```

O site e os dois playgrounds apontam para o **fonte** dos pacotes, não para `dist/`: editar um componente recarrega na hora.

### Exemplos ao vivo

`npm run dev:examples` sobe a referência visual em [`examples/`](examples/): uma página por componente, com **demo ao vivo**, controles que alteram as `options` em tempo real, console dos eventos que o componente dispara, tabela de API e as notas de porte.

Cobre o **catálogo inteiro** da origem, não só o que já foi portado: o pendente (`NivelIcones`) e os 4 descartados têm página com funcionalidade, tamanho e destino, para o acompanhamento não depender de abrir o addon. Só os portados têm demo ao vivo.

Dois testes de contrato amarram o site ao core: toda página marcada como portada precisa existir em `@sk-tecnologia/dev-kit-ui`, e **todo componente exportado pelo core precisa ter página** — portar sem documentar quebra o build.

O roteamento é por hash, então `examples/dist/` é um punhado de arquivos estáticos que funciona servido de qualquer subpasta.

> Em ambiente com `allowScripts` restritivo do npm, o `esbuild` (dependência do Vite) precisa do postinstall liberado uma vez: `npm install-scripts approve esbuild && npm rebuild esbuild`. Já está registrado no `package.json` da raiz.

## Testes

| Suíte | Testes | Cobertura |
| --- | --- | --- |
| `@sk-tecnologia/dev-kit-ui` | 1193 | 96,2% linhas · 99,5% funções |
| `@sk-tecnologia/dev-kit-ui-react` | 283 | 98,4% linhas · 100% funções |
| exemplos | 49 | — |
| smoke do bundle IIFE | 69 verificações | — |

A suíte dos exemplos (`npm run test:examples`) é um smoke: toda página precisa renderizar sem lançar e todo link `#/x` precisa apontar para uma página existente. Existe porque as páginas são código — constroem DOM e instanciam os componentes de verdade —, e um erro em uma delas só apareceria ao navegar até ela no navegador.

Vitest + jsdom. Os thresholds de cobertura no `vitest.config.js` de cada pacote são **piso, não meta**: existem para a cobertura não cair sem ninguém perceber quando a próxima onda de componentes entrar.

Três detalhes do ambiente, resolvidos em `test/setup.js` de cada pacote (vale ler antes de escrever teste novo):

- `localStorage` não chega aos testes — o Node 26 reserva o nome e só o ativa com `--localstorage-file`. Instalamos um Storage em memória.
- `documentElement.clientWidth/Height` são 0 no jsdom, e os componentes os usam como borda da viewport. Fixados em `window.innerWidth/innerHeight`.
- jsdom não faz layout: use o helper `medir(el, {top, left, width, height})` de `test/helpers.js` para fixar o retângulo de um elemento antes de testar posicionamento.

## Documentação

- [`docs/GUIA-TELAS.md`](docs/GUIA-TELAS.md) — **passo a passo de uma tela de cadastro** com o `CrudScreen`: front, abas de vínculo, campos dinâmicos do dicionário, preferências por usuário e o backend Sankhya.
- [`docs/MELHORIAS.md`](docs/MELHORIAS.md) — melhorias propostas a partir da migração do addon.
- [`docs/api/`](docs/api/) — **referência de cada componente**: opções, métodos, eventos, React, CSS, acessibilidade e armadilhas.
- [`AGENTS.md`](AGENTS.md) — como usar e contribuir, escrito para assistentes de IA (Claude, Copilot, Cursor). [`llms.txt`](llms.txt) é o índice e [`llms-full.txt`](llms-full.txt) a documentação inteira num arquivo, para colar no contexto.
- [Site de exemplos](https://sk-tecnologia.github.io/dev-kit-ui/) — **referência visual** com demo ao vivo de cada componente (local: `npm run dev:examples`).
- [`docs/CONVENCOES.md`](docs/CONVENCOES.md) — as regras de API (tudo em inglês, ciclo de vida, callbacks, CSS) e as tabelas de nomes antigos → novos.
- [`docs/CATALOGO.md`](docs/CATALOGO.md) — os 31 componentes da origem, o que cada um faz e para onde foi.
- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) — as decisões de build, tokens, ícones e fronteira de pacotes, com o porquê.
- [`docs/MIGRACAO.md`](docs/MIGRACAO.md) — ordem de porte, as 4 amarras desatadas, o checklist por componente e como migrar uma tela do addon.
