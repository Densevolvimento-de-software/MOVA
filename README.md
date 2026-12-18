# MOVA

ERP multi-tenant para redes, grupos e lojas. Este repositório inicia a construção incremental do novo sistema; o legado em produção continua separado.

## Estrutura

- [Web](apps/web/README.md): aplicação frontend independente.
- [API](apps/api/README.md): backend como monólito modular.
- [Terraform](infrastructure/terraform/README.md): ciclo de vida próprio para infraestrutura.
- [Visão arquitetural](docs/architecture/overview.md): fronteiras e contratos.
- [Documentação do MOVA V2](docs/planning/backend-v0.1.0/README.md): PRD, decisões técnicas e plano de migração.
- [ADR 0001](docs/adr/0001-monorepo.md): decisão pelo monorepo convencional.

## Fronteiras

Web e API terão dependências, builds, testes e deploys independentes. A comunicação ocorrerá por contratos OpenAPI; uma aplicação não importa o código-fonte da outra. A infraestrutura também terá seu próprio ciclo de vida.

## Evolução

A [stack aprovada do backend](docs/planning/backend-v0.1.0/BACKEND_STACK.md) define Java, Spring Boot, Maven, PostgreSQL e Flyway. O repositório ainda contém a estrutura inicial: a API não está executável, e o destino de infraestrutura descrito na documentação não equivale a um ambiente provisionado ou validado.

Merge, deploy e release são etapas distintas. Integrar código não disponibiliza automaticamente uma funcionalidade aos usuários.

## Guias de engenharia

- [Política de desenvolvimento](docs/engineering/development-policy.md): fluxo de trabalho, revisão e entrega.
- [Estratégia de testes](docs/engineering/testing-strategy.md): níveis de teste e evidências esperadas.
