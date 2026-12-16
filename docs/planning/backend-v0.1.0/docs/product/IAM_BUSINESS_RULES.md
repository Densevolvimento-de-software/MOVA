# MOVA — Regras de negócio de identidade, acesso e aprovações

| Controle | Valor |
| --- | --- |
| Versão documental | 0.1.0 |
| Data de consolidação | 2026-12-15 |
| Estado da redação | Consolidação para revisão |
| Estado das decisões | Q1–Q92 aprovadas na conversa, com as correções e precedências registradas abaixo |
| Evidência de implementação | Não avaliada; nenhum teste ou comportamento em produção é atestado por este documento |
| Finalidade | Referência de negócio para PRD, desenho técnico, implementação e testes |

## 1. Escopo e autoridade deste documento

Este documento consolida as regras aprovadas para o novo MOVA. Seu conteúdo trata de **quem pode executar uma ação, sobre qual recurso, em qual escopo e em quais condições**. Ele não especifica o mecanismo técnico de autenticação, a estrutura definitiva das tabelas ou os endpoints.

A redação documental é nova e está em revisão. Isso não reabre as decisões de negócio já aprovadas nem significa que estejam implementadas. Uma correção editorial não pode alterar a regra; uma alteração de comportamento exige decisão explícita e atualização da rastreabilidade.

### 1.1 Fontes e precedência

As fontes consultadas são:

1. **Conversa do projeto**, incluindo aprovações posteriores dos blocos de persistência, arquitetura, testes, API e SEC01–SEC04, além do pedido de documentação.
2. **Handoff de 27/11/2026**, fornecido no arquivo `Pasted text(4).txt`, especialmente a seção “Regras de autorização aprovadas — Q1–Q92”.
3. **Extração da entrevista de 27/11/2026**, arquivo `mova-grilling-questionario-extraido.md`, com perguntas, recomendações, correções e registros de aprovação.

A extração não é uma transcrição integral de todas as respostas do usuário. Contém sugestões que foram corrigidas e mensagens do assistente registrando aprovações. Por isso, **uma pergunta ou recomendação antiga não prevalece sobre a correção posterior e o handoff consolidado**. Cada linha do catálogo abaixo identifica sua questão de origem; o handoff e as aprovações posteriores complementam a interpretação vigente.

O registro geral das fontes fica em [SOURCES.md](../governance/SOURCES.md). A navegação do pacote fica em [README.md](../../README.md).

### 1.2 Ordem de leitura

Leia primeiro o vocabulário e as precedências; depois, o grupo de regras afetado pela funcionalidade. Os cenários de aceite são exemplos derivados das regras, não um substituto do catálogo completo. Os pontos em aberto não concedem autorização para escolher arbitrariamente um comportamento.

## 2. Vocabulário e fronteiras

| Termo | Significado de negócio |
| --- | --- |
| MOVA SaaS | Plataforma que atende as Redes e possui administração global |
| Rede | Tenant: fronteira de pertencimento e isolamento dos dados de negócio |
| Grupo | Agrupamento de Lojas dentro de uma Rede e possível escopo de autorização; não é outro tenant |
| Loja | Unidade de operação dentro da hierarquia da Rede; possível escopo de autorização |
| Pessoa / identidade | Pessoa com login único, independentemente da quantidade de Redes em que esteja autorizada |
| Membership | Vínculo da pessoa com uma Rede; mantém seus acessos e papéis naquele contexto |
| Papel | Conjunto de capacidades associado a um escopo; o nome do papel não substitui a verificação da permissão efetiva |
| Permissão | Autorização para determinada ação sobre o recurso e escopo aplicáveis |
| Concessão | Atribuição válida de uma capacidade a alguém ou a um escopo |
| Bloqueio explícito | Negação deliberada de uma capacidade; é diferente de não ter recebido uma concessão |
| Suspensão de segurança | Restrição preventiva de acesso por incidente, distinta da retirada administrativa comum de papel ou permissão |
| Pendência persistida | Operação que a API registrou como pendente; não é uma tela aberta ou um formulário ainda não enviado |
| Aprovador | Pessoa atualmente autorizada a decidir determinado pedido; não é um cargo obrigatório separado |
| Rede / Loja ativa | Contexto selecionado para operar; sua consistência com a ação deve ser validada nos casos definidos neste documento |

“Organização” foi usado na entrevista como sinônimo de Rede. Não se deve introduzir um nível adicional por causa desse termo. A hierarquia é **MOVA SaaS → Rede → Grupo → Loja**. CNPJ e organização fiscal não definem, por si sós, a fronteira do tenant.

**Regra aprovada para um cliente com um Grupo e uma Loja:** o `admin_socio` é a autoridade máxima local e administra usuários e permissões dessa Loja. Isso não lhe atribui autoridade global, não altera os escopos de outras Redes e não exige um `admin_rede` para a administração local.

## 3. Precedências obrigatórias

1. A autoridade é avaliada para a ação e para o escopo efetivo. Ter um papel em uma Loja não concede automaticamente o mesmo poder em outra.
2. Bloqueio explícito do `admin_rede` prevalece sobre concessão local do `admin_socio`. Ausência de concessão não equivale a esse bloqueio.
3. A concessão de capacidade exige autoridade atual para delegá-la. Uma nomeação não permite recuperar indiretamente uma capacidade retirada pelo superior.
4. A proteção de pendências considera os caminhos autorizados de conclusão ou cancelamento. Não cria uma reserva pessoal ao usuário que abriu uma tela e não exige um cargo chamado “aprovador”.
5. A suspensão preventiva de segurança é imediata e **não pode ser impedida por pendências operacionais**. Essa exceção prevalece sobre as proteções de mudanças administrativas comuns.
6. Mudar a Loja de Grupo encerra tanto as concessões herdadas do Grupo anterior quanto as concessões diretas anteriores à Loja. O bloqueio direto à Loja permanece; o bloqueio do Grupo anterior não a acompanha.
7. Uma escrita iniciada em uma Rede/Loja não é confirmada sob outro contexto ativo, ainda que a pessoa tenha acesso aos dois. A fila de aprovações multi-loja tem a exceção específica de Q77; ela continua limitada à mesma Rede.
8. O `admin_geral` tem autoridade global. A API identifica o alvo da operação; um filtro de Loja na interface não reduz sua autoridade. Isso não autoriza misturar Redes em relatórios comuns, contrariando Q71.
9. A primeira decisão válida persistida encerra o pedido. Autorização, estado e dados sujeitos à aprovação devem ser válidos quando a decisão é registrada.

