# MOVA — Roadmap de entrega, migração e evolução

| Campo | Valor |
|---|---|
| Versão documental | 0.1.0 |
| Data | 2026-12-15 |
| Estado | Consolidação para revisão, sem criação ou alteração de issues |
| Base | Handoff de 2026-11-27 e decisões posteriores da conversa |
| Escopo | Backend First, continuidade do legado, migração progressiva e preparação operacional |
| Evidência de execução | Nenhum milestone, deploy, migração ou teste foi atestado nesta elaboração |

## 1. Resultado pretendido

Construir o backend do novo MOVA enquanto o produto legado continua atendendo clientes. O frontend legado será adaptado temporariamente para consumir o novo backend. Após a consolidação funcional e operacional do backend, será planejado um novo frontend. O reaproveitamento da interface atual não é a estratégia definitiva de produto.

O trabalho tem duas frentes coordenadas: manter e melhorar incrementalmente o legado, incluindo a retirada segura do Kommo; e construir o novo backend de acordo com a [stack](../../BACKEND_STACK.md), a [arquitetura](../architecture/ARCHITECTURE.md) e as [diretrizes de engenharia](../engineering/ENGINEERING_GUIDELINES.md). O novo MOVA não integra Kommo. A possibilidade de um CRM próprio orienta fronteiras extensíveis, sem antecipar sua implementação.

Datas, esforço, responsáveis operacionais e SLOs quantitativos ainda não foram acordados. A ordem abaixo representa dependências e critérios de saída, não um compromisso de calendário. O estado atual de repositórios e serviços não foi consultado nesta consolidação.

## 2. Milestones e critérios de saída

| Milestone | Entrega principal | Dependência ou decisão relevante | Critério de saída |
|---|---|---|---|
| Engineering Foundation | Base de trabalho e governança já iniciada | Revalidar estado atual antes de planejar pendências | Preservar concluídos e demonstrar os gates necessários ao incremento seguinte |
| Backend Foundation | Aplicação local, persistência e validação incremental | Versões verificadas e escopo exato do bootstrap | Build reproduzível; incrementos testados conforme componentes presentes |
| Infrastructure Foundation | Ambientes e mecanismos operacionais mínimos | Contas, região, custos, rede, state, autorização humana | Plano revisado; ambiente verificável; operação e recuperação documentadas |
| Identity & Access Management | Identidade, sessões, autorização e isolamento | Regras Q1–Q92; decisões técnicas de segurança ainda abertas | Cenários críticos de acesso, revogação e concorrência demonstrados |
| Read Migration Pilot | Primeiro fluxo de leitura servido pelo novo backend | Inventário e origem confiável dos dados | Resultado reconciliado, isolamento confirmado e critérios de interrupção exercitados |
| Write Migration Pilot | Primeiro fluxo com escritor controlado no novo backend | Fronteira transacional, reconciliação e recuperação | Escritor único; consistência, concorrência e recuperação demonstradas |
| Business Domain Migration | Migração por capacidades reais | Dependências identificadas no inventário | Cada domínio atende seu aceite funcional, operacional e de dados |
| Supabase Decommissioning | Remoção das últimas dependências do legado | Inventário completo e reconciliação final | Nenhuma dependência ativa sem explicação; retenção e recuperação aprovadas |
| Novo frontend | Interface definitiva sobre contratos estáveis | Backend consolidado e escopo de UX definido | Critérios próprios a acordar; não executar reescrita simultânea por padrão |

O handoff registra PRs e issues concluídas em novembro. Esse registro é histórico, não uma consulta atual ao GitHub. Antes de criar trabalho, verificar o que já existe e reaproveitar o progresso. A granularidade de milestones foi aprovada; isso não autoriza editar sua organização no GitHub.

### 2.1 Incrementos do Backend Foundation

Começar pela aplicação mínima iniciável e um teste de contexto. Definir se a primeira PR exige endpoint HTTP; não adicionar banco, segurança, Docker, OpenAPI ou bibliotecas de teste de infraestrutura apenas para antecipar etapas.

