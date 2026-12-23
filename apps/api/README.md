# API

Backend do MOVA organizado como monólito modular. Os módulos de negócio serão definidos a partir das regras de domínio, sem antecipar uma divisão que ainda não foi validada.

## Integração

OpenAPI é o contrato explícito de comunicação com a aplicação web. A API não importa código-fonte da web nem de outros aplicativos. Cada aplicação mantém dependências, build, testes e deploy independentes.

## Stack e estado

A [stack aprovada do backend](../../docs/planning/backend-v0.1.0/BACKEND_STACK.md) define Java e Spring Boot, com Maven para build, PostgreSQL para persistência e Flyway para migrações. Consulte lá as versões e o status de validação de cada escolha.

O [primeiro incremento do roadmap](../../docs/planning/backend-v0.1.0/docs/delivery/MIGRATION_ROADMAP.md#21-incrementos-do-backend-foundation) usa um único projeto Maven com Spring Boot 4.2.0, a classe de entrada `br.com.mova.MovaApplication` e um teste de contexto.

A aplicação inicia o contexto Spring sem HTTP e encerra normalmente. Os endpoints, o contrato OpenAPI, a persistência e a segurança ficam para os próximos incrementos.

## Requisitos

- Instale o JDK 25 (Eclipse Temurin 25.0.5.1+2 LTS) e disponibilize `java` e `javac` no `PATH`. Se definir `JAVA_HOME`, aponte para o mesmo JDK.
- Em Linux e macOS, tenha `unzip` e `sha256sum` ou `shasum` para o primeiro download. O SHA-256 em `.mvn/wrapper/maven-wrapper.properties` corresponde ao ZIP do Maven. Sem `unzip`, o Wrapper seleciona um arquivo TAR.GZ e a verificação de integridade falha.
- O Maven Wrapper 3.3.4 baixa o Apache Maven 3.10.2 e verifica o SHA-256 da distribuição. O primeiro build pode acessar repositórios públicos. É possível executar o projeto sem Maven global, Docker, banco de dados ou credenciais.

## Execução local

Execute os comandos a partir de `apps/api/`. Os resultados abaixo descrevem o comportamento esperado.

1. Confira as versões do Maven e do Java.

```bash
./mvnw -v
```

A saída deve mostrar Apache Maven 3.10.2 e Java 25.0.5.1. Se uma versão divergir ou estiver indisponível, interrompa a execução e registre o comando, o erro e a fonte para revisão.

2. Compile, teste e empacote a aplicação.

```bash
./mvnw clean verify
```

Sem configurar perfis ou variáveis da aplicação, o teste `MovaApplicationTest.contextLoads` (`@SpringBootTest` sem ambiente web) é executado, com relatório em `target/surefire-reports/`, e o build gera o JAR executável `target/mova-api-0.1.0-SNAPSHOT.jar`.

3. Inicie a aplicação.

```bash
java -jar target/mova-api-0.1.0-SNAPSHOT.jar
```

Os logs devem mostrar o banner do Spring Boot e a mensagem `Started MovaApplication`. Como não há servidor web, nenhuma porta é aberta e o processo encerra normalmente, com código de saída 0, logo após a inicialização.

## Referências

- [Stack aprovada do backend](../../docs/planning/backend-v0.1.0/BACKEND_STACK.md)
- [Roadmap, §2.1](../../docs/planning/backend-v0.1.0/docs/delivery/MIGRATION_ROADMAP.md#21-incrementos-do-backend-foundation)
- [Política de desenvolvimento](../../docs/engineering/development-policy.md)
- [Estratégia de testes](../../docs/engineering/testing-strategy.md)
