# MOVA — registro consolidado de decisões

**Versão:** 0.1.0 · **Data:** 15/12/2026 · **Estado documental:** revisão.  
**Objetivo:** preservar o que foi aprovado sem confundir aprovação de desenho, publicação de versão, implementação e homologação.

Fonte de aprovação: mensagens explícitas do usuário e handoff, conforme [SOURCES.md](SOURCES.md). A data desta consolidação não é a data de cada aprovação histórica. Regras Q1–Q92 permanecem em documento de negócio próprio.

## 1. Bloco 01 — Backend Core

| Decisão | Estado | Detalhamento |
|---|---|---|
| Java 25 LTS, Temurin 25.0.5.1+2, Boot 4.2.0, Maven 3.10.2, Wrapper 3.3.4 | Aprovado em conversa; publicação confirmada; execução pendente | [Stack](../../BACKEND_STACK.md) e [verificação](VERSION_VALIDATION.md) |
| Projeto Maven único, sem multimódulos inicialmente | Aprovado | Evolução conforme necessidade real |
| Spring Boot Parent/BOM centralizado | Aprovado | Não pressupõe gestão de todas as bibliotecas e plugins |

## 2. Bloco 02 — Persistência

| ID | Decisão aprovada | Condição ou limite relevante |
|---|---|---|
| P01 | Banco PostgreSQL único e schema compartilhado por ambiente | Tenant = Rede; não criar banco por novo cliente |
| P02 | Identificação explícita do tenant | Dados pertencentes à Rede, inclusive filhos, com discriminador; constraints impedem relações entre tenants |
| P03 | JPA primeiro e SQL explícito quando justificado | Sem CQRS ou jOOQ antecipados |
| P04 | Flyway com migrations SQL, Hibernate validate, Expand and Contract e roll forward preferencial | Migrations compartilhadas imutáveis, execução e privilégios controlados |
| P05 | Transações por caso de uso, Spring `@Transactional`, Read Committed | Concorrência tratada conforme invariante, não por uma estratégia única global |
| P06 | HikariCP | Dimensionamento por métricas; sem PgBouncer/RDS Proxy inicial |
| P07 | PostgreSQL 18.7; dependências de persistência pelo Boot BOM; introdução incremental | Sujeito à validação executável e condições do destino |
| P08 | Testcontainers PostgreSQL real, JUnit Jupiter, Spring Boot Test e AssertJ | Validar comportamento, migrations, constraints, isolamento e transações |

Fonte técnica corrente: [BACKEND_STACK.md](../../BACKEND_STACK.md). Justificativa estrutural: [ADR-002](../architecture/adr/ADR-002-shared-postgresql.md).

## 3. Bloco 03 — Arquitetura e qualidade arquitetural

| ID | Decisão aprovada | Condição ou limite relevante |
|---|---|---|
| A01 | Package by Feature e Adaptive Layered Architecture | Capacidades reais, projeto Maven único e módulos incrementais |
| A02 | Layered pragmática, Ports and Adapters seletivos, modelo JPA unificado inicialmente | Respeitar princípios e Boy Scout Rule; abstração precisa de motivo |
| A03 | Fronteiras explícitas, contratos públicos e propriedade dos dados | Dependências acíclicas; não acessar repositories de outro módulo |
| A04 | Comunicação síncrona primeiro, eventos de domínio seletivos | Preservar consistência transacional; sem broker inicial |
| A05 | DDD pragmático e modelagem orientada a comportamento | Transaction Script para simples; domínio rico para regras complexas |
| A06 | Compartilhamento mínimo com ownership e Shared Kernel seletivo | Composição preferencial; sem `shared` genérico |
| A07 | Spring Modulith primeiro, ArchUnit seletivo e fitness functions | Adoção incremental; gates obrigatórios; versão e compatibilidade por validar |
| A08 | Monólito primeiro, arquitetura evolutiva e extração seletiva | Escala por métricas; extração precisa de justificativa técnica/operacional |

