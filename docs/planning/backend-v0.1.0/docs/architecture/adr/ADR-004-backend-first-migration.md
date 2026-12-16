# ADR-004 — Backend First e migração incremental

**Estado da decisão:** estratégia aprovada na conversa e no handoff.  
**Estado deste registro:** redação retrospectiva em revisão, 15/12/2026.  
**Cortes de migração:** não definidos ou executados por este documento.

## Contexto

O legado tem clientes ativos e exige manutenção enquanto o backend é modernizado. Uma substituição simultânea de frontend, backend, identidade e dados aumentaria a superfície de regressão e dificultaria identificar e recuperar falhas.

## Decisão

Priorizar o novo backend. Reutilizar temporariamente o frontend legado como consumidor dos fluxos migrados e construir o novo frontend depois da consolidação do backend. Continuar correções e melhorias incrementais do legado, com retirada segura do Kommo em frente controlada. O novo backend não integra Kommo.

Aplicar migração Strangler por fluxo/capacidade, com inventário ponta a ponta, escritor e fonte de verdade explícitos, IDs estáveis, reconciliação e critérios de sucesso/interrupção/recuperação. Separar schema, carga de dados e mudança de comportamento. Não usar dual-write entre Supabase e RDS como estratégia padrão.

## Alternativas consideradas

| Alternativa | Trade-off |
|---|---|
| Reescrita completa e corte único | Amplia escopo de validação e torna recuperação mais arriscada. |
| Congelar o legado até terminar o novo | Deixa necessidades e problemas de clientes sem atendimento adequado. |
| Frontend novo em paralelo desde o início | Soma mudanças de UX e integração antes de estabilizar o backend. |
| Dual-write informal | Cria estados divergentes em falhas parciais e exige reconciliação não resolvida por um retry. |

## Consequências

Haverá coexistência temporária, adaptadores e custo de compatibilidade. É necessário registrar ownership de cada fluxo para evitar comportamento ambíguo. Feature flags ajudam a ativar pilotos, mas não substituem consistência de dados nem prevenção da escrita antiga.

Após novas escritas no RDS, restaurar a versão anterior da aplicação não equivale a voltar os dados ao Supabase. Recuperação precisa ser desenhada por fluxo. O descomissionamento depende de verificar autenticação, storage, jobs, integrações e dependências restantes.

## Quando revisar

Reavaliar sequência dos pilotos conforme valor, risco e inventário. Não reabrir a estratégia apenas porque um fluxo aparentemente simples seria mais rápido de reescrever sem entender suas dependências.

## Referências

[PRD](../../../PRD.md), [roadmap](../../delivery/MIGRATION_ROADMAP.md), [pendências](../../governance/OPEN_DECISIONS.md) e [fontes](../../governance/SOURCES.md).
