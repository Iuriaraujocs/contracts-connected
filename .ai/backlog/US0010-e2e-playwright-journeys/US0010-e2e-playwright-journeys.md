---
id: "0010"
title: "E2E Playwright — duas jornadas com Demo"
type: technical
status: deferred
priority: média
created: 2026-12-10
tags: [playwright, e2e]
attachments: []
depends_on: ["0006", "0007", "0008"]
refs:
  - architecture.md#estratégia-de-testes
  - prd/prd.md#cenário-de-aceite
---

# US 0010 — E2E Playwright — duas jornadas com Demo

> **Adiada** em 2026-12-10: fora do escopo imediato. O MVP confia em Vitest e QA manual com Demo.

## Narrativa

**Como** desenvolvedor do time
**Quero** testes Playwright em http://localhost:8080 cobrindo configurar template e gerar DOCX da Bayside com Demo
**Para** proteger o fluxo fechado F01–F07 sem depender de chaves LLM

## Critérios de aceitação

```gherkin
Scenario: CA01 — Jornada configurar template com Demo
  Given container app em execução e provider Demo selecionado
  And um dos DOCX de docs/ disponível para upload na UI
  When executo o spec Playwright da jornada de configurar template até confirmar o Template
  Then o teste passa sem timeout artificial de sono
  And ao final existe template listável na UI ou via API
```

```gherkin
Scenario: CA02 — Jornada gerar contrato Bayside e baixar DOCX
  Given um template confirmado a partir do fluxo Demo ou fixture preparado
  When executo o spec Playwright de gerar contrato preenchendo dados da Bayside do PRD
  Then o teste passa
  And um arquivo .docx é baixado no diretório de download do teste
```

```gherkin
Scenario: CA03 — E2E roda via npm no container ou script documentado
  Given docker compose up -d
  When executo o comando documentado de e2e (ex. npm run test:e2e dentro de app com APP_ENV=test)
  Then Playwright executa contra http://localhost:8080
  And o código de saída é 0 quando os specs acima estão verdes
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- E2E com Gemini ou Groq ao vivo.
- Comparar byte-a-byte cláusulas nos três exemplos (fora do escopo do MVP).

## Anexos

- nenhum

## Notas

- Cenário de aceite Bayside: valores do PRD v3.
- Duas jornadas estáveis conforme architecture.md#estratégia-de-testes.