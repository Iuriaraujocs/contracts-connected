---
project: contracts-connected
title: "Primeiro contrato"
phase: implementation
status: implementation
current_us: ["BUG0001", "BUG0007", "BUG0008"]
updated: 2026-12-12
---

# Produto — Primeiro contrato

## Status

| Campo | Valor |
|---|---|
| Fase | Implementação |
| Aguardando | Desenvolvimento fullstack no checkout principal. |
| Rodadas da entrevista | 6 |
| Rodadas do protótipo | 7 |
| US com demanda aberta | BUG0001, BUG0007, BUG0008 — empty-fill-merge-marks |

## Aprovações

| Fase | Resultado | Data | Nota |
|---|---|---|---|
| Entendimento comum da entrevista | aprovado | 2026-12-10 | Fluxo das rodadas 1 a 5. PRD autorizado. |
| PRD | aprovado | 2026-12-10 | Versão 3. Arquivo primeiro e clique que já avança. |
| Protótipo e System Design | aprovado | 2026-12-10 | Rodada 7. Visual do site. Sem screenshots. |
| Arquitetura | aprovado | 2026-12-10 | Versão 2. Segurança, container único, ADRs 0001–0006. |
| Backlog técnico e perfil do projeto | aprovado | 2026-12-10 | Nove US; Playwright e CI adiados; `src/frontend` e `src/backend`. |
| Backlog funcional | aprovado | 2026-12-10 | 16 US em ready. 0010 e 0011 adiadas. |
| Encerramento do MVP | pendente | | |
| Ajuste de backlog — bugs e US 0020 | aprovado | 2026-12-12 | BUG0001–BUG0007 e US 0020 em ready. Contador de 5 segundos. 404 para rota desconhecida. |
| Ajuste de backlog — BUG0008 | aprovado | 2026-12-12 | Todo Merge field digitável abre vazio, inclusive Retenção e trechos ausentes no enunciado. |

## Próxima ação

