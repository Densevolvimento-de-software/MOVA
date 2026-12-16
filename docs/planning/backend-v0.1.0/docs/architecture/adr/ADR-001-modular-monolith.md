# ADR-001 — monólito modular por capacidade de negócio

**Estado da decisão:** aprovada em conversa, A01–A08.  
**Estado deste registro:** redação retrospectiva em revisão, 15/12/2026.  
**Implementação:** não verificada nesta edição.

## Contexto

O novo MOVA precisa corrigir acoplamento, tornar regras e permissões sustentáveis e permitir futuras capacidades sem antecipar infraestrutura distribuída. Desenvolvimento e manutenção devem continuar viáveis com equipe pequena, PRs revisáveis e uma operação simples.

## Decisão

Usar monólito modular, organizado por capacidade de negócio, com projeto Maven único. Adotar camadas internas adaptáveis, DDD pragmático, contratos públicos explícitos, propriedade de dados e dependências acíclicas. Aplicar Ports and Adapters e padrões táticos apenas onde resolvam um problema concreto.

Comunicação síncrona por chamadas Java é padrão. Eventos são seletivos, preservando atomicidade e requisitos de durabilidade. Verificar fronteiras com Spring Modulith e ArchUnit seletivo quando os módulos reais existirem.

## Alternativas consideradas

| Alternativa | Motivo para não ser principal agora |
|---|---|
| Monólito por camadas globais | Não torna claros os donos das capacidades e facilita dependências dispersas. |
| Microserviços desde o início | Acrescentam operação, redes, dados distribuídos e observabilidade antes de evidência de necessidade. |
| Clean/Hexagonal uniformes em todos os casos | Podem impor interfaces, DTOs internos e mapeamentos redundantes a operações simples. |
| Evento para toda colaboração | Dificulta entender fluxo e consistência onde uma chamada local resolveria. |

## Consequências

Há um deploy principal e possibilidade de transações locais entre capacidades. O custo é disciplinar fronteiras dentro do mesmo processo e banco. Escalar o monólito replica o conjunto, não cada módulo isoladamente. Modelo JPA pode coincidir com domínio inicialmente; entidades internas não viram contratos públicos.

Não criar módulos vazios de CRM, billing ou automações. Não usar um `shared` genérico para ocultar ciclos.

## Quando revisar

Reavaliar a extração de uma capacidade se houver necessidade independente de escala, disponibilidade, ciclo de release ou operação, com benefício maior que o custo de separação. Uma fronteira tecnicamente extraível facilita a decisão, mas não obriga a extração.

## Referências

[Arquitetura](../ARCHITECTURE.md), [stack](../../../BACKEND_STACK.md), [decisões A01–A08](../../governance/DECISION_REGISTER.md) e [fontes](../../governance/SOURCES.md).
