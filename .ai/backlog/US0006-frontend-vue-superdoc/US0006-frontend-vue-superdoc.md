---
id: "0006"
title: "Cliente Vue, Tailwind e SuperDoc com select de provider"
type: technical
status: in-review
priority: alta
created: 2026-12-10
tags: [frontend, superdoc]
attachments: []
depends_on: ["0001", "0005"]
refs:
  - architecture.md#visão-de-componentes
  - system-design/system-design.md
  - ADR 0004
---

# US 0006 — Cliente Vue, Tailwind e SuperDoc com select de provider

## Narrativa

**Como** desenvolvedor frontend
**Quero** `src/frontend` com Vue 3, Tailwind 4, SuperDoc para inspecionar o Word e select Gemini/Groq/Demo sempre visível
**Para** a Renee ver o documento e escolher provider antes das US funcionais de revisão

## Critérios de aceitação

```gherkin
Scenario: CA01 — Cliente sobe na porta publicada
  Given docker compose up -d na raiz
  When abro http://localhost:8080 no navegador ou via curl
  Then a aplicação Vue responde
  And o build usou VITE_DOCUMENT_API apontando para http://localhost:3001
```

```gherkin
Scenario: CA02 — SuperDoc renderiza DOCX de exemplo
  Given a tela de configuração de template carregada
  When a usuária seleciona um DOCX válido de docs/ na UI
  Then o SuperDoc exibe o conteúdo do Word na área de inspeção
  And o texto de interface visível está em inglês
```

```gherkin
Scenario: CA03 — Select de provider no canto
  Given qualquer tela do fluxo de configurar template ou gerar contrato
  When inspeciono o DOM ou snapshot de teste de componente
  Then existem opções Gemini, Groq e Demo no select
  And o select permanece visível sem ser etapa obrigatória do passo a passo
```

```gherkin
Scenario: CA04 — Análise dispara com provider do corpo
  Given um DOCX carregado e provider Demo selecionado
  When a usuária dispara a ação de análise na tela inicial
  Then o cliente chama o Document Service em localhost:3001 com provider demo
  And não chama localhost:3002 diretamente
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Revisão sim/não campo a campo (US funcional).
- Geração de contrato (US 0008 e funcionais).
- Provider padrão inicial (pergunta em aberto da arquitetura; implementação pode usar placeholder até decisão).

## Anexos

- nenhum

## Notas

- Tokens visuais de `.ai/product/system-design/system-design.md`; sem kit PrimeVue.
- AI Service nunca importado no bundle do cliente.