# Política de desenvolvimento

## Trabalho rastreável

Toda mudança parte de uma issue com intenção, escopo, critérios de aceitação e cenários verificáveis. Quando exigir várias PRs, use uma issue principal, um milestone e issues menores com dependências explícitas.

Cada incremento deve produzir um resultado observável, mesmo sem disponibilização ao usuário. Código escrito, isoladamente, não conclui um incremento.

## Do Backlog para o To Do

Atribuir uma issue define apenas o responsável. A atribuição, isoladamente, não tira a tarefa do Backlog nem autoriza o início do trabalho.

Para trabalho do Jarvis, a label `ready-for-agent` é a última etapa da triagem. Ela só é aplicada quando todas as condições abaixo estão atendidas:

- a issue foi triada;
- a issue está atribuída;
- o escopo e os critérios de aceite são verificáveis;
- o risco, o impacto e a quebra de compatibilidade são, no máximo, médios.

Se houver dúvida pendente, a issue permanece em `needs-info` e não é liberada. A label `ready-for-human` não libera o Jarvis.

Esta seção não cria nova aprovação nem altera as exigências desta política, como escopo, critérios de aceite e cenários verificáveis. Também não altera código, templates, labels, permissões, workflows ou gatilhos.

Para validar, revise este trecho e confira os três cenários: atribuição sem liberação, `ready-for-agent` aplicada por último e dúvida pendente em `needs-info`, sem liberação por `ready-for-human`. A validação não dispara automação.

## Lotes e revisão

- Cada PR tem uma intenção principal, vínculo com issue e escopo delimitado.
- O diff tem no máximo 300 linhas adicionadas e removidas somadas.
- Não crie exceções automáticas para arquivos gerados, lockfiles ou migrations.
- Não fragmente artificialmente. Se a alteração necessária exceder o limite, explique a impossibilidade e aguarde aprovação humana.
- Registre cenários, evidências, risco, release, rollback e instruções de revisão.

## Convenções

Use branches temporárias por demanda e Conventional Commits em inglês. Não mude a estratégia de branches permanentes sem aprovação. Identificadores de código e nomes de arquivos são em inglês; documentação de engenharia é em português; comentários em português explicam somente motivos não óbvios.

Consulte ADRs e regras de negócio antes de alterar comportamento. Se requisito, regra crítica, stack ou destino não estiver definido, mantenha-o pendente e peça esclarecimento. Evite dependências e abstrações sem necessidade concreta.

## Segurança e entrega

O legado em produção permanece separado deste repositório. Merge, deploy e release são etapas distintas; merge não disponibiliza funcionalidade automaticamente. Nunca altere controles de segurança ou isolamento multi-tenant para facilitar testes ou ativação.

Não versionar segredos. Mudanças com efeitos persistidos exigem plano de compatibilidade, auditoria e recuperação. Não execute migrations destrutivas nem operações externas irreversíveis sem estratégia e aprovação explícitas.

## Conclusão

Feche uma issue de incremento somente depois da implementação, testes aplicáveis, critérios de aceitação e evidências atendidos, revisão humana concluída e PR integrada. O progresso considera incrementos validados, não linhas produzidas.
