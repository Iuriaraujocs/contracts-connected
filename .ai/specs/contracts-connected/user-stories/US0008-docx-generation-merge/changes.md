## 2026-12-10 — desenvolvimento

- O que mudou:
  - Spike SuperDoc (SDK 2.33.0 local): escrita via `doc.contentControls.selectByTag({ tag })` e `doc.contentControls.text.setValue({ target, value })`; export com `doc.save({ out, force: true })`. Fixtures reais em `docs/` não validados nesta máquina (Docker indisponível); CA03 coberto com fixture OOXML sintética em `build-docx-with-content-controls.ts` e teste `generate-docx.superdoc.test.ts` (fora da suíte padrão).
  - `POST /templates/:templateId/generate`: corpo Zod strict (`values` apenas; `provider` → `validation_error`); resposta `200` DOCX + `Content-Disposition`; erros `not_found`, `empty_field`, `validation_error`, `file_unreadable`.
  - Pipeline: `load-template-for-generation` → `build-effective-values` (derivação `scope_amount_in_words` com `amount-in-words.ts`, ignora valor cliente) → `apply-merge-field-tags` → `superdoc-runtime` (`withSuperDocDocumentFromBuffer`, `exportSuperDocDocumentToBuffer`).
  - Mock global estendido em `setup-mocks.ts` para geração (buffer `PK…`, registro de tags aplicadas para RF04 nos testes HTTP).
  - Testes: unitários (extenso, Zod, effective values, filename), HTTP `templates.generate.test.ts` com spy `analyzeDocumentFacade`, `generate-docx.test.ts`; `*.superdoc.test.ts` excluído de `npm test` — rodar `npm run test:superdoc --workspace src/backend` no container.
- Por quê:
  - US 0008 / Solução 1: geração de Contrato gerado sem IA e sem persistir no SQLite.
- Arquivos:
  - `src/backend/modules/documents/errors.ts`
  - `src/backend/modules/documents/routes/templates.ts`
  - `src/backend/modules/documents/routes/templates.generate.test.ts`
  - `src/backend/modules/documents/schemas/generate-body.ts`
  - `src/backend/modules/documents/schemas/generate-body.test.ts`
  - `src/backend/modules/documents/services/amount-in-words.ts`
  - `src/backend/modules/documents/services/amount-in-words.test.ts`
  - `src/backend/modules/documents/services/apply-merge-field-tags.ts`
  - `src/backend/modules/documents/services/build-effective-values.ts`
  - `src/backend/modules/documents/services/build-effective-values.test.ts`
  - `src/backend/modules/documents/services/generate-docx.ts`
  - `src/backend/modules/documents/services/generate-docx.test.ts`
  - `src/backend/modules/documents/services/generate-docx.superdoc.test.ts`
  - `src/backend/modules/documents/services/load-template-for-generation.ts`
  - `src/backend/modules/documents/services/load-template-for-generation.test.ts`
  - `src/backend/modules/documents/services/sanitize-template-filename.ts`
  - `src/backend/modules/documents/services/sanitize-template-filename.test.ts`
  - `src/backend/modules/documents/services/superdoc-runtime.ts`
  - `src/backend/modules/documents/test-helpers/build-docx-with-content-controls.ts`
  - `src/backend/test/setup-mocks.ts`
  - `src/backend/package.json`
  - `vitest.config.ts`
  - `vitest.superdoc.config.ts`

### Verificação (T10)

| Comando | Resultado |
|---|---|
| `docker compose run --rm app npm run lint` | **não executado** — Docker Desktop não iniciou neste ambiente |
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | **não executado** — Docker Desktop não iniciou |
| `docker compose run --rm app npm run build` | **não executado** — Docker Desktop não iniciou |

**Local (sem container):** `npm run lint` verde após ajuste de `sanitize-template-filename.ts`; unitários puros (extenso, Zod, effective values, filename) verdes. Integração SQLite/SuperDoc requer container ou `better-sqlite3` nativo no host.