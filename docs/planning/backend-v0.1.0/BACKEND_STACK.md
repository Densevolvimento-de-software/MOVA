# MOVA — stack e políticas do backend

**Versão documental:** 0.1.0 · **Data:** 15/12/2026  
**Estado:** baseline aprovado em conversa, consolidado para revisão documental.  
**Validação:** publicação das versões principais confirmada; execução no MOVA não realizada nesta edição.

Este documento reúne a referência tecnológica do backend. Sua publicação como documento oficial do repositório ainda depende de revisão e autorização. Ele não aprova SEC05 nem escolhas posteriores ainda abertas. O inventário completo de decisões está em [DECISION_REGISTER.md](docs/governance/DECISION_REGISTER.md).

## 1. Direção arquitetural

Adotar **monólito modular por capacidade de negócio**, Package by Feature, camadas internas adaptáveis e DDD pragmático. Manter um único projeto Maven inicialmente. Usar contratos públicos entre módulos, propriedade explícita dos dados e dependências acíclicas.

Princípios obrigatórios já aprovados: KISS, YAGNI, DRY sem abstração prematura, SOLID pragmático, separação de responsabilidades, alta coesão, baixo acoplamento, segurança desde o desenho, boa experiência de desenvolvimento e evolução orientada por evidência. A Boy Scout Rule pede melhorar o código tocado dentro do escopo da mudança.

Legibilidade, manutenção simples e testes que detectem defeitos reais têm precedência sobre demonstrações de sofisticação técnica. Nenhuma tecnologia desta lista precisa entrar no bootstrap apenas por constar no baseline.

## 2. Versões principais aprovadas

| Componente | Baseline aprovado | Gerenciamento | Estado de evidência |
|---|---|---|---|
| Linguagem Java | **25 LTS** | Versão de linguagem/runtime explícita | LTS confirmado em fonte oficial; execução pendente |
| Distribuição JDK | **Eclipse Temurin 25.0.5.1+2** | Build completo; verificar SO, CPU, distribuição e integridade | Publicação confirmada; ambiente local/CI/imagem ainda não verificado |
| Spring Boot | **4.2.0** | Parent/BOM centralizado | Publicação e faixa Java/Maven documentadas; build pendente |
| Apache Maven | **3.10.2** | Distribuição invocada pelo Wrapper | Release oficial confirmada |
| Maven Wrapper | **3.3.4** | Scripts/configuração versionados; integridade da distribuição | Release oficial confirmada |
| PostgreSQL | **18.7**, major **18** | Pin explícito para desenvolvimento e testes | Release oficial confirmada; configuração RDS de destino ainda a verificar |

As fontes, datas e limitações estão em [VERSION_VALIDATION.md](docs/governance/VERSION_VALIDATION.md). A combinação Java 25/Maven 3.10.2 está dentro dos requisitos declarados do Boot 4.2.0; isso não comprova compatibilidade de toda dependência adicional.

O alvo é aplicação JVM. Não há decisão de adotar recursos preview, compilação nativa ou múltiplos módulos Maven no início. Compatibilidade com Apple Silicon e com a CPU de destino deve ser comprovada quando os ambientes forem preparados.

## 3. Política de dependências e versões

1. O Spring Boot Parent/BOM administra as dependências que efetivamente constam de sua gestão. Não repetir versões transitivas no POM sem razão.
2. Dependência não gerenciada precisa de versão explícita e validação de compatibilidade. A escolha de uma tecnologia não aprova automaticamente sua release mais recente.
3. Bibliotecas e plugins são introduzidos quando o incremento precisa deles. Um projeto mínimo não recebe toda a stack de uma vez.
4. Overrides exigem problema concreto, fonte oficial, análise do impacto e teste; não corrigir silenciosamente incompatibilidades com uma cascata de versões avulsas.
5. Registrar `effective-pom`, árvore de dependências e identificação da imagem nas evidências relevantes. A declaração em Markdown não substitui o que o build resolveu.
6. Atualizações devem ter review, evidências e estratégia de recuperação. Pins garantem repetibilidade; não significam congelamento indefinido de patches de segurança.

**Gerenciados pelo Boot consultado:** Spring Data JPA, Hibernate ORM, driver PostgreSQL, Flyway, HikariCP, bibliotecas de testes correspondentes e Testcontainers. A composição final precisa ser confirmada no POM efetivo.

