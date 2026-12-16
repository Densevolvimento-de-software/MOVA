# MOVA — descrição da arquitetura

**Versão:** 0.1.0 · **Data:** 15/12/2026 · **Estado:** consolidação para revisão.  
**Tipo:** Software Architecture Document, organizado por temas de arc42, com vistas de contexto e containers inspiradas em C4.  
**Escopo:** arquitetura pretendida do novo backend, não desenho do código atualmente inspecionado.

As versões e tecnologias normativas ficam em [BACKEND_STACK.md](../../BACKEND_STACK.md). Requisitos estão no [PRD](../../PRD.md), regras de negócio em [IAM_BUSINESS_RULES.md](../product/IAM_BUSINESS_RULES.md) e justificativas duráveis nos [ADRs](adr/README.md).

## 1. Objetivos e interessados

A arquitetura precisa permitir manutenção fácil, código legível, testes efetivos, isolamento entre clientes, evolução de permissões e migração sem abandono dos usuários do legado. O objetivo é um sistema simples e sustentável; decomposição distribuída só se houver evidência que justifique seu custo.

| Interessado | Preocupação arquitetural |
|---|---|
| Operadores de loja | Operações consistentes, contexto correto, mensagens úteis e continuidade |
| Administradores de Loja/Rede | Delegação limitada, visibilidade autorizada e previsibilidade dos bloqueios |
| Administração do SaaS | Isolamento, auditoria, suporte e recuperação sem ambiguidade de autoridade |
| Desenvolvedores e agentes | Fronteiras explícitas, feedback de testes, onboarding e poucas convenções especiais |
| Responsável pela operação | Deploy previsível, custo, diagnóstico, backup e recuperação |

Não se presume equipe adicional ou papel organizacional formal que não tenha sido definido pelo usuário.

## 2. Restrições

- Java/Spring e PostgreSQL conforme o baseline aprovado; um projeto Maven inicial.
- Monólito modular com um deploy principal da aplicação; nenhuma obrigação de microserviços futuros.
- Banco e schema compartilhados por ambiente; Rede como tenant, Grupo e Loja como escopos.
- Backend primeiro, frontend legado temporário, novo frontend depois.
- Legado permanece em operação durante migração incremental; manutenção e limpeza continuam necessárias.
- Sem dependência AWS para o desenvolvimento básico.
- PRs pequenas e revisão humana; aprovações de código, deploy e infraestrutura separadas.
- Regras Q1–Q92 e suas correções são constraints de produto, não opções de implementação.

## 3. Contexto e limites do sistema

### 3.1 Vista de contexto

```mermaid
flowchart TB
    people["Usuários das Redes e lojas"] -->|"Operações autorizadas"| mova["MOVA"]
    admins["Administração do SaaS"] -->|"Administração e suporte"| mova
    mova -->|"Identidade"| identity["Amazon Cognito"]
    mova -->|"Integrações por necessidade"| providers["Provedores externos"]
```

O desenho apresenta o destino pretendido. Provedores fiscais, financeiros e outros só terão contratos concretos após inventário. Cognito autentica a pessoa; MOVA continua responsável por permissões de negócio, memberships e escopos.

### 3.2 Vista de containers durante a transição

```mermaid
flowchart TB
    web["Frontend legado temporário"] -->|"Fluxos migrados"| api["Backend MOVA • Spring Boot"]
    web -->|"Fluxos ainda legados"| legacy["Backend e serviços do legado"]
    api -->|"Dados, políticas e sessões"| pg[("PostgreSQL do novo MOVA")]
    api -->|"OIDC e OAuth 2.0"| cognito["Cognito"]
    legacy -->|"Persistência do legado"| supabase[("Supabase legado")]
```

Cada operação deve possuir escritor e fonte de verdade definidos. As duas setas da interface não autorizam escrever o mesmo fluxo nos dois sistemas. A posição final do BFF e o detalhe do roteamento dependem do desenho de implantação; a preferência é evitar um serviço extra sem necessidade. O desenho não impõe uma chamada HTTP da aplicação para si própria.

