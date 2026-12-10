# Decisões

| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
| 2026-12-10 | spec | Solução 1: monólito modular do Lote A. | Humano escolheu a recomendada na spec. | Solução 2 (AI sem rota HTTP + schema monolítico). |
| 2026-12-10 | spec | Commit dos três DOCX de fixture em `docs/` na branch do lote. | Humano confirmou; destrava CA02 da 0003. | Fixtures só em pasta de teste. |
| 2026-12-10 | spec | `POST /internal/ai/analyze` na 8080; Document→AI in-process na US 0005. | ADR 0007; testes sem segunda porta. | Porta 3002 ou só fetch loopback. |
| 2026-12-10 | desenvolvimento | Layout, se existir no lote, segue protótipo ao máximo. | Orientação do humano durante o dev. | Desvio visual livre. |
| 2026-12-10 | desenvolvimento | Código do Lote A no checkout principal do monorepo, não em worktree. | Pedido explícito do humano. | Worktree `.worktrees/US0002-...`. |
| 2026-12-10 | QA | QA dispensado; delivery sem reexecutar testes. | Pedido explícito do humano. | Ciclo qa-engineer e rerun lint/test no delivery. |