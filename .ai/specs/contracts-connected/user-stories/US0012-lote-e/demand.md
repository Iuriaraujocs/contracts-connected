---
us: "0012"
us_ids: ["0012", "0013"]
project: contracts-connected
title: "Lote E — F01 cadastro + F02 provider e análise"
slug: lote-e
type: user-story
source:
  - .ai/backlog/US0012-cadastrar-contrato-origem/US0012-cadastrar-contrato-origem.md
  - .ai/backlog/US0013-provider-canto-pagina/US0013-provider-canto-pagina.md
status: awaiting-qa-start
solution: "Solução 1: amostra Demo no backend + standIn no POST /templates/analyze"
dev_mode: fullstack
base_branch: main
branch: feature/0012-lote-e
repos: ["."]
worktrees: []
qa_cycles: 0
prs: []
updated: 2026-12-10
---

# Lote E — US 0012 + 0013

Demanda única: spec conjunta F01+F02. Desenvolvimento depois da fila de specs D–H.

## Status

| Campo | Valor |
|---|---|
| Etapa | Desenvolvimento |
| Aguardando | QA/delivery adiados (mesmo critério Lote D) |
| Branch | `feature/0012-lote-e` |
| Modo de desenvolvimento | fullstack |
| Ciclos de QA | 0 |
| Status no backlog | 0012/0013 → in-qa |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-10 | Solução 1; P1–P5: aviso sem bloquear; UNIQUE case-sensitive; stubs OK; Demo default; RF20/CA07 |
| Plano | aprovado | 2026-12-10 | T0–T12 |
| Desenvolvimento | aprovado | 2026-12-10 | Fullstack; QA D dispensado |
| QA | pendente | | |
| Pull request | pendente | | |
| Merge manual | pendente | | |

## Orientação do humano

- Specs D→H em ordem; planos e dev depois.
- UI: protótipo + System Design.
- Lote D (0008) spec aprovada; ainda não implementada.

## Próxima ação

Ver `changes.md`. Branch inclui worktree com Lote D não mergeado. Próximo: F ou QA em lote.

## Links

- [spec.md](./spec.md)
- [design-spec.md](./design-spec.md)
- [prototypes/](./prototypes/)
- [BACKLOG.md](../../../../backlog/BACKLOG.md)

## Jornada

- 2026-12-10 11:15 — entrega — orchestrator — status.changed — → spec-draft — Lote E aberto (0012+0013).
- 2026-12-10 11:43 — entrega — spec-analyst — artifact.written — spec-draft → awaiting-spec-approval — spec, design-spec, prototypes.
- 2026-12-10 11:43 — entrega — orchestrator — approval.requested — awaiting-spec-approval — Solução e P1–P5.
- 2026-12-10 11:48 — entrega — human — approval.granted — awaiting-spec-approval → awaiting-plan-approval — Solução 1; defaults P1–P5 da spec.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|