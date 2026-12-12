---
id: "0018"
title: "Conferir documento preenchido e baixar DOCX"
type: user-story
status: done
priority: alta
created: 2026-12-10
tags: [functional, f07]
attachments: []
depends_on: ["0017", "0008"]
refs:
  - F07
  - prototype#/contracts/new/review
  - system-design/system-design.md#mapa-de-telas
  - prd/prd.md#f07--conferir-o-documento-preenchido-e-baixar-o-docx
  - prd/prd.md#cenário-de-aceite
---

# US 0018 — Conferir documento preenchido e baixar DOCX

## Narrativa

**Como** Renee Castillo
**Quero** ler o Subcontrato com Merge fields substituídos, voltar ao formulário se precisar corrigir, e baixar o DOCX quando tudo estiver preenchido
**Para** obter o Contrato gerado Pronto para enviar, com Cláusulas travadas iguais ao Template, em cerca do tempo alvo do MVP

## Critérios de aceitação

```gherkin
Scenario: CA01 — Conferência após formulário
  Given preenchi o formulário de geração (US 0017)
  When abro #/contracts/new/review
  Then vejo o documento com Merge fields aceitos substituídos em todas as ocorrências visíveis, inclusive cabeçalho e rodapé
  And Cláusulas travadas exibidas correspondem às do Template aprovado, sem reescrita de linguagem jurídica
```

```gherkin
Scenario: CA02 — Voltar ao formulário preserva valores
  Given estou na conferência com valores válidos no formulário
  When volto ao formulário
  Then os valores digitados permanecem nos campos
  And posso corrigir e retornar à conferência
```

```gherkin
Scenario: CA03 — Download disponível com todos os campos preenchidos
  Given todo Merge field editável do Template tem valor não vazio
  And Valor por extenso está coerente com moeda sem exigir digitação manual
  When solicito download do DOCX
  Then recebo arquivo Word baixável
  And o arquivo é Contrato gerado Pronto para enviar segundo o PRD
  And o produto não guarda histórico para rebaixar depois
```

```gherkin
Scenario: CA04 — Campo vazio bloqueia download
  Given pelo menos um Merge field obrigatório do formulário está vazio
  When estou em #/contracts/new/review
  Then a conferência aponta o campo vazio em inglês
  And o download permanece indisponível até preencher
```

```gherkin
Scenario: CA05 — Sair no meio não registra geração
  Given iniciei geração mas não baixei o DOCX
  When abandono o fluxo
  Then não há lista interna de Contratos gerados para recuperar o arquivo
  And Template e valores de origem permanecem intactos
```

```gherkin
Scenario: CA06 — Aceite Bayside sobre substituição e retenção visível
  Given Template criado a partir de Contrato de origem do projeto Lakewood (ex. Palmetto Drywall) e valores ajustados para Bayside conforme brief
  When baixo o DOCX Pronto para enviar
  Then escopo, valor $638,000, datas 13 Jul 2026 e 20 Nov 2026, assinante Luis Ferreira e endereço 5100 Gandy Blvd aparecem conforme preenchido
  And Retenção e demais trechos aparecem com o valor digitado nesta geração
  And enquanto um Merge field obrigatório está vazio, o download permanece indisponível
```

## Regras de negócio

- Conferência só depois do formulário (US 0017).
- Pronto para enviar: Merge fields preenchidos, Cláusulas travadas iguais ao Template.
- Valor por extenso não conta como campo vazio digitável.
- Arquivo baixado fica com a Renee; remoção de Template não recolhe DOCX já salvo.

## Fora desta US

- Formulário de preenchimento (US 0017).
- Playwright E2E automatizado (US 0010 adiada); QA manual cobre jornada.

## Anexos

- Protótipo: `.ai/product/prototype/index.html` (#/contracts/new/review). Screenshot aprovada: nenhuma.

## Notas

- Meta de produto: primeiro DOCX Bayside em cerca de 10 minutos desde a pasta de exemplo, incluindo decisões humanas; não é critério automatizado desta US.
- 2026-12-12: o CA06 deixou de herdar o Contrato de origem nos trechos que ela não digita. O download continua indisponível enquanto um obrigatório está vazio.