Depois, introduzir instruções locais e dependências de desenvolvimento, persistência com PostgreSQL/JPA/Flyway, testes reais de migration e persistência, primeira fatia de negócio escolhida, imagem de container e CI. Essa é uma sequência proposta de revisão: itens coesos podem ser combinados ou reordenados quando não perderem clareza e atenderem ao limite de PR.

Backend local não depende da disponibilidade da AWS. Testes devem crescer com os componentes introduzidos: ausência inicial de banco dispensa testes de banco; sua introdução torna necessárias evidências de persistência e migrations.

## 3. Inventário obrigatório antes de migrar fluxos

Cada fluxo candidato precisa de uma ficha curta, rastreável e baseada no comportamento existente. O inventário deve observar chamadas da interface, endpoints ou funções servidoras, tabelas, RLS existente, triggers, funções SQL, jobs, autenticação, storage, integrações e consumidores externos.

| Informação | Pergunta que deve responder |
|---|---|
| Capacidade e valor | Qual operação de negócio será preservada ou melhorada? |
| Usuários e escopos | Quem executa, em qual Rede/Grupo/Loja e com quais permissões? |
| Fonte da verdade | Qual sistema detém o estado válido em cada etapa? |
| Escritor | Quem pode alterar cada dado e como o escritor antigo será impedido de continuar? |
| Consistência | Quais alterações precisam ocorrer na mesma transação? |
| Efeitos externos | Há emissão fiscal, pagamentos, arquivos, mensagens ou automações? |
| Identidade | Como os IDs antigos se relacionam aos IDs estáveis do novo sistema? |
| Dados e qualidade | Há órfãos, duplicidades, vínculo de tenant ausente ou estados inconsistentes? |
| Aceite | Como demonstrar equivalência funcional e as melhorias pretendidas? |
| Recuperação | O que fazer antes e depois de uma escrita já confirmada no novo banco? |

Não inferir fronteiras de domínio apenas pela organização atual das pastas. Não atribuir registros sem tenant conhecido a uma Rede padrão para facilitar a carga. Exceções de qualidade dos dados precisam de tratamento explícito e reconciliação.

## 4. Estratégia Strangler e escritor único

Migrar por fluxo ou capacidade, direcionando progressivamente consumidores ao novo backend. Cada operação deve ter uma fonte de verdade e um escritor claramente definidos. Não introduzir dual-write entre Supabase e RDS como atalho; uma escrita bem-sucedida em apenas um dos bancos cria um estado que precisa de resolução específica.

Separar três mudanças:

1. **Schema:** estruturas, constraints e compatibilidade das versões.
2. **Dados:** cópia, saneamento, mapeamento de IDs, reconciliação e corte.
3. **Comportamento:** qual sistema processa a operação e aplica suas regras.

Flags por escopo podem ajudar a controlar a exposição de um piloto, mas não resolvem consistência, sincronização ou recuperação. Uma flag não pode encaminhar indiscriminadamente operações que compartilham uma transação para bancos diferentes.

Durante coexistência, definir como o novo backend acessa dados necessários ainda pertencentes ao legado. Consulta controlada, carga inicial, janela de corte e outros mecanismos são alternativas a avaliar por fluxo. Nenhuma estratégia de sincronização, CDC ou replicação foi autorizada por padrão.

### 4.1 Piloto de leitura

Escolher o fluxo por valor, fronteira clara, risco e capacidade de reconciliação. Registrar origem e atualização dos dados, contratos consumidos pela interface e limitações conhecidas. Comparar resultados com casos representativos, incluindo filtros, totais, permissões e escopos.

O aceite precisa demonstrar equivalência ou diferenças intencionais, isolamento entre Redes, comportamento para perda de acesso e ausência de regressão operacional relevante. Antes do piloto, definir limites mensuráveis para erros, divergências e latência, além da amostra e da janela de observação. Os valores ainda precisam ser acordados, não presumidos.