## 4. Catálogo completo Q1–Q92

Os IDs `IAM-Q01` a `IAM-Q92` são referências estáveis para requisitos, issues, PRs e testes. Os critérios descrevem resultados observáveis esperados. Eles **não representam testes executados**.

### 4.1 Autoridade, acesso e escopos — Q1–Q18

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q01 | `admin_geral` administra globalmente o SaaS, inclusive Redes, Lojas, usuários, dados pessoais e operações. A Loja ativa pode filtrar uma tela, sem reduzir essa autoridade. O alvo da operação deve ser identificado. | Uma ação global identifica Rede e registro afetado; não é recusada apenas porque a tela estava filtrada por outra Loja. | Q1, correção posterior à recomendação inicial |
| IAM-Q02 | Somente a administração do SaaS pode conceder `admin_geral`. A concessão deve ser auditada. | Um administrador restrito à Rede/Loja não consegue atribuir autoridade global; uma concessão válida deixa registro auditável. | Q2 |
| IAM-Q03 | Somente `admin_geral` concede a uma pessoa de uma Rede acesso a outra Rede. O administrador da Rede de destino não assume essa autoridade por administrar o destino. | Um `admin_rede` não cria sozinho acesso entre Redes; a concessão global delimita o acesso autorizado. | Q3, esclarecimentos de “organização” e correção da alternativa inicial |
| IAM-Q04 | `admin_rede` define quais Lojas da própria Rede uma pessoa pode acessar e quais ações pode realizar em cada uma, inclusive entre Grupos da mesma Rede. | Conceder consulta em outra Loja não concede venda ou aprovação automaticamente; acessos às demais Lojas não são alterados. | Q4, correção explícita do usuário |
| IAM-Q05 | `admin_socio` pode acrescentar ações na própria Loja a quem já tem acesso, respeitando sua capacidade de delegar e os bloqueios superiores. | Um usuário já vinculado recebe uma ação permitida localmente; um bloqueio explícito de Rede não é contornado. | Q5, Q9, Q19–Q20 |
| IAM-Q06 | O primeiro acesso de alguém a outra Loja da mesma Rede cabe ao `admin_rede`, mesmo se ambas forem do mesmo Grupo. `admin_socio` não faz esse primeiro ingresso por conta própria. | A concessão inicial por administrador local é recusada; após a concessão válida da Rede, ações locais podem ser ajustadas. | Q6 |
| IAM-Q07 | `admin_socio` pode encerrar o acesso de uma pessoa à Loja que administra, sem encerrar seus acessos independentes às demais Lojas. A proteção de pendências continua aplicável. | Retirada válida afeta somente a Loja alvo; acessos independentes permanecem. | Q7, Q32–Q42 |
| IAM-Q08 | O retorno à Loja após o encerramento de acesso exige nova concessão do `admin_rede`, com novas ações definidas. O acesso e suas permissões antigas não são restaurados automaticamente. | Reingresso não reativa concessões antigas por simples mudança de estado; exige concessão válida atual. | Q8 |
| IAM-Q09 | Bloqueio explícito de ação pelo `admin_rede` prevalece sobre concessão do `admin_socio`. Só `admin_rede` ou `admin_geral` pode remover esse bloqueio. | Uma concessão local não habilita a ação negada; o teste distingue ausência de concessão de negação explícita. | Q9 |
| IAM-Q10 | Um bloqueio limitado a uma Loja não remove a mesma capacidade em outra Loja onde exista autorização válida. | Bloquear venda na Loja B não impede venda já autorizada na Loja A. | Q10 |
| IAM-Q11 | `admin_rede` pode aplicar um bloqueio de ação para toda a sua Rede. Nenhum `admin_socio` da Rede pode liberar a ação enquanto esse bloqueio vigorar. | A ação é negada em todas as Lojas alcançadas, inclusive quando houver concessão local. | Q11 |
| IAM-Q12 | Um bloqueio pode abranger um Grupo, preservando as capacidades válidas em outros Grupos da Rede. | Negação no Grupo A não se propaga ao Grupo B sem outra regra aplicável. | Q12 |
| IAM-Q13 | A concessão ao Grupo abrange as Lojas que passarem a integrá-lo, respeitando bloqueios explícitos. Concessões a Lojas selecionadas individualmente não têm esse alcance futuro. | Uma Loja nova herda a permissão do Grupo; uma concessão a uma lista fixa de Lojas não se amplia sozinha. | Q13 |
| IAM-Q14 | Quando uma Loja muda de Grupo, cessam nela as permissões herdadas do Grupo de origem. | Quem só possuía acesso por herança do Grupo antigo perde esse caminho na Loja movida. | Q14 |
| IAM-Q15 | A mudança de Grupo também encerra a autorização direta anterior à Loja. Se ainda necessária, ela exige nova concessão válida. | Uma permissão direta anterior não permanece ativa apenas porque continua apontando para o mesmo ID de Loja. | Q15 |
| IAM-Q16 | As permissões do Grupo de destino passam a abranger a Loja movida. A capacidade resultante pode ser menor ou diferente da anterior. | Uma pessoa que só pode consultar no destino não preserva uma antiga concessão direta de vender. | Q16, Q13, Q15 |
| IAM-Q17 | Um bloqueio aplicado diretamente à Loja permanece quando ela muda de Grupo. | A concessão do Grupo de destino não supera a negação específica que acompanha a Loja. | Q17 |
| IAM-Q18 | Um bloqueio do Grupo de origem deixa de abranger a Loja que saiu dele. Outros bloqueios aplicáveis continuam vigentes. | A pessoa pode usar uma concessão do destino se a única negação era do Grupo antigo; uma negação direta continua impedindo. | Q18, Q17 |

