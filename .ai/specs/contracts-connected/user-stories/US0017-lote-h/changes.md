## 2026-12-10 — desenvolvimento

- O que mudou:
  - Branch `feature/0017-lote-h` criada a partir de `feature/0015-lote-g` (working tree com Lote G + Lote D `POST /templates/:id/generate` já presente; **H-B0 não reimplementada**).
  - Backend: `GET /templates/:templateId` (detalhe + `mergeFields`, `sourceFileName`, `wide`/`long` derivados), `GET /templates/:templateId/docx` (blob OOXML).
  - Frontend: fluxo F06–F07 — `useGenerationSession`, `ContractFillView`, `ContractReviewView`, componentes `generation/*`, API `getTemplateById` / `getTemplateDocxBlob` / `generateTemplateDocx`, rotas/guardas `fill`/`review`, `Choose` carrega template e navega.
  - Testes: unidade/componente frontend (generation, views, router, API); backend `get-template-detail.test.ts` + HTTP em `templates.persist.test.ts`.
- Por quê:
  - Entregar US 0017+0018 Lote H (Solução 1: SuperDoc na conferência + download via `generate`).
- Arquivos:
  - `src/backend/modules/documents/routes/templates.ts`
  - `src/backend/modules/documents/services/get-template-detail.ts`
  - `src/backend/modules/documents/services/get-template-detail.test.ts`
  - `src/backend/modules/documents/services/get-template-docx.ts`
  - `src/backend/modules/documents/services/merge-field-layout.ts`
  - `src/backend/modules/documents/routes/templates.persist.test.ts`
  - `src/frontend/src/api/templates.ts`, `templates.types.ts`, `templates.api.spec.ts`
  - `src/frontend/src/generation/useGenerationSession.ts`, `useGenerationSession.spec.ts`
  - `src/frontend/src/lib/amount-in-words.ts`, `lib/generation/*`
  - `src/frontend/src/components/generation/*`, `Callout.vue`
  - `src/frontend/src/components/contracts/TemplateChoiceCard.vue`
  - `src/frontend/src/composables/useSuperDocView.ts`
  - `src/frontend/src/views/ContractFillView.vue`, `ContractReviewView.vue`, `ContractsChooseView.vue`
  - `src/frontend/src/views/ContractFillView.spec.ts`, `ContractReviewView.spec.ts`
  - `src/frontend/src/router.ts`, `router.spec.ts`

### Comandos (preferir container)

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run lint
docker compose run --rm app npm run build
```

**Ambiente desta leva:** Docker Desktop indisponível no host. No host: testes frontend da leva verdes (`router.spec`, `ContractFillView`, `ContractReviewView`, `generation/*`, `templates.api`); backend SQLite falhou (binário `better-sqlite3` Linux no Windows); `npm run lint` falhou por `no-unused-vars` pré-existente em `suggest-field.test.ts`; `npm run build` OOM no host (SuperDoc bundle).

### Roteiro manual QA (`http://localhost:8080`)

Ver plano H-T13 (Choose → fill → review → download → modal Leave → reload fill).