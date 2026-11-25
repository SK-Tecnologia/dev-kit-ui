# @sk-ui/sankhya

Pacote **ainda vazio** — reservado para os componentes que não podem entrar no `@sk-ui/core` porque não são genéricos: eles conhecem o modelo de dados da plataforma Sankhya ou o contrato de `ApiService` dos addons.

## O que vem para cá (do `modulo-manutecao-skms-all-addon`)

| Componente | Acoplamento que o mantém fora do core |
| --- | --- |
| `SkPainelDinamico` + `LayoutTelaHelper` | Consome `XxxControllerSP.renderizarTela`, formato de `MTL_TELA` / `MTL_TELAABA` / `MTL_TELACAMPO` |
| `SkScreenConfigModal` | Grava configuração de campo/aba via o mesmo contrato acima |
| `SkVinculoConfigModal` | Idem, no domínio das abas de vínculo; fala com `pesquisarTabelasDicionario` / `listarCamposTabela` |
| `SkVinculoGenericoController` | Exige um `ApiService` com `obterConfiguracaoAbasVinculo` / `salvarConfiguracaoAbasVinculo` / `criarAbaVinculoGenerica` / `listarVinculoGenerico` |
| `SkTree/NivelIcones` | Catálogo de ícones de nível cuja chave é `MMS_TRDNIV.ICONE` |

## Por que não no core

O core precisa servir um projeto React que não tem Sankhya nenhum por trás. Um componente que só funciona se existir `MTL_TELACAMPO` do outro lado não é um componente de UI genérico — é um componente de produto. Mantê-los aqui deixa a fronteira explícita em vez de contrabandear o contrato do ERP para dentro de uma lib de UI.

Eles continuam reusando o core (grid, toolbar, modal, tokens), só não são publicados como parte dele.
