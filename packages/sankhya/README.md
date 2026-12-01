# @sk-tecnologia/dev-kit-ui-sankhya

Pacote **ainda vazio** — reservado para o que não pode entrar no `@sk-tecnologia/dev-kit-ui` porque conhece o modelo de dados da plataforma Sankhya ou o contrato de `ApiService` dos addons.

## O que mudou em relação ao plano

O levantamento previa trazer para cá quatro componentes de "produto" do `modulo-manutecao-skms-all-addon`. No porte, o acoplamento deles com o ERP se mostrou só a ponta (a chamada ao `ApiService` e o formato da resposta); cortada a ponta, o resto era UI genérica. Eles entraram **no core**, com API em inglês (ver [`docs/CONVENCOES.md`](../../docs/CONVENCOES.md)):

| Origem (addon) | Hoje no `@sk-tecnologia/dev-kit-ui` |
| --- | --- |
| `PainelDinamico` + `LayoutTelaHelper` | `DynamicPanel` (+ `normalizeLayout`, `groupFields`) |
| `ScreenConfigModal` + `VinculoConfigModal` | `FieldLayoutEditor` (`fieldScope: 'shared'` / `'perTab'`) |
| `VinculoGenericoController` | `LazySections` |

## O que vem para cá

| Item | Por que não está no core |
| --- | --- |
| **Adaptadores** do formato do ERP para as opções do core | Conhecem `MTL_TELA` / `MTL_TELAABA` / `MTL_TELACAMPO` e as respostas de `renderizarTela`, `obterConfiguracaoAbasVinculo`, `listarVinculoGenerico`… |
| `NivelIcones` (de `Tree/NivelIcones`) | Catálogo de ícones de nível cuja chave é a coluna `MMS_TRDNIV.ICONE`; entra na `Tree` via `options.getIcon(node)` |

O que os adaptadores traduzem:

| Formato Sankhya | Formato do core |
| --- | --- |
| nó `{codMap, codMapPai, filhos}` | `{id, parentId, children}` — `TreeStructure`, `Tree` |
| tipos do dicionário (`PESQUISA`, `INTEIRO`, `DECIMAL`, `LISTA`…) | `type: 'lookup' \| 'integer' \| 'decimal' \| 'list' …` — `DynamicFields`, `DynamicPanel` |
| item de pesquisa `{cod, desc}` | `{code, description}` — `SearchModal` |
| `SEQUENCIA` como chave de linha | `getRowKey: (row) => row.SEQUENCIA` — `DataGrid` (e `gridOptions` do `LazySections`) |
| abas/campos de `MTL_TELA*` | `layout: {tabs: [{id, title, fields: [{field, label, type, order, visible, group}]}]}` — `DynamicPanel`, `FieldLayoutEditor` |
| métodos do `ApiService` | `load` / `save` / `loadSection` (funções que devolvem Promise ou chamam `done`) |

Até os adaptadores existirem, cada tela faz essa conversão no próprio controller.

## Por que não no core

O core precisa servir um projeto React que não tem Sankhya nenhum por trás. Um componente que só funciona se existir `MTL_TELACAMPO` do outro lado não é um componente de UI genérico — é um componente de produto. Mantê-los aqui deixa a fronteira explícita em vez de contrabandear o contrato do ERP para dentro de uma lib de UI.

Este pacote depende do core; o core nunca depende dele.
