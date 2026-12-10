---
project: a-definir
title: "Primeiro contrato"
phase: prototype
status: prototype-draft
current_us: []
updated: 2026-12-10
---

# Produto — Primeiro contrato

## Status

| Campo | Valor |
|---|---|
| Fase | Protótipo |
| Aguardando | Protótipo e System Design |
| Rodadas da entrevista | 5 |
| Rodadas do protótipo | 0 |
| US com demanda aberta | — |

## Aprovações

| Fase | Resultado | Data | Nota |
|---|---|---|---|
| Entendimento comum da entrevista | aprovado | 2026-12-10 | Fluxo das rodadas 1 a 5. PRD autorizado. |
| PRD | aprovado | 2026-12-10 | Versão 2. Commit e push antes do protótipo. |
| Protótipo e System Design | pendente | | |
| Arquitetura | pendente | | |
| Backlog técnico e perfil do projeto | pendente | | |
| Backlog funcional | pendente | | |
| Encerramento do MVP | pendente | | |

## Próxima ação

Publicar o PRD aprovado e, em seguida, o ux-designer faz o protótipo.

## Links

- [discovery/brief.md](./discovery/brief.md)
- [discovery/interview.md](./discovery/interview.md)
- [prd/prd.md](./prd/prd.md)
- [prototype/](./prototype/)
- [system-design/system-design.md](./system-design/system-design.md)
- [architecture/architecture.md](./architecture/architecture.md)
- [GLOSSARY.md](./GLOSSARY.md)
- [adr/](./adr/)
- [BACKLOG.md](../backlog/BACKLOG.md)
- [decisions.md](./decisions.md)
- [lessons.md](./lessons.md)

## Jornada

- 2026-12-10 01:50 — discovery — orchestrator — status.changed — (início) → discovery-interview — Discovery aberta com o prompt inicial do primeiro contrato.
- 2026-12-10 01:59 — discovery — human — interview.round — discovery-interview → discovery-interview — Rodada 1 respondida: download, um documento vira template, a IA propõe e a pessoa aprova, o template persiste, UI em inglês.
- 2026-12-10 02:10 — discovery — human — interview.round — discovery-interview → discovery-interview — Rodada 2 respondida: campos, um arquivo qualquer, documento nas duas revisões, demo até o fim, falha ao vivo interrompe, lista de templates e fluxo guiado um campo por vez.
- 2026-12-10 02:22 — discovery — human — interview.round — discovery-interview → discovery-interview — Rodada 3 respondida: título primeiro, categoria livre, página sem rolagem na validação, campos juntos na geração, valor de origem preenchido, provider antes da análise.
- 2026-12-10 02:28 — discovery — human — interview.round — discovery-interview → discovery-interview — Rodada 4 respondida: campos juntos ao lado do documento, voltar preserva valores, download completo, sem rascunho, template fixo, marcação manual e retenção em um texto.
- 2026-12-10 02:30 — discovery — human — interview.round — discovery-interview → discovery-interview — Rodada 5 respondida: retry preserva o arquivo, título único, template removível, geração efêmera e escopo do fluxo mantido. A fronteira ficou vazia.
- 2026-12-10 02:32 — discovery — human — approval.granted — discovery-interview → prd-draft — Entendimento comum confirmado. Escrita do PRD autorizada.
- 2026-12-10 02:39 — discovery — prd-analyst — artifact.written — prd-draft → prd-draft — PRD versão 1 escrito em rascunho.
- 2026-12-10 02:39 — discovery — orchestrator — status.changed — prd-draft → awaiting-prd-approval — PRD pronto para aprovação.
- 2026-12-10 02:39 — discovery — orchestrator — approval.requested — awaiting-prd-approval → awaiting-prd-approval — Pedida a aprovação do PRD.
- 2026-12-10 02:45 — discovery — human — approval.rejected — awaiting-prd-approval → awaiting-prd-approval — Pedido de ajuste do PRD, ainda sem o texto da mudança.
- 2026-12-10 02:57 — discovery — human — interview.round — awaiting-prd-approval → awaiting-prd-approval — Rodada 6: provider sempre visível, campo da vez em destaque, revisão sem tipo, modelo do protótipo.
- 2026-12-10 02:57 — discovery — human — approval.rejected — awaiting-prd-approval → prd-draft — Ajuste do PRD enviado para reescrita.
- 2026-12-10 03:07 — discovery — prd-analyst — artifact.written — prd-draft → prd-draft — PRD versão 2 com o ajuste da rodada 6.
- 2026-12-10 03:07 — discovery — orchestrator — status.changed — prd-draft → awaiting-prd-approval — PRD versão 2 pronto para aprovação.
- 2026-12-10 03:07 — discovery — orchestrator — approval.requested — awaiting-prd-approval → awaiting-prd-approval — Pedida de novo a aprovação do PRD.
- 2026-12-10 03:09 — prototype — human — approval.granted — awaiting-prd-approval → prototype-draft — PRD versão 2 aprovado. Publicar no GitHub antes do protótipo.