**Versões próprias ainda a fechar:** Springdoc, Spring Modulith/BOM quando adotado, ArchUnit conforme a integração escolhida, ferramentas de comparação OpenAPI, openapi-typescript e plugins adicionais de qualidade que não forem administrados pelo Parent. JaCoCo e PIT precisam de compatibilidade efetiva com Java 25 e o pipeline.

Não assumir que o BOM do Boot gerencia todos os plugins Maven. A matriz do Spring Modulith consultada não foi suficiente para homologar sua combinação exata com Boot 4.2.0; ver [OD-03](docs/governance/OPEN_DECISIONS.md).

## 4. Stack por responsabilidade

| Responsabilidade | Escolha e justificativa | Trade-off / alternativa considerada | Quando reavaliar |
|---|---|---|---|
| Framework HTTP | Spring MVC, integrado ao modelo transacional imperativo | WebFlux exige modelo de execução diferente e não resolve sozinho os gargalos | Necessidade comprovada de streaming ou concorrência de I/O incompatível com a solução atual |
| Persistência principal | PostgreSQL compartilhado por ambiente; transações e constraints | Banco por tenant aumenta operação; compartilhamento reduz isolamento físico | Contrato de isolamento, recuperação individual ou carga justificar alternativa |
| Acesso relacional | Spring Data JPA/Hibernate por padrão | SQL explícito facilita consultas complexas, mas demanda disciplina própria | Query real demonstrar dificuldade, custo ou falta de clareza com JPA |
| SQL especializado | JPQL, projeções e SQL explícito quando justificado; ferramenta concreta escolhida no caso | jOOQ/CQRS globais acrescentariam outra abordagem prematuramente | Volume e complexidade recorrentes justificarem custo e manutenção |
| Evolução de schema | Flyway com SQL versionado; Hibernate `validate` | Geração automática de schema não é controle adequado de evolução compartilhada | Limitação concreta do processo de migrations, não preferência estética |
| Conexões | HikariCP, pool compartilhado pelas requisições da instância | PgBouncer/RDS Proxy adicionam operação e semântica a verificar | Medições de conexões, aquisição, failover e crescimento de réplicas justificarem |
| Identidade | Amazon Cognito Essentials; OIDC/OAuth 2.0, Code com PKCE | Serviço gerenciado reduz manutenção de credenciais, com custo e dependência do provedor | Requisitos, custo total ou limitações comprovadas impedirem a jornada |
| Autorização | Spring Security + política de negócio central, RBAC por escopo e ABAC seletivo | Grupos do provedor ou JWT com permissões completas não representam autorização corrente | Complexidade real justificar mecanismo adicional; sem motor externo inicial |
| Sessões web | BFF e sessões no servidor; Spring Session JDBC preferencial | Sessão persistida exige armazenamento e revogação; evita expor tokens ao JavaScript | Métricas demonstrarem limitação do PostgreSQL ou nova topologia necessária |
| Validação | Jakarta Bean Validation/Hibernate Validator + regras de domínio e constraints | Nenhuma dessas camadas substitui as demais | Rever distribuição das regras se houver duplicação ou consultas indevidas na validação de DTO |
| DTOs | Java Records preferencialmente; mapping manual | MapStruct é opção seletiva; geração tem custo de tooling | Mapping repetitivo e estável justificar automação |
| Contrato HTTP | OpenAPI, Springdoc e Swagger UI; `/api/v1` | Code first precisa de governança para não publicar alterações acidentais | Limites do fluxo ou consumidores exigirem outra estratégia de contrato |
| Consumo TypeScript | openapi-typescript quando integrar o frontend | Tipos gerados não substituem validação em runtime ou desenho da UX | Exigência concreta por cliente gerado ou outra abordagem |
| Testes | JUnit Jupiter, AssertJ, suporte Spring, Mockito seletivo, Testcontainers PostgreSQL | Infraestrutura real custa tempo; mocks não comprovam SQL, constraints ou transações | Otimizar gargalo medido mantendo os riscos cobertos |
| Arquitetura automatizada | Spring Modulith primeiro; ArchUnit seletivo | Não verifica toda semântica de SQL ou regras de negócio | Regras verificáveis não cobertas justificarem checks adicionais |
| Cobertura/efetividade | JaCoCo; PIT seletivo e incremental | Percentual ou mutação sem análise podem gerar custo sem detectar defeitos relevantes | Priorizar regras críticas e defeitos escapados; sem meta percentual arbitrária inicial |
| Processamento assíncrono | Introduzir somente por caso real; PostgreSQL como base inicial de persistência | Trabalho apenas em memória pode se perder; durabilidade tem custo | Obrigação de entrega/recuperação justificar outbox ou mecanismo durável |
| Cache | Sem cache distribuído inicialmente | Ganho de latência cria risco de invalidação e vazamento de escopo | Gargalo medido, benefício e política de chaves/invalidação demonstrados |
| CI | GitHub Actions com checks reproduzíveis e fail closed | Depende de configuração de permissões, proteção e evidências confiáveis | Limitação técnica ou operacional comprovada do serviço |
| Imagem | Spring Boot Buildpacks primeiro | Dockerfile multi-stage é alternativa quando houver necessidade concreta | Builder/runtime, CPU, segurança ou customização exigirem controle adicional |
| IaC | Terraform, state S3 com locking nativo pretendido | Infraestrutura e state exigem acesso, recuperação e governança próprios | Necessidade operacional justificar mudança, registrada em ADR |
| Execução em nuvem | ECS/Fargate e RDS como destino pretendido | Custo total inclui rede, logs, banco, backups e componentes auxiliares | Custo, disponibilidade e requisitos medidos justificarem outro destino |

