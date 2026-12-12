---
us: "BUG0002"
us_ids: ["BUG0002", "BUG0003", "BUG0004", "BUG0005", "BUG0006"]
project: contracts-connected
title: "Endereço sem #/new e ajustes visuais (revisão, listagem, resumo, template pronto)"
slug: address-visual-fixes
type: bug
source:
  - .ai/backlog/BUG0002-endereco-sem-hash-e-sem-new/BUG0002-endereco-sem-hash-e-sem-new.md
  - .ai/backlog/BUG0003-id-longo-estoura-card/BUG0003-id-longo-estoura-card.md
  - .ai/backlog/BUG0004-listagem-template-acoes-na-linha/BUG0004-listagem-template-acoes-na-linha.md
  - .ai/backlog/BUG0005-resumo-contador-review-again/BUG0005-resumo-contador-review-again.md
  - .ai/backlog/BUG0006-template-pronto-marca-sucesso/BUG0006-template-pronto-marca-sucesso.md
status: done
solution: "Solução única por bug na spec.md — aprovada pelo humano em 2026-12-12, sem plan.md (BUG0002: gate de navegação no Express; demais: só frontend)"
dev_mode: fullstack
base_branch: main
branch: fix/BUG0002-address-visual-fixes
repos: ["."]
worktrees: []
qa_cycles: 1
prs: ["https://github.com/Iuriaraujocs/contracts-connected/pull/14"]
updated: 2026-12-12
---

# BUG0002 + BUG0003 + BUG0004 + BUG0005 + BUG0006 — Endereço sem `#`/`/new` e ajustes visuais

Spec conjunta simplificada. Checkout principal, sem worktree. A branch de integração é `main`; branch da demanda ainda não aberta (checkout atual: `feature/bug0001-closure-records`, da demanda anterior).

## Status

