---
id: "BUG0003"
title: "Id longo de Sugestão ultrapassa o card da revisão"
type: bug
severity: média
status: in-review
priority: média
created: 2026-12-12
tags: [bug, f03]
attachments:
  - revisao-id-longo.png
depends_on: ["0014"]
refs:
  - US 0014
  - F03
  - prototype#/templates/new/review
  - system-design/system-design.md#componentes
---

# BUG 0003 — Id longo de Sugestão ultrapassa o card da revisão

## Sintoma

Durante a revisão do Template, um blank por vez, um id longo de campo dinâmico sugerido ultrapassa o card. Exemplo visto: `buying_company_issuing_office_address`.

## Comportamento esperado

O texto quebra dentro do bloco e não vaza na horizontal. O id continua o que foi sugerido.

## Onde

Painel de decisão da revisão do Template, tela `prototype#/templates/new/review` (US 0014). No painel, o rótulo é "Review together".

## Critérios de aceitação

```gherkin
Scenario: CA01 — Id longo quebra dentro do card
  Given a Sugestão da vez tem o id "buying_company_issuing_office_address"
  When o painel "Review together" mostra esse blank
  Then o id aparece inteiro, em mais de uma linha, dentro do card
  And o texto não atravessa a borda direita do card
  And a página não ganha rolagem horizontal por causa desse id
```

```gherkin
Scenario: CA02 — Nome curto continua legível no card
  Given a Sugestão da vez tem um nome que cabe na largura do card
  When o painel mostra esse blank
  Then o nome aparece inteiro
  And as escolhas "Yes, this changes" e "No, keep it as written" permanecem dentro do card
```

```gherkin
Scenario: CA03 — O id longo não é trocado por outro nome
  Given a Sugestão da vez é "buying_company_issuing_office_address"
  When leio o texto do card
  Then o id exibido é "buying_company_issuing_office_address"
  And ele não foi substituído por um rótulo mais curto
```

## Fora deste bug

- Renomear o id sugerido.
- Mudar a pergunta sim/não, o contador "Blank N of M" ou a regra de avançar um blank por vez (US 0014).
- O endereço da tela (BUG0002).

## Anexos

- `revisao-id-longo.png` — card da revisão com o id `buying_company_issuing_office_address`.
- Screenshot aprovada do protótipo: nenhuma. O mapa de telas marca esta tela como pendente.

## Notas

- A imagem é a do humano. Não há screenshot aprovada do protótipo para substituí-la.
