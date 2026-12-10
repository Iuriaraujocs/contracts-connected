---
id: "0007"
title: "Confirmar, listar e remover Template no Document Service"
type: technical
status: in-review
priority: alta
created: 2026-12-10
tags: [document-service, sqlite]
attachments: []
depends_on: ["0002", "0005"]
refs:
  - architecture.md#dados
  - architecture.md#padrões-de-desenvolvimento
  - ADR 0001
---

# US 0007 — Confirmar, listar e remover Template no Document Service

## Narrativa

**Como** desenvolvedor do Document Service
**Quero** rotas para confirmar Template com merge_fields, listar com limite e remover com apagar blob
**Para** persistência F05 e base do fluxo F04 no backend

## Critérios de aceitação

```gherkin
Scenario: CA01 — Confirmar persiste template e merge_fields
  Given análise prévia aceita em memória ou payload de confirmação válido com ao menos um campo aceito
  When envio POST de confirmação à API do Document Service
  Then HTTP 201 ou 200 com identificador do template
  And existem linhas em template e merge_field no SQLite de desenvolvimento
  And o blob do DOCX original está armazenado
```

```gherkin
Scenario: CA02 — Título duplicado retorna title_taken
  Given um template já confirmado com título "Alpha"
  When tento confirmar outro template com título "Alpha"
  Then a resposta contém error.code title_taken
  And message em inglês legível
```

```gherkin
Scenario: CA03 — Listagem limitada a 100 itens
  Given mais de 100 templates confirmados inseridos por teste de integração em SQLite /tmp
  When chamo GET de listagem de templates
  Then a resposta contém no máximo 100 itens
```

```gherkin
Scenario: CA04 — Remoção apaga template e merge_fields
  Given um template confirmado com id conhecido
  When envio DELETE ou rota equivalente de remoção
  Then HTTP 204 ou 200
  And não restam linhas desse template nem merge_fields associados no banco
```

```gherkin
Scenario: CA05 — Confirmação sem campo aceito é no_accepted_field
  Given payload de confirmação sem nenhum merge field aceito
  When envio confirmação
  Then error.code é no_accepted_field
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- UI de resumo e Campo adicional (US funcionais).
- Geração DOCX (US 0008).
- Sugestão de nome para trecho marcado à mão (rota separada no AI, integração funcional).

## Anexos

- nenhum

## Notas

- Contrato de erro: `{ "error": { "code", "message" } }` em inglês na message.