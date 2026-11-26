# sk-ui

Biblioteca de componentes de UI da SK Tecnologia. O núcleo é **vanilla JS, zero dependências de runtime**, e é consumido por dois caminhos muito diferentes:

- **Addons Sankhya** (Add-on Studio HTML5) — script clássico, sem bundler, via `dist/sk-ui.global.js`, que publica os mesmos globais `window.Sk*` que as telas já usam hoje.
- **Projetos React** — via ESM (`import {SkPaginador} from '@sk-ui/react'`), com wrappers finos que embrulham o core no ciclo de vida do React.

A origem é a pasta `vc/src/main/webapp/components/` do `modulo-manutecao-skms-all-addon`: 23 componentes vivos, ~15.000 linhas, que já seguiam um contrato uniforme (`options` + `mount(el)`, callbacks, sem framework). Este repositório é a extração disso em algo versionável e reusável.

## Pacotes

| Pacote | O que é |
| --- | --- |
| `@sk-ui/core` | Componentes vanilla + tokens CSS + registry de ícones inline. Builds ESM, CJS e IIFE. |
| `@sk-ui/react` | Wrappers React (`<SkPaginador/>`, `<SkInfoCard/>`, `useSkToast`, `useSkConfirm`, `useSkTooltip`). |
| `@sk-ui/sankhya` | Reservado para os componentes que dependem do modelo de dados Sankhya (`MTL_TELA`…). Ainda vazio — ver o README dele. |

## Estado atual (v0.1.0)

**Os 18 componentes genéricos** portados — ondas 0 a 4 concluídas, e as **4 amarras do levantamento resolvidas**:

| | |
| --- | --- |
| Feedback | `SkToast` · `SkTooltip` · `SkConfirmDialog` |
| Layout | `SkInfoCard` · `SkPaginador` |
| Formulário | `SkCustomSelect` · `SkDatePicker` |
| Listagem | `SkDataGrid` · `SkFiltroColuna` · `SkFiltroLateral` · `SkGridColumnConfig` · `SkFileGallery` |
| Toolbars | `SkGridToolbar` · `SkFormToolbar` |
| Modais | `SkSearchModal` |
| Formulário dinâmico | `SkCamposDinamicos` |
| Árvore | `SkTree` · `SkTreeEstrutura` · `SkTreeResizer` · `SkTreeDragDrop` |
| Planejamento | `SkPlanningTimeline` · `SkAgendaTecnicos` (+ os dois DragDrop) |

Falta a **onda 5**: os 5 componentes de `@sk-ui/sankhya`, que conhecem o modelo de dados do ERP.

Depois dela vem a reestruturação para `dev-ui-kit` — ver [`docs/MONOREPO.md`](docs/MONOREPO.md).

O resto do catálogo e a ordem de porte estão em [`docs/MIGRACAO.md`](docs/MIGRACAO.md).

## Uso em projeto React

```bash
npm install @sk-ui/core @sk-ui/react
```

```jsx
import {
    SkPaginador, SkInfoCard, SkSelect, SkDateInput,
    useSkToast, useSkConfirm, useSkTooltip
} from '@sk-ui/react';
import '@sk-ui/core/sk-ui.css';   // uma vez, no root do app

function Listagem() {
    const toast = useSkToast();
    const confirmar = useSkConfirm();
    useSkTooltip();                 // habilita data-sk-tooltip="..."

    const [pagina, setPagina] = useState(1);
    const [situacao, setSituacao] = useState('A');
    const [data, setData] = useState('');

    async function excluir() {
        if (await confirmar({type: 'danger', title: 'Excluir registro?'})) {
            toast.success('Excluído', 'Registro removido.');
        }
    }

    return (
        <SkInfoCard icone="info" titulo="Resultados">
            <SkSelect
                value={situacao}
                onChange={setSituacao}
                options={[{valor: 'A', texto: 'Ativo'}, {valor: 'I', texto: 'Inativo'}]}
            />
            <SkDateInput value={data} onChange={setData} tipo="DATA" />
            <SkPaginador
                pagina={pagina}
                tamanhoPagina={10}
                total={137}
                onMudarPagina={({pagina}) => setPagina(pagina)}
            />
        </SkInfoCard>
    );
}
```

Componentes: `SkPaginador` · `SkInfoCard` · `SkSelect` · `SkDateInput`.
Hooks: `useSkToast` · `useSkConfirm` · `useSkTooltip` · `useSkTreeResizer`.
A API imperativa do core é reexportada para quem precisar dela direto.

## Uso em addon Sankhya

Copie `packages/core/dist/` para `vc/src/main/webapp/components/sk-ui/` e troque, no launcher da tela:

```html
<!-- launcher/MinhaTela.include -->
<link rel="stylesheet" href="components/sk-ui/sk-ui.css"></link>

<!-- launcher/MinhaTela.body -->
<script type="text/javascript" src="components/sk-ui/sk-ui.global.js"></script>
```

Isso substitui, de uma vez: os `<script>`/`<link>` de cada `components/SkX/`, o `<script src="https://unpkg.com/lucide@latest">`, as duas tags do Ionicons e — conforme os componentes forem migrando — o `cdn.tailwindcss.com` injetado pelo `TailwindBootstrap.js`.

Os globais continuam idênticos (`window.SkToast.success(...)`, `new window.SkConfirmDialog()`, …), então **nenhum controller precisa ser reescrito**. Há também o namespace agregado `window.SkUI` para código novo.

## Desenvolvimento

```bash
npm install
npm run build          # core (esm + cjs + iife + css + .d.ts) e react
npm run dev:examples   # exemplos ao vivo            → http://localhost:5182
npm run dev:vanilla    # playground sem framework     → http://localhost:5180
npm run dev:react      # playground React             → http://localhost:5181
npm test               # 920 testes unitários (Vitest + jsdom)
npm run test:cov       # o mesmo, com relatório de cobertura
npm run test:smoke     # verifica o bundle IIFE (caminho do addon) sem browser
npm run check          # build + testes + smoke, tudo de uma vez
npm run build:examples # site estático em examples/dist/
```

O site e os dois playgrounds apontam para o **fonte** dos pacotes, não para `dist/`: editar um componente recarrega na hora.

### Exemplos ao vivo

`npm run dev:examples` sobe a referência visual em [`examples/`](examples/): uma página por componente, com **demo ao vivo**, controles que alteram as `options` em tempo real, console dos eventos que o componente dispara, tabela de API e as notas de porte.

Cobre o **catálogo inteiro**, não só o que já foi portado: os pendentes e os 8 mortos têm página com funcionalidade, tamanho, amarra a desatar e onda de porte, para o acompanhamento não depender de abrir o addon. Só os portados têm demo ao vivo.

Dois testes de contrato amarram o site ao core: toda página marcada como portada precisa existir em `@sk-ui/core`, e **todo componente exportado pelo core precisa ter página** — portar sem documentar quebra o build.

O roteamento é por hash, então `examples/dist/` é um punhado de arquivos estáticos que funciona servido de qualquer subpasta.

> Em ambiente com `allowScripts` restritivo do npm, o `esbuild` (dependência do Vite) precisa do postinstall liberado uma vez: `npm install-scripts approve esbuild && npm rebuild esbuild`. Já está registrado no `package.json` da raiz.

## Testes

| Suíte | Testes | Cobertura |
| --- | --- | --- |
| `@sk-ui/core` | 781 | 96,5% linhas · 100% funções |
| `@sk-ui/react` | 89 | 95,8% linhas · 100% funções |
| exemplos | 50 | — |
| smoke do bundle IIFE | 30 verificações | — |

A suíte dos exemplos (`npm run test:examples`) é um smoke: toda página precisa renderizar sem lançar e todo link `#/x` precisa apontar para uma página existente. Existe porque as páginas são código — constroem DOM e instanciam os componentes de verdade —, e um erro em uma delas só apareceria ao navegar até ela no navegador.

Vitest + jsdom. Os thresholds de cobertura no `vitest.config.js` de cada pacote são **piso, não meta**: existem para a cobertura não cair sem ninguém perceber quando a próxima onda de componentes entrar.

Três detalhes do ambiente, resolvidos em `test/setup.js` de cada pacote (vale ler antes de escrever teste novo):

- `localStorage` não chega aos testes — o Node 26 reserva o nome e só o ativa com `--localstorage-file`. Instalamos um Storage em memória.
- `documentElement.clientWidth/Height` são 0 no jsdom, e os componentes os usam como borda da viewport. Fixados em `window.innerWidth/innerHeight`.
- jsdom não faz layout: use o helper `medir(el, {top, left, width, height})` de `test/helpers.js` para fixar o retângulo de um elemento antes de testar posicionamento.

## Documentação

- [`examples/`](examples/) — **referência visual** com demo ao vivo de cada componente (`npm run dev:examples`).
- [`docs/CATALOGO.md`](docs/CATALOGO.md) — os 31 componentes da origem, o que cada um faz e para onde vai.
- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) — as decisões de build, tokens, ícones e fronteira de pacotes, com o porquê.
- [`docs/MIGRACAO.md`](docs/MIGRACAO.md) — ordem de porte, as 4 amarras a desatar e o checklist por componente.