No C4, container significa unidade executável/armazenamento, não necessariamente um container Docker. Foram incluídas apenas as vistas úteis nesta fase; desenho de classes e detalhamento de módulos surgirão com a implementação autorizada.

## 4. Estratégia de solução e alternativas

| Abordagem | Uso no MOVA | Benefício e custo relevante |
|---|---|---|
| Monólito tradicional | Não é a direção de organização | Deploy simples, mas camadas globais e propriedade difusa favorecem acoplamento. |
| **Monólito modular** | **Estrutura principal aprovada** | Mantém transações locais e operação simples, exigindo disciplina e testes de fronteiras. |
| Microserviços | Extração eventual, não objetivo inicial | Isolam deploy e escala, mas adicionam falhas distribuídas, dados e operação independentes. |
| Ports and Adapters | Seletivos em fronteiras relevantes | Isolam dependências voláteis; aplicação universal criaria interfaces e mapeamentos sem retorno imediato. |
| Clean Architecture | Princípios seletivos, sem camadas obrigatórias universais | Separação é útil; modelo duplicado e cerimônia são desnecessários em casos simples. |
| DDD | Estratégico e tático pragmático | Vocabulário, limites e invariantes; aggregates e value objects só onde carregam significado. |
| Vertical Slice | Forma de entregar comportamento completo | Reduz entregas desconectadas; não permite duplicar política de segurança por feature. |
| Event-driven | Eventos seletivos | Desacopla reações quando apropriado; durabilidade e rastreamento têm custo. Sem broker inicial. |

As escolhas estão refletidas em A01–A08. Uma mudança deve mostrar qual problema atual a solução resolve, não apenas qual padrão será adotado.

## 5. Blocos internos e organização

### 5.1 Módulos por capacidade

Identidade/acesso, estrutura organizacional, vendas, estoque, fiscal, finanças, notificações, integrações, auditoria, billing, automações e CRM são **capacidades a investigar**, com maturidades diferentes. A existência de um nome nesta lista não exige criar package, tabela ou interface agora.

IAM já possui regras detalhadas. As fronteiras dos demais módulos vêm do inventário do legado, do vocabulário e das transações reais. “Core” não deve virar um módulo que concentra todas as regras compartilhadas. Provedores externos devem ter adaptadores vinculados à capacidade proprietária; um módulo genérico de integrações não deve controlar todo o negócio.

### 5.2 Organização ilustrativa

| Caminho proposto | Responsabilidade |
|---|---|
| `apps/api/pom.xml` | Projeto Maven único da API |
| `apps/api/src/main/java/<base-package>/` | Bootstrap e packages por capacidade |
| `.../<capability>/` | Contratos públicos e tipos de colaboração do módulo |
| `.../<capability>/internal/api/` | Controllers, requests/responses e tradução HTTP |
| `.../<capability>/internal/application/` | Casos de uso, autorização contextual e coordenação transacional |
| `.../<capability>/internal/domain/` | Comportamento e invariantes, quando a complexidade justificar |
| `.../<capability>/internal/infrastructure/` | Persistência e adaptadores concretos |
| `apps/api/src/main/resources/db/migration/` | Migrations SQL versionadas |
| `apps/api/src/test/java/<base-package>/` | Testes espelhando packages e comportamento |
| `apps/web/` | Aplicação frontend, com execução/evolução próprias |
| `infrastructure/terraform/` | IaC com ciclo e permissões próprios |

Os diretórios internos são adaptativos: não criar quatro camadas vazias para um caso simples. O package base e a estrutura real do repositório devem ser conferidos antes de aplicar essa organização. A sugestão de contratos na raiz do módulo se alinha à detecção convencional do Spring Modulith; uma organização diferente exige configuração explícita e verificação [EXT-04].

### 5.3 Regras de dependência

