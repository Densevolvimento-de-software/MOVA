# MOVA — documentação de produto e engenharia

**Versão:** 0.1.0 · **Data:** 15/12/2026 · **Estado:** consolidação para revisão documental.

Este pacote reúne as decisões do novo MOVA registradas na conversa, o handoff de 27/11/2026 e o questionário Q1–Q92. As decisões aprovadas mantêm seu status; a redação consolidada ainda precisa de revisão. Uma proposta pendente não se torna aprovada por aparecer neste pacote.

O material descreve o **sistema pretendido**. Não atesta implementação, testes aprovados, configuração de contas ou situação atual dos repositórios. A pesquisa desta edição confirmou fontes e publicações de versões, sem executar o backend.

## Por onde começar

1. [PRD.md](PRD.md): problema, objetivos, usuários, escopo, requisitos e critérios de aceite.
2. [BACKEND_STACK.md](BACKEND_STACK.md): referência das tecnologias e políticas técnicas aprovadas.
3. [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md): estrutura, fronteiras, diagramas e decisões de desenho.
4. [IAM_BUSINESS_RULES.md](docs/product/IAM_BUSINESS_RULES.md): regras de negócio de identidade e acesso, com rastreabilidade Q1–Q92.
5. [OPEN_DECISIONS.md](docs/governance/OPEN_DECISIONS.md): decisões abertas e em qual etapa precisam ser resolvidas.

## Mapa da documentação

| Documento | Pergunta que responde | Fonte de verdade para |
|---|---|---|
| [PRD](PRD.md) | O que o produto precisa entregar e por quê? | Objetivos, escopo e requisitos de produto |
| [Regras IAM](docs/product/IAM_BUSINESS_RULES.md) | Quem pode fazer o quê, em qual contexto? | Regras Q1–Q92 e suas correções |
| [Stack do backend](BACKEND_STACK.md) | Quais tecnologias e políticas adotaremos? | Baseline técnico aprovado e condições de adoção |
| [Arquitetura](docs/architecture/ARCHITECTURE.md) | Como as partes se organizam e colaboram? | Vistas e fronteiras arquiteturais |
| [ADRs](docs/architecture/adr/README.md) | Por que escolhemos esse caminho? | Contexto, alternativas e consequências das escolhas significativas |
| [Diretrizes de engenharia](docs/engineering/ENGINEERING_GUIDELINES.md) | Como desenvolver e verificar uma mudança? | Convenções, testes, contratos e Definition of Done |
| [Migração e roadmap](docs/delivery/MIGRATION_ROADMAP.md) | Como entregar sem interromper o legado? | Etapas, dependências e critérios de transição |
| [Registro de decisões](docs/governance/DECISION_REGISTER.md) | O que foi aprovado e o que permanece aberto? | Índice de decisões por bloco |
| [Pendências](docs/governance/OPEN_DECISIONS.md) | O que ainda exige decisão ou evidência? | Questões abertas, impacto e momento de resolução |
| [Validação de versões](docs/governance/VERSION_VALIDATION.md) | O que a pesquisa confirmou? | Evidências oficiais e limites da verificação |
| [Fontes](docs/governance/SOURCES.md) | De onde veio cada conclusão? | Proveniência, precedência e referências |

## Como interpretar os estados

| Estado | Significado |
|---|---|
| **Aprovado em conversa** | Escolha explicitamente aceita pelo usuário; não precisa ser reaberta sem motivo concreto. |
| **Aprovado, sujeito à validação executável** | A escolha está definida, mas build, comportamento e compatibilidade precisam de evidência. |
| **Direção aprovada; configuração pendente** | O caminho foi aceito; parâmetros ou desenho operacional ainda precisam ser fechados. |
| **Proposto / pendente** | Não há aprovação específica identificada. Não é requisito obrigatório de implementação. |
| **Futuro / condicionado** | Só introduzir quando o problema e os critérios de adoção existirem. |
| **Não verificado nesta edição** | Não foi feita inspeção suficiente para afirmar estado implementado ou operacional. |

Não usar o estado do documento como substituto do estado de cada decisão. Em especial, SEC05 continua pendente; as escolhas anteriores de banco compartilhado e Rede como tenant permanecem aprovadas.

## Governança documental proposta

Esta organização documental é uma proposta de manutenção para revisão, sem criar novos cargos ou comitês. Luis é o interlocutor técnico nesta conversa; o responsável final pela aprovação de produto e operação deve ser explicitado conforme a decisão envolver o negócio.

- Registrar mudanças de requisito no PRD ou nas regras de negócio, sem esconder decisões de produto em ADRs.
- Atualizar a stack quando mudar uma tecnologia, política de versão ou condição de adoção.
- Criar um ADR para mudança arquitetural significativa; não produzir um ADR para cada classe ou dependência transitiva.
- Preservar decisões históricas e registrar a que as substitui. Correções editoriais não devem simular mudança de decisão.
- Associar requisitos e regras às issues, critérios de aceite, testes relevantes e evidências do commit revisado.
- Manter a documentação junto do código quando sua inclusão no repositório for autorizada. Caminhos deste pacote são uma organização proposta, não uma inspeção da estrutura existente.

## Orientação para desenvolvedores e agentes

Leia o PRD, a stack, as regras do domínio afetado e as pendências pertinentes antes de propor uma mudança. A implementação deve respeitar os contratos públicos dos módulos, o isolamento por Rede e a autoridade corrente do usuário. Não completar lacunas com suposições silenciosas.

Um agente pode preparar uma proposta e evidências dentro da tarefa autorizada. Este pacote não concede autorização para implementar, alterar produção, fazer merge, provisionar infraestrutura ou modificar o legado. Aprovações de requisito, PR, deploy e infraestrutura continuam distintas.

## O que esta edição entrega

Documentação de produto, stack, arquitetura, regras de acesso, engenharia e evolução; ADRs retrospectivos das escolhas já aceitas; registro de pendências; verificação documental das versões principais.

O pacote usa referências de arc42, C4 e ADRs de forma adaptada. Não declara certificação, conformidade com normas nem adoção de um processo universal chamado “enterprise”. As fontes estão em [SOURCES.md](docs/governance/SOURCES.md).

## Histórico

| Versão | Data | Alteração | Revisão |
|---|---|---|---|
| 0.1.0 | 15/12/2026 | Primeira consolidação a partir da conversa e anexos, com pesquisa oficial de versões | Pendente de revisão documental por Luis |
