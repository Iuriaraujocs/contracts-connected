---
id: "0002"
title: "SQLite, migrações e guarda de ambiente de teste"
type: technical
status: ready
priority: alta
created: 2026-12-10
tags: [sqlite, document-service]
attachments: []
depends_on: ["0001"]
refs:
  - architecture.md#dados
  - architecture.md#ambientes
  - ADR 0001
---

# US 0002 — SQLite, migrações e guarda de ambiente de teste

## Narrativa

**Como** desenvolvedor do Document Service
**Quero** migrações SQL aplicadas na subida com tabelas template e merge_field, e recusa de subir em teste com banco de desenvolvimento
**Para** persistir Template confirmado com banco isolado na suíte

## Critérios de aceitação

```gherkin
Scenario: CA01 — Migrações sobem banco vazio em desenvolvimento
  Given o container app com volume document-data montado e SQLITE_PATH=/data/app.sqlite
  When o Document Service inicia
  Then existe arquivo /data/app.sqlite com tabela de versão de migração
  And existem tabelas para template e merge_field conforme architecture.md#dados
  And não há Template semeado automaticamente
```

```gherkin
Scenario: CA02 — Testes usam SQLite em /tmp
  Given APP_ENV=test e SQLITE_PATH=/tmp/suite-migrations.sqlite
  When executo docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite-migrations.sqlite app npm test -- --grep "sqlite" ou suíte de migração equivalente
  Then os testes passam
  And o arquivo em /tmp é criado pela suíte e não reutiliza /data/app.sqlite
```

```gherkin
Scenario: CA03 — Recusa APP_ENV=test com caminho de desenvolvimento
  Given APP_ENV=test e SQLITE_PATH=/data/app.sqlite
  When o Document Service tenta iniciar
  Then o processo encerra com erro explícito
  And nenhuma escrita ocorre em /data/app.sqlite
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Rotas HTTP de confirmar ou listar Template (US 0007).
- Seed de DOCX de exemplo como linhas no banco (fixtures ficam em arquivo, não seed).

## Anexos

- nenhum

## Notas

- Driver: `better-sqlite3`; apenas o módulo `documents` do backend abre o banco.