Fonte de estrutura: [ARCHITECTURE.md](../architecture/ARCHITECTURE.md). Justificativa: [ADR-001](../architecture/adr/ADR-001-modular-monolith.md).

## 4. Bloco 04 — Testes e qualidade

| ID | Decisão aprovada | Condição ou limite relevante |
|---|---|---|
| T01 | Pirâmide adaptativa, testes por risco e comportamento, FIRST | TDD não obrigatório; testes de regressão; sem proporções universais |
| T02 | JUnit Jupiter e AssertJ, AAA, nomes expressivos | Testes determinísticos, independentes e legíveis |
| T03 | Dependências reais primeiro, mocks seletivos nas fronteiras | Mockito, Strict Stubbing e verificação de estado preferencial |
| T04 | Infraestrutura real, slices seletivos e integridade transacional | PostgreSQL/Testcontainers, migrations, isolamento, concorrência, Surefire/Failsafe |
| T05 | MockMvc primeiro, contratos e segurança | HTTP, RFC 9457, autenticação, autorização e isolamento |
| T06 | Espelhamento de packages, separação por tipo e infraestrutura mínima | Estrutura Maven, fixtures seletivas, composição e dados sintéticos |
| T07 | Cobertura por risco e efetividade, mutação seletiva | JaCoCo, PIT incremental, sem percentual mínimo arbitrário inicial |
| T08 | Testes contínuos, gates e aprovação com evidência | GitHub Actions, fail closed, revisão independente, humano e Definition of Done |

Aplicação prática: [ENGINEERING_GUIDELINES.md](../engineering/ENGINEERING_GUIDELINES.md). As evidências ainda serão produzidas por incremento.

## 5. Bloco 05 — API e contratos

| ID | Decisão aprovada | Condição ou limite relevante |
|---|---|---|
| API01 | RESTful pragmática, recursos, Spring MVC e desenvolvimento orientado a contrato | Controllers enxutos; nesting contextual; esclarecer estado do BFF conforme SEC03 |
| API02 | DTOs explícitos, records e mapping manual primeiro | Request/Response separados; MapStruct e projeções seletivos |
| API03 | Validação de fronteira, invariantes, validação contextual e constraints | Bean Validation/Hibernate Validator, entrada estrita, normalização contextual e fail fast |
| API04 | Semântica HTTP e contratos explícitos, serialização segura de precisão | String decimal para dinheiro, ISO 8601, PATCH explícito e cache conservador |
| API05 | RFC 9457, tratamento central, exceções de domínio e códigos estáveis | ProblemDetail, Result seletivo, fail secure e rastreabilidade |
| API06 | Offset primeiro, cursor seletivo, consultas explícitas e projeções | Queries conscientes do tenant, limites, Specifications seletivas e prevenção de N+1 |
| API07 | URI versionada, OpenAPI, code first com governança e compatibilidade | `/api/v1`, Springdoc, Swagger UI, openapi-typescript, breaking changes e Expand/Contract |
| API08 | Integridade transacional, idempotência seletiva, concorrência e retries controlados | Condicionais HTTP, outbox seletiva, reconciliação e operações recuperáveis |

Fonte: [stack](../../BACKEND_STACK.md) e [engenharia](../engineering/ENGINEERING_GUIDELINES.md). OpenAPI implementado será a fonte do contrato de transporte de cada endpoint; este pacote não fabrica um catálogo completo de endpoints.

## 6. Bloco 06 — Segurança e multi-tenancy

