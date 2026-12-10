---
us: "0017"
us_ids: ["0017", "0018"]
project: contracts-connected
title: "Lote H — F06 preencher + F07 conferir/baixar"
slug: lote-h
type: user-story
source:
  - .ai/backlog/US0017-escolher-template-preencher-campos/US0017-escolher-template-preencher-campos.md
  - .ai/backlog/US0018-conferir-baixar-docx/US0018-conferir-baixar-docx.md
status: awaiting-qa-start
solution: "Solução 1: SuperDoc na conferência + POST /templates/:id/generate (Lote D)"
dev_mode: fullstack
base_branch: main
branch: feature/0017-lote-h
repos: ["."]
worktrees: []
qa_cycles: 0
prs: []
updated: 2026-12-10
---

# Lote H — US 0017 + 0018

Último lote da fila D–H de specs.

## Status

| Campo | Valor |
|---|---|
| Etapa | Plano |
| Aguardando | Humano — autorizar desenvolvimento (último da fila; integra Lote D) |
| Branch | `feature/0017-lote-h` |
| Status no backlog | 0017/0018 → in-spec |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-10 | Solução 1 |
| Plano | aprovado | 2026-12-10 | H-T0–H-T13 + H-B0 |
| Desenvolvimento | pendente | | |
| QA | pendente | | |
| Pull request | pendente | | |
| Merge manual | pendente | | |

## Links

- [spec.md](./spec.md)
- [plan.md](./plan.md)
- [design-spec.md](./design-spec.md)
- [Lote D generate](../US0008-docx-generation-merge/spec.md)

## Próxima ação

Fila D–H fechada em spec+plano. Desenvolver H após G (e Lote D na base para generate).

## Jornada

- 2026-12-10 13:18 — spec-analyst — artifact.written — → awaiting-spec-approval — Lote H.
- 2026-12-10 14:11 — spec-analyst — artifact.written — awaiting-plan-approval — plan.md H-T0–H-T13.
- 2026-12-10 14:12 — orchestrator — approval.requested — awaiting-plan-approval — Aprovar plano Lote H.
- 2026-12-10 14:15 — human — approval.granted — awaiting-plan-approval → awaiting-dev-start — Plano H aprovado.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|