# Arquitetura e decisões

Cada seção registra uma decisão e o motivo dela, para que uma mudança futura seja uma escolha consciente e não um acidente.

## 1. O core é vanilla, e continua vanilla

Os componentes da origem já são framework-free: `options` + `mount(el)`, innerHTML + rewire, callbacks para fora, nenhum conhecimento de Angular ou de `ServiceProxy`. Essa disciplina é o que torna a extração viável — e é o que permite que o mesmo código sirva uma tela Angular do Sankhya e um app React.

Portanto: **nenhuma dependência de runtime no core.** Framework entra só nos pacotes de wrapper.

### Por que não reescrever em React e gerar web components

Porque o addon não pode consumir React (não tem bundler nem build step), e web components trariam Shadow DOM — que isolaria justamente o CSS que a tela Sankhya ao redor precisa compartilhar. O caminho inverso (vanilla no core, wrapper fino em React) atende os dois consumidores sem penalizar nenhum.

## 2. Três formatos de saída, um código-fonte

| Arquivo | Formato | Consumidor |
| --- | --- | --- |
| `dist/dev-kit-ui.js` | ESM | React, Vite, Next, Webpack |
| `dist/dev-kit-ui.cjs` | CommonJS | Node, ferramentas legadas, Jest |
| `dist/dev-kit-ui.global.js` | IIFE | Addon Sankhya (`<script src>`) |
| `dist/dev-kit-ui.css` | CSS | ambos |
| `dist/types/` | `.d.ts` | autocomplete e type-check |

O build IIFE (`src/global.js`) reexporta de `src/index.js` e publica os globais `window.Toast`, `window.ConfirmDialog`, … — os nomes do addon **sem o prefixo `Sk`** (`window.SkToast` virou `window.Toast`), sem apelidos de compatibilidade. Tudo também fica agregado em `window.DevKitUI`, com os ícones no namespace `DevKitUI.icons` (`iconSvg`, `ICONS`, `registerIcon`, `renderIcons`) as funções de cor em `DevKitUI.colorUtils` e os demais utilitários ESM em `DevKitUI.select`, `DevKitUI.dynamicFields` e `DevKitUI.layout` (nada solto em `window`). Migrar uma tela é trocar 23 tags `<script>` por uma só e atualizar nos controllers os nomes antigos — de global **e** de método/opção, porque a API foi traduzida (§10).

`src/global.js` importa de `./index.js` (e não dos componentes diretamente) para que o CSS emitido pelos dois builds seja idêntico — caso contrário o arquivo global sairia sem os tokens e as classes base.

## 3. Tipos por JSDoc, não TypeScript

O código é JavaScript com JSDoc; o `.d.ts` é gerado por `tsc --allowJs --emitDeclarationOnly`.

Motivo: quando a decisão foi tomada faltavam ~13.000 linhas para portar, incluindo arquivos de 1.000+ linhas. Converter tudo para TS multiplicaria o custo e o risco de regressão de um porte que, de resto, é quase cópia. JSDoc entrega autocomplete e tipos publicados sem transformar o porte em reescrita. Se um dia o core virar TS, será por decisão própria, não por efeito colateral da extração.

## 4. Tokens CSS, não cores literais

`src/styles/tokens.css` é a fonte única. Nenhum componente usa cor literal — sempre `var(--dk-*)`.

Na origem, os mesmos `--mms-*` estavam **duplicados no topo dos 7 CSS de tela**, e o `#00e277` aparecia hardcoded dentro de componentes. Aqui cada token tem fallback para o `--mms-*` equivalente:

```css
--dk-brand: var(--mms-brand, #22c55e);
```

Com isso, uma tela do addon que já define `--mms-brand` continua mandando na cor durante a migração, sem alteração. Um projeto React só redefine `--dk-*` em `:root`.

> **Divergência herdada, ainda não resolvida:** o valor real em uso nos `--mms-brand` das telas é `#22c55e`, mas a skill `mms-design-system` do addon documenta `#00e277` como cor de marca, e esse valor aparece hardcoded em `CustomSelect`. Os dois estão expostos (`--dk-brand` e `--dk-accent`) até alguém decidir qual é a marca. Não foi unificado por conta própria — é decisão de design, não de engenharia.

## 5. Ícones inline, e **nenhum** Tailwind

A origem carrega **três** coisas por CDN em runtime: `cdn.tailwindcss.com` (injetado por JS), `unpkg.com/lucide@latest` e os dois scripts do Ionicons. Os componentes misturam `<i data-lucide>` com `<ion-icon name>`.

Isso é inviável numa biblioteca: quebra sob CSP restritiva, quebra offline, e `lucide@latest` significa que um release de terceiro pode mudar o visual do produto sem aviso.

**Ícones** viram strings SVG em `src/icons/index.js`, com o mesmo traçado do Lucide (24×24, `currentColor`, stroke 2). `registerIcon()` permite ao consumidor acrescentar glifos sem fork. Glifo **sólido** com viewBox próprio (ex.: os ícones de nível `level-*`, SVG original do Font Awesome) é registrado com `{viewBox}` e sai com a classe `dk-icon--solid`. Os nomes do Ionicons continuam funcionando via tabela de alias, e `renderIcons()` converte markup legado (`data-lucide`, `<ion-icon>`) — isso existe para a migração, não para código novo.

