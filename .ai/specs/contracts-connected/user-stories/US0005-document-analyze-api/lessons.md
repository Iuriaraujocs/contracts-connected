# Lições

## 2026-12-10 — desenvolvimento

- Fato: SuperDoc 2.x no Node para texto extraído usa `@superdoc/sdk` headless; o bundle browser com jsdom não abriu o editor de forma confiável no Node 22.
- Próxima vez: Ler documentação do pacote (AGENTS.md) antes de spike com DOM shim.
- Evidência: `changes.md`, spike T1 da US 0005.

## 2026-12-10 — desenvolvimento

- Fato: Primeira chamada ao SDK SuperDoc em teste de integração no Docker pode levar ~5–6 s.
- Próxima vez: Timeouts de integração ≥ 30 s quando o teste usar o SDK.
- Evidência: retorno do developer US 0005.