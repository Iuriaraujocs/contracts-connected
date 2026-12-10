---
id: "0011"
title: "Pipeline CI — lint, test e build no pull request"
type: technical
status: deferred
priority: média
created: 2026-12-10
tags: [ci, github-actions]
attachments: []
depends_on: ["0004"]
refs:
  - architecture.md#qualidade-e-ci
  - project.mdc#comandos-de-verificação
---

# US 0011 — Pipeline CI — lint, test e build no pull request

> **Adiada** em 2026-12-10: fora do escopo imediato. Lint, test e build rodam localmente via Docker conforme `project.mdc`.

## Narrativa

**Como** desenvolvedor do time
**Quero** workflow no GitHub que rode lint, test e build no service app sem chaves de LLM
**Para** gate de qualidade em pull request para main

## Critérios de aceitação

```gherkin
Scenario: CA01 — Workflow dispara em pull_request
  Given arquivo de workflow em .github/workflows/
  When abro um pull request para a branch main
  Then o workflow executa jobs de lint, test e build
```

```gherkin
Scenario: CA02 — Testes usam ambiente isolado
  Given o job de test no CI
  When inspeciono os passos do workflow
  Then APP_ENV=test e SQLITE_PATH apontando para /tmp ou equivalente efêmero estão definidos
  And não há GOOGLE_GENERATIVE_AI_API_KEY nem GROQ_API_KEY com valor real no workflow
```

```gherkin
Scenario: CA03 — Comandos alinhados ao project.mdc
  Given o workflow em execução
  When comparo os comandos com project.mdc
  Then lint equivale a npm run lint
  And test equivale a npm test com variáveis de teste
  And build equivale a npm run build
  And os três executam no contexto Docker ou imagem que reproduz o Dockerfile do monorepo
```

```gherkin
Scenario: CA04 — Falha de lint ou test bloqueia merge via checks
  Given um commit introduzindo violação de lint detectável
  When o workflow roda
  Then o job falha com código de saída diferente de zero
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Hooks locais de pre-commit (fora do MVP).
- Deploy de produção.

## Anexos

- nenhum

## Notas

- CI pode usar docker compose run como no ambiente local ou build da mesma imagem do compose.