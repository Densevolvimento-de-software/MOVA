# API

Backend do MOVA organizado como monólito modular. Os módulos de negócio serão definidos a partir das regras de domínio, sem antecipar uma divisão que ainda não foi validada.

## Integração

OpenAPI é o contrato explícito de comunicação com a aplicação web. A API não importa código-fonte da web nem de outros aplicativos. Cada aplicação mantém dependências, build, testes e deploy independentes.

## Stack e estado

A [stack aprovada do backend](../../docs/planning/backend-v0.1.0/BACKEND_STACK.md) define Java e Spring Boot, com Maven para build, PostgreSQL para persistência e Flyway para migrações. Consulte lá as versões e o status de validação de cada escolha.

Este diretório ainda é a estrutura inicial, sem aplicação executável nem build validado. O [primeiro incremento do roadmap](../../docs/planning/backend-v0.1.0/docs/delivery/MIGRATION_ROADMAP.md) prevê uma aplicação que sobe localmente e um teste de contexto. A especificação OpenAPI será criada junto aos endpoints aprovados.
