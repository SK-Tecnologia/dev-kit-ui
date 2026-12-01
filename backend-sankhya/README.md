# backend-sankhya

Peças de backend que as telas da `@sk-tecnologia/dev-kit-ui` usam num addon Sankhya. Não entram em nenhum pacote npm.

| Arquivo | Destino no addon |
| --- | --- |
| `datadictionary/screens/MTL_TELACONFIG.xml` | `datadictionary/screens/` — preferências e configuração das telas em JSON. |
| `libs/sankhya-motor-telas-lib-1.0.0.jar` + `.pom` | Maven local (`mvn install:install-file`) e `moduleLib` no `model/build.gradle`. |

Como usar, por que `MTL_TELA*` saiu e o que ainda usamos do motor: [docs/BACKEND-SANKHYA.md](../docs/BACKEND-SANKHYA.md).