### 4.2 Delegação e administração de papéis — Q19–Q31

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q19 | `admin_socio` tem por padrão todas as permissões e acessos da Loja pela qual responde, inclusive delegar ações a pessoas que já têm acesso. Restrições válidas do `admin_rede` continuam aplicáveis. | A capacidade local padrão existe sem criar uma delegação separada especulativa; restrições superiores reduzem a capacidade efetiva. | Q19, correção da recomendação inicial |
| IAM-Q20 | Se perder a capacidade de executar uma ação na Loja, `admin_socio` também perde a capacidade de concedê-la a terceiros ali. | Após a retirada válida, nova tentativa de delegar a ação é recusada. | Q20 |
| IAM-Q21 | Concessões válidas já feitas a terceiros permanecem quando o concedente perde sua própria capacidade. Retirar a capacidade do concedente não revoga automaticamente as concessões independentes dos destinatários. | Um destinatário continua autorizado; apenas novas concessões pelo antigo delegador são impedidas. | Q21 |
| IAM-Q22 | `admin_socio` pode nomear outro `admin_socio` entre pessoas que já têm acesso à Loja sob sua responsabilidade. | A nomeação local é permitida para membro existente e não concede acesso a outra Loja. | Q22, correção da recomendação inicial |
| IAM-Q23 | A nomeação transmite somente o que o concedente pode delegar. O destinatário mantém concessões independentes válidas; a nomeação não restaura permissões retiradas nem contorna bloqueios superiores. | Nomear um novo administrador não habilita, por esse ato, uma ação que o nomeante não podia conceder. | Q23, Q9, Q20 |
| IAM-Q24 | Se o nomeante recuperar uma capacidade depois, isso não a transfere automaticamente ao administrador anteriormente nomeado. | O destinatário só recebe a capacidade ausente por nova concessão válida. | Q24 |
| IAM-Q25 | Um `admin_socio` com autoridade atual para administrar papéis pode retirar o papel de outro na mesma Loja. Concessões independentes válidas do destinatário permanecem, sujeitas às demais regras. | A retirada remove capacidades originadas no papel retirado, preserva as independentes e respeita a proteção de pendências. | Q25, Q32–Q42 |
| IAM-Q26 | Quem nomeou um `admin_socio` não cria hierarquia entre os administradores locais. Um par pode retirar o papel do outro, inclusive se este tiver sido nomeado pelo `admin_rede`, respeitando sua autoridade atual. | A origem da nomeação, isoladamente, não impede uma retirada local autorizada. | Q26, correção da recomendação inicial |
| IAM-Q27 | Uma Loja pode ficar temporariamente sem `admin_socio`; o `admin_rede` mantém sua autoridade e pode nomear um responsável. | A ausência de administrador local não exige criar um substituto fictício nem remove a autoridade da Rede. | Q27 |
| IAM-Q28 | A pessoa pode ter papéis diferentes em Lojas distintas. A autoridade local não se propaga entre elas. | Ser `admin_socio` na Loja A e vendedor na B não permite administrar usuários na B sem autorização correspondente. | Q28 |
| IAM-Q29 | `admin_rede` pode nomear outro `admin_rede` da mesma Rede. Se a pessoa ainda depende de primeiro acesso entre Redes, Q3 continua aplicável. | A nomeação interna não é indevidamente exclusiva do administrador global e não contorna a regra de ingresso entre Redes. | Q29, Q3 |
| IAM-Q30 | Administradores da mesma Rede podem retirar o papel um do outro, conforme sua autoridade vigente. O nomeante não estabelece hierarquia entre pares. | Uma nomeação original por `admin_geral` não torna o papel imune à retirada autorizada por um par da Rede. | Q30 |
| IAM-Q31 | Uma Rede pode ficar temporariamente sem `admin_rede`, permanecendo sob autoridade de `admin_geral`. | A última retirada não exige um administrador de Rede fictício; as proteções de pendências são avaliadas normalmente. | Q31, Q32–Q42 |

### 4.3 Pendências e alterações administrativas — Q32–Q42

Esta seção usa a formulação consolidada no handoff: uma mudança administrativa é bloqueada quando elimina **todos os caminhos autorizados** para concluir ou cancelar uma pendência persistida. As primeiras formulações centradas exclusivamente no iniciador foram refinadas pela possibilidade de resolução por terceiros e pelas Q87–Q92. A suspensão de segurança tem precedência própria e não recebe esse bloqueio.

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q32 | Retirar papel não pode deixar uma operação persistida pendente sem caminho autorizado de conclusão ou cancelamento. Isso vale também para solicitações administrativas do `admin_geral`. | A alteração é recusada antes de produzir perda sem caminho de resolução; a existência de outro caminho efetivamente autorizado é considerada. | Q32 corrigida; handoff “Pendências e operações críticas”; Q34 e Q87–Q92 |
| IAM-Q33 | A pendência passa a existir quando a API a registra. Abrir, editar ou fechar um formulário ainda não persistido não cria esse bloqueio administrativo. | Uma tela aberta não impede retirar uma permissão; uma pendência persistida é avaliada pelo seu estado real. | Q33 |
| IAM-Q34 | Outra pessoa autorizada pode concluir ou cancelar a pendência conforme o estado e as regras da operação. A auditoria distingue iniciador e executor. | Um cancelamento válido por terceiro registra ambos os atores e não atribui a ação ao iniciador ausente. | Q34; handoff |
| IAM-Q35 | Uma pendência em outra Loja não bloqueia a retirada de um papel que não é necessário para resolvê-la. | Retirar administração na Loja A não é bloqueado por uma venda da Loja B cuja resolução independe daquele papel. | Q35 |
| IAM-Q36 | A proteção também se aplica à retirada de uma permissão isolada, não somente a papéis inteiros. | Não é possível contornar Q32 mantendo o nome do papel e removendo a última capacidade que viabiliza a resolução. | Q36; handoff |
| IAM-Q37 | Pode-se retirar apenas a capacidade de concluir se ainda existir capacidade válida de cancelar a operação pendente. | Uma retirada permitida preserva o caminho de cancelamento e não exige conservar todas as capacidades anteriores. | Q37 |
| IAM-Q38 | Uma mudança no Grupo que eliminaria todos os caminhos de resolução deve ser bloqueada integralmente. Não pode ser aplicada parcialmente às demais Lojas do Grupo. | Ou a alteração administrativa inteira é válida, ou nenhuma permissão alvo é alterada. | Q38; handoff |
| IAM-Q39 | Resolver a pendência não reaplica automaticamente a mudança recusada. O administrador deve solicitá-la novamente. A primeira recusa informa motivo, impacto, ausência de alteração e como tentar novamente. | Após resolver a operação, as permissões permanecem iguais até nova solicitação; a recusa inicial já explica o próximo passo. | Q39 e ampliação da regra a qualquer pendência |
| IAM-Q40 | Havendo várias pendências bloqueadoras, a primeira tentativa informa sua quantidade e identifica as que o solicitante pode consultar. | A mensagem apresenta os bloqueios conhecidos sem exigir uma sequência de tentativas para revelar cada um. | Q40 |
| IAM-Q41 | O total informado conta somente pendências que efetivamente impedem aquela mudança. | Cinco pendências existentes, das quais apenas duas bloqueiam, produzem contagem de duas. | Q41 |
| IAM-Q42 | Uma pendência não consultável é comunicada sem seus dados protegidos e com orientação sobre a quem recorrer. | A pessoa entende que existe um impedimento e o encaminhamento, sem receber os detalhes da operação fora do seu acesso. | Q42 |

