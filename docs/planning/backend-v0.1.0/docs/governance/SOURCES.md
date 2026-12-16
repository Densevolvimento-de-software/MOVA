# MOVA — fontes, proveniência e precedência

**Edição:** 0.1.0 · **Data:** 15/12/2026.

## 1. Fontes internas consultadas

| ID | Fonte | Uso nesta consolidação | Limitação |
|---|---|---|---|
| INT-01 | Conversa fornecida pelo usuário | Aprovações Core, P01–P08, A01–A08, T01–T08, API01–API08, SEC01–SEC04; prioridades e restrições | Não é inspeção do estado implementado; nem todo detalhe histórico foi acompanhado de artefato executável. |
| INT-02 | mova-grilling-questionario-extraido.md (fonte privada) | Histórico extraído da sessão de 27/11/2026, Q1–Q92, revisões e precedências | É extração de mensagens, não transcrição completa. Várias aprovações estão registradas por sínteses do assistente, não por resposta literal preservada do usuário. |
| INT-03 | Pasted text(4).txt (fonte privada) | Handoff Backend First de 27/11/2026, decisões e consolidação de regras | Estados de versões, Cognito, issues e repositório são históricos; aprovações posteriores da conversa prevalecem. |
| INT-04 | Pedido atual de criação do PRD e documentação | Autoriza criar este novo pacote documental para revisão | Não autoriza alterar código, GitHub, infraestrutura, bancos ou produção. |

### Identificação dos anexos usados

| Fonte | Tamanho dos bytes materializados | SHA-256 |
|---|---:|---|
| INT-02 | 111157 | `32b3c13377fac2fcc8357f05b6798dadcab7f6d1e3f72c9a49f593cf4ddfff24` |
| INT-03 | 19326 | `bc1652d0416fe7d070d011cbc6a3ddf928842654ad3cc7410497c58331e868ee` |

Esses hashes identificam as cópias usadas nesta edição. O pacote não duplica o histórico bruto nem trata caminhos locais mencionados nos anexos como arquivos inspecionados agora.

## 2. Precedência aplicada

1. Instruções e correções explícitas mais recentes do usuário.
2. Decisões aprovadas da conversa e consolidação das regras no handoff, respeitada a ordem temporal.
3. Questionário, distinguindo pergunta/recomendação de conclusão vigente e correções posteriores.
4. Sínteses documentais produzidas nesta tarefa.
5. Fontes externas como evidência técnica, sem autoridade para alterar requisitos do produto.

Uma frase antiga “versões pendentes” não reabre uma aprovação posterior. Uma síntese técnica não pode alterar regra de negócio; divergências foram reconciliadas conforme Q1–Q92 e registradas nos documentos correspondentes.

## 3. Referências externas de documentação e arquitetura

Todas consultadas em 15/12/2026. São referências primárias. A organização escolhida é uma adaptação do MOVA, sem alegação de certificação ou exigência universal.

| ID | Referência | Uso |
|---|---|---|
| EXT-01 | [arc42 — overview](https://arc42.org/overview/) | Organização dos temas da descrição arquitetural; o conteúdo e as decisões do MOVA foram redigidos para este projeto. |
| EXT-02 | [C4 model — diagrams](https://c4model.com/diagrams) | Vistas de contexto/containers e seleção dos níveis úteis; diagramas originais em Mermaid. |
| EXT-03 | [AWS — Architectural decision record process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html) | Contexto, decisão, consequências e histórico dos ADRs. |
| EXT-04 | [Spring Modulith — fundamentals](https://docs.spring.io/spring-modulith/reference/fundamentals.html) | Módulos, API pública e organização convencional de packages. |
| EXT-05 | [Amazon Cognito — token revocation](https://docs.aws.amazon.com/cognito/latest/developerguide/token-revocation.html) | Limitação da verificação offline de JWT para detectar revogação. |
| EXT-06 | [OWASP — Multi Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) | Referência para revisão de contexto, isolamento, jobs, storage e conexões; não escolhe RLS pelo MOVA. |
| EXT-07 | [Amazon Cognito — CSV user import](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-using-import-tool.html) | Recursos de importação dependem de configuração e compatibilidade; caminho específico do legado ainda precisa de prova. |

O conjunto de versões foi verificado em páginas dos próprios mantenedores. URLs e achados estão em [VERSION_VALIDATION.md](VERSION_VALIDATION.md), sem reproduzir release notes integralmente.

## 4. O que não foi verificado

- Código e estrutura atuais dos repositórios MOVA/moto-chefe.
- Estado atual de issues, PRs, milestones, plano GitHub ou visibilidade do repositório.
- Schemas, RLS, usuários, dados, storage e jobs atualmente em produção.
- Configuração ou custo real de contas AWS, Cognito, RDS, ECS ou Terraform.
- Build Java, execução de testes, cobertura, mutations, imagem de container ou deploy.
- Requisitos completos dos domínios futuros de vendas, estoque, fiscal, financeiro, automações, billing e CRM.

Afirmações sobre o legado são relatos do usuário ou registros históricos identificados. Diagramas mostram o destino pretendido; critérios de aceite e matrizes são planejamento de evidência, não resultados operacionais.

## 5. Verificação documental realizada

A revisão desta edição reconciliou regras de acesso, separou decisões aprovadas de propostas, conferiu publicações oficiais das versões principais e inspecionou consistência dos documentos. Os IDs Q1–Q92 foram preservados individualmente no documento de regras, com critérios de aceite derivados.

Antes da entrega, o pacote foi submetido a verificação de presença dos arquivos, links relativos, unicidade/cobertura dos IDs de regras e integridade do arquivo ZIP. Isso verifica a documentação produzida, sem testar o software MOVA.

## 6. Atualização futura

Ao incorporar evidência de repositório, registrar commit/PR e data. Ao incorporar teste, identificar execução e resultado. Ao alterar requisito, manter ID e decisão substituída. Ao usar documento histórico, verificar se houve aprovação posterior. Não apresentar inferências como fatos inspecionados.
