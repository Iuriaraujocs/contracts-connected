---
id: "BUG0004"
title: "Botões do card à direita e Remove em perigo"
type: bug
severity: média
status: in-review
priority: média
created: 2026-12-12
tags: [bug, f05, f06]
attachments: []
depends_on: ["0016", "0017"]
refs:
  - US 0016
  - US 0017
  - F05
  - F06
  - prototype#/contracts/new
  - system-design/system-design.md#componentes
---

# BUG 0004 — Botões do card à direita e Remove em perigo

## Sintoma

Em "Create a subcontract", "Choose" e "Remove" ficam embaixo do card. "Remove" não usa a cor de perigo.

## Comportamento esperado

"Choose" e "Remove" ficam alinhados à direita do card. O fundo de "Remove" é a cor de perigo do design system (`--color-danger`).

## Onde

Listagem de Templates em "Create a subcontract", tela `prototype#/contracts/new`.

## Critérios de aceitação

```gherkin
Scenario: CA01 — Botões à direita do card
  Given existe ao menos um Template confirmado
  When abro "Create a subcontract"
  Then "Choose" e "Remove" ficam alinhados à direita do card
```

```gherkin
Scenario: CA02 — Remove com fundo de perigo
  Given existe ao menos um Template confirmado
  When abro "Create a subcontract"
  Then o fundo de "Remove" é a cor de perigo do design system ("--color-danger")
```

## Fora deste bug

- Largura da listagem, tamanho do card e empilhamento em janela estreita.
- O diálogo de remoção e o que a remoção faz (US 0016).
- O formulário depois de "Choose" (US 0017).

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- Pedido do humano em 2026-12-12: só o alinhamento à direita dos botões e a coloração de perigo do "Remove".
- A cor é a de perigo já definida no design system. Não introduzir outro vermelho.
