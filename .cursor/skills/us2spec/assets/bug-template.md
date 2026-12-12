---
id: "BUG0001"   # token completo; sequência própria, separada da US
title: ""
type: bug
severity: ""       # baixa | média | alta | crítica
status: backlog    # backlog | ready | in-spec | in-development | in-qa | in-review | done | blocked
priority: ""       # baixa | média | alta — ordem no BACKLOG.md
created: YYYY-MM-DD
tags: []
attachments: []    # paths relativos ao diretório deste bug
depends_on: []     # IDs: "0018" para US, "BUG0001" para bug
refs: []           # US de origem, F<NN> do PRD, prototype#/<tela>, seção do System Design
---

# BUG 0001 — Título

## Sintoma

[O que a pessoa vê hoje. Sem causa técnica e sem solução.]

## Comportamento esperado

[O que passa a ser verdade, no vocabulário do glossário. Quando a tela tem protótipo, o esperado é o do protótipo, salvo decisão explícita do humano registrada em Notas.]

## Onde

[Fluxo, tela e rota em que o sintoma aparece.]

## Critérios de aceitação

```gherkin
Scenario: CA01 — [nome do cenário]
  Given [contexto/pré-condição]
  When  [ação do usuário ou do sistema]
  Then  [resultado observável e mensurável]
```

_Um `Scenario` por critério: o conserto no caminho feliz, a borda e a falha. O critério descreve o comportamento corrigido, não o passo de implementação._

## Fora deste bug

- [O que fica para outro bug, para uma US ou fora do pedido]

## Anexos

- [Imagem, protótipo. Path relativo]

## Notas

[Contexto, US de origem, decisão do humano que altera o protótipo, pergunta em aberto]
