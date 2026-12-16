# MOVA — Diretrizes de engenharia e qualidade

| Campo | Valor |
|---|---|
| Versão documental | 0.1.0 |
| Data | 2026-12-15 |
| Estado | Consolidação para revisão; decisões anteriores preservadas |
| Escopo | Desenvolvimento, testes, contratos, segurança e revisão do backend |
| Base | Decisões P01–P08, A01–A08, T01–T08, API01–API08 e SEC01–SEC04 |
| Evidência de execução | Nenhuma implementação, teste ou pipeline foi atestado por este documento |

## 1. Finalidade e precedência

Este documento descreve como aplicar as decisões aprovadas ao trabalho diário. A [stack do backend](../../BACKEND_STACK.md) define as tecnologias e seu estado de validação; a [arquitetura](../architecture/ARCHITECTURE.md) define responsabilidades e dependências; as [regras de identidade e acesso](../product/IAM_BUSINESS_RULES.md) preservam a semântica de Q1–Q92. Uma convenção técnica não pode alterar uma regra de negócio.

As diretrizes abaixo registram decisões de projeto, não garantias de que o código atual já as atende. O inventário das [fontes](../governance/SOURCES.md) permite distinguir decisões de conversa, registros históricos e verificação técnica.

## 2. Princípios aplicáveis a cada mudança

- Resolver o problema presente com a menor solução legível que preserve os requisitos de segurança e consistência.
- Favorecer coesão, composição, tipagem explícita e dependências visíveis. Interfaces e abstrações precisam de uma finalidade concreta.
- Aplicar KISS, YAGNI, DRY e SOLID com julgamento. Duplicação pequena pode ser preferível a uma abstração que acople domínios diferentes.
- Deixar o código tocado melhor do que estava: nomes, pequenos trechos, testes e documentação podem melhorar na mesma mudança. Refatoração ampla e não relacionada exige escopo próprio.
- Colocar regras de negócio no backend e próximas do domínio responsável. Controllers e mapeadores não decidem políticas de negócio.
- Escrever código, identificadores e nomes de testes em inglês. Documentar o produto e explicar decisões em português brasileiro.
- Testar comportamento observável e riscos reais. Quantidade de testes ou percentual de cobertura, isoladamente, não comprova qualidade.
- Preservar a capacidade de revisão humana, inclusive quando a implementação for produzida por agentes de IA.

## 3. Organização e manutenção do código

### 3.1 Módulos e camadas

Organizar por capacidade de negócio, com camadas internas conforme a necessidade. O projeto Maven permanece único inicialmente. Criar módulos quando existir uma capacidade concreta e uma responsabilidade identificável; não preencher o repositório com estruturas vazias para um ERP hipotético.

Cada módulo mantém seus dados, regras e implementação internos. A comunicação passa por contratos públicos explícitos. É proibido usar diretamente o repository de outro módulo, depender de seus detalhes internos ou criar ciclos entre módulos. Leituras que atravessem fronteiras exigem desenho explícito; compartilhar o banco não torna suas tabelas uma API pública.

Usar chamadas Java síncronas como padrão. Eventos são seletivos e precisam declarar quando ocorrem, quem os consome e o comportamento em caso de falha. Uma regra que exige atomicidade não deve ser convertida em evento assíncrono por conveniência.

### 3.2 Modelagem e dependências

Usar modelo de domínio e JPA unificado inicialmente, com invariantes preservadas. Operações simples podem usar Transaction Script; regras complexas justificam objetos com comportamento e agregados bem delimitados. Ports and Adapters são aplicados nas fronteiras em que agregam valor.

Preferir injeção por construtor e composição. Não introduzir hierarquias genéricas de controllers, services, repositories ou entidades apenas para reduzir linhas. Código compartilhado precisa de proprietário e motivo; `shared` não pode virar depósito de regras de vários domínios.

Requests e responses têm DTOs explícitos e separados das entidades. Preferir Java Records quando adequados e mapeamento manual legível. MapStruct é opção posterior para repetição demonstrada; mapeadores não fazem consultas nem concedem permissões. Imutabilidade de um record não torna automaticamente imutáveis suas coleções internas.

### 3.3 Verificação das fronteiras

Introduzir Spring Modulith quando houver fronteiras reais para verificar. Usar ArchUnit seletivamente para regras adicionais, sem duplicar verificações equivalentes. Fitness functions devem proteger decisões relevantes e emitir falhas compreensíveis. Testes estruturais não substituem testes de isolamento dos dados ou das permissões.

## 4. Contratos de API

