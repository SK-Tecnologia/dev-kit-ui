# Backend Sankhya: `MTL_TELACONFIG` e motor de telas

As telas feitas com a `@sk-tecnologia/dev-kit-ui` num addon Sankhya precisam de duas peças no backend. As duas estão versionadas em [`backend-sankhya/`](../backend-sankhya):

| Arquivo | O que é | Onde vai no addon |
| --- | --- | --- |
| `backend-sankhya/datadictionary/screens/MTL_TELACONFIG.xml` | Tabela de configuração das telas: preferências por usuário e padrão global, em JSON. | `datadictionary/screens/MTL_TELACONFIG.xml` |
| `backend-sankhya/libs/sankhya-motor-telas-lib-1.0.0.jar` (+ `.pom`) | Motor de telas: cache do dicionário, CRUD genérico por Jape e botões de ação nativos. | Maven local, como dependência `moduleLib` |

Este guia explica por que só sobrou a `MTL_TELACONFIG`, o que ainda usamos do motor e como instalar as duas peças. O passo a passo da tela fica no [guia de telas](GUIA-TELAS.md).

## 1. Por que não usamos mais `MTL_TELA`, `MTL_TELAABA` e `MTL_TELACAMPO`

O motor de telas nasceu com um módulo de layout (`motor-layout`). Ele guardava a apresentação de cada tela em tabelas próprias: `MTL_TELA`, `MTL_TELAABA`, `MTL_TELACAMPO`, `MTL_BOTAO` e `MTL_GRIDCOLUNA`. O front pedia `renderizarTela` e o motor fundia esse layout com o dicionário.

Com o `CrudScreen`, essa camada ficou duplicada:

- **Os campos vêm direto do dicionário.** `DicionarioCamposRepository` lê `TDDCAM`, `TDDPCO`, `TDDOPC` e `TDDLGC`/`TDDINS` e entrega obrigatório, somente leitura, aba (`UITabName`), opções e a ligação da pesquisa. O `CampoMetadata` do motor não traz obrigatório, somente leitura, aba nem ligação, por isso a leitura não passa por ele.
- **O layout é do usuário, não da tela.** Ordem, visibilidade, largura das colunas, campos do formulário e abas viraram preferência. O front funde o esquema do servidor com o layout salvo (`mergeSchemaLayout`, ver [campos dinâmicos](api/field-schema.md)) e grava o resultado como JSON numa linha da `MTL_TELACONFIG`.
- **As abas genéricas viraram configuração global.** Título, tabela, coluna de ligação, ícone e campos de cada aba genérica ficam em JSON na mesma `MTL_TELACONFIG`, com `ESCOPO = 'G'` e chave `abasGenericas` (`AbasGenericasConfig`).

Resultado: no addon de referência, as tabelas `MTL_TELA*`, `MTL_BOTAO` e `MTL_GRIDCOLUNA` saíram do dicionário (ver o `dbscripts/V6.xml`) e nenhum código de produção chama o `motor-layout`. Os adaptadores `schemaFromRenderizarTela`, `linkedTabsFromConfiguracao` e `fromLayoutTabs` do `@sk-tecnologia/dev-kit-ui-sankhya` continuam valendo: o formato `{abas: [{campos}]}` é o mesmo, só a origem mudou (dicionário + `MTL_TELACONFIG`).

## 2. A tabela `MTL_TELACONFIG`

Uma linha por `TELA + ESCOPO + CODUSU + CHAVE`, com o valor em JSON:

| Coluna | Tipo | Uso |
| --- | --- | --- |
| `TELA` | texto 60 | Nome da tela (ex.: `MMS_OrdemServico`). |
| `ESCOPO` | lista: `U` / `G` | `U` = preferência do usuário; `G` = padrão global e configuração da tela. |
| `CODUSU` | inteiro | Dono da preferência. `0` no escopo `G`. |
| `CHAVE` | texto 40 | `grid` (colunas), `form` (layout do formulário), `linkedTabs` (abas fixas), `abasGenericas` (escopo `G`)... |
| `VALOR` | caixa de texto | O JSON. |
| `VERSAO` | inteiro | Versão do formato do JSON. |
| `CODUSUALTER`, `DHCREATE`, `DHALTER` | auditoria | Preenchidos pelo dicionário e pelo repository. |

`ESCOPO` está na chave primária porque `CODUSU = 0` é o usuário SUP no Sankhya: não dá para usar `CODUSU = 0` como "padrão global", como na `TSICONF`.

Leitura e gravação passam só pelo `TelaConfigRepository` (`NativeSql` com `MERGE`). Na leitura, o valor do usuário vence o global.

### Instalar

1. Copie `backend-sankhya/datadictionary/screens/MTL_TELACONFIG.xml` para `datadictionary/screens/` do addon.
2. Copie do addon de referência as classes que usam a tabela (troque o pacote): `TelaConfigRepository`, `PreferenciaTelaService` (`PreferenciaTelaControllerSP`) e, se a tela tiver abas genéricas, `AbasGenericasConfig`.
3. No front, use `createServerStore` como `store` do `CrudScreen` (ver [adaptadores Sankhya](api/sankhya-adapters.md)).

## 3. O motor de telas: ainda precisamos dele?

Sim, mas só de três dos cinco módulos. Levantamento do addon de referência:

