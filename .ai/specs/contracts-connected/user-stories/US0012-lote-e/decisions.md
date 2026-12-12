# Decisões

| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
| 2026-12-10 | spec | Solução 1: amostra Demo no `DemoProvider` + `standIn` no analyze. | Humano escolheu na aprovação Lote E. | Solução 2 (cliente decide amostra). |
| 2026-12-10 | spec | P1: aviso de título repetido sem bloquear `Read my document`. | Default da spec + protótipo. | Bloquear na análise. |
| 2026-12-10 | spec | P2: `UNIQUE(title)` case-sensitive; aviso conservador no cliente. | Default da spec; COLLATE na US 0015. | NOCASE já neste lote. |
| 2026-12-10 | spec | P3: stubs mínimos review/summary/contracts para navegação testável. | Default da spec. | Só testes de roteador. |
| 2026-12-10 | spec | P4: provider padrão `Demo`. | Default da spec. | Outro default. |
| 2026-12-10 | spec | P5: CA07/RF20 prevalece sobre nota antiga do System Design; revisar docs no product-flow depois. | Escopo US 0013. | Demo rejeita arquivo desconhecido. |
| 2026-12-10 | plano | Plano T0–T12 fullstack em `feature/0012-lote-e`. | Humano aprovou plan.md. | — |
| 2026-12-10 | merge | Fechar a demanda: PR #5 merged em main. | Humano confirmou que os lotes D–H já estavam mergeados manualmente. | Manter a demanda aberta até um QA formal. |