# Política de desenvolvimento

## Trabalho rastreável

Toda mudança parte de uma issue com intenção, escopo, critérios de aceitação e cenários verificáveis. Quando exigir várias PRs, use uma issue principal, um milestone e issues menores com dependências explícitas.

Cada incremento deve produzir um resultado observável, mesmo sem disponibilização ao usuário. Código escrito, isoladamente, não conclui um incremento.

## Lotes e revisão

- Cada PR tem uma intenção principal, vínculo com issue e escopo delimitado.
- O CI informa adições e remoções em duas categorias: documentação textual (Markdown, reStructuredText e AsciiDoc) e código/outros arquivos. Código de exemplo, configurações, migrations e lockfiles fora desses formatos entram na segunda categoria.
- Acima de 300 linhas de código/outros arquivos, o CI avisa para que a revisão avalie o esforço; o tamanho não bloqueia a PR. Documentação tem contagem própria e não dispara esse aviso.
- Mantenha os incrementos coerentes. Quando possível, divida mudanças difíceis de revisar por intenção ou área de risco, sem fragmentar artificialmente.
- Registre cenários, evidências, risco, release, rollback e instruções de revisão.

## Convenções

Use branches temporárias por demanda e Conventional Commits em inglês. Não mude a estratégia de branches permanentes sem aprovação. Identificadores de código e nomes de arquivos são em inglês; documentação de engenharia é em português; comentários em português explicam somente motivos não óbvios.

Consulte ADRs e regras de negócio antes de alterar comportamento. Se requisito, regra crítica, stack ou destino não estiver definido, mantenha-o pendente e peça esclarecimento. Evite dependências e abstrações sem necessidade concreta.

## Integração em dev

`dev` é a branch de integração. PRs de branches temporárias da tarefa têm `dev` como destino.

- Se `dev` não existir, aguarde o mantenedor prepará-la. Nunca use `main` como alternativa nem mescle nela.
- A promoção de `dev` para `main` é decisão do mantenedor.
- Integrar em `dev` não substitui revisão e evidências, nem torna merge, deploy e release a mesma etapa.

## Segurança e entrega

O legado em produção permanece separado deste repositório. Merge, deploy e release são etapas distintas; merge não disponibiliza funcionalidade automaticamente. Nunca altere controles de segurança ou isolamento multi-tenant para facilitar testes ou ativação.

Não versionar segredos. Mudanças com efeitos persistidos exigem plano de compatibilidade, auditoria e recuperação. Não execute migrations destrutivas nem operações externas irreversíveis sem estratégia e aprovação explícitas.

## Conclusão

Feche uma issue de incremento somente depois da implementação, testes aplicáveis, critérios de aceitação e evidências atendidos, revisão humana concluída e PR integrada. O progresso considera incrementos validados, não linhas produzidas.
