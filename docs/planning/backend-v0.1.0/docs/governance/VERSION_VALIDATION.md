# MOVA — verificação documental de versões

**Data da consulta:** 15/12/2026 · **Versão documental:** 0.1.0.  
**Resultado:** as versões principais aprovadas foram localizadas em fontes oficiais.  
**Limite:** não houve instalação, resolução de POM, execução de aplicação, teste ou validação em conta AWS nesta tarefa.

## 1. Baseline principal

| Componente | Versão aprovada | O que foi confirmado | Fonte oficial |
|---|---|---|---|
| Java | 25 LTS | A linha 25 consta como LTS no roadmap | [Oracle Java SE Support Roadmap](https://www.oracle.com/java/technologies/java-se-support-roadmap.html) |
| Eclipse Temurin | 25.0.5.1+2 | Build completo publicado no anúncio de 27/11/2026 | [Adoptium release announcement](https://adoptium.net/news/2026/11/eclipse-temurin-8u514-110331-170211-210131-25051-27011-available) |
| Spring Boot | 4.2.0 | Documentação 4.2.0 informa Java 17–27 e Maven 3.6.3 ou superior | [System Requirements](https://docs.spring.io/spring-boot/system-requirements.html) |
| Apache Maven | 3.10.2 | Release identificada como disponível | [Maven 3.10.2 Release Notes](https://maven.apache.org/docs/3.10.2/release-notes.html) |
| Maven Wrapper | 3.3.4 | Página oficial identifica a release e fornece integridade dos arquivos | [Download Maven Wrapper](https://maven.apache.org/tools/wrapper/download.cgi) |
| PostgreSQL | 18.7 | Release notes identificam versão e data de 12/11/2026 | [PostgreSQL 18.7 Release Notes](https://www.postgresql.org/docs/release/18.7/) |

O roadmap comercial da Oracle não é um contrato de suporte para Eclipse Temurin. A publicação do JDK não comprova que o builder de imagem escolhido use automaticamente essa mesma distribuição ou build.

O [histórico do RDS PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/doc-history.html) registra suporte à versão 18.7 em 26/11/2026. A disponibilidade e configuração no destino ainda precisam ser verificadas para conta, região, classe, extensões e políticas de atualização. Não foi consultada nenhuma conta AWS nesta edição.

## 2. Snapshot do BOM consultado

A [tabela de dependências gerenciadas do Spring Boot](https://docs.spring.io/spring-boot/appendix/dependency-versions/coordinates.html), identificada como 4.2.0 na consulta, apresentou:

| Componente | Valor observado | Política oficial do MOVA |
|---|---|---|
| Hibernate ORM | 7.4.15.Final | Resolvido pelo Boot, sem pin redundante |
| Flyway | 12.11.0 | Resolvido pelo Boot; módulos concretos verificados no incremento |
| HikariCP | 7.1.0 | Resolvido pelo Boot |
| Driver JDBC PostgreSQL | 42.7.14 | Resolvido pelo Boot; não confundir com servidor 18.7 |
| Testcontainers | 2.0.5 | Resolvido pelo Boot consultado; não adicionar BOM concorrente sem motivo |

Estes valores registram a pesquisa, não criam cinco overrides obrigatórios. O POM efetivo e a árvore de dependências do projeto serão a evidência de resolução real. Não derivar coordenadas de artefatos de releases anteriores sem conferir a documentação da linha adotada.

## 3. Tecnologias aprovadas com versão ainda não selecionada

### Springdoc

A [matriz oficial](https://springdoc.org/faq.html) relaciona Spring Boot 4.2.x às linhas Springdoc 3.2.1–3.3.x. A escolha de Springdoc está aprovada; uma versão exata ainda precisa de seleção e teste da geração OpenAPI/Swagger UI. A recomendação da página sobre release corrente não é uma aprovação automática do MOVA.

### Spring Modulith

A [página de compatibilidade](https://docs.spring.io/spring-modulith/reference/appendix.html) foi apresentada com cabeçalho 2.2.0, mas a tabela consultada ainda exibia combinações anteriores/snapshot. Ela não forneceu evidência suficiente para homologar a combinação exata com Boot 4.2.0.

Manter a adoção incremental aprovada, selecionar o BOM/versão no incremento pertinente e validar a combinação. Não presumir gestão pelo Boot nem inferir compatibilidade apenas pelo número de release.

### Outras ferramentas

ArchUnit, plugins JaCoCo/PIT, ferramentas OpenAPI, openapi-typescript, builder/run image, Terraform e providers terão versões explícitas quando selecionadas. Verificar primeiro o que já é administrado pelo Parent/BOM. Ferramenta aprovada conceitualmente não equivale a qualquer versão escolhida por um template.

## 4. Evidências executáveis ainda necessárias

| Etapa | Evidência esperada | Quando |
|---|---|---|
| JDK e build | Distribuição/build/CPU; Maven efetivamente invocado pelo Wrapper | Bootstrap autorizado |
| Resolução | POM efetivo, árvore de dependências, plugins e ausência de overrides inesperados | Introdução/atualização das dependências |
| Inicialização | Aplicação mínima e teste de contexto com o conjunto aprovado | Bootstrap |
| Persistência | PostgreSQL real, migration de base vazia/evolução e comportamento transacional | Primeira persistência |
| Qualidade | Execução das ferramentas com Java 25 e compatibilidade dos relatórios | Adoção de cada gate |
| Contrato | OpenAPI/Swagger, serialização e diff confiável | Primeiros endpoints publicados |
| Imagem | Builder/runtime real, distribuição JVM, plataforma, non-root e digest | Containerização |
| Ambiente AWS | Versão/região/configuração, rede, permissões, custo e recuperação | Preparação do deploy |

Este relatório não afirma que a validação executável falhou. Ela **não foi executada**, pois a atividade atual é documental. Os pins aprovados foram preservados.

## 5. Manutenção desta evidência

URLs de documentação corrente podem mudar. Guardar a versão identificada e a data de consulta; em atualizações, registrar fonte e resultado do build correspondente. Substituir versões exige decisão e evidência, não apenas atualizar esta tabela para o número mais recente.
