---
us: "0006"
us_ids: ["0006", "0007", "0009"]
project: contracts-connected
title: "Lote C — Vue/SuperDoc, Template persist e providers LLM"
slug: lote-c
type: technical
source:
  - .ai/backlog/US0006-frontend-vue-superdoc/US0006-frontend-vue-superdoc.md
  - .ai/backlog/US0007-template-persist-remove/US0007-template-persist-remove.md
  - .ai/backlog/US0009-gemini-groq-providers/US0009-gemini-groq-providers.md
status: done
solution: "Solução 1: Fatia vertical — upload + analyze + persistência stateless"
dev_mode: fullstack
base_branch: main
branch: feature/lote-c
repos: ["."]
worktrees: []
dev_checkout: main
dev_note: "Humano pediu desenvolvimento no diretório principal do monorepo, sem worktree."
qa_cycles: 0
prs:
  - repo: "."
    url: https://github.com/Iuriaraujocs/contracts-connected/pull/4
    number: 4
updated: 2026-12-10
---

# Lote C — US 0006 + 0007 + 0009

Demanda única: spec conjunta, plano conjunto, desenvolvimento e PR conjuntos (como Lote A). Rastreio de CAs por US no relatório de QA.

## Status

| Campo | Valor |
|---|---|
| Etapa | Concluída |
| Aguardando | — |
| Branch | `feature/lote-c` (após aprovação do plano) |
| Checkout | Raiz do monorepo (sem worktree) |
| Modo de desenvolvimento | fullstack |
| Ciclos de QA | 0 |
| Status no backlog | 0006/0007/0009 → done |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-10 | Solução 1; Demo default no select; `POST /templates` multipart (spec). |
| Plano | aprovado | 2026-12-10 | T0–T12; branch `feature/lote-c`. |
| Desenvolvimento | aprovado | 2026-12-10 | Fullstack; checkout principal. |
| QA | dispensado | 2026-12-10 | Delivery direto; sem relatório formal. |
| Delivery (verificação) | dispensado | 2026-12-10 | Sem teste, lint nem build no delivery. |
| Pull request | mergeado | 2026-12-10 | [#4](https://github.com/Iuriaraujocs/contracts-connected/pull/4) |
| Merge manual | aprovado | 2026-12-10 | Confirmado em `main`. |

## Orientação do humano

- **2026-12-10 — Rejeição humana (pré-QA):** (1) conteúdo principal centralizado como no protótipo; (2) estado de **loading** mais evidente no upload/seleção de arquivo e leitura; (3) **não** rodar `npm run build` até nova ordem — validar só em dev Docker (`docker compose up`); (4) testes: **mock** do SuperDoc em `src/backend/test/setup-mocks.ts` — suíte não invoca `@superdoc/sdk`; rodar `docker compose run --rm … npm test`, não `exec` no container com `npm run dev`.
- Prosseguir após merge do PR #3 (US 0005) na `main`.
- Checkout principal, sem worktree (como Lote A e US 0005).
- **UI (US 0006):** aderir ao máximo ao protótipo (`.ai/product/prototype/`) e ao System Design.
- Critérios do backlog que citam portas `3001`/`3002` ou `VITE_DOCUMENT_API` → reescrever para **8080** e ADR 0007/0008 (referência: spec US 0005 e Lote A).
- Docker/rebuild: seguir subseção **Desenvolvimento** em `.cursor/rules/project.mdc`.

## Nota da aprovação de spec

Spec em conjunto para 0006+0007+0009. Main já contém `POST /templates/analyze` (PR #3).

## Próxima ação

Lote C entregue; merge do PR #4 em `main`.

## Links

- [0006 no backlog](../../../../backlog/US0006-frontend-vue-superdoc/US0006-frontend-vue-superdoc.md)
- [0007 no backlog](../../../../backlog/US0007-template-persist-remove/US0007-template-persist-remove.md)
- [0009 no backlog](../../../../backlog/US0009-gemini-groq-providers/US0009-gemini-groq-providers.md)
- [Spec US 0005 (analyze)](../US0005-document-analyze-api/spec.md)
- [BACKLOG.md](../../../../backlog/BACKLOG.md)
- [Produto](../../../../product/product.md)
- [spec.md](./spec.md)
- [plan.md](./plan.md)

## Jornada

- 2026-12-10 10:38 — orchestrator — demand.opened — (início) → spec-draft — Lote C após merge US 0005.
- 2026-12-10 10:58 — spec-analyst — artifact.written — spec-draft → awaiting-spec-approval — spec.md + design-spec; 3 soluções.
- 2026-12-10 11:00 — human — approval.granted — awaiting-spec-approval → awaiting-plan-approval — Solução 1.
- 2026-12-10 11:05 — spec-analyst — artifact.written — awaiting-plan-approval → awaiting-plan-approval — plan.md T0–T12.
- 2026-12-10 11:08 — human — approval.granted — awaiting-plan-approval → in-development — Plano aprovado; fullstack.
- 2026-12-10 12:10 — human — approval.rejected — in-development → in-development — UX centro, loading, mock SuperDoc; sem build.
- 2026-12-10 12:28 — developer — artifact.written — in-development → in-development — changes.md; correção UX + 52 testes no container.
- 2026-12-10 12:28 — orchestrator — status.changed — in-development → awaiting-qa-start — Dev retornou; aguardando QA.
- 2026-12-10 — delivery — PR #4 aberto e mergeado; US 0006/0007/0009 `done`.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|