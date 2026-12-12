---
id: "BUG0001"
title: "Contrato gerado não substitui os valores"
type: bug
severity: crítica
status: in-review
priority: alta
created: 2026-12-12
tags: [bug, f06, f07]
attachments: []
depends_on: ["0008", "0017", "0018"]
refs:
  - US 0008
  - US 0018
  - F06
  - F07
  - prototype#/contracts/new/fill
  - prototype#/contracts/new/review
  - system-design/system-design.md#mapa-de-telas
---

# BUG 0001 — Contrato gerado não substitui os valores

## Sintoma

No fluxo de geração do Subcontrato, a conferência e o DOCX baixado mostram os dados do Contrato de origem. O arquivo Word é uma cópia desse contrato. Os Merge fields não aparecem trocados pelos valores preenchidos.

## Comportamento esperado

A conferência e o arquivo Word mostram os valores preenchidos em todas as ocorrências visíveis, inclusive cabeçalho e rodapé. Cláusulas travadas permanecem como no Template. Isso restaura o que a US 0018 e a US 0008 já pedem.

## Onde

Conferência do Subcontrato (`prototype#/contracts/new/review`) e o arquivo Word baixado a partir dela. Os valores vêm do formulário (`prototype#/contracts/new/fill`).

## Critérios de aceitação

```gherkin
Scenario: CA01 — Conferência e DOCX mostram os valores preenchidos
  Given um Template confirmado com Merge fields preenchidos no formulário
  And pelo menos um valor preenchido é diferente do valor no Contrato de origem
  When abro a conferência e baixo o arquivo Word
  Then a conferência mostra o valor preenchido em toda ocorrência visível desse Merge field
  And o arquivo Word mostra o mesmo valor preenchido nessas ocorrências
  And quando o Merge field também está no cabeçalho ou no rodapé, essas ocorrências mostram o valor preenchido
  And o Valor por extenso acompanha o valor em moeda preenchido, como a US 0018 e a US 0008 já exigem
```

```gherkin
Scenario: CA02 — Cláusula travada permanece e ocorrência repetida não mistura origem
  Given um trecho recusado na revisão permanece Cláusula travada no Template
  And um mesmo Merge field aceito aparece mais de uma vez no documento
  When preencho esse Merge field com um valor diferente do Contrato de origem e baixo o Word
  Then todas as ocorrências visíveis mostram o valor preenchido
  And a Cláusula travada na conferência e no arquivo Word permanece o texto aprovado no Template
```

```gherkin
Scenario: CA03 — Campo vazio não entrega cópia do Contrato de origem
  Given pelo menos um Merge field obrigatório do formulário está vazio
  When estou na conferência
  Then o download permanece indisponível, como na US 0018
  And o produto não entrega um arquivo Word do Contrato gerado
```

## Fora deste bug

- A faixa "Every blank has a value. You can download the Word file." e o sublinhado dos Merge fields na conferência (BUG0007).
- O formato do endereço, com `#` e `/new` (BUG0002).
- A página de sucesso depois do download (US 0020).
- Guardar histórico de Contratos gerados.
- Regra nova além do que a US 0018 e a US 0008 já pedem.

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- O cenário com os valores da Bayside continua o da US 0018. Este bug não cria outro conjunto de valores.
- O mapa de telas não tem screenshot aprovada desta conferência.
