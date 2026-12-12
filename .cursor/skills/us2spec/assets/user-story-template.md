---
id: "0001"
title: ""
type: user-story   # user-story | technical. Bug usa bug-template.md, com id BUG<NNNN>
status: backlog    # backlog | ready | in-spec | in-development | in-qa | in-review | done | blocked
priority: ""       # baixa | média | alta
created: YYYY-MM-DD
tags: []
attachments: []    # paths relativos ao diretório desta US
depends_on: []     # IDs de outras US
refs: []           # F<NN> do PRD, prototype#/<tela>, seção do System Design ou de architecture.md, ADR
---

# US 0001 — Título

## Narrativa

**Como** [persona]
**Quero** [capacidade]
**Para** [benefício]

## Critérios de aceitação

```gherkin
Scenario: CA01 — [nome do cenário]
  Given [contexto/pré-condição]
  When  [ação do usuário ou do sistema]
  Then  [resultado observável e mensurável]
```

_Um `Scenario` por critério: caminho feliz, borda e falha._

## Regras de negócio

- [Regra, limite, cálculo]

## Fora desta US

- [O que fica para outra US ou fora do MVP]

## Anexos

- [Protótipo, imagem, documento. Path relativo]

## Notas

[Contexto, links, decisões já tomadas]
