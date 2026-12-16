# ADR-002 — PostgreSQL compartilhado com isolamento por Rede

**Estado da decisão:** aprovada em conversa, P01–P08.  
**Estado deste registro:** redação retrospectiva em revisão, 15/12/2026.  
**Limite:** SEC05, RLS e proteção adicional de persistência permanecem abertos.

## Contexto

O usuário escolheu manter um banco compartilhado para reduzir custo e manutenção, sem provisionar um banco a cada cliente. As permissões têm granularidade de Rede, Grupo e Loja, e não podem depender apenas de IDs fornecidos pelo frontend.

## Decisão

Um banco PostgreSQL e schema compartilhado por ambiente. Rede é o tenant; tabelas pertencentes à Rede, inclusive filhas, carregam discriminador obrigatório (`network_id NOT NULL`). Tabelas genuinamente globais possuem classificação e acesso explícitos. Constraints compostas impedem associações entre Redes.

Usar JPA/Hibernate por padrão e SQL explícito quando necessário. Flyway administra migrations SQL; Hibernate valida. Casos de uso delimitam transações, com Read Committed como padrão e estratégia de concorrência orientada à invariante. HikariCP é o pool inicial.

## Alternativas consideradas

| Alternativa | Trade-off |
|---|---|
| Banco por Rede | Aumenta isolamento físico e permite algumas operações individuais, mas amplia provisionamento, conexões, migrations e suporte. |
| Schema por Rede | Separa nomes/objetos, mas mantém recursos físicos compartilhados e aumenta gestão de schemas e migrations. |
| Tenant implícito apenas por cadeia de joins | Reduz repetição em algumas tabelas, mas deixa isolamento e constraints menos explícitos. |
| Apenas filtros de aplicação | Necessários para acesso, porém insuficientes para impedir toda associação inválida nos dados. |

## Consequências

Custo e operação iniciais menores; migrations comuns e transações locais. Em contrapartida, consultas incorretas, consumo excessivo ou falhas de banco podem atingir várias Redes. Backup/restauração do banco não equivalem a recuperação independente de um tenant.

Isolamento de tenant não substitui permissão de Loja/ação. SQL manual e jobs devem cumprir as mesmas regras. Testes precisam demonstrar isolamento e integridade no PostgreSQL real.

## Quando revisar

Reavaliar modelo físico por requisito contratual, operação de recuperação, residência/isolamento de dados ou carga demonstrada. Avaliar RLS como defesa adicional em decisão própria, considerando privilégios e conexões reaproveitadas; não tratar RLS como aprovada por este ADR.

## Referências

[Stack](../../../BACKEND_STACK.md), [classificação de dados](../ARCHITECTURE.md), [pendências](../../governance/OPEN_DECISIONS.md) e [regras IAM](../../product/IAM_BUSINESS_RULES.md).