### 4.4 Suspensão de segurança e recuperação — Q43–Q61

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q43 | `admin_geral` pode suspender imediatamente o acesso global por suspeita fundamentada de uso indevido, preservando papéis e pendências. Pendências operacionais não impedem a contenção. | Uma suspensão válida é aplicada mesmo com operação pendente; os registros permanecem para tratamento posterior. | Q43 e correção explícita posterior sobre segurança |
| IAM-Q44 | `admin_rede` pode suspender o acesso somente à Rede sob sua administração. Os vínculos autorizados às demais Redes permanecem, sujeitos à recuperação de sessão de Q50–Q52. | O bloqueio de escopo não se transforma em suspensão global; todas as sessões são encerradas pela regra posterior de segurança. | Q44, Q50–Q52 |
| IAM-Q45 | `admin_socio`, conservando a capacidade correspondente, pode suspender uma vendedora ou vendedor somente na Loja que administra. Não pode suspender um `admin_rede`, nem mesmo localmente. | A suspensão de vendedor na Loja é possível; a mesma tentativa contra administrador de Rede é recusada. Outros alvos não são presumidos como autorizados. | Q45, reformulação explícita do alvo |
| IAM-Q46 | A suspensão preventiva exige motivo verificável registrado. Um sinal isolado, como IP novo, é alerta e não basta, por si só, como motivo de suspensão. | A decisão possui motivo ligado ao evento contestado; um IP novo isolado não dispara suspensão automática por esta regra. | Q46 |
| IAM-Q47 | Somente `admin_geral` pode encerrar uma suspensão de segurança aplicada à Rede. | O administrador da Rede ou da Loja não consegue liberá-la por conta própria. | Q47, correção da recomendação inicial |
| IAM-Q48 | A exclusividade de reativação pelo `admin_geral` vale para suspensões de Loja, Rede e globais. | Nenhum administrador local libera uma suspensão apenas porque ele mesmo a aplicou. | Q48 |
| IAM-Q49 | Um pedido da própria pessoa por canal flexível, como WhatsApp, pode bastar para o `admin_geral` encerrar a suspensão. O pedido não substitui recuperação da credencial nem autoriza mudar dados de recuperação. | A liberação continua sendo ato do administrador global; a mensagem não gera senha, troca de e-mail ou restauração de sessões antigas. | Q49 ajustada, Q50 e Q61 |
| IAM-Q50 | A suspensão de segurança encerra todas as sessões e exige troca de senha e novo login para retomar acesso permitido. Sessões anteriores não são reativadas pela liberação do escopo. | Uma sessão anterior permanece inválida depois da liberação; uma retomada exige cumprir as etapas do incidente. | Q50 corrigida, Q52–Q55 |
| IAM-Q51 | O encerramento de todas as sessões e a exigência de troca de senha também se aplicam à suspensão limitada a uma Loja. O bloqueio local permanece até liberação pelo `admin_geral`. | Uma suspensão local invalida sessões usadas em outras Lojas; autenticar novamente não remove o bloqueio da Loja suspensa. | Q51, correção da recomendação inicial |
| IAM-Q52 | Após trocar a senha e realizar novo login, a pessoa pode operar nos escopos não suspensos, mesmo que uma suspensão local continue ativa. | A Loja autorizada e não suspensa volta a ser acessível; a Loja suspensa continua bloqueada. | Q52 |
| IAM-Q53 | Encerrar posteriormente a suspensão de outro escopo do mesmo incidente não exige segunda troca de senha quando a primeira troca e o novo login já cumpriram a exigência. | A liberação de Loja não reinicia automaticamente o procedimento de senha já cumprido para o incidente. | Q53 |
| IAM-Q54 | Suspensões sobrepostas são independentes e precisam de liberações próprias. Encerrar uma suspensão de Rede não encerra a suspensão específica de Loja. | Após liberar a Rede, a Loja com bloqueio próprio permanece inacessível; outras Lojas autorizadas voltam a ser acessíveis. | Q54 |
| IAM-Q55 | Ampliar o escopo da suspensão pelo mesmo incidente encerra novamente todas as sessões. Outra troca de senha só é exigida se houver indício de comprometimento da credencial nova. | A ampliação exige novo login; não impõe outra troca de senha sem o motivo específico previsto. | Q55 |
| IAM-Q56 | Uma suspensão notifica `admin_geral` dentro do MOVA, identificando autor, escopo e motivo. | O aviso permite identificar o incidente e quem aplicou a restrição, sem depender de conversa externa para conhecer sua existência. | Q56 |
| IAM-Q57 | A pessoa deve saber qual escopo segue suspenso e como contatar a administração do MOVA para pedir reativação. | A mensagem distingue suspensão local de falha de senha e indica o encaminhamento adequado. | Q57 |
| IAM-Q58 | A própria pessoa define sua nova senha pelo provedor de identidade. O administrador de Loja não escolhe a senha dela. | A operação administrativa não aceita definição de senha de terceiro como parte do gerenciamento de acesso. | Q58 |
| IAM-Q59 | Mesmo a pedido da pessoa, `admin_socio` não inicia sua recuperação de senha. Pode orientá-la a usar o fluxo de recuperação. | O administrador não dispara a recuperação em nome da titular nem recebe o material de recuperação. | Q59, correção da recomendação inicial |
| IAM-Q60 | Só a titular inicia a recuperação da própria senha pelo provedor. A restrição também vale para `admin_rede` e `admin_geral`. | A liberação de uma suspensão é independente da recuperação e não habilita administradores a iniciá-la por terceiros. | Q60 |
| IAM-Q61 | Uma mensagem informal não autoriza trocar o e-mail de recuperação. A perda de acesso ao e-mail deve seguir um procedimento de recuperação de identidade compatível com o provedor e validado para o produto. | Um pedido por WhatsApp não muda o destino da recuperação; a ausência de procedimento validado não autoriza inventar um atalho administrativo. | Q61; escolha posterior de identidade não prova a existência do procedimento |

