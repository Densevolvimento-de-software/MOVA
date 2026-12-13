# PRD do MOVA

## Grupos, lojas e CNPJs

**Regra de negócio aprovada:** um grupo reúne lojas. O CNPJ é associado à loja e não é uma restrição para pertencer ao grupo. Lojas do mesmo grupo podem compartilhar um CNPJ, usar CNPJs diferentes ou combinar as duas situações.

### Cenários de aceitação

| Cenário | Dado / Quando | Então |
| --- | --- | --- |
| GRP-01: CNPJ compartilhado | Um grupo tem uma loja no CNPJ A e recebe outra loja com o mesmo CNPJ. | As duas lojas pertencem ao mesmo grupo, mantendo o CNPJ A. |
| GRP-02: CNPJs diferentes | Lojas com CNPJs A, B e C são reunidas em um grupo. | As três pertencem ao mesmo grupo; cada loja mantém o seu CNPJ. |
| GRP-03: grupo existente passa a ser misto | Todas as lojas de um grupo existente usam o CNPJ A e uma nova loja com CNPJ B é adicionada. | A nova loja entra no mesmo grupo com o CNPJ B. O CNPJ das lojas existentes não muda. |

A, B e C representam identificadores fictícios. Estes cenários são requisitos de produto, não evidência de implementação nem instrução para migrar dados.

## Emissão fiscal

A determinação do CNPJ emissor da nota é uma regra fiscal distinta. A composição do grupo não determina, por si só, o emissor de uma operação. Este recorte do PRD não define nem altera a regra de emissão.

Rastreabilidade: [issue #28](https://github.com/Densevolvimento-de-software/MOVA/issues/28).
