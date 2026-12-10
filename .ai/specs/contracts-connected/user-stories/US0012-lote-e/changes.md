## 2026-12-10 — desenvolvimento

- O que mudou:
  - Backend Solução 1: `DemoProvider` distingue os três `.docx` de exemplo (regex, `standIn: false`) de outros nomes (sugestões de amostra do catálogo, `standIn: true`); `fileName` opcional repassado do upload até o provider; resposta `POST /templates/analyze` inclui `standIn: boolean`; provider inválido no multipart retorna `validation_error`.
  - Frontend F01+F02: rascunho em memória (`useTemplateDraft`), cadastro só valida e navega para `#/templates/new/analysis`, tela de espera/falha/retry com `AbortController`, aviso de título duplicado via `GET /templates`, dropzone recusa não-Word na escolha, abas com stub `#/contracts/new`, stubs `review` / `summary` / `contracts`, guardas no router, componentes `Callout`, `AnalysisWait`, `AnalysisFailed`, etc.
  - Testes Vitest novos/atualizados no backend (demo, analyze-upload, templates.analyze, internal.analyze) e frontend (draft, API, dropzone, upload, analysis, router, header).
- Por quê:
  - Fechar US 0012 + 0013 (Lote E) conforme `plan.md` aprovado: rota de análise separada, Demo de amostra com sinal `standIn`, recuperação de falha de provider, sem persistir antes do confirmar.
- Arquivos:
  - `src/backend/modules/ai/providers/types.ts`, `demo.ts`, `demo.test.ts`
  - `src/backend/modules/ai/services/analyze.ts`, `schemas/analyze-request.ts`, `schemas/analyze-response.ts`
  - `src/backend/modules/ai/routes/internal.analyze.test.ts`
  - `src/backend/modules/documents/services/analyze-upload.ts`, `analyze-upload.test.ts`
  - `src/backend/modules/documents/routes/templates.ts`, `templates.analyze.test.ts`
  - `src/backend/modules/documents/schemas/analyze-multipart.ts`
  - `src/frontend/src/drafts/useTemplateDraft.ts`, `useTemplateDraft.spec.ts`
  - `src/frontend/src/api/templates.ts`, `templates.api.spec.ts`
  - `src/frontend/src/components/Callout.vue`, `ButtonText.vue`, `AnalysisWait.vue`, `AnalysisWait.spec.ts`, `AnalysisFailed.vue`, `AnalysisFailed.spec.ts`, `FileDropzone.vue`, `FileDropzone.spec.ts`, `ModeTabs.vue`, `TextField.vue`, `AppHeader.spec.ts`
  - `src/frontend/src/views/TemplateUploadView.vue`, `TemplateUploadView.spec.ts`, `TemplateAnalysisView.vue`, `TemplateAnalysisView.spec.ts`, `ReviewStubView.vue`, `SummaryStubView.vue`, `ContractsStubView.vue`
  - `src/frontend/src/router.ts`, `router.spec.ts`, `App.vue`, `styles/app.css`

### Verificação

| Comando | Ambiente | Resultado |
|---|---|---|
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | Docker | **Não executado** — Docker Desktop indisponível nesta máquina |
| `npm test` (host) | Windows host | **Parcial** — 66 testes passaram (incl. `demo.test.ts`, `analyze-upload.test.ts`, toda suíte frontend nova); integração HTTP/SQLite falhou por `better-sqlite3` binário Linux vs Win32 |
| `npm run lint` (frontend workspace) | Host | **OK** |
| `npm run build` | Host | **Falhou** — OOM no `vite build` (heap) |
| Gate completo `project.mdc` | Container | Pendente QA — subir Docker e rodar test + lint + build na raiz |

### Roteiro manual QA (`http://localhost:8080`)

1. `#/templates/new` — Demo + `docs/subcontract-palmetto-drywall.docx`, título `Lakewood concrete` → `Read my document` → espera em `#/templates/new/analysis` → stub `review` com sugestões (`standIn: false`).
2. Gemini ou Groq sem chave → tela de falha → trocar para Demo → `Read the file again` → sucesso.
3. Soltar `.pdf` na dropzone → aviso imediato, sem `Opening your file…`.
4. Demo + Word renomeado (ex. `my-contract.docx`) → `review` com callout de amostra (`standIn: true`).
5. Comparar upload com `prototypes/us0012-template-upload.png` e espera/falha com PNGs US 0013 na pasta da spec.