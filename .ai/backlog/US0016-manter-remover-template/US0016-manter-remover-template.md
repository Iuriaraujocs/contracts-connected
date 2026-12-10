---
id: "0016"
title: "Manter e remover Template confirmado"
type: user-story
status: in-spec
priority: alta
created: 2026-12-10
tags: [functional, f05]
attachments: []
depends_on: ["0015", "0007"]
refs:
  - F05
  - prototype#/templates/new/ready
  - prototype#/contracts/new
  - system-design/system-design.md#mapa-de-telas
  - prd/prd.md#f05--manter-e-remover-o-template-confirmado
---

# US 0016 — Manter e remover Template confirmado

## Narrativa

**Como** Renee Castillo
**Quero** que cada Template que confirmei continue disponível neste computador e poder removê-lo da escolha
**Para** gerar Subcontratos depois de reiniciar o app, nesta Empreiteira, sem login, e limpar Templates que não uso mais

## Critérios de aceitação

```gherkin
Scenario: CA01 — Template persiste após reinício
  Given confirmei um Template (US 0015) com Título "Lakewood concrete"
  When reinicio o app ou recarrego o navegador neste computador
  And entro no modo gerar contrato em #/contracts/new
  Then o Template "Lakewood concrete" aparece como card na escolha
  And cadastros abandonados antes de salvar não aparecem
```

```gherkin
Scenario: CA02 — Escolha só lista Templates confirmados
  Given existem zero Templates confirmados
  When abro #/contracts/new
  Then vejo estado vazio com caminho para cadastrar Template (US 0012)
  And não há cards de cadastros incompletos
```

```gherkin
Scenario: CA03 — Remover Template da escolha
  Given um Template confirmado listado em #/contracts/new
  When aciono remover nesse card
  Then o Template deixa de aparecer na escolha
  And o Título deixa de ocupar a regra de unicidade entre confirmados
  And DOCX já baixados anteriormente permanecem comigo fora do produto
```

```gherkin
Scenario: CA04 — Múltiplos Templates como cards distintos
  Given dois Templates confirmados com Títulos diferentes
  When abro #/contracts/new
  Then cada um aparece em card próprio com Título, Categoria se houver e quantidade de campos a preencher
  And a tela não exibe três documentos de exemplo lado a lado
```

## Regras de negócio

- Persistência local para uma Empreiteira, sem login.
- Remover Template não apaga arquivos já baixados pela Renee.
- Não há lista de Contratos gerados no produto.

## Fora desta US

- Confirmar Template e resumo (US 0015).
- Preencher formulário e gerar DOCX (US 0017, US 0018).

## Anexos

- Protótipo: `.ai/product/prototype/index.html` (#/contracts/new). Screenshot aprovada: nenhuma.

## Notas

- Limite de listagem técnica (100 itens) vem da US 0007; a Renee vê cards conforme API retorna.