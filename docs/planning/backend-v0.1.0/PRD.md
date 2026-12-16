# PRD — novo MOVA

**Product Requirements Document** · **Versão:** 0.1.0 · **Data:** 15/12/2026  
**Estado:** consolidação para revisão; decisões previamente aprovadas preservadas.  
**Abrangência:** visão do produto, fundação do backend, identidade e acesso e migração incremental.  
**Não representa:** especificação completa de todos os módulos futuros de ERP/CRM ou comprovação de funcionalidades implementadas.

## 1. Resumo do produto

O novo MOVA deve sustentar a evolução do SaaS usado por redes e lojas, mantendo a operação dos clientes durante a substituição gradual de partes do legado. A prioridade é um backend seguro, legível, testável e de manutenção simples, com autorização flexível e fronteiras que permitam incorporar novas capacidades sem reestruturar o sistema inteiro.

A estratégia aprovada é **Backend First**: consolidar o backend e utilizá-lo progressivamente com o frontend legado, que será temporário. O novo frontend será construído posteriormente. A manutenção e as melhorias incrementais do legado continuam necessárias enquanto ele atender clientes.

Uma eventual evolução para ERP/CRM mais abrangente deve ser possível. Um CRM próprio não integra o escopo inicial; Kommo não integra o novo backend.

## 2. Problema e evidências disponíveis

| Situação | Classificação | Consequência para o produto |
|---|---|---|
| O legado está em produção com clientes | Relato explícito do usuário | A evolução precisa preservar continuidade operacional. |
| A implementação de CRM com Kommo/Supabase apresenta acoplamento e limitações | Diagnóstico relatado; não auditado nesta edição | Inventariar dependências e dados antes de retirar a integração. |
| Papéis do legado possuem permissões fixas | Relato e exemplos do usuário | Permitir administração mais granular de ações e escopos no novo MOVA. |
| Uma pessoa pode atuar em mais de uma loja ou Rede | Requisito aprovado, Q3 e Q62–Q71 | Separar identidade pessoal, memberships, papel e escopo. |
| Parte das operações depende de aprovação, concorrência e permissões atuais | Regras aprovadas, Q32–Q42 e Q72–Q92 | Aplicar consistência e autorização no backend no momento da ação. |
| Volume, latência, custo e limites atuais | Não medidos nesta edição | Não definir arquitetura distribuída ou metas numéricas a partir de suposições. |

Fontes internas: conversa, handoff e questionário descritos em [SOURCES.md](docs/governance/SOURCES.md). O estado atual do código, das issues e da infraestrutura não foi reconsultado para este PRD.

## 3. Objetivos e resultados esperados

| ID | Objetivo | Evidência de resultado | Meta/limite |
|---|---|---|---|
| OBJ-01 | Preservar a operação durante a evolução | Piloto com reconciliação, contingência e nenhuma perda de integridade nos casos verificados | Limites operacionais e janela do piloto a definir antes da migração |
| OBJ-02 | Tornar permissões flexíveis e compreensíveis | Cenários Q1–Q92 demonstrados; administrador entende escopo e motivo de bloqueio | Critérios funcionais definidos neste pacote; execução pendente |
| OBJ-03 | Impedir acesso ou associação indevida entre Redes | Testes negativos de API, consultas, exports e constraints | Nenhuma violação admitida nos testes obrigatórios; não é alegação de risco zero |
| OBJ-04 | Facilitar desenvolvimento e manutenção | Build reproduzível, módulos sem ciclos, testes legíveis e PRs revisáveis | Política de revisão e gates conforme diretrizes aprovadas |
| OBJ-05 | Evoluir por necessidade real | Decisões de expansão associadas a gargalo, custo, risco ou novo requisito | Sem metas fictícias de milhões de usuários |

Disponibilidade, p95/p99, RPO, RTO e orçamento de operação ainda exigem baseline e acordo com o negócio. Este PRD não transforma números sugeridos em compromissos de produção.

## 4. Usuários, atores e responsabilidades

