---
id: "0017"
title: "Escolher Template em card e preencher Merge fields"
type: user-story
status: done
priority: alta
created: 2026-12-10
tags: [functional, f06]
attachments: []
depends_on: ["0016", "0008", "0006"]
refs:
  - F06
  - prototype#/contracts/new
  - prototype#/contracts/new/fill
  - system-design/system-design.md#componentes
  - prd/prd.md#f06--escolher-o-template-em-card-e-preencher-os-merge-fields-juntos
---

# US 0017 — Escolher Template em card e preencher Merge fields

## Narrativa

**Como** Renee Castillo
**Quero** escolher um Template confirmado em card e preencher todos os Merge fields num formulário que abre vazio
**Para** preparar o Subcontrato da Bayside ou outro sem chamar modelo na geração

## Critérios de aceitação

```gherkin
Scenario: CA01 — Modos de trabalho sem login
  Given o app carregado
  When alterno entre configurar template e gerar contrato
  Then não há login, avatar funcional nem link de ajuda como funcionalidade
  And o select de provider permanece visível sem ser usado nesta etapa
```

```gherkin
Scenario: CA02 — Escolha por card leva ao formulário
  Given ao menos um Template confirmado (US 0016)
  When escolho um card em #/contracts/new
  Then vou a #/contracts/new/fill
  And o formulário lista juntos os Merge fields aceitos daquele Template
  And os campos abrem vazios, sem o valor do Contrato de origem usado no cadastro
  And campos do catálogo que não entraram naquele Template não aparecem
```

```gherkin
Scenario: CA03 — Valor por extenso não é digitável
  Given formulário de geração aberto
  When procuro campo para digitar Valor por extenso
  Then não há input editável para Valor por extenso
  And ao alterar valor em moeda o extenso acompanha automaticamente na geração posterior
```

```gherkin
Scenario: CA04 — Avanço só após formulário
  Given preenchi ou revisei os campos do formulário
  When avanço no fluxo de geração
  Then só então posso abrir conferência do documento preenchido (US 0018)
  And a geração não dispara chamada a Gemini, Groq nem Demo
```

```gherkin
Scenario: CA05 — Sair no meio descarta valores digitados desta sessão
  Given alterei valores no formulário sem concluir download
  When saio do fluxo de geração no meio
  Then os valores digitados nesta sessão se perdem
  And o Template confirmado e valores de origem permanecem para nova geração
```

```gherkin
Scenario: CA06 — Sem Template confirmado redireciona ao cadastro
  Given nenhum Template confirmado
  When entro em gerar contrato
  Then sou orientada a cadastrar Template (US 0012) conforme estado vazio (US 0016)
```

## Regras de negócio

- Substituição de Merge fields aceitos em todas as ocorrências, cabeçalho e rodapé; Cláusula travada igual ao Template.
- Geração é substituição mecânica, sem IA.
- Não há lista de Contratos gerados guardada no produto.

## Fora desta US

- Conferência visual e download DOCX (US 0018).
- Confirmação e persistência de Template (US 0015, US 0016).

## Anexos

- Protótipo: `.ai/product/prototype/index.html` (#/contracts/new/fill). Screenshot aprovada: nenhuma.

## Notas

- Cenário Bayside: ela digita no formulário os dados do brief. O campo abre vazio.
- 2026-12-12: o BUG0008 revogou o pré-preenchimento. O CA02 e a narrativa passaram a abrir vazio. A entrega original desta US pré-preenchia. O valor de origem continua guardado no Template.