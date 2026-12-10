---
id: "0015"
title: "Resumir revisão, Campo adicional e confirmar Template"
type: user-story
status: in-spec
priority: alta
created: 2026-12-10
tags: [functional, f04]
attachments: []
depends_on: ["0014", "0007", "0003"]
refs:
  - F04
  - prototype#/templates/new/summary
  - prototype#/templates/new/ready
  - system-design/system-design.md#mapa-de-telas
  - prd/prd.md#f04--resumir-a-revisão-marcar-campo-adicional-e-confirmar-o-template
---

# US 0015 — Resumir revisão, Campo adicional e confirmar Template

## Narrativa

**Como** Renee Castillo
**Quero** ver o resumo das variáveis, fixos e Campos adicionais, marcar trechos extras se precisar, e salvar o Template
**Para** ter um Template confirmado com Merge fields aceitos e Cláusulas travadas prontos para gerar Subcontratos

## Critérios de aceitação

```gherkin
Scenario: CA01 — Resumo após revisão
  Given concluí a revisão sim/não (US 0014) ou cheguei sem Sugestões por análise vazia (US 0013)
  When abro #/templates/new/summary
  Then vejo contagens de campos variáveis, fixos e Campos adicionais
  And posso voltar à revisão com as decisões já tomadas preservadas
```

```gherkin
Scenario: CA02 — Campo adicional por clique no trecho
  Given estou no resumo com o documento visível
  When clico um trecho que ainda não é Merge field aceito
  Then posso definir Campo adicional apenas com nome e descrição, sem tipo
  And a sugestão de nome e descrição usa o provider do canto (US 0013)
  When a sugestão do trecho marcado à mão falha
  Then posso digitar nome e descrição manualmente e o que já foi analisado permanece
```

```gherkin
Scenario: CA03 — Salvar exige ao menos um campo aceito
  Given no resumo não há nenhum Merge field aceito (variável ou Campo adicional)
  When tento salvar o Template
  Then a confirmação não acontece
  And permaneço no resumo com orientação em inglês
  When há ao menos um campo aceito e Título único
  And aciono salvar
  Then o Template passa a existir como confirmado
  And sou levada a #/templates/new/ready
```

```gherkin
Scenario: CA04 — Título duplicado na confirmação
  Given decisões de campos preservadas no resumo
  And o Título conflita com Template confirmado existente
  When tento salvar
  Then vejo aviso humano em inglês
  And ajusto o Título sem perder decisões de campos já tomadas
```

```gherkin
Scenario: CA05 — Template pronto oferece dois caminhos
  Given acabei de confirmar um Template em #/templates/new/ready
  When leio as ações disponíveis
  Then posso seguir para gerar um contrato (US 0017)
  And posso cadastrar outro Template novo (US 0012) sem remover o que acabei de confirmar
```

```gherkin
Scenario: CA06 — Sair antes de salvar descarta cadastro
  Given estou no resumo sem ter salvado
  When abandono o fluxo antes de salvar
  Then o cadastro não entra na listagem de Templates confirmados
```

## Regras de negócio

- Campo adicional nasce de Sugestão incerta já ajustada ou trecho marcado no resumo; sem tipo.
- Template confirmado fixa nome, descrição e trecho dos Merge fields; mudar definição exige novo cadastro a partir de documento.
- Na geração ela altera valores, não definição de campo.
- Título único entre confirmados (mesma regra US 0012).

## Fora desta US

- Persistência após reinício e remoção na escolha (US 0016, F05).
- Geração e formulário (US 0017, F06).

## Anexos

- Protótipo: `.ai/product/prototype/index.html` (#/templates/new/summary, #/templates/new/ready). Screenshot aprovada: nenhuma.

## Notas

- Após salvar, alterar Merge field do Template confirmado não é MVP; novo cadastro substitui essa necessidade.