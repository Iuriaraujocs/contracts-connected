---
id: "0004"
title: "Ferramentas de qualidade e scripts npm no container"
type: technical
status: ready
priority: alta
created: 2026-12-10
tags: [eslint, prettier, vitest]
attachments: []
depends_on: ["0001"]
refs:
  - architecture.md#estratégia-de-testes
  - architecture.md#qualidade-e-ci
---

# US 0004 — Ferramentas de qualidade e scripts npm no container

## Narrativa

**Como** desenvolvedor do monorepo
**Quero** ESLint, Prettier, Vitest e scripts npm test, lint e build executando dentro do container app
**Para** o QA e o delivery usarem os comandos de project.mdc desde cedo

## Critérios de aceitação

```gherkin
Scenario: CA01 — Lint no container
  Given o container app buildado pelo compose
  When executo docker compose run --rm app npm run lint
  Then o comando termina com código de saída 0
```

```gherkin
Scenario: CA02 — Testes unitários com ambiente de teste
  Given APP_ENV=test e SQLITE_PATH=/tmp/suite.sqlite
  When executo docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
  Then o comando termina com código de saída 0
  And a suíte usa Vitest
```

```gherkin
Scenario: CA03 — Build de web e services
  Given o monorepo na raiz
  When executo docker compose run --rm app npm run build
  Then o comando termina com código de saída 0
  And o cliente Vue compila (vue-tsc ou equivalente no script de lint do web)
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Pipeline GitHub Actions (US 0011, adiada).
- Testes Playwright (US 0010, adiada).
- Cobertura completa de regras de negócio (US funcionais futuras).

## Anexos

- nenhum

## Notas

- Prettier na formatação; lockfile commitado.
- Testes da suíte não chamam Gemini nem Groq ao vivo.