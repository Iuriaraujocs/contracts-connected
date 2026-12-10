---
us: "0008"
us_ids: ["0008"]
project: contracts-connected
title: "Lote D — Geração DOCX (Merge fields)"
slug: docx-generation-merge
type: technical
source:
  - .ai/backlog/US0008-docx-generation-merge/US0008-docx-generation-merge.md
status: awaiting-qa-start
solution: "Solução 1: POST /templates/:templateId/generate + SuperDoc content controls por tag"
dev_mode: fullstack
base_branch: main
branch: feature/0008-docx-generation-merge
repos: ["."]
worktrees: []
qa_cycles: 0
prs: []
updated: 2026-12-10
---

# Lote D — US 0008

Demanda única: spec e plano conjuntos (somente esta US). Desenvolvimento, QA e PR virão depois, na sequência dos lotes D→E→F→G→H.

## Status

| Campo | Valor |
|---|---|
| Etapa | Spec |
| Aguardando | Humano — autorizar QA (Docker não rodou no dev) |
| Branch | `feature/0008-docx-generation-merge` |
| Modo de desenvolvimento | — |
| Ciclos de QA | 0 |
| Status no backlog | 0008 → in-qa |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-10 | Solução 1 — `/templates/:id/generate`, tags SuperDoc |
| Plano | aprovado | 2026-12-10 | T0–T11; branch feature/0008-docx-generation-merge |
| Desenvolvimento | aprovado | 2026-12-10 | Fullstack; checkout principal; primeiro da fila D→H |
| QA | dispensado | 2026-12-10 | Humano: seguir Lote E sem QA/delivery D agora |
| Pull request | pendente | | |
| Merge manual | pendente | | |

## Orientação do humano

- Lotes D, E, F, G, H com spec única por lote; **criar specs em ordem**; desenvolvimento depois.
- Sequência: D (0008) → E (0012+0013) → F (0014) → G (0015+0016) → H (0017+0018).
- UI nas US funcionais: aderir ao protótipo e System Design; **esta US (0008) é só backend**.

## Nota da aprovação de spec

Spec em conjunto no sentido de lote D (US 0008 isolada). Base `main` pós Lote C.

## Próxima ação

Código na branch `feature/0008-docx-generation-merge` (sem commit). Ver `changes.md`. Autorizar QA no container ou dispensar como lotes anteriores.

## Links

- [0008 no backlog](../../../../backlog/US0008-docx-generation-merge/US0008-docx-generation-merge.md)
- [BACKLOG.md](../../../../backlog/BACKLOG.md)
- [spec.md](./spec.md)
- [plan.md](./plan.md)
- [changes.md](./changes.md)
- [decisions.md](./decisions.md)
- [lessons.md](./lessons.md)

## Jornada

- 2026-12-10 10:10 — entrega — orchestrator — status.changed — → spec-draft — Lote D (US 0008) aberto; specs D–H em sequência, dev depois.
- 2026-12-10 10:32 — entrega — spec-analyst — artifact.written — spec-draft → awaiting-spec-approval — spec.md com Soluções 1–2 (1 recomendada).
- 2026-12-10 10:32 — entrega — orchestrator — approval.requested — awaiting-spec-approval — Escolher solução ou ajuste.
- 2026-12-10 10:35 — entrega — human — approval.granted — awaiting-spec-approval → awaiting-plan-approval — Solução 1 aprovada.
- 2026-12-10 10:35 — entrega — human — approval.granted — awaiting-spec-approval → awaiting-plan-approval — Solução 1 aprovada.
- 2026-12-10 13:42 — entrega — spec-analyst — artifact.written — awaiting-plan-approval — plan.md T0–T11.
- 2026-12-10 13:42 — entrega — orchestrator — approval.requested — awaiting-plan-approval — Aprovar plano Lote D.
- 2026-12-10 14:18 — entrega — human — approval.granted — awaiting-dev-start → in-development — Fullstack Lote D.
- 2026-12-10 14:30 — entrega — developer — artifact.written — in-development → awaiting-qa-start — changes.md; generate route; testes (Docker pendente).
- 2026-12-10 14:30 — entrega — orchestrator — approval.requested — awaiting-qa-start — Autorizar QA.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|