1. Módulo depende apenas de contratos públicos declarados do outro.
2. Repositories, entidades JPA, DTOs internos e detalhes de armazenamento permanecem internos.
3. Cada módulo controla alterações de seus dados e suas invariantes.
4. Não admitir ciclos nem resolver ciclos movendo regras arbitrariamente para `shared`.
5. Um contrato público pode ser uma classe concreta; interface exige motivo.
6. Camadas HTTP não contêm regra de negócio nem acessam repository diretamente para contorná-la.
7. Relatórios com leitura especializada precisam de autorização e ownership definidos; exceção de leitura não concede escrita em dados alheios.
8. Arquitetura é verificada com Modulith e ArchUnit seletivo, sem supor que eles detectem todos os acessos SQL indevidos.

Para casos que exigem coordenação entre acesso e domínio operacional, definir um caso de uso/orquestrador com dependências explícitas. Não criar o ciclo IAM → Vendas → IAM para resolver pendências.

## 6. Comportamento em execução

### 6.1 Operação crítica

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant App as Caso de uso
    participant Policy as Política de acesso
    participant DB as PostgreSQL
    Client->>App: Comando com alvo e versão
    App->>Policy: Verificar identidade, sessão e escopo
    Policy-->>App: Decisão e condições atuais
    App->>DB: Iniciar transação e obter estado relevante
    App->>Policy: Validar autorização no protocolo transacional
    alt Estado e autorização válidos
        App->>DB: Gravar mudança e evidência necessária
        DB-->>App: Commit
        App-->>Client: Resultado contratual
    else Acesso, contexto ou versão incompatíveis
        App->>DB: Encerrar sem mudança parcial
        App-->>Client: Problem Details
    end