### 4.5 Identidade, contexto ativo, consultas e exportações — Q62–Q71

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q62 | Uma pessoa usa um login único com memberships, papéis e permissões independentes por Rede. | Conceder uma capacidade na Rede A não cria a mesma capacidade na B nem exige duplicar a identidade da pessoa. | Q62 |
| IAM-Q63 | A pessoa seleciona a Rede ativa e a API verifica sua autorização naquela Rede a cada operação. A autoridade global de Q1 continua preservada. | A operação identifica sua Rede alvo e não reutiliza silenciosamente permissões de outro vínculo. | Q63, Q1 |
| IAM-Q64 | Se uma operação foi iniciada na Rede A e a pessoa mudou para a Rede B, a confirmação na aba antiga é bloqueada até o retorno à Rede A. O recurso não muda de Rede. | Mesmo com acesso às duas Redes, confirmar a operação antiga sob o novo contexto é recusado e informa a Rede correta. | Q64 |
| IAM-Q65 | A mesma regra vale para a Loja: uma venda iniciada na Loja A exige retorno a ela para confirmação, mesmo que a pessoa possa vender na Loja B ativa. | A autorização nas duas Lojas não basta para confirmar a venda da aba antiga sob contexto divergente. | Q65 |
| IAM-Q66 | Antes de uma escrita, a API verifica se a Loja ativa corresponde à Loja responsável por aquela etapa. Numa transferência, a saída pertence à origem e o recebimento ao destino. Q77 é exceção específica. | Cada etapa usa seu escopo correto; a aplicação não realoca estoque ou operação para a Loja selecionada depois. | Q66, Q77 |
| IAM-Q67 | Uma consulta ou relatório pode abranger várias Lojas autorizadas da mesma Rede sem alterar a Loja ativa. Os resultados devem identificar a Loja correspondente. | O relatório conjunto preserva o contexto ativo e a atribuição dos dados por Loja. | Q67 |
| IAM-Q68 | Se alguma Loja selecionada perder autorização antes da consulta, toda a consulta solicitada é recusada. Não se retorna silenciosamente um subconjunto. | A pessoa precisa refazer a seleção autorizada e não confunde um resultado parcial com o total originalmente pedido. | Q68 |
| IAM-Q69 | As permissões são revalidadas no download. Perder acesso a uma Loja incluída bloqueia o arquivo inteiro, mesmo que ele já tenha sido gerado. | Um arquivo pronto não permanece disponível ao usuário que perdeu acesso a parte do seu conteúdo. | Q69 |
| IAM-Q70 | Consultar e exportar são capacidades distintas. A exportação exige ambas em cada Loja incluída. | Quem só consulta não exporta; uma exportação multi-loja falha se faltar uma das duas capacidades em qualquer Loja selecionada. | Q70 |
| IAM-Q71 | Cada relatório pertence a uma única Rede. Ter memberships em várias Redes não autoriza reuni-las em um único relatório. | Uma solicitação com Lojas de Redes diferentes não produz um relatório combinado. | Q71 |

O transporte do contexto — por exemplo, header, caminho ou sessão — ainda deve ser conciliado na decisão técnica de multi-tenancy. Um ID enviado pelo navegador não prova autorização. Qualquer mecanismo escolhido deve cumprir Q64–Q66, inclusive a mudança de contexto enquanto outra aba está aberta; apenas guardar contextos independentes nas abas não satisfaz, por si só, essa regra.