Uma leitura pode parecer reversível, mas confirmar se ela dispara jobs, alterações auxiliares ou integrações antes de tratá-la como livre de efeitos.

### 4.2 Piloto de escrita

Explicitar instante e escopo da troca de escritor. Reconciliar dados, permissões e estados antes do corte. Bloquear o caminho antigo de escrita para as operações migradas; não confiar somente em esconder um botão.

Validar commits, concorrência, idempotência, falhas parciais, auditoria e recuperação. Quando o fluxo depender de operações externas, distinguir sucesso confirmado, falha confirmada e resultado desconhecido. Timeout não demonstra que o provedor deixou de executar a operação.

O aceite inclui critérios de sucesso e de interrupção, responsáveis pelo acompanhamento e procedimento de recuperação exercitado em ambiente adequado. Após escritas válidas no RDS, voltar a uma aplicação antiga não devolve automaticamente os dados ao Supabase: isso exige uma migração de retorno, reconciliação ou outra recuperação explicitamente desenhada.

## 5. Identidade, permissões e dados sensíveis

Cognito foi escolhido em SEC02 após o handoff. A integração executável e a estratégia de migração da identidade continuam exigindo investigação do legado. Não assumir importação de senhas ou hashes sem confirmação oficial e teste do caminho suportado.

Usar identidade interna estável e associação ao provedor; e-mail não é chave suficiente para unir contas. A mesma pessoa mantém memberships independentes por Rede. Migrar permissões por regras verificáveis, preservando concessões, bloqueios, escopos e histórico necessário.

Não copiar os papéis fixos do legado como se fossem a autorização definitiva do novo MOVA. Ao mesmo tempo, não ampliar acesso durante a conversão. O catálogo de permissões e as equivalências precisam demonstrar o efeito efetivo de cada migração.

Recuperação de credenciais permanece iniciada pelo titular. Reativação operacional de uma suspensão não altera e-mail, define senha nem comprova identidade por si só. Os cenários críticos estão nas [regras de negócio](../product/IAM_BUSINESS_RULES.md).

## 6. Continuidade do legado e retirada do Kommo

Manter correções e melhorias incrementais no legado enquanto houver clientes dependentes dele. A modernização não autoriza congelar atendimento, deixar regressões abertas ou remover integrações sem conhecer seus consumidores.

A retirada do Kommo exige inventário de webhooks, credenciais, jobs, tabelas, dados armazenados, telas, fluxos comerciais e dependências indiretas. Definir o destino ou a retenção dos dados necessários antes da remoção. Validar com usuários responsáveis que os fluxos remanescentes continuam atendidos.

Essa frente não deve criar dependência do Kommo no novo backend. Um CRM próprio permanece uma possibilidade futura; seu escopo e necessidade precisam ser definidos pelo produto antes de criar módulos, pipelines ou automações correspondentes.

## 7. Infraestrutura e promoção entre ambientes

RDS PostgreSQL e ECS/Fargate são destinos pretendidos, sujeitos às decisões operacionais e de custo. Terraform foi escolhido para infraestrutura. Rede, contas, região, CPU, registry, disponibilidade e mecanismo de aprovação humana ainda precisam ser concretizados antes do primeiro deploy.

Separar staging e produção em estado, permissões e configuração. Preferir credenciais temporárias via OIDC e restringir papéis por finalidade. RDS deve ter acesso privado. O ambiente local básico não depende de serviços AWS.

O backend de state S3 foi proposto com criptografia, versionamento, bloqueio de acesso público e `use_lockfile=true`, sem DynamoDB inicialmente. Preservar state fora do ciclo de vida da aplicação e limitar ações de exclusão ou desbloqueio. O bootstrap e o runbook de recuperação ainda precisam de desenho operacional.

State e planos Terraform podem conter dados sensíveis. Marcar um valor como `sensitive` não garante sua ausência do state. Proteger armazenamento, logs e artefatos; evitar segredos persistidos quando possível e definir retenção e acesso.