**Tailwind foi retirado do core.** A decisão original era mantê-lo em build-time com `preflight` desligado; o primeiro componente portado que usa utilitárias (`CustomSelect`) mostrou o furo: as utilitárias que o markup usa são `hidden`, `relative`, `w-full`, `truncate`, `flex-1`, `bg-white`, `shadow-lg`, `px-3`… Emitir essas classes no CSS de uma biblioteca é despejar nomes genéricos no namespace global de quem a consome — um `.hidden{display:none}` nosso pode mudar o comportamento de um app React que já tem a própria `.hidden`.

As duas saídas eram `prefix: 'dk-'` no Tailwind ou CSS próprio. Ambas exigem reescrever o mesmo markup (`class="hidden"` → outra coisa), mas a segunda não carrega uma dependência de build. Então: **cada componente traz o próprio CSS, com classes prefixadas**, e o core não depende de Tailwind em lugar nenhum. O `postcss.config.js` ficou só com o autoprefixer.

Consequência para os próximos portes: as ~33 utilitárias do `DataGrid` e as 16 do `Tree` viram CSS do componente. É trabalho mecânico e o resultado é um CSS menor e auditável.

## 6. Classes de chassi vêm junto

`.form-input`, `.form-label`, `.custom-scrollbar`, `.checkbox-custom`: a origem usava essas classes dentro dos componentes mas as definia no CSS de cada *tela*. Um componente que só fica certo se a tela trouxer o CSS dele não é reusável.

`src/styles/base.css` define as versões `.dk-*` e mantém os nomes antigos como alias, para o markup existente do addon não quebrar durante a transição.

## 7. A fronteira `core` × `sankhya`

Fica em `@sk-tecnologia/dev-kit-ui-sankhya` o que conhece o modelo de dados do ERP (formato de abas/campos de tela, nós `codMap`/`codMapPai`, tipos `PESQUISA`/`INTEIRO`…, item `{cod, desc}`, `SEQUENCIA` como chave) ou exige um `ApiService` com métodos específicos.

O plano original punha ali `PainelDinamico`, `ScreenConfigModal`, `VinculoConfigModal` e `VinculoGenericoController`. No porte, a regra foi aplicada ao **código**, não ao componente: o que conhecia o ERP era só a ponta (a chamada ao `ApiService` e o formato da resposta). Cortada a ponta, o resto era UI genérica e entrou no core como `DynamicPanel`, `FieldLayoutEditor` e `LazySections` — recebendo layout/seções prontos ou uma função `load`/`loadSection`. Em `@sk-tecnologia/dev-kit-ui-sankhya` ficam os **adaptadores** que traduzem o formato do ERP para essas opções, e o catálogo de ícones de nível (`LEVEL_ICONS`/`mapLevelIcon`, chave `MMS_TRDNIV.ICONE`), cujos SVGs originais entraram no registro do core como ícones sólidos `level-*`.

O pacote continua usando o core (grid, toolbar, tokens) — só não é publicado como parte dele. O core precisa servir um projeto React que não tem Sankhya nenhum atrás; contrabandear o contrato do ERP para dentro dele tornaria a fronteira invisível e, em pouco tempo, inexistente.

## 8. Sem binding reativo — e o que isso significa em React

O core não observa nada: `mount()` reconstrói via innerHTML. O wrapper React traduz isso para "re-mount quando as props mudarem" (`useComponent`), que é o contrato que um componente React precisa oferecer.

Exceção deliberada: `InfoCard` com `children` usa `createPortal` para o React renderizar o corpo de verdade dentro do chassi desenhado pelo core — sem innerHTML, preservando estado e eventos do React. Esse é o padrão a seguir quando um componente portado tiver slot de conteúdo.

## 9. Z-index em um lugar só

`--dk-z-dropdown: 10000`, `--dk-z-tooltip: 10001`, `--dk-z-modal: 10020`, `--dk-z-toast: 10050`. Na origem esses números estavam espalhados por arquivo. Centralizados, dá para auditar as sobreposições de uma vez e o host pode deslocar a faixa inteira se precisar conviver com o z-index de outro app.

## 10. API pública em inglês

Depois do porte, toda a API pública foi traduzida: nomes de componente (`Paginador` → `Pagination`, `FiltroColuna` → `ColumnFilter`, `FiltroLateral` → `FilterPanel`, `CamposDinamicos` → `DynamicFields`, `AgendaTecnicos` → `ResourceSchedule`, `TreeEstrutura` → `TreeStructure`), pastas e arquivos em kebab-case, métodos (`destroy`, `open`/`close`, `isOpen`, `init`, `getValues`), opções, callbacks `on*` no padrão React, enums minúsculos (`'date' | 'datetime' | 'time'`), classes CSS `.dk-<componente>-*` e os ícones (`iconSvg`, `ICONS`, `registerIcon`, `renderIcons`). Comentários, documentação e textos exibidos ao usuário continuam em português.

Motivo: o mesmo componente serve um app React, onde a convenção de props é inglês, e a mistura (`options.linhas` ao lado de `onRowSelect`) obrigava quem consome a decorar qual nome estava em qual língua. As regras — e as tabelas de nome antigo → novo — estão em [`CONVENCOES.md`](CONVENCOES.md), que vale para todo componente novo.
