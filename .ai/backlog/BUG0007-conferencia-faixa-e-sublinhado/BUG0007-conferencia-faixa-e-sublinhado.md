---
id: "BUG0007"
title: "Faixa de sucesso e sublinhado na conferência"
type: bug
severity: média
status: in-review
priority: média
created: 2026-12-12
tags: [bug, f07]
attachments: []
depends_on: ["0018", "BUG0001"]
refs:
  - US 0018
  - F07
  - prototype#/contracts/new/review
  - system-design/system-design.md#componentes
---

# BUG 0007 — Faixa de sucesso e sublinhado na conferência

## Sintoma

Na conferência, a faixa "Every blank has a value. You can download the Word file." destoa do protótipo. O documento exibido não mostra o sublinhado de variável do protótipo nos Merge fields preenchidos.

## Comportamento esperado

Quando todo blank tem valor, a faixa é o aviso de sucesso do protótipo: fundo `--color-success-soft`, texto `--color-success-ink`, com a frase "Every blank has a value. You can download the Word file." Cada Merge field preenchido no documento tem sublinhado sólido na cor `--color-variable-line` (o tratamento `mark is-variable` do protótipo). Cláusula travada não ganha esse sublinhado. Campo vazio mantém o estado vazio do protótipo.

A troca dos valores é o BUG0001. Este bug é o visual da faixa e do sublinhado.

## Onde

Conferência do Subcontrato, tela `prototype#/contracts/new/review` (US 0018).

## Critérios de aceitação

```gherkin
Scenario: CA01 — Faixa de sucesso e sublinhado com todos os blanks preenchidos
  Given todo Merge field editável tem valor, como na US 0018
  And os valores exibidos são os preenchidos, como no BUG0001
  When abro a conferência, antes de baixar
  Then vejo a faixa com a frase "Every blank has a value. You can download the Word file."
  And essa faixa tem fundo "--color-success-soft" e texto "--color-success-ink"
  And cada Merge field preenchido visível no documento tem sublinhado sólido na cor "--color-variable-line"
```

```gherkin
Scenario: CA02 — Cabeçalho, rodapé e cláusula travada
  Given um Merge field preenchido também aparece no cabeçalho ou no rodapé
  And o documento tem uma Cláusula travada
  When leio a conferência com todos os blanks preenchidos
  Then as ocorrências preenchidas do cabeçalho e do rodapé têm o mesmo sublinhado sólido "--color-variable-line"
  And a Cláusula travada não tem esse sublinhado
```

```gherkin
Scenario: CA03 — Campo vazio mantém o estado vazio
  Given pelo menos um Merge field obrigatório está vazio
  When estou na conferência
  Then a faixa "Every blank has a value. You can download the Word file." não aparece
  And o campo vazio usa o estado vazio do protótipo: fundo "--color-danger-soft", texto "--color-danger-ink" e contorno "--color-danger"
  And o download permanece indisponível, como na US 0018
```

## Fora deste bug

- Substituir os Merge fields pelos valores preenchidos no documento e no DOCX (BUG0001).
- A página de sucesso depois do download e a frase "Downloaded. The file stays with you. We don't keep a list of subcontracts here." (US 0020).
- O texto do aviso de campo vazio já definido na US 0018.

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- No protótipo, a faixa com todos os blanks preenchidos, antes do download, é o aviso de sucesso (`--color-success-soft`, `--color-success-ink`) com essa frase.
- O sublinhado sólido é o de `mark is-variable`: cor `--color-variable-line`.
- O estado vazio é o de `mark is-empty` no protótipo.