### 4.6 Revisão, decisões e concorrência — Q72–Q86

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q72 | Mudar o valor de uma venda já aprovada exige nova aprovação antes da conclusão. | A aprovação anterior não autoriza concluir a venda com o novo valor. | Q72 |
| IAM-Q73 | Uma pessoa com permissão de editar e aprovar pode aprovar sua própria alteração na Loja autorizada. Não foi aprovada separação obrigatória entre editor e aprovador. | A aprovação própria é permitida quando as duas capacidades e as demais condições são válidas. | Q73, correção da recomendação inicial |
| IAM-Q74 | Salvar uma alteração de valor não aprova a venda. A aprovação é uma ação explícita separada, com registro distinto. | Salvar deixa a necessidade de aprovação pendente; o histórico distingue edição de decisão. | Q74 |
| IAM-Q75 | Se o valor mudar entre a revisão e a tentativa de aprovação, a decisão antiga é recusada. A pessoa deve revisar o valor atual e confirmar novamente. | A tentativa baseada em dados anteriores não aprova o valor novo silenciosamente. | Q75 |
| IAM-Q76 | A permissão de aprovação permite acessar a fila e os dados necessários à decisão, sem conceder consulta ao histórico completo de vendas. | O aprovador recebe o contexto de decisão autorizado; consultar todo o histórico exige sua própria permissão. | Q76 |
| IAM-Q77 | A fila pode reunir pedidos de várias Lojas da mesma Rede e permitir decisão diretamente, sem trocar a Loja ativa. A API verifica a permissão na Loja de cada pedido. | A decisão na Loja B pela fila é possível com Loja A ativa, dentro da mesma Rede e com autorização válida em B. A exceção não altera a confirmação de venda em Q65. | Q77, correção explícita de Q66 para a fila |
| IAM-Q78 | A aprovação pela fila é individual. Cada decisão identifica venda, Loja e valor. | Uma ação não aprova um lote de pedidos por consequência implícita. | Q78 |
| IAM-Q79 | A fila mostra apenas os pedidos sobre os quais a pessoa pode decidir. A consulta de outras vendas segue permissões independentes. | Ter consulta na Loja B sem aprovação não coloca seus pedidos na fila de decisão do usuário. | Q79 |
| IAM-Q80 | A capacidade de decidir permite aprovar ou recusar. A recusa encerra aquele pedido; a venda continua editável por quem tiver essa capacidade. | Recusar não equivale a manter o mesmo pedido pendente nem concede automaticamente a capacidade de editar. | Q80 |
| IAM-Q81 | A recusa exige justificativa registrada e visível no pedido para quem pode acessá-lo. | Uma recusa sem motivo é rejeitada; o motivo pode orientar a correção autorizada. | Q81 |
| IAM-Q82 | Depois da recusa, salvar uma correção não reenvia a venda. A ação explícita “Enviar para nova aprovação” cria outro pedido, preservando recusa e motivo anteriores. | Salvar mantém o pedido anterior encerrado; reenviar cria uma nova rodada rastreável. | Q82; handoff |
| IAM-Q83 | Outra pessoa autorizada pode decidir o pedido reenviado, consultando a recusa anterior. A decisão não fica presa ao aprovador que recusou. | Um aprovador diferente pode decidir a nova rodada dentro do seu escopo. | Q83 |
| IAM-Q84 | Cada pedido aceita uma única decisão: vence a primeira decisão válida registrada pelo backend. Tentativas posteriores não sobrescrevem o resultado. | Duas tentativas concorrentes produzem uma única decisão persistida e a segunda recebe o estado já decidido, respeitado seu acesso atual. | Q84 |
| IAM-Q85 | A permissão é revalidada ao registrar a decisão. Ter aberto o pedido enquanto autorizado não preserva o direito após uma revogação efetiva. | Uma decisão posterior à retirada da capacidade é recusada e não encerra o pedido. | Q85 |
| IAM-Q86 | Abrir ou ler o pedido não o reserva nem cria pendência pessoal para quem o visualizou. | Outro autorizado pode decidir; a simples leitura não bloqueia a retirada de capacidade de quem abriu a tela. | Q86 |

### 4.7 Continuidade da fila e administrador global — Q87–Q92

| ID | Regra vigente | Critério verificável | Origem |
| --- | --- | --- | --- |
| IAM-Q87 | Uma retirada que deixaria pedido pendente sem ninguém autorizado a resolvê-lo é bloqueada. A análise considera todas as pessoas efetivamente autorizadas, incluindo administração de Rede e global quando aplicável. | Retirar a capacidade de um usuário não é bloqueado se outro autorizado pode decidir; é bloqueado quando eliminaria todo caminho válido. | Q87 e correção da premissa em Q88–Q89 |
| IAM-Q88 | Com a fila vazia, a proteção de pedidos pendentes não impede retirar uma capacidade. Não se exige preencher um cargo de aprovador nem se anuncia ausência de aprovador ignorando quem já tem autoridade. | A retirada não é recusada por inexistir um cargo dedicado; o resultado não afirma que a Loja ficou sem decisor se um administrador ainda pode decidir. | Q88, corrigida em Q89 |
| IAM-Q89 | Se apenas `admin_geral` puder decidir, o envio é permitido e o pedido fica pendente na fila da Loja. Não se bloqueia o envio por faltar um aprovador local. | Um pedido válido pode aguardar o administrador global; a Loja não precisa criar um papel específico para recebê-lo. | Q89 reformulada e aprovada |
| IAM-Q90 | Quando apenas `admin_geral` puder decidir um pedido, ele deve receber aviso no MOVA identificando Rede, Loja e pedido. | O aviso permite localizar a operação que exige sua decisão. | Q90 |
| IAM-Q91 | O mesmo aviso ocorre se o pedido já estiver pendente e uma alteração de permissões deixar apenas `admin_geral` autorizado. O iniciador não precisa reenviar. | O pedido permanece na mesma rodada pendente e gera o aviso após a mudança relevante. | Q91 |
| IAM-Q92 | Uma pessoa que adquirir a capacidade necessária pode decidir um pedido já pendente. O aviso ao administrador global não lhe reserva o pedido; continua valendo a primeira decisão registrada. | O novo autorizado decide sem recriar o pedido, e uma decisão concorrente continua sujeita a Q84. | Q92 |

## 5. Cenários críticos de aceite derivados

Estes cenários orientam a elaboração de testes de comportamento, integração e concorrência. Não são evidência de execução, nem estabelecem os endpoints ou nomes definitivos de permissões.