| Módulo | Uso no addon | Situação |
| --- | --- | --- |
| `motor-metadata` (`MetadataController`) | `obterTabela` (14 chamadas) para validar tabela e colunas antes do CRUD genérico das abas e resolver o `DOMAIN`. | **Usado** |
| `motor-crud` (`EntityCrudController`) | `buscarPorFiltroComInstancia`, `inserirComInstancia`, `atualizarComInstancia`, `excluirComInstancia`: CRUD das abas genéricas e de vínculo, sempre por Jape (eventos e regras nativas continuam disparando). | **Usado** |
| `motor-botoes` (`LocalActionButtonGateway`) | `BotoesTabelaCatalogo`: lista os botões de ação nativos (`TSIBTA`) da instância e executa Java, Script e Procedure no mesmo processo. | **Usado** |
| `motor-shared` | Exceções e utilitários dos três acima. | Usado (dependência) |
| `motor-layout` (`MTL_TELA*`) | Nenhum código de produção. Só um teste antigo. | **Não usado** |

O que **não** passa pelo motor: os campos dinâmicos (`DicionarioCamposRepository`, SQL de leitura direto no dicionário) e as preferências (`TelaConfigRepository`).

Conclusão: o jar continua no addon enquanto houver aba genérica, CRUD por instância ou botão de ação nativo. O `motor-layout` pode sair do jar (23 das 64 classes): basta gerar o `motor-all` sem ele no repositório `sankhya-motor-telas-lib`. Até lá ele vai junto, sem efeito, porque nada o chama e as tabelas dele não existem mais.

### Instalar o jar

O jar não está publicado em repositório remoto. Instale no Maven local a partir da cópia versionada:

```bash
mvn install:install-file \
  -Dfile=backend-sankhya/libs/sankhya-motor-telas-lib-1.0.0.jar \
  -DpomFile=backend-sankhya/libs/sankhya-motor-telas-lib-1.0.0.pom
```

No `model/build.gradle` do addon:

```groovy
repositories {
    mavenLocal()
}

dependencies {
    // moduleLib empacota o jar no addon. "implementation" não empacota
    // (NoClassDefFoundError no deploy) e moduleLib com fileTree(...) não funciona.
    moduleLib 'br.com.sktecnologia:sankhya-motor-telas-lib:1.0.0'
    // moduleLib não entra no classpath de teste.
    testImplementation 'br.com.sktecnologia:sankhya-motor-telas-lib:1.0.0'
}
```

Ligue o motor uma vez com um módulo Guice e injete os controllers onde precisar:

```java
@CustomModule
public class MotorTelasModule extends AbstractModule {

    @Provides @Singleton
    public MotorTelasCore provideMotorTelasCore() {
        return MotorTelasCore.configure();
    }

    @Provides @Singleton
    public MetadataController provideMetadataController(MotorTelasCore core) {
        return core.getMetadataController();
    }

    @Provides @Singleton
    public EntityCrudController provideEntityCrudController(MotorTelasCore core) {
        return core.getEntityCrudController();
    }
}
```

```java
@Component
public class MinhaAbaRepository {

    @Inject private MetadataController metadata;
    @Inject private EntityCrudController crud;

    public List<Map<String, Object>> listar(String tabela, String coluna, Object chave) throws Exception {
        // Valida a tabela no dicionário e resolve o DOMAIN (cache em memória).
        TabelaMetadata t = metadata.obterTabela(tabela);
        // Coluna vinda do front: confira contra t.getCampos() antes de montar o filtro.
        return crud.buscarPorFiltroComInstancia(t.getNomeTab(), t.getDomain(), t.getNomeInstancia(),
                coluna + " = ?", chave);
    }
}
```

Outros métodos do `EntityCrudController`: `buscarComInstancia`, `inserirComInstancia(nomeTab, domain, instancia, dados)`, `atualizarComInstancia(nomeTab, domain, instancia, pk, dados)` e `excluirComInstancia(nomeTab, domain, instancia, pk)` (e as versões sem instância). O `MetadataController` tem `obterTabela(nomeTab[, domain[, instancia]])`, `invalidar(nomeTab, domain)` e `invalidarTudo()`.

Botão de ação nativo:

```java
NativeActionButtonGateway gateway = new LocalActionButtonGateway();
// BotoesTabelaCatalogo (addon de referência) lista os botões da instância e
// chama o gateway, que executa no mesmo processo do Sankhya.
```

### Atualizar o jar

1. No repositório `sankhya-motor-telas-lib`: `mvn -q package` (sai em `motor-all/target/`).
2. Copie o `.jar` e o `.pom` para `backend-sankhya/libs/` e rode de novo o `mvn install:install-file`.

## 4. Checklist de um addon novo

- [ ] `MTL_TELACONFIG.xml` em `datadictionary/screens/`.
- [ ] `TelaConfigRepository` + `PreferenciaTelaService`.
- [ ] `DicionarioCamposRepository` + `CamposDinamicosCatalogo` + `CamposDinamicosService` (tabela liberada em `TABELAS_PERMITIDAS`).
- [ ] Se houver aba genérica, CRUD por instância ou botão de ação: jar do motor instalado + `MotorTelasModule`.
- [ ] **Não** criar `MTL_TELA`, `MTL_TELAABA`, `MTL_TELACAMPO`, `MTL_BOTAO` nem `MTL_GRIDCOLUNA`.
