---
id: "0013"
title: "Receber Sugestões com provider no canto da página"
type: user-story
status: in-spec
priority: alta
created: 2026-12-10
tags: [functional, f02]
attachments: []
depends_on: ["0003", "0005", "0006", "0009", "0012"]
refs:
  - F02
  - prototype#/templates/new
  - prototype#/templates/new/analysis
  - prototype#/templates/new/review
  - prototype#/contracts/new
  - system-design/system-design.md#componentes
  - prd/prd.md#f02--receber-sugestões-com-o-provider-no-canto-da-página
---

# US 0013 — Receber Sugestões com provider no canto da página

## Narrativa

**Como** Renee Castillo
**Quero** escolher Gemini, Groq ou Demo num select sempre visível no canto, usado só quando o modelo é chamado
**Para** obter Sugestões de Merge fields na análise sem tornar o provider uma etapa do passo a passo, e retomar após falha sem perder arquivo nem Título

## Critérios de aceitação

```gherkin
Scenario: CA01 — Select visível nos dois modos
  Given o app em http://localhost:8080
  When navego pelo modo configurar template ou gerar contrato
  Then o select Read files with com Gemini, Groq e Demo permanece no canto superior, fora do passo a passo numerado
  And os textos de interface permanecem em inglês
```

```gherkin
Scenario: CA02 — Demo percorre análise até Sugestões
  Given Contrato de origem válido cadastrado (US 0012) com select em Demo
  When a análise do documento termina com sucesso
  Then recebo uma ou mais Sugestões, cada uma com trecho, nome e descrição
  And nenhuma Sugestão expõe tipo de campo
  And posso seguir para revisão sim/não (US 0014)
```

```gherkin
Scenario: CA03 — Gemini ou Groq sem resposta interrompe com recuperação
  Given arquivo e Título preservados em #/templates/new após falha de provider
  And o select estava em Gemini ou Groq
  When o modelo não responde na análise
  Then o fluxo para com mensagem humana em inglês
  And Título, Categoria e arquivo permanecem na tela
  And ao trocar o select e disparar análise novamente posso continuar sem redigitar Título nem reenviar manualmente o arquivo se o produto os manteve
```

```gherkin
Scenario: CA04 — Troca de provider no meio da revisão não reanalisa
  Given estou em #/templates/new/review com ao menos uma decisão sim/não já gravada
  When altero o select de Demo para Groq sem sair da revisão
  Then as decisões já tomadas permanecem
  And nenhuma nova análise automática é disparada só pela troca do select
```

```gherkin
Scenario: CA05 — Análise vazia leva a marcar à mão no resumo
  Given select Demo e arquivo válido
  When a análise responde com zero Sugestões
  Then não há pergunta sim/não na revisão
  And sou direcionada ao resumo (US 0015) onde posso marcar trechos para Campo adicional
  And isso é distinto de provider sem resposta
```

```gherkin
Scenario: CA06 — Geração de contrato não chama modelo
  Given estou no modo gerar contrato em #/contracts/new/fill
  When preencho campos e avanço
  Then o select continua visível
  And nenhuma chamada de modelo é feita nessa etapa nem na conferência subsequente
```

```gherkin
Scenario: CA07 — Demo em Word que não é um dos três exemplos
  Given o select está em Demo
  And escolhi um arquivo .doc ou .docx cujo nome não é subcontract-gulfstream-mechanical.docx, subcontract-summit-ridge-electric.docx nem subcontract-palmetto-drywall.docx
  When a análise termina com sucesso
  Then o fluxo segue pela revisão e pode chegar ao Template confirmado
  And as Sugestões vêm da leitura de amostra (stand-in), não do texto daquele arquivo
  And a revisão mostra, em inglês, que a leitura é uma amostra e que as palavras do arquivo não foram abertas
```

## Regras de negócio

- O valor do select só entra ao analisar documento, ao tentar de novo após falha e ao sugerir nome/descrição de campo incerto ou trecho marcado à mão (US 0015).
- A análise compara um documento contra o catálogo publicado; só sugere Merge fields, não reescreve Cláusula travada.
- Retenção e Data de vigência podem aparecer como Sugestão quando o documento as traz, mesmo fora do catálogo.
- Valor por extenso acompanha moeda; não é campo digitado.
- Campo do catálogo ausente naquele documento fica de fora das Sugestões.
- Mesmo Merge field cobre todas as ocorrências no corpo, cabeçalho e rodapé.
- Nada vira Template até confirmação (US 0015).

## Fora desta US

- Layout e ordem da tela de cadastro (US 0012).
- UI de um campo por vez na revisão (US 0014).
- Implementação interna do catálogo e schema (US técnicas 0003, 0005, 0009).

## Anexos

- Protótipo: `.ai/product/prototype/index.html`. Screenshot aprovada: nenhuma.

## Notas

- Pergunta em aberto do PRD: provider selecionado por padrão (Gemini, Groq ou Demo). A prévia abre em Demo.
- Word fora dos três nomes de `docs/` com Demo: mesma regra da prévia (rodada 3), agora critério desta US (CA07). Gemini e Groq continuam lendo o arquivo de verdade.