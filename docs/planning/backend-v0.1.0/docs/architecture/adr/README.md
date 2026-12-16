# MOVA — registros de decisão arquitetural

**Edição:** 0.1.0 · **Data:** 15/12/2026.

Estes ADRs documentam retrospectivamente escolhas aprovadas na conversa. **Decisão aceita em conversa não equivale a redação documental homologada nem a implementação validada.** Não foram atribuídas datas fictícias às aprovações originais.

| ADR | Decisão | Estado |
|---|---|---|
| [ADR-001](ADR-001-modular-monolith.md) | Monólito modular por capacidade | Aprovada em conversa; redação em revisão |
| [ADR-002](ADR-002-shared-postgresql.md) | PostgreSQL compartilhado e isolamento explícito por Rede | Aprovada em conversa; detalhe SEC05/isolamento adicional pendente |
| [ADR-003](ADR-003-identity-and-access.md) | Identidade gerenciada e autorização corrente no MOVA | Aprovada em conversa; integração executável pendente |
| [ADR-004](ADR-004-backend-first-migration.md) | Backend First e migração incremental | Aprovada em conversa; planos de corte por fluxo pendentes |
| [ADR-005](ADR-005-contracts-and-quality.md) | Contratos e qualidade com evidências | Aprovada em conversa; gates serão introduzidos por componente |

## Convenção de manutenção proposta

Um ADR deve trazer contexto, decisão, alternativas relevantes, consequências, condições de revisão e fontes. Registrar apenas escolhas arquiteturalmente significativas. Mudança de decisão cria sucessor e referência à anterior; correção editorial deve ser identificada como tal, sem apagar histórico.

Novos ADRs que ainda não tenham aprovação começam como propostos. O [registro de decisões](../../governance/DECISION_REGISTER.md) mantém os itens detalhados por bloco e evita criar dezenas de ADRs para configurações pequenas. Essa organização segue a finalidade de ADRs descrita na [referência oficial da AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html), adaptada ao MOVA.
