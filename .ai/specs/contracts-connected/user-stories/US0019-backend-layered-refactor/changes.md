## 2026-12-11 — desenvolvimento

### T0 — Branch no diretório principal

- O que mudou: checkout em `feature/0019-backend-layered-refactor` a partir de `main`; worktree irmão removido após migração do código.
- Por quê: regra atual do humano — implementação só no monorepo principal, sem worktree.
- Arquivos: git branch/worktree (sem commit).

### T1 — Suíte em `src/backend/__test__/`

- O que mudou: todos os `*.test.ts` e helpers migrados para `src/backend/__test__/`; `vitest.config.ts` aponta `setup-mocks` para `__test__`; `tsconfig` exclui `**/__test__/**`.
- Por quê: RF01 / fatia inicial do plano.
- Arquivos: `src/backend/__test__/**`, `vitest.config.ts`, `src/backend/tsconfig.json`; removidos `src/backend/test/`, `modules/documents/test-helpers/`, testes ao lado do código de produção.

### T2 — `DomainError` e error handler

- O que mudou: `shared/errors.ts`, `shared/error-handler.ts`, teste do handler; `app.ts` monta o handler global; removido `express.d.ts`; tipos `express` via `@types/express`.
- Por quê: RF02.
- Arquivos: `src/backend/shared/errors.ts`, `src/backend/shared/error-handler.ts`, `src/backend/__test__/shared/error-handler.test.ts`, `src/backend/app.ts`, `src/backend/tsconfig.json`.

### T3 — Porta `DocxEngine`

- O que mudou: `ports/docx-engine.ts`, `infrastructure/superdoc-engine.ts`; `setup-mocks` exporta `createFakeDocxEngine`; `create-test-app` injeta engine falso.
- Por quê: RF03.
- Arquivos: `src/backend/modules/documents/ports/docx-engine.ts`, `src/backend/modules/documents/infrastructure/superdoc-engine.ts`, `src/backend/__test__/setup-mocks.ts`, `src/backend/__test__/helpers/create-test-app.ts`; removido `superdoc-runtime.ts`.

### T4 — `shared/db`, repository e `TemplateService`

- O que mudou: SQLite em `shared/db/`; `TemplateRepository` e `TemplateService` com magic `PK` na confirmação; rotas ainda via módulo composto.
- Por quê: RF04, RF11, RF13, D4.
- Arquivos: `src/backend/shared/db/**`, `src/backend/modules/documents/repositories/template.repository.ts`, `src/backend/modules/documents/services/template.service.ts`, `src/backend/modules/documents/models/template.ts`, `src/backend/package.json` (build migrations); removido `modules/documents/db/` e funções antigas de template.

### T5 — `GenerateDocxService`

- O que mudou: `GenerateDocxService` com repository + `DocxEngine`; testes atualizados; suíte SuperDoc aponta para a classe nova.
- Por quê: RF05, RF12.
- Arquivos: `src/backend/modules/documents/services/generate-docx.service.ts`, testes em `__test__/documents/services/generate-docx*.test.ts`; removido `generate-docx.ts`.

### T6 — Porta `Analysis`

- O que mudou: `ports/analysis.ts`, `AiAnalysisAdapter`, `AnalyzeUploadService`, `SuggestSnippetService`; removido remap `validation_error` → `provider_unavailable` na análise.
- Por quê: RF06.
- Arquivos: `src/backend/modules/documents/ports/analysis.ts`, `src/backend/modules/documents/infrastructure/ai-analysis-adapter.ts`, `src/backend/modules/documents/services/analyze-upload.service.ts`, `src/backend/modules/documents/services/suggest-snippet.service.ts`, testes HTTP/serviço de analyze.

### T7 — IA em classes

- O que mudou: `AnalyzeService`, `SuggestFieldService`, `ProviderRegistry`, `InternalAiController`, `internal.routes.ts`; internos 400→422 para payload inválido; removidas facades e `contextHasNoToolsOrHistory`.
- Por quê: RF07, RF10.
- Arquivos: `src/backend/modules/ai/**` (services, controllers, routes, providers); removidos `analyze.ts`, `suggest-field.ts`, `registry.ts`, `routes/internal.ts`.

### T8 — Controllers, composição e fronteira

- O que mudou: `TemplatesController`, `templates.routes.ts`, `createDocumentsModule` / `createAiModule`, `app.ts` com injeção; utils puras em `modules/documents/utils/`; `border-errors.ts` na borda Zod; testes de fronteira ativos.
- Por quê: RF08, RF09, RF14.
- Arquivos: `src/backend/modules/documents/controllers/**`, `routes/templates.routes.ts`, `index.ts` (documents/ai), `src/backend/modules/documents/border-errors.ts`, `src/backend/modules/documents/utils/**`, `src/backend/__test__/documents/boundary.test.ts`; removidos `errors.ts`, `routes/templates.ts`.

