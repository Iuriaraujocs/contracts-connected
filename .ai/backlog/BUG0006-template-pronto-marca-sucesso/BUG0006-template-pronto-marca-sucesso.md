---
id: "BUG0006"
title: "Marca de sucesso e faixa Saved no template pronto"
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
  - prototype#/templates/new/ready
  - system-design/system-design.md#componentes
---

# BUG 0006 — Marca de sucesso e faixa Saved no template pronto

## Sintoma

Na página "Your template is ready.", a marca de sucesso e a faixa com "Saved" destoam do protótipo.

## Comportamento esperado

A marca de sucesso é um check dentro de um círculo com fundo `--color-success-soft` e cor `--color-success-ink`. Não é um emoji solto. A faixa "[título] · [categoria]" com o pill "Saved" é o contador manila do protótipo. O pill usa `--color-success-soft` e `--color-success-ink`.

## Onde

Tela de Template pronto, `prototype#/templates/new/ready` (US 0015).

## Critérios de aceitação

```gherkin
Scenario: CA01 — Check no círculo e faixa com Saved
  Given acabei de confirmar um Template com Título e Categoria
  When abro a página "Your template is ready."
  Then a marca acima do título é um check dentro de um círculo
  And o círculo tem fundo "--color-success-soft" e o check tem cor "--color-success-ink"
  And a marca não é um emoji
  And a faixa manila mostra o Título, " · " e a Categoria à esquerda
  And o pill "Saved" fica à direita da faixa, com fundo "--color-success-soft" e texto "--color-success-ink"
```

```gherkin
Scenario: CA02 — Sem Categoria a faixa não inventa separador
  Given acabei de confirmar um Template com Título e sem Categoria
  When leio a faixa manila
  Then a faixa mostra o Título
  And não mostra " · "
  And o pill "Saved" permanece à direita, com fundo "--color-success-soft" e texto "--color-success-ink"
```

```gherkin
Scenario: CA03 — Sem Template salvo esta página não abre
  Given não confirmei um Template
  When tento abrir a página de Template pronto
  Then ela não abre, como na US 0015
  And não aparece pill "Saved" nem círculo de sucesso desta tela
```

## Fora deste bug

- Os dois caminhos "Create a subcontract with this template" e "Set up another template" (US 0015).
- O contador do resumo e "Review again" (BUG0005).
- Persistir o Template (US 0016).

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- No protótipo, o círculo usa fundo `success-soft` e cor `success-ink`, com o ícone check dentro. A faixa é o contador manila (`--color-primary-soft`): texto à esquerda, pill "Saved" à direita. O pill usa `--color-success-soft` e `--color-success-ink`.
- Sem Categoria, o protótipo omite " · " e a Categoria.