O apply deve usar exatamente o plano revisado e aprovado. Mudança que torna o plano obsoleto exige novo plano e aprovação. Workflows de aplicação e Terraform são independentes. Aprovar uma PR não equivale a autorizar deploy ou apply.

Produzir uma imagem imutável, non-root e sem segredos embutidos, inicialmente por Buildpacks. Verificar vulnerabilidades e compatibilidade da CPU. Promover o mesmo digest de staging para produção. Health checks, graceful shutdown e procedimento para interromper deploy problemático fazem parte do preparo operacional; suas evidências ainda precisam ser produzidas.

## 8. Evolução em três estágios

| Estágio | Arquitetura e operação | Evidência que orienta o próximo passo |
|---|---|---|
| Fundação | Monólito modular; PostgreSQL compartilhado; deploy e operação mínimos confiáveis; observabilidade essencial | Baseline de carga, latência, erros, consultas, conexões, custo e recuperação |
| Crescimento | Otimizar consultas, índices, limites e capacidade; escalar réplicas e processamento conforme gargalos reais | Degradação medida; saturação persistente; custo por carga; atraso de processamento; impacto de um tenant nos demais |
| Escala | Extrair módulos ou acrescentar infraestrutura distribuída seletivamente | Necessidade independente de escala, disponibilidade, equipe ou release; benefício demonstrável frente ao custo operacional |

Monitorar p95/p99 dos fluxos relevantes, taxa de erro, CPU/memória, conexões e espera no pool, duração de transações, locks, consultas lentas, volume de dados e tempo de recuperação. Para trabalho assíncrono, acompanhar atraso e falhas. Esses indicadores não têm limiares numéricos aprovados nesta fase.

Primeiro diagnosticar o gargalo. Uma consulta sem índice não justifica automaticamente cache ou microsserviços. Redis, broker, banco por tenant, autoscaling e RDS Proxy não são passos obrigatórios. Uma eventual extração exige ownership, contrato, dados, operação e recuperação próprios, além de plano para retirar a dependência anterior.

## 9. Critérios de prontidão e decisões restantes

Antes de staging, resolver contas e acessos, custo estimado, região, rede, registry/CPU, state, aprovação humana viável e observabilidade suficiente para diagnosticar o primeiro deploy. Confirmar a disponibilidade real dos mecanismos de proteção no plano e na visibilidade do repositório; não presumir que o estado de novembro continua vigente.

Antes de produção, aprovar RPO e RTO, backups e restauração demonstrada, retenção, monitoramento, alertas, custos totais e resposta a incidentes. Definir o que interrompe uma promoção, quem decide e como preservar dados durante recuperação.

Antes de cada migração, fechar inventário, fonte da verdade, escritor, contratos, mapeamento de IDs, critérios de reconciliação e retorno. Antes de desativar Supabase, provar que autenticação, storage, jobs, integrações e acesso operacional foram substituídos ou encerrados com retenção adequada.

As próximas decisões de produto e engenharia são: concluir a especificação de segurança e multi-tenancy; validar a stack executavelmente; escolher o primeiro fluxo real após inventário; estabelecer metas operacionais do piloto; e revisar o escopo da primeira PR. A criação deste pacote documental não executa essas etapas nem substitui sua aprovação.

## 10. Uso deste roadmap

Converter cada incremento em trabalho com objetivo, critérios de aceite, requisitos associados e evidência esperada. Uma issue pode exigir várias PRs; o limite e as regras de revisão permanecem os descritos nas diretrizes de engenharia. Manter o roadmap atualizado a partir de resultados observados, registrando mudanças de decisão e motivo.

Fontes e limites da consolidação estão em [SOURCES.md](../governance/SOURCES.md). Este roadmap preserva as decisões históricas e incorpora as aprovações posteriores; referências temporais do handoff não devem ser usadas como inventário atual de produção.