| Tema | Diretriz aprovada |
|---|---|
| Estilo | API RESTful pragmática, orientada a recursos, Spring MVC, HTTPS e JSON; controllers enxutos |
| Versionamento | `/api/v1`; mudanças incompatíveis exigem governança e estratégia de migração |
| Documentação | OpenAPI com Springdoc; Swagger UI conforme ambiente e política de exposição; contrato gerado a partir do código, revisado como produto público |
| Entrada | DTOs explícitos; Jakarta Bean Validation; desserialização estrita; normalização contextual |
| Regras | Validação estrutural na fronteira, invariantes no domínio, verificações contextuais no caso de uso e constraints no banco |
| Saída | DTOs próprios, sem entidades JPA e sem envelope genérico obrigatório |
| Dinheiro e tempo | Valores monetários como strings decimais no JSON; `BigDecimal` no backend; formatos temporais ISO 8601 conforme a semântica |
| Erros | RFC 9457, `ProblemDetail`, código estável e mensagem segura; tratamento centralizado e consistente com Spring Security |
| Consultas | Paginação offset inicialmente; cursor quando justificado; filtros e ordenações permitidos explicitamente; limites de consulta |
| Leitura eficiente | Projeções e SQL seletivos; prevenir N+1 e consultas ilimitadas; tenant e escopos integram a consulta |
| Atualização parcial | PATCH com campos e semântica explícitos, distinguindo ausência de valor de remoção por `null` |
| Confiabilidade | Idempotência seletiva, controle de concorrência, retentativas limitadas e operações recuperáveis |

O documento OpenAPI, os DTOs e os testes devem concordar sobre campos, status, nulabilidade, precisão e paginação. Nomes de campos já publicados não podem ser alterados apenas para seguir o padrão de uma biblioteca. A consolidação documental não redefine o contrato de totais ou paginação aprovado.

Não retornar mensagens de exceção, SQL, segredos ou dados de outro escopo no erro público. Distinguir erro esperado de negócio de falha inesperada. Não transformar toda exceção de banco em conflito de negócio, nem usar sucesso HTTP para esconder uma operação recusada.

Contratos TypeScript derivados do OpenAPI entram quando houver integração com o frontend. O frontend legado é um consumidor temporário; o novo frontend será tratado depois de consolidar o backend.

## 5. Persistência e integridade transacional

Aplicar `@Transactional` por caso de uso que exige atomicidade, usando Read Committed como padrão aprovado. A transação delimita uma operação de negócio; não deve permanecer aberta durante interações longas ou chamadas externas. Escolher atualização condicional atômica, versão otimista ou bloqueio pessimista conforme a disputa real.

Separar decisões de autorização de garantias de concorrência: consultar uma permissão e depois gravar não basta, por si só, para coordenar revogação simultânea. Operações críticas e alterações de acesso precisam de uma estratégia consistente de versões ou bloqueios, validada em teste concorrente.

Toda tabela pertencente a uma Rede deve identificar o tenant conforme P02. Relacionamentos entre registros de tenants devem impedir associações cruzadas com constraints adequadas. Tabelas globais precisam de classificação explícita. SQL manual segue as mesmas obrigações de escopo do JPA.

Flyway é a autoridade das alterações de schema. Hibernate valida os mapeamentos e não modifica schema compartilhado. Migrations aplicadas em ambientes compartilhados são imutáveis; correções seguem novas migrations. Expand and Contract permite coexistência entre versões compatíveis. Mudança destrutiva exige plano de recuperação e aprovação correspondente.

Separar privilégios e execução de migration dos da aplicação. Dimensionar HikariCP considerando réplicas, processos auxiliares e sobreposição durante deploy. PostgreSQL local persistente, usado por desenvolvimento, e PostgreSQL efêmero de Testcontainers têm finalidades distintas.

## 6. Segurança durante a implementação

Spring Security fornece os mecanismos; o módulo responsável por identidade e acesso decide as políticas do MOVA. A autorização efetiva considera identidade, sessão, Rede, Loja, operação e estado atual. Token válido não prova que a permissão ou sessão continuam válidas.

Para navegadores, aplicar o BFF e as sessões no servidor aprovados em SEC03. Cookies de sessão exigem a configuração de segurança definida para a topologia e proteção CSRF apropriada. Tokens do provedor não devem ser expostos ao JavaScript do frontend. Spring Session JDBC é a preferência aprovada; o desenho exato depende da validação de integração.

Revogação imediata exige estado atual verificável no backend. Suspensão de segurança tem precedência sobre pendências operacionais e encerra sessões conforme Q43–Q55. O mecanismo de comprovação da troca de senha e a integração com Cognito precisam de validação específica; login recente não deve ser confundido automaticamente com senha trocada.

Resolver e validar escopo em cada operação relevante, inclusive jobs, exportações e downloads. Não confiar em identificadores enviados pelo cliente como prova de autorização. A SEC05 permanece pendente de aprovação; este guia não torna obrigatório um header ou mecanismo de RLS ainda não decidido.

## 7. Estratégia de testes e rastreabilidade

### 7.1 Escolha do nível de teste

Usar uma pirâmide adaptativa, orientada ao risco. Regras puras favorecem testes unitários rápidos; SQL, transações, constraints e concorrência exigem PostgreSQL real. Contratos HTTP favorecem MockMvc; inicialização completa e porta real entram quando o comportamento depende dessas condições.

JUnit Jupiter e AssertJ são o padrão. Usar Arrange–Act–Assert, nomes expressivos, dados sintéticos e resultados determinísticos. Isolar relógio, aleatoriedade e efeitos externos quando influenciam o cenário. Cada teste deve explicar uma regra ou risco, sem testar getters ou repetir literalmente a implementação.