Logging estruturado, métricas, tracing, alertas, retenção e provedor de secrets ainda serão detalhados no bloco de observabilidade/infraestrutura. Não registrar ferramentas candidatas como parte aprovada da stack. Auditoria de negócio é requisito independente do produto de observabilidade escolhido.

## 5. Convenções arquiteturais obrigatórias

- Organizar por capacidade de negócio; criar módulos conforme casos reais, sem esqueleto completo de ERP vazio.
- Controllers cuidam do transporte. Casos de uso coordenam autorização, transação e colaboração. Invariantes pertencem ao modelo/capacidade que as possui.
- Modelo JPA unificado com o domínio é aceitável no início. Não expor entidades JPA na API nem como contrato entre módulos.
- Usar interfaces e Ports and Adapters em fronteiras que justifiquem substituição ou isolamento; não exigir uma interface para toda classe.
- Comunicação síncrona por contratos públicos é o padrão. Eventos são seletivos; não substituir uma chamada clara por eventos sem necessidade.
- Cada módulo escreve seus próprios dados. Não acessar repository, entidade interna ou tabela de outro módulo para contornar seu contrato.
- Dependências são acíclicas. Compartilhamento exige dono e motivo; evitar `shared` genérico e classes-base universais.
- Transações são definidas por caso de uso. Um caso que usa vários módulos pode compartilhar a transação local quando a integridade exigir.

Organização e exemplos conceituais estão em [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md). Convenções de desenvolvimento, testes e revisão estão em [ENGINEERING_GUIDELINES.md](docs/engineering/ENGINEERING_GUIDELINES.md).

## 6. Persistência e multi-tenancy

**Aprovado:** um banco PostgreSQL com schema compartilhado para todas as Redes de um ambiente. Desenvolvimento, testes, staging e produção possuem isolamento apropriado de ambientes; “um banco” não significa conectar testes à produção.

Todo dado de propriedade de um tenant deve possuir identificação explícita e obrigatória da Rede, inclusive tabelas filhas: `network_id NOT NULL`. O nome físico final deve permanecer consistente com a modelagem aprovada. Identidade global e referências efetivamente globais são classificadas de forma distinta; ausência de tenant nunca é um curinga de autorização. Relações opcionais precisam de semântica explícita e não podem permitir vínculos cruzados por nulabilidade.

Constraints compostas devem impedir associação de registros pertencentes a Redes distintas. Por exemplo conceitual, referência por `(network_id, customer_id)` deve corresponder a chave única do proprietário `(network_id, id)`. Isso comprova vínculo de dados, **não** substitui a autorização sobre Loja, ação e usuário.

Consultas e alterações precisam considerar a Rede e os escopos permitidos. O mecanismo definitivo de contexto/resolução está na SEC05, ainda pendente. RLS, filtros automáticos e proteção adicional do caminho de persistência não foram homologados neste pacote.

### Política transacional e de schema

