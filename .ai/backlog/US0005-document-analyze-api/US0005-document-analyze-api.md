---
id: "0005"
title: "Document Service — análise de DOCX e contrato de erro"
type: technical
status: ready
priority: alta
created: 2026-12-10
tags: [document-service, api]
attachments: []
depends_on: ["0002", "0003"]
refs:
  - architecture.md#padrões-de-desenvolvimento
  - architecture.md#segurança
  - ADR 0001
  - ADR 0005
---

# US 0005 — Document Service — análise de DOCX e contrato de erro

## Narrativa

**Como** desenvolvedor do Document Service
**Quero** rota de análise que valida upload, delega ao AI Service em loopback e devolve erros padronizados
**Para** suportar o fluxo de cadastro sem gravar Template em falha

## Critérios de aceitação

```gherkin
Scenario: CA01 — Análise com Demo retorna Sugestões
  Given o container app em execução
  And um DOCX válido de docs/ com provider demo no corpo
  When envio POST à rota de análise do Document Service em localhost:3001
  Then a resposta é HTTP 200 com JSON de Sugestões
  And nenhuma linha é inserida em template no SQLite
```

```gherkin
Scenario: CA02 — Upload acima de 2 MB é file_unreadable
  Given um arquivo maior que 2 MB rotulado como DOCX
  When envio à rota de análise
  Then a resposta é HTTP 4xx com corpo { "error": { "code": "file_unreadable", "message": "<texto em inglês>" } }
  And o AI Service não é chamado
```

```gherkin
Scenario: CA03 — Falha do AI vira provider_unavailable
  Given o AI Service indisponível ou simulado como falha na suíte de integração
  When envio análise válida ao Document Service
  Then a resposta contém error.code provider_unavailable
  And o SQLite de desenvolvimento não ganha Template
```

```gherkin
Scenario: CA04 — Cliente não expõe AI Service
  Given a documentação OpenAPI ou código das rotas do Document Service
  When verifico as rotas públicas na porta 3001
  Then não existe proxy direto das chaves de Gemini ou Groq
  And as chamadas ao modelo passam apenas por 127.0.0.1:3002 interno ao container
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Tela Vue de cadastro (US 0006 e US funcionais).
- Confirmar Template (US 0007).
- Providers Gemini e Groq reais (US 0009).

## Anexos

- nenhum

## Notas

- CORS_ORIGIN=http://localhost:8080 conforme compose.
- SuperDoc no Document Service para leitura do DOCX nesta US ou na US 0006 conforme divisão da implementação; leitura deve ocorrer antes de chamar o AI.