| Cenário | Preparação e ação | Resultado esperado | Rastreabilidade |
| --- | --- | --- | --- |
| IAM-AC01 — Ampliação local com limite superior | A Rede concede consulta em uma Loja. O administrador local tenta conceder venda; repetir com venda explicitamente bloqueada pela Rede. | Sem bloqueio, a concessão válida pode ocorrer. Com bloqueio, não habilita venda. | IAM-Q04–IAM-Q06, IAM-Q09 |
| IAM-AC02 — Mudança de Grupo | Loja com concessão direta de venda, herança de consulta e bloqueio direto de aprovação muda de Grupo; o destino concede consulta e aprovação. | Concessões antigas direta e herdada terminam; consulta do destino vale; aprovação continua bloqueada pelo bloqueio direto. | IAM-Q13–IAM-Q18 |
| IAM-AC03 — Nomeação sem elevação indireta | Administrador local perde uma ação, depois nomeia outro administrador; mais tarde recupera a ação. | A nomeação não transmite a ação perdida; a recuperação não a transmite automaticamente depois. Concessões independentes válidas são preservadas. | IAM-Q20–IAM-Q24 |
| IAM-AC04 — Pendência e mudança atômica | Uma mudança de Grupo removeria todos os caminhos autorizados para resolver uma operação persistida em uma de suas Lojas. | Toda a mudança é recusada, sem aplicação parcial. Resolver a operação não reaplica a mudança; é necessário novo pedido. | IAM-Q32–IAM-Q39 |
| IAM-AC05 — Explicação sem exposição | Há cinco pendências; duas bloqueiam a mudança e só uma é consultável pelo administrador solicitante. | A primeira recusa informa duas pendências bloqueadoras, detalha só a consultável e orienta encaminhamento da outra. | IAM-Q39–IAM-Q42 |
| IAM-AC06 — Suspensão prevalece sobre pendência | Vendedor possui pendência persistida na Loja. Administrador local autorizado aplica suspensão com motivo verificável. | A suspensão ocorre imediatamente; todas as sessões são invalidadas e a pendência permanece íntegra para resolução autorizada. | IAM-Q43–IAM-Q46, IAM-Q50–IAM-Q51 |
| IAM-AC07 — Escopos sobrepostos e recuperação | Pessoa suspensa em Rede e Loja troca senha e autentica novamente; o administrador global encerra somente a suspensão da Rede. | A Loja com suspensão própria continua bloqueada. Escopos liberados são utilizáveis; não se exige nova troca pelo mesmo incidente sem motivo adicional. | IAM-Q47–IAM-Q55 |
| IAM-AC08 — Reativação não transfere identidade | Titular solicita por WhatsApp liberação e troca do e-mail de recuperação; administrador local tenta iniciar recuperação. | A liberação pode ser decidida apenas pelo administrador global; o pedido não muda e-mail, e administradores não iniciam recuperação por terceiros. | IAM-Q49, IAM-Q58–IAM-Q61 |
| IAM-AC09 — Aba antiga e contexto ativo | Pessoa abre venda na Rede/Loja A, muda para outro contexto em outra aba e tenta confirmar a venda antiga. | A confirmação é recusada até retorno ao contexto correto, mesmo tendo capacidade nos dois. O recurso não é realocado. | IAM-Q63–IAM-Q66 |
| IAM-AC10 — Consulta e download com direitos distintos | Relatório inclui duas Lojas da mesma Rede. Testar separadamente perda de consulta antes da consulta, perda apenas de exportação e perda de qualquer direito exigido antes do download. | Perder consulta recusa a consulta inteira. Perder apenas exportação preserva consulta ainda autorizada e bloqueia exportação/download. Perder qualquer direito necessário ao download bloqueia o arquivo inteiro, sem subconjunto silencioso. | IAM-Q67–IAM-Q71 |
| IAM-AC11 — Editar e aprovar explicitamente | Pessoa com ambas as capacidades altera o valor de venda aprovada e salva; depois pede aprovação. | Salvar exige nova aprovação; a própria pessoa pode aprovar em ação separada se ainda autorizada. | IAM-Q72–IAM-Q74 |
| IAM-AC12 — Dados obsoletos e corrida entre decisões | Um usuário revisa um valor, outro o altera. Em outro pedido, duas pessoas tentam aprovar/recusar simultaneamente. | No primeiro caso, exige nova revisão e confirmação. No segundo, apenas uma decisão válida é persistida; nenhuma sobrescreve a primeira. | IAM-Q75, IAM-Q84–IAM-Q85 |
| IAM-AC13 — Fila multi-loja sem ampliação do histórico | Pessoa tem decisão em duas Lojas da mesma Rede, mas não consulta ao histórico completo; decide pedido da Loja não ativa. | A fila fornece dados necessários e permite decisão individual no alvo autorizado sem trocar Loja. Não libera histórico completo nem outras Redes. | IAM-Q76–IAM-Q79 |
| IAM-AC14 — Reenvio depois de recusa | Um pedido é recusado com motivo, a venda é corrigida e salva; depois é reenviada e outro autorizado decide. | Salvar não reabre o pedido encerrado. Reenviar cria nova rodada preservando a recusa, e outro autorizado pode decidir. | IAM-Q80–IAM-Q83 |
| IAM-AC15 — Último recurso e novo autorizador | A fila perde o último decisor local, restando o global. Depois, outra pessoa recebe a capacidade. | O pedido permanece, o global é avisado e o novo autorizado pode decidir; o aviso não reserva nem exige reenvio. | IAM-Q86–IAM-Q92 |

Para os cenários concorrentes, testes devem controlar a ordem dos eventos e verificar estado persistido e ausência de efeitos parciais. Uma checagem isolada antes da transação não demonstra o comportamento aprovado na SEC04. A técnica concreta de coordenação deve ser especificada e provada no incremento correspondente.

## 6. Histórico de correções preservadas

| Tema | Formulação superada | Regra consolidada | Origem |
| --- | --- | --- | --- |
| Administração global | Limitar `admin_geral` à Loja/Grupo selecionado para dados pessoais | A autoridade é global; identificar alvo e registrar a ação | Q1 |
| Acesso entre Redes | Permitir ao administrador da Rede de destino convidar livremente alguém de outra Rede | Primeiro acesso entre Redes é atribuição de `admin_geral` | Q3 |
| Granularidade | Conceder acesso à Loja sem explicitar ações | `admin_rede` define Loja e ações; ajustes locais respeitam bloqueios | Q4–Q9 |
| Delegação local | Exigir autorização de delegação separada como regra padrão universal | `admin_socio` delega por padrão as capacidades que ainda pode exercer na Loja | Q19–Q20 |
| Nomeação de administrador local | Reservar toda nomeação ao administrador da Rede | `admin_socio` pode nomear outro entre pessoas já autorizadas na Loja, dentro de sua capacidade | Q22–Q24 |
| Hierarquia entre pares | Impedir retirada porque o outro foi nomeado por um superior | Nomeante não cria hierarquia entre administradores do mesmo papel/escopo | Q26 e Q30 |
| Resolução de pendências | Tratar a capacidade do iniciador como único caminho de resolução | Considerar outros caminhos autorizados; leitura não cria reserva pessoal | Q34, Q86–Q92; handoff |
| Suspensão e pendência | Aplicar à suspensão de segurança o bloqueio de uma retirada administrativa comum | Suspensão de segurança é imediata e independe de pendências | Q43–Q45 e correção explícita posterior |
| Liberação de suspensão | Permitir reativação pelo administrador da Rede | Somente `admin_geral` encerra qualquer suspensão de segurança | Q47–Q48 |
| Efeito de suspensão local | Manter as demais sessões abertas | Todas as sessões encerram; troca de senha e novo login, com uso posterior dos escopos não suspensos | Q50–Q55 |
| Recuperação por administrador | Permitir disparar recuperação a pedido do titular | Só o titular inicia a recuperação; administradores orientam | Q59–Q60 |
| Aprovação própria | Exigir obrigatoriamente uma segunda pessoa | Quem pode editar e aprovar pode decidir sua própria edição, explicitamente | Q73–Q74 |
| Loja ativa na fila | Exigir trocar Loja a cada decisão multi-loja | Exceção específica da fila dentro da mesma Rede, validando o alvo | Q77 |
| “Loja sem aprovador” | Exigir um cargo dedicado e bloquear envio na ausência dele | Contar pessoas com permissão efetiva, inclusive o administrador global de último recurso | Q87–Q92 |
| Mudança de Grupo em consolidação posterior | Preservar a concessão direta por continuar ligada à Loja | A concessão direta anterior também termina; bloqueio direto permanece | Q15 e Q17; correção documental para manter o acordo original |
| Contexto por aba em proposta posterior | Tratar contexto ativo apenas como preferência visual independente entre abas | As escritas devem satisfazer a volta ao contexto de origem, com exceção explícita da fila | Q64–Q66 e Q77; SEC05 ainda pendente de aprovação |

