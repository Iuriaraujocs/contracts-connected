## 2026-12-10 — desenvolvimento

- O que mudou:
  - Branch `feature/lote-a-fundacao` no checkout principal (sem worktree).
  - **T1:** `docs/subcontract-*.docx` (3 fixtures) + `docs/README.md`.
  - **T2–T4:** scripts raiz `lint` / `test` / `build`; ESLint 9 flat, Prettier (escopo `src` + configs), Vitest; SQLite com migração `0001_initial.sql`, guarda `APP_ENV=test` + `/data/*`; catálogo `published.json` (24 campos) e schemas Zod.
  - **T5–T6:** `DemoProvider`, facade `analyzeDocument`, `POST /internal/ai/analyze`, boot `initDocuments` + `initAi` antes do `listen`; build backend copia SQL/JSON para `dist/`.
  - **T7:** 18 testes Vitest (migrações, guarda, fronteiras, HTTP, 3 DOCX, smoke `App.spec.ts`).
  - **T8–T9:** `package-lock.json` atualizado; verificações no container (abaixo).
  - **UI:** sem telas de produto; `App.vue` placeholder inalterado — orientação de protótipo não alterou markup/CSS.
- Por quê:
  - Fechar Lote A (US 0002+0003+0004), Solução 1: base SQLite, AI Demo na mesma origem `8080`, toolchain de QA.
- Arquivos:
  - `docs/`, `package.json`, `package-lock.json`, `vitest.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`
  - `src/backend/**`, `src/frontend/package.json`, `src/frontend/src/App.spec.ts`

### Evidência T9 (container)

| Comando | Resultado |
|---|---|
| `docker compose run --rm app npm run lint` | exit `0` |
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | exit `0`, 9 arquivos / 18 testes Vitest |
| `docker compose run --rm app npm run build` | exit `0` |
| `docker compose up -d` + `GET /health` | healthy, HTTP `200` |
| `POST /internal/ai/analyze` (demo, smoke) | HTTP `200` |