- `@Transactional` por caso de uso; `READ COMMITTED` como padrão aprovado.
- Concorrência tratada pela invariante: atualização condicional atômica, versão otimista ou lock pessimista quando justificado.
- Revalidar autorização de forma coerente com a transação crítica. Um check anterior à transação não elimina corrida com revogação.
- Valores monetários usam `BigDecimal` e `NUMERIC`, com precisão/escala definidas pelo significado do campo.
- Flyway administra o schema; Hibernate valida. Migrations aplicadas em ambientes compartilhados são imutáveis.
- Expand and Contract; recuperação preferencial por roll forward. Mudança destrutiva exige análise e aprovação correspondente.
- Credenciais de runtime e migration separadas; migrations executadas de forma controlada, sem iniciar uma por réplica.
- Evitar N+1, transações longas e chamadas externas sob locks de banco. Não depender de OSIV para montar respostas.
- Dimensionar pool incluindo tarefas e réplicas simultâneas de rolling deployment. Não criar pool por Rede.

## 7. API, contratos e operações confiáveis

API RESTful pragmática orientada a recursos, HTTPS/JSON, Spring MVC e `/api/v1`. Contratos são desenhados antes de publicar endpoints, embora o OpenAPI seja gerado a partir do código.

Requests e Responses explícitos; records preferenciais; deserialização estrita nos requests; normalização contextual; validação na fronteira e invariantes no domínio. PATCH possui semântica explícita de ausência e `null`, sem atualização genérica de qualquer campo.

Respostas de sucesso não recebem envelope universal. Erros seguem RFC 9457 com `ProblemDetail`, códigos estáveis e informação segura. Valores monetários trafegam como strings decimais; datas/horas seguem ISO 8601. Não expor classes de persistência ou exceções internas.

Paginação offset inicialmente, cursor somente onde justificar. Limites, filtros e ordenações são explícitos. Projeções e leituras limitadas são preferenciais; paginação não autoriza consultar todas as Redes. Os nomes finais do DTO público de página devem ser mantidos pelo contrato, sem renomeação editorial silenciosa.

Idempotência, condicionais HTTP e retry são seletivos. Retry exige saber se é seguro repetir; timeout de um provedor externo não prova que a ação falhou. Outbox durável e reconciliação são opções para necessidades comprovadas, sem broker inicial ou promessa universal de exactly once.

Springdoc/Swagger UI estão aprovados; sua versão exata ainda precisa de seleção. A documentação interativa deve ter exposição controlada conforme ambiente. O frontend legado e o futuro frontend consomem contratos; geração TypeScript não define a stack do futuro frontend.

## 8. Identidade, sessões e autorização

SEC01–SEC04 aprovam Spring Security, Cognito Essentials, Managed Login preferencial, OIDC/OAuth 2.0 com Authorization Code/PKCE, identidade interna independente do provedor, registro por convite, MFA orientado ao risco, BFF, sessões no servidor e revogação imediata.

Cada ambiente usa seu próprio User Pool; não há pool por tenant. Identidade externa usa vínculo estável `(issuer, sub)` com a identidade interna. Email não é identificador suficiente para fundir contas. Cognito autentica; a política do MOVA decide Rede, Loja e ação.

No navegador, access/refresh tokens ficam no servidor do BFF; a sessão usa cookie protegido e defesa CSRF apropriada. Spring Session JDBC é a preferência aprovada. A posição do BFF, a configuração exata dos cookies e o protocolo de logout/recuperação ainda exigem desenho e teste do deployment.

As réplicas podem continuar sem estado local indispensável ou sticky sessions, usando estado compartilhado no PostgreSQL. A sessão web é deliberadamente stateful; o termo “stateless” não deve ser usado para afirmar que não há estado de segurança persistido.

Parâmetros registrados na proposta SEC03 aprovada: access/ID tokens de 15 minutos, refresh de 7 dias, inatividade de 30 minutos, duração absoluta da sessão de 12 horas e grace period de rotação de 10 segundos. Validar aplicação efetiva desses limites, concorrência de refresh, falhas e comportamento do provedor antes de homologar o login.

Revogação exige verificação corrente no MOVA: validar assinatura e expiração de JWT não basta para saber que a sessão foi encerrada. Suspensões seguem Q43–Q61, incluindo fim de todas as sessões, troca de senha pelo titular e independência entre recuperação de credencial e liberação do escopo.