| Campo | Valor |
|---|---|
| Etapa | Concluída |
| Aguardando | — (PR #14 mergeado; backlog done) |
| Branch | `fix/BUG0002-address-visual-fixes` (a partir do HEAD atual `490bf36`; `main` local está atrás dos merges já feitos) |
| Modo de desenvolvimento | fullstack, `developer`, checkout principal, sem worktree |
| Ciclos de QA | 1 |
| Status do item no backlog | done |

## Aprovações

| Etapa | Resultado | Data | Nota |
|---|---|---|---|
| Spec e solução | aprovado | 2026-12-12 | Aprovada como está. Orientação do humano registrada abaixo; spec conjunta simplificada, solução única por bug, sem `plan.md`. |
| Plano | dispensado | 2026-12-12 | Orientação do humano: sem plano neste ciclo. Aprovada a spec, a demanda pula para `awaiting-dev-start`. |
| Desenvolvimento | aprovado | 2026-12-12 | `developer` no checkout principal, branch `fix/BUG0002-address-visual-fixes`. Objetivo e rápido, só com o contexto da spec; lint/testes/build só no fim do ciclo. Fechado em mode dev: testes escopados 45/45 em 8 arquivos e ESLint escopado limpo (12 arquivos), sem build; ajustes do teste manual (BUG0004/BUG0005) incluídos. Ver `changes.md`. |
| QA | aprovado | 2026-12-12 | QA de sintaxe (ciclo 1) aceito pelo humano: SIN01–SIN05, relatório em `qa/20261212-1433/report.md`, sem suíte/browser/HTTP/build; aceite funcional = teste manual do humano. |
| Pull request | aprovado | 2026-12-12 | PR #14 aberto para `main` (commits `8459eb6`, `07fffa3`, tudo em inglês; sem build), conferido no host: open, `mergeable_state: clean`. Merge manual. |
| Merge manual | aprovado | 2026-12-12 | PR #14 mergeado pelo humano; merge commit `308229f` em `main` confirmado no host e BUG0002–BUG0006 marcados `done` no acompanhamento. |

## Orientação do humano

Texto como chegou (Nota da aprovação de spec):

```
simplifique a o desenvolvimento
spec conjunta e simplificada focada nos arquicos a serem alterados e seus porques, sem plano, desenvolvimento objetivo e rapido apenas com o contexto da spec,
testes de lint e testes com vite e afins apenas no final do ciclo de desenvolvimento, qa avalia sintaxe apenas, espera teste manual por mim , roda lint e tests apenas nos arquivos afetados
delivery apenas commita, push, abre PR tudo em ingles, atualiza docs necessarias
```

## Próxima ação

Demanda concluída: PR #14 mergeado em `main` (merge commit `308229f`, confirmado no host) e BUG0002–BUG0006 `done` no backlog. Os registros de gestão/framework pendentes (esta pasta + backlog `done`) seguem no PR de fechamento aberto a pedido do humano.

## Links

- [BUG0002 no backlog](../../../../backlog/BUG0002-endereco-sem-hash-e-sem-new/BUG0002-endereco-sem-hash-e-sem-new.md)
- [BUG0003 no backlog](../../../../backlog/BUG0003-id-longo-estoura-card/BUG0003-id-longo-estoura-card.md)
- [BUG0004 no backlog](../../../../backlog/BUG0004-listagem-template-acoes-na-linha/BUG0004-listagem-template-acoes-na-linha.md)
- [BUG0005 no backlog](../../../../backlog/BUG0005-resumo-contador-review-again/BUG0005-resumo-contador-review-again.md)
- [BUG0006 no backlog](../../../../backlog/BUG0006-template-pronto-marca-sucesso/BUG0006-template-pronto-marca-sucesso.md)
- [BACKLOG.md](../../../../backlog/BACKLOG.md)
- [Produto](../../../../product/product.md)
- [spec.md](./spec.md)
- [decisions.md](./decisions.md)
- [lessons.md](./lessons.md)
- [events.ndjson](./events.ndjson)

## Jornada

- 2026-12-12 13:34 — entrega — spec-analyst — artifact.written — → awaiting-spec-approval — Spec conjunta simplificada BUG0002–BUG0006 (draft), sem plan.md.
- 2026-12-12 13:34 — entrega — orchestrator — status.changed — → awaiting-spec-approval — Spec pronta para aprovação.
- 2026-12-12 13:34 — entrega — orchestrator — backlog.status — ready → in-spec — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em spec.
- 2026-12-12 13:34 — entrega — orchestrator — approval.requested — awaiting-spec-approval → awaiting-spec-approval — Pedida a aprovação da spec.
- 2026-12-12 13:37 — entrega — human — approval.granted — awaiting-spec-approval → awaiting-spec-approval — Spec aprovada como está.
- 2026-12-12 13:37 — entrega — orchestrator — status.changed — awaiting-spec-approval → awaiting-dev-start — Sem plan.md, por orientação do humano, a demanda pula direto para o início do desenvolvimento.
- 2026-12-12 13:37 — entrega — orchestrator — backlog.status — in-spec → in-development — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em desenvolvimento.
- 2026-12-12 13:37 — entrega — orchestrator — approval.requested — awaiting-dev-start → awaiting-dev-start — Pedida a confirmação do início do desenvolvimento.
- 2026-12-12 13:39 — entrega — human — approval.granted — awaiting-dev-start → in-development — Desenvolvimento confirmado: developer, checkout principal, branch `fix/BUG0002-address-visual-fixes`.
- 2026-12-12 13:39 — entrega — orchestrator — status.changed — awaiting-dev-start → in-development — Developer disparado com a spec como único contexto, sem plano.
- 2026-12-12 13:52 — entrega — human — status.changed — in-development → in-development — Pausado para teste manual do humano antes do fechamento (changes.md e validação escopada pendentes; build cancelado, apenas mode dev).
- 2026-12-12 14:06 — entrega — human — status.changed — in-development → in-development — Teste manual apontou ajustes: Review again volta ao Blank 1 of N; Remove em vermelho vivo (Bootstrap 4 danger) e Choose na mesma fileira à direita, sem largura total. Developer retomado na mesma branch, apenas mode dev, sem build.
- 2026-12-12 14:09 — entrega — developer — artifact.written — in-development → awaiting-qa-start — Ciclo fechado em mode dev: 12 arquivos alterados (spec + ajustes do teste manual), changes.md escrito, testes escopados 45/45 e ESLint escopado limpos no container; nenhum build executado e dist/ parcial removido.
- 2026-12-12 14:09 — entrega — orchestrator — status.changed — in-development → awaiting-qa-start — Desenvolvimento concluído; aguardando o início do QA de sintaxe.
- 2026-12-12 14:09 — entrega — orchestrator — backlog.status — in-development → in-qa — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em QA.
- 2026-12-12 14:09 — entrega — orchestrator — approval.requested — awaiting-qa-start → awaiting-qa-start — Pedido o início do QA de sintaxe.
- 2026-12-12 14:10 — entrega — human — status.changed — awaiting-qa-start → awaiting-qa-start — QA adiado pelo humano: reteste manual antes do QA de sintaxe.
- 2026-12-12 14:12 — entrega — human — status.changed — awaiting-qa-start → in-development — Rodada 2 do teste manual (BUG0004): botões na mesma linha do conteúdo à direita e modal básico de confirmação ao clicar em Remove. Developer retomado na mesma branch, apenas mode dev, sem build.
- 2026-12-12 14:13 — entrega — human — status.changed — in-development → in-development — Rodada 2 inclui o spinner do Choose: loading não pode esticar a altura do botão (`.file-spin` de 28px vencendo o `h-4`).
- 2026-12-12 14:17 — entrega — developer — artifact.written — in-development → awaiting-qa-start — Rodada 2 fechada em mode dev: card em fileira única à direita, RemoveTemplateModal com exclusão só no confirmar (3 testes novos), spinner com h-4! no ButtonPrimary; testes escopados e ESLint verdes no container, sem build.
- 2026-12-12 14:17 — entrega — orchestrator — status.changed — in-development → awaiting-qa-start — Ajustes da rodada 2 concluídos; aguardando reteste manual e o início do QA de sintaxe.
- 2026-12-12 14:17 — entrega — orchestrator — backlog.status — in-development → in-qa — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em QA.
- 2026-12-12 14:17 — entrega — orchestrator — approval.requested — awaiting-qa-start → awaiting-qa-start — Pedido o início do QA de sintaxe após o reteste manual.
- 2026-12-12 14:18 — entrega — human — status.changed — awaiting-qa-start → awaiting-qa-start — QA adiado pelo humano: reteste manual da rodada 2 antes do QA de sintaxe.
- 2026-12-12 14:19 — entrega — human — status.changed — awaiting-qa-start → in-development — Ajuste pontual: alturas iguais dos botões no modal de Remove e no modal "What should change in this passage?". Developer retomado na mesma branch, apenas mode dev, sem build.
- 2026-12-12 14:22 — entrega — developer — artifact.written — in-development → awaiting-qa-start — Alturas iguais nos dois modais (mt-0! pontual nas fileiras; raízes compartilhadas intocadas); testes escopados e ESLint verdes em dev, sem build.
- 2026-12-12 14:22 — entrega — orchestrator — status.changed — in-development → awaiting-qa-start — Ajuste pontual concluído; aguardando reteste manual e o início do QA de sintaxe.
- 2026-12-12 14:22 — entrega — orchestrator — backlog.status — in-development → in-qa — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em QA.
- 2026-12-12 14:22 — entrega — orchestrator — approval.requested — awaiting-qa-start → awaiting-qa-start — Pedido o início do QA de sintaxe após o reteste manual.
- 2026-12-12 14:23 — entrega — human — status.changed — awaiting-qa-start → awaiting-qa-start — QA adiado pelo humano: reteste manual dos modais antes do QA de sintaxe.
- 2026-12-12 14:25 — entrega — human — status.changed — awaiting-qa-start → in-development — Ajustes pontuais no Remove: loading/spinner ao confirmar + mensagem de sucesso; vermelho vivo como padrão do design system (token --color-danger + system-design.md), sem hex hardcoded nos botões.
- 2026-12-12 14:29 — entrega — developer — artifact.written — in-development → awaiting-qa-start — Remove com spinner/"Removing…" e sucesso em Callout; --color-danger #dc3545 (+hover tokenizado) em tokens.css/system-design.md e botões por token; testes escopados e ESLint verdes em dev, sem build.
- 2026-12-12 14:29 — entrega — orchestrator — status.changed — in-development → awaiting-qa-start — Ajustes do Remove concluídos; aguardando reteste manual e o início do QA de sintaxe.
- 2026-12-12 14:29 — entrega — orchestrator — backlog.status — in-development → in-qa — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em QA.
- 2026-12-12 14:29 — entrega — orchestrator — approval.requested — awaiting-qa-start → awaiting-qa-start — Pedido o início do QA de sintaxe após o reteste manual.
- 2026-12-12 14:32 — entrega — human — approval.granted — awaiting-qa-start → in-qa — QA de sintaxe autorizado pelo humano (sem suíte, sem browser, sem build).
- 2026-12-12 14:32 — entrega — orchestrator — status.changed — awaiting-qa-start → in-qa — QA ciclo 1 disparado, escopo sintaxe apenas.
- 2026-12-12 14:35 — entrega — qa-engineer — artifact.written — in-qa → awaiting-qa-decision — QA de sintaxe ciclo 1: veredito aceito (SIN01–SIN05), relatório gravado em qa/20261212-1433/report.md, sem suíte/browser/HTTP/build.
- 2026-12-12 14:35 — entrega — orchestrator — status.changed — in-qa → awaiting-qa-decision — Relatório conferido; aguardando a decisão do humano sobre o QA.
- 2026-12-12 14:35 — entrega — orchestrator — approval.requested — awaiting-qa-decision → awaiting-qa-decision — Pedida a decisão Aceitar/Rejeitar do QA de sintaxe.
- 2026-12-12 14:38 — entrega — human — approval.granted — awaiting-qa-decision → in-delivery — QA de sintaxe aceito pelo humano; delivery liberado.
- 2026-12-12 14:38 — entrega — orchestrator — status.changed — awaiting-qa-decision → in-delivery — Delivery disparado (fase entrega): commits a partir de changes.md, push e PR em inglês, sem build.
- 2026-12-12 14:38 — entrega — orchestrator — backlog.status — in-qa → in-review — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 em review.
- 2026-12-12 14:41 — entrega — delivery-engineer — artifact.written — in-delivery → awaiting-merge — Commits 8459eb6 e 07fffa3 em inglês a partir de changes.md, push sem force e PR #14 aberto para main (mergeable clean), sem build.
- 2026-12-12 14:41 — entrega — orchestrator — delivery.pr — in-delivery → awaiting-merge — PR #14 registrado em prs: e conferido no host (open, clean, head 07fffa3, 2 commits, 32 arquivos).
- 2026-12-12 14:41 — entrega — orchestrator — status.changed — in-delivery → awaiting-merge — Aguardando o merge manual do humano no PR #14.
- 2026-12-12 14:51 — entrega — delivery-engineer — artifact.written — awaiting-merge → done — Merge do PR #14 confirmado no host (merge commit 308229f em main); acompanhamento marcou BUG0002–BUG0006 done no backlog.
- 2026-12-12 14:51 — entrega — delivery-engineer — backlog.status — in-review → done — BUG0002, BUG0003, BUG0004, BUG0005 e BUG0006 done após o merge.
- 2026-12-12 14:51 — entrega — orchestrator — status.changed — awaiting-merge → done — Demanda concluída; registros de gestão/framework pendentes vão no PR de fechamento.

## Correções

| Correção | Status | Branch | QA | Merge |
|---|---|---|---|---|