Preferir objetos reais para o domínio. Mockito e outros doubles são seletivos, nas fronteiras úteis; Strict Stubbing ajuda a detectar preparação desnecessária. Verificação de estado é preferencial; interação é relevante quando chamar, não chamar ou chamar uma única vez constitui o comportamento esperado.

### 7.2 Matriz mínima de evidência por risco

Esta matriz especifica evidências esperadas. Nenhum cenário abaixo foi declarado executado nesta consolidação.

| Risco ou requisito | Referência | Verificação apropriada | Evidência a registrar |
|---|---|---|---|
| Vazamento entre Redes | P02; SEC01/04 | Integração com dois tenants, consulta e escrita hostis | Cenário, dados sintéticos, resultado e SHA |
| Associação cruzada de registros | P02 | Constraint real em PostgreSQL | Operação rejeitada e ausência de efeito parcial |
| Regra de delegação e DENY superior | Q4–Q26 | Unitário da política e integração do caso de uso | Decisão permitida/negada e auditoria |
| Mudança de Grupo | Q13–Q18 | Integração da alteração e reavaliação de acesso | Concessões encerradas e bloqueios preservados corretamente |
| Troca de Rede ou Loja em outra aba | Q63–Q66 | Teste de API/sessão com contexto divergente | Gravação bloqueada até retorno ao escopo |
| Exceção da fila multi-loja | Q77–Q79 | Teste de API com lojas autorizadas e não autorizadas | Permissão verificada na Loja da venda |
| Duas decisões concorrentes | Q75; Q84–Q85 | Transações independentes, sincronizadas | Apenas primeira decisão válida persistida |
| Revogação com pendência | Q32–Q42; Q87–Q92 | Caso de uso com caminhos alternativos de resolução | Bloqueio só quando necessário; nenhuma alteração parcial |
| Suspensão imediata | Q43–Q61 | Integração de sessões, escopos e recuperação | Revogação e restrições vigentes após novo login |
| Exportação após perda de acesso | Q67–Q71 | Teste da geração e do download | Recusa integral, sem dados parciais |
| Evolução do schema | P04/P08 | Flyway em banco vazio e evolução de schema anterior | Resultado das migrations e compatibilidade prevista |
| Contrato e serialização | API02–API07 | MockMvc, OpenAPI e detecção de breaking changes | Status, campos, formatos e comparação de contrato |
| Falha parcial e repetição | API08 | Integração com falhas controladas na fronteira | Sem efeito local duplicado; recuperação observável |

### 7.3 Organização e automação

Manter testes na estrutura convencional Maven, espelhando os pacotes de produção. Separar tipos por convenções claras: Surefire para testes rápidos e Failsafe para integração. Fixtures e builders devem ser locais primeiro; extrair infraestrutura compartilhada apenas com reutilização comprovada.

Testes transacionais que dependem de commit real precisam observar esse commit. Concorrência exige conexões/transações independentes e coordenação explícita; pausas arbitrárias não são prova de disputa. Testcontainers deve falhar claramente se a infraestrutura necessária estiver indisponível, sem substituir silenciosamente PostgreSQL por H2 ou ignorar testes obrigatórios.

JaCoCo informa lacunas; inicialmente não há percentual mínimo arbitrário. PIT entra seletivamente em regras críticas, após verificar compatibilidade e custo. Teste intermitente deve ser investigado; repetir até ficar verde não resolve a causa. Quarentena, quando autorizada, registra que a garantia correspondente continua não atendida.

## 8. Revisão, CI e Definition of Done

Uma PR deve apresentar o problema, o comportamento resultante, o escopo, riscos, testes executados e não executados, limitações e evidências. O limite acordado é de 300 linhas adicionadas mais removidas, incluindo testes e documentação. Dividir incrementos coerentes; não fragmentar artificialmente um comportamento impossível de revisar ou validar isoladamente.

O pipeline de API deve reproduzir build e testes com Maven Wrapper. Checks obrigatórios funcionam em modo fail closed: falha, ausência de execução ou skip indevido não equivalem a aprovação. Permissões e credenciais do workflow devem ser as menores necessárias; testes comuns não dependem de credenciais AWS.

Para concluir um incremento:

1. Vincular requisitos e critérios de aceite à issue/PR e aos cenários pertinentes.
2. Demonstrar comportamento positivo, negativo e regressão correspondente ao risco da mudança.
3. Verificar isolamento, autorização e falhas parciais quando aplicáveis.
4. Preservar contratos públicos e compatibilidade de migrations.
5. Executar os gates pertinentes e registrar evidência associada ao commit revisado.
6. Fazer revisão independente da implementação e obter aprovação humana conforme o fluxo acordado.
7. Atualizar a documentação cuja responsabilidade foi alterada.

Merge, deploy, release, aprovação de infraestrutura e ativação de feature flag são decisões distintas. Este documento não concede autorização automática para nenhuma delas. A produção só é liberada com os critérios operacionais descritos no [roadmap de migração](../delivery/MIGRATION_ROADMAP.md).
