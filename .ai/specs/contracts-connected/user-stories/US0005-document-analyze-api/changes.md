## 2026-12-10 — desenvolvimento

- O que mudou:
  - Branch `feature/0005-document-analyze-api` com `POST /templates/analyze` (`multipart` `file` + `provider`), limite 2 MB, erros `file_unreadable` / `provider_unavailable`, delegação in-process a `analyzeDocumentFacade`.
  - Extração de texto via SuperDoc Document API `getText({})` no Node com `@superdoc/sdk` (`SuperDocClient` + runtime Linux no container); dependência `superdoc@2.39.0` pinada no backend para alinhar ao ADR 0004. Spike no browser package `superdoc` com jsdom/happy-dom não abriu o editor de forma estável no Node 22.
  - Serviços `extract-docx-text`, `analyze-upload`, rota `templates`, constantes, schemas e testes unitários/HTTP/fronteira (RF01–RF06, RF03b, persistência `template`).
  - `package-lock.json` na raiz com `superdoc`, `multer`, `@superdoc/sdk` só no workspace backend.
- Por quê:
  - Fechar a ponte Document→AI na rota de produto da US 0005 sem persistir template e sem `fetch` ao AI interno.
- Arquivos:
  - `src/backend/package.json`, `package-lock.json`
  - `src/backend/modules/documents/**` (rotas, serviços, schemas, testes, boundary)
  - `src/backend/modules/ai/index.ts` (reexport de tipos da facade)
- Verificação (container):
  - `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` → exit `0` (36 testes)
  - `docker compose run --rm app npm run build` → exit `0`
  - `docker compose run --rm app npm run lint` → ESLint/vue-tsc OK; **Prettier `--check` falha em ~36 arquivos já fora do escopo desta US** (formatação legada no monorepo)