---
id: "0020"
title: "Página de sucesso após baixar o Contrato gerado"
type: user-story
status: in-review
priority: média
created: 2026-12-12
tags: [pedido-humano]
attachments: []
depends_on: ["0018", "BUG0001", "BUG0002"]
refs:
  - F07
  - prototype#/contracts/new/review
  - US 0018
---

# US 0020 — Página de sucesso após baixar o Contrato gerado

## Narrativa

**Como** Renee Castillo
**Quero** ver uma página de sucesso depois de baixar o Contrato gerado, com a confirmação e um contador regressivo visível
**Para** voltar à entrada "Set up a template" quando o contador chega a zero, já com o arquivo Word

## Critérios de aceitação

```gherkin
Scenario: CA01 — Download, página de sucesso e volta à entrada
  Given todo Merge field obrigatório tem valor e o download está disponível, como na US 0018
  When baixo o arquivo Word
  Then o arquivo Word é entregue no download
  And a tela seguinte é uma página de sucesso
  And essa página mostra a frase "Downloaded. The file stays with you. We don't keep a list of subcontracts here."
  And a página mostra um contador regressivo visível que começa em 5
  When o contador chega a zero
  Then abre a entrada "Set up a template" em /templates
```

```gherkin
Scenario: CA02 — O contador diminui até zero com o arquivo já entregue
  Given estou na página de sucesso e o arquivo Word já foi entregue
  When observo o contador em leituras sucessivas
  Then o número permanece visível, começa em 5 e diminui até chegar a zero
  And em zero a página de sucesso não permanece
  And a tela aberta é /templates, sem lista de Contratos gerados
```

```gherkin
Scenario: CA03 — Campo vazio não abre a página de sucesso
  Given pelo menos um Merge field obrigatório está vazio
  When estou na conferência
  Then o download permanece indisponível, como na US 0018
  And a página de sucesso não abre
```

## Regras de negócio

- A frase de confirmação é a do estado de download no protótipo, na conferência: "Downloaded. The file stays with you. We don't keep a list of subcontracts here."
- O download do arquivo acontece. Em seguida a página de sucesso fica visível, com o contador.
- O contador é visível, começa em 5 segundos e diminui até zero. Em zero, a entrada aberta é "Set up a template", no path `/templates` definido pelo BUG0002.
- Campo vazio: o download continua indisponível e esta página não abre. O bloqueio em si continua na US 0018.
- Não há lista de Contratos gerados nesta página.

## Fora desta US

- Conteúdo do DOCX (BUG0001).
- Formato das rotas, além do destino `/templates` já definido pelo BUG0002.
- Guardar histórico de Contratos gerados.
- Outros controles nesta página. Não foram pedidos.

## Anexos

- Screenshot aprovada do protótipo: nenhuma.

## Notas

- Pedido do humano fora do PRD. A página de sucesso não existe no protótipo. A frase é reutilizada do estado de download em `prototype#/contracts/new/review`.
- Decisão do humano em 2026-12-12: o contador dura 5 segundos.
- Sair da página antes de zero não foi pedido. Não há controle para isso.
