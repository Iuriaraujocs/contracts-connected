# Decisões

| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
| 2026-12-10 | spec | Solução 1: SuperDoc no Document para extração. | Humano escolheu a recomendada. | OOXML mínima com fflate. |
| 2026-12-10 | spec | Rota `POST /templates/analyze` (multipart). | Humano confirmou o path. | Renomear path antes do plano. |
| 2026-12-10 | desenvolvimento | Extração headless com `@superdoc/sdk` + `getText({})` no Document. | Pacote browser `superdoc` + jsdom instável no Node 22; SDK oficial SuperDoc 2.x. | Vue/SuperDoc editor completo no servidor. |
| 2026-12-10 | desenvolvimento | `multer@1.4.5-lts.2` no upload. | Compatível com tipos Express 5 no projeto. | multer 2.x. |
| 2026-12-10 | desenvolvimento | Humano aceitou `@superdoc/sdk` como runtime de extração. | Confirmação pós-dev. | Reverter para só pacote browser. |
| 2026-12-10 | QA | QA dispensado; delivery sem reexecutar testes. | Mesmo padrão Lote A. | qa-engineer + rerun no delivery. |