| Ator | Necessidade principal | Limite de autoridade |
|---|---|---|
| Administração do SaaS / `admin_geral` | Administrar o MOVA e resolver situações que exijam autoridade global | Operação deve identificar alvo e ter auditoria; seleção da tela não reduz autoridade global. |
| `admin_rede` | Gerir a própria Rede, lojas, acessos e ações dos usuários | Sem autoridade automática sobre outra Rede. |
| `admin_socio` | Gerir a Loja pela qual responde e delegar ações permitidas | Não excede o que pode exercer nem ignora bloqueio superior. |
| `aux_admin`, `vendedor`, `mecanico`, `motorista` | Executar atividades autorizadas no seu contexto | Papéis são pontos de partida; direitos efetivos dependem de concessões, bloqueios e escopo. |
| Pessoa com atuação em várias lojas/Redes | Alternar contexto e consultar conjuntos autorizados | Login único não cria autorização global ou relatório entre Redes. |
| Desenvolvedores e agentes | Evoluir funcionalidades com regras e critérios explícitos | Respeitam decisões, escopo da tarefa e revisão humana. |

As permissões iniciais exatas dos papéis operacionais precisam de catálogo por funcionalidade. Não presumir uma hierarquia numérica em que todo papel “superior” recebe automaticamente todos os poderes de outro.

## 5. Modelo de negócio relevante

**MOVA SaaS → Rede → Grupo → Loja.** Rede é o tenant; Grupo e Loja são escopos organizacionais e de autorização. Identidade pessoal e login são únicos, com memberships independentes por Rede.

Dados de uma Rede não se tornam públicos por estarem no mesmo banco que os de outra. Autoridade administrativa, acesso à Loja e permissão para uma ação são conceitos separados. Grupo não se confunde com CNPJ nem define a identidade fiscal da Loja.

### 4.1 Grupos, lojas e CNPJs

O grupo reúne lojas. O CNPJ está associado à loja, mas não restringe sua participação no grupo. Um mesmo grupo pode ter lojas com CNPJ compartilhado, com CNPJs distintos ou uma combinação das duas situações.

| Cenário | Dado / Quando | Então |
|---|---|---|
| GRP-01: CNPJ compartilhado | Um grupo com uma loja no CNPJ A recebe outra loja no CNPJ A. | As duas lojas ficam no grupo e mantêm o CNPJ A. |
| GRP-02: CNPJs distintos | Lojas com CNPJs A, B e C são reunidas num grupo. | As três ficam no mesmo grupo e cada uma mantém seu CNPJ. |
| GRP-03: grupo existente passa a ser misto | Um grupo cujas lojas usam o CNPJ A recebe outra loja com CNPJ B. | A nova loja entra com o CNPJ B e nenhum CNPJ das lojas existentes muda. |

