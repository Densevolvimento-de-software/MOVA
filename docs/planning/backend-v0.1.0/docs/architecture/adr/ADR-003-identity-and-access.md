# ADR-003 — identidade gerenciada e autorização corrente no MOVA

**Estado da decisão:** aprovada em conversa, SEC01–SEC04.  
**Estado deste registro:** redação retrospectiva em revisão, 15/12/2026.  
**Integração e operação:** não homologadas por este documento.

## Contexto

O MOVA exige login único, memberships independentes por Rede, concessões e bloqueios por escopo, suspensão imediata e autorização que pode mudar durante uma sessão. Papéis do provedor de identidade não representam todas as regras Q1–Q92.

## Decisão

Adotar Amazon Cognito Essentials e Managed Login preferencial, com OIDC/OAuth 2.0, Authorization Code com PKCE e pool por ambiente. Preservar identidade interna estável, ligada ao provedor por `(issuer, sub)`. Registro por convite e MFA conforme risco.

Usar Spring Security para os mecanismos e política de autorização do MOVA centralizada, com enforcement nos pontos de entrada e casos de uso. Combinar RBAC por escopo, permissões explícitas, overrides individuais e atributos/contexto seletivos. Regras de delegação e bloqueios seguem o documento de negócio.

Para navegador, BFF com sessão no servidor, PostgreSQL primeiro e Spring Session JDBC preferencial. Tokens curtos, rotação de refresh, single flight, revogação imediata e verificação corrente de autorização. Topologia e prova operacional permanecem pendentes.

## Alternativas consideradas

| Alternativa | Motivo para não ser o padrão |
|---|---|
| Autenticação integralmente própria | Aumenta responsabilidade por credenciais, MFA, recuperação e proteção de fluxos. |
| Cognito Groups/JWT como única autorização | Não acompanha de forma suficiente permissões e escopos correntes definidos pelo negócio. |
| Tokens duradouros no JavaScript | Não atende a direção BFF/sessão servidor escolhida para o navegador. |
| Redis ou motor externo de políticas imediato | Introduz componentes sem necessidade demonstrada na fundação. |

## Consequências

O provedor reduz parte do trabalho de identidade, mas não resolve autorização de Loja, suspensão de negócio, prova de troca de senha ou migração de dados. Sessões persistidas permitem revogação sem depender de afinidade com uma réplica, com custo de armazenamento e checagem.

Recuperação deve ser iniciada pelo titular. Somente administração global libera suspensões de segurança conforme Q47–Q61. A personalização coletiva dos papéis deve ser detalhada sem presumir que exceções individuais satisfazem toda a necessidade original.

## Quando revisar

Reavaliar provedor ou armazenamento de sessão por requisito concreto, custo, limite operacional ou falha demonstrada de capacidade. Preservar IDs internos e contratos para reduzir acoplamento ao provedor.

## Referências

[Regras IAM](../../product/IAM_BUSINESS_RULES.md), [stack](../../../BACKEND_STACK.md), [pendências de integração](../../governance/OPEN_DECISIONS.md) e [fontes](../../governance/SOURCES.md).