## 7. Pontos que ainda precisam de especificação

Estas lacunas não invalidam o catálogo aprovado. Elas delimitam o que ainda não pode ser tratado como comportamento definido ou capacidade comprovada da stack.

| ID | Questão | Limite atual | Momento de resolução |
| --- | --- | --- | --- |
| IAM-OPEN01 | Personalização dos papéis existentes versus concessões individuais | O usuário pediu autonomia para ampliar permissões de papéis existentes; a SEC04 aprovou overrides individuais. Não está suficientemente fechado o alcance das alterações coletivas por papel, sua herança e seus efeitos sobre usuários já vinculados. Não reduzir silenciosamente a necessidade original a overrides individuais. | Antes de detalhar o gerenciamento de papéis e suas telas/API |
| IAM-OPEN02 | Matriz inicial de capacidades | Existem papéis conhecidos (`admin_geral`, `admin_rede`, `admin_socio`, `aux_admin`, `vendedor`, `mecanico`, `motorista`), mas a matriz completa por ação, recurso e escopo não foi inventariada. Exemplos como aprovar venda, importar XML ou emitir NF-e não constituem um catálogo completo. | Antes de implementar cada capacidade e antes de migrar permissões |
| IAM-OPEN03 | Cadastro inicial e convite do primeiro administrador local | Definir como cadastrar o cliente, vincular e convidar o primeiro `admin_socio` quando não houver `admin_rede` operacional. A autoridade máxima local no caso de um Grupo e uma Loja já foi decidida; o processo de cadastro e convite é que está em aberto. Q6 continua a reger o primeiro acesso a outra Loja. | Antes do onboarding e do primeiro piloto IAM |
| IAM-OPEN04 | Prova de troca de senha e recuperação sem acesso ao e-mail | SEC02 escolheu o provedor, mas isso não prova que todo procedimento exigido por Q50–Q61 está disponível no formato necessário. Login recente não comprova, sozinho, troca da credencial. É preciso validar o fluxo e a evidência aceita. | Antes de colocar suspensão/recuperação em produção |
| IAM-OPEN05 | Contexto ativo entre abas e sessões | Definir o contrato e onde fica o contexto confiável que permite cumprir Q64–Q66. Não presumir se a troca em um dispositivo altera todas as outras sessões. | Ao concluir SEC05 e projetar o BFF/cliente |
| IAM-OPEN06 | Autoridade global e contexto operacional | Q1 garante autoridade global; Q64–Q66 protegem escritas contextuais. A especificação das operações administrativas deve distinguir alvo explícito de uma exigência indevida de troca manual universal de Loja. | Nos casos de uso administrativos correspondentes |
| IAM-OPEN07 | Suspensão por `admin_socio` de papéis diferentes de vendedor | Q45 aprovou expressamente o caso de vendedor e proibiu exercer poder sobre `admin_rede`. Não foi aprovada uma matriz completa de todos os outros alvos. | Antes de ampliar a função de suspensão local |
| IAM-OPEN08 | Efeitos de reorganizações além da mudança de Grupo | Q14–Q18 definem concessões e bloqueios na mudança de Grupo. Transferência de Loja entre Redes, tratamento de papéis administrativos específicos e efeitos fiscais/operacionais exigem casos próprios. | Antes de permitir essas reorganizações |
| IAM-OPEN09 | Dados mínimos e retenção | Q76 exige dados suficientes para decidir; ainda é preciso definir os campos por operação. Retenção e acesso a auditoria, notificações e exportações precisam de políticas próprias. | Antes de expor esses recursos em produção |
| IAM-OPEN10 | Catálogo de pendências e caminhos de resolução | Cada domínio deve identificar seus estados persistidos, quem pode concluir/cancelar, quando o estado permite a ação e como a avaliação se mantém correta sob concorrência. Não criar um motor genérico antecipadamente. | Na especificação de cada domínio e da mudança administrativa que o afeta |

## 8. Uso por desenvolvedores e agentes

- Vincular a issue e os cenários de teste aos IDs afetados, incluindo exceções e regras negativas.
- Ler as regras relacionadas: por exemplo, uma alteração em suspensão exige considerar Q43–Q61, não somente a permissão de clicar no botão.
- Preservar fonte e precedência ao propor mudanças; registrar qual regra seria alterada e por quê.
- Não usar nomes de papéis como substituto universal da autorização por ação, recurso e escopo.
- Não transformar exemplos da entrevista em funcionalidades obrigatórias de todos os domínios.
- Não registrar “validado” apenas por existir documentação, mock ou teste que verifica a própria implementação. Evidência deve demonstrar o comportamento e os efeitos persistidos relevantes.
- Tratar a formalização deste catálogo como documentação de negócio; ADRs referenciam estas regras, sem se tornarem uma segunda cópia concorrente.