| ID | Decisão | Estado e limites |
|---|---|---|
| SEC01 | Security by Design, defesa em profundidade, menor privilégio, negação por padrão e política central | **Aprovado**: Spring Security, autorização híbrida por escopo, enforcement nos pontos relevantes, fail secure |
| SEC02 | Identidade gerenciada, Cognito Essentials, OIDC/OAuth 2.0, Code/PKCE e identidade independente do provedor | **Aprovado**: Managed Login preferencial, pool por ambiente, convite, MFA por risco, migração incremental; execução ainda não homologada |
| SEC03 | Tokens curtos, rotação de refresh, BFF, sessões no servidor, revogação imediata e autorização contínua | **Aprovado**: PostgreSQL primeiro, Spring Session JDBC preferencial, single flight e fail secure; topologia/protocolo a comprovar |
| SEC04 | RBAC híbrido por escopo, ABAC seletivo, overrides individuais e delegação hierárquica | **Aprovado**: catálogo explícito, decisão central/enforcement distribuído, autorização transacional; Q1–Q92 prevalecem |
| SEC05 | Detalhamento de multi-tenancy e contexto de tenant | **Pendente de aprovação específica**; escolhas P01/P02 e Rede como tenant continuam aprovadas |
| Detalhamento posterior | RLS/isolamento adicional, configuração operacional e demais decisões ainda não encerradas | **Pendente**; não atribuir aprovação a um título ou proposta |

## 7. Direções operacionais anteriores preservadas

| Tema | Estado | Limites |
|---|---|---|
| Terraform | Escolhido | Versões, contas, região, bootstrap e recursos ainda a concretizar |
| State S3 com `use_lockfile=true` | Direção pretendida no handoff | Sem DynamoDB inicial; separar ambientes e proteger state/plans; não provisionado nesta edição |
| ECS/Fargate e RDS | Destinos pretendidos | Custos, configuração, disponibilidade e recuperação pendentes |
| Buildpacks | Preferência aprovada | Comprovar runtime, plataforma, segurança e imagem por digest |
| CI/CD | Direção aprovada | API/Terraform independentes, OIDC, menor privilégio, aprovação humana e plano/digest revisados |
| Migração Strangler | Estratégia aprovada | Inventário, escritor único, sem dual-write padrão, reconciliação e recuperação por fluxo |
| Frontend legado temporário | Aprovado | Novo frontend depois do backend consolidado; sem stack definitiva de frontend escolhida aqui |
| Legado e Kommo | Continuidade/remoção segura exigidas pelo usuário | Sem congelar manutenção; Kommo ausente do novo backend |

## 8. Reconciliações aplicadas

| Tema | Regra preservada | Motivo |
|---|---|---|
| Loja muda de Grupo | Encerrar grants herdados e diretos anteriores; conservar deny direto | Q14–Q18 e handoff prevalecem sobre resumo divergente |
| Abas e contexto ativo | Exigir retorno à Rede/Loja necessária para gravar | Q63–Q66; exceção específica Q77 |
| Poder global | Seleção visual não reduz autoridade de `admin_geral` | Correção de Q1 |
| Suspensão vs. pendência | Suspensão imediata não é bloqueada por trabalho pendente | Correção explícita posterior |
| Aprovador | Capacidade efetiva, sem cargo obrigatório ou reserva por leitura | Q76–Q92 e correção Q88 |
| Autorização e sessões | Estado compartilhado de sessão coexistindo com réplicas sem estado local exclusivo | SEC03 detalha a direção stateless anterior |
| Papéis configuráveis | Necessidade original mantida; alcance coletivo ainda a fechar | Pedido do usuário não é substituído silenciosamente por overrides individuais |
| Handoff antigo | Aprovações posteriores de versões e Cognito substituem o estado pendente do handoff | Precedência temporal; documento histórico não invalida aprovações posteriores |

## 9. Uso do registro

Para aprovar implementação, vincular a decisão ao requisito e às evidências necessárias. A assinatura do pacote documental não comprova código. Para mudar uma decisão, explicar o motivo e registrar a substituição, preservando o histórico. As pendências acionáveis estão em [OPEN_DECISIONS.md](OPEN_DECISIONS.md).
