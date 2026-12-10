## 2026-12-10 — desenvolvimento

- O que mudou:
  - Backend AI: `POST /internal/ai/suggest-field`, serviço `suggestFieldName`, providers Demo/LLM com `suggestField`, facade `suggestFieldFacade`.
  - Backend documents: `POST /templates/suggest-field`, validação confirmar aceita só `additional_field` (D2); testes HTTP e unitários.
  - Frontend: rascunho com `extras`, `summaryError`, `lastSavedTemplate`; resumo (`TemplateSummaryView`, SuperDoc + modal Campo adicional, `buildMergeFields`); ready; F05 (`ContractsChooseView`, cards, remove, stub `#/contracts/new/fill`); rotas e guardas; cliente API confirm/list/delete/suggest.
  - P1: mantido `UNIQUE(title)` case-sensitive no SQLite; cliente segue casefold local no upload (sem migração NOCASE neste lote).
- Por quê:
  - Entregar US 0015+0016 Lote G (Solução 1 aprovada): resumo, sugestão de trecho, confirmar template, lista/remover na escolha.
- Arquivos:
  - `src/backend/modules/ai/` — schemas, context, service, routes, providers (suggest-field)
  - `src/backend/modules/documents/` — suggest-field route/service, `confirm-multipart.ts`, testes
  - `src/frontend/src/drafts/useTemplateDraft.ts` (+ spec)
  - `src/frontend/src/api/templates.ts` (+ spec)
  - `src/frontend/src/lib/review/occurrence-count.ts`, `decorate-snippets.ts` (summary)
  - `src/frontend/src/lib/summary/build-merge-fields.ts`
  - `src/frontend/src/components/summary/*`, `components/contracts/*`, `Modal.vue`, `ButtonSecondary.vue`
  - `src/frontend/src/views/TemplateSummaryView.vue`, `TemplateReadyView.vue`, `ContractsChooseView.vue`, `ContractsFillStubView.vue` (+ specs)
  - `src/frontend/src/router.ts` (+ spec)

### Verificação

| Comando | Resultado |
|---|---|
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | **Não executado** — Docker Desktop indisponível no host |
| `npm test` (host) | Parcial: suítes sem SQLite OK (incl. `suggest-field.test.ts`, frontend US0015); integração HTTP/SQLite falhou por binário `better-sqlite3` incompatível no Windows host |

### Roteiro manual QA (`http://localhost:8080`)

1. Revisão com ≥1 variável → resumo: contadores, marcas, salvar vs protótipo `us0015-summary.png`.
2. Seleção de trecho → sugestão Demo; falha provider → manual + save.
3. Análise vazia + só Campo adicional → `POST /templates` 201.
4. `title_taken` → callout danger, rascunho intacto.
5. Ready → `contracts/new` lista template; recarregar persiste.
6. Remover card → título liberado; confirmar de novo.
7. `Choose` → stub fill “Coming soon”.
8. Navegar para contracts sem salvar → rascunho descartado.