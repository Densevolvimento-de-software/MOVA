# ADR-005 — contratos explícitos e qualidade com evidências

**Estado da decisão:** aprovada em conversa, T01–T08 e API01–API08.  
**Estado deste registro:** redação retrospectiva em revisão, 15/12/2026.  
**Evidências de execução:** serão produzidas por incremento, não por este ADR.

## Contexto

O frontend legado e o futuro frontend precisam de contratos previsíveis. Regras críticas de tenant, autorização, aprovação e persistência não podem depender de testes superficiais ou da declaração de sucesso de um agente.

## Decisão

Adotar RESTful pragmática com Spring MVC, `/api/v1`, DTOs explícitos, OpenAPI gerado a partir do código com governança e compatibilidade. Springdoc/Swagger UI documentam o contrato; alterações incompatíveis precisam de detecção e plano. Usar RFC 9457 para erros e representação decimal segura para dinheiro.

Aplicar testes de comportamento por risco, com JUnit Jupiter/AssertJ, mocking seletivo, MockMvc e PostgreSQL real via Testcontainers. Verificar migrations, isolamento, concorrência e falhas parciais quando o caso exigir. JaCoCo informa lacunas; PIT é seletivo, sem meta percentual arbitrária inicial.

Gates de CI falham fechados, evidências identificam o commit e a revisão é independente da implementação, com aprovação humana. Merge, deploy, release e apply são decisões distintas.

## Alternativas consideradas

| Alternativa | Motivo para não ser suficiente |
|---|---|
| Documentação manual desacoplada do código | Facilita divergência entre formato prometido e publicado. |
| Código gera contrato sem revisão | Publica acidentalmente alterações de transporte como se fossem decisões aceitas. |
| Mocks para toda persistência | Não comprovam SQL, constraints, migrations ou semântica transacional. |
| Cobertura mínima como único gate | Percentual não mede se regras críticas e falhas reais foram verificadas. |
| Aprovação automática após qualquer pipeline verde | Não substitui análise do escopo, risco e evidência do comportamento. |

## Consequências

Há custo de manter contratos, fixtures, containers de teste e análise das falhas. Esse custo é concentrado nos riscos reais; testes triviais, bases universais e ferramentas sem necessidade não são exigidos. PRs precisam ser incrementos coerentes e respeitar o limite de linhas acordado.

Testes omitidos ou intermitentes não são automaticamente resolvidos por repetição ou quarentena. Documentar o que não foi executado e a garantia ainda não demonstrada.

## Quando revisar

Evoluir a estratégia conforme consumidores, riscos e tempo de feedback. Acrescentar testes de porta real, contratos entre sistemas ou ferramentas de performance quando detectarem riscos que a estratégia atual não cobre de modo adequado.

## Referências

[Guia de engenharia](../../engineering/ENGINEERING_GUIDELINES.md), [stack](../../../BACKEND_STACK.md), [decisões](../../governance/DECISION_REGISTER.md) e [fontes](../../governance/SOURCES.md).