Autorização combina papéis por escopo, permissões explícitas, exceções individuais e atributos/contexto quando necessário. Bloqueios superiores, delegação e casos de concorrência seguem [IAM_BUSINESS_RULES.md](docs/product/IAM_BUSINESS_RULES.md). O alcance da personalização coletiva dos papéis permanece uma decisão de produto a fechar.

## 9. Testes e qualidade

Pirâmide adaptativa baseada em risco, testes de comportamento, FIRST e TDD não obrigatório. JUnit Jupiter/AssertJ são padrão; Mockito somente onde o double ajuda a isolar uma fronteira. Testes de persistência usam PostgreSQL real em Testcontainers desde a primeira persistência.

Testar migrations de base vazia e evolução, isolamento de Rede/Loja, constraints, transações, commit, concorrência e falhas parciais conforme o risco. Testar contrato HTTP e segurança via MockMvc e contextos apropriados. Um mock de autenticação não comprova a integração criptográfica com o provedor.

Surefire/Failsafe organizam execução; nomenclatura e estrutura convencionais do Maven. JaCoCo informa cobertura, sem mínimo percentual arbitrário inicial. PIT entra de forma seletiva onde verificar efetividade agrega valor. Modulith/ArchUnit verificam regras arquiteturais conforme os módulos surgem.

Gates obrigatórios falham fechados. Não considerar teste omitido, infraestrutura ausente, quarentena ou rerun como evidência de que a garantia exigida foi satisfeita. Vincular evidências ao commit e revisão humana. A [matriz de testes](docs/engineering/ENGINEERING_GUIDELINES.md) detalha os riscos e evidências.

## 10. Entrega e infraestrutura

Desenvolvimento básico em JVM local, Compose para dependências e dados sintéticos; Testcontainers independente do Compose. Buildpacks preferencialmente gera imagem imutável, non-root e sem secrets, identificada por digest. Verificar distribuição/versão da JVM realmente fornecida pelo buildpack; não presumir que ela será Temurin apenas porque o desenvolvimento usa Temurin.

Uma mesma imagem deve ser promovida entre staging e produção. Configurações e secrets são externos; health checks, graceful shutdown e scan de vulnerabilidades integram a preparação da entrega. O suporte a plataformas/CPU precisa ser comprovado.

ECS/Fargate e RDS são destinos pretendidos. Terraform está escolhido; região, contas, rede, registry, disponibilidade, custo, bootstrap e versões de ferramentas ainda precisam ser definidos. Estado S3 pretendido com locking nativo, criptografia, versionamento e isolamento entre ambientes. State e planos podem conter dados sensíveis.

CI de API e Terraform são independentes. Checks de código não precisam de credencial AWS. Deploy e apply usam acesso temporário OIDC de menor privilégio e aprovação humana. Plano Terraform obsoleto exige novo plano/revisão; não aplicar silenciosamente algo diferente do aprovado.

## 11. Critérios para nova tecnologia ou substituição

Antes de introduzir uma tecnologia, registrar: problema observado; requisito ou medição; alternativas com o que já existe; custo de operação e manutenção; impacto em dados/contratos; compatibilidade; evidência do experimento; responsável e forma de recuperação.

Uma prova pode justificar a mudança. Popularidade, preferência do agente ou presença em um template não são justificativas suficientes. Detalhes e critérios dos três estágios de escala estão no [roadmap](docs/delivery/MIGRATION_ROADMAP.md).

## 12. Restrições e pontos não encerrados

Não introduzir inicialmente microsserviços, broker, banco por tenant, cache distribuído, CQRS generalizado, event sourcing, jOOQ global, framework próprio de segurança, abstrações universais ou módulos sem necessidade concreta.

Permanecem abertos: SEC05 e proteção adicional de persistência; detalhamento da personalização coletiva de papéis; mecanismo técnico para aplicar o contexto ativo entre abas, preservando Q63–Q66 e a exceção da fila de aprovações; topologia/prova do BFF; detalhes de migração de identidade; observabilidade; limites operacionais; configuração de produção; versões das ferramentas não administradas pelo Boot. O bootstrap não precisa aguardar todos os assuntos de produção, mas cada fluxo deve cumprir suas dependências de segurança e integridade.

**Este documento é uma baseline para revisão, e não a finalização antecipada de todas as decisões do backend.**
