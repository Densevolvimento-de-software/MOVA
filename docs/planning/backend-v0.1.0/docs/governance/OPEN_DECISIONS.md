# MOVA — decisões abertas e validações necessárias

**Versão:** 0.1.0 · **Data:** 15/12/2026 · **Estado:** registro para revisão.

Nem toda pendência bloqueia o bootstrap local. Cada item indica quando precisa ser resolvido. Responsáveis e datas operacionais ainda não foram designados; não são presumidos por este documento.

## 1. Registro

| ID | Ponto aberto | O que já está definido | Evidência ou decisão necessária | Momento de resolução |
|---|---|---|---|---|
| OD-01 | Aprovação da SEC05 | Rede tenant, banco/schema compartilhados e discriminador explícito | Revisar proposta preservando Q1–Q92; definir resolução/contexto e efeitos de falha. `X-Network-Id` é proposta, não escolha já aprovada. | Antes do mecanismo de contexto tenant em produção |
| OD-02 | Configuração de permissões dos papéis existentes | Papéis conhecidos, concessões individuais e delegação limitada | Definir se template de papel é alterável por Rede, Loja ou ambos; efeitos sobre membros existentes/futuros; precedência frente a overrides e denies. | Antes de declarar entregue a personalização de papéis |
| OD-03 | Validação executável e pins não definidos | Versões Core/PG aprovadas e publicação oficial confirmada | Resolver POM efetivo, plugins e runtime; escolher versões de Springdoc/Modulith/ArchUnit/JaCoCo/PIT e outras ferramentas quando usadas; provar compatibilidade. | Por incremento que introduzir cada componente |
| OD-04 | Seleção ativa e concorrência entre abas | Q64–Q66 exigem voltar ao contexto correto; Q77 é exceção da fila | Definir estado/revisão da seleção, sincronização e checagem no servidor; esclarecer alcance entre dispositivos/sessões sem inventar regra. | Antes de operações de escrita multi-escopo |
| OD-05 | Defesa adicional no caminho de persistência | P02, constraints, queries com tenant e autorização corrente | Decidir RLS e/ou proteção ORM, SQL nativo, bypass administrativo e contexto em conexões reaproveitadas; testar omissão/troca de tenant. | Antes de usar dados multi-tenant reais |
| OD-06 | Topologia e protocolo do BFF | BFF/sessões servidor, JDBC preferencial, rotação e revogação | Definir local do BFF, origem/cookies/CSRF, single flight entre réplicas, logout e prova dos limites aprovados. Confirmar números contra o registro SEC03 na revisão documental. | Antes de homologar autenticação web |
| OD-07 | Recuperação e suspensão com provedor | Titular inicia recuperação; só global libera suspensão; senha/tokens não são administrados informalmente | Demonstrar como comprovar troca de senha, invalidar sessões e tratar falha externa sem bypass. Distinguir login recente de credencial trocada. | Antes de homologar suspensão/reativação |
| OD-08 | Catálogo e defaults de papéis | Papéis operacionais e catálogo explícito aprovados em princípio | Mapear ações reais por domínio, escopos e permissões padrão; validar delegação e escopo das nomeações. | Antes de migrar permissões de usuários reais |
| OD-09 | Primeiro fluxo, domínio e sincronização | Strangler, escritor único e reconciliação | Inventário ponta a ponta, seleção por valor/risco, fonte da verdade, dados legados necessários, corte e recuperação. | Antes de pilotos de leitura/escrita |
| OD-10 | Migração de identidade | Cognito escolhido, identidade interna estável e `(issuer, sub)` | Verificar legado, duplicidades, emails, formato de hashes ou jornada de ativação, recursos compatíveis e recuperação; não assumir migração transparente. | Antes de migrar identidades |
| OD-11 | Observabilidade e metas de serviço | Diagnóstico, auditoria e medidas orientam evolução | Definir logs/métricas/traces, ferramentas, alertas, acesso, retenção, baseline e SLOs. Não há números aprovados de p95/p99/disponibilidade. | Básico antes de staging; metas antes de produção/piloto |
| OD-12 | Infraestrutura e autorização operacional | Terraform; ECS/Fargate/RDS e S3 state pretendidos; OIDC e aprovação humana | Contas/região, rede, registry, CPU, TLS/ingress, secrets, versão Terraform/providers, bootstrap, custos e mecanismo de aprovação viável no GitHub. | Antes do primeiro deploy/apply correspondente |
| OD-13 | Recuperação e proteção operacional | Backups e recuperação precisam ser comprovados | RPO/RTO, retenção, restauração, recuperação por Rede, custo total, papéis de incidente e evidência de ensaio. | Antes de produção |
| OD-14 | Contratos públicos exatos | `/api/v1`, OpenAPI, erros RFC 9457, paginação e precisão aprovados | Fixar schemas/nomes conforme decisões originais, sem mudança por conveniência da biblioteca; publicar baseline confiável e versionar diferenças. | Antes de primeiro consumidor de cada contrato |
| OD-15 | Cadastro inicial e demais decisões organizacionais e fiscais | Rede é o tenant; CNPJ não define o tenant. Para cliente com um Grupo e uma Loja, `admin_socio` é a autoridade máxima local. | Definir como cadastrar o cliente e convidar o primeiro `admin_socio` sem `admin_rede` operacional. Detalhar quem pode mover lojas e as relações fiscais ainda não especificadas, sem reabrir a autoridade local decidida. | Antes das funcionalidades correspondentes |
| OD-16 | Escopo exato da primeira PR executável | Bootstrap mínimo e milestones menores | Definir app somente iniciável ou endpoint mínimo, depois autorizar a implementação; não instalar toda a stack. | Antes de iniciar código |
| OD-17 | Governança desta documentação | Criação do pacote autorizada; decisões anteriores preservadas | Revisar redação, responsáveis por produto/operação, local final e sequência de PRs documentais. | Antes de declarar o pacote oficial no repositório |

## 2. Pontos que não precisam ser reabertos para documentar

- A escolha Java/Spring e as versões Core aprovadas.
- Banco compartilhado por ambiente e tenant igual a Rede.
- Monólito modular, projeto Maven único e princípios de simplicidade.
- Frameworks e estratégias já aprovados em P/A/T/API e SEC01–SEC04.
- Frontend legado temporário e novo frontend posterior.
- Continuidade do legado e ausência de Kommo no novo backend.

Uma nova evidência pode justificar reavaliação; a existência de uma pendência operacional não invalida automaticamente essas escolhas.

## 3. Resoluções de consistência já incorporadas à redação

Q15 encerra concessões diretas anteriores à mudança de Grupo. Q64–Q66 não permitem simplesmente persistir com o contexto antigo de uma aba. Q1 mantém autoridade global. Segurança não aguarda pendências operacionais. A fila não cria reserva pessoal de aprovação. Essas correções preservam decisões do negócio, não introduzem escolhas novas.

Para personalização coletiva de papéis, a necessidade foi preservada, mas a semântica precisa ser decidida explicitamente. Para contexto de tenant, a aprovação do banco único não equivale a aprovação do transporte HTTP escolhido.

## 4. Como encerrar uma pendência

Registrar decisão, autor da aprovação, evidência e documentos afetados. Distinguir escolha de produto, experimento técnico e prontidão operacional. Se uma decisão substitui outra, indicar a substituição; se apenas detalha a implementação, não apresentá-la como mudança de requisito.

Até a resolução, um agente pode preparar alternativas dentro de sua autorização, mas não deve selecionar silenciosamente parâmetros de produção, ampliar permissões ou publicar uma versão como homologada.