### Agrupamento de controllers e módulo de contratos

- O que mudou: `confirm`, `list`, `detail`, `docx` e `delete` viraram métodos de `TemplatesController`. As URLs dessas cinco rotas não mudaram. `AnalyzeTemplateController` e `SuggestFieldController` permaneceram. `GenerateDocxController` virou `ContractsController` em `POST /contracts/:templateId`. O corpo `{ values }` e a resposta DOCX permanecem. O cliente em `src/frontend/src/api/templates.ts` chama esse caminho. `InternalAnalyzeController` e `InternalSuggestFieldController` viraram métodos de `InternalAiController`. As URLs internas não mudaram.
- O que foi junto para `modules/contracts/`, porque só a geração usava: `GenerateDocxService`, `schemas/generate-body.ts`, `buildEffectiveValues`, `amountInWordsFromUsdString`, `applyMergeFieldTags` e `emptyFieldError`.
- O que ficou em documents: `TemplateRepository` (inclusive `findForGeneration`, para o SQL de `template` e `merge_field` continuar num lugar só), `DocxEngine` e `SuperDocEngine` (a análise também lê DOCX), `sanitizeTemplateFilename` (o detalhe do template também usa), `htmlToPlainText` e `deriveMergeFieldLayout`.
- Por quê: o humano pediu o agrupamento, a troca de caminho e a mudança de módulo sem alterar a regra.
- Arquivos: `src/backend/modules/contracts/**`, `src/backend/modules/documents/controllers/templates.controller.ts`, `src/backend/modules/documents/routes/templates.routes.ts`, `src/backend/modules/documents/index.ts`, `src/backend/modules/ai/controllers/internal-ai.controller.ts`, `src/backend/modules/ai/routes/internal.routes.ts`, `src/backend/app.ts`, `src/backend/__test__/contracts/**`, `src/backend/__test__/helpers/create-test-app.ts`, `src/frontend/src/api/templates.ts`, `src/frontend/src/api/templates.api.spec.ts`. Removidos os controllers antigos de cadastro, os dois controllers internos e os arquivos de geração que estavam em documents.

### Controllers, uma classe por rota

- O que mudou: `TemplatesController` e `InternalAiController` foram divididos. Cada rota de `templates.routes.ts` e de `internal.routes.ts` tem a própria classe, com um método `handle`.
- Por quê: o humano pediu um controller por rota. A US, a spec, o plano e o plano de arquitetura passam a dizer o mesmo.
- Arquivos: `src/backend/modules/documents/controllers/*.controller.ts`, `src/backend/modules/ai/controllers/internal-analyze.controller.ts`, `src/backend/modules/ai/controllers/internal-suggest-field.controller.ts`, as duas `routes` e os dois `index.ts`. Removidos `templates.controller.ts` e `internal-ai.controller.ts`.

### T9 — Fechamento

- O que mudou: retomada do fechamento após aborto anterior (Docker engine 500); `vitest.superdoc.config.ts` com `root` no monorepo para `npm run test:superdoc --workspace src/backend` achar `__test__/**/*.superdoc.test.ts`; verificação abaixo. Build de produção omitido por ordem do humano.
- Por quê: RF01, RF15, CA01–CA15.
- Arquivos: `.ai/specs/contracts-connected/user-stories/US0019-backend-layered-refactor/changes.md`, `vitest.superdoc.config.ts`.
- `docker compose up -d`: exit 0; container `contracts-connected-app-1` iniciado (target dev).
- `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test`: exit 0; Vitest 3.2.7 — 60 arquivos, 190 testes passando (~41s). Suíte com `APP_ENV=test` e `SQLITE_PATH=/tmp/suite.sqlite` (guarda em `__test__/db/env-guard.test.ts` aceita `/tmp/suite.sqlite` e rejeita `/data/app.sqlite`).
- `git diff --name-only origin/main -- src/frontend`: saída vazia (branch não altera frontend).
- `docker compose run --rm app npm run lint`: exit 1. `eslint` do backend passou; falha no workspace `src/frontend` em arquivos que esta branch não toca: `Modal.vue` (`vue/multi-word-component-names`), `MoneyField.vue` e `SummaryDocument.vue` (`@typescript-eslint/no-unused-vars`); avisos em `ContractsChooseView.vue` e `TemplateReviewView.vue`. **Bloqueio herdado** — sem correção de frontend nesta US.
- Prettier (`prettier --check` no script raiz de lint): não executado — o lint parou no frontend antes desta etapa.
- `docker compose run --rm app npm run build`: não executado (ordem do humano).
- `docker compose run --rm app npm run test:superdoc --workspace src/backend`: exit 0 após fix do `root` na config; 1 arquivo, 1 teste (`generate-docx.superdoc.test.ts`, ~1,7s com SuperDoc real).