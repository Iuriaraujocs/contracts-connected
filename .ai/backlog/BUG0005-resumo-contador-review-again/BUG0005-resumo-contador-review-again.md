---
id: "BUG0005"
title: "Resumo da revisão com contador e Review again"
type: bug
severity: média
status: in-review
priority: média
created: 2026-12-12
tags: [bug, f04]
attachments: []
depends_on: ["0015"]
refs:
  - US 0015
  - F04
  - prototype#/templates/new/summary
  - system-design/system-design.md#componentes
---

# BUG 0005 — Resumo da revisão com contador e Review again

## Sintoma

No resumo da revisão, o botão "Review again" está com a cor errada. Os três blocos de contagem acima dele destoam do protótipo.

## Comportamento esperado

A cor de "Review again" é a do botão secundário do protótipo: fundo navy (`--color-navy`) e texto branco. Os três blocos seguem o contador do protótipo: faixa manila (`--color-primary-soft`), rótulo à esquerda, número à direita, nesta ordem: "Blanks that change", "Kept as written", "Additional blanks". Abaixo deles, a frase "Additional blanks are included in the blanks that change."

## Onde

Resumo da revisão, tela `prototype#/templates/new/summary` (US 0015), no painel "Review summary".

## Critérios de aceitação

```gherkin
Scenario: CA01 — Contador e Review again no painel do resumo
  Given concluí a revisão e estou no resumo
  When leio o painel "Review summary"
  Then vejo, nesta ordem, os blocos "Blanks that change", "Kept as written" e "Additional blanks"
  And cada bloco é uma faixa manila com o rótulo à esquerda e o número à direita
  And abaixo dos três blocos está a frase "Additional blanks are included in the blanks that change."
  And "Review again" tem a cor do botão secundário do protótipo: fundo "--color-navy" e texto branco
```

```gherkin
Scenario: CA02 — Sem Campo adicional o terceiro bloco continua
  Given o resumo não tem Campo adicional
  When leio os três blocos
  Then "Additional blanks" mostra 0
  And a frase "Additional blanks are included in the blanks that change." continua visível
  And os três blocos mantêm a faixa manila, o rótulo à esquerda e o número à direita
  And "Review again" mantém a cor do botão secundário do protótipo
```

## Fora deste bug

- O que as contagens significam e a regra de salvar, inclusive "Save my template" desligado (US 0015). Este bug é a cor de "Review again" e o visual do contador.
- Campo adicional, Título e Categoria no mesmo painel (US 0015).
- A tela "Your template is ready." (BUG0006).

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- Pedido do humano em 2026-12-12: a cor de "Review again" segue o protótipo. O CA03, sobre "Save my template" desligado, saiu deste bug.
- No protótipo, o botão secundário usa `--color-navy` e texto branco. A faixa manila do contador usa `--color-primary-soft`.
