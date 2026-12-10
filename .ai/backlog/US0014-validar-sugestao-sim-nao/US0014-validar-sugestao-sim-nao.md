---
id: "0014"
title: "Validar uma Sugestão por vez com sim ou não"
type: user-story
status: in-spec
priority: alta
created: 2026-12-10
tags: [functional, f03]
attachments: []
depends_on: ["0012", "0013", "0006"]
refs:
  - F03
  - prototype#/templates/new/review
  - system-design/system-design.md#componentes
  - prd/prd.md#f03--validar-uma-sugestão-por-vez-com-sim-ou-não
---

# US 0014 — Validar uma Sugestão por vez com sim ou não

## Narrativa

**Como** Renee Castillo
**Quero** ver o Contrato de origem e decidir, um Merge field sugerido por vez, se a informação muda de contrato para contrato
**Para** definir o que será variável no Template e o que permanece Cláusula travada antes de qualquer confirmação

## Critérios de aceitação

```gherkin
Scenario: CA01 — Um campo por vez com contador N de M
  Given análise concluída com M Sugestões maiores que zero
  When entro em #/templates/new/review
  Then o documento mostra o campo da vez em destaque distinto dos pendentes, aceitos como variáveis e recusados como fixos
  And o painel lateral mostra contador Blank N de M em inglês
  And o painel acompanha a revisão com o trecho da vez visível no documento
  And não há botão separado Confirm and continue nem Finish review
```

```gherkin
Scenario: CA02 — Sim torna variável e avança; não deixa fixo
  Given uma Sugestão com nome já fechado é o campo da vez
  When clico em Yes, this changes
  Then o trecho fica marcado como variável e vejo a descrição
  And a decisão é gravada
  And o painel abre o campo seguinte imediatamente
  When no campo seguinte clico em No, keep it as written
  Then o trecho permanece Cláusula travada no Template futuro
  And avanço ao próximo campo sem etapa extra
```

```gherkin
Scenario: CA03 — Último clique abre resumo
  Given resta apenas uma Sugestão sem decisão
  When clico sim ou não nesse último campo
  Then sou levada a #/templates/new/summary sem botão intermediário de concluir revisão
```

```gherkin
Scenario: CA04 — Sugestão incerta com nome e descrição editáveis
  Given o campo da vez é uma Sugestão incerta com nome e descrição sugeridos
  When edito nome e/ou descrição e clico sim ou não
  Then a decisão usa o texto que está na tela no momento do clique
  And não há escolha nem exibição de tipo de campo
```

```gherkin
Scenario: CA05 — Voltar preserva decisões; clique em destaque reabre campo
  Given já respondi ao menos dois campos
  When uso Voltar ou clico no destaque de um campo já decidido
  Then as decisões anteriores permanecem ao voltar no fluxo
  And posso revalidar o campo clicado mantendo coerência visual dos estados
```

```gherkin
Scenario: CA06 — Provider sem resposta impede esta tela
  Given a análise falhou por provider indisponível (US 0013)
  When tento abrir revisão
  Then não chego a #/templates/new/review com Sugestões
  And permaneço na recuperação descrita em US 0013
```

## Regras de negócio

- Uma decisão por Sugestão; sim aceita Merge field, não mantém Cláusula travada.
- Clicar sim ou não grava e abre o seguinte; no último abre resumo.
- Trocar provider durante revisão não reanalisa (US 0013).
- Interface da Renee em inglês.

## Fora desta US

- Resumo, Campo adicional e salvar (US 0015).
- Cadastro inicial e disparo de análise (US 0012, US 0013).

## Anexos

- Protótipo: `.ai/product/prototype/index.html` (#/templates/new/review). Screenshot aprovada: nenhuma.

## Notas

- Aceitar todos os blanks de uma vez existe só na prévia Preview only; não é escopo desta US.