A, B e C são identificadores fictícios. Os cenários registram requisitos, não comprovam implementação nem autorizam migração. O CNPJ emissor de uma nota segue regra fiscal própria: a composição do grupo não determina o emissor e este documento não decide essa regra. Rastreabilidade: [issue #28](https://github.com/Densevolvimento-de-software/MOVA/issues/28) e [PR #29](https://github.com/Densevolvimento-de-software/MOVA/pull/29).

O glossário técnico e a classificação dos dados estão na [arquitetura](docs/architecture/ARCHITECTURE.md). As regras normativas de identidade e acesso estão em [IAM_BUSINESS_RULES.md](docs/product/IAM_BUSINESS_RULES.md).

## 6. Escopo por horizonte

| Horizonte | Inclui | Condição de entrada |
|---|---|---|
| Fundação | Aplicação local, persistência, testes, contratos iniciais, disciplina modular e pipeline verificável | Incrementos pequenos; dependências introduzidas quando necessárias |
| Identidade e acesso | Login gerenciado, sessões, memberships, autorização, suspensão e auditoria | Desenho de segurança detalhado e cenários críticos verificáveis |
| Pilotos de migração | Primeiro fluxo de leitura e primeiro fluxo de escrita com frontend legado | Inventário, escritor definido, dados reconciliados e critérios de recuperação |
| Migração por domínio | Capacidades de negócio escolhidas por valor, dependências e risco | Fronteiras reais identificadas no inventário |
| Novo frontend | Nova experiência consumindo os contratos do backend consolidado | Backend funcional e estável para o escopo escolhido |
| Expansão eventual | CRM próprio e outras capacidades | Confirmação de necessidade, escopo e prioridade pelo negócio |

Não há cronograma por datas aprovado neste documento. Datas de release e equipes adicionais não são presumidas.

## 7. Requisitos funcionais

Os critérios abaixo são **critérios derivados para revisão**, não relatos de testes executados. As regras detalhadas Q1–Q92 prevalecem sobre os resumos desta tabela.

| ID | Requisito | Critério de aceite verificável | Origem |
|---|---|---|---|
| RF-01 | Representar Rede, Grupo e Loja com responsabilidades distintas | Uma operação identifica a Rede proprietária; Grupo/Loja não criam tenants adicionais. | Handoff; P01–P02 |
| RF-02 | Manter identidade única e memberships por Rede | A mesma pessoa pode acessar duas Redes com direitos distintos, sem duplicar sua identidade. | Q62–Q63; SEC02 |
| RF-03 | Suportar papéis conhecidos e permissões granulares | Um mecânico pode receber uma ação adicional na Loja autorizada sem ganhar ações ou lojas não concedidas. | Pedido do usuário; SEC04 |
| RF-04 | Preservar a necessidade de personalizar permissões dos papéis existentes | A solução não se declara completa apenas com exceções individuais; o alcance da edição coletiva de papéis deve ser aprovado antes desse recurso. | Pedido do usuário; pendência OD-02 |
| RF-05 | Aplicar delegação limitada ao poder atual e ao escopo do administrador | Concessão local não supera bloqueio explícito de `admin_rede`; acesso entre Redes exige `admin_geral`. | Q1–Q12; Q19–Q31 |
| RF-06 | Recalcular acesso quando uma Loja muda de Grupo | Encerrar concessões herdadas do grupo anterior e concessões diretas anteriores; manter bloqueio direto à Loja e aplicar regras do destino. | Q13–Q18 |
| RF-07 | Proteger operações persistidas pendentes contra remoções ordinárias de permissões | Bloquear alteração que deixe a operação sem nenhum caminho autorizado de conclusão/cancelamento; informar impacto sem alteração parcial. | Q32–Q42; Q87–Q92 |
| RF-08 | Executar suspensão preventiva de segurança imediatamente | Encerrar sessões sem aguardar resolução de pendências; limitar suspensão ao escopo autorizado e auditar o motivo. | Q43–Q57 e correções |
| RF-09 | Distinguir liberação de suspensão de recuperação de credenciais | Só `admin_geral` libera suspensão; titular inicia recuperação; pedido informal não altera email de recuperação. | Q47–Q61 |
| RF-10 | Impedir gravação no contexto errado após troca de Rede/Loja | Operação iniciada em A é recusada se o contexto ativo foi trocado para B; exige retorno a A, respeitada a exceção da fila. | Q63–Q66; Q77 |
| RF-11 | Consultar várias lojas autorizadas de uma mesma Rede | Perda de acesso a uma loja explicitamente selecionada invalida a consulta inteira; não retornar subconjunto silencioso. | Q67–Q68; Q71 |
| RF-12 | Separar consulta e exportação e revalidar o download | Export exige os direitos definidos para todas as lojas; revogação posterior bloqueia o download completo. | Q69–Q70 |
| RF-13 | Oferecer fila de decisões com dados suficientes e acesso limitado | Permissão de decidir permite ver o necessário para decisão, sem conceder o histórico inteiro de vendas. | Q76–Q79 |
| RF-14 | Tratar aprovação como ação explícita, independente de salvar | Pessoa autorizada pode aprovar sua própria edição; salvar não aprova nem reenvia automaticamente uma recusa. | Q72–Q75; Q80–Q83 |
| RF-15 | Preservar validade e unicidade de decisões concorrentes | Valor desatualizado exige nova revisão; primeira decisão válida gravada vence; permissão é revalidada no clique. | Q75; Q84–Q86 |
| RF-16 | Manter histórico de recusa e nova submissão | Recusa exige justificativa e encerra o pedido; nova submissão cria outro pedido com histórico preservado. | Q80–Q83 |
| RF-17 | Auditar mudanças e ações críticas com ator e contexto | Distinguir iniciador e executor; registrar decisões de acesso e motivos sem expor credenciais. | Q2; Q32–Q61; SEC01–SEC04 |
| RF-18 | Expor contratos de API estáveis para os clientes autorizados | Endpoints relevantes têm contrato, validação, erros documentados e verificação de incompatibilidades. | API01–API08 |
| RF-19 | Migrar sem escritores concorrentes não coordenados | Cada operação tem fonte de verdade e escritor identificados; piloto comprova reconciliação e recuperação. | Handoff; estratégia Strangler |
| RF-20 | Preservar capacidade futura de incorporar CRM próprio | Nova capacidade pode usar contratos públicos sem acesso direto aos repositories dos outros módulos. Não se exige CRM implementado. | A01–A08; pedido inicial |

## 8. Requisitos de qualidade

| ID | Atributo | Critério esperado | Evidência necessária |
|---|---|---|---|
| RNF-01 | Isolamento | Nenhuma leitura, escrita, associação ou exportação fora da Rede e dos escopos autorizados | Testes positivos/negativos com várias Redes e lojas; constraints reais |
| RNF-02 | Segurança | Negação por padrão, mínimo privilégio, autorização corrente e revogação efetiva | Testes de sessão, permissões, suspensão, concorrência e caminhos alternativos de acesso |
| RNF-03 | Integridade | Transições de negócio atômicas e operações críticas recuperáveis | Testes de commit/rollback, concorrência, duplicidade e falhas parciais |
| RNF-04 | Manutenibilidade | Módulos coesos, contratos explícitos, dependências acíclicas e abstrações justificadas | Verificação arquitetural e revisão de mudanças |
| RNF-05 | Testabilidade | Testes determinísticos, legíveis, focados em comportamento e risco | Execução reproduzível local e em CI; falhas não ocultadas |
| RNF-06 | Compatibilidade | Evoluir contratos sem quebrar consumidores em uso de forma inesperada | Comparação OpenAPI com baseline confiável e plano de transição |
| RNF-07 | Desempenho | Consultas limitadas e investigação de gargalos antes de ampliar infraestrutura | Baseline de latência, queries, pool e filas; metas ainda a definir |
| RNF-08 | Operabilidade | Detectar falhas, investigar por contexto e recuperar serviço/dados | Logging e observabilidade definidos antes do deploy relevante; RPO/RTO antes de produção |
| RNF-09 | Evolução e custo | Começar simples e crescer conforme evidência | Registro de motivação, custo total e trade-offs em mudanças significativas |
| RNF-10 | Proteção de dados | Tratar dados pessoais, segredos, exports e auditoria conforme acesso e finalidade | Retenção, acesso operacional e procedimentos de tratamento a definir antes do fluxo sensível |

As escolhas tecnológicas que suportam esses requisitos ficam em [BACKEND_STACK.md](BACKEND_STACK.md). A ausência de uma ferramenta de observabilidade escolhida não autoriza operar produção sem diagnóstico e recuperação.

## 9. Jornadas críticas para validação

### 9.1 Concessão adicional a um usuário

O administrador escolhe uma pessoa que já possui acesso à Loja e uma ação que ele próprio pode delegar. O backend verifica seu poder atual, o escopo e os bloqueios superiores. A nova permissão é auditada e se limita ao contexto concedido. A posição dessa ação no catálogo e a edição coletiva de papéis são decisões distintas.

### 9.2 Operação aberta durante troca de contexto

A pessoa inicia uma operação na Loja A. Outra aba muda o contexto ativo para a Loja B. Ao gravar a operação da Loja A, o backend exige que o contexto ativo volte a A; não muda a propriedade da operação nem aceita a gravação apenas porque a pessoa pode operar nas duas lojas. O mecanismo técnico para compartilhar/revalidar essa seleção ainda precisa ser definido.

### 9.3 Decisão em fila de várias lojas

A fila inclui somente pedidos que a pessoa pode decidir dentro da Rede atual. Ela pode decidir um pedido de outra Loja da mesma Rede sem mudar a loja ativa, pela exceção aprovada. O backend confirma permissão, estado e valor atuais; uma decisão concorrente já persistida impede a segunda.

### 9.4 Suspensão com trabalho pendente

Uma suspensão de segurança válida interrompe sessões imediatamente. Trabalho pendente não impede a suspensão. Outra pessoa autorizada pode resolver a pendência com identificação do iniciador e executor. Recuperar a credencial não remove automaticamente a suspensão local.

### 9.5 Migração de um fluxo

O time inventaria leituras, escritas, autenticação, jobs, integrações e efeitos do fluxo. Valida dados e permissões, prepara contingência e delimita o escritor. O piloto usa clientes/escopos autorizados e mede o resultado. Uma falha após novas escritas exige tratamento dos dados; voltar a imagem da aplicação não recompõe automaticamente o estado anterior.

## 10. Priorização e aceite de entrega

Os milestones e seus critérios estão no [roadmap](docs/delivery/MIGRATION_ROADMAP.md). A fundação local pode avançar antes da infraestrutura completa, após autorização de implementação. A primeira funcionalidade de negócio depende do inventário e da avaliação de risco, não apenas da facilidade de codificação.

Uma entrega funcional precisa demonstrar:

1. Requisito e regras envolvidos, com critérios positivos e negativos.
2. Fronteiras de domínio e contratos afetados.
3. Evidência das validações pertinentes ao risco e ao commit revisado.
4. Comportamento diante de acesso negado, concorrência e falha parcial, quando aplicável.
5. Estratégia de ativação, observação e recuperação compatível com o incremento.
6. Revisão humana e aprovações operacionais correspondentes.

Documentação de teste não significa teste executado. Cobertura percentual isolada não comprova o comportamento.

## 11. Fora do escopo inicial

- CRM próprio implementado ou integração Kommo no novo backend.
- Reescrita simultânea de todos os domínios e do frontend.
- Microsserviços, broker, múltiplos bancos por tenant ou cache distribuído como pré-requisito.
- Catálogo completo de vendas, estoque, fiscal, finanças, automações e billing sem inventário.
- Políticas de retenção, SLAs, orçamento ou cronograma inventados para preencher o documento.
- Eliminação do legado antes de comprovar ausência de dependências e conclusão da migração.

## 12. Riscos, dependências e decisões abertas

Os riscos principais são perda de contexto/permissão durante migração; divergência entre a regra de negócio e a implementação; duplicidade de efeitos externos; falhas na recuperação de dados; custo operacional não medido; e complexidade prematura.

O [registro de pendências](docs/governance/OPEN_DECISIONS.md) detalha os pontos, a evidência necessária e a etapa em que bloqueiam uma entrega. Em especial: SEC05, isolamento adicional no banco, edição coletiva de papéis, sincronização de contexto entre abas, migração de identidade, primeiro fluxo, SLOs e preparação de produção.

## 13. Manutenção deste PRD

Proposta de governança: cada requisito mantém seu ID; alterações registram motivo, impacto e decisão substituída. O detalhamento de um domínio novo deve acrescentar requisitos e critérios próprios, sem transformar previsões em compromissos. Requisitos de IAM são detalhados no documento próprio; resumos divergentes devem ser corrigidos conforme a regra mais recente aprovada.

**Revisão pendente:** redação consolidada, limites do primeiro escopo funcional e responsáveis por aceite de produto. Essa revisão não reabre automaticamente as decisões técnicas já aprovadas.
