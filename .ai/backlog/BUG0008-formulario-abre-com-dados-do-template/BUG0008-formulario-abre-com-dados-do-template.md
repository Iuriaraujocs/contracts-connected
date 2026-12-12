---
id: "BUG0008"
title: "Formulário de geração abre preenchido com dados do Template"
type: bug
severity: crítica
status: in-review
priority: alta
created: 2026-12-12
tags: [bug, f06]
attachments: []
depends_on: ["0017"]
refs:
  - US 0017
  - F06
  - prototype#/contracts/new/fill
  - system-design/system-design.md#mapa-de-telas
---

# BUG 0008 — Formulário de geração abre preenchido com dados do Template

## Sintoma

No fluxo de geração do Subcontrato, a página de preenchimento abre com os Merge fields já preenchidos. Os valores são os do Contrato de origem que o Template carrega. A pessoa vê esses dados no lugar de campos vazios para digitar o Subcontrato novo.

## Comportamento esperado

A página abre vazia. Cada Merge field digitável espera a pessoa digitar as informações do Subcontrato novo. Nenhum campo mostra valor do Contrato de origem nem outro dado do Template.

O Valor por extenso continua sem campo digitável. Enquanto o valor em moeda está vazio, a linha de extenso não mostra o extenso do Contrato de origem.

Voltar da conferência mantém o que a pessoa já digitou nesta geração. Não recoloca os dados do Template e não esvazia de novo.

## Onde

Formulário de geração, tela `prototype#/contracts/new/fill`, depois de escolher um Template confirmado (US 0017, F06).

## Critérios de aceitação

```gherkin
Scenario: CA01 — O formulário abre vazio para o Subcontrato novo
  Given um Template confirmado com ao menos um Merge field digitável
  And esse Merge field tem valor do Contrato de origem
  When escolho esse Template e a página de preenchimento abre
  Then cada Merge field digitável está vazio
  And nenhum campo mostra o valor do Contrato de origem
  And posso digitar as informações do Subcontrato novo
```

```gherkin
Scenario: CA02 — Valor por extenso não traz o extenso do Contrato de origem
  Given o Template tem Merge field de valor em moeda com valor do Contrato de origem
  When a página de preenchimento acaba de abrir e esse campo está vazio
  Then não há campo digitável de Valor por extenso
  And a linha de Valor por extenso não mostra o extenso do Contrato de origem
```

```gherkin
Scenario: CA03 — Voltar da conferência mantém o que foi digitado
  Given digitei informações do Subcontrato novo no formulário
  And abri a conferência
  When volto ao formulário
  Then cada campo mostra o que foi digitado nesta geração
  And nenhum campo volta a mostrar o valor do Contrato de origem
  And o que foi digitado permanece
```

```gherkin
Scenario: CA04 — Todo campo com valor de origem continua vazio na abertura
  Given um Template em que todo Merge field digitável tem valor do Contrato de origem
  When abro a página de preenchimento sem digitar
  Then cada Merge field digitável está vazio
  And o valor do Contrato de origem não aparece em nenhum campo
```

```gherkin
Scenario: CA05 — Nova geração não reabre com o que foi digitado nem com o Contrato de origem
  Given digitei valores neste formulário e saí do fluxo de geração
  When escolho o mesmo Template de novo
  Then cada Merge field digitável abre vazio
  And o formulário não mostra o que digitei na geração anterior
  And o formulário não mostra o valor do Contrato de origem
```

## Fora deste bug

- Substituir os Merge fields na conferência e no DOCX (BUG0001).
- A faixa e o sublinhado da conferência (BUG0007).
- O endereço visível da rota (BUG0002).
- Apagar ou alterar os valores do Contrato de origem guardados no Template.
- A frase do subtítulo desta página. O humano não definiu o texto novo.
- Quando o download fica disponível (US 0018).
- A página de sucesso depois do download (US 0020).

## Anexos

- Screenshot aprovada do protótipo: nenhuma. O humano não anexou imagem.

## Notas

- Decisão do humano em 2026-12-12: a página de input dos dados dinâmicos abre vazia, para digitar as informações do contrato novo.
- Em 2026-12-12 o humano confirmou a revogação do pré-preenchimento. O PRD F06 versão 4, o System Design versão 8, a US 0017 CA02, a US 0018 CA06 e o protótipo em `#/contracts/new/fill` passaram a abrir vazio. O código do produto ainda copia o valor de origem até esta demanda. O valor continua guardado no Template.
- O subtítulo do protótipo ficou "These are the only details this one needs." A frase que dizia que os valores começam no arquivo saiu. Nenhuma frase nova foi escrita.
- Screenshot aprovada: nenhuma. O mapa de telas marca `#/contracts/new/fill` como pendente, sem imagem.
- A frase que substitui esse subtítulo não foi decidida. Este bug não inventa o texto.
- A US 0018 CA06 e o cenário de aceite do PRD deixam trechos ausentes no enunciado da Bayside, como a Retenção, com o valor do Contrato de origem quando a pessoa não os muda. Com o formulário vazio, esses trechos só entram se a pessoa digitar. Enquanto um Merge field digitável estiver vazio, o download continua indisponível, como a US 0018 já pede. Este bug não muda essa regra.
- Sair no meio continua descartando o que foi digitado nesta geração. O Template permanece. Os valores do Contrato de origem permanecem guardados nele e não aparecem na abertura seguinte.
