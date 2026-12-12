---
id: "BUG0002"
title: "Endereço visível sem /new e sem #"
type: bug
severity: média
status: in-review
priority: média
created: 2026-12-12
tags: [bug]
attachments: []
depends_on: ["0006", "0012", "0013", "0014", "0015", "0016", "0017", "0018"]
refs:
  - US 0012
  - US 0013
  - US 0014
  - US 0015
  - US 0016
  - US 0017
  - US 0018
  - F01
  - F02
  - F03
  - F04
  - F05
  - F06
  - F07
  - prototype#/templates/new
  - prototype#/templates/new/analysis
  - prototype#/templates/new/review
  - prototype#/templates/new/summary
  - prototype#/templates/new/ready
  - prototype#/contracts/new
  - prototype#/contracts/new/fill
  - prototype#/contracts/new/review
  - system-design/system-design.md#mapa-de-telas
---

# BUG 0002 — Endereço visível sem /new e sem #

## Sintoma

A URL do browser usa o segmento `/new` e um `#` como prefixo da rota. O humano pediu remover `/new` e remover o `#` se ele for desnecessário.

## Comportamento esperado

O endereço visível é path, sem `#` e sem o segmento `/new`. Cada path novo abre a mesma tela que o endereço de hoje. A navegação do produto não produz `#` nem `/new`. Um endereço que não é rota do produto abre uma página 404 simples, no design system. Como a página é feita fica com quem implementar.

## Onde

Endereço do browser nas telas já existentes. O `prototype#/...` continua a identidade da tela no protótipo; este bug não altera o protótipo.

Mapeamento conferido com as rotas que hoje contêm `/new` em `src/frontend/src/router.ts`. Não há outra tela com `/new`. A entrada `/` hoje redireciona para `/templates/new`.

| Endereço hoje | Endereço visível |
|---|---|
| `#/templates/new` | `/templates` |
| `#/templates/new/analysis` | `/templates/analysis` |
| `#/templates/new/review` | `/templates/review` |
| `#/templates/new/summary` | `/templates/summary` |
| `#/templates/new/ready` | `/templates/ready` |
| `#/contracts/new` | `/contracts` |
| `#/contracts/new/fill` | `/contracts/fill` |
| `#/contracts/new/review` | `/contracts/review` |
| entrada que hoje cai em `#/templates/new` | `/templates` |

## Critérios de aceitação

```gherkin
Scenario: CA01 — A navegação do produto usa o path novo
  Given o produto aberto na entrada
  When percorro o cadastro do Template e a geração do Subcontrato pelas ações do produto
  Then o endereço visível de "Set up a template" é /templates
  And o da leitura é /templates/analysis
  And o da revisão é /templates/review
  And o do resumo é /templates/summary
  And o de "Your template is ready." é /templates/ready
  And o de "Create a subcontract" é /contracts
  And o do formulário é /contracts/fill
  And o da conferência é /contracts/review
  And nenhum desses endereços contém "#" nem o segmento "/new"
```

```gherkin
Scenario: CA02 — O path novo abre a mesma tela
  Given uma etapa que o fluxo de hoje já mostraria
  When o endereço visível é o path novo dessa etapa
  Then a tela é a mesma do endereço antigo correspondente na tabela
  And abrir a entrada do produto mostra /templates e a tela de cadastrar Template
```

```gherkin
Scenario: CA03 — Volta do fluxo também fica no path novo
  Given o fluxo me devolve à entrada do cadastro ou à escolha de Template
  When leio o endereço visível
  Then ele é /templates ou /contracts, conforme a tela de destino
  And esse endereço não contém "#" nem o segmento "/new"
```

```gherkin
Scenario: CA04 — Endereço que não é rota abre 404
  Given um endereço que não é uma das rotas do produto
  When abro esse endereço
  Then vejo uma página 404
  And a página segue o design system
```

## Fora deste bug

- Trocar o conteúdo das telas que já existem.
- Alterar o protótipo, que continua com `prototype#/...`.
- Conteúdo do DOCX (BUG0001).
- O desenho interno da página 404, além de ser simples e seguir o design system.

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- Decisão do humano: o `#` hoje é artefato do modo de histórico do cliente. O endereço visível passa a ser path, sem `#` e sem o segmento `/new`.
- Decisão do humano em 2026-12-12: endereço que não é rota do produto cai numa página 404. A página é simples e segue o design system. O modo de fazê-la fica com quem implementar. Não há redirecionamento da URL antiga para o path novo: deixou de ser rota e cai na 404.
- Os `refs` `prototype#/...` identificam a tela. Não descrevem o endereço do produto depois deste bug.
