---
id: "0001"
title: "Scaffold do monorepo e container único"
type: technical
status: ready
priority: alta
created: 2026-12-10
tags: [docker, monorepo]
attachments: []
depends_on: []
refs:
  - architecture.md#repositórios
  - architecture.md#ambientes
  - architecture.md#serviços-docker
  - ADR 0001
  - ADR 0006
---

# US 0001 — Scaffold do monorepo e container único

## Narrativa

**Como** desenvolvedor do time
**Quero** um monorepo npm com `docker compose up -d` subindo cliente, Document Service e AI Service num único container
**Para** ter a base de runtime e saúde alinhada à arquitetura antes das features de produto

## Critérios de aceitação

```gherkin
Scenario: CA01 — Monorepo com workspaces npm
  Given o repositório recém-clonado na raiz do monorepo
  When listo o package.json da raiz
  Then existem workspaces npm para src/frontend e src/backend
  And cada workspace tem package.json próprio com script de start ou build referenciável pelo root
```

```gherkin
Scenario: CA02 — Container sobe do zero
  Given não há container app em execução
  When executo docker compose up -d na raiz do monorepo
  Then o service app fica healthy ou em execução sem reinício em loop
  And o cliente responde em http://localhost:8080 com código HTTP 2xx ou 3xx
```

```gherkin
Scenario: CA03 — Saúde do Document Service inclui AI no loopback
  Given o container app em execução após docker compose up -d
  When faço GET http://localhost:3001/health
  Then a resposta é HTTP 200
  And o corpo indica que o AI Service em 127.0.0.1:3002 está alcançável
```

```gherkin
Scenario: CA04 — Porta 3002 não publicada no host
  Given o container app em execução
  When tento conectar em localhost:3002 a partir do host
  Then a conexão não é aceita pelo compose (porta não publicada)
```

```gherkin
Scenario: CA05 — Variáveis documentadas sem segredo
  Given o repositório na raiz do monorepo
  When abro .env.example
  Then GOOGLE_GENERATIVE_AI_API_KEY e GROQ_API_KEY aparecem sem valor real
  And não existe variável AI_SERVICE_URL documentada para apontar o AI Service fora do loopback
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Schema SQLite e migrações (US 0002).
- DemoProvider e catálogo (US 0003).
- Rotas de produto além de saúde (US 0005 em diante).

## Anexos

- nenhum

## Notas

- Base da imagem: `node:22-bookworm` (módulo nativo do `better-sqlite3`).
- Um processo no container escuta 8080 (web), 3001 (document) e 127.0.0.1:3002 (ai).
- Layout do backend (referência, não contrato rígido): `src/backend/modules/{documents,ai,contracts}/`, `src/backend/shared/`, `src/backend/app.ts`.