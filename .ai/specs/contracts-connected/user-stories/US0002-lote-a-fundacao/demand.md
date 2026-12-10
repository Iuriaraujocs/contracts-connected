---
us: "0002"
us_ids: ["0002", "0003", "0004"]
project: contracts-connected
title: "Lote A — SQLite, AI Demo e ferramentas de qualidade"
slug: lote-a-fundacao
type: technical
source:
  - .ai/backlog/US0002-sqlite-migrations/US0002-sqlite-migrations.md
  - .ai/backlog/US0003-ai-service-demo-catalog/US0003-ai-service-demo-catalog.md
  - .ai/backlog/US0004-quality-eslint-vitest/US0004-quality-eslint-vitest.md
status: done
solution: "Solução 1: Monólito modular — /internal/ai/analyze na 8080, migrações numeradas, facade in-process"
dev_mode: fullstack
base_branch: main
branch: feature/lote-a-fundacao
repos: ["."]
worktrees: []
dev_checkout: main
dev_note: "Humano pediu desenvolvimento no diretório principal do monorepo, sem worktree."
qa_cycles: 0
prs:
  - repo: "."
    url: https://github.com/Iuriaraujocs/contracts-connected/pull/2
    number: 2
updated: 2026-12-10
---

# Lote A — US 0002 + 0003 + 0004

Demanda única: spec, plano, desenvolvimento, QA e PR conjuntos. Rastreio de CAs por US no relatório de QA.

## Status

| Campo | Valor |
|---|---|
| Etapa | Concluída |
| Aguardando | — |
| Branch | `feature/lote-a-fundacao` |
| Checkout | Raiz do monorepo (sem worktree) |
| Modo de desenvolvimento | fullstack |
| Ciclos de QA | 0 |
| Status no backlog | 0002/0003/0004 → done |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-10 | Solução 1. Fixtures: commit dos 3 DOCX em docs/. |
| Plano | aprovado | 2026-12-10 | T1–T9; branch `feature/lote-a-fundacao`. |
| Desenvolvimento | aprovado | 2026-12-10 | Fullstack no diretório principal; sem worktree. |
| QA | dispensado | 2026-12-10 | Humano: pular QA e delivery sem reexecutar testes. |
| Pull request | aberto | 2026-12-10 | https://github.com/Iuriaraujocs/contracts-connected/pull/2 |
| Merge manual | aprovado | 2026-12-10 | PR #2 mergeado. |

## Orientação do humano

- Spec em conjunto para acelerar (0002, 0003, 0004).
- Atenção fiel ao protótipo quando necessário (telas/UX não são foco deste lote; usar protótipo só onde CA ou refs exigirem).
- **2026-12-10:** Se houver layout neste lote ou em tarefas que toquem UI, **aderir ao máximo ao protótipo** (`.ai/product/prototype/`) e ao System Design.

## Próxima ação

Lote A concluído (PR #2).

## Links

- [BACKLOG.md](../../../../backlog/BACKLOG.md)
- [spec.md](./spec.md)
- [decisions.md](./decisions.md)
- [lessons.md](./lessons.md)

## Jornada

- 2026-12-10 06:13 — human — demand.opened — (início) → spec-draft — Lote A 0002+0003+0004 com spec conjunta.
- 2026-12-10 06:24 — spec-analyst — artifact.written — spec-draft → awaiting-spec-approval — spec.md com duas soluções; Solução 1 recomendada.
- 2026-12-10 06:25 — human — approval.granted — awaiting-spec-approval → awaiting-plan-approval — Solução 1; commit dos 3 DOCX em docs/.
- 2026-12-10 06:38 — spec-analyst — artifact.written — awaiting-plan-approval → awaiting-plan-approval — plan.md T1–T9 gravado.
- 2026-12-10 06:40 — human — approval.granted — awaiting-plan-approval → awaiting-dev-start — Plano aprovado.
- 2026-12-10 06:41 — human — approval.granted — awaiting-dev-start → in-development — Fullstack; branch na raiz.
- 2026-12-10 06:44 — human — orientation — in-development — Sem worktree; checkout principal apenas.
- 2026-12-10 06:56 — developer — artifact.written — in-development → awaiting-qa-start — Lote A T1–T9; lint/test/build OK no container.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|