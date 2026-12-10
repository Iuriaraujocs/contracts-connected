---
id: "0009"
title: "Providers Gemini e Groq na interface AIProvider"
type: technical
status: in-review
priority: média
created: 2026-12-10
tags: [ai-service, llm]
attachments: []
depends_on: ["0003", "0005"]
refs:
  - architecture.md#integrações-externas
  - ADR 0003
  - ADR 0005
---

# US 0009 — Providers Gemini e Groq na interface AIProvider

## Narrativa

**Como** desenvolvedor do AI Service
**Quero** GeminiProvider e GroqProvider com generateText Output.object, maxRetries 0 e mesma interface do Demo
**Para** análise ao vivo quando as chaves estiverem no ambiente

## Critérios de aceitação

```gherkin
Scenario: CA01 — Mesma rota aceita gemini e groq
  Given GOOGLE_GENERATIVE_AI_API_KEY válida no ambiente do container
  And um DOCX pequeno de docs/
  When chamo análise com provider gemini via Document Service
  Then recebo HTTP 200 e JSON válido no schema Zod
  And o teste manual equivalente com GROQ_API_KEY e provider groq também retorna 200 quando a chave está presente
```

```gherkin
Scenario: CA02 — Chave ausente falha como provider_unavailable
  Given variável de chave vazia para o provider escolhido
  When chamo análise com esse provider
  Then o Document Service propaga provider_unavailable ao cliente
  And nenhum Template é gravado
```

```gherkin
Scenario: CA03 — maxRetries zero na chamada SDK
  Given inspeção de código ou teste com mock do SDK
  When GeminiProvider ou GroqProvider invoca generateText
  Then maxRetries está configurado como 0
  And não há fallback automático entre Gemini e Groq
```

```gherkin
Scenario: CA04 — Suíte automatizada não chama APIs ao vivo
  Given docker compose run com APP_ENV=test e npm test no CI local
  When a suíte padrão roda
  Then nenhum teste depende de rede para Google ou Groq
  And providers ao vivo ficam em testes manuais ou opt-in documentados
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Orçamento em dólar ou fila (fora do MVP).
- Troca de modelo sem redeploy além de GEMINI_MODEL e GROQ_MODEL.

## Anexos

- nenhum

## Notas

- Modelos de referência: gemini-2.5-flash e llama-3.3-70b-versatile.
- Segredos só no módulo AI; cliente nunca recebe chave.