---
project: PROJECT
updated: YYYY-MM-DD
---

# Backlog

Índice ordenado. O conteúdo e o status de cada item estão no `.md` dele. User story e técnica usam prefixo `US`. Bug usa prefixo `BUG` e o tipo `bug`. Se este índice divergir do frontmatter, vale o frontmatter, e o orquestrador corrige o índice.

## Ordem de execução

| Ordem | ID | Título | Tipo | Prioridade | Depende de | Status | Justificativa da ordem |
|---|---|---|---|---|---|---|---|
| 1 | [0001](./US0001-slug/US0001-slug.md) | | technical | alta | — | backlog | |
| 2 | [BUG0001](./BUG0001-slug/BUG0001-slug.md) | | bug | alta | 0001 | backlog | Correção. A matriz de cobertura não muda. |

## Cobertura do PRD

| Funcionalidade | US |
|---|---|
| F01 | 0003, 0004 |

## Correções

Bug não é funcionalidade nova. Aponte o bug para a US e a funcionalidade que ele corrige.

| Bug | Corrige |
|---|---|
| BUG0001 | 0003, F01 |

## Fora do MVP

Itens do PRD em Fora do escopo e Melhorias futuras. Não viram US sem pedido do humano.
