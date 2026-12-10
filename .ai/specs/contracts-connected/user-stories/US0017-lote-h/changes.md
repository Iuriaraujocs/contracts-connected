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

## 2026-12-10 — correção pós-merge (PR #5)

- O que mudou:
  - Gemini: modelo padrão `gemini-2.5-flash` → `gemini-3.5-flash-lite` (o Google devolve 404 "no longer available to new users" para o anterior). Falhas do provider estruturado passam a ir para o stderr (`[ai] … provider call failed: …`) fora de `APP_ENV=test`.
  - Destaque no preview (revisão e resumo): `useSuperDocView` espera `onReady`/`onContentError` do SuperDoc antes de sair de `loading`, e observa o conteúdo do host (`MutationObserver`) para remarcar após pintura assíncrona ou repintura. Marcas viram `span[role=button][data-review-mark]` (o `<button>` era inline-block e quebrava o layout de linhas do SuperDoc). Trechos mais longos são marcados primeiro (`NB-2026-047-SC-005` não é cortado por `NB-2026-047`). O resumo agora remove as próprias marcas antes de remarcar.
  - Testes: `get-template-detail.test.ts` roda `runMigrations()`; `templates.generate.test.ts` lê a resposta binária com parser próprio do supertest; specs de review/decorate atualizados.
- Por quê:
  - Com Gemini, `POST /templates/analyze` falhava (422) e, quando passava, a revisão mostrava "We couldn't highlight this phrase in the preview" e layout embaralhado com muitas marcas.
- Arquivos:
  - `.env.example`, `docker-compose.yml`
  - `src/backend/modules/ai/providers/gemini.ts`, `structured-llm.ts`
  - `src/backend/modules/documents/routes/templates.generate.test.ts`
  - `src/backend/modules/documents/services/get-template-detail.test.ts`
  - `src/frontend/src/composables/useSuperDocView.ts`
  - `src/frontend/src/lib/review/decorate-snippets.ts`, `decorate-snippets.spec.ts`
  - `src/frontend/src/components/review/ReviewDocument.vue`, `ReviewDocument.spec.ts`
  - `src/frontend/src/components/summary/SummaryDocument.vue`
  - `src/frontend/src/styles/review-marks.css`
  - `src/frontend/src/views/TemplateReviewView.spec.ts`
- Verificação: suíte no container — 178/181 antes da correção dos 2 testes de backend (falhas pré-existentes do lote H); os 2 arquivos corrigidos passam 9/9. Validação manual no browser com as 21 sugestões do Gemini sobre o Palmetto: 66 marcas, sem aviso, layout íntegro.