```

O diagrama expressa as garantias exigidas, não implementa um algoritmo de locking. Verificar duas vezes não elimina sozinho uma corrida. Operação crítica e mudança concorrente de permissões devem participar de protocolo coerente com versões, locks ou coordenação adequada à invariante; isso precisa ser testado com conexões reais.

### 6.2 Contexto ativo e operações abertas

Toda operação mantém seu contexto de origem. Q64–Q66 exigem confirmar que o contexto ativo corresponde ao contexto necessário para gravar, inclusive quando outra aba o alterou. Ter permissão para A e B não autoriza gravar uma operação de A com B ativo.

O mecanismo de sincronização/revisão do contexto e sua abrangência entre sessões continuam abertos. Um header validado de Rede, isoladamente, não resolve a exigência. Q77 permite decidir na fila de várias lojas da mesma Rede sem trocar a loja ativa, verificando a Loja do pedido.

Para `admin_geral`, distinguir identificação técnica do alvo de redução de autoridade. A seleção da tela não retira seu poder global. A interação fina entre esse poder e prevenção de escrita no contexto errado deve preservar Q1 e Q64–Q66, sem inventar um bloqueio geral de administração global.

### 6.3 Efeitos externos e processamento assíncrono

Preservar a transação local do núcleo da operação. Não manter locks enquanto aguarda chamada externa. Se o efeito externo precisar ocorrer com garantia recuperável, persistir intenção/estado e tratar idempotência e reconciliação; escolher o mecanismo apenas quando o caso existir.

Eventos em memória podem servir a reações cujo eventual não processamento seja aceitável. Obrigações críticas não podem depender de um listener sem durabilidade. Outbox ou registro de publicações do Modulith são alternativas a analisar, não dois mecanismos obrigatórios simultâneos.

Timeout remoto pode significar resultado desconhecido. Registrar estado suficiente para consultar/reconciliar antes de repetir ações fiscais ou financeiras. Um pedido de retry nunca cria promessa de exatamente uma execução em toda integração.

## 7. Implantação

### Desenvolvimento e testes

JVM local; dependências locais em Compose; PostgreSQL persistente com dados sintéticos para desenvolvimento; Testcontainers isolado para testes. Build deve ser repetível via Maven Wrapper. Desenvolvimento básico não exige credenciais de nuvem.

### Staging e produção

Destino pretendido: aplicação em ECS/Fargate e PostgreSQL no RDS privado. Imagem por digest, configuração externa, non-root, health checks e graceful shutdown. Mesma imagem promovida entre ambientes. Número de réplicas, CPU, memória, pool, região, rede, registry e disponibilidade ainda não são valores fixados.

O BFF usa estado compartilhado de sessão; réplicas não dependem de memória local exclusiva. O desenho pode manter a aplicação modular num único processo sem criar serviço separado para BFF.

Terraform tem estado independente do ciclo da aplicação. States por ambiente, criptografia, versionamento, locking, OIDC e planos protegidos fazem parte da direção aprovada. O [roadmap](../delivery/MIGRATION_ROADMAP.md) contém os gates operacionais; não há infraestrutura provisionada por este documento.

## 8. Conceitos transversais

### 8.1 Propriedade e isolamento de dados

| Classe | Exemplos conceituais | Identificação e acesso |
|---|---|---|
| Global da plataforma | Identidade interna, referência pública genuinamente compartilhada | Sem tenant fictício; exposição controlada conforme finalidade |
| Pertencente à Rede | Grupo, Loja, venda, membership, configuração daquela Rede | Discriminador explícito da Rede e constraints coerentes |
| Restrito à Loja | Operação e dados cujo uso exige acesso à Loja | Rede + vínculo de Loja + política de ação; não basta filtrar Rede |
| Resultado derivado | Relatório, export, agregação | Mesmo escopo de autorização das origens; download revalidado |
| Técnico | Sessão, idempotência, job, auditoria | Classificação conforme conteúdo e ator; nunca dispensar isolamento só por ser “técnico” |

As categorias são critérios de modelagem, não um schema final. Toda tabela pertencente à Rede, inclusive filha, carrega identificação explícita obrigatória (`network_id NOT NULL`) conforme P02. Relações compostas preservam o tenant; não substituem validação de hierarquia Grupo/Loja ou política de acesso. Nulabilidade de referências opcionais precisa ser tratada sem abrir caminho a associações entre Redes.

RLS continua pendente. Se adotada, deverá considerar privilégios de runtime, owner/bypass, contexto transacional e reutilização de conexões. Nenhuma dessas escolhas é implementada pela simples presença de `network_id`.

### 8.2 Segurança

Identidade é gerenciada no provedor; autorização de negócio é corrente e central no MOVA, com enforcement nos pontos de entrada e nos casos de uso. Caminhos por jobs, integrações ou SQL explícito não ficam isentos. Tokens não são inventário definitivo das permissões.

BFF, cookie protegido, CSRF, sessões no servidor e revogação imediata precisam de prova integrada. A AWS documenta que verificar somente assinatura/expiração de um JWT não identifica sua revogação no Cognito [EXT-05].

### 8.3 API e integração com frontend

RESTful pragmática, DTOs explícitos, OpenAPI, RFC 9457, strings decimais para dinheiro e evolução compatível. A política está no [guia de engenharia](../engineering/ENGINEERING_GUIDELINES.md). Não introduzir diferenças de regra entre frontend legado e novo; ambos dependem do backend para aplicar negócio e acesso.

### 8.4 Compartilhamento, cache e auditoria

Shared Kernel pequeno e com dono. Cache distribuído não é inicial; caso adotado, chaves e invalidação precisam incluir o contexto relevante. Observabilidade técnica e auditoria de negócio têm finalidades distintas. Não registrar senhas, tokens ou payloads sensíveis desnecessários para investigar uma operação.

## 9. Decisões arquiteturais

Os ADRs deste pacote registram retrospectivamente decisões já aprovadas. A redação ainda está em revisão e não inventa data de aprovação histórica.

- [ADR-001 — monólito modular](adr/ADR-001-modular-monolith.md).
- [ADR-002 — PostgreSQL compartilhado e propriedade de dados](adr/ADR-002-shared-postgresql.md).
- [ADR-003 — identidade gerenciada e autorização no MOVA](adr/ADR-003-identity-and-access.md).
- [ADR-004 — Backend First e migração incremental](adr/ADR-004-backend-first-migration.md).
- [ADR-005 — contratos e qualidade verificável](adr/ADR-005-contracts-and-quality.md).

As escolhas detalhadas P/A/T/API/SEC estão indexadas no [registro de decisões](../governance/DECISION_REGISTER.md), sem exigir um ADR por item de configuração.

## 10. Cenários de qualidade

| Cenário | Resposta esperada | Forma de verificar |
|---|---|---|
| Request referencia registro de outra Rede | Negar acesso/mutação sem expor informação indevida | Teste HTTP + consulta real + invariante no banco |
| Duas pessoas decidem o mesmo pedido | Apenas primeira decisão válida persistida prevalece | Teste concorrente com transações independentes |
| Permissão é retirada durante operação crítica | Comportamento conforme ordem transacional definida, sem check-and-act inseguro | Teste da corrida e contrato de precedência |
| Loja selecionada perde acesso antes do export | Negar o conjunto completo e o download | Testes separados de consulta, geração e entrega |
| Instância cai após aceitar trabalho durável | Trabalho recuperável, sem efeito duplicado não reconciliado | Injeção de falha no caso que exigir essa garantia |
| Novo módulo é adicionado | Consumir contratos públicos sem criar ciclos | Modulith/ArchUnit e revisão |
| Atualização entra em produção | Dados e contratos permitem transição e recuperação planejadas | Migrations, compatibilidade e ensaio operacional |

São cenários de aceite derivados, não resultados obtidos. Metas quantitativas e SLOs devem ser definidas a partir de baseline e necessidade do produto.

## 11. Riscos e evolução

Banco compartilhado concentra impacto de indisponibilidade, erro de consulta e consumo excessivo. Mitigar com autorização consistente, constraints, testes, limites, observabilidade, backup e acesso operacional mínimo. Recuperar uma Rede isoladamente não equivale a restaurar o banco inteiro em produção.

Monólito modular exige disciplina contínua; sem verificação e ownership, a modularidade se perde. Identidade gerenciada não elimina recuperação, revogação ou migração. Fronteiras desenhadas antes de inventário podem não refletir transações reais.

Evolução em três estágios: fundação; otimizações por gargalo; extração seletiva se independência de deploy, escala ou operação justificar. Os indicadores e condições de passagem estão no [roadmap](../delivery/MIGRATION_ROADMAP.md). Não construir antecipadamente sharding, roteamento multi-database ou broker para uma extração hipotética.

Pendências e responsáveis a designar estão em [OPEN_DECISIONS.md](../governance/OPEN_DECISIONS.md).

## 12. Glossário

| Termo | Uso no MOVA |
|---|---|
| Rede / tenant | Fronteira principal de isolamento entre clientes |
| Grupo | Agrupamento de lojas com efeitos de escopo e herança definidos por regra |
| Loja | Unidade operacional e escopo específico de autorização |
| Membership | Associação da identidade a uma Rede, distinta do login |
| Papel | Conjunto de responsabilidades/ponto de partida para permissões em escopo |
| Permissão | Capacidade de realizar uma ação; sujeita a contexto e bloqueios |
| Contrato público de módulo | Superfície explícita de colaboração, não sua entidade ou repository interno |
| BFF | Backend que atende o cliente web e mantém tokens/sessão do lado servidor |
| Idempotência | Tratamento de repetição que evita efeito adicional indevido dentro de um contrato definido |
| Outbox | Registro durável de intenção de publicação ligado à transação local |
| Strangler | Substituição gradual de capacidades do legado, com roteamento e propriedade explícitos |
| ADR | Registro do contexto, escolha e consequências de uma decisão arquitetural |

Referências externas EXT-01 a EXT-06 e fontes internas: [SOURCES.md](../governance/SOURCES.md).