Desenvolvimento fullstack no checkout principal, sem worktree.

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
- 2026-12-10 03:31 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Protótipo navegável e System Design da rodada 1, sem screenshots.
- 2026-12-10 03:31 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo pronto para aprovação.
- 2026-12-10 03:31 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação do protótipo e do System Design.
- 2026-12-10 03:44 — prototype — human — approval.rejected — awaiting-prototype-approval → prototype-draft — Ajuste: arquivo por arrastar, sem lista dos três exemplos, e a opção já avança o campo.
- 2026-12-10 03:48 — discovery — prd-analyst — artifact.written — prototype-draft → prototype-draft — PRD versão 3 em rascunho: arquivo primeiro e clique que já avança.
- 2026-12-10 03:50 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Rodada 2: arquivo do computador e clique que já avança. Sem screenshots.
- 2026-12-10 03:50 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo da rodada 2 pronto para aprovação.
- 2026-12-10 03:50 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação do protótipo, do System Design e da versão 3 do requisito.
- 2026-12-10 03:52 — prototype — human — approval.rejected — awaiting-prototype-approval → awaiting-prototype-approval — Pedido de ajuste do protótipo, ainda sem o texto da mudança.
- 2026-12-10 03:51 — prototype — human — approval.rejected — awaiting-prototype-approval → prototype-draft — Qualquer docx caía na mensagem de arquivo que não abre.
- 2026-12-10 03:55 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Rodada 3: doc e docx entram; outro Word usa a leitura de amostra.
- 2026-12-10 03:55 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo da rodada 3 pronto para aprovação.
- 2026-12-10 03:55 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação do protótipo, do System Design e da versão 3 do requisito.
- 2026-12-10 03:56 — prototype — human — approval.rejected — awaiting-prototype-approval → prototype-draft — Atalho de teste para aceitar todos os campos de uma vez.
- 2026-12-10 03:58 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Rodada 4: Accept all blanks na faixa Preview only.
- 2026-12-10 03:58 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo da rodada 4 pronto para aprovação.
- 2026-12-10 03:58 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação do protótipo, do System Design e da versão 3 do requisito.
- 2026-12-10 04:00 — prototype — human — approval.rejected — awaiting-prototype-approval → awaiting-prototype-approval — Pedido de ajuste do protótipo, ainda sem o texto da mudança.
- 2026-12-10 04:01 — prototype — human — approval.rejected — awaiting-prototype-approval → prototype-draft — Estilo carregado. Pediu alternativas leves, modernas e sérias.
- 2026-12-10 04:08 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Rodada 5: Clearing, Harbor e Minute no seletor Look.
- 2026-12-10 04:08 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo da rodada 5 pronto para aprovação.
- 2026-12-10 04:08 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação. Aprovar mantém Clearing.
- 2026-12-10 04:11 — prototype — human — approval.rejected — awaiting-prototype-approval → prototype-draft — Seguir o visual de contractsconnected.com/features.
- 2026-12-10 04:17 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Rodada 6: visual único no estilo do site.
- 2026-12-10 04:17 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo da rodada 6 pronto para aprovação.
- 2026-12-10 04:17 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação do protótipo, do System Design e da versão 3 do requisito.
- 2026-12-10 04:22 — prototype — human — approval.rejected — awaiting-prototype-approval → prototype-draft — Carga ao enviar o arquivo e hover nas opções de aceite.
- 2026-12-10 04:24 — prototype — ux-designer — artifact.written — prototype-draft → prototype-draft — Rodada 7: carga ao abrir o Word e hover nas opções.
- 2026-12-10 04:24 — prototype — orchestrator — status.changed — prototype-draft → awaiting-prototype-approval — Protótipo da rodada 7 pronto para aprovação.
- 2026-12-10 04:24 — prototype — orchestrator — approval.requested — awaiting-prototype-approval → awaiting-prototype-approval — Pedida a aprovação do protótipo, do System Design e da versão 3 do requisito.
- 2026-12-10 04:26 — architecture — human — approval.granted — awaiting-prototype-approval → architecture-draft — Protótipo, System Design e PRD versão 3 aprovados. Seguir para a arquitetura.
- 2026-12-10 04:27 — architecture — human — interview.round — architecture-draft → architecture-draft — Orientação técnica gravada: monorepo, dois serviços, três providers e o ensaio do Vercel AI SDK.
- 2026-12-10 04:31 — architecture — solution-architect — artifact.written — architecture-draft → architecture-draft — Arquitetura versão 1 e quatro ADRs proposed.
- 2026-12-10 04:31 — architecture — orchestrator — status.changed — architecture-draft → awaiting-architecture-approval — Arquitetura pronta para aprovação.
- 2026-12-10 04:31 — architecture — orchestrator — approval.requested — awaiting-architecture-approval → awaiting-architecture-approval — Pedida a aprovação da arquitetura e dos ADRs propostos.
- 2026-12-10 04:32 — architecture — human — approval.rejected — awaiting-architecture-approval → architecture-draft — Pedido de ajuste da arquitetura, ainda sem o texto da mudança.
- 2026-12-10 04:40 — architecture — human — approval.rejected — architecture-draft → architecture-draft — Ajuste: prompt injection, limite de contexto, ADR do SDK, Docker em um container, antivírus como futuro.
- 2026-12-10 04:52 — architecture — solution-architect — artifact.written — architecture-draft → architecture-draft — Arquitetura versão 2, ADRs 0005 e 0006, ADR 0003 expandido.
- 2026-12-10 04:52 — architecture — orchestrator — status.changed — architecture-draft → awaiting-architecture-approval — Arquitetura versão 2 pronta para aprovação.
- 2026-12-10 04:52 — architecture — orchestrator — approval.requested — awaiting-architecture-approval → awaiting-architecture-approval — Pedida a aprovação da arquitetura e dos ADRs propostos.
- 2026-12-12 01:58 — implementation — human — us.delivered — implementation → implementation — US 0019 merged em `main` (PR #9). Demanda em `done`; backlog 0019 em `done`.
- 2026-12-12 03:23 — implementation — requirements-analyst — artifact.written — implementation → implementation — BUG0001–BUG0007 e US 0020 no backlog, status backlog. A matriz F01–F07 não mudou.
- 2026-12-12 03:23 — implementation — orchestrator — approval.requested — implementation → implementation — Pedida a aprovação dos sete bugs e da US 0020. A fase continua implementação.
- 2026-12-12 03:39 — implementation — human — approval.rejected — implementation → implementation — Ajuste: BUG0004 só alinhamento à direita e cor de perigo no Remove; BUG0005 segue a cor do protótipo e perde o CA03. Contador da US 0020 em 5 segundos. Rota desconhecida abre 404 simples.
- 2026-12-12 03:40 — implementation — orchestrator — artifact.written — implementation → implementation — Ajuste gravado em BUG0002, BUG0004, BUG0005 e US 0020. Itens seguem em backlog.
- 2026-12-12 03:40 — implementation — orchestrator — approval.requested — implementation → implementation — Pedida de novo a aprovação dos sete bugs e da US 0020.
- 2026-12-12 03:42 — implementation — human — approval.granted — implementation → implementation — BUG0001–BUG0007 e US 0020 aprovados e em ready.
- 2026-12-12 04:06 — implementation — requirements-analyst — artifact.written — implementation → implementation — BUG0008 no backlog, status backlog. A matriz F01–F07 não mudou.
- 2026-12-12 04:06 — implementation — orchestrator — approval.requested — implementation → implementation — Pedida a aprovação do BUG0008. A fase continua implementação.
- 2026-12-12 04:08 — implementation — human — approval.granted — implementation → implementation — BUG0008 aprovado e em ready. Todo campo digitável abre vazio.
- 2026-12-12 04:13 — implementation — orchestrator — us.selected — implementation → implementation — Demanda conjunta de BUG0001, BUG0007 e BUG0008 em spec.
- 2026-12-12 04:23 — implementation — human — approval.granted — implementation → implementation — Solução 1 aprovada. Pré-preenchimento revogado no PRD, no System Design, nas US 0017 e 0018 e no protótipo.
- 2026-12-12 04:33 — implementation — orchestrator — approval.requested — implementation → implementation — Pedida a aprovação do plano da Solução 1.
- 2026-12-12 04:35 — implementation — human — approval.granted — implementation → implementation — Plano T1–T5 aprovado. Itens em desenvolvimento.
