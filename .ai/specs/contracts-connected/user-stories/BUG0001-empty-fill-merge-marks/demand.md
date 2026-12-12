---
us: "BUG0001"
us_ids: ["BUG0001", "BUG0007", "BUG0008"]
project: contracts-connected
title: "Formulário vazio, valores preenchidos no DOCX e marcas da conferência"
slug: empty-fill-merge-marks
type: bug
source:
  - .ai/backlog/BUG0001-contrato-gerado-nao-substitui-valores/BUG0001-contrato-gerado-nao-substitui-valores.md
  - .ai/backlog/BUG0007-conferencia-faixa-e-sublinhado/BUG0007-conferencia-faixa-e-sublinhado.md
  - .ai/backlog/BUG0008-formulario-abre-com-dados-do-template/BUG0008-formulario-abre-com-dados-do-template.md
status: in-delivery
solution: "Solução 1: Troca efêmera no SuperDoc, blob original intacto"
dev_mode: fullstack
base_branch: main
branch: feature/bug-backlog-format
repos: ["."]
worktrees: []
qa_cycles: 0
prs: []
updated: 2026-12-12
---

# BUG 0001 + BUG 0007 + BUG 0008 — Formulário vazio, valores e marcas

Spec conjunta. Checkout principal, sem worktree. A branch de integração é `main`. O git deste checkout está em `feature/bug-backlog-format`; esta fase não abre branch.

## Status

| Campo | Valor |
|---|---|
| Etapa | Delivery |
| Aguardando | Entrega pelo delivery-engineer (commit, push e PR) |
| Branch | `feature/bug-backlog-format` |
| Modo de desenvolvimento | fullstack, checkout principal |
| Ciclos de QA | 0 |
| Status do item no backlog | in-review |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-12 | Solução 1. Pré-preenchimento revogado e artefatos alinhados. |
| Plano | aprovado | 2026-12-12 | T1–T5. Checkout principal, branch `feature/bug-backlog-format`. |
| Desenvolvimento | aprovado | 2026-12-12 | Testes pelo orquestrador: `npm test` 197/197, `test:superdoc` 3/3, eslint + `vue-tsc` verdes. Prettier com 51 arquivos pré-existentes fora da demanda. |
| QA | dispensado | 2026-12-12 | O humano aprovou o desenvolvimento e mandou direto para o delivery, sem testes por parte do delivery. |
| Pull request | em curso | | |
| Merge manual | pendente | | |

## Orientação do humano

Texto como chegou:

```
trabalhe em spec conjunta
developer roda em dev mode, comandos lint e tests roda só no final de ciclo de implementação,
QA testa apenas sintaxe
delivery só commita, push, abre Pull Request e atualiza docs necessarias
trabalhe no diretorio principal, e não em worktree
```

O terceiro defeito entrou na mesma spec antes do arquivo de backlog. O BUG0008 foi aberto em paralelo e aprovado em 2026-12-12: todo Merge field digitável abre vazio, inclusive Retenção e os trechos ausentes no enunciado da Bayside.

## Próxima ação

Delivery-engineer: commitar a partir de `changes.md`, push da branch `feature/bug-backlog-format` e abrir o pull request para `main`. Não roda testes e não faz merge. Depois do merge manual, o acompanhamento marca BUG0001, BUG0007 e BUG0008 como `done`.

## Links

- [BUG0001 no backlog](../../../../backlog/BUG0001-contrato-gerado-nao-substitui-valores/BUG0001-contrato-gerado-nao-substitui-valores.md)
- [BUG0007 no backlog](../../../../backlog/BUG0007-conferencia-faixa-e-sublinhado/BUG0007-conferencia-faixa-e-sublinhado.md)
- [BUG0008 no backlog](../../../../backlog/BUG0008-formulario-abre-com-dados-do-template/BUG0008-formulario-abre-com-dados-do-template.md)
- [BACKLOG.md](../../../../backlog/BACKLOG.md)
- [Produto](../../../../product/product.md)
- [spec.md](./spec.md)
- [design-spec.md](./design-spec.md)
- [prototypes/](./prototypes/)
- [plan.md](./plan.md)
- [changes.md](./changes.md)
- [decisions.md](./decisions.md)
- [lessons.md](./lessons.md)
- [qa/](./qa/)
- [delivery/](./delivery/)

## Jornada

- 2026-12-12 04:13 — entrega — spec-analyst — artifact.written — → awaiting-spec-approval — Spec conjunta, design spec e capturas do protótipo.
- 2026-12-12 04:13 — entrega — orchestrator — status.changed — → awaiting-spec-approval — Spec pronta para a escolha da solução.
- 2026-12-12 04:13 — entrega — orchestrator — backlog.status — ready → in-spec — BUG0001, BUG0007 e BUG0008 em spec.
- 2026-12-12 04:13 — entrega — orchestrator — approval.requested — awaiting-spec-approval → awaiting-spec-approval — Pedida a escolha da solução.
- 2026-12-12 04:23 — entrega — human — approval.granted — awaiting-spec-approval → awaiting-spec-approval — Solução 1 aprovada. Pré-preenchimento revogado nos artefatos.
- 2026-12-12 04:33 — entrega — spec-analyst — artifact.written — awaiting-spec-approval → awaiting-plan-approval — Plano da Solução 1, T1–T5.
- 2026-12-12 04:33 — entrega — orchestrator — status.changed — awaiting-spec-approval → awaiting-plan-approval — Plano pronto para aprovação.
- 2026-12-12 04:33 — entrega — orchestrator — approval.requested — awaiting-plan-approval → awaiting-plan-approval — Pedida a aprovação do plano.
- 2026-12-12 04:35 — entrega — human — approval.granted — awaiting-plan-approval → awaiting-dev-start — Plano T1–T5 aprovado.
- 2026-12-12 04:35 — entrega — orchestrator — status.changed — awaiting-plan-approval → awaiting-dev-start — Aguardando o modo de desenvolvimento.
- 2026-12-12 04:35 — entrega — orchestrator — backlog.status — in-spec → in-development — BUG0001, BUG0007 e BUG0008 em desenvolvimento.
- 2026-12-12 04:35 — entrega — orchestrator — approval.requested — awaiting-dev-start → awaiting-dev-start — Pedida a escolha do modo.
- 2026-12-12 04:36 — entrega — human — approval.granted — awaiting-dev-start → in-development — Fullstack no checkout principal, sem worktree.
- 2026-12-12 08:14 — entrega — human — approval.granted — in-development → in-development — Desenvolvimento aprovado. Testes da sessão: `npm test` 197/197, `test:superdoc` 3/3, eslint + `vue-tsc` verdes.
- 2026-12-12 08:14 — entrega — orchestrator — status.changed — → in-delivery — Demanda em delivery; delivery não roda testes por instrução do humano.
- 2026-12-12 08:14 — entrega — orchestrator — backlog.status — in-development → in-review — BUG0001, BUG0007 e BUG0008 em review.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|
