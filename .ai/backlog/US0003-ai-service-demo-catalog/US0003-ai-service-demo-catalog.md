---
id: "0003"
title: "AI Service com DemoProvider e catálogo publicado"
type: technical
status: ready
priority: alta
created: 2026-12-10
tags: [ai-service, demo, zod]
attachments: []
depends_on: ["0001"]
refs:
  - architecture.md#integrações-externas
  - architecture.md#segurança
  - ADR 0002
  - ADR 0003
  - ADR 0005
---

# US 0003 — AI Service com DemoProvider e catálogo publicado

## Narrativa

**Como** desenvolvedor do AI Service
**Quero** o serviço em loopback com catálogo estático, schema Zod de saída e DemoProvider válido para os três DOCX de docs/
**Para** exercitar análise e sugestão sem chave de API ao vivo

## Critérios de aceitação

```gherkin
Scenario: CA01 — Catálogo publicado no path da arquitetura
  Given o repositório com src/backend/modules/ai/catalog/published.json (ou path equivalente acordado na implementação)
  When leio o arquivo
  Then contém a lista de Merge fields do desafio (cerca de 24 entradas)
  And o AI Service carrega esse arquivo na subida sem tabela SQLite
```

```gherkin
Scenario: CA02 — DemoProvider devolve objeto Zod válido para cada fixture
  Given os arquivos docs/subcontract-gulfstream-mechanical.docx, docs/subcontract-summit-ridge-electric.docx e docs/subcontract-palmetto-drywall.docx
  When chamo a rota de análise do AI Service em 127.0.0.1:3002 com provider demo para cada fixture
  Then a resposta HTTP é 200
  And o corpo valida contra o schema Zod de Sugestões
  And não há chamada de rede externa
```

```gherkin
Scenario: CA03 — Teto de texto extraído sem chamar modelo ao vivo
  Given um payload de análise cujo texto extraído excede 8000 caracteres
  When envio à rota de análise do AI Service
  Then a resposta é erro com código provider_unavailable ou equivalente na borda HTTP do AI Service
  And Gemini e Groq não são invocados (maxRetries 0 e sem provider ao vivo na suíte)
```

```gherkin
Scenario: CA04 — Resposta fora do schema é falha de provider
  Given um teste unitário que simula corpo inválido do modelo
  When o AI Service processa a resposta
  Then o desfecho é provider_unavailable
  And nenhum DOCX é gravado pelo AI Service
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- GeminiProvider e GroqProvider (US 0009).
- Cliente Vue e select de provider (US 0006).
- Integração Document→AI na rota de produto (US 0005).

## Anexos

- nenhum

## Notas

- Interface `AIProvider` com implementação `DemoProvider` sem variável de chave.
- Instrução fixa de prompt e allow-list conforme ADR 0005; modelo sem ferramenta.